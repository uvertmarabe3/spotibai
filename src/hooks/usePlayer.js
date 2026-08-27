import { usePlayerContext } from '../context/PlayerContext'

// Thin convenience wrapper around PlayerContext
export function usePlayer() {
  return usePlayerContext()
}
