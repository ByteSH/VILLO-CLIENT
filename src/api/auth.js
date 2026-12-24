/*
 * Phone + OTP authentication API helpers (register, request OTP, verify OTP, current user).
 */

import client from './client'

export async function registerUser({ name, phone, role }) {
  const { data } = await client.post('/auth/register', { name, phone, role })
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
