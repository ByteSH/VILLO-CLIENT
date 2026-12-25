/*
 * Host booking requests page (/host/bookings) with status tabs and confirm/reject actions.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getHostBookings } from '../api/bookings'
import { getApiErrorMessage } from '../utils/errors'
import {
  filterBookingsByStatus,
  getBookingStatusCounts,
  resolveBookingStatus,
} from '../utils/booking'
import BookingCard from '../components/BookingCard'
import BookingStatusTabs from '../components/BookingStatusTabs'
import HostBookingsCalendar from '../components/HostBookingsCalendar'

const HOST_EMPTY_STATES = {
  ALL: {
    title: 'No bookings yet',
    text: 'Booking requests for your properties will appear here.',
  },
  PENDING: {
    title: 'No pending requests',
    text: 'New booking requests waiting for your confirm or reject decision will appear here.',
  },
  CONFIRMED: {
    title: 'No confirmed bookings',
    text: 'Bookings you confirm for your properties will appear here.',
  },
  COMPLETED: {
    title: 'No completed stays',
    text: 'Past stays that have finished will appear here.',
  },
  CANCELLED: {
    title: 'No cancelled bookings',
    text: 'Rejected or cancelled booking requests will appear here.',
  },
}

function sortByCheckIn(bookings) {
  return [...bookings].sort((a, b) => {
    const aCheckIn = a.checkIn || ''
    const bCheckIn = b.checkIn || ''
    if (aCheckIn && bCheckIn && aCheckIn !== bCheckIn) {
      return aCheckIn.localeCompare(bCheckIn)
    }
    if (aCheckIn && !bCheckIn) return -1
    if (!aCheckIn && bCheckIn) return 1
    return Number(a.id || 0) - Number(b.id || 0)
  })
}

export default function HostBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState(null)
  const [activeTab, setActiveTab] = useState('ALL')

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

  const counts = useMemo(() => getBookingStatusCounts(bookings), [bookings])
  const isCalendarView = activeTab === 'CALENDAR'
  const visibleBookings = useMemo(
    () =>
      activeTab === 'CALENDAR'
        ? []
        : sortByCheckIn(filterBookingsByStatus(bookings, activeTab)),
    [bookings, activeTab],
  )
  const emptyState = HOST_EMPTY_STATES[activeTab] || HOST_EMPTY_STATES.ALL

  return (
    <main className="container page-shell">
      <Link to="/host" className="back-link d-inline-flex mb-3">
        ← Back to host dashboard
      </Link>

      <div className="host-header">
        <div>
          <span className="villo-eyebrow">Host space</span>
          <h1 className="villo-heading mb-1">Booking requests</h1>
          <p className="text-muted mb-0">
            Track pending, confirmed, completed and cancelled bookings on your
            properties.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/host" className="btn btn-outline-success book-btn">
            My properties
          </Link>
          <button
            type="button"
            className={`btn book-btn ${
              isCalendarView ? 'btn-success' : 'btn-outline-success'
            }`}
            onClick={() =>
              setActiveTab((current) =>
                current === 'CALENDAR' ? 'ALL' : 'CALENDAR',
              )
            }
            aria-pressed={isCalendarView}
          >
            <span aria-hidden="true">▦</span> Calendar
          </button>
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
          <div className="host-bookings-tabs-row">
            <BookingStatusTabs
              activeTab={activeTab}
              counts={counts}
              totalCount={bookings.length}
              onChange={setActiveTab}
            />
            {!isCalendarView && (
              <span className="host-bookings-sort-hint">
                <span aria-hidden="true">↑</span> Sorted by check-in · earliest
                first
              </span>
            )}
          </div>

          <div
            id="booking-tabpanel"
            role="tabpanel"
            aria-labelledby={`booking-tab-${activeTab.toLowerCase()}`}
          >
            {isCalendarView ? (
              <HostBookingsCalendar bookings={bookings} />
            ) : visibleBookings.length === 0 ? (
              <div className="state-box text-center py-5 px-3">
                <h2 className="villo-heading mb-2">{emptyState.title}</h2>
                <p className="text-muted mb-4">{emptyState.text}</p>
                {activeTab === 'ALL' ? (
                  <Link to="/host" className="btn btn-success book-btn">
                    Go to host dashboard
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline-success book-btn"
                    onClick={() => setActiveTab('ALL')}
                  >
                    View all requests
                  </button>
                )}
              </div>
            ) : (
              <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-2">
                {visibleBookings.map((booking) => (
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
          </div>
        </>
      )}
    </main>
  )
}
