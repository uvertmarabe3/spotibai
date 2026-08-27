import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite configuration for Spotibai
// Runs on port 5173 locally and builds a production-ready bundle for Vercel
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
})
