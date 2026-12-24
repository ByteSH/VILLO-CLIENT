/*
 * Booking API helpers for guests (create/list/detail/cancel) and hosts (list requests/confirm or reject).
 */

import client from './client'

export async function createBooking({ propertyId, checkIn, checkOut, guests }) {
  const { data } = await client.post('/bookings', {
    propertyId,
    checkIn,
    checkOut,
    guests,
  })
  return data
}

export async function getMyBookings({ signal } = {}) {
  const { data } = await client.get('/bookings/my', { signal })
  return data
}

export async function getBooking(id, { signal } = {}) {
  const { data } = await client.get(`/bookings/${id}`, { signal })
  return data
}

export async function cancelBooking(id) {
  const { data } = await client.patch(`/bookings/${id}/cancel`)
  return data
}

export async function getHostBookings({ signal } = {}) {
  const { data } = await client.get('/host/bookings', { signal })
  return data
}

export async function decideHostBooking(id, status) {
  const { data } = await client.patch(`/host/bookings/${id}/confirm`, {
    status,
  })
  return data
}
