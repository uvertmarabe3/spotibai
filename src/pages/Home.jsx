import React, { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getFeaturedSongs, getTrendingSongs, getRecentlyAddedSongs } from '../services/songService'
import { getRecommendedPlaylists } from '../services/playlistService'
import SongCard from '../components/common/SongCard'
import PlaylistCard from '../components/common/PlaylistCard'
import Loader from '../components/common/Loader'

// Landing page for logged-in and anonymous visitors alike: a scannable
// mix of featured songs, trending tracks, fresh uploads, and playlists.
export default function Home() {
  const { profile } = useAuth()
  const [featured, setFeatured] = useState([])
  const [trending, setTrending] = useState([])
  const [recent, setRecent] = useState([])
  const [playlists, setPlaylists] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      const [f, t, r, p] = await Promise.all([
        getFeaturedSongs(8),
        getTrendingSongs(8),
        getRecentlyAddedSongs(8),
        getRecommendedPlaylists(8)
      ])
      if (!mounted) return
      setFeatured(f.data || [])
      setTrending(t.data || [])
      setRecent(r.data || [])
      setPlaylists(p.data || [])
      setLoading(false)
    }
    load()
    return () => { mounted = false }
  }, [])

  const greeting = getGreeting()

  if (loading) return <Loader fullPage />

  const isEmpty = !featured.length && !trending.length && !recent.length && !playlists.length

  return (
    <div className="fade-in">
      <h1 className="h3 fw-bold mb-4">{greeting}{profile?.username ? `, ${profile.username}` : ''}</h1>

      {isEmpty && (
        <div className="empty-state">
          <i className="bi bi-vinyl"></i>
          <p className="mb-0">No songs yet. Once an admin uploads music, it'll show up here.</p>
        </div>
      )}

      {featured.length > 0 && (
        <section>
          <div className="section-heading"><h2>Featured Songs</h2></div>
          <div className="card-grid">
            {featured.map((song) => <SongCard key={song.id} song={song} songs={featured} />)}
          </div>
        </section>
      )}

      {trending.length > 0 && (
        <section>
          <div className="section-heading"><h2>Trending Now</h2></div>
          <div className="card-grid">
            {trending.map((song) => <SongCard key={song.id} song={song} songs={trending} />)}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section>
          <div className="section-heading"><h2>Recently Added</h2></div>
          <div className="card-grid">
            {recent.map((song) => <SongCard key={song.id} song={song} songs={recent} />)}
          </div>
        </section>
      )}

      {playlists.length > 0 && (
        <section>
          <div className="section-heading"><h2>Recommended Playlists</h2></div>
          <div className="card-grid">
            {playlists.map((pl) => <PlaylistCard key={pl.id} playlist={pl} />)}
          </div>
        </section>
      )}
    </div>
  )
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}
