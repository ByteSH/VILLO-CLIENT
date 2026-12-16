import { useCallback, useEffect, useState } from 'react'
import { getPropertyReviews } from '../api/properties'
import { getApiErrorMessage } from '../utils/errors'
import { formatDate } from '../utils/format'

const PAGE_SIZE = 5

export default function ReviewsSection({ propertyId, reviewCount }) {
  const [reviews, setReviews] = useState([])
  const [page, setPage] = useState(0)
  const [pageInfo, setPageInfo] = useState({
    number: 0,
    totalPages: 0,
    totalElements: reviewCount ?? 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getPropertyReviews(propertyId, {
      page,
      size: PAGE_SIZE,
      signal: controller.signal,
    })
      .then((data) => {
        const info = data.page ?? data
        const content = Array.isArray(data.content) ? data.content : []
        setReviews(content)
        setPageInfo({
          number: info.number ?? page,
          totalPages: info.totalPages ?? 0,
          totalElements: info.totalElements ?? content.length,
        })
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(getApiErrorMessage(err, 'Failed to load reviews.'))
        setLoading(false)
      })

    return () => controller.abort()
  }, [propertyId, page, reloadKey])

  const goToPage = useCallback((nextPage) => {
    setLoading(true)
    setError(null)
    setPage(nextPage)
  }, [])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  return (
    <section className="detail-section mt-4">
      <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
        <h2 className="detail-section-title mb-0">Guest reviews</h2>
        {pageInfo.totalElements > 0 && (
          <span className="text-muted small">
            {pageInfo.totalElements}{' '}
            {pageInfo.totalElements === 1 ? 'review' : 'reviews'}
          </span>
        )}
      </div>

      {loading && (
        <div className="text-muted small py-2">
          <span
            className="spinner-border spinner-border-sm me-2"
            aria-hidden="true"
          />
          Loading reviews...
        </div>
      )}

      {!loading && error && (
        <div
          className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-0"
          role="alert"
        >
          <span>{error}</span>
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
        <p className="text-muted mb-0">No reviews yet.</p>
      )}

      {!loading && !error && reviews.length > 0 && (
        <>
          <div className="review-list">
            {reviews.map((review) => (
              <article key={review.id} className="review-item">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                  <div className="d-flex align-items-center gap-2">
                    <span className="review-avatar" aria-hidden="true">
                      {review.guestName?.charAt(0)?.toUpperCase() || 'G'}
                    </span>
                    <span className="fw-semibold">{review.guestName}</span>
                  </div>
                  <span className="text-muted small">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                <div
                  className="rating-stars mb-1"
                  aria-label={`Rated ${review.rating} out of 5`}
                >
                  {'★'.repeat(review.rating || 0)}
                  {'☆'.repeat(Math.max(0, 5 - (review.rating || 0)))}
                </div>
                {review.comment && (
                  <p className="review-comment mb-0">{review.comment}</p>
                )}
              </article>
            ))}
          </div>

          {pageInfo.totalPages > 1 && (
            <div className="d-flex align-items-center justify-content-between gap-3 mt-3">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                disabled={page <= 0}
                onClick={() => goToPage(page - 1)}
              >
                Previous
              </button>
              <span className="text-muted small">
                Page {pageInfo.number + 1} of {pageInfo.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                disabled={page + 1 >= pageInfo.totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
