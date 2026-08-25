import {
  CURRENT_PRESET_VERSION,
  CURRENT_SCHEMA_VERSION,
  DOMAIN_KEY_PREFIX,
  LEGACY_SETTINGS_KEY,
  META_KEY,
  SYNC_ITEM_BUDGET_BYTES,
  SYNC_TOTAL_BUDGET_BYTES,
} from './constants.js'
import {
  cloneSettings,
  createDefaultSettings,
  findPresetForDomain,
} from './presets.js'

let writeQueue = Promise.resolve()
const REMOVED_PRESET_IDS = new Set(['ebay'])
const REMOVED_PRESET_DOMAIN_NAMES = new Set(['ebay.co.uk'])

export class SettingsStorageError extends Error {
  constructor(message, cause) {
    super(message, { cause })
    this.name = 'SettingsStorageError'
  }
}

function getStorage(storageOverride) {
  const storage = storageOverride ?? globalThis.chrome?.storage
  if (!storage?.sync || !storage?.local) {
    throw new SettingsStorageError('Chrome storage is unavailable in this context.')
  }
  return storage
}

function byteSize(value) {
  return new TextEncoder().encode(JSON.stringify(value)).byteLength
}

export function domainStorageKey(domainName) {
  return `${DOMAIN_KEY_PREFIX}${encodeURIComponent(domainName)}`
}

function normalizeGeneral(general = {}) {
  const defaults = createDefaultSettings().general
  const weekdays = { ...defaults.weekdays, ...(general.weekdays ?? {}) }
  const normalized = { ...defaults, ...general, weekdays }
  delete normalized.lastUpdate
  return normalized
}

function mergePresetDomain(preset, stored = {}) {
  const merged = cloneSettings(preset)
  merged.active = stored.active ?? preset.active
  merged.blocked = stored.blocked ?? preset.blocked
  merged.urls = cloneSettings(preset.urls ?? stored.urls ?? [])

  for (const [setKey, storedSet] of Object.entries(stored.sets ?? {})) {
    if (merged.sets[setKey]) {
      merged.sets[setKey].active = storedSet.active ?? merged.sets[setKey].active
      merged.sets[setKey].title = storedSet.title ?? merged.sets[setKey].title
    } else {
      merged.sets[setKey] = cloneSettings(storedSet)
    }
  }

  return merged
}

function normalizeCustomDomain(domain = {}) {
  return {
    active: domain.active ?? true,
    blocked: domain.blocked ?? false,
    ...(domain.urls ? { urls: cloneSettings(domain.urls) } : {}),
    sets: cloneSettings(domain.sets ?? {}),
  }
}

export function upgradeSettings(storedSettings, presetVersion = 0) {
  if (!storedSettings?.general || !storedSettings?.domains) {
    return createDefaultSettings()
  }

  const upgraded = {
    general: normalizeGeneral(storedSettings.general),
    domains: {},
  }

  for (const [storedDomainName, storedDomain] of Object.entries(storedSettings.domains)) {
    if (
      REMOVED_PRESET_IDS.has(storedDomain.presetId) ||
      REMOVED_PRESET_DOMAIN_NAMES.has(storedDomainName)
    ) {
      continue
    }

    const presetEntry = findPresetForDomain(storedDomainName)
    if (!presetEntry) {
      upgraded.domains[storedDomainName] = normalizeCustomDomain(storedDomain)
      continue
    }

    const [presetDomainName, preset] = presetEntry
    const domainName = preset.presetId === 'x' ? presetDomainName : storedDomainName
    upgraded.domains[domainName] = presetVersion < CURRENT_PRESET_VERSION
      ? mergePresetDomain(preset, storedDomain)
      : normalizeCustomDomain(storedDomain)

    if (presetVersion >= CURRENT_PRESET_VERSION) {
      upgraded.domains[domainName].presetId = storedDomain.presetId ?? preset.presetId
      upgraded.domains[domainName].urls = cloneSettings(storedDomain.urls ?? preset.urls)
    }
  }

  return upgraded
}

function buildStoragePlan(settings) {
  const domains = Object.entries(settings.domains ?? {}).sort(([a], [b]) => a.localeCompare(b))
  const syncDomains = []
  const localDomains = []
  const syncPayload = {}
  const localPayload = {}

  const metaBase = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    presetVersion: CURRENT_PRESET_VERSION,
    general: normalizeGeneral(settings.general),
    syncDomains: [],
    localDomains: [],
  }

  let syncBytes = byteSize({ [META_KEY]: metaBase })

  for (const [domainName, domainSettings] of domains) {
    const key = domainStorageKey(domainName)
    const itemBytes = byteSize({ [key]: domainSettings })
    const fitsItem = itemBytes <= SYNC_ITEM_BUDGET_BYTES
    const fitsTotal = syncBytes + itemBytes <= SYNC_TOTAL_BUDGET_BYTES

    if (fitsItem && fitsTotal) {
      syncDomains.push(domainName)
      syncPayload[key] = domainSettings
      syncBytes += itemBytes
    } else {
      localDomains.push(domainName)
      localPayload[key] = domainSettings
    }
  }

  const meta = { ...metaBase, syncDomains, localDomains }
  if (byteSize({ [META_KEY]: meta }) > SYNC_ITEM_BUDGET_BYTES) {
    throw new SettingsStorageError(
      'There are too many saved domains to synchronize. Export or remove some domains and try again.',
    )
  }

  syncPayload[META_KEY] = meta
  return { localPayload, meta, syncPayload }
}

async function removeUnusedDomainKeys(area, expectedKeys) {
  const allItems = await area.get(null)
  const staleKeys = Object.keys(allItems).filter(
    (key) => key.startsWith(DOMAIN_KEY_PREFIX) && !expectedKeys.has(key),
  )
  if (staleKeys.length > 0) await area.remove(staleKeys)
}

async function persistSettings(settings, storageOverride) {
  const storage = getStorage(storageOverride)
  const snapshot = cloneSettings(settings)
  const { localPayload, meta, syncPayload } = buildStoragePlan(snapshot)

  try {
    if (Object.keys(localPayload).length > 0) await storage.local.set(localPayload)
    await storage.sync.set(syncPayload)
  } catch (error) {
    const allLocalPayload = Object.fromEntries(
      Object.entries(snapshot.domains).map(([domainName, domainSettings]) => [
        domainStorageKey(domainName),
        domainSettings,
      ]),
    )
    const fallbackMeta = {
      ...meta,
      syncDomains: [],
      localDomains: Object.keys(snapshot.domains).sort(),
    }

    try {
      await storage.local.set(allLocalPayload)
      const currentSync = await storage.sync.get(null)
      const syncDomainKeys = Object.keys(currentSync).filter((key) => key.startsWith(DOMAIN_KEY_PREFIX))
      if (syncDomainKeys.length > 0) await storage.sync.remove(syncDomainKeys)
      await storage.sync.set({ [META_KEY]: fallbackMeta })
      meta.syncDomains = []
      meta.localDomains = fallbackMeta.localDomains
    } catch (fallbackError) {
      throw new SettingsStorageError('Eclipser could not save your settings.', fallbackError)
    }

    console.warn('Eclipser fell back to local-only domain storage.', error)
  }

  const expectedSyncKeys = new Set(meta.syncDomains.map(domainStorageKey))
  const expectedLocalKeys = new Set(meta.localDomains.map(domainStorageKey))
  await Promise.all([
    removeUnusedDomainKeys(storage.sync, expectedSyncKeys),
    removeUnusedDomainKeys(storage.local, expectedLocalKeys),
  ])
  await storage.sync.remove(LEGACY_SETTINGS_KEY)

  return snapshot
}

export function saveSettings(settings, storageOverride) {
  const snapshot = cloneSettings(settings)
  const operation = writeQueue
    .catch(() => undefined)
    .then(() => persistSettings(snapshot, storageOverride))
  writeQueue = operation
  return operation
}

async function readShardedSettings(meta, storage) {
  const syncKeys = (meta.syncDomains ?? []).map(domainStorageKey)
  const localKeys = (meta.localDomains ?? []).map(domainStorageKey)
  const [syncItems, localItems] = await Promise.all([
    syncKeys.length > 0 ? storage.sync.get(syncKeys) : {},
    localKeys.length > 0 ? storage.local.get(localKeys) : {},
  ])

  const domains = {}
  for (const domainName of meta.syncDomains ?? []) {
    const value = syncItems[domainStorageKey(domainName)]
    if (value) domains[domainName] = value
  }
  for (const domainName of meta.localDomains ?? []) {
    const value = localItems[domainStorageKey(domainName)]
    if (value) domains[domainName] = value
  }

  return { general: meta.general, domains }
}

export async function loadSettings(storageOverride) {
  const storage = getStorage(storageOverride)
  const root = await storage.sync.get([META_KEY, LEGACY_SETTINGS_KEY])
  const meta = root[META_KEY]

  if (meta) {
    const stored = await readShardedSettings(meta, storage)
    const needsUpgrade = meta.schemaVersion !== CURRENT_SCHEMA_VERSION ||
      meta.presetVersion !== CURRENT_PRESET_VERSION
    const settings = needsUpgrade
      ? upgradeSettings(stored, meta.presetVersion ?? 0)
      : upgradeSettings(stored, CURRENT_PRESET_VERSION)

    if (needsUpgrade) await saveSettings(settings, storage)
    return settings
  }

  const legacy = root[LEGACY_SETTINGS_KEY]
  const settings = legacy ? upgradeSettings(legacy, 0) : createDefaultSettings()
  await saveSettings(settings, storage)
  return settings
}

export async function resetSettings(storageOverride) {
  const settings = createDefaultSettings()
  await saveSettings(settings, storageOverride)
  return settings
}
