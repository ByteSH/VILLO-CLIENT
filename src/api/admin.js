import client from './client'

export async function getAdminStats({ signal } = {}) {
  const { data } = await client.get('/admin/stats', { signal })
  return data
}

export async function approveProperty(id) {
  const { data } = await client.patch(`/admin/properties/${id}/approve`)
  return data
}
