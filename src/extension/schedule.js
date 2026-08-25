export function parseTimeToMinutes(value) {
  if (!/^\d{2}:\d{2}$/.test(value ?? '')) return null
  const [hours, minutes] = value.split(':').map(Number)
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

export function mondayFirstWeekday(date) {
  return ((date.getDay() + 6) % 7) + 1
}

export function isTimeWithinRange(nowMinutes, fromMinutes, toMinutes) {
  if (fromMinutes === toMinutes) return true
  if (fromMinutes < toMinutes) {
    return nowMinutes >= fromMinutes && nowMinutes < toMinutes
  }
  return nowMinutes >= fromMinutes || nowMinutes < toMinutes
}

export function isScheduleActive(general, date = new Date()) {
  if (!general?.active) return false
  if (!general.activeTimeCheck) return true

  const fromMinutes = parseTimeToMinutes(general.activeTimeFrom)
  const toMinutes = parseTimeToMinutes(general.activeTimeTo)
  if (fromMinutes === null || toMinutes === null) return false

  const nowMinutes = date.getHours() * 60 + date.getMinutes()
  const weekday = mondayFirstWeekday(date)

  if (fromMinutes > toMinutes && nowMinutes < toMinutes) {
    const previousDay = weekday === 1 ? 7 : weekday - 1
    return Boolean(general.weekdays?.[previousDay])
  }

  return Boolean(general.weekdays?.[weekday]) &&
    isTimeWithinRange(nowMinutes, fromMinutes, toMinutes)
}

export function millisecondsUntilNextScheduleTransition(general, date = new Date()) {
  if (!general?.activeTimeCheck) return null

  const fromMinutes = parseTimeToMinutes(general.activeTimeFrom)
  const toMinutes = parseTimeToMinutes(general.activeTimeTo)
  if (fromMinutes === null || toMinutes === null) return 60_000

  const candidates = []
  for (let dayOffset = 0; dayOffset <= 8; dayOffset += 1) {
    for (const minutes of [0, fromMinutes, toMinutes]) {
      const candidate = new Date(date)
      candidate.setDate(candidate.getDate() + dayOffset)
      candidate.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
      if (candidate <= date) continue

      const before = new Date(candidate.getTime() - 1)
      const after = new Date(candidate.getTime() + 1)
      if (isScheduleActive(general, before) !== isScheduleActive(general, after)) {
        candidates.push(candidate.getTime() - date.getTime())
      }
    }
  }

  return candidates.length > 0
    ? Math.min(...candidates)
    : 24 * 60 * 60 * 1_000
}
