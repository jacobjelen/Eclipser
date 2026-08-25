import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import { createDefaultSettings } from './extension/presets.js'
import { loadSettings, saveSettings } from './extension/storage.js'
import { messageActiveTab } from './extension/tabs.js'

vi.mock('./extension/storage.js', () => ({
  loadSettings: vi.fn(),
  resetSettings: vi.fn(),
  saveSettings: vi.fn(),
}))

vi.mock('./extension/tabs.js', () => ({ messageActiveTab: vi.fn() }))

describe('popup', () => {
  beforeEach(() => {
    loadSettings.mockResolvedValue(createDefaultSettings())
    saveSettings.mockResolvedValue(undefined)
    messageActiveTab.mockImplementation(async (type) => {
      if (type.endsWith('get-domain')) return 'youtube.com'
      if (type.endsWith('get-selection-state')) return false
      return undefined
    })
  })

  it('opens the current site first and persists a filter change', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(await screen.findByRole('button', { name: /change youtube.com/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /collapse youtube.com/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /show comments/i }))
    await waitFor(() => expect(saveSettings).toHaveBeenCalledOnce())
    expect(saveSettings.mock.calls[0][0].domains['youtube.com'].sets.comments.active).toBe(false)
  })

  it('renames a filter group on double-click without toggling it', async () => {
    const user = userEvent.setup()
    render(<App />)

    const comments = await screen.findByRole('button', { name: /show comments/i })
    await user.dblClick(comments)
    const nameInput = screen.getByRole('textbox', { name: /filter name/i })
    await user.clear(nameInput)
    await user.type(nameInput, 'Discussion')
    await user.keyboard('{Enter}')

    await waitFor(() => expect(saveSettings).toHaveBeenCalled())
    const saved = saveSettings.mock.calls.at(-1)[0].domains['youtube.com'].sets.comments
    expect(saved.title).toBe('Discussion')
    expect(saved.active).toBe(true)
  })

  it('shows a clear notice on restricted browser pages', async () => {
    messageActiveTab.mockRejectedValue(new Error('restricted'))
    render(<App />)
    expect(await screen.findByText(/open a normal website/i)).toBeInTheDocument()
  })
})
