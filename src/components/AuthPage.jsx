import { useState } from 'react'
import { login, register } from '../api/auth.js'
import { useToast } from './useToast.js'
import './AuthPage.css'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SIGNUP_PASSWORD_REGEX = /^.{8,}$/
const PHONE_REGEX = /^\+?[1-9]\d{6,14}$/

function AuthPage({ onAuthenticated }) {
  const { showToast } = useToast()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const normalizedEmail = email.trim()
    const normalizedName = name.trim()
    const normalizedPhone = phoneNumber.trim().replace(/[\s().-]/g, '')

    if (mode === 'signup' && !normalizedName) {
      setError('Enter your name.')
      return
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setError('Enter a valid email address.')
      return
    }

    if (mode === 'signup' && !PHONE_REGEX.test(normalizedPhone)) {
      setError('Enter a valid phone number, including its country code.')
      return
    }

    if (!password || (mode === 'signup' && !SIGNUP_PASSWORD_REGEX.test(password))) {
      setError(
        mode === 'signup'
          ? 'Your password must be at least 8 characters.'
          : 'Enter your password.',
      )
      return
    }

    setIsSubmitting(true)

    try {
      const credentials = { email: normalizedEmail, password }
      if (mode === 'signup') {
        await register({ ...credentials, name: normalizedName, phoneNumber: normalizedPhone })
        showToast('Your account was created successfully.')
        setMode('login')
        setPassword('')
        setName('')
        setPhoneNumber('')
        return
      }

      const token = await login(credentials)
      onAuthenticated(token)
    } catch (requestError) {
      const message =
        requestError.message || 'Authentication failed. Please try again.'
      setError(message)
      showToast(mode === 'signup' ? `Registration failed: ${message}` : `Login failed: ${message}`, 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
  }

  return (
    <main className="auth-page">
      <section aria-labelledby="auth-title" className="auth-card">
        <a className="auth-brand" href="#dashboard" aria-label="ExpenseIQ">
          Expense<span>IQ</span>
        </a>
        <p className="auth-eyebrow">YOUR MONEY, IN FOCUS</p>
        <h1 id="auth-title">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="auth-description">
          {mode === 'login'
            ? 'Sign in to pick up where you left off.'
            : 'Sign up to start organizing your finances.'}
        </p>

        <div aria-label="Authentication options" className="auth-tabs" role="tablist">
          <button
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'auth-tab is-active' : 'auth-tab'}
            onClick={() => changeMode('login')}
            role="tab"
            type="button"
          >
            Log in
          </button>
          <button
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'auth-tab is-active' : 'auth-tab'}
            onClick={() => changeMode('signup')}
            role="tab"
            type="button"
          >
            Sign up
          </button>
        </div>

        <form className="auth-form" noValidate onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <label htmlFor="auth-name">Full name</label>
              <input
                autoComplete="name"
                id="auth-name"
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                required
                value={name}
              />
            </>
          )}
          <label htmlFor="auth-email">Email address</label>
          <input
            autoComplete="email"
            id="auth-email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={email}
          />
          {mode === 'signup' && (
            <>
              <label htmlFor="auth-phone">Phone number</label>
              <input
                autoComplete="tel"
                id="auth-phone"
                onChange={(event) => setPhoneNumber(event.target.value)}
                placeholder="+1 555 123 4567"
                required
                type="tel"
                value={phoneNumber}
              />
            </>
          )}
          <label htmlFor="auth-password">Password</label>
          <input
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            id="auth-password"
            minLength={mode === 'signup' ? 8 : undefined}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            required
            type="password"
            value={password}
          />
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}
          <button className="auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting
              ? 'Please wait…'
              : mode === 'login'
                ? 'Log in to ExpenseIQ'
                : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? 'New to ExpenseIQ?' : 'Already have an account?'}{' '}
          <button
            onClick={() => changeMode(mode === 'login' ? 'signup' : 'login')}
            type="button"
          >
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </section>
    </main>
  )
}

export default AuthPage
