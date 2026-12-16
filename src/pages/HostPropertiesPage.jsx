import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getHostProperties } from '../api/host'
import { getApiErrorMessage } from '../utils/errors'
import { formatINR } from '../utils/format'
import PropertyStatusActions from '../components/PropertyStatusActions'

export default function HostPropertiesPage() {
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [statusErrors, setStatusErrors] = useState({})

  useEffect(() => {
    const controller = new AbortController()

    getHostProperties({ signal: controller.signal })
      .then((data) => {
        setProperties(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(getApiErrorMessage(err, 'Could not load your properties.'))
        setLoading(false)
      })

    return () => controller.abort()
  }, [reloadKey])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  const handleStatusUpdated = useCallback((updated) => {
    setProperties((previous) =>
      previous.map((item) => (item.id === updated.id ? updated : item)),
    )
    setStatusErrors((previous) => ({ ...previous, [updated.id]: null }))
  }, [])

  const handleStatusError = useCallback((id, message) => {
    setStatusErrors((previous) => ({ ...previous, [id]: message }))
  }, [])

  const countByStatus = (status) =>
    properties.filter((property) => property.status === status).length

  return (
    <main className="container py-4 py-md-5">
      <div className="host-header">
        <div>
          <h1 className="villo-heading mb-1">Host dashboard</h1>
          <p className="text-muted mb-0">
            Manage your properties, photos and listing status.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/host/bookings" className="btn btn-outline-success book-btn">
            Booking requests
          </Link>
          <Link to="/host/properties/new" className="btn btn-success book-btn">
            + Add property
          </Link>
        </div>
      </div>

      {loading && (
        <div className="state-box text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted mt-3 mb-0">Loading your properties...</p>
        </div>
      )}

      {!loading && error && (
        <div
          className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          role="alert"
        >
          <div>
            <strong>Could not load your properties.</strong> {error}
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
            <div className="host-stat">
              <div className="host-stat-label">Total</div>
              <div className="host-stat-value">{properties.length}</div>
            </div>
            <div className="host-stat host-stat--active">
              <div className="host-stat-label">Active</div>
              <div className="host-stat-value">
                {countByStatus('ACTIVE')}
              </div>
            </div>
            <div className="host-stat host-stat--draft">
              <div className="host-stat-label">Draft</div>
              <div className="host-stat-value">{countByStatus('DRAFT')}</div>
            </div>
            <div className="host-stat host-stat--inactive">
              <div className="host-stat-label">Inactive</div>
              <div className="host-stat-value">
                {countByStatus('INACTIVE')}
              </div>
            </div>
          </div>

          {properties.length === 0 ? (
            <div className="state-box text-center py-5 px-3">
              <h2 className="villo-heading mb-2">No properties yet</h2>
              <p className="text-muted mb-4">
                List your village home and start hosting guests.
              </p>
              <Link
                to="/host/properties/new"
                className="btn btn-success book-btn"
              >
                Add your first property
              </Link>
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
              {properties.map((property) => {
                const isActive = property.status === 'ACTIVE'
                const location = [
                  property.city,
                  property.district,
                  property.state,
                ]
                  .filter(Boolean)
                  .join(', ')

                return (
                  <div className="col" key={property.id}>
                    <article
                      className={`card property-card h-100 ${
                        isActive
                          ? 'property-card--active'
                          : 'property-card--inactive'
                      }`}
                    >
                      <div className="property-cover">
                        {property.coverImage ? (
                          <img
                            src={property.coverImage}
                            alt={property.title}
                            className="property-cover-img"
                            loading="lazy"
                          />
                        ) : (
                          <div className="property-cover-fallback">VILLO</div>
                        )}
                        <span
                          className={`badge property-status-badge ${
                            isActive ? 'text-bg-success' : 'text-bg-danger'
                          }`}
                        >
                          {property.status}
                        </span>
                      </div>

                      <div className="card-body d-flex flex-column">
                        <h2 className="property-title mb-1">
                          <Link
                            to={`/host/properties/${property.id}/edit`}
                            className="property-title-link"
                          >
                            {property.title}
                          </Link>
                        </h2>
                        <p className="property-location">{location}</p>

                        <div className="property-meta mb-2">
                          <span>Up to {property.maxGuests} guests</span>
                          {property.bedrooms != null && (
                            <>
                              <span aria-hidden="true">•</span>
                              <span>
                                {property.bedrooms}{' '}
                                {property.bedrooms === 1 ? 'bed' : 'beds'}
                              </span>
                            </>
                          )}
                          {property.bathrooms != null && (
                            <>
                              <span aria-hidden="true">•</span>
                              <span>
                                {property.bathrooms}{' '}
                                {property.bathrooms === 1 ? 'bath' : 'baths'}
                              </span>
                            </>
                          )}
                        </div>

                        <div className="property-price-wrap">
                          <span className="property-price">
                            {formatINR(property.pricePerNight)}
                          </span>
                          <span className="text-muted small"> / night</span>
                        </div>

                        {statusErrors[property.id] && (
                          <div
                            className="alert alert-danger small py-2 mt-2 mb-0"
                            role="alert"
                          >
                            {statusErrors[property.id]}
                          </div>
                        )}

                        <div className="host-card-actions">
                          <Link
                            to={`/host/properties/${property.id}/edit`}
                            className="btn btn-sm btn-outline-success book-btn"
                          >
                            Edit
                          </Link>
                          <PropertyStatusActions
                            property={property}
                            onUpdated={handleStatusUpdated}
                            onError={(message) =>
                              handleStatusError(property.id, message)
                            }
                          />
                        </div>
                      </div>
                    </article>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </main>
  )
}
