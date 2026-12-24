/*
 * Two-week availability calendar helpers: weekday labels, week offset window, max offset and week range labels.
 */

import { toDateInputValue } from './format'

export const WEEKDAY_LABELS = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
]

// The list API returns bookedDates only for the next 30 days.
const LIST_HORIZON_DAYS = 30

function getMonday(now) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const jsDay = today.getDay() // 0 = Sunday
  const offsetToMonday = jsDay === 0 ? -6 : 1 - jsDay
  return new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + offsetToMonday,
  )
}

/** Largest safe week offset whose 14-day window fits inside the 30-day list data. */
export function getMaxWeekOffset(now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const jsDay = today.getDay()
  const daysSinceMonday = jsDay === 0 ? 6 : jsDay - 1
  return Math.max(0, Math.floor((LIST_HORIZON_DAYS - 13 + daysSinceMonday) / 7))
}

/**
 * 14 days starting from Monday of the selected week offset:
 * week `weekOffset` (Mon-Sun) + the following week (Mon-Sun).
 */
export function getTwoWeekDays(bookedDates, weekOffset = 0, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const monday = getMonday(now)
  const windowStart = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + weekOffset * 7,
  )
  const todayValue = toDateInputValue(today)
  const booked = new Set(Array.isArray(bookedDates) ? bookedDates : [])

  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(
      windowStart.getFullYear(),
      windowStart.getMonth(),
      windowStart.getDate() + index,
    )
    const value = toDateInputValue(date)
    return {
      value,
      weekday: WEEKDAY_LABELS[index % 7],
      dayOfMonth: date.getDate(),
      isToday: value === todayValue,
      isPast: value < todayValue,
      isBooked: booked.has(value),
    }
  })
}

function parseLocalDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatWeekRange(startValue, endValue) {
  const start = parseLocalDate(startValue)
  const end = parseLocalDate(endValue)
  const startDay = start.getDate()
  const endDay = end.getDate()
  const startMonth = start.toLocaleDateString('en-IN', { month: 'short' })
  const endMonth = end.toLocaleDateString('en-IN', { month: 'short' })

  if (start.getMonth() === end.getMonth()) {
    return `${startDay}â€“${endDay} ${endMonth}`
  }
  return `${startDay} ${startMonth}â€“${endDay} ${endMonth}`
}

/** Labels for the two visible week ranges, e.g. ["14â€“20 Dec", "21â€“27 Dec"]. */
export function getWeekRangeLabels(weekOffset = 0, now = new Date()) {
  const days = getTwoWeekDays([], weekOffset, now)
  return [
    formatWeekRange(days[0].value, days[6].value),
    formatWeekRange(days[7].value, days[13].value),
  ]
}
