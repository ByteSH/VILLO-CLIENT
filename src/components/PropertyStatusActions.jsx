import { useState } from 'react'
import { updatePropertyStatus } from '../api/host'
import { getApiErrorMessage } from '../utils/errors'

const ACTIONS = {
  DRAFT: [
    { label: 'Publish', target: 'ACTIVE', className: 'btn-success' },
    { label: 'Mark inactive', target: 'INACTIVE', className: 'btn-outline-danger' },
  ],
  ACTIVE: [
    { label: 'Deactivate', target: 'INACTIVE', className: 'btn-outline-danger' },
  ],
  INACTIVE: [
    { label: 'Publish', target: 'ACTIVE', className: 'btn-success' },
  ],
}

export default function PropertyStatusActions({
  property,
  onUpdated,
  onError,
}) {
  const [busyTarget, setBusyTarget] = useState(null)
  const actions = ACTIONS[property.status] || []

  async function handleStatusChange(target) {
    setBusyTarget(target)
    onError?.(null)
    try {
      const updated = await updatePropertyStatus(property.id, target)
      onUpdated?.(updated)
    } catch (err) {
      onError?.(getApiErrorMessage(err, 'Could not update property status.'))
    } finally {
      setBusyTarget(null)
    }
  }

  if (actions.length === 0) return null

  return (
    <div className="d-flex flex-wrap gap-2">
      {actions.map((action) => (
        <button
          key={action.target}
          type="button"
          className={`btn btn-sm book-btn ${action.className}`}
          disabled={Boolean(busyTarget)}
          onClick={() => handleStatusChange(action.target)}
        >
          {busyTarget === action.target && (
            <span
              className="spinner-border spinner-border-sm me-1"
              aria-hidden="true"
            />
          )}
          {action.label}
        </button>
      ))}
    </div>
  )
}
