import { useAuthContext } from '../context/AuthContext'

// Thin convenience wrapper so components can `import { useAuth } from '../hooks/useAuth'`
export function useAuth() {
  return useAuthContext()
}
