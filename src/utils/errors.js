/*
 * Extracts a user-friendly message from API/Axios errors.
 */

export function getApiErrorMessage(error, fallback = 'Something went wrong.') {
  const data = error?.response?.data
  if (data?.details && typeof data.details === 'object') {
    const firstDetail = Object.values(data.details)[0]
    if (firstDetail) return String(firstDetail)
  }
  return data?.message || error?.message || fallback
}
