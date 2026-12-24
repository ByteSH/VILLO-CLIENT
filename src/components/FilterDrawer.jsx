/*
 * Right-side filter drawer: budget slider, max guests, Pool/Turf checkboxes, draft state with Clear all / Apply, Esc and backdrop close.
 */

import { useEffect, useRef, useState } from 'react'
import { formatINR } from '../utils/format'

const EMPTY_DRAWER_FILTERS = {
  maxPrice: null,
  maxGuests: null,
  pool: false,
  turf: false,
}

function countActive(draft, priceBounds, guestBounds) {
  let count = 0
  if (
    priceBounds.max > priceBounds.min &&
    draft.maxPrice != null &&
    draft.maxPrice < priceBounds.max
  ) {
    count += 1
  }
  if (
    guestBounds.max > guestBounds.min &&
    draft.maxGuests != null &&
    draft.maxGuests < guestBounds.max
  ) {
    count += 1
  }
  if (draft.pool) count += 1
  if (draft.turf) count += 1
  return count
}

export default function FilterDrawer({
  onClose,
  filters,
  onApply,
  priceBounds,
  guestBounds,
  priceStep,
}) {
  const [draft, setDraft] = useState(() => ({
    maxPrice: filters.maxPrice,
    maxGuests: filters.maxGuests,
    pool: filters.pool,
    turf: filters.turf,
  }))
  const closeButtonRef = useRef(null)

  useEffect(() => {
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
  }, [onClose])

  const effMaxPrice = draft.maxPrice ?? priceBounds.max
  const priceDisabled = priceBounds.min >= priceBounds.max
  const guestsDisabled = guestBounds.min >= guestBounds.max
  const selectedCount = countActive(draft, priceBounds, guestBounds)

  function updateDraft(patch) {
    setDraft((previous) => ({ ...previous, ...patch }))
  }

  function handleClear() {
    setDraft(EMPTY_DRAWER_FILTERS)
  }

  function handleApply() {
    onApply(draft)
    onClose()
  }

  return (
    <div className="filter-drawer-root">
      <div className="filter-backdrop" onClick={onClose} />

      <aside
        className="filter-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-drawer-title"
      >
        <header className="filter-drawer-header">
          <h2 id="filter-drawer-title" className="filter-drawer-title">
            Filters
          </h2>
          <div className="d-flex align-items-center gap-2">
            <span className="filter-selected-pill">
              {selectedCount}{' '}
              {selectedCount === 1 ? 'filter' : 'filters'} selected
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              className="filter-close-btn"
              aria-label="Close filters"
              onClick={onClose}
            >
              Ã—
            </button>
          </div>
        </header>

        <div className="filter-drawer-body">
          <section className="filter-field">
            <label htmlFor="drawer-max-price" className="filter-field-label">
              <span>Max budget</span>
              <span className="filter-field-value">
                {formatINR(effMaxPrice)}
              </span>
            </label>
            <input
              id="drawer-max-price"
              type="range"
              className="form-range filter-range"
              min={priceBounds.min}
              max={priceBounds.max}
              step={priceStep}
              value={effMaxPrice}
              disabled={priceDisabled}
              onChange={(event) =>
                updateDraft({ maxPrice: Number(event.target.value) })
              }
            />
            <span className="filter-field-hint">
              Price per night â€” up to {formatINR(effMaxPrice)}
            </span>
          </section>

          <section className="filter-field">
            <label htmlFor="drawer-max-guests" className="filter-field-label">
              <span>Max guests</span>
            </label>
            <input
              id="drawer-max-guests"
              type="number"
              className="form-control"
              min={guestBounds.min}
              max={guestBounds.max}
              step={1}
              placeholder={`Any (up to ${guestBounds.max})`}
              value={draft.maxGuests ?? ''}
              disabled={guestsDisabled}
              onChange={(event) => {
                const raw = event.target.value
                updateDraft({
                  maxGuests:
                    raw === '' || !Number.isFinite(Number(raw))
                      ? null
                      : Number(raw),
                })
              }}
            />
          </section>

          <section className="filter-field">
            <span className="filter-field-label">
              <span>Amenities</span>
            </span>
            <label
              className={`filter-check-card ${draft.pool ? 'is-checked' : ''}`}
            >
              <input
                type="checkbox"
                className="form-check-input"
                checked={draft.pool}
                onChange={(event) =>
                  updateDraft({ pool: event.target.checked })
                }
              />
              <span>Pool</span>
            </label>
            <label
              className={`filter-check-card ${draft.turf ? 'is-checked' : ''}`}
            >
              <input
                type="checkbox"
                className="form-check-input"
                checked={draft.turf}
                onChange={(event) =>
                  updateDraft({ turf: event.target.checked })
                }
              />
              <span>Turf</span>
            </label>
          </section>
        </div>

        <footer className="filter-drawer-footer">
          <button
            type="button"
            className="btn btn-outline-secondary book-btn"
            onClick={handleClear}
            disabled={selectedCount === 0}
          >
            Clear all filters
          </button>
          <button
            type="button"
            className="btn btn-success book-btn"
            onClick={handleApply}
          >
            Apply filters
          </button>
        </footer>
      </aside>
    </div>
  )
}
