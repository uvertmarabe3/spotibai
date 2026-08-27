import React, { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { getAllSongs, createSong, updateSong, deleteSong } from '../../services/songService'
import { uploadAudioFile, uploadCoverImage } from '../../services/storageService'
import { formatDuration } from '../../utils/format'
import Loader from '../../components/common/Loader'
import Modal from '../../components/common/Modal'
import { toast } from 'react-toastify'

const emptyForm = { title: '', artist: '', album: '', genre: '', audioFile: null, coverFile: null }

// Admin screen to upload new songs (audio + cover to Supabase Storage,
// metadata to Postgres) and to edit or delete existing catalog entries.
export default function ManageSongs() {
  const { user } = useAuth()
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingSong, setEditingSong] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [progressLabel, setProgressLabel] = useState('')

  const load = async () => {
    setLoading(true)
    const { data } = await getAllSongs()
    setSongs(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const openCreateModal = () => {
    setEditingSong(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEditModal = (song) => {
    setEditingSong(song)
    setForm({ title: song.title, artist: song.artist, album: song.album || '', genre: song.genre || '', audioFile: null, coverFile: null })
    setShowModal(true)
  }

  const getAudioDuration = (file) =>
    new Promise((resolve) => {
      const audio = document.createElement('audio')
      audio.preload = 'metadata'
      audio.onloadedmetadata = () => resolve(Math.round(audio.duration))
      audio.onerror = () => resolve(0)
      audio.src = URL.createObjectURL(file)
    })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      let audio_url = editingSong?.audio_url
      let cover_url = editingSong?.cover_url
      let duration = editingSong?.duration || 0

      if (form.audioFile) {
        setProgressLabel('Uploading audio file…')
        const { url, error } = await uploadAudioFile(form.audioFile)
        if (error) throw error
        audio_url = url
        duration = await getAudioDuration(form.audioFile)
      }

      if (form.coverFile) {
        setProgressLabel('Uploading cover image…')
        const { url, error } = await uploadCoverImage(form.coverFile)
        if (error) throw error
        cover_url = url
      }

      setProgressLabel('Saving song details…')
      const payload = {
        title: form.title,
        artist: form.artist,
        album: form.album,
        genre: form.genre,
        duration,
        audio_url,
        cover_url
      }

      if (editingSong) {
        const { error } = await updateSong(editingSong.id, payload)
        if (error) throw error
        toast.success('Song updated')
      } else {
        if (!audio_url) throw new Error('An audio file is required')
        const { error } = await createSong({ ...payload, uploaded_by: user.id })
        if (error) throw error
        toast.success('Song uploaded')
      }

      setShowModal(false)
      load()
    } catch (err) {
      toast.error(err.message || 'Something went wrong')
    } finally {
      setSaving(false)
      setProgressLabel('')
    }
  }

  const handleDelete = async (song) => {
    if (!window.confirm(`Delete "${song.title}"? This can't be undone.`)) return
    const { error } = await deleteSong(song.id)
    if (error) {
      toast.error('Could not delete song')
      return
    }
    setSongs((prev) => prev.filter((s) => s.id !== song.id))
    toast.success('Song deleted')
  }

  if (loading) return <Loader fullPage />

  return (
    <div className="fade-in">
      <div className="section-heading">
        <h1 className="h3 fw-bold mb-0">Manage Songs</h1>
        <button className="btn-pill btn-pill-accent" onClick={openCreateModal}>
          <i className="bi bi-cloud-upload-fill me-1"></i> Upload Song
        </button>
      </div>

      {songs.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-music-note-beamed"></i>
          <p className="mb-0">No songs uploaded yet.</p>
        </div>
      ) : (
        <table className="song-table">
          <thead>
            <tr>
              <th>Title</th>
              <th className="d-none d-md-table-cell">Artist</th>
              <th className="d-none d-lg-table-cell">Album</th>
              <th className="d-none d-lg-table-cell">Duration</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {songs.map((song) => (
              <tr key={song.id} className="song-row">
                <td className="song-row-title">{song.title}</td>
                <td className="d-none d-md-table-cell">{song.artist}</td>
                <td className="d-none d-lg-table-cell">{song.album || '—'}</td>
                <td className="d-none d-lg-table-cell">{formatDuration(song.duration)}</td>
                <td className="text-end">
                  <button className="icon-btn me-3" onClick={() => openEditModal(song)} aria-label="Edit song">
                    <i className="bi bi-pencil-fill"></i>
                  </button>
                  <button className="icon-btn text-danger" onClick={() => handleDelete(song)} aria-label="Delete song">
                    <i className="bi bi-trash-fill"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal show={showModal} onClose={() => setShowModal(false)} title={editingSong ? 'Edit song' : 'Upload a new song'}>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="fw-bold small mb-1 d-block">Title</label>
            <input className="form-control bg-dark text-white border-secondary" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="mb-3">
            <label className="fw-bold small mb-1 d-block">Artist</label>
            <input className="form-control bg-dark text-white border-secondary" value={form.artist} onChange={(e) => setForm({ ...form, artist: e.target.value })} required />
          </div>
          <div className="row g-2 mb-3">
            <div className="col-6">
              <label className="fw-bold small mb-1 d-block">Album</label>
              <input className="form-control bg-dark text-white border-secondary" value={form.album} onChange={(e) => setForm({ ...form, album: e.target.value })} />
            </div>
            <div className="col-6">
              <label className="fw-bold small mb-1 d-block">Genre</label>
              <input className="form-control bg-dark text-white border-secondary" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
            </div>
          </div>
          <div className="mb-3">
            <label className="fw-bold small mb-1 d-block">
              Audio file {editingSong && <span className="text-muted-2 fw-normal">(leave blank to keep current)</span>}
            </label>
            <input type="file" accept="audio/*" className="form-control bg-dark text-white border-secondary" onChange={(e) => setForm({ ...form, audioFile: e.target.files[0] })} required={!editingSong} />
          </div>
          <div className="mb-3">
            <label className="fw-bold small mb-1 d-block">
              Cover image {editingSong && <span className="text-muted-2 fw-normal">(leave blank to keep current)</span>}
            </label>
            <input type="file" accept="image/*" className="form-control bg-dark text-white border-secondary" onChange={(e) => setForm({ ...form, coverFile: e.target.files[0] })} />
          </div>
          <button type="submit" className="btn-pill btn-pill-accent w-100" disabled={saving}>
            {saving ? (progressLabel || 'Saving…') : editingSong ? 'Save Changes' : 'Upload Song'}
          </button>
        </form>
      </Modal>
    </div>
  )
}
