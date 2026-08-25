const PREFERRED_ATTRIBUTES = ['data-testid', 'data-test-id', 'data-uia', 'aria-label', 'name']

function hasStableId(element) {
  return Boolean(element.id) &&
    element.id.length <= 80 &&
    !/\d{5,}/.test(element.id) &&
    !/[a-f0-9]{12,}/i.test(element.id)
}

function cssEscape(value) {
  if (globalThis.CSS?.escape) return globalThis.CSS.escape(value)
  return String(value).replace(/[^a-zA-Z0-9_-]/g, (character) => `\\${character}`)
}

function escapeAttributeValue(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

export function isValidSelector(selector, root = document) {
  if (!selector?.trim()) return false
  try {
    root.querySelector(selector)
    return true
  } catch {
    return false
  }
}

function isUnique(selector, element, root) {
  if (!isValidSelector(selector, root)) return false
  const matches = root.querySelectorAll(selector)
  return matches.length === 1 && matches[0] === element
}

function stableClasses(element) {
  return [...element.classList]
    .filter((className) => className.length <= 40)
    .filter((className) => !/^\d/.test(className))
    .filter((className) => !/[a-f0-9]{8,}/i.test(className))
    .slice(0, 3)
}

function preferredAttributeSelector(element) {
  for (const attribute of PREFERRED_ATTRIBUTES) {
    const value = element.getAttribute(attribute)
    if (value && value.length <= 120) {
      return `${element.localName}[${attribute}="${escapeAttributeValue(value)}"]`
    }
  }
  return null
}

function selectorSegment(element) {
  const tag = element.localName
  const attributeSelector = preferredAttributeSelector(element)
  if (attributeSelector) return attributeSelector
  if (hasStableId(element)) return `#${cssEscape(element.id)}`

  const classes = stableClasses(element)
  if (classes.length > 0) return `${tag}.${classes.map(cssEscape).join('.')}`

  const siblings = element.parentElement
    ? [...element.parentElement.children].filter((sibling) => sibling.localName === tag)
    : []
  if (siblings.length > 1) return `${tag}:nth-of-type(${siblings.indexOf(element) + 1})`
  return tag
}

export function buildUniqueSelector(element, root = document) {
  if (!(element instanceof Element)) {
    throw new TypeError('A DOM element is required to build a selector.')
  }

  const attributeSelector = preferredAttributeSelector(element)
  if (attributeSelector && isUnique(attributeSelector, element, root)) return attributeSelector

  if (hasStableId(element)) {
    const idSelector = `#${cssEscape(element.id)}`
    if (isUnique(idSelector, element, root)) return idSelector
  }

  const classSelector = stableClasses(element)
  if (classSelector.length > 0) {
    const selector = `${element.localName}.${classSelector.map(cssEscape).join('.')}`
    if (isUnique(selector, element, root)) return selector
  }

  const path = []
  let current = element
  while (current && current.localName !== 'html' && path.length < 8) {
    path.unshift(selectorSegment(current))
    const selector = path.join(' > ')
    if (isUnique(selector, element, root)) return selector
    if (hasStableId(current)) break
    current = current.parentElement
  }

  const fallback = path.join(' > ')
  if (!isValidSelector(fallback, root)) {
    throw new Error('Eclipser could not create a valid selector for this element.')
  }
  return fallback
}

export function validSelectors(selectors, root = document) {
  return [...new Set(selectors ?? [])].filter((selector) => isValidSelector(selector, root))
}

export function buildFilterCss(selectors, root = document) {
  return validSelectors(selectors, root)
    .flatMap((selector) => [
      `${selector}{display:none!important;}`,
      `:is(${selector}):not(#eclipser-specificity-boost):not(#eclipser-specificity-boost-2){display:none!important;}`,
    ])
    .join('\n')
}
