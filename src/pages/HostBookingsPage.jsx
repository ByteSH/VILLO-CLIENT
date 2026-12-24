/*
 * Host booking requests page (/host/bookings) with status counts and confirm/reject actions.
 */

import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getHostBookings } from '../api/bookings'
import { getApiErrorMessage } from '../utils/errors'
import { resolveBookingStatus } from '../utils/booking'
import BookingCard from '../components/BookingCard'

export default function HostBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    getHostBookings({ signal: controller.signal })
      .then((data) => {
        setBookings(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(getApiErrorMessage(err, 'Could not load booking requests.'))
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
    setNotice(
      `Booking #${updated.id} is now ${resolveBookingStatus(updated)}.`,
    )
  }, [])

  const countByStatus = (target) =>
    bookings.filter((booking) => resolveBookingStatus(booking) === target)
      .length

  return (
    <main className="container page-shell">
      <Link to="/host" className="back-link d-inline-flex mb-3">
        â† Back to host dashboard
      </Link>

      <div className="host-header">
        <div>
          <span className="villo-eyebrow">Host space</span>
          <h1 className="villo-heading mb-1">Booking requests</h1>
          <p className="text-muted mb-0">
            Confirm or reject booking requests on your properties.
          </p>
        </div>
        <Link to="/host" className="btn btn-outline-success book-btn">
          My properties
        </Link>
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
          <p className="text-muted mt-3 mb-0">Loading bookings...</p>
        </div>
      )}

      {!loading && error && (
        <div
          className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          role="alert"
        >
          <div>
            <strong>Could not load booking requests.</strong> {error}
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

      {!loading && !error && (
        <>
          <div className="host-stats">
            <div className="host-stat host-stat--gold">
              <div className="host-stat-label">Pending</div>
              <div className="host-stat-value">
                {countByStatus('PENDING')}
              </div>
            </div>
            <div className="host-stat host-stat--active">
              <div className="host-stat-label">Confirmed</div>
              <div className="host-stat-value">
                {countByStatus('CONFIRMED')}
              </div>
            </div>
            <div className="host-stat">
              <div className="host-stat-label">Completed</div>
              <div className="host-stat-value">
                {countByStatus('COMPLETED')}
              </div>
            </div>
            <div className="host-stat host-stat--inactive">
              <div className="host-stat-label">Cancelled</div>
              <div className="host-stat-value">
                {countByStatus('CANCELLED')}
              </div>
            </div>
          </div>

          {bookings.length === 0 ? (
            <div className="state-box text-center py-5 px-3">
              <h2 className="villo-heading mb-2">No bookings yet</h2>
              <p className="text-muted mb-4">
                Booking requests for your properties will appear here.
              </p>
              <Link to="/host" className="btn btn-success book-btn">
                Go to host dashboard
              </Link>
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-lg-2 g-3">
              {bookings.map((booking) => (
                <div className="col" key={booking.id}>
                  <BookingCard
                    booking={booking}
                    mode="host"
                    onUpdated={handleUpdated}
                  />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  )
}
