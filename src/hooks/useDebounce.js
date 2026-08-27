import { useEffect, useState } from 'react'

// Delays updating the returned value until `delay` ms after the input
// stops changing. Used to avoid firing a search query on every keystroke.
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
