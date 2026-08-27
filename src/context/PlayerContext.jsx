import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { useAuthContext } from './AuthContext'
import { logRecentlyPlayed } from '../services/songService'

// PlayerContext drives the single <audio> element used across the whole
// app so playback continues seamlessly while navigating between pages.
const PlayerContext = createContext(undefined)

const REPEAT_MODES = ['off', 'all', 'one']

export function PlayerProvider({ children }) {
  const { user } = useAuthContext()
  const audioRef = useRef(new Audio())

  const [queue, setQueue] = useState([])       // array of song objects
  const [queueIndex, setQueueIndex] = useState(-1)
  const [currentSong, setCurrentSong] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)   // seconds
  const [duration, setDuration] = useState(0)   // seconds
  const [volume, setVolume] = useState(0.8)
  const [shuffle, setShuffle] = useState(false)
  const [repeatMode, setRepeatMode] = useState('off') // off | all | one

  // Keep the <audio> element's volume synced with state
  useEffect(() => {
    audioRef.current.volume = volume
  }, [volume])

  // Wire up audio element event listeners once
  useEffect(() => {
    const audio = audioRef.current

    const onTimeUpdate = () => setProgress(audio.currentTime)
    const onLoadedMetadata = () => setDuration(audio.duration || 0)
    const onEnded = () => handleTrackEnd()
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, queueIndex, repeatMode, shuffle])

  const loadAndPlay = useCallback((song) => {
    const audio = audioRef.current
    audio.src = song.audio_url
    audio.play().catch((err) => console.error('Playback failed:', err))
    setCurrentSong(song)
    if (user) logRecentlyPlayed(user.id, song.id)
  }, [user])

  // Start playing a list of songs beginning at startIndex
  const playQueue = useCallback((songs, startIndex = 0) => {
    if (!songs || songs.length === 0) return
    setQueue(songs)
    setQueueIndex(startIndex)
    loadAndPlay(songs[startIndex])
  }, [loadAndPlay])

  // Play a single song immediately (adds it as a 1-item queue)
  const playSong = useCallback((song) => {
    setQueue([song])
    setQueueIndex(0)
    loadAndPlay(song)
  }, [loadAndPlay])

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current
    if (!currentSong) return
    if (audio.paused) {
      audio.play().catch((err) => console.error('Playback failed:', err))
    } else {
      audio.pause()
    }
  }, [currentSong])

  const getNextIndex = useCallback(() => {
    if (queue.length === 0) return -1
    if (shuffle) {
      if (queue.length === 1) return 0
      let next = Math.floor(Math.random() * queue.length)
      while (next === queueIndex) next = Math.floor(Math.random() * queue.length)
      return next
    }
    if (queueIndex < queue.length - 1) return queueIndex + 1
    return repeatMode === 'all' ? 0 : -1
  }, [queue, queueIndex, shuffle, repeatMode])

  const playNext = useCallback(() => {
    const nextIndex = getNextIndex()
    if (nextIndex === -1) {
      audioRef.current.pause()
      return
    }
    setQueueIndex(nextIndex)
    loadAndPlay(queue[nextIndex])
  }, [getNextIndex, queue, loadAndPlay])

  const playPrevious = useCallback(() => {
    const audio = audioRef.current
    // Restart the current track if more than 3s in, Spotify-style
    if (audio.currentTime > 3) {
      audio.currentTime = 0
      return
    }
    if (queueIndex > 0) {
      const prevIndex = queueIndex - 1
      setQueueIndex(prevIndex)
      loadAndPlay(queue[prevIndex])
    } else {
      audio.currentTime = 0
    }
  }, [queue, queueIndex, loadAndPlay])

  const handleTrackEnd = useCallback(() => {
    if (repeatMode === 'one') {
      audioRef.current.currentTime = 0
      audioRef.current.play()
      return
    }
    playNext()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repeatMode, playNext])

  const seekTo = useCallback((seconds) => {
    audioRef.current.currentTime = seconds
    setProgress(seconds)
  }, [])

  const toggleShuffle = () => setShuffle((s) => !s)
  const cycleRepeat = () => {
    setRepeatMode((mode) => {
      const idx = REPEAT_MODES.indexOf(mode)
      return REPEAT_MODES[(idx + 1) % REPEAT_MODES.length]
    })
  }

  const value = {
    currentSong,
    isPlaying,
    progress,
    duration,
    volume,
    shuffle,
    repeatMode,
    queue,
    queueIndex,
    playQueue,
    playSong,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    setVolume,
    toggleShuffle,
    cycleRepeat
  }

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayerContext() {
  const ctx = useContext(PlayerContext)
  if (ctx === undefined) throw new Error('usePlayerContext must be used within a PlayerProvider')
  return ctx
}
