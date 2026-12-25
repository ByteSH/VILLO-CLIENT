/*
 * Booking detail page (/bookings/:id) with stay summary, price breakdown and guest cancel action.
 */

import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { cancelBooking, getBooking } from '../api/bookings'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'
import { getApiErrorMessage } from '../utils/errors'
import { formatDate, formatINR, formatLocalDate } from '../utils/format'
import {
  bookingStatusClass,
  canGuestCancel,
  nightsBetween,
  resolveBookingStatus,
} from '../utils/booking'

export default function BookingDetailPage() {
  const { id } = useParams()
  return <BookingDetail key={id} id={id} />
}

function BookingDetail({ id }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const isHost = user?.role === 'HOST'
  const backTo = isHost ? '/host/bookings' : '/bookings'
  const backLabel = isHost ? 'Back to booking requests' : 'Back to my bookings'
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [busyCancel, setBusyCancel] = useState(false)
  const [actionError, setActionError] = useState(null)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    getBooking(id, { signal: controller.signal })
      .then((data) => {
        setBooking(data)
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setNotFound(err?.response?.status === 404)
        setLoadError(
          getApiErrorMessage(err, 'Could not load this booking.'),
        )
        setLoading(false)
      })

    return () => controller.abort()
  }, [id, reloadKey])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setLoadError(null)
    setNotFound(false)
    setReloadKey((key) => key + 1)
  }, [])

  async function handleCancel() {
    if (!window.confirm('Cancel this booking?')) return
    setBusyCancel(true)
    setActionError(null)
    setNotice(null)
    try {
      const updated = await cancelBooking(booking.id)
      setBooking(updated)
      setNotice('Booking cancelled successfully.')
      showToast('Booking cancelled successfully.', 'success')
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not cancel booking.')
      setActionError(message)
      showToast(message, 'error')
    } finally {
      setBusyCancel(false)
    }
  }

  if (loading) {
    return (
      <main className="container py-5">
        <div className="state-box text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted mt-3 mb-0">Loading booking...</p>
        </div>
      </main>
    )
  }

  if (!loading && (loadError || !booking)) {
    return (
      <main className="container py-5">
        <div className="state-box text-center py-5 px-3">
          <h1 className="villo-heading mb-2">
            {notFound ? 'Booking not found' : 'Could not load booking'}
          </h1>
          <p className="text-muted mb-4">
            {notFound ? 'This booking does not exist.' : loadError}
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            {!notFound && (
              <button
                type="button"
                className="btn btn-success book-btn"
                onClick={handleRetry}
              >
                Try again
              </button>
            )}
            <Link to={backTo} className="btn btn-outline-success book-btn">
              ← {backLabel}
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const status = resolveBookingStatus(booking)
  const nights = nightsBetween(booking.checkIn, booking.checkOut)
  const isGuest = user && booking.guestId === user.id
  const showCancel = isGuest && canGuestCancel(booking)
  const propertyLink = isHost
    ? `/host/properties/${booking.propertyId}`
    : `/property/${booking.propertyId}`
  const statusHint = isHost
    ? {
        PENDING: 'Waiting for you to confirm or reject this booking request.',
        CONFIRMED: 'You confirmed this booking.',
        CANCELLED: 'This booking has been cancelled.',
        COMPLETED: 'This stay has been completed.',
      }[status]
    : {
        PENDING: 'Waiting for the host to confirm your request.',
        CONFIRMED: 'Your stay is confirmed. Have a great trip!',
        CANCELLED: 'This booking has been cancelled.',
        COMPLETED: 'This stay has been completed.',
      }[status]

  return (
    <main className="container page-shell">
      <Link to={backTo} className="back-link d-inline-flex mb-3">
        ← {backLabel}
      </Link>

      <header className="detail-header mb-4">
        <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
          <span className={`badge ${bookingStatusClass(status)}`}>
            {status}
          </span>
          <span className="text-muted small">Booking #{booking.id}</span>
        </div>
        <h1 className="villo-heading mb-2">{booking.propertyTitle}</h1>
        <p className="text-muted mb-0">
          Guest:{' '}
          <span className="fw-semibold text-body">{booking.guestName}</span>
        </p>
      </header>

      {notice && (
        <div className="alert alert-success small py-2" role="status">
          {notice}
        </div>
      )}
      {actionError && (
        <div className="alert alert-danger small py-2" role="alert">
          {actionError}
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-8">
          <section className="detail-section">
            <h2 className="detail-section-title">Stay details</h2>
            <div className="facts-grid">
              <div className="fact-item">
                <span className="fact-label">Check-in</span>
                <span className="fact-value">
                  {formatLocalDate(booking.checkIn)}
                </span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Check-out</span>
                <span className="fact-value">
                  {formatLocalDate(booking.checkOut)}
                </span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Nights</span>
                <span className="fact-value">{nights}</span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Guests</span>
                <span className="fact-value">{booking.guests}</span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Total</span>
                <span className="fact-value">
                  {formatINR(booking.totalAmount)}
                </span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Requested on</span>
                <span className="fact-value">
                  {formatDate(booking.createdAt)}
                </span>
              </div>
            </div>
          </section>
        </div>

        <div className="col-lg-4">
          <aside className="availability-panel">
            <h2 className="detail-section-title">Actions</h2>
            <p className="text-muted small">{statusHint}</p>

            <Link
              to={propertyLink}
              className="btn btn-outline-success book-btn w-100"
            >
              View property
            </Link>

            {showCancel && (
              <button
                type="button"
                className="btn btn-outline-danger book-btn w-100 mt-2"
                disabled={busyCancel}
                onClick={handleCancel}
              >
                {busyCancel && (
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  />
                )}
                {busyCancel ? 'Cancelling...' : 'Cancel booking'}
              </button>
            )}
          </aside>
        </div>
      </div>
    </main>
  )
}
