import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyReviews } from '../api/reviews'
import { getApiErrorMessage } from '../utils/errors'
import { formatDate } from '../utils/format'

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getMyReviews({ signal: controller.signal })
      .then((data) => {
        setReviews(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(getApiErrorMessage(err, 'Could not load your reviews.'))
        setLoading(false)
      })

    return () => controller.abort()
  }, [reloadKey])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  return (
    <main className="container py-4 py-md-5">
      <div className="host-header">
        <div>
          <h1 className="villo-heading mb-1">My reviews</h1>
          <p className="text-muted mb-0">
            Reviews you have written for completed stays.
          </p>
        </div>
        <Link to="/bookings" className="btn btn-outline-success book-btn">
          My bookings
        </Link>
      </div>

      {loading && (
        <div className="state-box text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted mt-3 mb-0">Loading your reviews...</p>
        </div>
      )}

      {!loading && error && (
        <div
          className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          role="alert"
        >
          <div>
            <strong>Could not load your reviews.</strong> {error}
          </div>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={handleRetry}
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && reviews.length === 0 && (
        <div className="state-box text-center py-5 px-3">
          <h2 className="villo-heading mb-2">No reviews yet</h2>
          <p className="text-muted mb-4">
            Complete a stay, then share your experience from My bookings.
          </p>
          <Link to="/bookings" className="btn btn-success book-btn">
            Go to my bookings
          </Link>
        </div>
      )}

      {!loading && !error && reviews.length > 0 && (
        <div className="row row-cols-1 row-cols-lg-2 g-3">
          {reviews.map((review) => (
            <div className="col" key={review.id}>
              <article className="detail-section h-100">
                <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-1">
                  <h2 className="detail-section-title mb-0">
                    <Link
                      to={`/property/${review.propertyId}`}
                      className="property-title-link"
                    >
                      {review.propertyTitle}
                    </Link>
                  </h2>
                  <span className="badge text-bg-light border">
                    Booking #{review.bookingId}
                  </span>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <span
                    className="rating-stars"
                    aria-label={`Rated ${review.rating} out of 5`}
                  >
                    {'★'.repeat(review.rating || 0)}
                    {'☆'.repeat(Math.max(0, 5 - (review.rating || 0)))}
                  </span>
                  <span className="text-muted small">
                    {formatDate(review.createdAt)}
                  </span>
                </div>

                {review.comment ? (
                  <p className="review-comment mb-0">{review.comment}</p>
                ) : (
                  <p className="text-muted small fst-italic mb-0">
                    No comment added.
                  </p>
                )}
              </article>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
