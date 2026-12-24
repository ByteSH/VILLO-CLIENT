/*
 * Listing card: cover image, title/location, guest capacity, Pool/Turf chips, two-week availability and price with Book Property action.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatINR } from '../utils/format'
import AvailabilityCalendar from './AvailabilityCalendar'

export default function PropertyCard({ property, onBook, weekOffset = 0 }) {
  const [imageFailed, setImageFailed] = useState(false)

  const {
    title,
    city,
    district,
    state,
    pricePerNight,
    maxGuests,
    coverImage,
    pool = false,
    turf = false,
    bookedDates,
  } = property

  const location = [city, district, state].filter(Boolean).join(', ')

  return (
    <div className="col">
      <article className="card property-card h-100">
        <div className="property-cover">
          {coverImage && !imageFailed ? (
            <img
              src={coverImage}
              alt={title}
              className="property-cover-img"
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="property-cover-fallback">VILLO</div>
          )}
        </div>

        <div className="card-body d-flex flex-column">
          <h2 className="property-title">
            <Link
              to={`/property/${property.id}`}
              className="property-title-link stretched-link"
            >
              {title}
            </Link>
          </h2>
          <p className="property-location">{location}</p>

          <div className="property-badges mb-2">
            <span className="guest-count">Up to {maxGuests} guests</span>
            <span
              className={`amenity-chip ${pool ? 'is-on' : 'is-off'}`}
              aria-label={`Pool ${pool ? 'available' : 'not available'}`}
            >
              <span className="amenity-mark" aria-hidden="true">
                {pool ? 'âœ“' : 'âœ•'}
              </span>
              Pool
            </span>
            <span
              className={`amenity-chip ${turf ? 'is-on' : 'is-off'}`}
              aria-label={`Turf ${turf ? 'available' : 'not available'}`}
            >
              <span className="amenity-mark" aria-hidden="true">
                {turf ? 'âœ“' : 'âœ•'}
              </span>
              Turf
            </span>
          </div>

          <AvailabilityCalendar
            bookedDates={bookedDates}
            weekOffset={weekOffset}
          />

          <div className="card-footer-row mt-auto pt-3">
            <div className="property-price-wrap">
              <span className="property-price">
                {formatINR(pricePerNight)}
              </span>
              <span className="text-muted small"> / night</span>
            </div>

            <button
              type="button"
              className="btn btn-success book-btn"
              onClick={() => onBook?.(property)}
            >
              Book Property
            </button>
          </div>
        </div>
      </article>
    </div>
  )
}
