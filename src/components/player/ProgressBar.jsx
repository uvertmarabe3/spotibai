import React, { useRef } from 'react'

// Clickable/draggable progress track. `value` and `max` are in seconds.
export default function ProgressBar({ value, max, onSeek }) {
  const trackRef = useRef(null)
  const percent = max > 0 ? (value / max) * 100 : 0

  const handleClick = (e) => {
    if (!trackRef.current || !max) return
    const rect = trackRef.current.getBoundingClientRect()
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1)
    onSeek(ratio * max)
  }

  return (
    <div
      className="progress-track"
      ref={trackRef}
      onClick={handleClick}
      role="slider"
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      tabIndex={0}
    >
      <div className="progress-fill" style={{ width: `${percent}%` }}></div>
      <div className="progress-thumb" style={{ left: `${percent}%` }}></div>
    </div>
  )
}
