import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Vite 配置：使用 Vue 插件，并配置开发代理转发后端接口
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // 后端 REST 接口
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      // 上传文件静态资源
      '/uploads': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})