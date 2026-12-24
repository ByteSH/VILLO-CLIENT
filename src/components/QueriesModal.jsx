/*
 * Queries modal: records a SUPPORT_QUERY query via POST /api/queries for logged-in users
 * (phone number + query type are sent; backend also validates phone from the JWT) and shows
 * the call-support button. Update SUPPORT_PHONE with the real number before release.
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
    createQuery({ phone: user.phone, queryType: 'SUPPORT_QUERY' })
      .then(() => {
        if (!cancelled) setStatus('sent')
      })
      .catch((err) => {
        if (cancelled) return
        setStatus('error')
        setErrorMessage(
          getApiErrorMessage(
            err,
            'Could not record your query. Please call support instead.',
          ),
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
          <button
            type="button"
            className="query-call-btn"
            onClick={() => {
              window.location.href = `tel:${SUPPORT_PHONE}`
            }}
          >
            <span aria-hidden="true">☎</span>
            Click here to call with the support team
          </button>
          <p className="query-call-text mb-0">
            Our support team will join you on call within 5 minutes.
          </p>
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
