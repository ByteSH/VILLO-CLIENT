/*
 * Query button API: records a support query for the logged-in user.
 * Phone number is taken from the JWT on the backend (no need to send it).
 */

import client from './client'

export async function createQuery({ queryType = 'CONTACT_SUPPORT' } = {}) {
  const { data } = await client.post('/queries', { queryType })
  return data
}
