import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getInitials } from '../../utils/format'

// Top bar: back/forward affordance, quick search box, and the user menu.
export default function Topbar() {
  const { user, profile, signOut, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    navigate(`/search?q=${encodeURIComponent(query)}`)
  }

  const handleLogout = async () => {
    await signOut()
    setMenuOpen(false)
    navigate('/login')
  }

  return (
    <header className="topbar">
      <div className="d-flex align-items-center gap-2">
        <button className="btn btn-dark rounded-circle" style={{ width: 32, height: 32 }} onClick={() => navigate(-1)} aria-label="Go back">
          <i className="bi bi-chevron-left"></i>
        </button>
        <button className="btn btn-dark rounded-circle d-none d-md-inline-flex" style={{ width: 32, height: 32 }} onClick={() => navigate(1)} aria-label="Go forward">
          <i className="bi bi-chevron-right"></i>
        </button>
        {/* Mobile menu toggle button */}
        {window.innerWidth < 768 && (
          <button
            className="btn btn-dark rounded-circle p-2"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Open menu"
          >
            <i className="bi bi-list"></i>
          </button>
        )}
      </div>

      <form className="topbar-search" onSubmit={handleSearchSubmit} role="search">
        <i className="bi bi-search"></i>
        <input
          type="search"
          placeholder="What do you want to play?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search Spotibai"
        />
      </form>

      <div className="position-relative">
        {user ? (
          <button
            className="btn btn-dark rounded-pill d-flex align-items-center gap-2 px-2 py-1"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="avatar-circle">
              {profile?.avatar_url
                ? <img src={profile.avatar_url} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                : getInitials(profile?.username || user.email)}
            </span>
            <span className="d-none d-sm-inline">{profile?.username || 'Account'}</span>
            <i className="bi bi-caret-down-fill small"></i>
          </button>
        ) : (
          <div className="d-flex gap-2">
            <button className="btn-pill btn-pill-outline" onClick={() => navigate('/register')}>Sign up</button>
            <button className="btn-pill btn-pill-accent" onClick={() => navigate('/login')}>Log in</button>
          </div>
        )}

        {menuOpen && user && (
          <div
            className="position-absolute end-0 mt-2 py-2 rounded-3 shadow"
            style={{ background: '#282828', minWidth: 200, zIndex: 30, maxHeight: 'calc(100vh - 100px)', overflowY: 'auto' }}
          >
            <div className="px-3 py-1 text-muted-2 small text-truncate">{user.email}</div>
            {isAdmin && (
              <button className="dropdown-item-custom" onClick={() => { setMenuOpen(false); navigate('/admin') }}>
                <i className="bi bi-speedometer2 me-2"></i> Admin Dashboard
              </button>
            )}
            <button className="dropdown-item-custom" onClick={() => { setMenuOpen(false); navigate('/library') }}>
              <i className="bi bi-collection-play me-2"></i> Your Library
            </button>
            <button className="dropdown-item-custom" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-2"></i> Log out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
