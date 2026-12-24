/*
 * Auth state provider: restores session via /auth/me, exposes user/login/logout and persists the JWT token.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMe, verifyLoginOtp } from '../api/auth'
import { TOKEN_STORAGE_KEY } from '../api/client'
import { AuthContext } from './auth'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [initializing, setInitializing] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)),
  )

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!storedToken) return

    let cancelled = false
    getMe()
      .then((me) => {
        if (cancelled) return
        setUser(me)
        setInitializing(false)
      })
      .catch(() => {
        if (cancelled) return
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        setUser(null)
        setInitializing(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const verifyOtp = useCallback(async ({ phone, otp }) => {
    const data = await verifyLoginOtp({ phone, otp })
    localStorage.setItem(TOKEN_STORAGE_KEY, data.accessToken)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      initializing,
      isAuthenticated: Boolean(user),
      verifyOtp,
      logout,
    }),
    [user, initializing, verifyOtp, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
