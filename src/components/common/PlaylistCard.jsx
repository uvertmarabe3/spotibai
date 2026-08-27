import React from 'react'
import { useNavigate } from 'react-router-dom'

const FALLBACK_COVER = 'https://placehold.co/300x300/181818/b3b3b3?text=Playlist'

// Card used to represent a playlist on Home / Library
export default function PlaylistCard({ playlist }) {
  const navigate = useNavigate()

  return (
    <div
      className="music-card playlist-shape fade-in"
      onClick={() => navigate(`/playlist/${playlist.id}`)}
      role="button"
    >
      <div className="music-card-cover-wrap">
        <img
          src={playlist.cover_url || FALLBACK_COVER}
          alt={`${playlist.name} cover art`}
          className="music-card-cover"
          loading="lazy"
        />
        <button
          className="music-card-play-btn"
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/playlist/${playlist.id}`)
          }}
          aria-label={`Open ${playlist.name}`}
        >
          <i className="bi bi-play-fill"></i>
        </button>
      </div>
      <p className="music-card-title">{playlist.name}</p>
      <p className="music-card-subtitle">{playlist.description || 'Playlist'}</p>
    </div>
  )
}
