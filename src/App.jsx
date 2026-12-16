import { Link, Route, Routes } from 'react-router-dom'
import PropertyListPage from './pages/PropertyListPage'
import PropertyDetailPage from './pages/PropertyDetailPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HostPropertiesPage from './pages/HostPropertiesPage'
import HostPropertyFormPage from './pages/HostPropertyFormPage'
import HostBookingsPage from './pages/HostBookingsPage'
import MyBookingsPage from './pages/MyBookingsPage'
import BookingDetailPage from './pages/BookingDetailPage'
import MyReviewsPage from './pages/MyReviewsPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import HostOnly from './components/HostOnly'
import AdminOnly from './components/AdminOnly'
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

function NavAuth() {
  const { user, initializing, logout } = useAuth()

  if (initializing) return null

  if (!user) {
    return (
      <div className="nav-auth">
        <Link to="/login" className="btn btn-sm btn-outline-success book-btn">
          Login
        </Link>
        <Link to="/register" className="btn btn-sm btn-success book-btn">
          Register
        </Link>
      </div>
    )
  }

  return (
    <div className="nav-auth">
      <Link
        to="/bookings"
        className="btn btn-sm btn-outline-secondary book-btn"
      >
        Bookings
      </Link>
      {user.role === 'HOST' && (
        <Link to="/host" className="btn btn-sm btn-outline-success book-btn">
          Host
        </Link>
      )}
      {user.role === 'ADMIN' && (
        <Link to="/admin" className="btn btn-sm btn-outline-success book-btn">
          Admin
        </Link>
      )}
      <div className="nav-user">
        <span className="nav-avatar" aria-hidden="true">
          {user.name?.charAt(0)?.toUpperCase() || 'U'}
        </span>
        <span className="nav-user-name d-none d-sm-inline">{user.name}</span>
        <span className="badge text-bg-light border role-badge d-none d-md-inline">
          {user.role}
        </span>
      </div>
      <button
        type="button"
        className="btn btn-sm btn-outline-secondary book-btn"
        onClick={logout}
      >
        Logout
      </button>
    </div>
  )
}

export default function App() {
  return (
    <>
      <header className="villo-navbar">
        <div className="container d-flex align-items-center justify-content-between gap-2 py-3">
          <Link className="villo-brand" to="/">
            VILLO
          </Link>
          <div className="d-flex align-items-center gap-3">
            <span className="villo-tagline d-none d-lg-inline">
              Village stays across India
            </span>
            <NavAuth />
          </div>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<PropertyListPage />} />
        <Route path="/property/:id" element={<PropertyDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/bookings"
          element={
            <RequireAuth>
              <MyBookingsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/bookings/:id"
          element={
            <RequireAuth>
              <BookingDetailPage />
            </RequireAuth>
          }
        />
        <Route
          path="/reviews"
          element={
            <RequireAuth>
              <MyReviewsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/host"
          element={
            <HostOnly>
              <HostPropertiesPage />
            </HostOnly>
          }
        />
        <Route
          path="/host/bookings"
          element={
            <HostOnly>
              <HostBookingsPage />
            </HostOnly>
          }
        />
        <Route
          path="/host/properties/new"
          element={
            <HostOnly>
              <HostPropertyFormPage />
            </HostOnly>
          }
        />
        <Route
          path="/host/properties/:id/edit"
          element={
            <HostOnly>
              <HostPropertyFormPage />
            </HostOnly>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminOnly>
              <AdminDashboardPage />
            </AdminOnly>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
