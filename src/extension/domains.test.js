import { describe, expect, it } from 'vitest'
import { nextCustomSetKey, normalizeHostname, resolveDomain } from './domains.js'
import { createDefaultSettings } from './presets.js'

describe('domain helpers', () => {
  it('normalizes common host variants', () => {
    expect(normalizeHostname(' WWW.YouTube.com. ')).toBe('youtube.com')
  })

  it('resolves aliases to their saved domain', () => {
    const settings = createDefaultSettings()
    expect(resolveDomain(settings, 'www.amazon.com')).toBe('amazon.co.uk')
    expect(resolveDomain(settings, 'twitter.com')).toBe('x.com')
    expect(resolveDomain(settings, 'example.com')).toBeNull()
  })

  it('chooses the next unused custom filter number', () => {
    expect(nextCustomSetKey({ sets: { custom1: {}, custom4: {}, feed: {} } })).toBe('custom5')
    expect(nextCustomSetKey()).toBe('custom1')
  })
})
