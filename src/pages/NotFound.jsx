import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center text-center" style={{ minHeight: '70vh' }}>
      <i className="bi bi-disc fs-1 text-success mb-3"></i>
      <h1 className="display-5 fw-bold">404</h1>
      <p className="text-muted-2 mb-4">This page dropped off the playlist.</p>
      <Link to="/" className="btn-pill btn-pill-accent">Back to Home</Link>
    </div>
  )
}
