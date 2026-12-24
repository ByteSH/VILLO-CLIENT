/*
 * Queries modal: records a CONTACT_SUPPORT query via POST /api/queries for logged-in users
 * (phone is resolved from the JWT on the backend) and shows the click-to-call support CTA.
 * Update SUPPORT_PHONE with the real number before release.
 */

import { useEffect, useRef, useState } from 'react'
import { createQuery } from '../api/queries'
import { useAuth } from '../context/auth'
import { getApiErrorMessage } from '../utils/errors'

const SUPPORT_PHONE = '+919999999999'

export default function QueriesModal({ onClose }) {
  const { user } = useAuth()
  const closeButtonRef = useRef(null)
  const [status, setStatus] = useState(user ? 'sending' : 'login')
  const [errorMessage, setErrorMessage] = useState(null)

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

  useEffect(() => {
    if (!user) return undefined
    let cancelled = false
    createQuery({ queryType: 'CONTACT_SUPPORT' })
      .then(() => {
        if (!cancelled) setStatus('sent')
      })
      .catch((err) => {
        if (cancelled) return
        setStatus('error')
        setErrorMessage(
          getApiErrorMessage(err, 'Could not record your query. Please call support instead.'),
        )
      })
    return () => {
      cancelled = true
    }
  }, [user])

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
          ☎
        </div>
        <h2 id="queries-title" className="modal-title">
          Queries
        </h2>
        <p className="modal-text">
          Have a question about a stay, extra dates or a booking? Talk to our
          support team.
        </p>

        {status === 'sending' && (
          <p className="query-status mb-0" role="status">
            <span
              className="spinner-border spinner-border-sm me-2"
              aria-hidden="true"
            />
            Recording your query...
          </p>
        )}
        {status === 'sent' && (
          <p className="query-status is-success mb-0" role="status">
            Query recorded for {user?.phone || 'your account'}. Our support
            team will get back to you.
          </p>
        )}
        {status === 'login' && (
          <p className="query-status mb-0" role="status">
            Login to record your query with your phone number, or call support
            directly below.
          </p>
        )}
        {status === 'error' && (
          <div className="alert alert-danger small py-2 mb-0" role="alert">
            {errorMessage}
          </div>
        )}

        <div className="query-call-box">
          <span className="query-call-icon" aria-hidden="true">
            ☎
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
