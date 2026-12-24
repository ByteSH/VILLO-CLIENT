/*
 * Public property APIs: listing, detail, and date-range availability check.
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

export async function checkPropertyAvailability(
  id,
  { checkIn, checkOut, signal } = {},
) {
  const { data } = await client.get(`/properties/${id}/availability`, {
    params: { checkIn, checkOut },
    signal,
  })
  return data
}
