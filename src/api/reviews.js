import client from './client'

export async function createBookingReview(bookingId, { rating, comment }) {
  const { data } = await client.post(`/bookings/${bookingId}/review`, {
    rating,
    comment,
  })
  return data
}

export async function getMyReviews({ signal } = {}) {
  const { data } = await client.get('/reviews/my', { signal })
  return data
}
