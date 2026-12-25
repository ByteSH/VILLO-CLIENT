/*
 * Host property APIs: list own properties, create/update, and upload/delete/set-cover images.
 */

import client from './client'

export async function getHostProperties({ signal } = {}) {
  const { data } = await client.get('/host/properties', { signal })
  return data
}

/* Host-only browse: all properties with owner details (read-only; no booking). */
export async function getAllHostBrowseProperties({ signal } = {}) {
  const { data } = await client.get('/host/properties-all', { signal })
  return data
}

export async function getHostBrowseProperty(id, { signal } = {}) {
  const { data } = await client.get(`/host/properties-all/${id}`, { signal })
  return data
}

export async function createProperty(payload) {
  const { data } = await client.post('/properties', payload)
  return data
}

export async function updateProperty(id, payload) {
  const { data } = await client.put(`/properties/${id}`, payload)
  return data
}

export async function uploadPropertyImage(id, file) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await client.post(`/properties/${id}/images`, formData)
  return data
}

export async function deletePropertyImage(id, imageId) {
  await client.delete(`/properties/${id}/images/${imageId}`)
}

export async function setPropertyCoverImage(id, imageId) {
  const { data } = await client.patch(
    `/properties/${id}/images/${imageId}/cover`,
  )
  return data
}
