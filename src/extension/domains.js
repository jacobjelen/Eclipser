export function normalizeHostname(hostname) {
  return (hostname ?? '')
    .trim()
    .toLowerCase()
    .replace(/^www\./, '')
    .replace(/\.$/, '')
}

export function resolveDomain(settings, hostname) {
  const normalized = normalizeHostname(hostname)
  if (!normalized || !settings?.domains) return null
  if (settings.domains[normalized]) return normalized

  return Object.entries(settings.domains).find(([, domainSettings]) =>
    domainSettings.urls?.map(normalizeHostname).includes(normalized),
  )?.[0] ?? null
}

export function nextCustomSetKey(domainSettings) {
  const usedNumbers = Object.keys(domainSettings?.sets ?? {})
    .map((key) => /^custom(\d+)$/.exec(key)?.[1])
    .filter(Boolean)
    .map(Number)
  return `custom${Math.max(0, ...usedNumbers) + 1}`
}
