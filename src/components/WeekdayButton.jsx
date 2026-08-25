import { cloneSettings } from '../extension/presets.js'

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function WeekdayButton({ weekday, localSettings, persistSettings }) {
  const active = localSettings.general.weekdays[weekday]
  return (
    <button
      className={active ? 'weekday--active' : 'weekday--passive'}
      type="button"
      aria-label={dayNames[weekday - 1]}
      aria-pressed={active}
      onClick={() => {
        const next = cloneSettings(localSettings)
        next.general.weekdays[weekday] = !active
        void persistSettings(next)
      }}
    >
      {dayNames[weekday - 1].slice(0, 2)}
    </button>
  )
}
