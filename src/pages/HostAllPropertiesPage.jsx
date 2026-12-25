/*
 * Host all-properties browse page (/host/properties): read-only directory of
 * every property with its owner details. Host accounts cannot book from here.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllHostBrowseProperties } from '../api/host'
import { getApiErrorMessage } from '../utils/errors'
import { formatDate, formatINR } from '../utils/format'

export default function HostAllPropertiesPage() {
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    getAllHostBrowseProperties({ signal: controller.signal })
      .then((data) => {
        setProperties(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(
          getApiErrorMessage(err, 'Could not load all properties right now.'),
        )
        setLoading(false)
      })

    return () => controller.abort()
  }, [reloadKey])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  const filteredProperties = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return properties
    return properties.filter((property) =>
      [
        property.title,
        property.city,
        property.district,
        property.state,
        property.address,
        property.host?.name,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    )
  }, [properties, search])

  return (
    <main className="container page-shell host-browse-page">
      <div className="host-header">
        <div>
          <span className="villo-eyebrow">Host directory</span>
          <h1 className="villo-heading mb-1">All properties</h1>
          <p className="text-muted mb-0">
            Browse every stay listed on VILLO with its owner details. This view
            is read-only — booking is disabled for host accounts.
          </p>
        </div>
        {!loading && !error && properties.length > 0 && (
          <span className="count-pill">
            {filteredProperties.length !== properties.length
              ? `${filteredProperties.length} of ${properties.length} properties`
              : `${properties.length} ${
                  properties.length === 1 ? 'property' : 'properties'
                }`}
          </span>
        )}
      </div>

      {!loading && !error && properties.length > 0 && (
        <div className="host-browse-toolbar">
          <label htmlFor="host-browse-search" className="visually-hidden">
            Search properties or hosts
          </label>
          <input
            id="host-browse-search"
            type="search"
            className="form-control host-browse-search"
            placeholder="Search by stay, location or host"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      )}

      {loading && (
        <div className="state-box text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted mt-3 mb-0">Loading all properties...</p>
        </div>
      )}

      {!loading && error && (
        <div
          className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          role="alert"
        >
          <div>
            <strong>Could not load properties.</strong> {error}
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
            Properties listed on VILLO will appear here.
          </p>
          <Link to="/host" className="btn btn-outline-success book-btn">
            Back to my properties
          </Link>
        </div>
      )}

      {!loading && !error && properties.length > 0 && filteredProperties.length === 0 && (
        <div className="state-box text-center py-5 px-3">
          <h2 className="villo-heading mb-2">No properties match your search</h2>
          <p className="text-muted mb-4">
            Try a different stay name, location or host name.
          </p>
          <button
            type="button"
            className="btn btn-outline-success book-btn"
            onClick={() => setSearch('')}
          >
            Clear search
          </button>
        </div>
      )}

      {!loading && !error && filteredProperties.length > 0 && (
        <div className="host-browse-list">
          {filteredProperties.map((property) => {
            const location = [
              property.city,
              property.district,
              property.state,
            ]
              .filter(Boolean)
              .join(', ')
            const hostInitial =
              property.host?.name?.charAt(0)?.toUpperCase() || 'H'

            return (
              <article className="host-browse-card" key={property.id}>
                <Link
                  to={`/host/properties/${property.id}`}
                  className="host-browse-cover"
                  aria-label={`View details for ${property.title}`}
                >
                  {property.coverImage ? (
                    <img
                      src={property.coverImage}
                      alt={property.title}
                      loading="lazy"
                    />
                  ) : (
                    <span className="host-browse-cover-fallback">VILLO</span>
                  )}
                </Link>

                <div className="host-browse-body">
                  <div className="host-browse-top">
                    <div className="host-browse-heading">
                      <span className="host-browse-id">
                        Listing #{property.id}
                      </span>
                      <h2 className="host-browse-title">
                        <Link to={`/host/properties/${property.id}`}>
                          {property.title}
                        </Link>
                      </h2>
                      <p className="host-browse-location mb-0">
                        {location}
                        {property.address ? ` · ${property.address}` : ''}
                      </p>
                    </div>
                    <div className="host-browse-price">
                      <span className="property-price">
                        {formatINR(property.pricePerNight)}
                      </span>
                      <span className="text-muted small"> / night</span>
                    </div>
                  </div>

                  <div className="host-browse-meta">
                    <span className="host-browse-chip">
                      Up to {property.maxGuests} guests
                    </span>
                    {property.bedrooms != null && (
                      <span className="host-browse-chip">
                        {property.bedrooms}{' '}
                        {property.bedrooms === 1 ? 'bedroom' : 'bedrooms'}
                      </span>
                    )}
                    {property.bathrooms != null && (
                      <span className="host-browse-chip">
                        {property.bathrooms}{' '}
                        {property.bathrooms === 1 ? 'bathroom' : 'bathrooms'}
                      </span>
                    )}
                    <span
                      className={`amenity-chip ${
                        property.pool ? 'is-on' : 'is-off'
                      }`}
                    >
                      <span className="amenity-mark" aria-hidden="true">
                        {property.pool ? '✓' : '✕'}
                      </span>
                      Pool
                    </span>
                    <span
                      className={`amenity-chip ${
                        property.turf ? 'is-on' : 'is-off'
                      }`}
                    >
                      <span className="amenity-mark" aria-hidden="true">
                        {property.turf ? '✓' : '✕'}
                      </span>
                      Turf
                    </span>
                  </div>

                  <div className="host-browse-host">
                    <span className="host-browse-host-avatar" aria-hidden="true">
                      {hostInitial}
                    </span>
                    <span className="host-browse-host-text">
                      <span className="host-browse-host-name">
                        {property.host?.name || 'VILLO host'}
                      </span>
                      <span className="host-browse-host-meta">
                        Host #{property.host?.id ?? '—'}
                        {property.host?.joinedAt
                          ? ` · Host since ${formatDate(property.host.joinedAt)}`
                          : ''}
                      </span>
                    </span>
                    <Link
                      to={`/host/properties/${property.id}`}
                      className="host-browse-link"
                    >
                      View details
                    </Link>
                  </div>

                  <div className="host-browse-foot">
                    {property.createdAt && (
                      <span>Listed {formatDate(property.createdAt)}</span>
                    )}
                    {property.updatedAt && (
                      <span>Updated {formatDate(property.updatedAt)}</span>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}
