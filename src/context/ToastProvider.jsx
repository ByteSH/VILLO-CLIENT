/*
 * Toast state provider: renders a small stack of auto-dismissing success/error/info messages.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ToastContext } from './toast'

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timersRef = useRef(new Map())
  const nextIdRef = useRef(1)

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((previous) => previous.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (message, type = 'success') => {
      if (!message) return
      const id = nextIdRef.current
      nextIdRef.current += 1
      setToasts((previous) => [...previous, { id, message, type }])
      const timer = setTimeout(() => {
        timersRef.current.delete(id)
        setToasts((previous) => previous.filter((toast) => toast.id !== id))
      }, 4000)
      timersRef.current.set(id, timer)
    },
    [],
  )

  const value = useMemo(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`app-toast is-${toast.type}`}
            role={toast.type === 'error' ? 'alert' : 'status'}
          >
            <span className="app-toast-message">{toast.message}</span>
            <button
              type="button"
              className="app-toast-close"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
