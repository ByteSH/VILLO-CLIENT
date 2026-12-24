/*
 * Shared Axios instance (baseURL /api, 10s timeout) with a request interceptor that attaches the stored Bearer token.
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

export default client
