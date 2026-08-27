import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { toast } from 'react-toastify'

export default function ForgotPassword() {
  const { sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    const { error } = await sendPasswordReset(email)
    setSubmitting(false)

    if (error) {
      toast.error(error.message || 'Could not send reset email')
      return
    }
    setSent(true)
    toast.success('Check your inbox for a reset link')
  }

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="sidebar-brand justify-content-center mb-3">
          <i className="bi bi-soundwave"></i>
          <span>Spotibai</span>
        </div>
        <h1 className="h4 fw-bold text-center mb-2">Reset your password</h1>
        <p className="text-muted-2 text-center small mb-4">
          Enter the email associated with your account and we'll send a link to reset your password.
        </p>

        {sent ? (
          <div className="alert alert-success bg-dark border-success text-white">
            <i className="bi bi-envelope-check me-2"></i>
            A password reset link has been sent to <strong>{email}</strong>.
          </div>
        ) : (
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
            <button type="submit" className="btn-pill btn-pill-accent w-100" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="auth-divider">or</div>
        <p className="text-center text-muted-2 mb-0">
          <Link to="/login" className="fw-bold text-white">Back to log in</Link>
        </p>
      </div>
    </div>
  )
}
