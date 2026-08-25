export const CURRENT_SCHEMA_VERSION = 2
export const CURRENT_PRESET_VERSION = 7

export const LEGACY_SETTINGS_KEY = 'settings'
export const META_KEY = 'eclipser:meta'
export const DOMAIN_KEY_PREFIX = 'eclipser:domain:'

export const SYNC_ITEM_BUDGET_BYTES = 8_000
export const SYNC_TOTAL_BUDGET_BYTES = 96_000

export const ALARM_NAME = 'eclipser-schedule-check'

export const ACTION_ICON_PATHS = Object.freeze({
  active: Object.freeze({
    16: 'imgs/16.png',
    32: 'imgs/32.png',
    48: 'imgs/48.png',
    128: 'imgs/128.png',
  }),
  paused: Object.freeze({
    16: 'imgs/16-paused.png',
    32: 'imgs/32-paused.png',
    48: 'imgs/48-paused.png',
    128: 'imgs/128-paused.png',
  }),
})

export const MessageType = Object.freeze({
  APPLY_SETTINGS: 'eclipser/apply-settings',
  GET_DOMAIN: 'eclipser/get-domain',
  GET_SELECTION_STATE: 'eclipser/get-selection-state',
  RESET_SETTINGS: 'eclipser/reset-settings',
  START_SELECTION: 'eclipser/start-selection',
  STOP_SELECTION: 'eclipser/stop-selection',
})

export const createMessage = (type, payload = undefined) =>
  payload === undefined ? { type } : { type, payload }
