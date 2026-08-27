import React, { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getFavorites } from '../services/favoriteService'
import SongRow from '../components/common/SongRow'
import Loader from '../components/common/Loader'
import { usePlayer } from '../hooks/usePlayer'

export default function LikedSongs() {
  const { user } = useAuth()
  const { playQueue } = usePlayer()
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    getFavorites(user.id).then(({ data }) => {
      if (!mounted) return
      setSongs((data || []).map((f) => f.songs).filter(Boolean))
      setLoading(false)
    })
    return () => { mounted = false }
  }, [user.id])

  if (loading) return <Loader fullPage />

  return (
    <div className="fade-in">
      <div className="d-flex align-items-end gap-4 mb-4">
        <div
          className="d-flex align-items-center justify-content-center rounded-3"
          style={{ width: 150, height: 150, background: 'linear-gradient(135deg, #450af5, #c4efd9)', flexShrink: 0 }}
        >
          <i className="bi bi-heart-fill" style={{ fontSize: '4rem', color: '#fff' }}></i>
        </div>
        <div>
          <p className="text-uppercase small fw-bold mb-1">Playlist</p>
          <h1 className="display-6 fw-bold mb-2">Liked Songs</h1>
          <p className="text-muted-2 mb-0">{songs.length} song{songs.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {songs.length > 0 && (
        <button className="btn-pill btn-pill-accent mb-4" onClick={() => playQueue(songs, 0)}>
          <i className="bi bi-play-fill me-1"></i> Play
        </button>
      )}

      {songs.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-heart"></i>
          <p className="mb-0">Songs you like will appear here. Tap the heart on any song to save it.</p>
        </div>
      ) : (
        <table className="song-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th className="d-none d-md-table-cell">Album</th>
              <th className="d-none d-lg-table-cell">Genre</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {songs.map((song, i) => (
              <SongRow key={song.id} song={song} index={i + 1} songs={songs} />
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
