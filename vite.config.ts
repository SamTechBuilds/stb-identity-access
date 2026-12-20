import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Proxies to the local API dev server (npm run api:dev) so `npm run dev`
    // behaves like production, where /api is same-origin.
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
})
