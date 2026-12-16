import { Link, Route, Routes } from 'react-router-dom'
import PropertyListPage from './pages/PropertyListPage'
import PropertyDetailPage from './pages/PropertyDetailPage'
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

export default function App() {
  return (
    <>
      <header className="villo-navbar">
        <div className="container d-flex align-items-center justify-content-between py-3">
          <Link className="villo-brand" to="/">
            VILLO
          </Link>
          <span className="villo-tagline d-none d-sm-inline">
            Village stays across India
          </span>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<PropertyListPage />} />
        <Route path="/property/:id" element={<PropertyDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
