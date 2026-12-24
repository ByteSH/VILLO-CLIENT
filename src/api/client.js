/*
 * Shared Axios instance (baseURL /api, 10s timeout).
 * - Request interceptor attaches the stored Bearer token.
 * - Response interceptor clears the token and redirects to /login on 401.
 */

import axios from 'axios'

export const TOKEN_STORAGE_KEY = 'villo_access_token'

const client = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const url = error?.config?.url || ''
    const isAuthEndpoint = url.startsWith('/auth/')

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }

    return Promise.reject(error)
  },
)

export default client
