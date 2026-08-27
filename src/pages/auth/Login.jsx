import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { toast } from 'react-toastify'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = location.state?.from?.pathname || '/'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    const { error } = await signIn(email, password)
    setSubmitting(false)

    if (error) {
      toast.error(error.message || 'Could not log in')
      return
    }
    toast.success('Welcome back!')
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="sidebar-brand justify-content-center mb-3">
          <i className="bi bi-soundwave"></i>
          <span>Spotibai</span>
        </div>
        <h1 className="h4 fw-bold text-center mb-4">Log in to Spotibai</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <div className="text-end mb-3">
            <Link to="/forgot-password" className="small text-muted-2">Forgot your password?</Link>
          </div>
          <button type="submit" className="btn-pill btn-pill-accent w-100" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log In'}
          </button>
        </form>

        <div className="auth-divider">or</div>
        <p className="text-center text-muted-2 mb-0">
          Don't have an account? <Link to="/register" className="fw-bold text-white">Sign up for Spotibai</Link>
        </p>
      </div>
    </div>
  )
}
