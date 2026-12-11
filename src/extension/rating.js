// One-time, dismissible request for a Chrome Web Store review.
// State lives in chrome.storage.local only; nothing leaves the browser.

export const RATING_STORAGE_KEY = 'ratingPrompt'
export const RATING_DELAY_MS = 7 * 24 * 60 * 60 * 1000
export const REVIEW_URL =
  'https://chromewebstore.google.com/detail/kohioonehhfdggidjcpifjagdcjlkkfb/reviews'

export function shouldShowRatingPrompt(state, now) {
  if (!state || state.done) return false
  return now - state.firstSeenAt >= RATING_DELAY_MS
}

function storageArea() {
  return globalThis.chrome?.storage?.local ?? null
}

// Records the first popup open and returns whether the prompt is due.
export async function checkRatingPrompt(now = Date.now()) {
  const area = storageArea()
  if (!area) return false
  const stored = (await area.get(RATING_STORAGE_KEY))[RATING_STORAGE_KEY]
  if (!stored) {
    await area.set({ [RATING_STORAGE_KEY]: { firstSeenAt: now, done: false } })
    return false
  }
  return shouldShowRatingPrompt(stored, now)
}

export async function dismissRatingPrompt() {
  const area = storageArea()
  if (!area) return
  const stored = (await area.get(RATING_STORAGE_KEY))[RATING_STORAGE_KEY] ?? {}
  await area.set({ [RATING_STORAGE_KEY]: { ...stored, done: true } })
}
