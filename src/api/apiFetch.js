import { getAuthToken } from './auth.js'

export async function apiFetch(url, options = {}) {
  const headers = new Headers(options.headers)
  const token = getAuthToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(url, { ...options, headers })
  if (response.status === 401) {
    window.dispatchEvent(new Event('auth:unauthorized'))
  }
  return response
}
