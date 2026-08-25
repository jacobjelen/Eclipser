import { ACTION_ICON_PATHS, ALARM_NAME, MessageType } from './constants.js'
import { isScheduleActive } from './schedule.js'
import { loadSettings, resetSettings } from './storage.js'

function setIcon(active) {
  return chrome.action.setIcon({
    path: active ? ACTION_ICON_PATHS.active : ACTION_ICON_PATHS.paused,
  })
}

async function updateIcon() {
  const settings = await loadSettings()
  try {
    await setIcon(isScheduleActive(settings.general))
  } catch (error) {
    console.warn('Eclipser could not update its toolbar icon.', error)
  }
}

async function ensureScheduleAlarm() {
  const alarm = await chrome.alarms.get(ALARM_NAME)
  if (!alarm) {
    await chrome.alarms.create(ALARM_NAME, { delayInMinutes: 1, periodInMinutes: 1 })
  }
}

async function broadcastSettingsChanged() {
  const tabs = await chrome.tabs.query({})
  await Promise.allSettled(
    tabs
      .filter((tab) => Number.isInteger(tab.id))
      .map((tab) => chrome.tabs.sendMessage(tab.id, { type: MessageType.APPLY_SETTINGS })),
  )
}

async function initialize() {
  await loadSettings()
  await ensureScheduleAlarm()
  await updateIcon()
}

chrome.runtime.onInstalled.addListener(() => {
  void initialize().catch((error) => console.error('Eclipser install migration failed.', error))
})

chrome.runtime.onStartup.addListener(() => {
  void initialize().catch((error) => console.error('Eclipser startup failed.', error))
})

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== ALARM_NAME) return
  void Promise.all([updateIcon(), broadcastSettingsChanged()]).catch((error) =>
    console.error('Eclipser schedule update failed.', error),
  )
})

chrome.storage.onChanged.addListener((changes) => {
  if (!Object.keys(changes).some((key) => key.startsWith('eclipser:') || key === 'settings')) return
  void Promise.all([updateIcon(), broadcastSettingsChanged()]).catch((error) =>
    console.error('Eclipser settings refresh failed.', error),
  )
})

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const type = typeof message === 'object' ? message?.type : message
  if (type !== MessageType.RESET_SETTINGS && type !== 'reset') return false

  resetSettings()
    .then(async (settings) => {
      await Promise.all([updateIcon(), broadcastSettingsChanged()])
      sendResponse({ ok: true, value: settings })
    })
    .catch((error) => sendResponse({ ok: false, error: error.message }))
  return true
})

void initialize().catch((error) => console.error('Eclipser service worker failed to initialize.', error))
