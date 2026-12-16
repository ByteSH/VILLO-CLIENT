import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth'

export default function AdminOnly({ children }) {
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

  if (user.role !== 'ADMIN') {
    return (
      <main className="container py-5">
        <div className="state-box text-center py-5 px-3">
          <h1 className="villo-heading mb-2">Admin account required</h1>
          <p className="text-muted mb-4">
            You are signed in as a {user.role.toLowerCase()}. Log in with an
            admin account to access the dashboard.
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
