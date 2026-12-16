import { toDateInputValue } from './format'

export const BOOKING_STATUS_CLASS = {
  PENDING: 'text-bg-warning',
  CONFIRMED: 'text-bg-success',
  CANCELLED: 'text-bg-danger',
  COMPLETED: 'text-bg-secondary',
}

export function bookingStatusClass(status) {
  return BOOKING_STATUS_CLASS[status] || 'text-bg-light border'
}

export function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0
  const [y1, m1, d1] = checkIn.split('-').map(Number)
  const [y2, m2, d2] = checkOut.split('-').map(Number)
  if ([y1, m1, d1, y2, m2, d2].some(Number.isNaN)) return 0
  return Math.round(
    (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000,
  )
}

export function canGuestCancel(booking) {
  if (!booking || !['PENDING', 'CONFIRMED'].includes(booking.status)) {
    return false
  }
  const today = toDateInputValue(new Date())
  return Boolean(booking.checkIn) && booking.checkIn > today
}
