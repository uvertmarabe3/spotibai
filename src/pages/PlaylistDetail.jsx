import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { usePlayer } from '../hooks/usePlayer'
import {
  getPlaylistById, getPlaylistSongs, updatePlaylist, deletePlaylist,
  addSongToPlaylist, removeSongFromPlaylist
} from '../services/playlistService'
import { searchSongs, getAllSongs } from '../services/songService'
import { uploadCoverImage } from '../services/storageService'
import SongRow from '../components/common/SongRow'
import Loader from '../components/common/Loader'
import Modal from '../components/common/Modal'
import { toast } from 'react-toastify'
import { useDebounce } from '../hooks/useDebounce'

const FALLBACK_COVER = 'https://placehold.co/300x300/181818/b3b3b3?text=Playlist'

export default function PlaylistDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { playQueue } = usePlayer()
  const navigate = useNavigate()

  const [playlist, setPlaylist] = useState(null)
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showEdit, setShowEdit] = useState(false)
  const [showAddSongs, setShowAddSongs] = useState(false)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editCoverFile, setEditCoverFile] = useState(null)
  const [saving, setSaving] = useState(false)

  const [addQuery, setAddQuery] = useState('')
  const debouncedAddQuery = useDebounce(addQuery, 300)
  const [addResults, setAddResults] = useState([])

  const isOwner = user && playlist && user.id === playlist.user_id

  const load = async () => {
    setLoading(true)
    const [{ data: pl, error }, { data: ps }] = await Promise.all([
      getPlaylistById(id),
      getPlaylistSongs(id)
    ])
    if (error || !pl) {
      toast.error('Playlist not found')
      navigate('/library')
      return
    }
    setPlaylist(pl)
    setSongs((ps || []).map((row) => row.songs).filter(Boolean))
    setEditName(pl.name)
    setEditDescription(pl.description || '')
    setLoading(false)
  }

  useEffect(() => { load() /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [id])

  useEffect(() => {
    if (!showAddSongs) return
    if (!debouncedAddQuery.trim()) {
      getAllSongs().then(({ data }) => setAddResults((data || []).slice(0, 20)))
      return
    }
    searchSongs(debouncedAddQuery).then(({ data }) => setAddResults(data || []))
  }, [debouncedAddQuery, showAddSongs])

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    setSaving(true)
    let cover_url = playlist.cover_url
    if (editCoverFile) {
      const { url, error } = await uploadCoverImage(editCoverFile)
      if (error) {
        toast.error('Could not upload cover image')
      } else {
        cover_url = url
      }
    }
    const { data, error } = await updatePlaylist(id, { name: editName, description: editDescription, cover_url })
    setSaving(false)
    if (error) {
      toast.error('Could not update playlist')
      return
    }
    setPlaylist(data)
    setShowEdit(false)
    toast.success('Playlist updated')
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this playlist? This can\'t be undone.')) return
    const { error } = await deletePlaylist(id)
    if (error) {
      toast.error('Could not delete playlist')
      return
    }
    toast.success('Playlist deleted')
    navigate('/library')
  }

  const handleAddSong = async (song) => {
    const { error } = await addSongToPlaylist(id, song.id)
    if (error) {
      toast.error(error.code === '23505' ? 'Song already in playlist' : 'Could not add song')
      return
    }
    setSongs((prev) => [...prev, song])
    toast.success(`Added "${song.title}"`)
  }

  const handleRemoveSong = async (song) => {
    const { error } = await removeSongFromPlaylist(id, song.id)
    if (error) {
      toast.error('Could not remove song')
      return
    }
    setSongs((prev) => prev.filter((s) => s.id !== song.id))
    toast.success(`Removed "${song.title}"`)
  }

  if (loading) return <Loader fullPage />
  if (!playlist) return null

  return (
    <div className="fade-in">
      <div className="d-flex align-items-end gap-4 mb-4 flex-wrap">
        <img
          src={playlist.cover_url || FALLBACK_COVER}
          alt=""
          className="rounded-3"
          style={{ width: 150, height: 150, objectFit: 'cover', flexShrink: 0 }}
        />
        <div>
          <p className="text-uppercase small fw-bold mb-1">Playlist</p>
          <h1 className="display-6 fw-bold mb-2">{playlist.name}</h1>
          {playlist.description && <p className="text-muted-2 mb-1">{playlist.description}</p>}
          <p className="text-muted-2 mb-0">{songs.length} song{songs.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
        {songs.length > 0 && (
          <button className="btn-pill btn-pill-accent" onClick={() => playQueue(songs, 0)}>
            <i className="bi bi-play-fill me-1"></i> Play
          </button>
        )}
        {isOwner && (
          <>
            <button className="btn-pill btn-pill-outline" onClick={() => setShowAddSongs(true)}>
              <i className="bi bi-plus-lg me-1"></i> Add Songs
            </button>
            <button className="btn-pill btn-pill-outline" onClick={() => setShowEdit(true)}>
              <i className="bi bi-pencil me-1"></i> Edit
            </button>
            <button className="btn-pill btn-pill-outline text-danger" onClick={handleDelete}>
              <i className="bi bi-trash me-1"></i> Delete
            </button>
          </>
        )}
      </div>

      {songs.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-music-note-list"></i>
          <p className="mb-0">This playlist is empty. Add some songs to get started.</p>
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
              <SongRow
                key={song.id}
                song={song}
                index={i + 1}
                songs={songs}
                onRemove={isOwner ? handleRemoveSong : undefined}
              />
            ))}
          </tbody>
        </table>
      )}

      {/* Edit playlist modal */}
      <Modal show={showEdit} onClose={() => setShowEdit(false)} title="Edit details">
        <form onSubmit={handleSaveEdit}>
          <div className="mb-3">
            <label className="fw-bold small mb-1 d-block">Name</label>
            <input className="form-control bg-dark text-white border-secondary" value={editName} onChange={(e) => setEditName(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="fw-bold small mb-1 d-block">Description</label>
            <textarea className="form-control bg-dark text-white border-secondary" rows={3} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="fw-bold small mb-1 d-block">Cover image</label>
            <input type="file" accept="image/*" className="form-control bg-dark text-white border-secondary" onChange={(e) => setEditCoverFile(e.target.files[0])} />
          </div>
          <button type="submit" className="btn-pill btn-pill-accent w-100" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </form>
      </Modal>

      {/* Add songs modal */}
      <Modal show={showAddSongs} onClose={() => setShowAddSongs(false)} title="Add songs to this playlist">
        <input
          className="form-control bg-dark text-white border-secondary mb-3"
          placeholder="Search songs to add…"
          value={addQuery}
          onChange={(e) => setAddQuery(e.target.value)}
          autoFocus
        />
        <div style={{ maxHeight: 320, overflowY: 'auto' }}>
          {addResults.length === 0 && <p className="text-muted-2 small">No songs found.</p>}
          {addResults.map((song) => {
            const alreadyIn = songs.some((s) => s.id === song.id)
            return (
              <div key={song.id} className="d-flex align-items-center justify-content-between py-2 border-bottom border-secondary">
                <div className="min-w-0">
                  <div className="fw-bold text-truncate">{song.title}</div>
                  <div className="text-muted-2 small text-truncate">{song.artist}</div>
                </div>
                <button
                  className="btn btn-sm btn-outline-light rounded-circle"
                  style={{ width: 32, height: 32 }}
                  disabled={alreadyIn}
                  onClick={() => handleAddSong(song)}
                  aria-label={`Add ${song.title}`}
                >
                  <i className={`bi ${alreadyIn ? 'bi-check-lg' : 'bi-plus-lg'}`}></i>
                </button>
              </div>
            )
          })}
        </div>
      </Modal>
    </div>
  )
}
