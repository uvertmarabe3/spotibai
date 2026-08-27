import React, { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { usePlayer } from '../../hooks/usePlayer'
import { addFavorite, isFavorite, removeFavorite } from '../../services/favoriteService'
import { formatDuration } from '../../utils/format'
import { toast } from 'react-toastify'

const FALLBACK_COVER = 'https://placehold.co/80x80/181818/b3b3b3?text=%E2%99%AA'

// A single row within a song list/table (used in Home lists, Search results,
// Library, Playlist detail, and Liked Songs).
export default function SongRow({ song, index, songs = [], showAlbum = true, onRemove }) {
  const { user } = useAuth()
  const { playQueue, currentSong, isPlaying, togglePlayPause } = usePlayer()
  const [liked, setLiked] = useState(false)

  const isActive = currentSong?.id === song.id

  useEffect(() => {
    let mounted = true
    if (user) {
      isFavorite(user.id, song.id).then(({ isFavorite: fav }) => {
        if (mounted) setLiked(fav)
      })
    }
    return () => { mounted = false }
  }, [user, song.id])

  const handleRowPlay = () => {
    if (isActive) {
      togglePlayPause()
      return
    }
    const list = songs.length ? songs : [song]
    const idx = list.findIndex((s) => s.id === song.id)
    playQueue(list, idx === -1 ? 0 : idx)
  }

  const handleLikeToggle = async (e) => {
    e.stopPropagation()
    if (!user) {
      toast.info('Log in to save songs to Liked Songs')
      return
    }
    if (liked) {
      setLiked(false)
      const { error } = await removeFavorite(user.id, song.id)
      if (error) { setLiked(true); toast.error('Could not remove from Liked Songs') }
    } else {
      setLiked(true)
      const { error } = await addFavorite(user.id, song.id)
      if (error) { setLiked(false); toast.error('Could not add to Liked Songs') }
      else toast.success('Added to Liked Songs')
    }
  }

  return (
    <tr className={`song-row ${isActive ? 'active-row' : ''}`} onDoubleClick={handleRowPlay}>
      <td className="song-row-index" onClick={handleRowPlay} role="button">
        {isActive && isPlaying ? <i className="bi bi-pause-fill"></i> : (index ?? <i className="bi bi-play-fill"></i>)}
      </td>
      <td onClick={handleRowPlay} role="button">
        <div className="d-flex align-items-center gap-2">
          <img src={song.cover_url || FALLBACK_COVER} alt="" className="song-row-cover" />
          <div className="min-w-0">
            <div className="song-row-title">{song.title}</div>
            <div style={{ fontSize: '0.8rem' }}>{song.artist}</div>
          </div>
        </div>
      </td>
      {showAlbum && <td className="d-none d-md-table-cell">{song.album || '—'}</td>}
      <td className="d-none d-lg-table-cell">{song.genre || '—'}</td>
      <td>
        <div className="d-flex align-items-center justify-content-end gap-3">
          <div className="song-row-actions d-flex align-items-center gap-3">
            <button
              className={`icon-btn ${liked ? 'liked' : ''}`}
              onClick={handleLikeToggle}
              aria-label={liked ? 'Remove from Liked Songs' : 'Add to Liked Songs'}
            >
              <i className={`bi ${liked ? 'bi-heart-fill' : 'bi-heart'}`}></i>
            </button>
            {onRemove && (
              <button className="icon-btn" onClick={() => onRemove(song)} aria-label="Remove from playlist">
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>
          <span style={{ minWidth: 40, textAlign: 'right' }}>{formatDuration(song.duration)}</span>
        </div>
      </td>
    </tr>
  )
}
