/*
 * Property image gallery with previous/next arrow buttons and selectable thumbnails.
 */

import { useState } from 'react'

export default function PropertyGallery({ images = [], title }) {
  const sortedImages = [...images].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
  )
  const coverIndex = sortedImages.findIndex((image) => image.cover)
  const [activeIndex, setActiveIndex] = useState(
    coverIndex >= 0 ? coverIndex : 0,
  )
  const [failedIds, setFailedIds] = useState(() => new Set())

  const activeImage = sortedImages[activeIndex] ?? sortedImages[0]
  const activeFailed = activeImage && failedIds.has(activeImage.id)

  function markFailed(id) {
    setFailedIds((previous) => new Set(previous).add(id))
  }

  function showPrev() {
    setActiveIndex(
      (index) => (index - 1 + sortedImages.length) % sortedImages.length,
    )
  }

  function showNext() {
    setActiveIndex((index) => (index + 1) % sortedImages.length)
  }

  const hasMultipleImages = sortedImages.length > 1

  return (
    <div className="property-gallery">
      <div className="detail-cover">
        {activeImage && !activeFailed ? (
          <img
            src={activeImage.url}
            alt={title}
            className="detail-cover-img"
            onError={() => markFailed(activeImage.id)}
          />
        ) : (
          <div className="property-cover-fallback">VILLO</div>
        )}

        {hasMultipleImages && (
          <>
            <button
              type="button"
              className="gallery-nav-btn is-prev"
              onClick={showPrev}
              aria-label="Previous image"
            >
              â€¹
            </button>
            <button
              type="button"
              className="gallery-nav-btn is-next"
              onClick={showNext}
              aria-label="Next image"
            >
              â€º
            </button>
          </>
        )}
      </div>

      {hasMultipleImages && (
        <div
          className="gallery-thumbs"
          role="group"
          aria-label="Property images"
        >
          {sortedImages.map((image, index) => (
            <button
              key={image.id}
              type="button"
              className={`gallery-thumb ${
                index === activeIndex ? 'is-active' : ''
              }`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1} of ${sortedImages.length}`}
              aria-pressed={index === activeIndex}
            >
              {failedIds.has(image.id) ? (
                <span className="gallery-thumb-fallback">VILLO</span>
              ) : (
                <img
                  src={image.url}
                  alt=""
                  onError={() => markFailed(image.id)}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
