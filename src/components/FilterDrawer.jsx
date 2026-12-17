import { useEffect, useRef, useState } from 'react'
import { formatINR } from '../utils/format'

const TOGGLE_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]

export default function FilterDrawer({
  open,
  onClose,
  filters,
  onChange,
  onClear,
  cities,
  priceBounds,
  guestBounds,
  priceStep,
  activeCount,
  resultCount,
  totalCount,
}) {
  const [citySearch, setCitySearch] = useState('')
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)
    closeButtonRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  const searchTerm = citySearch.trim().toLowerCase()
  const filteredCities = cities.filter((city) =>
    city.toLowerCase().includes(searchTerm),
  )

  const effMinPrice = filters.minPrice ?? priceBounds.min
  const effMaxPrice = filters.maxPrice ?? priceBounds.max
  const effMinGuests = filters.minGuests ?? guestBounds.min
  const effMaxGuests = filters.maxGuests ?? guestBounds.max
  const priceDisabled = priceBounds.min >= priceBounds.max
  const guestsDisabled = guestBounds.min >= guestBounds.max

  function toggleCity(city) {
    const selected = filters.cities.includes(city)
      ? filters.cities.filter((item) => item !== city)
      : [...filters.cities, city]
    onChange({ cities: selected })
  }

  function handleClear() {
    setCitySearch('')
    onClear()
  }

  return (
    <div
      className={`filter-drawer-root ${open ? 'is-open' : ''}`}
      aria-hidden={!open}
    >
      <div className="filter-backdrop" onClick={onClose} />

      <aside
        className="filter-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-drawer-title"
      >
        <header className="filter-drawer-header">
          <div>
            <h2 id="filter-drawer-title" className="filter-drawer-title">
              Filters
            </h2>
            <p className="text-muted small mb-0">
              {resultCount} of {totalCount}{' '}
              {totalCount === 1 ? 'stay' : 'stays'}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="filter-close-btn"
            aria-label="Close filters"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="filter-drawer-body">
          <section className="filter-section">
            <h3 className="filter-section-title">City</h3>
            <input
              type="search"
              className="form-control form-control-sm mb-2"
              placeholder="Search city..."
              aria-label="Search cities"
              value={citySearch}
              onChange={(event) => setCitySearch(event.target.value)}
            />

            {filteredCities.length === 0 ? (
              <p className="text-muted small mb-0">
                No cities match &ldquo;{citySearch.trim()}&rdquo;.
              </p>
            ) : (
              <div className="city-list">
                {filteredCities.map((city) => {
                  const checked = filters.cities.includes(city)
                  return (
                    <label
                      key={city}
                      className={`city-option ${
                        checked ? 'is-checked' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={checked}
                        onChange={() => toggleCity(city)}
                      />
                      <span>{city}</span>
                    </label>
                  )
                })}
              </div>
            )}

            {filters.cities.length > 0 && (
              <button
                type="button"
                className="filter-link-btn"
                onClick={() => onChange({ cities: [] })}
              >
                Clear selected cities
              </button>
            )}
          </section>

          <section className="filter-section">
            <h3 className="filter-section-title">Price per night</h3>
            <div className="range-row">
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Min price</span>
                <span className="fw-semibold">{formatINR(effMinPrice)}</span>
              </div>
              <input
                type="range"
                className="form-range filter-range"
                min={priceBounds.min}
                max={priceBounds.max}
                step={priceStep}
                value={effMinPrice}
                disabled={priceDisabled}
                aria-label="Minimum price per night"
                onChange={(event) =>
                  onChange({
                    minPrice: Math.min(Number(event.target.value), effMaxPrice),
                  })
                }
              />
            </div>
            <div className="range-row mt-2">
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Max price</span>
                <span className="fw-semibold">{formatINR(effMaxPrice)}</span>
              </div>
              <input
                type="range"
                className="form-range filter-range"
                min={priceBounds.min}
                max={priceBounds.max}
                step={priceStep}
                value={effMaxPrice}
                disabled={priceDisabled}
                aria-label="Maximum price per night"
                onChange={(event) =>
                  onChange({
                    maxPrice: Math.max(Number(event.target.value), effMinPrice),
                  })
                }
              />
            </div>
          </section>

          <section className="filter-section">
            <h3 className="filter-section-title">Guests</h3>
            <div className="range-row">
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Min guests</span>
                <span className="fw-semibold">{effMinGuests}</span>
              </div>
              <input
                type="range"
                className="form-range filter-range"
                min={guestBounds.min}
                max={guestBounds.max}
                step={1}
                value={effMinGuests}
                disabled={guestsDisabled}
                aria-label="Minimum guest capacity"
                onChange={(event) =>
                  onChange({
                    minGuests: Math.min(Number(event.target.value), effMaxGuests),
                  })
                }
              />
            </div>
            <div className="range-row mt-2">
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Max guests</span>
                <span className="fw-semibold">{effMaxGuests}</span>
              </div>
              <input
                type="range"
                className="form-range filter-range"
                min={guestBounds.min}
                max={guestBounds.max}
                step={1}
                value={effMaxGuests}
                disabled={guestsDisabled}
                aria-label="Maximum guest capacity"
                onChange={(event) =>
                  onChange({
                    maxGuests: Math.max(Number(event.target.value), effMinGuests),
                  })
                }
              />
            </div>
          </section>

          <section className="filter-section">
            <h3 className="filter-section-title">Amenities</h3>
            <div className="filter-toggle-group">
              <span className="filter-toggle-label">Pool</span>
              <div
                className="btn-group btn-group-sm"
                role="group"
                aria-label="Pool availability"
              >
                {TOGGLE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`btn ${
                      filters.pool === option.value
                        ? 'btn-success'
                        : 'btn-outline-success'
                    }`}
                    aria-pressed={filters.pool === option.value}
                    onClick={() => onChange({ pool: option.value })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="filter-toggle-group">
              <span className="filter-toggle-label">Turf</span>
              <div
                className="btn-group btn-group-sm"
                role="group"
                aria-label="Turf availability"
              >
                {TOGGLE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`btn ${
                      filters.turf === option.value
                        ? 'btn-success'
                        : 'btn-outline-success'
                    }`}
                    aria-pressed={filters.turf === option.value}
                    onClick={() => onChange({ turf: option.value })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="filter-section">
            <h3 className="filter-section-title">Status</h3>
            <select
              className="form-select form-select-sm"
              aria-label="Property status"
              value={filters.status}
              onChange={(event) => onChange({ status: event.target.value })}
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </section>

          <section className="filter-section">
            <h3 className="filter-section-title">Sort by rating</h3>
            <select
              className="form-select form-select-sm"
              aria-label="Sort by rating"
              value={filters.sort}
              onChange={(event) => onChange({ sort: event.target.value })}
            >
              <option value="default">Default</option>
              <option value="rating-desc">Rating: High to low</option>
              <option value="rating-asc">Rating: Low to high</option>
            </select>
          </section>

          <section className="filter-section">
            <h3 className="filter-section-title">Available for dates</h3>
            <div className="row g-2">
              <div className="col-6">
                <label
                  htmlFor="filter-from-date"
                  className="form-label small text-muted mb-1"
                >
                  From
                </label>
                <input
                  id="filter-from-date"
                  type="date"
                  className="form-control form-control-sm"
                  value={filters.fromDate}
                  onChange={(event) =>
                    onChange({ fromDate: event.target.value })
                  }
                />
              </div>
              <div className="col-6">
                <label
                  htmlFor="filter-to-date"
                  className="form-label small text-muted mb-1"
                >
                  To
                </label>
                <input
                  id="filter-to-date"
                  type="date"
                  className="form-control form-control-sm"
                  value={filters.toDate}
                  min={filters.fromDate || undefined}
                  onChange={(event) =>
                    onChange({ toDate: event.target.value })
                  }
                />
              </div>
            </div>
            {filters.fromDate &&
              filters.toDate &&
              filters.toDate < filters.fromDate && (
                <p className="text-danger small mt-2 mb-0">
                  End date must be after start date.
                </p>
              )}
            <p className="text-muted small mt-2 mb-0">
              Hides stays with a booked night in the selected range.
            </p>
          </section>
        </div>

        <footer className="filter-drawer-footer">
          <button
            type="button"
            className="btn btn-outline-secondary book-btn"
            onClick={handleClear}
            disabled={activeCount === 0}
          >
            Clear all
          </button>
          <button
            type="button"
            className="btn btn-success book-btn"
            onClick={onClose}
          >
            Show {resultCount} {resultCount === 1 ? 'stay' : 'stays'}
          </button>
        </footer>
      </aside>
    </div>
  )
}
