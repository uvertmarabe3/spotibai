import { supabase } from '../supabaseClient'

// Handles uploads to Supabase Storage buckets: songs, covers, avatars.
// Buckets are created and made public by supabase/schema.sql.

function buildPath(file) {
  const ext = file.name.split('.').pop()
  const random = Math.random().toString(36).slice(2)
  return `${Date.now()}-${random}.${ext}`
}

export async function uploadAudioFile(file) {
  const path = buildPath(file)
  const { error } = await supabase.storage.from('songs').upload(path, file)
  if (error) return { url: null, error }
  const { data } = supabase.storage.from('songs').getPublicUrl(path)
  return { url: data.publicUrl, error: null }
}

export async function uploadCoverImage(file) {
  const path = buildPath(file)
  const { error } = await supabase.storage.from('covers').upload(path, file)
  if (error) return { url: null, error }
  const { data } = supabase.storage.from('covers').getPublicUrl(path)
  return { url: data.publicUrl, error: null }
}

export async function uploadAvatar(file) {
  const path = buildPath(file)
  const { error } = await supabase.storage.from('avatars').upload(path, file)
  if (error) return { url: null, error }
  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  return { url: data.publicUrl, error: null }
}
