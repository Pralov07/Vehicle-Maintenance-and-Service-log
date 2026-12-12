import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Forward /api requests to the Express backend so the login cookie
    // is same-origin during development (no CORS headaches).
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
