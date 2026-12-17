import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatINR } from '../utils/format'
import AvailabilityCalendar from './AvailabilityCalendar'

export default function PropertyCard({ property, onBook }) {
  const [imageFailed, setImageFailed] = useState(false)

  const {
    title,
    city,
    district,
    state,
    pricePerNight,
    maxGuests,
    status,
    hostName,
    coverImage,
    avgRating,
    reviewCount,
    bookingStatus,
    pool = false,
    turf = false,
    bookedDates,
  } = property

  const isActive = status === 'ACTIVE'
  const isBooked = Boolean(bookingStatus)
  const canBook = isActive && !isBooked

  const location = [city, district, state].filter(Boolean).join(', ')
  const reviewsLabel = reviewCount === 1 ? 'review' : 'reviews'

  return (
    <div className="col">
      <article
        className={`card property-card h-100 ${
          isActive ? 'property-card--active' : 'property-card--inactive'
        }`}
      >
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
          <span
            className={`badge property-status-badge ${
              isActive ? 'text-bg-success' : 'text-bg-danger'
            }`}
          >
            {status}
          </span>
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

          <div className="property-meta mb-2">
            <span>Host: {hostName}</span>
            <span aria-hidden="true">•</span>
            <span>Up to {maxGuests} guests</span>
          </div>

          <div className="property-amenities mb-2">
            <span
              className={`amenity-chip ${pool ? 'is-on' : 'is-off'}`}
              aria-label={`Pool ${pool ? 'available' : 'not available'}`}
            >
              <span className="amenity-mark" aria-hidden="true">
                {pool ? '✓' : '✕'}
              </span>
              Pool
            </span>
            <span
              className={`amenity-chip ${turf ? 'is-on' : 'is-off'}`}
              aria-label={`Turf ${turf ? 'available' : 'not available'}`}
            >
              <span className="amenity-mark" aria-hidden="true">
                {turf ? '✓' : '✕'}
              </span>
              Turf
            </span>
          </div>

          <div className="property-rating mb-1">
            {avgRating != null ? (
              <>
                <span className="rating-star" aria-hidden="true">
                  ★
                </span>
                <span className="fw-semibold">
                  {Number(avgRating).toFixed(1)}
                </span>
                <span className="text-muted small">
                  ({reviewCount} {reviewsLabel})
                </span>
              </>
            ) : (
              <span className="text-muted small">No reviews yet</span>
            )}
          </div>

          <AvailabilityCalendar bookedDates={bookedDates} />

          <div className="mt-auto pt-3 d-flex align-items-end justify-content-between gap-3 flex-wrap">
            <div className="property-price-wrap">
              <span className="property-price">
                {formatINR(pricePerNight)}
              </span>
              <span className="text-muted small"> / night</span>
            </div>

            {canBook ? (
              <button
                type="button"
                className="btn btn-success book-btn"
                onClick={() => onBook?.(property)}
              >
                Book Property
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-danger book-btn"
                disabled
              >
                {isBooked ? `Booked · ${bookingStatus}` : 'Not available'}
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  )
}
