/*
 * Property detail page (/property/:id): compact layout with gallery, description, stay facts and the booking sidebar.
 */

import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProperty } from '../api/properties'
import { getApiErrorMessage } from '../utils/errors'
import PropertyGallery from '../components/PropertyGallery'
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
            This stay may have been removed or the link is incorrect.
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
          â† Back to stays
        </Link>
      </main>
    )
  }

  const location = [property.city, property.district, property.state]
    .filter(Boolean)
    .join(', ')

  return (
    <main className="container detail-page">
      <Link to="/" className="back-link d-inline-flex mb-2">
        â† Back to stays
      </Link>

      <header className="detail-header mb-2">
        <h1 className="villo-heading detail-title mb-1">{property.title}</h1>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <p className="detail-location mb-0">
            {location}
            {property.address ? ` Â· ${property.address}` : ''}
          </p>
          {property.pool && (
            <span className="amenity-chip is-on">
              <span className="amenity-mark" aria-hidden="true">
                âœ“
              </span>
              Pool
            </span>
          )}
          {property.turf && (
            <span className="amenity-chip is-on">
              <span className="amenity-mark" aria-hidden="true">
                âœ“
              </span>
              Turf
            </span>
          )}
        </div>
      </header>

      <div className="row g-3">
        <div className="col-lg-8">
          <PropertyGallery
            key={property.id}
            images={property.images}
            title={property.title}
          />

          <div className="row g-2 g-md-3 detail-info-row">
            <div className="col-md-7">
              <section className="detail-section h-100">
                <h2 className="detail-section-title">About this stay</h2>
                <p className="detail-description mb-0">{property.description}</p>
              </section>
            </div>

            <div className="col-md-5">
              <section className="detail-section h-100">
                <h2 className="detail-section-title">The stay</h2>
                <div className="facts-grid">
                  <div className="fact-item">
                    <span className="fact-label">Guests</span>
                    <span className="fact-value">
                      Up to {property.maxGuests}
                    </span>
                  </div>
                  <div className="fact-item">
                    <span className="fact-label">Bedrooms</span>
                    <span className="fact-value">{property.bedrooms ?? 'â€”'}</span>
                  </div>
                  <div className="fact-item">
                    <span className="fact-label">Bathrooms</span>
                    <span className="fact-value">
                      {property.bathrooms ?? 'â€”'}
                    </span>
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
            </div>
          </div>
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
