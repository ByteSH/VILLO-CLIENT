/*
 * Host dashboard (/host): stats and the host's property list with edit links.
 */

import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getHostProperties } from '../api/host'
import { getApiErrorMessage } from '../utils/errors'
import { formatINR } from '../utils/format'

export default function HostPropertiesPage() {
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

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

  return (
    <main className="container page-shell">
      <div className="host-header">
        <div>
          <span className="villo-eyebrow">Host space</span>
          <h1 className="villo-heading mb-1">Your properties</h1>
          <p className="text-muted mb-0">
            Manage listings, photos and booking requests.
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

      {!loading && !error && properties.length === 0 && (
        <div className="state-box text-center py-5 px-3">
          <h2 className="villo-heading mb-2">No properties yet</h2>
          <p className="text-muted mb-4">
            List your village home and start hosting guests.
          </p>
          <Link to="/host/properties/new" className="btn btn-success book-btn">
            Add your first property
          </Link>
        </div>
      )}

      {!loading && !error && properties.length > 0 && (
        <>
          <div className="d-flex justify-content-end mb-3">
            <span className="count-pill">
              {properties.length}{' '}
              {properties.length === 1 ? 'property' : 'properties'}
            </span>
          </div>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-3 g-md-4">
            {properties.map((property) => {
              const location = [
                property.city,
                property.district,
                property.state,
              ]
                .filter(Boolean)
                .join(', ')

              return (
                <div className="col" key={property.id}>
                  <article className="card property-card h-100">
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

                      <div className="property-badges mb-2">
                        <span className="guest-count">
                          Up to {property.maxGuests} guests
                        </span>
                        {property.bedrooms != null && (
                          <span className="guest-count">
                            {property.bedrooms}{' '}
                            {property.bedrooms === 1 ? 'bed' : 'beds'}
                          </span>
                        )}
                        {property.bathrooms != null && (
                          <span className="guest-count">
                            {property.bathrooms}{' '}
                            {property.bathrooms === 1 ? 'bath' : 'baths'}
                          </span>
                        )}
                      </div>

                      <div className="property-badges mb-2">
                        <span
                          className={`amenity-chip ${
                            property.pool ? 'is-on' : 'is-off'
                          }`}
                        >
                          <span className="amenity-mark" aria-hidden="true">
                            {property.pool ? 'âœ“' : 'âœ•'}
                          </span>
                          Pool
                        </span>
                        <span
                          className={`amenity-chip ${
                            property.turf ? 'is-on' : 'is-off'
                          }`}
                        >
                          <span className="amenity-mark" aria-hidden="true">
                            {property.turf ? 'âœ“' : 'âœ•'}
                          </span>
                          Turf
                        </span>
                      </div>

                      <div className="property-price-wrap mt-auto">
                        <span className="property-price">
                          {formatINR(property.pricePerNight)}
                        </span>
                        <span className="text-muted small"> / night</span>
                      </div>

                      <div className="host-card-actions">
                        <Link
                          to={`/host/properties/${property.id}/edit`}
                          className="btn btn-sm btn-success book-btn w-100"
                        >
                          Edit property
                        </Link>
                      </div>
                    </div>
                  </article>
                </div>
              )
            })}
          </div>
        </>
      )}
    </main>
  )
}
