/*
 * Host / Owner shell: separate header + teal theme scoped under .host-shell.
 * Wraps host pages (dashboard, bookings, property form) with owner navigation.
 */

import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'

export default function HostLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <div className="host-shell">
      <header className="host-topbar">
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2 py-3">
          <div className="d-flex flex-wrap align-items-center gap-3">
            <Link to="/host" className="host-brand">
              VILLO <span>Owner</span>
            </Link>
            <nav className="host-nav" aria-label="Owner navigation">
              <NavLink
                to="/host"
                end
                className={({ isActive }) =>
                  `host-nav-link ${isActive ? 'is-active' : ''}`
                }
              >
                My Properties
              </NavLink>
              <NavLink
                to="/host/bookings"
                className={({ isActive }) =>
                  `host-nav-link ${isActive ? 'is-active' : ''}`
                }
              >
                Booking Requests
              </NavLink>
              <NavLink
                to="/host/properties/new"
                className={({ isActive }) =>
                  `host-nav-link ${isActive ? 'is-active' : ''}`
                }
              >
                Add Property
              </NavLink>
            </nav>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="host-user-name d-none d-lg-inline">
              {user?.name || 'Owner'}
            </span>
            <Link
              to="/"
              className="btn btn-sm btn-outline-secondary book-btn"
            >
              Switch to Guest
            </Link>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary book-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {children}
    </div>
  )
}
