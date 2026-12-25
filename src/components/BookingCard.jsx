/*
 * Booking summary card with status badge, stay details and role-based actions (cancel/confirm/reject).
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cancelBooking, decideHostBooking } from '../api/bookings'
import { useToast } from '../context/toast'
import { getApiErrorMessage } from '../utils/errors'
import { formatINR, formatLocalDate } from '../utils/format'
import {
  bookingStatusClass,
  canGuestCancel,
  nightsBetween,
  resolveBookingStatus,
} from '../utils/booking'

export default function BookingCard({ booking, mode = 'guest', onUpdated }) {
  const { showToast } = useToast()
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState(null)

  const nights = nightsBetween(booking.checkIn, booking.checkOut)
  const status = resolveBookingStatus(booking)

  async function handleCancel() {
    if (!window.confirm('Cancel this booking?')) return
    setBusy('cancel')
    setError(null)
    try {
      const updated = await cancelBooking(booking.id)
      onUpdated?.(updated)
      showToast(`Booking #${updated.id} cancelled.`, 'success')
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not cancel booking.')
      setError(message)
      showToast(message, 'error')
    } finally {
      setBusy(null)
    }
  }

  async function handleDecision(targetStatus) {
    if (
      targetStatus === 'CANCELLED' &&
      !window.confirm('Reject this booking request?')
    ) {
      return
    }
    setBusy(targetStatus)
    setError(null)
    try {
      const updated = await decideHostBooking(booking.id, targetStatus)
      onUpdated?.(updated)
      showToast(
        `Booking #${updated.id} ${
          targetStatus === 'CONFIRMED' ? 'confirmed' : 'rejected'
        }.`,
        'success',
      )
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not update booking.')
      setError(message)
      showToast(message, 'error')
    } finally {
      setBusy(null)
    }
  }

  const showGuestCancel = mode === 'guest' && canGuestCancel(booking)
  const showHostDecision = mode === 'host' && status === 'PENDING'
  const isHostView = mode === 'host'
  const propertyLink = isHostView
    ? `/host/properties/${booking.propertyId}`
    : `/property/${booking.propertyId}`
  const detailsLink = isHostView
    ? `/host/bookings/${booking.id}`
    : `/bookings/${booking.id}`

  return (
    <article
      className={`card booking-card h-100 booking-card--${String(
        status,
      ).toLowerCase()}${isHostView ? ' booking-card--host' : ''}`}
    >
      <div className="card-body d-flex flex-column">
        <div className="booking-head">
          <h2 className="booking-property-title mb-0">
            <Link to={propertyLink} className="property-title-link">
              {booking.propertyTitle}
            </Link>
          </h2>
          <span
            className={`badge booking-status-badge ${bookingStatusClass(
              status,
            )}`}
          >
            {status}
          </span>
        </div>

        <div
          className={isHostView ? 'booking-meta booking-meta--host' : 'booking-meta mb-3'}
        >
          <span>Booking #{booking.id}</span>
          {mode === 'host' && (
            <>
              <span aria-hidden="true">•</span>
              <span>Guest: {booking.guestName}</span>
            </>
          )}
        </div>

        <div
          className={
            isHostView ? 'booking-dates booking-dates--host' : 'booking-dates mb-3'
          }
        >
          <div
            className={`booking-date-box${
              isHostView ? ' booking-date-box--checkin' : ''
            }`}
          >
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

        <div
          className={
            isHostView
              ? 'booking-price-row booking-price-row--host'
              : 'booking-price-row mt-auto mb-2'
          }
        >
          <div>
            <span className="text-muted small">
              {nights} {nights === 1 ? 'night' : 'nights'}
            </span>
            <div className="property-price">
              {formatINR(booking.totalAmount)}
            </div>
          </div>
          <Link
            to={detailsLink}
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

        {showHostDecision && (
          <div
            className={
              isHostView ? 'd-flex booking-actions--host' : 'd-flex gap-2'
            }
          >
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
