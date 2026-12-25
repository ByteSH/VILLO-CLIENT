/*
 * My bookings page (/bookings) listing the logged-in user's bookings with status tabs.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getMyBookings } from '../api/bookings'
import { getApiErrorMessage } from '../utils/errors'
import {
  filterBookingsByStatus,
  getBookingStatusCounts,
  resolveBookingStatus,
} from '../utils/booking'
import BookingCard from '../components/BookingCard'
import BookingStatusTabs from '../components/BookingStatusTabs'

const GUEST_EMPTY_STATES = {
  ALL: {
    title: 'No bookings yet',
    text: 'Find a village stay and send your first booking request.',
  },
  PENDING: {
    title: 'No pending requests',
    text: 'Your booking requests waiting for host confirmation will appear here.',
  },
  CONFIRMED: {
    title: 'No confirmed stays',
    text: 'Stays your host has confirmed will appear here.',
  },
  COMPLETED: {
    title: 'No completed stays',
    text: 'Stays you have finished will appear here.',
  },
  CANCELLED: {
    title: 'No cancelled bookings',
    text: 'Bookings you cancelled or the host rejected will appear here.',
  },
}

export default function MyBookingsPage() {
  const location = useLocation()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState(location.state?.flash || null)
  const [activeTab, setActiveTab] = useState('ALL')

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
    setNotice(
      `Booking #${updated.id} is now ${resolveBookingStatus(updated)}.`,
    )
  }, [])

  const counts = useMemo(() => getBookingStatusCounts(bookings), [bookings])
  const visibleBookings = useMemo(
    () => filterBookingsByStatus(bookings, activeTab),
    [bookings, activeTab],
  )
  const emptyState = GUEST_EMPTY_STATES[activeTab] || GUEST_EMPTY_STATES.ALL

  return (
    <main className="container page-shell">
      <div className="host-header">
        <div>
          <span className="villo-eyebrow">Your trips</span>
          <h1 className="villo-heading mb-1">My bookings</h1>
          <p className="text-muted mb-0">
            Track your pending, confirmed, completed and cancelled stays.
          </p>
        </div>
        <Link to="/" className="btn btn-outline-success book-btn">
          Browse stays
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

      {!loading && !error && (
        <>
          <BookingStatusTabs
            activeTab={activeTab}
            counts={counts}
            totalCount={bookings.length}
            onChange={setActiveTab}
          />

          <div
            id="booking-tabpanel"
            role="tabpanel"
            aria-labelledby={`booking-tab-${activeTab.toLowerCase()}`}
          >
            {visibleBookings.length === 0 ? (
              <div className="state-box text-center py-5 px-3">
                <h2 className="villo-heading mb-2">{emptyState.title}</h2>
                <p className="text-muted mb-4">{emptyState.text}</p>
                {activeTab === 'ALL' ? (
                  <Link to="/" className="btn btn-success book-btn">
                    Explore stays
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline-success book-btn"
                    onClick={() => setActiveTab('ALL')}
                  >
                    View all bookings
                  </button>
                )}
              </div>
            ) : (
              <div className="row row-cols-1 row-cols-lg-2 g-3">
                {visibleBookings.map((booking) => (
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
          </div>
        </>
      )}
    </main>
  )
}
