import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProperties } from '../api/properties'
import { getApiErrorMessage } from '../utils/errors'
import PropertyCard from '../components/PropertyCard'

export default function PropertyListPage() {
  const navigate = useNavigate()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getProperties({ signal: controller.signal })
      .then((data) => {
        setProperties(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(getApiErrorMessage(err, 'Failed to load properties.'))
        setLoading(false)
      })

    return () => controller.abort()
  }, [reloadKey])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }, [])

  const handleBook = useCallback(
    (property) => {
      navigate(`/property/${property.id}`)
    },
    [navigate],
  )

  return (
    <main className="container py-4 py-md-5">
      <div className="d-flex align-items-end justify-content-between gap-3 mb-4">
        <div>
          <h1 className="villo-heading mb-1">Explore stays</h1>
          <p className="text-muted mb-0">
            Handpicked village homes for a quiet escape.
          </p>
        </div>
        {!loading && !error && (
          <span className="badge rounded-pill text-bg-light border property-count">
            {properties.length}{' '}
            {properties.length === 1 ? 'property' : 'properties'}
          </span>
        )}
      </div>

      {loading && (
        <div className="state-box text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted mt-3 mb-0">Loading properties...</p>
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
        <div className="state-box text-center py-5 text-muted">
          No properties available right now.
        </div>
      )}

      {!loading && !error && properties.length > 0 && (
        <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onBook={handleBook}
            />
          ))}
        </div>
      )}
    </main>
  )
}
