import React from 'react'
import { usePlayer } from '../../hooks/usePlayer'
import ProgressBar from './ProgressBar'
import VolumeControl from './VolumeControl'
import { formatDuration } from '../../utils/format'

const FALLBACK_COVER = 'https://placehold.co/80x80/181818/b3b3b3?text=%E2%99%AA'

// Persistent playback bar fixed to the bottom of the viewport, matching
// Spotify's now-playing / transport-controls / volume three-column layout.
export default function MusicPlayer() {
  const {
    currentSong, isPlaying, progress, duration, volume,
    shuffle, repeatMode, togglePlayPause, playNext, playPrevious,
    seekTo, setVolume, toggleShuffle, cycleRepeat
  } = usePlayer()

  if (!currentSong) {
    return (
      <div className="music-player">
        <div className="player-now-playing text-muted-2">
          <i className="bi bi-music-note-beamed fs-4 ms-2"></i>
          <span className="d-none d-sm-inline small">Nothing playing yet — pick a song to start</span>
        </div>
        <div></div>
        <div></div>
      </div>
    )
  }

  return (
    <div className="music-player">
      <div className="player-now-playing">
        <img src={currentSong.cover_url || FALLBACK_COVER} alt="" className="player-cover" />
        <div className="player-track-info">
          <div className="player-track-title">{currentSong.title}</div>
          <div className="player-track-artist">{currentSong.artist}</div>
        </div>
      </div>

      <div className="player-controls">
        <div className="player-transport">
          <button
            className={shuffle ? 'active-toggle' : ''}
            onClick={toggleShuffle}
            aria-label="Toggle shuffle"
            aria-pressed={shuffle}
          >
            <i className="bi bi-shuffle"></i>
          </button>
          <button onClick={playPrevious} aria-label="Previous track">
            <i className="bi bi-skip-start-fill fs-5"></i>
          </button>
          <button className="player-play-btn" onClick={togglePlayPause} aria-label={isPlaying ? 'Pause' : 'Play'}>
            <i className={`bi ${isPlaying ? 'bi-pause-fill' : 'bi-play-fill'}`}></i>
          </button>
          <button onClick={playNext} aria-label="Next track">
            <i className="bi bi-skip-end-fill fs-5"></i>
          </button>
          <button
            className={repeatMode !== 'off' ? 'active-toggle' : ''}
            onClick={cycleRepeat}
            aria-label="Toggle repeat"
          >
            <i className={`bi ${repeatMode === 'one' ? 'bi-repeat-1' : 'bi-repeat'}`}></i>
          </button>
        </div>
        <div className="player-progress d-none d-md-flex">
          <span className="player-time">{formatDuration(progress)}</span>
          <ProgressBar value={progress} max={duration} onSeek={seekTo} />
          <span className="player-time">{formatDuration(duration)}</span>
        </div>
      </div>

      <div className="player-extra">
        <VolumeControl volume={volume} onChange={setVolume} />
      </div>
    </div>
  )
}
