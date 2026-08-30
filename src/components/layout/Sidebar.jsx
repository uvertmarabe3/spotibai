import React, { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getUserPlaylists, createPlaylist } from '../../services/playlistService'
import { toast } from 'react-toastify'

// Left-hand navigation: primary links + the user's playlist library,
// mirroring Spotify's classic two-panel sidebar with collapsible support.
export default function Sidebar() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [playlists, setPlaylists] = useState([])
  const [loading, setLoading] = useState(false)
  const [collapsed, setCollapsed] = useState(window.innerWidth < 768)

  const handleToggleCollapse = () => setCollapsed((prev) => !prev)

  useEffect(() => {
    const handleResize = () => setCollapsed(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    if (!user) {
      setPlaylists([])
      return
    }
    setLoading(true)
    getUserPlaylists(user.id).then(({ data }) => {
      setPlaylists(data || [])
      setLoading(false)
    })
  }, [user])

  const handleCreatePlaylist = async () => {
    if (!user) {
      toast.info('Log in to create a playlist')
      return
    }
    const { data, error } = await createPlaylist({
      name: 'My Playlist #' + (playlists.length + 1),
      description: '',
      user_id: user.id
    })
    if (error) {
      toast.error('Could not create playlist')
      return
    }
    setPlaylists((prev) => [data, ...prev])
    toast.success('Playlist created')
    navigate(`/playlist/${data.id}`)
  }

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <nav className="sidebar-section">
        <div className="sidebar-brand" onClick={handleToggleCollapse} title="Collapse sidebar">
          <i className="bi bi-soundwave"></i>
          <span>Spotibai</span>
        </div>
        <NavLink to="/" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <i className="bi bi-house-door-fill"></i> Home
        </NavLink>
        <NavLink to="/search" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <i className="bi bi-search"></i> Search
        </NavLink>
        <NavLink to="/library" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <i className="bi bi-collection-play-fill"></i> Your Library
        </NavLink>
        {isAdmin && (
          <NavLink to="/admin" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-speedometer2"></i> Admin
          </NavLink>
        )}
      </nav>

      <div className="sidebar-section sidebar-library">
        <div className="sidebar-library-header">
          <span>Playlists</span>
          <button onClick={handleCreatePlaylist} aria-label="Create playlist" title="Create playlist">
            <i className="bi bi-plus-lg"></i>
          </button>
        </div>

        <NavLink to="/liked-songs" className={({ isActive }) => `playlist-nav-item mb-2 ${isActive ? 'active' : ''}`}>
          <i className="bi bi-heart-fill me-2 text-success"></i> Liked Songs
        </NavLink>

        <div className="overflow-auto flex-grow-1">
          {!user && <p className="text-muted-2 small px-2">Log in to see your playlists.</p>}
          {user && loading && <p className="text-muted-2 small px-2">Loading...</p>}
          {user && !loading && playlists.length === 0 && (
            <p className="text-muted-2 small px-2">Create your first playlist.</p>
          )}
          {playlists.map((p) => (
            <NavLink
              key={p.id}
              to={`/playlist/${p.id}`}
              className={({ isActive }) => `playlist-nav-item ${isActive ? 'active' : ''}`}
            >
              {p.name}
            </NavLink>
          ))}
        </div>
      </div>
    </aside>
  )
}
