import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      // 后端接口代理
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      },
      // 上传后的图片访问代理
      '/public': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
