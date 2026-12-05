import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  // Match the origins allowed by the FastAPI backend.
  server: {
    port: 5173,
    strictPort: true,
  },
})