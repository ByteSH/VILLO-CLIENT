/*
 * App shell: sticky navbar with auth controls and the route table. Protected routes use RequireAuth (logged-in) and HostOnly (HOST role).
 */

import { useEffect, useRef, useState } from 'react'
import {
  Navigate,
  Route,
  Routes,
  Link,
  useLocation,
  useParams,
} from 'react-router-dom'
import PropertyListPage from './pages/PropertyListPage'
import PropertyDetailPage from './pages/PropertyDetailPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HostPropertiesPage from './pages/HostPropertiesPage'
import HostPropertyFormPage from './pages/HostPropertyFormPage'
import HostBookingsPage from './pages/HostBookingsPage'
import HostAllPropertiesPage from './pages/HostAllPropertiesPage'
import HostBrowseDetailPage from './pages/HostBrowseDetailPage'
import MyBookingsPage from './pages/MyBookingsPage'
import BookingDetailPage from './pages/BookingDetailPage'
import HostOnly from './components/HostOnly'
import HostLayout from './components/HostLayout'
import RequireAuth from './components/RequireAuth'
import { useAuth } from './context/auth'
import './App.css'

function NotFoundPage() {
  return (
    <main className="container py-5 text-center">
      <h1 className="villo-heading mb-2">Page not found</h1>
      <p className="text-muted mb-4">
        The page you are looking for does not exist.
      </p>
      <Link className="btn btn-success book-btn" to="/">
        Back to stays
      </Link>
    </main>
  )
}

function AuthChecking() {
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

/* Guest-side routes are closed to HOST accounts — owners stay in the host shell. */
function GuestOnly({ children }) {
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) return <AuthChecking />

  if (user?.role === 'HOST') {
    const propertyMatch = /^\/property\/([^/]+)\/?$/.exec(location.pathname)
    return (
      <Navigate
        to={
          propertyMatch ? `/host/properties/${propertyMatch[1]}` : '/host'
        }
        replace
      />
    )
  }

  return children
}

function BookingDetailRoute() {
  const { user, initializing } = useAuth()
  const { id } = useParams()

  if (initializing) return <AuthChecking />
  if (!user) {
    return <Navigate to="/login" state={{ from: `/bookings/${id}` }} replace />
  }
  if (user.role === 'HOST') {
    return <Navigate to={`/host/bookings/${id}`} replace />
  }
  return <BookingDetailPage />
}

function UserMenu({ user, logout }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) setOpen(false)
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const initial = user.name?.charAt(0)?.toUpperCase() || 'U'

  return (
    <div className="user-menu" ref={menuRef}>
      <button
        type="button"
        className={`user-menu-btn ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="user-menu-avatar" aria-hidden="true">
          {initial}
        </span>
        <span className="user-menu-label">My Bookings</span>
        <span className="user-menu-caret" aria-hidden="true">
          ▾
        </span>
      </button>

      {open && (
        <div className="user-menu-panel" role="menu">
          <div className="user-menu-head">
            <span className="user-menu-head-avatar" aria-hidden="true">
              {initial}
            </span>
            <div className="user-menu-head-text">
              <span className="user-menu-name">{user.name || 'User'}</span>
              <span className="user-menu-meta">
                {user.role === 'HOST' ? 'Host account' : 'Guest account'}
                {user.phone ? ` · ${user.phone}` : ''}
              </span>
            </div>
          </div>

          <div className="user-menu-divider" />

          <Link
            to="/bookings"
            className="user-menu-item"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <span className="user-menu-item-icon" aria-hidden="true">
              🧳
            </span>
            My Bookings
          </Link>

          {user.role === 'HOST' && (
            <>
              <Link
                to="/host"
                className="user-menu-item"
                role="menuitem"
                onClick={() => setOpen(false)}
              >
                <span className="user-menu-item-icon" aria-hidden="true">
                  🏠
                </span>
                Host Dashboard
              </Link>
              <Link
                to="/host/bookings"
                className="user-menu-item"
                role="menuitem"
                onClick={() => setOpen(false)}
              >
                <span className="user-menu-item-icon" aria-hidden="true">
                  📋
                </span>
                Booking Requests
              </Link>
            </>
          )}

          <div className="user-menu-divider" />

          <button
            type="button"
            className="user-menu-item user-menu-logout"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              logout()
            }}
          >
            <span className="user-menu-item-icon" aria-hidden="true">
              ⎋
            </span>
            Logout
          </button>
        </div>
      )}
    </div>
  )
}

function NavAuth() {
  const { user, initializing, logout } = useAuth()

  if (initializing) return null

  if (!user) {
    return (
      <div className="nav-auth">
        <Link to="/login" className="btn btn-sm btn-outline-success book-btn nav-login-btn">
          Login
        </Link>
        <Link to="/register" className="btn btn-sm btn-success book-btn nav-register-btn">
          Register
        </Link>
      </div>
    )
  }

  return <UserMenu user={user} logout={logout} />
}

export default function App() {
  const { user } = useAuth()
  const location = useLocation()
  const inHostShell =
    location.pathname.startsWith('/host') && user?.role === 'HOST'

  return (
    <>
      {!inHostShell && (
        <header className="villo-navbar">
          <div className="container d-flex align-items-center justify-content-between gap-2 py-3">
            <Link className="villo-brand" to="/">
              VILLO
            </Link>
            <div className="d-flex align-items-center gap-3">
              <NavAuth />
            </div>
          </div>
        </header>
      )}

      <Routes>
        <Route
          path="/"
          element={
            <GuestOnly>
              <PropertyListPage />
            </GuestOnly>
          }
        />
        <Route
          path="/property/:id"
          element={
            <GuestOnly>
              <PropertyDetailPage />
            </GuestOnly>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/bookings"
          element={
            <RequireAuth>
              <GuestOnly>
                <MyBookingsPage />
              </GuestOnly>
            </RequireAuth>
          }
        />
        <Route path="/bookings/:id" element={<BookingDetailRoute />} />
        <Route
          path="/host"
          element={
            <HostOnly>
              <HostLayout>
                <HostPropertiesPage />
              </HostLayout>
            </HostOnly>
          }
        />
        <Route
          path="/host/bookings"
          element={
            <HostOnly>
              <HostLayout>
                <HostBookingsPage />
              </HostLayout>
            </HostOnly>
          }
        />
        <Route
          path="/host/bookings/:id"
          element={
            <HostOnly>
              <HostLayout>
                <BookingDetailPage />
              </HostLayout>
            </HostOnly>
          }
        />
        <Route
          path="/host/properties"
          element={
            <HostOnly>
              <HostLayout>
                <HostAllPropertiesPage />
              </HostLayout>
            </HostOnly>
          }
        />
        <Route
          path="/host/properties/new"
          element={
            <HostOnly>
              <HostLayout>
                <HostPropertyFormPage />
              </HostLayout>
            </HostOnly>
          }
        />
        <Route
          path="/host/properties/:id"
          element={
            <HostOnly>
              <HostLayout>
                <HostBrowseDetailPage />
              </HostLayout>
            </HostOnly>
          }
        />
        <Route
          path="/host/properties/:id/edit"
          element={
            <HostOnly>
              <HostLayout>
                <HostPropertyFormPage />
              </HostLayout>
            </HostOnly>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
