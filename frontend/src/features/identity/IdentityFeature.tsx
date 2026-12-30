import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login, logout, fetchSession, SessionUser } from './api'
import { ApiError } from '../../utils/fetchWithCookies'

type CheckSessionResult = {
  authenticated: boolean
  user: SessionUser | null
}

export const IdentityFeature = () => {
  const navigate = useNavigate()
  const [checkingSession, setCheckingSession] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<SessionUser | null>(null)

  // Check the current session on mount (also handles session expiry on re-entry).
  useEffect(() => {
    let cancelled = false
    fetchSession()
      .then((data: CheckSessionResult) => {
        if (cancelled) return
        if (data && data.authenticated) {
          setAuthenticated(true)
          setUser(data.user || null)
          navigate('/business', { replace: true })
        }
      })
      .catch(() => {
        // 401/404/5xx all mean "no usable session" — show the sign-in form.
        if (!cancelled) {
          setAuthenticated(false)
          setUser(null)
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingSession(false)
      })
    return () => {
      cancelled = true
    }
  }, [navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password) {
      setError('Username and password are required')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await login({ username: username.trim(), password })
      // Re-check the session so the UI reflects what the backend actually established.
      const session = await fetchSession().catch(() => null)
      // fetchSession already returns parsed data via apiRequest
      const data = session
      if (data && data.authenticated) {
        setAuthenticated(true)
        setUser(data.user || null)
        setPassword('')
        navigate('/business', { replace: true })
      } else {
        setError('Sign-in did not establish a session. Please try again.')
      }
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to connect to the server. Please try again later.'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (checkingSession) {
    return (
      <div className="page">
        <div className="loading" role="status">Checking your session…</div>
      </div>
    )
  }

  if (authenticated) {
    return (
      <div className="center-screen">
        <h2 className="section-title">You are signed in</h2>
        <p className="muted">Redirecting to your workspace…</p>
      </div>
    )
  }

  return (
    <div className="center-screen">
      <h2 className="section-title">Sign In</h2>
      <p className="caption mb-4">
        This application uses cookie-based session authentication (HttpOnly, Secure, SameSite=Lax).
      </p>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="label" htmlFor="login-username">
            Username <span className="required">*</span>
          </label>
          <input
            id="login-username"
            className="input"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            autoComplete="username"
            disabled={submitting}
            required
          />
        </div>
        <div className="form-group">
          <label className="label" htmlFor="login-password">
            Password <span className="required">*</span>
          </label>
          <input
            id="login-password"
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            autoComplete="current-password"
            disabled={submitting}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign In'}
        </button>
      </form>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
    </div>
  )
}