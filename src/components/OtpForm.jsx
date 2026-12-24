/*
 * Reusable OTP form: verify code, resend, and dev-only Fill OTP shortcut when the backend returns devOtp.
 */

import { useState } from 'react'
import { requestLoginOtp } from '../api/auth'
import { useAuth } from '../context/auth'
import { getApiErrorMessage } from '../utils/errors'

export default function OtpForm({ phone, initialDevOtp, onBack }) {
  const { verifyOtp } = useAuth()
  const [otp, setOtp] = useState('')
  const [devOtp, setDevOtp] = useState(initialDevOtp || null)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter the 6-digit OTP.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      await verifyOtp({ phone, otp })
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not verify OTP. Please try again.'))
      setSubmitting(false)
    }
  }

  async function handleResend() {
    setResending(true)
    setError(null)
    setNotice(null)
    try {
      const data = await requestLoginOtp(phone)
      setDevOtp(data.devOtp || null)
      setNotice(data.message || 'OTP sent successfully')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not resend OTP.'))
    } finally {
      setResending(false)
    }
  }

  function handleOtpChange(event) {
    setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
    setError(null)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="auth-subtitle mb-3">
        We sent a 6-digit OTP to <strong>+91 {phone}</strong>.
      </p>

      {devOtp && (
        <div className="alert alert-info small py-2 d-flex align-items-center justify-content-between gap-2">
          <span>
            Dev OTP: <strong className="dev-otp">{devOtp}</strong>
          </span>
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={() => {
              setOtp(devOtp)
              setError(null)
            }}
          >
            Fill OTP
          </button>
        </div>
      )}

      {notice && (
        <div className="alert alert-success small py-2" role="status">
          {notice}
        </div>
      )}

      {error && (
        <div className="alert alert-danger small py-2" role="alert">
          {error}
        </div>
      )}

      <label htmlFor="otp" className="form-label small fw-semibold">
        Enter OTP
      </label>
      <input
        id="otp"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        className="form-control otp-input"
        placeholder="â€¢â€¢â€¢â€¢â€¢â€¢"
        maxLength={6}
        value={otp}
        onChange={handleOtpChange}
        autoFocus
      />

      <button
        type="submit"
        className="btn btn-success book-btn w-100 mt-3"
        disabled={submitting || otp.length !== 6}
      >
        {submitting ? 'Verifying...' : 'Verify & continue'}
      </button>

      <div className="d-flex align-items-center justify-content-between mt-3 small">
        <button
          type="button"
          className="btn btn-link p-0 text-decoration-none auth-link-btn"
          onClick={onBack}
        >
          â† Change number
        </button>
        <button
          type="button"
          className="btn btn-link p-0 text-decoration-none auth-link-btn"
          onClick={handleResend}
          disabled={resending}
        >
          {resending ? 'Sending...' : 'Resend OTP'}
        </button>
      </div>
    </form>
  )
}
