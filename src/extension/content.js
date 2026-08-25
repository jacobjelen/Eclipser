import { MessageType } from './constants.js'
import { nextCustomSetKey, normalizeHostname, resolveDomain } from './domains.js'
import { annotateNetflixRows } from './netflix.js'
import { isScheduleActive, millisecondsUntilNextScheduleTransition } from './schedule.js'
import { buildFilterCss, buildUniqueSelector, validSelectors } from './selectors.js'
import { annotateFacebookHome, annotateXComposer } from './site-markers.js'
import { loadSettings, saveSettings } from './storage.js'

const STYLE_ID = 'eclipser-filter-style'
const REMINDER_ID = 'eclipser-reminder'
const BLOCKED_ID = 'eclipser-blocked-page'
const SELECTION_BOX_ID = 'eclipser-selection-box'
const SELECTION_LABEL_ID = 'eclipser-selection-label'

let applyGeneration = 0
let reminderShown = false
let scheduleTimer = null
let netflixObserver = null
let siteMarkerObserver = null
let selectionState = null

function removeElement(id) {
  document.getElementById(id)?.remove()
}

function removeFilteringUi() {
  document.documentElement.classList.remove('eclipser-site-blocked')
  removeElement(STYLE_ID)
  removeElement(BLOCKED_ID)
}

function whenBodyReady() {
  if (document.body) return Promise.resolve(document.body)
  return new Promise((resolve) => {
    document.addEventListener('DOMContentLoaded', () => resolve(document.body), { once: true })
  })
}

async function showReminder(generation) {
  if (reminderShown) return
  const body = await whenBodyReady()
  if (generation !== applyGeneration || document.getElementById(REMINDER_ID)) return

  reminderShown = true
  const reminder = document.createElement('div')
  reminder.id = REMINDER_ID
  reminder.textContent = 'Filtered by Eclipser'
  body.append(reminder)
  setTimeout(() => {
    reminder.style.opacity = '0'
    setTimeout(() => reminder.remove(), 200)
  }, 1_800)
}

async function showBlockedPage(domainName, generation) {
  const body = await whenBodyReady()
  if (generation !== applyGeneration) return
  document.documentElement.classList.add('eclipser-site-blocked')

  const overlay = document.createElement('div')
  overlay.id = BLOCKED_ID

  const logo = document.createElement('img')
  logo.src = chrome.runtime.getURL('imgs/Eclipser_logo.png')
  logo.alt = 'Eclipser'

  const message = document.createElement('span')
  message.textContent = `${domainName[0].toUpperCase()}${domainName.slice(1)} is blocked.`

  overlay.append(logo, message)
  body.append(overlay)
}

function injectFilterStyle(domainSettings) {
  const selectors = Object.values(domainSettings.sets ?? {})
    .filter((set) => set.active)
    .flatMap((set) => validSelectors(set.selectors))

  if (selectors.length === 0) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = buildFilterCss(selectors)
  ;(document.head ?? document.documentElement).append(style)
}

function stopNetflixObserver() {
  netflixObserver?.disconnect()
  netflixObserver = null
}

function stopSiteMarkerObserver() {
  siteMarkerObserver?.disconnect()
  siteMarkerObserver = null
}

function startSiteMarkerObserver(domainSettings) {
  stopSiteMarkerObserver()
  if (!['facebook', 'x'].includes(domainSettings.presetId)) return

  let queued = false
  const refreshMarkers = () => {
    queued = false
    if (domainSettings.presetId === 'facebook') annotateFacebookHome()
    if (domainSettings.presetId === 'x') annotateXComposer()
  }

  siteMarkerObserver = new MutationObserver(() => {
    if (queued) return
    queued = true
    setTimeout(refreshMarkers, 100)
  })
  siteMarkerObserver.observe(document.documentElement, { childList: true, subtree: true })
  refreshMarkers()
}

function startNetflixObserver(domainSettings) {
  stopNetflixObserver()
  if (domainSettings.presetId !== 'netflix') return

  let queued = false
  const refreshNetflixFilters = () => {
    queued = false
    annotateNetflixRows()
    if (domainSettings.sets?.featured?.active) {
      document.querySelectorAll('.billboard video, [data-uia="billboard"] video').forEach((video) => {
        video.pause()
      })
    }
  }

  netflixObserver = new MutationObserver(() => {
    if (queued) return
    queued = true
    requestAnimationFrame(refreshNetflixFilters)
  })
  netflixObserver.observe(document.documentElement, { childList: true, subtree: true })
  refreshNetflixFilters()
}

function scheduleNextApply(general) {
  clearTimeout(scheduleTimer)
  scheduleTimer = null
  const delay = millisecondsUntilNextScheduleTransition(general)
  if (delay === null) return
  scheduleTimer = setTimeout(() => applySettings({ showReminderBar: false }), delay + 100)
}

export async function applySettings({ showReminderBar = true } = {}) {
  const generation = ++applyGeneration
  removeFilteringUi()
  stopNetflixObserver()
  stopSiteMarkerObserver()

  const settings = await loadSettings()
  scheduleNextApply(settings.general)
  if (!isScheduleActive(settings.general)) return

  const hostname = normalizeHostname(window.location.hostname)
  const domainName = resolveDomain(settings, hostname)
  if (!domainName) return

  const domainSettings = settings.domains[domainName]
  if (!domainSettings.active) return

  if (domainSettings.blocked) {
    await showBlockedPage(domainName, generation)
    return
  }

  injectFilterStyle(domainSettings)
  startNetflixObserver(domainSettings)
  startSiteMarkerObserver(domainSettings)
  if (showReminderBar && settings.general.showReminderBar) void showReminder(generation)
}

function updateSelectionOverlay(element) {
  if (!selectionState || !(element instanceof Element)) return
  const rect = element.getBoundingClientRect()
  const { box, label } = selectionState

  box.style.display = 'block'
  box.style.left = `${rect.left + window.scrollX}px`
  box.style.top = `${rect.top + window.scrollY}px`
  box.style.width = `${rect.width}px`
  box.style.height = `${rect.height}px`

  try {
    selectionState.element = element
    selectionState.selector = buildUniqueSelector(element)
    label.textContent = selectionState.selector
  } catch (error) {
    selectionState.element = null
    selectionState.selector = null
    label.textContent = error.message
  }
  label.style.display = 'block'
}

async function saveSelectedElement(event) {
  if (!selectionState?.selector || selectionState.saving) return
  event.preventDefault()
  event.stopPropagation()
  event.stopImmediatePropagation()

  selectionState.saving = true
  const { domainName, label, selector, setKey } = selectionState
  try {
    const settings = await loadSettings()
    if (!settings.domains[domainName]) {
      settings.domains[domainName] = { active: true, blocked: false, sets: {} }
    }
    if (!settings.domains[domainName].sets[setKey]) {
      const number = setKey.replace('custom', '')
      settings.domains[domainName].sets[setKey] = {
        active: true,
        title: `Filter ${number}`,
        selectors: [],
      }
    }

    const selectors = settings.domains[domainName].sets[setKey].selectors
    if (!selectors.includes(selector)) selectors.push(selector)
    await saveSettings(settings)
    label.textContent = `Saved: ${selector}`
    await applySettings({ showReminderBar: false })
  } catch (error) {
    label.textContent = `Could not save: ${error.message}`
  } finally {
    if (selectionState) selectionState.saving = false
  }
}

function handleSelectionMouseMove(event) {
  if (!selectionState || selectionState.framePending) return
  selectionState.framePending = true
  requestAnimationFrame(() => {
    if (!selectionState) return
    selectionState.framePending = false
    const element = document.elementFromPoint(event.clientX, event.clientY)
    if (element && element !== selectionState.element) updateSelectionOverlay(element)
  })
}

function handleSelectionKeyDown(event) {
  if (event.key === 'Escape') stopSelection()
}

export async function startSelection() {
  if (selectionState) return true
  const body = await whenBodyReady()
  const settings = await loadSettings()
  const hostname = normalizeHostname(window.location.hostname)
  const domainName = resolveDomain(settings, hostname) ?? hostname
  const setKey = nextCustomSetKey(settings.domains[domainName])

  const box = document.createElement('div')
  box.id = SELECTION_BOX_ID
  const label = document.createElement('div')
  label.id = SELECTION_LABEL_ID
  label.textContent = 'Move over an element and click to hide it. Press Esc when finished.'
  label.style.display = 'block'
  body.append(box, label)

  selectionState = {
    box,
    domainName,
    element: null,
    framePending: false,
    label,
    saving: false,
    selector: null,
    setKey,
  }

  document.addEventListener('mousemove', handleSelectionMouseMove, true)
  document.addEventListener('click', saveSelectedElement, true)
  document.addEventListener('keydown', handleSelectionKeyDown, true)
  return true
}

export function stopSelection() {
  if (!selectionState) return false
  document.removeEventListener('mousemove', handleSelectionMouseMove, true)
  document.removeEventListener('click', saveSelectedElement, true)
  document.removeEventListener('keydown', handleSelectionKeyDown, true)
  selectionState.box.remove()
  selectionState.label.remove()
  selectionState = null
  return true
}

function normalizedMessageType(message) {
  if (typeof message === 'object' && message?.type) return message.type
  return {
    domain: MessageType.GET_DOMAIN,
    hardRefresh: MessageType.APPLY_SETTINGS,
    new: MessageType.START_SELECTION,
    refresh: MessageType.APPLY_SETTINGS,
    selecting: MessageType.GET_SELECTION_STATE,
    stop: MessageType.STOP_SELECTION,
  }[message]
}

function respondAsync(task, sendResponse) {
  task
    .then((value) => sendResponse({ ok: true, value }))
    .catch((error) => sendResponse({ ok: false, error: error.message }))
  return true
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const type = normalizedMessageType(message)
  switch (type) {
    case MessageType.GET_DOMAIN:
      sendResponse({ ok: true, value: normalizeHostname(window.location.hostname) })
      return false
    case MessageType.GET_SELECTION_STATE:
      sendResponse({ ok: true, value: Boolean(selectionState) })
      return false
    case MessageType.START_SELECTION:
      return respondAsync(startSelection(), sendResponse)
    case MessageType.STOP_SELECTION:
      sendResponse({ ok: true, value: stopSelection() })
      return false
    case MessageType.APPLY_SETTINGS:
      return respondAsync(applySettings({ showReminderBar: false }), sendResponse)
    default:
      return false
  }
})

void applySettings().catch((error) => console.error('Eclipser could not initialize.', error))
