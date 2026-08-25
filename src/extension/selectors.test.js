import { describe, expect, it } from 'vitest'
import { buildFilterCss, buildUniqueSelector, isValidSelector, validSelectors } from './selectors.js'

describe('selector helpers', () => {
  it('prefers semantic attributes over generated IDs', () => {
    document.body.innerHTML = '<button id="abc123456789012" data-testid="compose">Compose</button>'
    const button = document.querySelector('button')
    expect(buildUniqueSelector(button)).toBe('button[data-testid="compose"]')
  })

  it('builds a unique structural path when attributes are duplicated', () => {
    document.body.innerHTML = `
      <main><section><button aria-label="Save">One</button></section></main>
      <aside><section><button aria-label="Save">Two</button></section></aside>
    `
    const secondButton = document.querySelector('aside button')
    const selector = buildUniqueSelector(secondButton)
    expect(document.querySelectorAll(selector)).toHaveLength(1)
    expect(document.querySelector(selector)).toBe(secondButton)
  })

  it('escapes stable IDs and filters invalid or repeated selectors', () => {
    document.body.innerHTML = '<div id="side:panel"></div>'
    expect(buildUniqueSelector(document.querySelector('div'))).toBe('#side\\:panel')
    expect(isValidSelector('div[')).toBe(false)
    expect(validSelectors(['div', 'div', 'div['])).toEqual(['div'])
  })

  it('adds a high-specificity fallback so later site styles cannot unhide a match', () => {
    const css = buildFilterCss(['.recommendation', '.recommendation', 'div['])
    expect(css).toContain('.recommendation{display:none!important;}')
    expect(css).toContain(
      ':is(.recommendation):not(#eclipser-specificity-boost):not(#eclipser-specificity-boost-2){display:none!important;}',
    )
    expect(css).not.toContain('div[')
  })

})
