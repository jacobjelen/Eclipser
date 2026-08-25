import { describe, expect, it } from 'vitest'
import {
  isScheduleActive,
  isTimeWithinRange,
  millisecondsUntilNextScheduleTransition,
  mondayFirstWeekday,
  parseTimeToMinutes,
} from './schedule.js'

const schedule = {
  active: true,
  activeTimeCheck: true,
  activeTimeFrom: '08:00',
  activeTimeTo: '17:30',
  weekdays: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: false, 7: false },
}

describe('schedule', () => {
  it('parses valid times and rejects invalid ones', () => {
    expect(parseTimeToMinutes('08:15')).toBe(495)
    expect(parseTimeToMinutes('24:00')).toBeNull()
    expect(parseTimeToMinutes('8:15')).toBeNull()
  })

  it('uses Monday-first weekday numbers', () => {
    expect(mondayFirstWeekday(new Date(2026, 7, 24))).toBe(1)
    expect(mondayFirstWeekday(new Date(2026, 7, 30))).toBe(7)
  })

  it('handles ordinary ranges and disabled days', () => {
    expect(isScheduleActive(schedule, new Date(2026, 7, 24, 9, 0))).toBe(true)
    expect(isScheduleActive(schedule, new Date(2026, 7, 24, 17, 30))).toBe(false)
    expect(isScheduleActive(schedule, new Date(2026, 7, 30, 9, 0))).toBe(false)
  })

  it('attributes the after-midnight part of an overnight range to the previous day', () => {
    const overnight = { ...schedule, activeTimeFrom: '22:00', activeTimeTo: '02:00' }
    expect(isScheduleActive(overnight, new Date(2026, 7, 25, 1, 0))).toBe(true)
    expect(isScheduleActive(overnight, new Date(2026, 7, 31, 1, 0))).toBe(false)
    expect(isTimeWithinRange(60, 1320, 120)).toBe(true)
  })

  it('treats equal start and end as all day on enabled weekdays', () => {
    const allDay = { ...schedule, activeTimeFrom: '08:00', activeTimeTo: '08:00' }
    expect(isScheduleActive(allDay, new Date(2026, 7, 24, 3, 0))).toBe(true)
    expect(isScheduleActive(allDay, new Date(2026, 7, 30, 3, 0))).toBe(false)
  })

  it('finds the next real state transition', () => {
    const mondayMorning = new Date(2026, 7, 24, 7, 30)
    expect(millisecondsUntilNextScheduleTransition(schedule, mondayMorning)).toBe(30 * 60 * 1000)
    expect(millisecondsUntilNextScheduleTransition({ ...schedule, activeTimeCheck: false }, mondayMorning)).toBeNull()
  })
})
