import { defineConfig } from 'vite'

export default defineConfig({
  base: '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true
  },
  server: {
    port: 3000,
    // Session cookies are same-origin: the dev server proxies /api to Spring Boot
    // so the frontend never needs cross-origin credentials in development.
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET || 'http://localhost:8080',
        changeOrigin: false
      }
    }
  }
})