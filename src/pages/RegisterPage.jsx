/*
 * Registration page (/register): guest sign-up with name + phone + OTP verification.
 * Owner/Host accounts are created by the VILLO team (request via OwnerRequestModal).
 */

import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { registerUser } from '../api/auth'
import { useAuth } from '../context/auth'
import { getApiErrorMessage } from '../utils/errors'
import OtpForm from '../components/OtpForm'
import OwnerRequestModal from '../components/OwnerRequestModal'

export default function RegisterPage() {
  const { user, initializing } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [otpSent, setOtpSent] = useState(null)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [ownerRequestOpen, setOwnerRequestOpen] = useState(false)

  if (initializing) {
    return (
      <main className="auth-wrap">
        <div className="auth-card text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted small mt-3 mb-0">Checking your session...</p>
        </div>
      </main>
    )
  }

  if (user) {
    const target =
      from && from !== '/'
        ? from
        : user.role === 'HOST'
          ? '/host'
          : '/'
    return <Navigate to={target} replace />
  }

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
      const data = await registerUser({
        name: trimmedName,
        phone: phoneValue,
      })
      setOtpSent(data)
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Could not create your account. Please try again.'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">
          Sign up with your mobile number. We will verify it with a one-time
          password.
        </p>

        {otpSent ? (
          <OtpForm
            phone={phone.trim()}
            initialDevOtp={otpSent.devOtp}
            onBack={() => {
              setOtpSent(null)
              setError(null)
            }}
          />
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="alert alert-danger small py-2" role="alert">
                {error}
              </div>
            )}

            <div className="mb-3">
              <label htmlFor="name" className="form-label small fw-semibold">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                className="form-control"
                placeholder="e.g. Hamza Shaikh"
                maxLength={100}
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setError(null)
                }}
                autoFocus
              />
            </div>

            <div className="mb-3">
              <label htmlFor="phone" className="form-label small fw-semibold">
                Mobile number
              </label>
              <div className="input-group">
                <span className="input-group-text">+91</span>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  className="form-control"
                  placeholder="9876543210"
                  maxLength={10}
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))
                    setError(null)
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-success book-btn w-100 mt-2"
              disabled={submitting}
            >
              {submitting ? 'Sending OTP...' : 'Create account & send OTP'}
            </button>
          </form>
        )}

        <div className="auth-owner-box">
          <p className="auth-owner-note mb-2">
            Owner/Host accounts are created by the VILLO team. You cannot
            self-register as a host.
          </p>
          <div className="d-flex flex-column flex-sm-row gap-2">
            <button
              type="button"
              className="btn btn-outline-success book-btn flex-fill"
              onClick={() => setOwnerRequestOpen(true)}
            >
              Request for Owner / Host
            </button>
            <Link
              to="/login"
              state={{ from, ownerMode: true }}
              className="btn btn-outline-secondary book-btn flex-fill"
            >
              Owner Login
            </Link>
          </div>
        </div>

        <p className="auth-switch mb-0">
          Already have an account? <Link to="/login" state={{ from }}>Login</Link>
        </p>
      </div>

      {ownerRequestOpen && (
        <OwnerRequestModal onClose={() => setOwnerRequestOpen(false)} />
      )}
    </main>
  )
}
