import React from 'react'

// Lightweight modal built without requiring Bootstrap's JS bundle,
// so it works reliably inside a React SPA.
export default function Modal({ show, onClose, title, children, footer }) {
  if (!show) return null

  return (
    <div
      className="modal d-block fade-in"
      tabIndex="-1"
      style={{ background: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content" style={{ background: '#282828', color: '#fff', border: 'none' }}>
          <div className="modal-header border-0">
            <h5 className="modal-title fw-bold">{title}</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} aria-label="Close"></button>
          </div>
          <div className="modal-body">{children}</div>
          {footer && <div className="modal-footer border-0">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
