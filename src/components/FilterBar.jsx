/*
 * Home search bar: villa name search, searchable city multi-select popover and a Filters button showing the active filter count.
 */

import { useEffect, useRef, useState } from 'react'

export default function FilterBar({
  filters,
  onChange,
  cities,
  activeCount,
  onOpenFilters,
}) {
  const [cityOpen, setCityOpen] = useState(false)
  const [citySearch, setCitySearch] = useState('')
  const cityRef = useRef(null)

  useEffect(() => {
    if (!cityOpen) return
    function handlePointerDown(event) {
      if (!cityRef.current?.contains(event.target)) setCityOpen(false)
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setCityOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [cityOpen])

  const searchTerm = citySearch.trim().toLowerCase()
  const filteredCities = cities.filter((city) =>
    city.toLowerCase().includes(searchTerm),
  )

  function toggleCity(city) {
    const selected = filters.cities.includes(city)
      ? filters.cities.filter((item) => item !== city)
      : [...filters.cities, city]
    onChange({ cities: selected })
  }

  return (
    <div className="filter-bar" role="search" aria-label="Search and filter stays">
      <input
        id="filter-villa-name"
        type="search"
        className="form-control form-control-sm filter-search-input"
        placeholder="Search villa by name..."
        aria-label="Search villa by name"
        value={filters.search}
        onChange={(event) => onChange({ search: event.target.value })}
      />

      <div className="filter-popover" ref={cityRef}>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary filter-city-btn"
          aria-haspopup="true"
          aria-expanded={cityOpen}
          onClick={() => setCityOpen((open) => !open)}
        >
          <span>
            {filters.cities.length === 0
              ? 'Any city'
              : `${filters.cities.length} ${
                  filters.cities.length === 1 ? 'city' : 'cities'
                }`}
          </span>
          <span className="filter-caret" aria-hidden="true">
            â–¾
          </span>
        </button>

        {cityOpen && (
          <div
            className="filter-popover-panel"
            role="group"
            aria-label="Filter by city"
          >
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
                      className={`city-option ${checked ? 'is-checked' : ''}`}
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
          </div>
        )}
      </div>

      <button
        type="button"
        className="btn btn-sm btn-outline-success filter-trigger-btn"
        onClick={onOpenFilters}
        aria-haspopup="dialog"
        aria-label={
          activeCount > 0
            ? `Open filters, ${activeCount} active`
            : 'Open filters'
        }
      >
        <span aria-hidden="true">â˜°</span>
        Filters
        {activeCount > 0 && (
          <span className="filter-count-badge">{activeCount}</span>
        )}
      </button>
    </div>
  )
}
