import { useState } from 'react'
import { checkPropertyAvailability } from '../api/properties'
import { getApiErrorMessage } from '../utils/errors'
import {
  addDaysToInputValue,
  formatINR,
  toDateInputValue,
} from '../utils/format'

export default function AvailabilityPanel({ property }) {
  const minCheckIn = toDateInputValue(new Date())
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [result, setResult] = useState(null)
  const [checkError, setCheckError] = useState(null)
  const [checking, setChecking] = useState(false)

  const minCheckOut = checkIn
    ? addDaysToInputValue(checkIn, 1)
    : addDaysToInputValue(minCheckIn, 1)

  function handleCheckInChange(event) {
    const value = event.target.value
    setCheckIn(value)
    setResult(null)
    setCheckError(null)
    if (checkOut && value && checkOut <= value) {
      setCheckOut(addDaysToInputValue(value, 1))
    }
  }

  function handleCheckOutChange(event) {
    setCheckOut(event.target.value)
    setResult(null)
    setCheckError(null)
  }

  async function handleCheckAvailability(event) {
    event.preventDefault()

    if (!checkIn || !checkOut) {
      setResult(null)
      setCheckError('Please select both check-in and check-out dates.')
      return
    }
    if (checkOut <= checkIn) {
      setResult(null)
      setCheckError('Check-out must be after check-in.')
      return
    }

    setChecking(true)
    setCheckError(null)
    setResult(null)

    try {
      const data = await checkPropertyAvailability(property.id, {
        checkIn,
        checkOut,
      })
      setResult(data)
    } catch (err) {
      setCheckError(getApiErrorMessage(err, 'Could not check availability.'))
    } finally {
      setChecking(false)
    }
  }

  function handleBook() {
    window.alert(`Booking for "${property.title}" is coming soon.`)
  }

  const nightsLabel =
    result && result.nights === 1 ? 'night' : 'nights'

  return (
    <aside className="availability-panel">
      <div className="mb-3">
        <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
          <div className="availability-price-wrap">
            <span className="availability-price">
              {formatINR(property.pricePerNight)}
            </span>
            <span className="text-muted small"> / night</span>
          </div>
          {property.bookedNow ? (
            <span className="badge text-bg-danger">Booked now</span>
          ) : property.bookingStatus ? (
            <span className="badge text-bg-warning">
              Upcoming · {property.bookingStatus}
            </span>
          ) : (
            <span className="badge text-bg-success">Open for booking</span>
          )}
        </div>
        <div className="text-muted small mt-1">
          Up to {property.maxGuests} guests
        </div>
      </div>

      <form onSubmit={handleCheckAvailability} noValidate>
        <div className="mb-3">
          <label htmlFor="check-in" className="form-label small fw-semibold">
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

        <div className="mb-3">
          <label htmlFor="check-out" className="form-label small fw-semibold">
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

        {checkError && (
          <div className="alert alert-danger small py-2 mb-3" role="alert">
            {checkError}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-outline-success book-btn w-100"
          disabled={checking}
        >
          {checking && (
            <span
              className="spinner-border spinner-border-sm me-2"
              aria-hidden="true"
            />
          )}
          {checking ? 'Checking...' : 'Check availability'}
        </button>
      </form>

      {result && (
        <div
          className={`availability-result mt-3 ${
            result.available ? 'is-available' : 'is-unavailable'
          }`}
          role="status"
        >
          {result.available ? (
            <>
              <div className="fw-semibold mb-1">
                Available for your dates
              </div>
              <div className="small">
                {result.nights} {nightsLabel} ·{' '}
                {formatINR(result.pricePerNight)} / night
              </div>
              <div className="d-flex justify-content-between fw-semibold mt-2 pt-2 border-top">
                <span>Total</span>
                <span>{formatINR(result.totalAmount)}</span>
              </div>
            </>
          ) : (
            <div className="fw-semibold">
              Not available for these dates. Try different dates.
            </div>
          )}
        </div>
      )}

      {result?.available && (
        <button
          type="button"
          className="btn btn-success book-btn w-100 mt-3"
          onClick={handleBook}
        >
          Book Property
        </button>
      )}
    </aside>
  )
}
