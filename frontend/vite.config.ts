import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The browser asks this server for /api/..., and it passes the question to the back end
const backend = process.env.BACKEND_URL ?? 'http://127.0.0.1:5000'

export default defineConfig({
  plugins: [
    // Turns every file in src/routes into a page. This plugin must come first.
    tanstackRouter({ target: 'react', autoCodeSplitting: true, quoteStyle: 'single', semicolons: false }),
    react(),
    tailwindcss(),
  ],
  server: {
    port: Number(process.env.PORT ?? 5173),
    strictPort: true,
    proxy: { '/api': backend },
  },
})
