import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProperties } from '../api/properties'
import { getApiErrorMessage } from '../utils/errors'
import PropertyCard from '../components/PropertyCard'
import FilterDrawer from '../components/FilterDrawer'

const DEFAULT_FILTERS = {
  cities: [],
  minPrice: null,
  maxPrice: null,
  minGuests: null,
  maxGuests: null,
  pool: 'any',
  turf: 'any',
  status: 'ACTIVE',
  sort: 'default',
  fromDate: '',
  toDate: '',
}

const PRICE_STEP = 50

export default function PropertyListPage() {
  const navigate = useNavigate()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)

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

  const handleFilterChange = useCallback((patch) => {
    setFilters((previous) => ({ ...previous, ...patch }))
  }, [])

  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
  }, [])

  const handleCloseFilters = useCallback(() => {
    setFiltersOpen(false)
  }, [])

  const handleOpenFilters = useCallback(() => {
    setFiltersOpen(true)
  }, [])

  const cities = useMemo(
    () =>
      [...new Set(properties.map((property) => property.city).filter(Boolean))].sort(
        (a, b) => a.localeCompare(b),
      ),
    [properties],
  )

  const priceBounds = useMemo(() => {
    const prices = properties
      .map((property) => Number(property.pricePerNight))
      .filter((price) => Number.isFinite(price))
    if (prices.length === 0) return { min: 0, max: 0 }
    return {
      min: Math.floor(Math.min(...prices) / 100) * 100,
      max: Math.ceil(Math.max(...prices) / 100) * 100,
    }
  }, [properties])

  const guestBounds = useMemo(() => {
    const guests = properties
      .map((property) => Number(property.maxGuests))
      .filter((count) => Number.isFinite(count))
    if (guests.length === 0) return { min: 1, max: 1 }
    return { min: Math.min(...guests), max: Math.max(...guests) }
  }, [properties])

  const effMinPrice = filters.minPrice ?? priceBounds.min
  const effMaxPrice = filters.maxPrice ?? priceBounds.max
  const effMinGuests = filters.minGuests ?? guestBounds.min
  const effMaxGuests = filters.maxGuests ?? guestBounds.max

  const filteredProperties = useMemo(() => {
    const list = properties.filter((property) => {
      if (
        filters.cities.length > 0 &&
        !filters.cities.includes(property.city)
      ) {
        return false
      }

      const price = Number(property.pricePerNight)
      if (price < effMinPrice || price > effMaxPrice) return false

      const guests = Number(property.maxGuests)
      if (guests < effMinGuests || guests > effMaxGuests) return false

      if (
        filters.pool !== 'any' &&
        Boolean(property.pool) !== (filters.pool === 'yes')
      ) {
        return false
      }
      if (
        filters.turf !== 'any' &&
        Boolean(property.turf) !== (filters.turf === 'yes')
      ) {
        return false
      }

      if (filters.status !== 'ALL' && property.status !== filters.status) {
        return false
      }

      const startDate = filters.fromDate || filters.toDate
      const endDate = filters.toDate || filters.fromDate
      if (startDate && endDate && startDate <= endDate) {
        const booked = Array.isArray(property.bookedDates)
          ? property.bookedDates
          : []
        if (booked.some((date) => date >= startDate && date <= endDate)) {
          return false
        }
      }

      return true
    })

    if (filters.sort === 'rating-desc' || filters.sort === 'rating-asc') {
      const direction = filters.sort === 'rating-desc' ? -1 : 1
      return [...list].sort((a, b) => {
        const aRating = a.avgRating == null ? null : Number(a.avgRating)
        const bRating = b.avgRating == null ? null : Number(b.avgRating)
        if (aRating == null && bRating == null) return 0
        if (aRating == null) return 1
        if (bRating == null) return -1
        return (aRating - bRating) * direction
      })
    }

    return list
  }, [
    properties,
    filters,
    effMinPrice,
    effMaxPrice,
    effMinGuests,
    effMaxGuests,
  ])

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.cities.length > 0) count += 1
    if (
      priceBounds.max > priceBounds.min &&
      (effMinPrice > priceBounds.min || effMaxPrice < priceBounds.max)
    ) {
      count += 1
    }
    if (
      guestBounds.max > guestBounds.min &&
      (effMinGuests > guestBounds.min || effMaxGuests < guestBounds.max)
    ) {
      count += 1
    }
    if (filters.pool !== 'any') count += 1
    if (filters.turf !== 'any') count += 1
    if (filters.status !== 'ACTIVE') count += 1
    if (filters.sort !== 'default') count += 1

    const startDate = filters.fromDate || filters.toDate
    const endDate = filters.toDate || filters.fromDate
    if (startDate && endDate && startDate <= endDate) count += 1
    return count
  }, [
    filters,
    effMinPrice,
    effMaxPrice,
    effMinGuests,
    effMaxGuests,
    priceBounds,
    guestBounds,
  ])

  const hasProperties = !loading && !error && properties.length > 0

  return (
    <>
      <main className="container py-4 py-md-5">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
          <div>
            <h1 className="villo-heading mb-1">Explore stays</h1>
            <p className="text-muted mb-0">
              Handpicked village homes for a quiet escape.
            </p>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-success book-btn filter-open-btn"
              onClick={handleOpenFilters}
              aria-haspopup="dialog"
              disabled={loading || Boolean(error)}
            >
              Filters
              {activeFilterCount > 0 && (
                <span className="filter-count-badge">
                  {activeFilterCount}
                </span>
              )}
            </button>
            {hasProperties && (
              <span className="badge rounded-pill text-bg-light border property-count">
                {filteredProperties.length !== properties.length
                  ? `${filteredProperties.length} of ${properties.length} stays`
                  : `${properties.length} ${
                      properties.length === 1 ? 'property' : 'properties'
                    }`}
              </span>
            )}
          </div>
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

        {hasProperties && filteredProperties.length === 0 && (
          <div className="state-box text-center py-5 px-3">
            <h2 className="villo-heading mb-2">No stays match your filters</h2>
            <p className="text-muted mb-4">
              Try adjusting or clearing some filters.
            </p>
            <button
              type="button"
              className="btn btn-success book-btn"
              onClick={handleClearFilters}
            >
              Clear filters
            </button>
          </div>
        )}

        {hasProperties && filteredProperties.length > 0 && (
          <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onBook={handleBook}
              />
            ))}
          </div>
        )}
      </main>

      <FilterDrawer
        open={filtersOpen}
        onClose={handleCloseFilters}
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
        cities={cities}
        priceBounds={priceBounds}
        guestBounds={guestBounds}
        priceStep={PRICE_STEP}
        activeCount={activeFilterCount}
        resultCount={filteredProperties.length}
        totalCount={properties.length}
      />
    </>
  )
}
