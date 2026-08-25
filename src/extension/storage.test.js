import { beforeEach, describe, expect, it } from 'vitest'
import { DOMAIN_KEY_PREFIX, LEGACY_SETTINGS_KEY, META_KEY } from './constants.js'
import { createDefaultSettings } from './presets.js'
import { domainStorageKey, loadSettings, saveSettings, upgradeSettings } from './storage.js'

class MemoryArea {
  constructor(data = {}) {
    this.data = structuredClone(data)
  }

  async get(keys) {
    if (keys === null) return structuredClone(this.data)
    if (typeof keys === 'string') return { [keys]: structuredClone(this.data[keys]) }
    if (Array.isArray(keys)) {
      return Object.fromEntries(keys.filter((key) => key in this.data).map((key) => [key, structuredClone(this.data[key])]))
    }
    return Object.fromEntries(Object.entries(keys).map(([key, fallback]) => [key, structuredClone(this.data[key] ?? fallback)]))
  }

  async set(items) {
    Object.assign(this.data, structuredClone(items))
  }

  async remove(keys) {
    for (const key of Array.isArray(keys) ? keys : [keys]) delete this.data[key]
  }
}

function createStorage(sync = {}, local = {}) {
  return { sync: new MemoryArea(sync), local: new MemoryArea(local) }
}

describe('settings storage', () => {
  beforeEach(() => {
    delete globalThis.chrome
  })

  it('migrates the legacy single item without resetting user choices', async () => {
    const legacy = createDefaultSettings()
    legacy.general.active = false
    legacy.domains['facebook.com'].sets.feed.active = false
    legacy.domains['facebook.com'].sets.feed.selectors = ['.obsolete-feed']
    legacy.domains['example.com'] = {
      active: true,
      blocked: false,
      sets: { custom1: { active: true, title: 'My filter', selectors: ['#annoyance'] } },
    }
    const storage = createStorage({ [LEGACY_SETTINGS_KEY]: legacy })

    const migrated = await loadSettings(storage)

    expect(migrated.general.active).toBe(false)
    expect(migrated.domains['facebook.com'].sets.feed.active).toBe(false)
    expect(migrated.domains['facebook.com'].sets.feed.selectors).not.toContain('.obsolete-feed')
    expect(migrated.domains['example.com'].sets.custom1.selectors).toEqual(['#annoyance'])
    expect(storage.sync.data[LEGACY_SETTINGS_KEY]).toBeUndefined()
    expect(storage.sync.data[META_KEY].schemaVersion).toBe(2)
  })

  it('stores domains as separate sync items and reconstructs them', async () => {
    const storage = createStorage()
    const settings = createDefaultSettings()
    await saveSettings(settings, storage)

    expect(Object.keys(storage.sync.data).some((key) => key.startsWith(DOMAIN_KEY_PREFIX))).toBe(true)
    expect(storage.sync.data[META_KEY].syncDomains).toContain('youtube.com')
    await expect(loadSettings(storage)).resolves.toEqual(settings)
  })

  it('moves an oversized custom domain to local storage', async () => {
    const storage = createStorage()
    const settings = createDefaultSettings()
    settings.domains['large.example'] = {
      active: true,
      blocked: false,
      sets: {
        custom1: {
          active: true,
          title: 'Large filter',
          selectors: Array.from({ length: 400 }, (_, index) => `main > section:nth-child(${index + 1}) .very-long-selector`),
        },
      },
    }

    await saveSettings(settings, storage)

    expect(storage.sync.data[META_KEY].localDomains).toContain('large.example')
    expect(storage.local.data[domainStorageKey('large.example')]).toEqual(settings.domains['large.example'])
    await expect(loadSettings(storage)).resolves.toEqual(settings)
  })

  it('removes stale sharded keys after a domain is deleted', async () => {
    const storage = createStorage()
    const settings = createDefaultSettings()
    await saveSettings(settings, storage)
    delete settings.domains['amazon.co.uk']
    await saveSettings(settings, storage)

    expect(storage.sync.data[domainStorageKey('amazon.co.uk')]).toBeUndefined()
    expect(storage.local.data[domainStorageKey('amazon.co.uk')]).toBeUndefined()
  })

  it('removes the retired eBay preset without deleting a similarly named custom domain', () => {
    const stored = createDefaultSettings()
    stored.domains['ebay.co.uk'] = {
      presetId: 'ebay',
      active: true,
      blocked: false,
      sets: { banners: { active: true, title: 'Banners', selectors: ['.banner'] } },
    }
    stored.domains['ebay.com'] = {
      active: true,
      blocked: false,
      sets: { custom1: { active: true, title: 'My custom eBay filter', selectors: ['#custom'] } },
    }

    const upgraded = upgradeSettings(stored, 6)

    expect(upgraded.domains['ebay.co.uk']).toBeUndefined()
    expect(upgraded.domains['ebay.com'].sets.custom1.selectors).toEqual(['#custom'])
  })
})
