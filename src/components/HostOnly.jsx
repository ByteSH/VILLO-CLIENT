/*
 * Route guard that allows only HOST accounts and shows a friendly message for guests.
 */

import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth'

export default function HostOnly({ children }) {
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return (
      <main className="container py-5">
        <div className="state-box text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted mt-3 mb-0">Checking your account...</p>
        </div>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (user.role !== 'HOST') {
    return (
      <main className="container py-5">
        <div className="state-box text-center py-5 px-3 mx-auto" style={{ maxWidth: 520 }}>
          <h1 className="villo-heading mb-2">Host account required</h1>
          <p className="text-muted mb-4">
            Owner/Host accounts are created by the VILLO team. You cannot
            self-register as a host — request an owner account from the login
            page and our team will contact you.
          </p>
          <Link className="btn btn-success book-btn" to="/">
            Back to stays
          </Link>
        </div>
      </main>
    )
  }

  return children
}
