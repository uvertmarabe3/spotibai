import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../supabaseClient'
import Loader from '../../components/common/Loader'

// Admin landing page: quick catalog stats plus links into the deeper
// management screens (songs, users).
export default function AdminDashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    async function loadStats() {
      const [songs, users, playlists] = await Promise.all([
        supabase.from('songs').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('playlists').select('id', { count: 'exact', head: true })
      ])
      setStats({
        songs: songs.count ?? 0,
        users: users.count ?? 0,
        playlists: playlists.count ?? 0
      })
    }
    loadStats()
  }, [])

  if (!stats) return <Loader fullPage />

  return (
    <div className="fade-in">
      <h1 className="h3 fw-bold mb-4"><i className="bi bi-speedometer2 me-2"></i>Admin Dashboard</h1>

      <div className="row g-3 mb-4">
        <StatCard label="Total Songs" value={stats.songs} icon="bi-music-note-beamed" />
        <StatCard label="Total Users" value={stats.users} icon="bi-people-fill" />
        <StatCard label="Total Playlists" value={stats.playlists} icon="bi-collection-play-fill" />
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <Link to="/admin/songs" className="text-decoration-none">
            <div className="music-card d-flex align-items-center gap-3 p-4">
              <i className="bi bi-cloud-upload-fill fs-2 text-success"></i>
              <div>
                <h2 className="h6 fw-bold mb-1">Manage Songs</h2>
                <p className="text-muted-2 small mb-0">Upload, edit, and delete tracks and cover art.</p>
              </div>
            </div>
          </Link>
        </div>
        <div className="col-md-6">
          <Link to="/admin/users" className="text-decoration-none">
            <div className="music-card d-flex align-items-center gap-3 p-4">
              <i className="bi bi-people-fill fs-2 text-success"></i>
              <div>
                <h2 className="h6 fw-bold mb-1">Manage Users</h2>
                <p className="text-muted-2 small mb-0">View users and grant or revoke admin access.</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon }) {
  return (
    <div className="col-sm-4">
      <div className="music-card p-4">
        <i className={`bi ${icon} fs-3 text-success mb-2 d-block`}></i>
        <div className="fs-2 fw-bold">{value}</div>
        <div className="text-muted-2 small">{label}</div>
      </div>
    </div>
  )
}
