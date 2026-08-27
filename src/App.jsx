import React from 'react'
import { ToastContainer } from 'react-toastify'
import { AuthProvider } from './context/AuthContext'
import { PlayerProvider } from './context/PlayerContext'
import AppRoutes from './routes/AppRoutes'

// Root component: wraps the whole app in the Auth and Player providers so
// any page can read session state or control playback, then renders the
// route table plus a single global toast container for notifications.
export default function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <AppRoutes />
        <ToastContainer
          position="bottom-right"
          theme="dark"
          autoClose={3000}
          hideProgressBar
          newestOnTop
        />
      </PlayerProvider>
    </AuthProvider>
  )
}
