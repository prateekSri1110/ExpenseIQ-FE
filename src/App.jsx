import { useEffect, useState } from 'react'
import AuthPage from './components/AuthPage.jsx'
import Dashboard from './components/Dashboard.jsx'
import {
  clearAuthToken,
  getAuthToken,
  getTokenExpiration,
  isTokenExpired,
  logout,
} from './api/auth.js'
import ToastProvider from './components/ToastProvider.jsx'
import { useToast } from './components/useToast.js'

function AppContent() {
  const { showToast } = useToast()
  const [token, setToken] = useState(() => {
    const savedToken = getAuthToken()
    if (savedToken && isTokenExpired(savedToken)) {
      clearAuthToken()
      return ''
    }
    return savedToken
  })

  useEffect(() => {
    function handleUnauthorized() {
      clearAuthToken()
      setToken('')
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [])

  useEffect(() => {
    if (!token) return undefined

    const expiresAt = getTokenExpiration(token)
    if (!expiresAt) return undefined

    const timeout = window.setTimeout(() => {
      clearAuthToken()
      setToken('')
    }, Math.max(0, expiresAt - Date.now()))

    return () => window.clearTimeout(timeout)
  }, [token])

  function handleAuthenticated(authToken) {
    setToken(authToken)
  }

  async function handleLogout() {
    try {
      await logout()
      showToast('You have been logged out.')
    } catch (error) {
      showToast(
        `Server logout failed: ${error.message || 'Please try again.'}`,
        'error',
      )
    } finally {
      clearAuthToken()
      setToken('')
    }
  }

  return token ? (
    <Dashboard onLogout={handleLogout} />
  ) : (
    <AuthPage onAuthenticated={handleAuthenticated} />
  )
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  )
}

export default App
