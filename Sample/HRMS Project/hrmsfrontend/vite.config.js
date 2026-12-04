import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const gatewayProxy = {
  target: 'http://localhost:8080',
  changeOrigin: true,
  configure(proxy) {
    proxy.on('proxyReq', (proxyRequest) => {
      proxyRequest.removeHeader('origin')
    })
  },
}

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/v1/user/api': gatewayProxy,
      '/api/payroll': gatewayProxy,
    },
  },
})
