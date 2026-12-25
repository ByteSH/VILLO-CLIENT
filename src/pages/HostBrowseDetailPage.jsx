/*
 * Host browse detail page (/host/properties/:id): read-only dossier of any
 * property with owner details, images and booked dates. No booking UI/button.
 */

import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getHostBrowseProperty } from '../api/host'
import { getApiErrorMessage } from '../utils/errors'
import { formatDate, formatINR, formatLocalDate } from '../utils/format'

export default function HostBrowseDetailPage() {
  const { id } = useParams()
  return <HostBrowseDetail key={id} id={id} />
}

function HostBrowseDetail({ id }) {
  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getHostBrowseProperty(id, { signal: controller.signal })
      .then((data) => {
        setProperty(data)
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setNotFound(err?.response?.status === 404)
        setError(getApiErrorMessage(err, 'Could not load this property.'))
        setLoading(false)
      })

    return () => controller.abort()
  }, [id, reloadKey])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setError(null)
    setNotFound(false)
    setReloadKey((key) => key + 1)
  }, [])

  if (loading) {
    return (
      <main className="container py-5">
        <div className="state-box text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted mt-3 mb-0">Loading property details...</p>
        </div>
      </main>
    )
  }

  if (notFound) {
    return (
      <main className="container py-5">
        <div className="state-box text-center py-5 px-3">
          <h1 className="villo-heading mb-2">Property not found</h1>
          <p className="text-muted mb-4">
            This stay may have been removed or the link is incorrect.
          </p>
          <Link className="btn btn-outline-success book-btn" to="/host/properties">
            Back to all properties
          </Link>
        </div>
      </main>
    )
  }

  if (error || !property) {
    return (
      <main className="container py-5">
        <div
          className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          role="alert"
        >
          <div>
            <strong>Could not load this property.</strong> {error}
          </div>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={handleRetry}
          >
            Try again
          </button>
        </div>
        <Link to="/host/properties" className="back-link d-inline-flex mt-3">
          ← Back to all properties
        </Link>
      </main>
    )
  }

  const location = [property.city, property.district, property.state]
    .filter(Boolean)
    .join(', ')
  const hostInitial = property.host?.name?.charAt(0)?.toUpperCase() || 'H'
  const bookedDates = Array.isArray(property.bookedDates)
    ? property.bookedDates
    : []

  return (
    <main className="container page-shell host-browse-page">
      <Link to="/host/properties" className="back-link d-inline-flex mb-3">
        ← Back to all properties
      </Link>

      <header className="host-dossier-head">
        <div>
          <span className="villo-eyebrow">
            Host dossier · Listing #{property.id}
          </span>
          <h1 className="villo-heading mb-1">{property.title}</h1>
          <p className="host-browse-location mb-2">
            {location}
            {property.address ? ` · ${property.address}` : ''}
          </p>
          <div className="host-browse-meta">
            <span
              className={`amenity-chip ${property.pool ? 'is-on' : 'is-off'}`}
            >
              <span className="amenity-mark" aria-hidden="true">
                {property.pool ? '✓' : '✕'}
              </span>
              Pool
            </span>
            <span
              className={`amenity-chip ${property.turf ? 'is-on' : 'is-off'}`}
            >
              <span className="amenity-mark" aria-hidden="true">
                {property.turf ? '✓' : '✕'}
              </span>
              Turf
            </span>
          </div>
        </div>
        <div className="host-browse-price">
          <span className="property-price">
            {formatINR(property.pricePerNight)}
          </span>
          <span className="text-muted small"> / night</span>
        </div>
      </header>

      <div className="host-dossier-grid">
        <div className="host-dossier-main">
          <HostDossierGallery
            key={property.id}
            images={property.images || []}
            title={property.title}
          />

          <section className="host-dossier-card">
            <h2 className="host-dossier-card-title">About this stay</h2>
            <p className="host-dossier-description mb-0">
              {property.description || 'No description provided.'}
            </p>
          </section>

          <section className="host-dossier-card">
            <h2 className="host-dossier-card-title">Property facts</h2>
            <div className="host-dossier-facts">
              <div className="host-dossier-fact">
                <span className="fact-label">Guests</span>
                <span className="host-dossier-fact-value">
                  Up to {property.maxGuests}
                </span>
              </div>
              <div className="host-dossier-fact">
                <span className="fact-label">Bedrooms</span>
                <span className="host-dossier-fact-value">
                  {property.bedrooms ?? '—'}
                </span>
              </div>
              <div className="host-dossier-fact">
                <span className="fact-label">Bathrooms</span>
                <span className="host-dossier-fact-value">
                  {property.bathrooms ?? '—'}
                </span>
              </div>
              <div className="host-dossier-fact">
                <span className="fact-label">Pool</span>
                <span className="host-dossier-fact-value">
                  {property.pool ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="host-dossier-fact">
                <span className="fact-label">Turf</span>
                <span className="host-dossier-fact-value">
                  {property.turf ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="host-dossier-fact">
                <span className="fact-label">Address</span>
                <span className="host-dossier-fact-value">
                  {property.address || '—'}
                </span>
              </div>
            </div>
          </section>

          <section className="host-dossier-card">
            <h2 className="host-dossier-card-title">
              Booked dates (next 90 days)
            </h2>
            {bookedDates.length > 0 ? (
              <div className="host-dossier-booked-list">
                {bookedDates.map((date) => (
                  <span className="host-dossier-booked-chip" key={date}>
                    {formatLocalDate(date)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="host-dossier-description mb-0">
                No booked dates in the next 90 days.
              </p>
            )}
          </section>
        </div>

        <aside className="host-dossier-side">
          <section className="host-dossier-card host-dossier-host-card">
            <h2 className="host-dossier-card-title">Hosted by</h2>
            <div className="host-dossier-host-row">
              <span className="host-dossier-host-avatar" aria-hidden="true">
                {hostInitial}
              </span>
              <div>
                <p className="host-dossier-host-name mb-0">
                  {property.host?.name || 'VILLO host'}
                </p>
                <span className="host-dossier-host-meta">
                  Host #{property.host?.id ?? '—'}
                  {property.host?.joinedAt
                    ? ` · Joined ${formatDate(property.host.joinedAt)}`
                    : ''}
                </span>
              </div>
            </div>
          </section>

          <section className="host-dossier-card">
            <h2 className="host-dossier-card-title">Listing details</h2>
            <div className="host-dossier-price-row">
              <span>Price per night</span>
              <strong>{formatINR(property.pricePerNight)}</strong>
            </div>
            <div className="host-dossier-price-row">
              <span>Listing ID</span>
              <strong>#{property.id}</strong>
            </div>
            {property.createdAt && (
              <div className="host-dossier-price-row">
                <span>Listed on</span>
                <strong>{formatDate(property.createdAt)}</strong>
              </div>
            )}
            {property.updatedAt && (
              <div className="host-dossier-price-row">
                <span>Last updated</span>
                <strong>{formatDate(property.updatedAt)}</strong>
              </div>
            )}
          </section>

          <p className="host-dossier-note mb-0">
            Read-only host view. Booking and property editing are not available
            from this dossier.
          </p>
        </aside>
      </div>
    </main>
  )
}

function HostDossierGallery({ images = [], title }) {
  const sortedImages = [...images].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  )
  const coverIndex = sortedImages.findIndex((image) => image.cover)
  const [activeIndex, setActiveIndex] = useState(
    coverIndex >= 0 ? coverIndex : 0,
  )
  const [failedIds, setFailedIds] = useState(() => new Set())

  const activeImage = sortedImages[activeIndex] ?? sortedImages[0]
  const activeFailed = activeImage && failedIds.has(activeImage.id)

  function markFailed(imageId) {
    setFailedIds((previous) => new Set(previous).add(imageId))
  }

  return (
    <section className="host-dossier-gallery">
      <div className="host-dossier-main-img">
        {activeImage && !activeFailed ? (
          <img
            src={activeImage.url}
            alt={title}
            onError={() => markFailed(activeImage.id)}
          />
        ) : (
          <span className="host-browse-cover-fallback">VILLO</span>
        )}
      </div>

      {sortedImages.length > 1 && (
        <div
          className="host-dossier-thumbs"
          role="group"
          aria-label="Property images"
        >
          {sortedImages.map((image, index) => (
            <button
              key={image.id}
              type="button"
              className={`host-dossier-thumb ${
                index === activeIndex ? 'is-active' : ''
              }`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1} of ${sortedImages.length}`}
              aria-pressed={index === activeIndex}
            >
              {failedIds.has(image.id) ? (
                <span className="host-browse-cover-fallback">VILLO</span>
              ) : (
                <img
                  src={image.url}
                  alt=""
                  onError={() => markFailed(image.id)}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
