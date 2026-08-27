import { supabase } from '../supabaseClient'

// Operations for `playlists` and the `playlist_songs` join table.

export async function getUserPlaylists(userId) {
  const { data, error } = await supabase
    .from('playlists')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  return { data, error }
}

export async function getRecommendedPlaylists(limit = 8) {
  const { data, error } = await supabase
    .from('playlists')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  return { data, error }
}

export async function getPlaylistById(id) {
  const { data, error } = await supabase.from('playlists').select('*, profiles(username)').eq('id', id).single()
  return { data, error }
}

export async function getPlaylistSongs(playlistId) {
  const { data, error } = await supabase
    .from('playlist_songs')
    .select('added_at, songs(*)')
    .eq('playlist_id', playlistId)
    .order('added_at', { ascending: true })
  return { data, error }
}

export async function createPlaylist(playlist) {
  const { data, error } = await supabase.from('playlists').insert(playlist).select().single()
  return { data, error }
}

export async function updatePlaylist(id, updates) {
  const { data, error } = await supabase.from('playlists').update(updates).eq('id', id).select().single()
  return { data, error }
}

export async function deletePlaylist(id) {
  const { error } = await supabase.from('playlists').delete().eq('id', id)
  return { error }
}

export async function addSongToPlaylist(playlistId, songId) {
  const { error } = await supabase.from('playlist_songs').insert({ playlist_id: playlistId, song_id: songId })
  return { error }
}

export async function removeSongFromPlaylist(playlistId, songId) {
  const { error } = await supabase
    .from('playlist_songs')
    .delete()
    .eq('playlist_id', playlistId)
    .eq('song_id', songId)
  return { error }
}
