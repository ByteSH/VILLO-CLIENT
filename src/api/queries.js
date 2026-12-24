/*
 * Query button API: records a support query for the logged-in user.
 * Sends the phone number and query type; backend also verifies the phone from JWT.
 */

import client from './client'

export async function createQuery({
  phone,
  queryType = 'SUPPORT_QUERY',
} = {}) {
  const { data } = await client.post('/queries', { phone, queryType })
  return data
}
