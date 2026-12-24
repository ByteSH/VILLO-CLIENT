/*
 * Owner / Host account request service stub.
 *
 * TODO: The backend does not yet expose a public owner-request endpoint.
 * When it is added (e.g. POST /api/owner-requests with { name, phone, note }),
 * replace the stub below with the real Axios call:
 *
 *   export async function requestOwnerAccount({ name, phone, note }) {
 *     const { data } = await client.post('/owner-requests', { name, phone, note })
 *     return data
 *   }
 *
 * Until then this returns a simulated "submitted" result without any network call.
 */

export async function requestOwnerAccount({ name, phone, note }) {
  return {
    submitted: true,
    pending: true,
    name,
    phone,
    note,
  }
}
