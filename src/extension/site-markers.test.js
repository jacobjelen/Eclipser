import { beforeEach, describe, expect, it } from 'vitest'
import { annotateFacebookHome, annotateXComposer } from './site-markers.js'

describe('site-specific structural markers', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('marks Facebook main content only on the home route', () => {
    document.body.innerHTML = '<div role="main"></div><div role="button" id="chat"></div>'
    document.querySelector('#chat').getBoundingClientRect = () => ({
      x: 960,
      y: 200,
      width: 48,
      height: 48,
    })
    expect(annotateFacebookHome(document, '/')).toBe(true)
    expect(document.querySelector('[data-eclipser-facebook-home-main]')).toBeTruthy()
    expect(document.querySelector('[data-eclipser-facebook-chat-button]')).toBeTruthy()

    expect(annotateFacebookHome(document, '/messages')).toBe(false)
    expect(document.querySelector('[data-eclipser-facebook-home-main]')).toBeNull()
    expect(document.querySelector('[data-eclipser-facebook-chat-button]')).toBeNull()
  })

  it('marks the outer X composer without hiding the top tabs', () => {
    document.body.innerHTML = `
      <div data-testid="primaryColumn">
        <div id="tabs"></div>
        <div id="composer"><div><div data-testid="tweetTextarea_0"></div></div></div>
      </div>
    `
    const primary = document.querySelector('[data-testid="primaryColumn"]')
    const composer = document.querySelector('#composer')
    const inner = composer.firstElementChild
    const editor = document.querySelector('[data-testid="tweetTextarea_0"]')
    primary.getBoundingClientRect = () => ({ width: 600 })
    composer.getBoundingClientRect = () => ({ width: 598, height: 120, top: 54 })
    inner.getBoundingClientRect = () => ({ width: 560, height: 116, top: 58 })
    editor.getBoundingClientRect = () => ({ width: 500, height: 28, top: 76 })

    expect(annotateXComposer()).toBe(true)
    expect(composer.hasAttribute('data-eclipser-x-composer')).toBe(true)
    expect(document.querySelector('#tabs').hasAttribute('data-eclipser-x-composer')).toBe(false)
  })
})
