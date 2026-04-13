import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import VueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    VueDevTools({
      launchEditor: 'code', // ◀️ 💕 设置启动编辑器
      openInEditorHost: undefined // ◀️ 💕 在编辑器中打开的主机配置
    })
  ],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: '@use "@/styles/variables.scss" as *;'
      }
    }
  }
  ,
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@shiroki': resolve(__dirname, 'shiroki')
    }
  }
})
