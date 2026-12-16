import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cancelBooking, decideHostBooking } from '../api/bookings'
import { getApiErrorMessage } from '../utils/errors'
import { formatINR, formatLocalDate } from '../utils/format'
import { bookingStatusClass, canGuestCancel, nightsBetween } from '../utils/booking'

export default function BookingCard({ booking, mode = 'guest', onUpdated }) {
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState(null)

  const nights = nightsBetween(booking.checkIn, booking.checkOut)

  async function handleCancel() {
    if (!window.confirm('Cancel this booking?')) return
    setBusy('cancel')
    setError(null)
    try {
      const updated = await cancelBooking(booking.id)
      onUpdated?.(updated)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not cancel booking.'))
    } finally {
      setBusy(null)
    }
  }

  async function handleDecision(status) {
    if (
      status === 'CANCELLED' &&
      !window.confirm('Reject this booking request?')
    ) {
      return
    }
    setBusy(status)
    setError(null)
    try {
      const updated = await decideHostBooking(booking.id, status)
      onUpdated?.(updated)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update booking.'))
    } finally {
      setBusy(null)
    }
  }

  const showGuestCancel = mode === 'guest' && canGuestCancel(booking)
  const showHostDecision = mode === 'host' && booking.status === 'PENDING'

  return (
    <article
      className={`card booking-card h-100 booking-card--${String(
        booking.status || '',
      ).toLowerCase()}`}
    >
      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
          <h2 className="booking-property-title mb-0">
            <Link
              to={`/property/${booking.propertyId}`}
              className="property-title-link"
            >
              {booking.propertyTitle}
            </Link>
          </h2>
          <span
            className={`badge booking-status-badge ${bookingStatusClass(
              booking.status,
            )}`}
          >
            {booking.status}
          </span>
        </div>

        <div className="booking-meta mb-3">
          <span>Booking #{booking.id}</span>
          {mode === 'host' && (
            <>
              <span aria-hidden="true">•</span>
              <span>Guest: {booking.guestName}</span>
            </>
          )}
        </div>

        <div className="booking-dates mb-3">
          <div className="booking-date-box">
            <span className="fact-label">Check-in</span>
            <span className="fact-value">
              {formatLocalDate(booking.checkIn)}
            </span>
          </div>
          <div className="booking-date-box">
            <span className="fact-label">Check-out</span>
            <span className="fact-value">
              {formatLocalDate(booking.checkOut)}
            </span>
          </div>
          <div className="booking-date-box">
            <span className="fact-label">Guests</span>
            <span className="fact-value">{booking.guests}</span>
          </div>
        </div>

        <div className="d-flex align-items-end justify-content-between gap-3 mt-auto mb-2">
          <div>
            <span className="text-muted small">
              {nights} {nights === 1 ? 'night' : 'nights'}
            </span>
            <div className="property-price">
              {formatINR(booking.totalAmount)}
            </div>
          </div>
          <Link
            to={`/bookings/${booking.id}`}
            className="btn btn-sm btn-outline-secondary book-btn"
          >
            Details
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger small py-2 mb-2" role="alert">
            {error}
          </div>
        )}

        {showGuestCancel && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger book-btn w-100"
            disabled={Boolean(busy)}
            onClick={handleCancel}
          >
            {busy === 'cancel' && (
              <span
                className="spinner-border spinner-border-sm me-1"
                aria-hidden="true"
              />
            )}
            {busy === 'cancel' ? 'Cancelling...' : 'Cancel booking'}
          </button>
        )}

        {mode === 'guest' && booking.status === 'COMPLETED' && (
          <Link
            to={`/bookings/${booking.id}`}
            className="btn btn-sm btn-success book-btn w-100"
          >
            Review stay
          </Link>
        )}

        {showHostDecision && (
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-success book-btn flex-fill"
              disabled={Boolean(busy)}
              onClick={() => handleDecision('CONFIRMED')}
            >
              {busy === 'CONFIRMED' && (
                <span
                  className="spinner-border spinner-border-sm me-1"
                  aria-hidden="true"
                />
              )}
              {busy === 'CONFIRMED' ? 'Confirming...' : 'Confirm'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger book-btn flex-fill"
              disabled={Boolean(busy)}
              onClick={() => handleDecision('CANCELLED')}
            >
              {busy === 'CANCELLED' && (
                <span
                  className="spinner-border spinner-border-sm me-1"
                  aria-hidden="true"
                />
              )}
              {busy === 'CANCELLED' ? 'Rejecting...' : 'Reject'}
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
