import { supabase } from '../supabaseClient'

// Operations for the `favorites` (liked songs) table.

export async function getFavorites(userId) {
  const { data, error } = await supabase
    .from('favorites')
    .select('created_at, songs(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  return { data, error }
}

export async function isFavorite(userId, songId) {
  const { data, error } = await supabase
    .from('favorites')
    .select('song_id')
    .eq('user_id', userId)
    .eq('song_id', songId)
    .maybeSingle()
  return { isFavorite: !!data, error }
}

export async function addFavorite(userId, songId) {
  const { error } = await supabase.from('favorites').insert({ user_id: userId, song_id: songId })
  return { error }
}

export async function removeFavorite(userId, songId) {
  const { error } = await supabase.from('favorites').delete().eq('user_id', userId).eq('song_id', songId)
  return { error }
}
