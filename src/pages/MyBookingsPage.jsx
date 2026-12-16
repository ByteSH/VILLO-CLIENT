import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getMyBookings } from '../api/bookings'
import { getApiErrorMessage } from '../utils/errors'
import BookingCard from '../components/BookingCard'

export default function MyBookingsPage() {
  const location = useLocation()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState(location.state?.flash || null)

  useEffect(() => {
    const controller = new AbortController()

    getMyBookings({ signal: controller.signal })
      .then((data) => {
        setBookings(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(getApiErrorMessage(err, 'Could not load your bookings.'))
        setLoading(false)
      })

    return () => controller.abort()
  }, [reloadKey])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  const handleUpdated = useCallback((updated) => {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === updated.id ? updated : booking,
      ),
    )
    setNotice(`Booking #${updated.id} is now ${updated.status}.`)
  }, [])

  return (
    <main className="container py-4 py-md-5">
      <div className="host-header">
        <div>
          <h1 className="villo-heading mb-1">My bookings</h1>
          <p className="text-muted mb-0">
            Track your stay requests and upcoming trips.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/reviews" className="btn btn-outline-success book-btn">
            My reviews
          </Link>
          <Link to="/" className="btn btn-outline-secondary book-btn">
            Browse stays
          </Link>
        </div>
      </div>

      {notice && (
        <div className="alert alert-success small py-2" role="status">
          {notice}
        </div>
      )}

      {loading && (
        <div className="state-box text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted mt-3 mb-0">Loading your bookings...</p>
        </div>
      )}

      {!loading && error && (
        <div
          className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          role="alert"
        >
          <div>
            <strong>Could not load your bookings.</strong> {error}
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

      {!loading && !error && bookings.length === 0 && (
        <div className="state-box text-center py-5 px-3">
          <h2 className="villo-heading mb-2">No bookings yet</h2>
          <p className="text-muted mb-4">
            Find a village stay and send your first booking request.
          </p>
          <Link to="/" className="btn btn-success book-btn">
            Explore stays
          </Link>
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="row row-cols-1 row-cols-lg-2 g-3">
          {bookings.map((booking) => (
            <div className="col" key={booking.id}>
              <BookingCard
                booking={booking}
                mode="guest"
                onUpdated={handleUpdated}
              />
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
