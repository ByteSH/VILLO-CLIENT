/*
 * Owner / Host account request modal.
 * - Logged-in users: records an OWNER_REQUEST through POST /api/queries (note is not stored yet).
 * - Logged-out users: uses the isolated stub requestOwnerAccount() until the backend adds a
 *   public owner-request endpoint (see src/api/owner.js).
 */

import { useEffect, useRef, useState } from 'react'
import { createQuery } from '../api/queries'
import { requestOwnerAccount } from '../api/owner'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'
import { getApiErrorMessage } from '../utils/errors'

export default function OwnerRequestModal({ onClose }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const closeButtonRef = useRef(null)
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [note, setNote] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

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

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    const phoneValue = phone.trim()

    if (!trimmedName) {
      setError('Please enter your name.')
      return
    }
    if (!/^[6-9]\d{9}$/.test(phoneValue)) {
      setError('Enter a valid 10-digit Indian mobile number.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      if (user) {
        await createQuery({ queryType: 'OWNER_REQUEST' })
      } else {
        await requestOwnerAccount({
          name: trimmedName,
          phone: phoneValue,
          note: note.trim(),
        })
      }
      setSubmitted(true)
      showToast(
        'Owner account request submitted. Our team will contact you soon.',
        'success',
      )
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        'Could not submit your owner request. Please try again.',
      )
      setError(message)
      showToast(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-root is-open">
      <div className="modal-backdrop" onClick={onClose} />

      <div
        className="modal-card owner-request-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="owner-request-title"
      >
        <div className="modal-icon" aria-hidden="true">
          🏡
        </div>
        <h2 id="owner-request-title" className="modal-title">
          Request for Owner / Host
        </h2>

        {submitted ? (
          <>
            <p className="modal-text mb-0">
              Thanks! Your owner account request has been submitted. The VILLO
              team will verify your details and contact you on your phone
              number.
            </p>
            <button
              ref={closeButtonRef}
              type="button"
              className="btn btn-success book-btn w-100 mt-3"
              onClick={onClose}
            >
              Close
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <p className="modal-text">
              Owner/Host accounts are created by the VILLO team. Share your
              details and we&apos;ll get in touch.
            </p>

            <div className="mb-2">
              <label htmlFor="owner-name" className="owner-field-label">
                Name
              </label>
              <input
                id="owner-name"
                type="text"
                className="form-control form-control-sm"
                value={name}
                maxLength={100}
                autoComplete="name"
                onChange={(event) => {
                  setName(event.target.value)
                  setError(null)
                }}
              />
            </div>

            <div className="mb-2">
              <label htmlFor="owner-phone" className="owner-field-label">
                Mobile number
              </label>
              <div className="input-group input-group-sm">
                <span className="input-group-text">+91</span>
                <input
                  id="owner-phone"
                  type="tel"
                  inputMode="numeric"
                  className="form-control"
                  value={phone}
                  maxLength={10}
                  autoComplete="tel"
                  onChange={(event) => {
                    setPhone(
                      event.target.value.replace(/\D/g, '').slice(0, 10),
                    )
                    setError(null)
                  }}
                />
              </div>
            </div>

            <div className="mb-2">
              <label htmlFor="owner-note" className="owner-field-label">
                Property details / note (optional)
              </label>
              <textarea
                id="owner-note"
                rows={3}
                className="form-control form-control-sm owner-note"
                value={note}
                maxLength={500}
                placeholder="e.g. 3 rooms in Guhagar, Maharashtra"
                onChange={(event) => setNote(event.target.value)}
              />
              <p className="owner-helper-text mb-0">
                Note is for your reference only — the team will call you to
                collect property details.
              </p>
            </div>

            {error && (
              <div className="alert alert-danger small py-2 mb-2" role="alert">
                {error}
              </div>
            )}

            <div className="d-flex gap-2 mt-3">
              <button
                ref={closeButtonRef}
                type="button"
                className="btn btn-outline-secondary book-btn flex-fill"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-success book-btn flex-fill"
                disabled={submitting}
              >
                {submitting && (
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  />
                )}
                {submitting ? 'Submitting...' : 'Submit request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
