import React from 'react'
import { usePlayer } from '../../hooks/usePlayer'

const FALLBACK_COVER = 'https://placehold.co/300x300/181818/b3b3b3?text=%E2%99%AA'

// Card used on Home / Search to represent a single song with a hover play button
export default function SongCard({ song, songs = [] }) {
  const { playQueue, currentSong } = usePlayer()
  const isActive = currentSong?.id === song.id

  const handlePlay = (e) => {
    e.stopPropagation()
    const list = songs.length ? songs : [song]
    const index = list.findIndex((s) => s.id === song.id)
    playQueue(list, index === -1 ? 0 : index)
  }

  return (
    <div
      className={`music-card fade-in ${isActive ? 'playing' : ''}`}
      onClick={handlePlay}
      role="button"
    >
      <div className="music-card-cover-wrap">
        <img
          src={song.cover_url || FALLBACK_COVER}
          alt={`${song.title} cover art`}
          className="music-card-cover"
          loading="lazy"
        />
        <button className="music-card-play-btn" onClick={handlePlay} aria-label={`Play ${song.title}`}>
          <i className={`bi ${isActive ? 'bi-soundwave' : 'bi-play-fill'}`}></i>
        </button>
      </div>
      <p className="music-card-title">{song.title}</p>
      <p className="music-card-subtitle">{song.artist}</p>
    </div>
  )
}
