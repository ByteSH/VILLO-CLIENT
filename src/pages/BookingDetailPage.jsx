import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { cancelBooking, getBooking } from '../api/bookings'
import { getMyReviews } from '../api/reviews'
import { useAuth } from '../context/auth'
import { getApiErrorMessage } from '../utils/errors'
import { formatDate, formatINR, formatLocalDate } from '../utils/format'
import {
  bookingStatusClass,
  canGuestCancel,
  nightsBetween,
} from '../utils/booking'
import ReviewForm from '../components/ReviewForm'

export default function BookingDetailPage() {
  const { id } = useParams()
  return <BookingDetail key={id} id={id} />
}

function ReviewSummary({ review }) {
  return (
    <div>
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
        <span
          className="rating-stars"
          aria-label={`Rated ${review.rating} out of 5`}
        >
          {'★'.repeat(review.rating || 0)}
          {'☆'.repeat(Math.max(0, 5 - (review.rating || 0)))}
        </span>
        <span className="text-muted small">{formatDate(review.createdAt)}</span>
      </div>
      {review.comment ? (
        <p className="review-comment mb-2">{review.comment}</p>
      ) : (
        <p className="text-muted small fst-italic mb-2">No comment added.</p>
      )}
      <Link to="/reviews" className="back-link">
        View all my reviews →
      </Link>
    </div>
  )
}

function BookingDetail({ id }) {
  const { user } = useAuth()
  const [booking, setBooking] = useState(null)
  const [existingReview, setExistingReview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [busyCancel, setBusyCancel] = useState(false)
  const [actionError, setActionError] = useState(null)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      getBooking(id, { signal: controller.signal }),
      getMyReviews({ signal: controller.signal }),
    ])
      .then(([bookingData, myReviews]) => {
        setBooking(bookingData)
        const list = Array.isArray(myReviews) ? myReviews : []
        setExistingReview(
          list.find((review) => review.bookingId === bookingData.id) || null,
        )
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
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not cancel booking.'))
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
            <Link to="/bookings" className="btn btn-outline-success book-btn">
              Back to my bookings
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const nights = nightsBetween(booking.checkIn, booking.checkOut)
  const isGuest = user && booking.guestId === user.id
  const showCancel = isGuest && canGuestCancel(booking)
  const showReviewSection = isGuest && booking.status === 'COMPLETED'

  return (
    <main className="container py-4 py-md-5">
      <Link to="/bookings" className="back-link d-inline-flex mb-3">
        ← Back to my bookings
      </Link>

      <header className="mb-4">
        <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
          <span className={`badge ${bookingStatusClass(booking.status)}`}>
            {booking.status}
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

          {showReviewSection && (
            <section className="detail-section mt-4">
              <h2 className="detail-section-title">Your review</h2>
              {existingReview ? (
                <ReviewSummary review={existingReview} />
              ) : (
                <>
                  <p className="text-muted small mb-3">
                    How was your stay? Your review will appear on the
                    property page.
                  </p>
                  <ReviewForm
                    bookingId={booking.id}
                    onCreated={(review) => {
                      setExistingReview(review)
                      setNotice('Review submitted successfully.')
                    }}
                  />
                </>
              )}
            </section>
          )}
        </div>

        <div className="col-lg-4">
          <aside className="availability-panel">
            <h2 className="detail-section-title">Actions</h2>
            <p className="text-muted small">
              {booking.status === 'PENDING' &&
                'Waiting for the host to confirm your request.'}
              {booking.status === 'CONFIRMED' &&
                'Your stay is confirmed. Have a great trip!'}
              {booking.status === 'CANCELLED' &&
                'This booking has been cancelled.'}
              {booking.status === 'COMPLETED' &&
                (existingReview
                  ? 'This stay has been completed and reviewed.'
                  : 'This stay has been completed. Share your experience!')}
            </p>

            <Link
              to={`/property/${booking.propertyId}`}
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
