import React, { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getUserPlaylists, createPlaylist } from '../services/playlistService'
import { getRecentlyPlayed } from '../services/songService'
import PlaylistCard from '../components/common/PlaylistCard'
import SongRow from '../components/common/SongRow'
import Loader from '../components/common/Loader'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

// "Your Library": the user's own playlists plus their recent listening
// history, so it doubles as a personal home base for logged-in users.
export default function Library() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [playlists, setPlaylists] = useState([])
  const [recentlyPlayed, setRecentlyPlayed] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      const [pl, rp] = await Promise.all([
        getUserPlaylists(user.id),
        getRecentlyPlayed(user.id, 10)
      ])
      if (!mounted) return
      setPlaylists(pl.data || [])
      setRecentlyPlayed((rp.data || []).map((r) => r.songs).filter(Boolean))
      setLoading(false)
    }
    load()
    return () => { mounted = false }
  }, [user.id])

  const handleCreatePlaylist = async () => {
    const { data, error } = await createPlaylist({
      name: 'My Playlist #' + (playlists.length + 1),
      description: '',
      user_id: user.id
    })
    if (error) {
      toast.error('Could not create playlist')
      return
    }
    toast.success('Playlist created')
    navigate(`/playlist/${data.id}`)
  }

  if (loading) return <Loader fullPage />

  return (
    <div className="fade-in">
      <div className="section-heading">
        <h1 className="h3 fw-bold mb-0">Your Library</h1>
        <button className="btn-pill btn-pill-accent" onClick={handleCreatePlaylist}>
          <i className="bi bi-plus-lg me-1"></i> New Playlist
        </button>
      </div>

      <section>
        <div className="section-heading"><h2>Playlists</h2></div>
        {playlists.length === 0 ? (
          <div className="empty-state">
            <i className="bi bi-collection-play"></i>
            <p className="mb-0">You haven't made any playlists yet.</p>
          </div>
        ) : (
          <div className="card-grid">
            {playlists.map((p) => <PlaylistCard key={p.id} playlist={p} />)}
          </div>
        )}
      </section>

      <section>
        <div className="section-heading"><h2>Recently Played</h2></div>
        {recentlyPlayed.length === 0 ? (
          <div className="empty-state">
            <i className="bi bi-clock-history"></i>
            <p className="mb-0">Songs you play will show up here.</p>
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
              {recentlyPlayed.map((song, i) => (
                <SongRow key={`${song.id}-${i}`} song={song} index={i + 1} songs={recentlyPlayed} />
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
