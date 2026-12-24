/*
 * Queries modal with a single click-to-call support CTA (team joins within 5 minutes). Update SUPPORT_PHONE with the real number before release.
 */

import { useEffect, useRef } from 'react'

const SUPPORT_PHONE = '+919999999999'

export default function QueriesModal({ onClose }) {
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

  return (
    <div className="modal-root is-open">
      <div className="modal-backdrop" onClick={onClose} />

      <div
        className="modal-card query-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="queries-title"
      >
        <div className="modal-icon" aria-hidden="true">
          â˜Ž
        </div>
        <h2 id="queries-title" className="modal-title">
          Queries
        </h2>
        <p className="modal-text">
          Have a question about a stay, extra dates or a booking? Talk to our
          support team.
        </p>

        <div className="query-call-box">
          <span className="query-call-icon" aria-hidden="true">
            â˜Ž
          </span>
          <div>
            <a href={`tel:${SUPPORT_PHONE}`} className="query-call-link">
              Click here to call with the support team
            </a>
            <p className="query-call-text mb-0">
              Our support team will join you on call within 5 minutes.
            </p>
          </div>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          className="btn btn-outline-secondary book-btn w-100 mt-3"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  )
}
