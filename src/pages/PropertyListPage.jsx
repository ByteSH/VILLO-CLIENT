/*
 * Home/listing page (/): client-side search and filters, week-range navigator, cards and Queries modal.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { getProperties } from '../api/properties'
import { getApiErrorMessage } from '../utils/errors'
import PropertyCard from '../components/PropertyCard'
import FilterBar from '../components/FilterBar'
import FilterDrawer from '../components/FilterDrawer'
import QueriesModal from '../components/QueriesModal'
import { useAuth } from '../context/auth'
import { getWeekRangeLabels, getMaxWeekOffset } from '../utils/calendar'

const DEFAULT_FILTERS = {
  search: '',
  cities: [],
  maxPrice: null,
  maxGuests: null,
  pool: false,
  turf: false,
}

const PRICE_STEP = 50

export default function PropertyListPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [queriesOpen, setQueriesOpen] = useState(false)
  const [weekOffset, setWeekOffset] = useState(0)

  const maxWeekOffset = getMaxWeekOffset()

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

  const handleOpenFilters = useCallback(() => {
    setFiltersOpen(true)
  }, [])

  const handleCloseFilters = useCallback(() => {
    setFiltersOpen(false)
  }, [])

  const handleOpenQueries = useCallback(() => {
    setQueriesOpen(true)
  }, [])

  const handleCloseQueries = useCallback(() => {
    setQueriesOpen(false)
  }, [])

  const handlePrevWeek = useCallback(() => {
    setWeekOffset((offset) => Math.max(0, offset - 1))
  }, [])

  const handleNextWeek = useCallback(() => {
    setWeekOffset((offset) => Math.min(maxWeekOffset, offset + 1))
  }, [maxWeekOffset])

  const weekRangeLabels = useMemo(
    () => getWeekRangeLabels(weekOffset),
    [weekOffset],
  )

  const cities = useMemo(
    () =>
      [
        ...new Set(properties.map((property) => property.city).filter(Boolean)),
      ].sort((a, b) => a.localeCompare(b)),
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

  const effMaxPrice = filters.maxPrice ?? priceBounds.max
  const effMaxGuests = filters.maxGuests ?? guestBounds.max

  const filteredProperties = useMemo(() => {
    const searchTerm = filters.search.trim().toLowerCase()

    return properties.filter((property) => {
      if (
        searchTerm &&
        !String(property.title || '')
          .toLowerCase()
          .includes(searchTerm)
      ) {
        return false
      }

      if (
        filters.cities.length > 0 &&
        !filters.cities.includes(property.city)
      ) {
        return false
      }

      const price = Number(property.pricePerNight)
      if (price > effMaxPrice) return false

      const guests = Number(property.maxGuests)
      if (guests > effMaxGuests) return false

      if (filters.pool && !property.pool) return false
      if (filters.turf && !property.turf) return false

      return true
    })
  }, [properties, filters, effMaxPrice, effMaxGuests])

  const activeDrawerFilterCount = useMemo(() => {
    let count = 0
    if (
      priceBounds.max > priceBounds.min &&
      filters.maxPrice != null &&
      filters.maxPrice < priceBounds.max
    ) {
      count += 1
    }
    if (
      guestBounds.max > guestBounds.min &&
      filters.maxGuests != null &&
      filters.maxGuests < guestBounds.max
    ) {
      count += 1
    }
    if (filters.pool) count += 1
    if (filters.turf) count += 1
    return count
  }, [filters, priceBounds, guestBounds])

  const hasProperties = !loading && !error && properties.length > 0

  return (
    <>
      <main className="container page-shell">
        <div className="list-header">
          {hasProperties && (
            <FilterBar
              filters={filters}
              onChange={handleFilterChange}
              cities={cities}
              activeCount={activeDrawerFilterCount}
              onOpenFilters={handleOpenFilters}
            />
          )}

          <div className="list-toolbar">
            <div
              className="week-range-nav"
              role="group"
              aria-label="Availability week range"
            >
              <button
                type="button"
                className="week-nav-btn"
                onClick={handlePrevWeek}
                disabled={weekOffset <= 0}
                aria-label="Previous two weeks"
              >
                ‹
              </button>
              <div className="week-range-values">
                <span className="week-range-chip">
                  {weekRangeLabels[0]}
                </span>
                <span className="week-range-chip">
                  {weekRangeLabels[1]}
                </span>
              </div>
              <button
                type="button"
                className="week-nav-btn"
                onClick={handleNextWeek}
                disabled={weekOffset >= maxWeekOffset}
                aria-label="Next two weeks"
              >
                ›
              </button>
            </div>

            {hasProperties && (
              <span className="count-pill">
                {filteredProperties.length !== properties.length
                  ? `${filteredProperties.length} of ${properties.length} stays`
                  : `${properties.length} ${
                      properties.length === 1 ? 'stay' : 'stays'
                    }`}
              </span>
            )}

            {user?.role === 'HOST' && (
              <Link
                to="/host"
                className="btn btn-sm btn-success book-btn host-switch-btn"
              >
                Switch to Host
              </Link>
            )}

            <button
              type="button"
              className="btn btn-sm btn-outline-success book-btn"
              onClick={handleOpenQueries}
            >
              Queries
            </button>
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
          <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-3 g-md-4">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onBook={handleBook}
                weekOffset={weekOffset}
              />
            ))}
          </div>
        )}
      </main>

      {filtersOpen && (
        <FilterDrawer
          onClose={handleCloseFilters}
          filters={filters}
          onApply={handleFilterChange}
          priceBounds={priceBounds}
          guestBounds={guestBounds}
          priceStep={PRICE_STEP}
        />
      )}

      {queriesOpen && <QueriesModal onClose={handleCloseQueries} />}
    </>
  )
}
