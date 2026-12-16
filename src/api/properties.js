import client from './client'

export async function getProperties({ signal } = {}) {
  const { data } = await client.get('/properties', { signal })
  return data
}

export async function getProperty(id, { signal } = {}) {
  const { data } = await client.get(`/properties/${id}`, { signal })
  return data
}

export async function getPropertyReviews(
  id,
  { page = 0, size = 5, signal } = {},
) {
  const { data } = await client.get(`/properties/${id}/reviews`, {
    params: { page, size },
    signal,
  })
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
