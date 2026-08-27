import React from 'react'

// Simple volume slider with an icon that reflects mute/low/high state
export default function VolumeControl({ volume, onChange }) {
  const icon = volume === 0 ? 'bi-volume-mute-fill' : volume < 0.5 ? 'bi-volume-down-fill' : 'bi-volume-up-fill'

  return (
    <div className="player-volume">
      <button
        className="icon-btn"
        onClick={() => onChange(volume === 0 ? 0.8 : 0)}
        aria-label={volume === 0 ? 'Unmute' : 'Mute'}
      >
        <i className={`bi ${icon}`}></i>
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={volume}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="form-range"
        aria-label="Volume"
      />
    </div>
  )
}
