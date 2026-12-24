/*
 * Query button API: records a support/owner query for the logged-in user.
 * Body carries only queryType; the backend takes the phone number from the JWT.
 */

import client from './client'

export async function createQuery({ queryType = 'CONTACT_SUPPORT' } = {}) {
  const { data } = await client.post('/queries', { queryType })
  return data
}
