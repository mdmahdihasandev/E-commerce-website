import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts: true,
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('react-router') || id.includes('/react/')) {
              return 'react-vendor'
            }
            if (id.includes('@reduxjs') || id.includes('react-redux')) {
              return 'redux-vendor'
            }
            if (id.includes('swiper')) {
              return 'ui-vendor'
            }
            if (id.includes('react-icons')) {
              return 'icons-vendor'
            }
          }
        },
      },
    },
  },
})
