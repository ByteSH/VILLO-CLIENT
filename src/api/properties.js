/*
 * Public property APIs: listing and detail (includes bookedDates used for client-side date checks).
 */

import client from './client'

export async function getProperties({ signal } = {}) {
  const { data } = await client.get('/properties', { signal })
  return data
}

export async function getProperty(id, { signal } = {}) {
  const { data } = await client.get(`/properties/${id}`, { signal })
  return data
}
