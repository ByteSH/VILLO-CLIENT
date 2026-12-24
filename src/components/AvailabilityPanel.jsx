/*
 * Property detail booking sidebar: month calendar, check-in/check-out inputs and a one-click Book Property flow (availability check then create booking).
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { checkPropertyAvailability } from '../api/properties'
import { createBooking } from '../api/bookings'
import { useAuth } from '../context/auth'
import { getApiErrorMessage } from '../utils/errors'
import {
  addDaysToInputValue,
  formatINR,
  toDateInputValue,
} from '../utils/format'
import BookingCalendar from './BookingCalendar'

export default function AvailabilityPanel({ property }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const minCheckIn = toDateInputValue(new Date())

  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [unavailable, setUnavailable] = useState(false)
  const [bookingError, setBookingError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const minCheckOut = checkIn
    ? addDaysToInputValue(checkIn, 1)
    : addDaysToInputValue(minCheckIn, 1)
  const isOwnProperty = Boolean(user && property.host?.id === user.id)

  function resetFeedback() {
    setUnavailable(false)
    setBookingError(null)
  }

  function handleCalendarChange({ checkIn: nextCheckIn, checkOut: nextCheckOut }) {
    setCheckIn(nextCheckIn)
    setCheckOut(nextCheckOut)
    resetFeedback()
  }

  function handleClearDates() {
    setCheckIn('')
    setCheckOut('')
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

  async function handleBook(event) {
    event.preventDefault()

    if (!checkIn || !checkOut) {
      setUnavailable(false)
      setBookingError('Select your check-in and check-out dates on the calendar.')
      return
    }
    if (checkOut <= checkIn) {
      setUnavailable(false)
      setBookingError('Check-out must be after check-in.')
      return
    }
    if (!user) {
      navigate('/login', { state: { from: `/property/${property.id}` } })
      return
    }
    if (isOwnProperty) {
      setUnavailable(false)
      setBookingError("You can't book your own property.")
      return
    }

    setSubmitting(true)
    setBookingError(null)
    setUnavailable(false)

    let availability
    try {
      availability = await checkPropertyAvailability(property.id, {
        checkIn,
        checkOut,
      })
    } catch (err) {
      setBookingError(getApiErrorMessage(err, 'Could not check availability.'))
      setSubmitting(false)
      return
    }

    if (!availability?.available) {
      setUnavailable(true)
      setSubmitting(false)
      return
    }

    try {
      const created = await createBooking({
        propertyId: property.id,
        checkIn,
        checkOut,
        guests: 1,
      })
      navigate('/bookings', {
        state: {
          flash: `Booking request for "${
            created.propertyTitle || property.title
          }" sent. Waiting for host confirmation.`,
        },
      })
    } catch (err) {
      setBookingError(
        getApiErrorMessage(
          err,
          'Could not create booking. Please try again.',
        ),
      )
      if (err?.response?.status === 409) {
        setUnavailable(true)
      }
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
        onClear={handleClearDates}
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

      <form onSubmit={handleBook} noValidate>
        {bookingError && (
          <div className="alert alert-danger small py-2 mt-3 mb-3" role="alert">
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
