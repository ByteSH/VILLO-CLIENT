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
      </div>

      {sortedImages.length > 1 && (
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
