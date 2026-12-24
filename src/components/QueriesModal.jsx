/*
 * Queries modal: opens a support card; clicking the card records a CONTACT_SUPPORT
 * query via POST /api/queries (body only has queryType; phone comes from JWT) and shows
 * a success animation.
 */

import { useEffect, useRef, useState } from 'react'
import { createQuery } from '../api/queries'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'
import { getApiErrorMessage } from '../utils/errors'

export default function QueriesModal({ onClose }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const closeButtonRef = useRef(null)
  const [status, setStatus] = useState('idle')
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

  async function handleConnect() {
    if (!user) {
      setStatus('login')
      return
    }

    setStatus('sending')
    setErrorMessage(null)
    try {
      await createQuery({ queryType: 'CONTACT_SUPPORT' })
      setStatus('sent')
      showToast('Your request has been sent to our team.', 'success')
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        'Could not send your request. Please try again.',
      )
      setStatus('error')
      setErrorMessage(message)
      showToast(message, 'error')
    }
  }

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
          Have a question about a stay, extra dates or a booking? Connect with
          our support team.
        </p>

        {status === 'sent' ? (
          <div className="query-success" role="status">
            <span className="query-success-icon" aria-hidden="true">
              ✓
            </span>
            <div>
              <div className="query-success-title">
                Your request has been sent to our team
              </div>
              <p className="query-success-text mb-0">
                Our support team will connect with you shortly.
              </p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="query-support-card"
            onClick={handleConnect}
            disabled={status === 'sending'}
          >
            <span className="query-support-icon" aria-hidden="true">
              ☎
            </span>
            <span className="query-support-text">
              <span className="query-support-title">
                {status === 'sending'
                  ? 'Connecting to support team...'
                  : 'Click here to connect with our support team'}
              </span>
              <span className="query-support-sub">
                {status === 'sending'
                  ? 'Please wait...'
                  : 'Our support team will join you on call within 5 minutes.'}
              </span>
            </span>
          </button>
        )}

        {status === 'login' && (
          <p className="query-status mt-2 mb-0" role="status">
            Please login to send a request to our support team.
          </p>
        )}
        {status === 'error' && (
          <div className="alert alert-danger small py-2 mt-2 mb-0" role="alert">
            {errorMessage}
          </div>
        )}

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
