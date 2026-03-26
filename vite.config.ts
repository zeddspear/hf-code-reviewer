import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/hf-inference': {
        target: 'https://router.huggingface.co',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
