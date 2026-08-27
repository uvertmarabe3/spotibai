import React, { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { searchSongs } from '../services/songService'
import { useDebounce } from '../hooks/useDebounce'
import SongRow from '../components/common/SongRow'
import Loader from '../components/common/Loader'

// Instant search across songs, artists, and albums. Reads/writes the `q`
// query param so search results are shareable and back/forward friendly.
export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const [query, setQuery] = useState(initialQuery)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const debouncedQuery = useDebounce(query, 300)

  useEffect(() => {
    setSearchParams(debouncedQuery ? { q: debouncedQuery } : {}, { replace: true })
    if (!debouncedQuery.trim()) {
      setResults([])
      return
    }
    setLoading(true)
    searchSongs(debouncedQuery).then(({ data }) => {
      setResults(data || [])
      setLoading(false)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery])

  const groupedByArtist = useMemo(() => {
    const artists = new Set(results.map((s) => s.artist))
    return Array.from(artists)
  }, [results])

  return (
    <div className="fade-in">
      <div className="mb-4 d-md-none">
        <div className="topbar-search" style={{ maxWidth: 'none' }}>
          <i className="bi bi-search"></i>
          <input
            type="search"
            placeholder="What do you want to play?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
      </div>

      {!debouncedQuery.trim() && (
        <div className="empty-state">
          <i className="bi bi-search"></i>
          <p className="mb-0">Search for songs, artists, or albums.</p>
        </div>
      )}

      {loading && <Loader />}

      {!loading && debouncedQuery.trim() && results.length === 0 && (
        <div className="empty-state">
          <i className="bi bi-emoji-frown"></i>
          <p className="mb-0">No results for "{debouncedQuery}"</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <>
          <h1 className="h5 fw-bold mb-3">
            Results for "{debouncedQuery}"
            {groupedByArtist.length > 0 && (
              <span className="text-muted-2 fw-normal small ms-2">
                across {groupedByArtist.length} artist{groupedByArtist.length > 1 ? 's' : ''}
              </span>
            )}
          </h1>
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
              {results.map((song, i) => (
                <SongRow key={song.id} song={song} index={i + 1} songs={results} />
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  )
}
