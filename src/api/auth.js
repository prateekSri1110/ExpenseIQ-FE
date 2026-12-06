export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/expenseiq'
const TOKEN_STORAGE_KEY = 'expenseiq.authToken'

async function getErrorMessage(response) {
  const responseText = await response.text()
  if (!responseText) return `Request failed with status ${response.status}`

  try {
    const body = JSON.parse(responseText)
    return body.message || body.error || responseText
  } catch {
    return responseText
  }
}

async function sendCredentials(endpoint, credentials) {
  const response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }

  return response
}

export async function register(credentials) {
  await sendCredentials('register', credentials)
}

export async function login(credentials) {
  const response = await sendCredentials('login', credentials)
  const result = await response.json()
  const token = result.token || result.accessToken || result.body?.accessToken
  if (typeof token !== 'string' || !token) {
    throw new Error('The authentication response did not include a JWT token.')
  }

  if (!getTokenExpiration(token)) {
    throw new Error('The authentication response JWT must include an expiration.')
  }

  saveAuthToken(token)
  return token
}

export async function logout() {
  const token = getAuthToken()
  const response = await fetch(`${API_BASE_URL}/logout`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })

  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }
}

export function saveAuthToken(token) {
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function getAuthToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY) || ''
}

export function clearAuthToken() {
  window.localStorage.removeItem(TOKEN_STORAGE_KEY)
}

export function isTokenExpired(token) {
  const expiresAt = getTokenExpiration(token)
  return expiresAt !== null && expiresAt <= Date.now()
}

export function getTokenExpiration(token) {
  try {
    const encodedPayload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const paddedPayload = encodedPayload.padEnd(encodedPayload.length + ((4 - (encodedPayload.length % 4)) % 4), '=')
    const payload = JSON.parse(window.atob(paddedPayload))
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null
  } catch {
    return null
  }
}
