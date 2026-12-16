import { useState } from 'react'
import { createBookingReview } from '../api/reviews'
import { getApiErrorMessage } from '../utils/errors'

export default function ReviewForm({ bookingId, onCreated }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError('Please select a rating from 1 to 5.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      const review = await createBookingReview(bookingId, {
        rating,
        comment: comment.trim() || null,
      })
      onCreated?.(review)
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Could not submit review. Please try again.'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="alert alert-danger small py-2" role="alert">
          {error}
        </div>
      )}

      <div className="mb-3">
        <span className="form-label small fw-semibold d-block">
          Rating *
        </span>
        <div className="rating-input" role="group" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={`rating-star-btn ${
                star <= rating ? 'is-active' : ''
              }`}
              aria-label={`${star} star${star === 1 ? '' : 's'}`}
              aria-pressed={star <= rating}
              onClick={() => {
                setRating(star)
                setError(null)
              }}
            >
              ★
            </button>
          ))}
          <span className="text-muted small ms-2">
            {rating ? `${rating} / 5` : 'Select a rating'}
          </span>
        </div>
      </div>

      <div className="mb-3">
        <label
          htmlFor="review-comment"
          className="form-label small fw-semibold"
        >
          Comment (optional)
        </label>
        <textarea
          id="review-comment"
          className="form-control"
          rows={3}
          maxLength={1000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Share what you liked about the stay..."
        />
        <div className="form-text">{comment.length} / 1000</div>
      </div>

      <button
        type="submit"
        className="btn btn-success book-btn"
        disabled={submitting}
      >
        {submitting && (
          <span
            className="spinner-border spinner-border-sm me-2"
            aria-hidden="true"
          />
        )}
        {submitting ? 'Submitting...' : 'Submit review'}
      </button>
    </form>
  )
}
