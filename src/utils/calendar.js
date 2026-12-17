import { toDateInputValue } from './format'

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/**
 * 14 days starting from Monday of the current week:
 * current week (Mon-Sun) + next week (Mon-Sun).
 */
export function getTwoWeekDays(bookedDates, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const jsDay = today.getDay() // 0 = Sunday
  const offsetToMonday = jsDay === 0 ? -6 : 1 - jsDay
  const monday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + offsetToMonday,
  )
  const todayValue = toDateInputValue(today)
  const booked = new Set(Array.isArray(bookedDates) ? bookedDates : [])

  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + index,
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
