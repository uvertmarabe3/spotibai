import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Loader from '../components/common/Loader'

// Redirects unauthenticated users to /login, preserving where they came
// from so they can be sent back after signing in.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loader fullPage />
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />

  return children
}
