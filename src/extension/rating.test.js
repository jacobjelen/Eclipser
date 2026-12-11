import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  checkRatingPrompt,
  dismissRatingPrompt,
  RATING_DELAY_MS,
  RATING_STORAGE_KEY,
  shouldShowRatingPrompt,
} from './rating.js'

function fakeStorage() {
  const data = {}
  return {
    data,
    get: vi.fn(async (key) => (key in data ? { [key]: data[key] } : {})),
    set: vi.fn(async (items) => { Object.assign(data, items) }),
  }
}

describe('rating prompt', () => {
  let local

  beforeEach(() => {
    local = fakeStorage()
    globalThis.chrome = { storage: { local } }
  })

  afterEach(() => { delete globalThis.chrome })

  it('waits seven days after the first popup open', async () => {
    expect(await checkRatingPrompt(1000)).toBe(false)
    expect(local.data[RATING_STORAGE_KEY].firstSeenAt).toBe(1000)
    expect(await checkRatingPrompt(1000 + RATING_DELAY_MS - 1)).toBe(false)
    expect(await checkRatingPrompt(1000 + RATING_DELAY_MS)).toBe(true)
  })

  it('never shows again once dismissed', async () => {
    await checkRatingPrompt(0)
    await dismissRatingPrompt()
    expect(await checkRatingPrompt(RATING_DELAY_MS * 10)).toBe(false)
  })

  it('stays hidden without extension storage', async () => {
    delete globalThis.chrome
    expect(await checkRatingPrompt(RATING_DELAY_MS * 10)).toBe(false)
    expect(shouldShowRatingPrompt(null, 0)).toBe(false)
  })
})
