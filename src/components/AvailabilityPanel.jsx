/*
 * Property detail booking sidebar: month calendar, check-in/check-out inputs,
 * local date/price validation using property.bookedDates, and a one-click Book Property flow.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createBooking } from '../api/bookings'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'
import { getApiErrorMessage } from '../utils/errors'
import {
  addDaysToInputValue,
  formatINR,
  toDateInputValue,
} from '../utils/format'
import { nightsBetween } from '../utils/booking'
import BookingCalendar from './BookingCalendar'

export default function AvailabilityPanel({ property }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()
  const minCheckIn = toDateInputValue(new Date())

  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [unavailable, setUnavailable] = useState(false)
  const [bookingError, setBookingError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const minCheckOut = checkIn
    ? addDaysToInputValue(checkIn, 1)
    : addDaysToInputValue(minCheckIn, 1)

  function resetFeedback() {
    setUnavailable(false)
    setBookingError(null)
  }

  function handleCalendarChange({ checkIn: nextCheckIn, checkOut: nextCheckOut }) {
    setCheckIn(nextCheckIn)
    setCheckOut(nextCheckOut)
    resetFeedback()
  }

  function handleCheckInChange(event) {
    const value = event.target.value
    setCheckIn(value)
    resetFeedback()
    if (checkOut && value && checkOut <= value) {
      setCheckOut(addDaysToInputValue(value, 1))
    }
  }

  function handleCheckOutChange(event) {
    setCheckOut(event.target.value)
    resetFeedback()
  }

  const nights =
    checkIn && checkOut && checkOut > checkIn
      ? nightsBetween(checkIn, checkOut)
      : 0
  const estimatedTotal = nights * Number(property.pricePerNight || 0)
  const hasValidPreview = nights > 0

  async function handleBook(event) {
    event.preventDefault()

    if (!checkIn || !checkOut) {
      setUnavailable(false)
      setBookingError('Select your check-in and check-out dates on the calendar.')
      return
    }
    if (checkIn < minCheckIn) {
      setUnavailable(false)
      setBookingError('Check-in cannot be in the past.')
      return
    }
    if (checkOut <= checkIn) {
      setUnavailable(false)
      setBookingError('Check-out must be after check-in.')
      return
    }
    if (1 > Number(property.maxGuests)) {
      setUnavailable(false)
      setBookingError(
        `This property allows up to ${property.maxGuests} guests.`,
      )
      return
    }
    if (!user) {
      navigate('/login', { state: { from: `/property/${property.id}` } })
      return
    }

    const bookedDates = Array.isArray(property.bookedDates)
      ? property.bookedDates
      : []
    if (bookedDates.some((date) => date >= checkIn && date < checkOut)) {
      setUnavailable(true)
      setBookingError(
        'Selected dates include booked nights. Please choose different dates.',
      )
      return
    }

    setSubmitting(true)
    setBookingError(null)
    setUnavailable(false)

    try {
      const created = await createBooking({
        propertyId: property.id,
        checkIn,
        checkOut,
        guests: 1,
      })
      const title = created.propertyTitle || property.title
      showToast(`Booking request sent for "${title}".`, 'success')
      navigate('/bookings', {
        state: {
          flash: `Booking request for "${title}" sent. Waiting for host confirmation.`,
        },
      })
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        'Could not create booking. Please try again.',
      )
      setBookingError(message)
      if (err?.response?.status === 409) {
        setUnavailable(true)
      }
      showToast(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <aside className="availability-panel">
      <div className="booking-price-head">
        <div>
          <span className="availability-price">
            {formatINR(property.pricePerNight)}
          </span>
          <span className="text-muted small"> / night</span>
        </div>
        <span className="booking-guest-pill">
          Up to {property.maxGuests} guests
        </span>
      </div>

      <BookingCalendar
        bookedDates={property.bookedDates}
        checkIn={checkIn}
        checkOut={checkOut}
        onChange={handleCalendarChange}
        onClear={() => {
          setCheckIn('')
          setCheckOut('')
          resetFeedback()
        }}
      />

      <div className="booking-date-row">
        <div>
          <label htmlFor="check-in" className="booking-field-label">
            Check-in
          </label>
          <input
            id="check-in"
            type="date"
            className="form-control"
            value={checkIn}
            min={minCheckIn}
            onChange={handleCheckInChange}
          />
        </div>
        <div>
          <label htmlFor="check-out" className="booking-field-label">
            Check-out
          </label>
          <input
            id="check-out"
            type="date"
            className="form-control"
            value={checkOut}
            min={minCheckOut}
            onChange={handleCheckOutChange}
          />
        </div>
      </div>

      {hasValidPreview && (
        <div className="booking-preview">
          <div className="booking-preview-row">
            <span>
              {formatINR(property.pricePerNight)} × {nights}{' '}
              {nights === 1 ? 'night' : 'nights'}
            </span>
            <span>{formatINR(estimatedTotal)}</span>
          </div>
          <div className="booking-preview-row is-total">
            <span>Estimated total</span>
            <span>{formatINR(estimatedTotal)}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleBook} noValidate>
        {bookingError && (
          <div className="alert alert-danger small py-2 mt-3 mb-0" role="alert">
            {bookingError}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-success book-btn w-100 mt-2"
          disabled={submitting}
        >
          {submitting && (
            <span
              className="spinner-border spinner-border-sm me-2"
              aria-hidden="true"
            />
          )}
          {submitting ? 'Booking...' : 'Book Property'}
        </button>
      </form>

      {unavailable && (
        <div
          className="availability-result mt-3 is-unavailable"
          role="status"
        >
          <div className="fw-semibold">
            Not available for these dates. Try different dates.
          </div>
        </div>
      )}
    </aside>
  )
}
