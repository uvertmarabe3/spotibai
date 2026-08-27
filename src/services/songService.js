import { supabase } from '../supabaseClient'

// All read/write operations for the `songs` table live here so components
// stay free of raw Supabase query strings.

export async function getAllSongs() {
  const { data, error } = await supabase
    .from('songs')
    .select('*')
    .order('created_at', { ascending: false })
  return { data, error }
}

export async function getTrendingSongs(limit = 10) {
  const { data, error } = await supabase
    .from('songs')
    .select('*')
    .order('play_count', { ascending: false })
    .limit(limit)
  return { data, error }
}

export async function getRecentlyAddedSongs(limit = 10) {
  const { data, error } = await supabase
    .from('songs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  return { data, error }
}

export async function getFeaturedSongs(limit = 8) {
  // Simple "featured" heuristic: a random-ish sample of the catalog.
  // In production this might be curated by admins via a `featured` flag.
  const { data, error } = await supabase
    .from('songs')
    .select('*')
    .order('created_at', { ascending: true })
    .limit(limit)
  return { data, error }
}

export async function searchSongs(query) {
  if (!query || !query.trim()) return { data: [], error: null }
  const term = `%${query.trim()}%`
  const { data, error } = await supabase
    .from('songs')
    .select('*')
    .or(`title.ilike.${term},artist.ilike.${term},album.ilike.${term},genre.ilike.${term}`)
    .limit(50)
  return { data, error }
}

export async function getSongById(id) {
  const { data, error } = await supabase.from('songs').select('*').eq('id', id).single()
  return { data, error }
}

export async function createSong(song) {
  const { data, error } = await supabase.from('songs').insert(song).select().single()
  return { data, error }
}

export async function updateSong(id, updates) {
  const { data, error } = await supabase.from('songs').update(updates).eq('id', id).select().single()
  return { data, error }
}

export async function deleteSong(id) {
  const { error } = await supabase.from('songs').delete().eq('id', id)
  return { error }
}

export async function incrementPlayCount(id, currentCount = 0) {
  const { error } = await supabase.from('songs').update({ play_count: currentCount + 1 }).eq('id', id)
  return { error }
}

export async function logRecentlyPlayed(userId, songId) {
  const { error } = await supabase.from('recently_played').insert({ user_id: userId, song_id: songId })
  return { error }
}

export async function getRecentlyPlayed(userId, limit = 12) {
  const { data, error } = await supabase
    .from('recently_played')
    .select('played_at, songs(*)')
    .eq('user_id', userId)
    .order('played_at', { ascending: false })
    .limit(limit)
  return { data, error }
}
