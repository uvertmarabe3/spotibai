// Formats a duration given in seconds as m:ss (e.g. 213 -> "3:33")
export function formatDuration(totalSeconds) {
  if (!totalSeconds || Number.isNaN(totalSeconds)) return '0:00'
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = Math.floor(totalSeconds % 60)
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

// Returns initials for an avatar fallback, e.g. "Jane Doe" -> "JD"
export function getInitials(name = '') {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
