import { describe, expect, it, vi } from 'vitest'
import { messageActiveTab } from './tabs.js'

describe('active tab messaging', () => {
  it('returns the typed response value', async () => {
    const chromeApi = {
      tabs: {
        query: vi.fn().mockResolvedValue([{ id: 42 }]),
        sendMessage: vi.fn().mockResolvedValue({ ok: true, value: 'youtube.com' }),
      },
    }

    await expect(messageActiveTab('domain', undefined, chromeApi)).resolves.toBe('youtube.com')
    expect(chromeApi.tabs.sendMessage).toHaveBeenCalledWith(42, { type: 'domain' })
  })

  it('turns restricted pages and missing listeners into a useful popup error', async () => {
    const chromeApi = {
      tabs: {
        query: vi.fn().mockResolvedValue([{ id: 1 }]),
        sendMessage: vi.fn().mockRejectedValue(new Error('Receiving end does not exist')),
      },
    }

    await expect(messageActiveTab('domain', undefined, chromeApi)).rejects.toThrow(
      'Eclipser cannot run on this browser page.',
    )
  })
})
