import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1/SR_FINANCE_WEB_BE',
        changeOrigin: true,
        secure: false,
        configure: (proxy) => {
          proxy.on('error', (err, req, res) => {
            if (res && !res.headersSent) {
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ success: false, message: 'Backend server offline. Running in Demo Mode.' }));
            }
          });
        }
      },
      '/uploads': {
        target: 'http://127.0.0.1/SR_FINANCE_WEB_BE',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
