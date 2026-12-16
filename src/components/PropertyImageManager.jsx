import { useEffect, useRef, useState } from 'react'
import {
  deletePropertyImage,
  setPropertyCoverImage,
  uploadPropertyImage,
} from '../api/host'
import { getProperty } from '../api/properties'
import { getApiErrorMessage } from '../utils/errors'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 5 * 1024 * 1024

export default function PropertyImageManager({ property, onPropertyChange }) {
  const fileInputRef = useRef(null)
  const [images, setImages] = useState([])
  const [loadingImages, setLoadingImages] = useState(
    property.status === 'ACTIVE',
  )
  const [loadError, setLoadError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [busyImageId, setBusyImageId] = useState(null)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    if (property.status !== 'ACTIVE') return

    const controller = new AbortController()
    getProperty(property.id, { signal: controller.signal })
      .then((data) => {
        setImages(Array.isArray(data.images) ? data.images : [])
        setLoadingImages(false)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setLoadError(getApiErrorMessage(err, 'Could not load photos.'))
        setLoadingImages(false)
      })

    return () => controller.abort()
  }, [property.id, property.status, reloadKey])

  function handleRetryImages() {
    setLoadingImages(true)
    setLoadError(null)
    setReloadKey((key) => key + 1)
  }

  function handleFileChange(event) {
    setSelectedFile(event.target.files?.[0] || null)
    setError(null)
    setNotice(null)
  }

  async function handleUpload() {
    if (!selectedFile) {
      setError('Choose an image file first.')
      return
    }
    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setError('Unsupported file type. Allowed: JPEG, PNG, WEBP')
      return
    }
    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('Image must be 5 MB or smaller.')
      return
    }

    setUploading(true)
    setError(null)
    setNotice(null)
    try {
      const uploaded = await uploadPropertyImage(property.id, selectedFile)
      setImages((previous) => [...previous, uploaded])
      if (uploaded.cover) {
        onPropertyChange?.({ coverImage: uploaded.url })
      }
      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      setNotice('Image uploaded successfully.')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not upload image.'))
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(image) {
    if (!window.confirm('Delete this photo? This cannot be undone.')) return

    setBusyImageId(image.id)
    setError(null)
    setNotice(null)
    try {
      await deletePropertyImage(property.id, image.id)
      const remaining = images.filter((item) => item.id !== image.id)
      let updatedImages = remaining
      let nextCoverUrl = property.coverImage

      if (image.cover && remaining.length > 0) {
        updatedImages = remaining.map((item, index) =>
          index === 0 ? { ...item, cover: true } : item,
        )
        nextCoverUrl = updatedImages[0].url
      } else if (image.cover) {
        nextCoverUrl = null
      }

      setImages(updatedImages)
      if (image.cover) {
        onPropertyChange?.({ coverImage: nextCoverUrl })
      }
      setNotice('Image deleted.')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not delete image.'))
    } finally {
      setBusyImageId(null)
    }
  }

  async function handleSetCover(image) {
    setBusyImageId(image.id)
    setError(null)
    setNotice(null)
    try {
      const updated = await setPropertyCoverImage(property.id, image.id)
      setImages((previous) =>
        previous.map((item) => ({
          ...item,
          cover: item.id === updated.id,
        })),
      )
      onPropertyChange?.({ coverImage: updated.url })
      setNotice('Cover photo updated.')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update cover photo.'))
    } finally {
      setBusyImageId(null)
    }
  }

  const showStandaloneCover =
    !loadingImages &&
    property.coverImage &&
    !images.some((image) => image.url === property.coverImage)
  const isBusy = uploading || busyImageId !== null

  return (
    <section className="detail-section">
      <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
        <h2 className="detail-section-title mb-0">Photos</h2>
        {images.length > 0 && (
          <span className="text-muted small">{images.length} / 10 images</span>
        )}
      </div>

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

      <div className="image-upload-row">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="form-control"
          aria-label="Choose property image"
          onChange={handleFileChange}
          disabled={uploading || loadingImages}
        />
        <button
          type="button"
          className="btn btn-success book-btn"
          onClick={handleUpload}
          disabled={!selectedFile || isBusy || loadingImages}
        >
          {uploading && (
            <span
              className="spinner-border spinner-border-sm me-2"
              aria-hidden="true"
            />
          )}
          {uploading ? 'Uploading...' : 'Upload image'}
        </button>
      </div>
      <p className="image-note mt-2 mb-0">
        JPEG, PNG or WEBP · max 5 MB. The first photo becomes the cover; up to
        10 images per property.
      </p>

      {loadingImages && (
        <div className="text-muted small mt-3">
          <span
            className="spinner-border spinner-border-sm me-2"
            aria-hidden="true"
          />
          Loading photos...
        </div>
      )}

      {!loadingImages && loadError && (
        <div
          className="alert alert-danger small py-2 mt-3 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2"
          role="alert"
        >
          <span>{loadError}</span>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={handleRetryImages}
          >
            Try again
          </button>
        </div>
      )}

      {!loadingImages && !loadError && (
        <>
          {(images.length > 0 || showStandaloneCover) && (
            <div className="image-grid mt-3">
              {images.map((image) => (
                <div
                  key={image.id}
                  className={`image-tile ${image.cover ? 'is-cover' : ''}`}
                >
                  <div className="image-tile-media">
                    <img src={image.url} alt="" />
                    {image.cover && (
                      <span className="badge text-bg-success image-cover-badge">
                        Cover
                      </span>
                    )}
                  </div>
                  <div className="image-tile-actions">
                    {!image.cover && (
                      <button
                        type="button"
                        className="btn btn-outline-success"
                        onClick={() => handleSetCover(image)}
                        disabled={isBusy}
                      >
                        {busyImageId === image.id ? '...' : 'Set cover'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      onClick={() => handleDelete(image)}
                      disabled={isBusy}
                    >
                      {busyImageId === image.id ? '...' : 'Delete'}
                    </button>
                  </div>
                </div>
              ))}

              {showStandaloneCover && (
                <div className="image-tile is-cover">
                  <div className="image-tile-media">
                    <img src={property.coverImage} alt="Current cover" />
                    <span className="badge text-bg-success image-cover-badge">
                      Cover
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {images.length === 0 && !showStandaloneCover && (
            <p className="image-note mt-3 mb-0">
              No photos yet. Upload a cover photo to make your listing stand
              out.
            </p>
          )}

          {property.status !== 'ACTIVE' && (
            <p className="image-note mt-3 mb-0">
              Publish this property to load and manage all of its existing
              photos.
            </p>
          )}
        </>
      )}
    </section>
  )
}
