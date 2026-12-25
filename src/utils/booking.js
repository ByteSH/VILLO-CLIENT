/*
 * Booking display helpers: status classes, status fallback from dates, nights count and guest cancel eligibility.
 */

import { toDateInputValue } from './format'

export const BOOKING_STATUS_CLASS = {
  PENDING: 'text-bg-warning',
  CONFIRMED: 'text-bg-success',
  CANCELLED: 'text-bg-danger',
  COMPLETED: 'text-bg-secondary',
}

export const BOOKING_STATUS_COUNTS = {
  PENDING: 0,
  CONFIRMED: 0,
  COMPLETED: 0,
  CANCELLED: 0,
}

/**
 * Some backend versions return status directly; if it is missing we derive a
 * sensible display state from the booking dates.
 */
export function resolveBookingStatus(booking) {
  if (!booking) return 'PENDING'
  if (booking.status) return booking.status
  const today = toDateInputValue(new Date())
  if (booking.checkOut && booking.checkOut <= today) return 'COMPLETED'
  if (
    booking.checkIn &&
    booking.checkOut &&
    booking.checkIn <= today &&
    booking.checkOut > today
  ) {
    return 'CONFIRMED'
  }
  return 'PENDING'
}

export function bookingStatusClass(status) {
  return BOOKING_STATUS_CLASS[status] || 'text-bg-light border'
}

export function getBookingStatusCounts(bookings) {
  return (Array.isArray(bookings) ? bookings : []).reduce(
    (counts, booking) => {
      const status = resolveBookingStatus(booking)
      if (status in counts) counts[status] += 1
      return counts
    },
    { ...BOOKING_STATUS_COUNTS },
  )
}

export function filterBookingsByStatus(bookings, status) {
  if (!Array.isArray(bookings)) return []
  if (status === 'ALL') return bookings
  return bookings.filter(
    (booking) => resolveBookingStatus(booking) === status,
  )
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
  const status = resolveBookingStatus(booking)
  if (!booking || !['PENDING', 'CONFIRMED'].includes(status)) {
    return false
  }
  const today = toDateInputValue(new Date())
  return Boolean(booking.checkIn) && booking.checkIn > today
}
