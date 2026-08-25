import { useState } from 'react'
import { FiAlertCircle, FiCheckCircle, FiCircle } from 'react-icons/fi'
import { cloneSettings } from '../extension/presets.js'
import { isScheduleActive } from '../extension/schedule.js'
import WeekdayButton from './WeekdayButton.jsx'

export default function Settings({ localSettings, persistSettings, onReset }) {
  const [resetAction, setResetAction] = useState(false)
  const general = localSettings.general
  const scheduleActiveNow = isScheduleActive(general)

  const updateGeneral = (updates) => {
    const next = cloneSettings(localSettings)
    Object.assign(next.general, updates)
    void persistSettings(next)
  }

  return (
    <div id="settings" className={!general.active ? 'passive_all' : ''}>
      <button
        className={general.activeTimeCheck ? 'settingsMainLine' : 'settingsMainLine passive'}
        id="timeActive"
        type="button"
        aria-pressed={general.activeTimeCheck}
        onClick={() => updateGeneral({ activeTimeCheck: !general.activeTimeCheck })}
      >
        <span className="statusIconDiv">
          {general.activeTimeCheck ? <FiCheckCircle /> : <FiCircle />}
        </span>
        <span className="settingName">Scheduled active time</span>
      </button>

      <div className={general.activeTimeCheck ? 'settingsSub' : 'settingsSub passive'} id="weekdays">
        {Object.keys(general.weekdays).map((weekday) => (
          <WeekdayButton
            key={weekday}
            weekday={Number(weekday)}
            localSettings={localSettings}
            persistSettings={persistSettings}
          />
        ))}
      </div>

      <div className={general.activeTimeCheck ? 'settingsSub timeSettings' : 'settingsSub timeSettings passive'}>
        <label htmlFor="activeTimeFrom">From</label>
        <input
          type="time"
          id="activeTimeFrom"
          className="timeInput"
          value={general.activeTimeFrom}
          onChange={(event) => updateGeneral({ activeTimeFrom: event.target.value })}
        />
        <label htmlFor="activeTimeTo">to</label>
        <input
          type="time"
          id="activeTimeTo"
          className="timeInput"
          value={general.activeTimeTo}
          onChange={(event) => updateGeneral({ activeTimeTo: event.target.value })}
        />
      </div>

      {general.activeTimeCheck && (
        <div className="settingsHint" aria-live="polite">
          Eclipser is {scheduleActiveNow ? 'active' : 'outside its schedule'} now.
        </div>
      )}

      <hr />

      <button
        className={general.showReminderBar ? 'settingsMainLine' : 'settingsMainLine passive'}
        type="button"
        aria-pressed={general.showReminderBar}
        onClick={() => updateGeneral({ showReminderBar: !general.showReminderBar })}
      >
        <span className="statusIconDiv">
          {general.showReminderBar ? <FiCheckCircle /> : <FiCircle />}
        </span>
        <span className="settingName">Show reminder bar</span>
      </button>

      <hr />

      <button
        className="settingsMainLine"
        id="resetSettings"
        type="button"
        onClick={() => {
          if (!resetAction) {
            setResetAction(true)
          } else {
            void onReset().finally(() => setResetAction(false))
          }
        }}
      >
        <span className="statusIconDiv">
          {resetAction ? <FiAlertCircle className="orange" /> : <FiCircle />}
        </span>
        <span className={`settingName ${resetAction ? 'orange' : ''}`}>
          {resetAction ? 'Click again to reset everything' : 'Reset all settings and domains'}
        </span>
      </button>
    </div>
  )
}
