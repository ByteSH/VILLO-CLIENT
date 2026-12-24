/*
 * Login page (/login): phone number -> OTP request -> OTP verification.
 */

import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { requestLoginOtp } from '../api/auth'
import { useAuth } from '../context/auth'
import { getApiErrorMessage } from '../utils/errors'
import OtpForm from '../components/OtpForm'

export default function LoginPage() {
  const { user, initializing } = useAuth()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [phone, setPhone] = useState('')
  const [otpSent, setOtpSent] = useState(null)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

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
    return <Navigate to={from} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const value = phone.trim()
    if (!/^[6-9]\d{9}$/.test(value)) {
      setError('Enter a valid 10-digit Indian mobile number.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      const data = await requestLoginOtp(value)
      setOtpSent(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not send OTP. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">
          Login with your mobile number â€” we will send you a one-time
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
                autoFocus
              />
            </div>

            <button
              type="submit"
              className="btn btn-success book-btn w-100 mt-3"
              disabled={submitting}
            >
              {submitting ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        )}

        <p className="auth-switch mb-0">
          New to VILLO? <Link to="/register" state={{ from }}>Create an account</Link>
        </p>
      </div>
    </main>
  )
}
