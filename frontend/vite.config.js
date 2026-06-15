import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // const BASE_URL = env.VITE_BASE_URL
  const BASE_URL = 'http://localhost:9090'

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: BASE_URL,
          changeOrigin: true
        }
      },
      watch: {
        usePolling: true,
        interval: 100
      }
    }
    ,
    resolve: {
      dedupe: ['react', 'react-dom']
    }
  }
})
