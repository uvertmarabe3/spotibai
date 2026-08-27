import React from 'react'

// Small animated bar-equalizer loader used across loading states
export default function Loader({ fullPage = false }) {
  const loader = (
    <div className="spotibai-loader" role="status" aria-label="Loading">
      <span></span>
      <span></span>
      <span></span>
      <span></span>
    </div>
  )

  if (fullPage) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ height: '100vh' }}>
        {loader}
      </div>
    )
  }

  return <div className="spotibai-loader-wrap">{loader}</div>
}
