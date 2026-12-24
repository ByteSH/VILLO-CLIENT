/*
 * Phone + OTP authentication API helpers (register guest, request OTP, verify OTP, current user).
 * Registration always creates a GUEST account; host accounts are created by the VILLO team.
 */

import client from './client'

export async function registerUser({ name, phone }) {
  const { data } = await client.post('/auth/register', { name, phone })
  return data
}

export async function requestLoginOtp(phone) {
  const { data } = await client.post('/auth/login', { phone })
  return data
}

export async function verifyLoginOtp({ phone, otp }) {
  const { data } = await client.post('/auth/login/verify', { phone, otp })
  return data
}

export async function getMe() {
  const { data } = await client.get('/auth/me')
  return data
}
