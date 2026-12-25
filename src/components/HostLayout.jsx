/*
 * Host / Owner shell: teal header + owner navigation, scoped under .host-shell.
 * Owners get a separate workspace; there is no guest switch or booking path.
 */

import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'

export default function HostLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false)
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  function handleLogout() {
    setMenuOpen(false)
    logout()
    navigate('/')
  }

  const initial = user?.name?.charAt(0)?.toUpperCase() || 'O'
  const isBrowseActive =
    pathname === '/host/properties' ||
    (/^\/host\/properties\/[^/]+\/?$/.test(pathname) &&
      pathname !== '/host/properties/new')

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
                end
                className={({ isActive }) =>
                  `host-nav-link ${isActive ? 'is-active' : ''}`
                }
              >
                Add Property
              </NavLink>
              <Link
                to="/host/properties"
                className={`host-nav-link ${
                  isBrowseActive ? 'is-active' : ''
                }`}
                aria-current={isBrowseActive ? 'page' : undefined}
              >
                Properties
              </Link>
            </nav>
          </div>

          <div className="user-menu host-user-menu" ref={menuRef}>
            <button
              type="button"
              className={`user-menu-btn host-user-menu-btn ${
                menuOpen ? 'is-open' : ''
              }`}
              onClick={() => setMenuOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Owner account menu"
            >
              <span className="user-menu-avatar" aria-hidden="true">
                {initial}
              </span>
            </button>

            {menuOpen && (
              <div className="user-menu-panel host-user-panel" role="menu">
                <div className="user-menu-head">
                  <span className="user-menu-head-avatar" aria-hidden="true">
                    {initial}
                  </span>
                  <div className="user-menu-head-text">
                    <span className="user-menu-name">
                      {user?.name || 'Owner'}
                    </span>
                    <span className="user-menu-meta">
                      {user?.phone
                        ? `Owner · +91 ${user.phone}`
                        : 'Owner account'}
                    </span>
                  </div>
                </div>

                <div className="user-menu-divider" />

                <button
                  type="button"
                  className="user-menu-item user-menu-logout"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  <span className="user-menu-item-icon" aria-hidden="true">
                    ⎋
                  </span>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {children}
    </div>
  )
}
