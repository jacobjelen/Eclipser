export async function messageActiveTab(type, payload, chromeApi = globalThis.chrome) {
  const [tab] = await chromeApi.tabs.query({ active: true, currentWindow: true })
  if (!Number.isInteger(tab?.id)) throw new Error('No active browser tab is available.')

  try {
    const response = await chromeApi.tabs.sendMessage(
      tab.id,
      payload === undefined ? { type } : { type, payload },
    )
    if (!response?.ok) throw new Error(response?.error || 'The page did not respond.')
    return response.value
  } catch (error) {
    throw new Error('Eclipser cannot run on this browser page.', { cause: error })
  }
}
