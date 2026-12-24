/*
 * Route guard requiring a logged-in user; redirects to /login and remembers the original route.
 */

import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth'

export default function RequireAuth({ children }) {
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

  return children
}
