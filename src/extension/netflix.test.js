import { beforeEach, describe, expect, it } from 'vitest'
import { annotateNetflixRows, classifyNetflixRowTitle } from './netflix.js'

describe('Netflix row classification', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('classifies current English and localized row headings', () => {
    expect(classifyNetflixRowTitle('Continue Watching for Jacob')).toBe('continueWatching')
    expect(classifyNetflixRowTitle('Můj seznam')).toBe('myList')
    expect(classifyNetflixRowTitle('Recently Added')).toBe('recentlyAdded')
    expect(classifyNetflixRowTitle('Award-winning dramas')).toBe('recommendations')
  })

  it('annotates Netflix numbered carousel sections for CSS filtering', () => {
    document.body.innerHTML = `
      <section data-uia="carousel-row-section-1"><h2>Continue Watching</h2></section>
      <section data-uia="carousel-row-section-2"><h2>Popular Today</h2></section>
      <section id="skeleton"><div data-uia="carousel-row-skeleton-0"></div></section>
    `

    expect(annotateNetflixRows()).toBe(3)
    expect(document.querySelector('[data-uia$="-1"]').dataset.eclipserNetflixRow)
      .toBe('continueWatching')
    expect(document.querySelector('[data-uia$="-2"]').dataset.eclipserNetflixRow)
      .toBe('recommendations')
    expect(document.querySelector('#skeleton').dataset.eclipserNetflixRow)
      .toBe('recommendations')
  })
})
