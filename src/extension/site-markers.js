const FACEBOOK_HOME_ATTRIBUTE = 'data-eclipser-facebook-home-main'
const FACEBOOK_CHAT_BUTTON_ATTRIBUTE = 'data-eclipser-facebook-chat-button'
const X_COMPOSER_ATTRIBUTE = 'data-eclipser-x-composer'

export function annotateFacebookHome(root = document, pathname = globalThis.location?.pathname) {
  root.querySelectorAll(`[${FACEBOOK_HOME_ATTRIBUTE}]`).forEach((element) => {
    element.removeAttribute(FACEBOOK_HOME_ATTRIBUTE)
  })
  root.querySelectorAll(`[${FACEBOOK_CHAT_BUTTON_ATTRIBUTE}]`).forEach((element) => {
    element.removeAttribute(FACEBOOK_CHAT_BUTTON_ATTRIBUTE)
  })

  if (pathname !== '/') return false
  const main = root.querySelector('[role="main"]')
  if (main) main.setAttribute(FACEBOOK_HOME_ATTRIBUTE, '')

  const viewportWidth = root.defaultView?.innerWidth ?? globalThis.innerWidth ?? 0
  const chatButtons = [...root.querySelectorAll('[role="button"]')].filter((element) => {
    const rect = element.getBoundingClientRect()
    return rect.x >= viewportWidth - 96 && rect.y >= 80 &&
      rect.width > 20 && rect.width <= 80 && rect.height > 20 && rect.height <= 80
  })
  for (const button of chatButtons) button.setAttribute(FACEBOOK_CHAT_BUTTON_ATTRIBUTE, '')

  return Boolean(main || chatButtons.length)
}

export function annotateXComposer(root = document) {
  root.querySelectorAll(`[${X_COMPOSER_ATTRIBUTE}]`).forEach((element) => {
    element.removeAttribute(X_COMPOSER_ATTRIBUTE)
  })

  const primaryColumn = root.querySelector('[data-testid="primaryColumn"]')
  const editor = primaryColumn?.querySelector('[data-testid="tweetTextarea_0"]')
  if (!primaryColumn || !editor) return false

  const primaryRect = primaryColumn.getBoundingClientRect()
  let candidate = null
  let current = editor

  while (current && current !== primaryColumn) {
    const rect = current.getBoundingClientRect()
    const isComposerSized = rect.width >= primaryRect.width * 0.9 &&
      rect.height >= 80 && rect.height <= 240 && rect.top >= 30
    if (isComposerSized) candidate = current
    current = current.parentElement
  }

  if (!candidate) return false
  candidate.setAttribute(X_COMPOSER_ATTRIBUTE, '')
  return true
}
