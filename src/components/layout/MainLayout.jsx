import React from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import MusicPlayer from '../player/MusicPlayer'

// Overall app shell: sidebar + topbar + routed page content + fixed player.
// Renders <Outlet /> so every route inside this layout shares the shell.
export default function MainLayout() {
  return (
    <div className="app-shell">
      <Sidebar />

      <div className="app-main-col">
        <Topbar />
        <main className="app-content">
          <Outlet />
        </main>
      </div>

      <nav className="mobile-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
          <i className="bi bi-house-door-fill"></i> Home
        </NavLink>
        <NavLink to="/search" className={({ isActive }) => (isActive ? 'active' : '')}>
          <i className="bi bi-search"></i> Search
        </NavLink>
        <NavLink to="/library" className={({ isActive }) => (isActive ? 'active' : '')}>
          <i className="bi bi-collection-play-fill"></i> Library
        </NavLink>
      </nav>

      <MusicPlayer />
    </div>
  )
}
