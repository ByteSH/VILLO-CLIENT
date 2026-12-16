import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  createProperty,
  getHostProperties,
  updateProperty,
} from '../api/host'
import { getApiErrorMessage } from '../utils/errors'
import PropertyImageManager from '../components/PropertyImageManager'
import PropertyStatusActions from '../components/PropertyStatusActions'

const EMPTY_FORM = {
  title: '',
  description: '',
  city: '',
  district: '',
  state: '',
  address: '',
  pricePerNight: '',
  maxGuests: '2',
  bedrooms: '',
  bathrooms: '',
  pool: false,
  turf: false,
}

function toFormValues(property) {
  return {
    title: property.title || '',
    description: property.description || '',
    city: property.city || '',
    district: property.district || '',
    state: property.state || '',
    address: property.address || '',
    pricePerNight:
      property.pricePerNight != null ? String(property.pricePerNight) : '',
    maxGuests: property.maxGuests != null ? String(property.maxGuests) : '',
    bedrooms: property.bedrooms != null ? String(property.bedrooms) : '',
    bathrooms: property.bathrooms != null ? String(property.bathrooms) : '',
    pool: Boolean(property.pool),
    turf: Boolean(property.turf),
  }
}

function validateForm(form) {
  const requiredText = [
    ['title', 'Title'],
    ['description', 'Description'],
    ['city', 'City'],
    ['district', 'District'],
    ['state', 'State'],
    ['address', 'Address'],
  ]
  for (const [field, label] of requiredText) {
    if (!String(form[field]).trim()) return `${label} is required.`
  }
  if (
    form.pricePerNight === '' ||
    Number.isNaN(Number(form.pricePerNight)) ||
    Number(form.pricePerNight) < 0
  ) {
    return 'Enter a valid price per night (0 or more).'
  }
  if (
    form.maxGuests === '' ||
    !Number.isInteger(Number(form.maxGuests)) ||
    Number(form.maxGuests) < 1
  ) {
    return 'Max guests must be a whole number of at least 1.'
  }
  if (
    form.bedrooms !== '' &&
    (!Number.isInteger(Number(form.bedrooms)) || Number(form.bedrooms) < 0)
  ) {
    return 'Bedrooms must be a whole number of 0 or more.'
  }
  if (
    form.bathrooms !== '' &&
    (!Number.isInteger(Number(form.bathrooms)) ||
      Number(form.bathrooms) < 0)
  ) {
    return 'Bathrooms must be a whole number of 0 or more.'
  }
  return null
}

export default function HostPropertyFormPage() {
  const { id } = useParams()
  return <PropertyForm key={id || 'new'} id={id} />
}

function PropertyForm({ id }) {
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const location = useLocation()

  const [property, setProperty] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(
    isEdit && location.state?.justCreated
      ? 'Property created as DRAFT. Add photos and publish it when ready.'
      : null,
  )
  const [statusError, setStatusError] = useState(null)

  useEffect(() => {
    if (!isEdit) return

    const controller = new AbortController()
    getHostProperties({ signal: controller.signal })
      .then((list) => {
        const found = (Array.isArray(list) ? list : []).find(
          (item) => String(item.id) === String(id),
        )
        if (!found) {
          setNotFound(true)
          setLoading(false)
          return
        }
        setProperty(found)
        setForm(toFormValues(found))
        setLoading(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setLoadError(
          getApiErrorMessage(err, 'Could not load this property.'),
        )
        setLoading(false)
      })

    return () => controller.abort()
  }, [id, isEdit, reloadKey])

  const handleRetry = useCallback(() => {
    setLoading(true)
    setLoadError(null)
    setNotFound(false)
    setReloadKey((key) => key + 1)
  }, [])

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setError(null)
  }

  function handleStatusUpdated(updated) {
    setProperty((previous) => ({ ...previous, ...updated }))
    setStatusError(null)
    setNotice(`Status changed to ${updated.status}.`)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validationError = validateForm(form)
    if (validationError) {
      setError(validationError)
      return
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      city: form.city.trim(),
      district: form.district.trim(),
      state: form.state.trim(),
      address: form.address.trim(),
      pricePerNight: Number(form.pricePerNight),
      maxGuests: Number(form.maxGuests),
      bedrooms: form.bedrooms === '' ? null : Number(form.bedrooms),
      bathrooms: form.bathrooms === '' ? null : Number(form.bathrooms),
      pool: form.pool,
      turf: form.turf,
    }

    setSaving(true)
    setError(null)
    setNotice(null)
    try {
      if (isEdit) {
        const updated = await updateProperty(id, payload)
        setProperty(updated)
        setForm(toFormValues(updated))
        setNotice('Property updated successfully.')
      } else {
        const created = await createProperty(payload)
        navigate(`/host/properties/${created.id}/edit`, {
          replace: true,
          state: { justCreated: true },
        })
      }
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Could not save the property. Please try again.'),
      )
    } finally {
      setSaving(false)
    }
  }

  if (isEdit && loading) {
    return (
      <main className="container py-5">
        <div className="state-box text-center py-5">
          <div
            className="spinner-border text-success"
            role="status"
            aria-hidden="true"
          />
          <p className="text-muted mt-3 mb-0">Loading property...</p>
        </div>
      </main>
    )
  }

  if (isEdit && notFound) {
    return (
      <main className="container py-5">
        <div className="state-box text-center py-5 px-3">
          <h1 className="villo-heading mb-2">Property not found</h1>
          <p className="text-muted mb-4">
            This property does not exist or does not belong to your account.
          </p>
          <Link className="btn btn-success book-btn" to="/host">
            Back to dashboard
          </Link>
        </div>
      </main>
    )
  }

  if (isEdit && loadError) {
    return (
      <main className="container py-5">
        <div
          className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
          role="alert"
        >
          <div>
            <strong>Could not load this property.</strong> {loadError}
          </div>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={handleRetry}
          >
            Try again
          </button>
        </div>
        <Link to="/host" className="back-link">
          ← Back to dashboard
        </Link>
      </main>
    )
  }

  return (
    <main className="container py-4 py-md-5 host-page">
      <Link to="/host" className="back-link d-inline-flex mb-3">
        ← Back to dashboard
      </Link>

      <div className="host-header">
        <div>
          <h1 className="villo-heading mb-1">
            {isEdit ? 'Edit property' : 'Add a new property'}
          </h1>
          <p className="text-muted mb-0">
            {isEdit
              ? `Update details, photos and status for "${property.title}".`
              : 'Save the basic details first — you can add photos and publish right after.'}
          </p>
        </div>
        {isEdit && property && (
          <div className="d-flex flex-column align-items-start align-items-md-end gap-2">
            <span
              className={`badge ${
                property.status === 'ACTIVE'
                  ? 'text-bg-success'
                  : 'text-bg-danger'
              }`}
            >
              {property.status}
            </span>
            <PropertyStatusActions
              property={property}
              onUpdated={handleStatusUpdated}
              onError={setStatusError}
            />
          </div>
        )}
      </div>

      {notice && (
        <div className="alert alert-success small py-2" role="status">
          {notice}
        </div>
      )}
      {statusError && (
        <div className="alert alert-danger small py-2" role="alert">
          {statusError}
        </div>
      )}

      {isEdit && property && (
        <div className="mb-4">
          <PropertyImageManager
            key={`${property.id}-${property.status}`}
            property={property}
            onPropertyChange={(patch) =>
              setProperty((previous) => ({ ...previous, ...patch }))
            }
          />
        </div>
      )}

      <section className="detail-section">
        <h2 className="detail-section-title">Property details</h2>
        <form onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-danger small py-2" role="alert">
              {error}
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="title" className="form-label small fw-semibold">
              Title *
            </label>
            <input
              id="title"
              name="title"
              type="text"
              className="form-control"
              maxLength={150}
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Konkan Village House"
            />
          </div>

          <div className="mb-3">
            <label
              htmlFor="description"
              className="form-label small fw-semibold"
            >
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              className="form-control"
              rows={4}
              maxLength={2000}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the stay, surroundings and what guests can expect."
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label htmlFor="city" className="form-label small fw-semibold">
                City / Village *
              </label>
              <input
                id="city"
                name="city"
                type="text"
                className="form-control"
                maxLength={100}
                value={form.city}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-4">
              <label
                htmlFor="district"
                className="form-label small fw-semibold"
              >
                District *
              </label>
              <input
                id="district"
                name="district"
                type="text"
                className="form-control"
                maxLength={100}
                value={form.district}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-4">
              <label htmlFor="state" className="form-label small fw-semibold">
                State *
              </label>
              <input
                id="state"
                name="state"
                type="text"
                className="form-control"
                maxLength={100}
                value={form.state}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="address" className="form-label small fw-semibold">
              Address *
            </label>
            <input
              id="address"
              name="address"
              type="text"
              className="form-control"
              maxLength={255}
              value={form.address}
              onChange={handleChange}
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-sm-6 col-lg-3">
              <label
                htmlFor="pricePerNight"
                className="form-label small fw-semibold"
              >
                Price per night (₹) *
              </label>
              <input
                id="pricePerNight"
                name="pricePerNight"
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                value={form.pricePerNight}
                onChange={handleChange}
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <label
                htmlFor="maxGuests"
                className="form-label small fw-semibold"
              >
                Max guests *
              </label>
              <input
                id="maxGuests"
                name="maxGuests"
                type="number"
                min="1"
                step="1"
                className="form-control"
                value={form.maxGuests}
                onChange={handleChange}
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <label
                htmlFor="bedrooms"
                className="form-label small fw-semibold"
              >
                Bedrooms
              </label>
              <input
                id="bedrooms"
                name="bedrooms"
                type="number"
                min="0"
                step="1"
                className="form-control"
                value={form.bedrooms}
                onChange={handleChange}
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <label
                htmlFor="bathrooms"
                className="form-label small fw-semibold"
              >
                Bathrooms
              </label>
              <input
                id="bathrooms"
                name="bathrooms"
                type="number"
                min="0"
                step="1"
                className="form-control"
                value={form.bathrooms}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="d-flex flex-wrap gap-4 mb-4">
            <div className="form-check form-switch">
              <input
                id="pool"
                name="pool"
                type="checkbox"
                role="switch"
                className="form-check-input"
                checked={form.pool}
                onChange={handleChange}
              />
              <label htmlFor="pool" className="form-check-label small">
                Private pool
              </label>
            </div>
            <div className="form-check form-switch">
              <input
                id="turf"
                name="turf"
                type="checkbox"
                role="switch"
                className="form-check-input"
                checked={form.turf}
                onChange={handleChange}
              />
              <label htmlFor="turf" className="form-check-label small">
                Turf / lawn
              </label>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="submit"
              className="btn btn-success book-btn"
              disabled={saving}
            >
              {saving && (
                <span
                  className="spinner-border spinner-border-sm me-2"
                  aria-hidden="true"
                />
              )}
              {saving
                ? 'Saving...'
                : isEdit
                  ? 'Save changes'
                  : 'Create property'}
            </button>
            <Link to="/host" className="btn btn-outline-secondary book-btn">
              Cancel
            </Link>
          </div>
        </form>
      </section>
    </main>
  )
}
