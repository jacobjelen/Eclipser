import { describe, expect, it } from 'vitest'
import { createDefaultSettings } from './presets.js'
import { isValidSelector } from './selectors.js'

describe('built-in presets', () => {
  it('contains valid CSS selectors and complete filter sets', () => {
    const settings = createDefaultSettings()
    expect(Object.keys(settings.domains)).toEqual(expect.arrayContaining([
      'facebook.com',
      'linkedin.com',
      'youtube.com',
      'amazon.co.uk',
      'x.com',
      'netflix.com',
    ]))
    expect(settings.domains['ebay.co.uk']).toBeUndefined()

    for (const [domainName, domain] of Object.entries(settings.domains)) {
      expect(domain.presetId, domainName).toBeTruthy()
      for (const [setKey, set] of Object.entries(domain.sets)) {
        expect(set.title, `${domainName}/${setKey}`).toBeTruthy()
        expect(set.selectors.length, `${domainName}/${setKey}`).toBeGreaterThan(0)
        for (const selector of set.selectors) {
          expect(isValidSelector(selector), `${domainName}/${setKey}: ${selector}`).toBe(true)
        }
      }
    }
  })
})
