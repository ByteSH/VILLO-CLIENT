import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProperty } from '../api/properties'
import { getApiErrorMessage } from '../utils/errors'
import { formatDate } from '../utils/format'
import PropertyGallery from '../components/PropertyGallery'
import ReviewsSection from '../components/ReviewsSection'
import AvailabilityPanel from '../components/AvailabilityPanel'

export default function PropertyDetailPage() {
  const { id } = useParams()
  return <PropertyDetail key={id} id={id} />
}

function PropertyDetail({ id }) {
  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getProperty(id, { signal: controller.signal })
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
          <p className="text-muted mt-3 mb-0">Loading property...</p>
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
            This stay does not exist or is not available publicly.
          </p>
          <Link className="btn btn-success book-btn" to="/">
            Back to stays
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
        <Link to="/" className="back-link">
          ← Back to stays
        </Link>
      </main>
    )
  }

  const location = [property.city, property.district, property.state]
    .filter(Boolean)
    .join(', ')
  const reviewsLabel = property.reviewCount === 1 ? 'review' : 'reviews'

  return (
    <main className="container py-4 py-md-5">
      <Link to="/" className="back-link d-inline-flex mb-3">
        ← Back to stays
      </Link>

      <header className="mb-4">
        <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
          <span
            className={`badge ${
              property.status === 'ACTIVE' ? 'text-bg-success' : 'text-bg-danger'
            }`}
          >
            {property.status}
          </span>
          {property.bookedNow && (
            <span className="badge text-bg-danger">Booked now</span>
          )}
          {property.pool && <span className="badge text-bg-light border">Pool</span>}
          {property.turf && <span className="badge text-bg-light border">Turf</span>}
        </div>

        <h1 className="villo-heading mb-2">{property.title}</h1>
        <p className="detail-location mb-1">{location}</p>
        {property.address && (
          <p className="text-muted small mb-2">{property.address}</p>
        )}

        <div className="d-flex flex-wrap align-items-center gap-3 small">
          {property.avgRating != null ? (
            <span className="property-rating">
              <span className="rating-star" aria-hidden="true">
                ★
              </span>
              <span className="fw-semibold">
                {Number(property.avgRating).toFixed(1)}
              </span>
              <span className="text-muted">
                ({property.reviewCount} {reviewsLabel})
              </span>
            </span>
          ) : (
            <span className="text-muted">No reviews yet</span>
          )}
          {property.host?.name && (
            <span className="text-muted">
              Hosted by{' '}
              <span className="fw-semibold text-body">
                {property.host.name}
              </span>
              {property.host.joinedAt &&
                ` · Host since ${formatDate(property.host.joinedAt)}`}
            </span>
          )}
        </div>
      </header>

      <div className="row g-4">
        <div className="col-lg-8">
          <PropertyGallery
            key={property.id}
            images={property.images}
            title={property.title}
          />

          <section className="detail-section mt-4">
            <h2 className="detail-section-title">About this stay</h2>
            <p className="detail-description mb-0">{property.description}</p>
          </section>

          <section className="detail-section mt-4">
            <h2 className="detail-section-title">The stay</h2>
            <div className="facts-grid">
              <div className="fact-item">
                <span className="fact-label">Guests</span>
                <span className="fact-value">Up to {property.maxGuests}</span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Bedrooms</span>
                <span className="fact-value">{property.bedrooms ?? '—'}</span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Bathrooms</span>
                <span className="fact-value">{property.bathrooms ?? '—'}</span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Pool</span>
                <span className="fact-value">
                  {property.pool ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Turf</span>
                <span className="fact-value">
                  {property.turf ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </section>

          <ReviewsSection
            propertyId={property.id}
            reviewCount={property.reviewCount}
          />
        </div>

        <div className="col-lg-4">
          <div className="availability-sticky">
            <AvailabilityPanel property={property} />
          </div>
        </div>
      </div>
    </main>
  )
}
