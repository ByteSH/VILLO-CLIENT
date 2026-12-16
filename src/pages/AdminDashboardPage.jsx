import { useCallback, useEffect, useState } from 'react'
import { approveProperty, getAdminStats } from '../api/admin'
import { getApiErrorMessage } from '../utils/errors'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [propertyId, setPropertyId] = useState('')
  const [approving, setApproving] = useState(false)
  const [approveError, setApproveError] = useState(null)
  const [approveResult, setApproveResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    getAdminStats({ signal: controller.signal })
      .then((data) => {
        setStats(data)
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(getApiErrorMessage(err, 'Could not load admin stats.'))
        setLoading(false)
      })

    return () => controller.abort()
  }, [reloadKey])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  async function handleApprove(event) {
    event.preventDefault()
    setApproveError(null)
    setApproveResult(null)

    const trimmed = String(propertyId).trim()
    const id = Number(trimmed)
    if (!trimmed || !Number.isInteger(id) || id < 1) {
      setApproveError('Enter a valid property ID.')
      return
    }

    setApproving(true)
    try {
      const updated = await approveProperty(id)
      setApproveResult(updated)
      setPropertyId('')
      try {
        const freshStats = await getAdminStats()
        setStats(freshStats)
      } catch {
        // keep showing the previous stats if refresh fails
      }
    } catch (err) {
      setApproveError(
        getApiErrorMessage(err, 'Could not approve the property.'),
      )
    } finally {
      setApproving(false)
    }
  }

  return (
    <main className="container py-4 py-md-5">
      <div className="host-header">
        <div>
          <h1 className="villo-heading mb-1">Admin dashboard</h1>
          <p className="text-muted mb-0">
            Platform overview and property moderation.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-success book-btn"
          onClick={handleRetry}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {loading && (
        <div className="state-box text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted mt-3 mb-0">Loading admin stats...</p>
        </div>
      )}

      {!loading && error && (
        <div
          className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          role="alert"
        >
          <div>
            <strong>Could not load admin stats.</strong> {error}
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

      {!loading && !error && stats && (
        <>
          <section className="detail-section mb-4">
            <h2 className="detail-section-title">Users</h2>
            <div className="host-stats mb-0">
              <div className="host-stat">
                <div className="host-stat-label">Total users</div>
                <div className="host-stat-value">{stats.totalUsers}</div>
              </div>
              <div className="host-stat">
                <div className="host-stat-label">Hosts</div>
                <div className="host-stat-value">{stats.totalHosts}</div>
              </div>
              <div className="host-stat">
                <div className="host-stat-label">Guests</div>
                <div className="host-stat-value">{stats.totalGuests}</div>
              </div>
            </div>
          </section>

          <section className="detail-section mb-4">
            <h2 className="detail-section-title">Properties</h2>
            <div className="host-stats mb-0">
              <div className="host-stat">
                <div className="host-stat-label">Total</div>
                <div className="host-stat-value">{stats.totalProperties}</div>
              </div>
              <div className="host-stat host-stat--active">
                <div className="host-stat-label">Active</div>
                <div className="host-stat-value">{stats.activeProperties}</div>
              </div>
              <div className="host-stat host-stat--draft">
                <div className="host-stat-label">Draft</div>
                <div className="host-stat-value">{stats.draftProperties}</div>
              </div>
              <div className="host-stat host-stat--inactive">
                <div className="host-stat-label">Inactive</div>
                <div className="host-stat-value">
                  {stats.inactiveProperties}
                </div>
              </div>
            </div>
          </section>

          <section className="detail-section mb-4">
            <h2 className="detail-section-title">Bookings</h2>
            <div className="host-stats mb-0">
              <div className="host-stat">
                <div className="host-stat-label">Total</div>
                <div className="host-stat-value">{stats.totalBookings}</div>
              </div>
              <div className="host-stat host-stat--draft">
                <div className="host-stat-label">Pending</div>
                <div className="host-stat-value">{stats.pendingBookings}</div>
              </div>
              <div className="host-stat host-stat--active">
                <div className="host-stat-label">Confirmed</div>
                <div className="host-stat-value">
                  {stats.confirmedBookings}
                </div>
              </div>
              <div className="host-stat">
                <div className="host-stat-label">Completed</div>
                <div className="host-stat-value">
                  {stats.completedBookings}
                </div>
              </div>
              <div className="host-stat host-stat--inactive">
                <div className="host-stat-label">Cancelled</div>
                <div className="host-stat-value">
                  {stats.cancelledBookings}
                </div>
              </div>
            </div>
          </section>

          <section className="detail-section mb-4">
            <h2 className="detail-section-title">Reviews</h2>
            <div className="host-stats mb-0">
              <div className="host-stat">
                <div className="host-stat-label">Total reviews</div>
                <div className="host-stat-value">{stats.totalReviews}</div>
              </div>
              <div className="host-stat">
                <div className="host-stat-label">Average rating</div>
                <div className="host-stat-value">
                  {stats.avgRating != null
                    ? `★ ${Number(stats.avgRating).toFixed(1)}`
                    : '—'}
                </div>
              </div>
            </div>
          </section>

          <section className="detail-section">
            <h2 className="detail-section-title">Approve a property</h2>
            <p className="text-muted small mb-3">
              Moderation action for a DRAFT or INACTIVE property. Approving
              sets its status to ACTIVE.
            </p>

            {approveError && (
              <div className="alert alert-danger small py-2" role="alert">
                {approveError}
              </div>
            )}
            {approveResult && (
              <div className="alert alert-success small py-2" role="status">
                Property #{approveResult.id} &ldquo;{approveResult.title}&rdquo;
                {' '}is now {approveResult.status}.
              </div>
            )}

            <form
              onSubmit={handleApprove}
              noValidate
              className="d-flex flex-wrap align-items-end gap-2"
            >
              <div className="admin-approve-field">
                <label
                  htmlFor="approve-property-id"
                  className="form-label small fw-semibold"
                >
                  Property ID
                </label>
                <input
                  id="approve-property-id"
                  type="number"
                  min="1"
                  step="1"
                  className="form-control"
                  value={propertyId}
                  onChange={(event) => {
                    setPropertyId(event.target.value)
                    setApproveError(null)
                  }}
                  placeholder="e.g. 6"
                />
              </div>
              <button
                type="submit"
                className="btn btn-success book-btn"
                disabled={approving}
              >
                {approving && (
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  />
                )}
                {approving ? 'Approving...' : 'Approve property'}
              </button>
            </form>
          </section>
        </>
      )}
    </main>
  )
}
