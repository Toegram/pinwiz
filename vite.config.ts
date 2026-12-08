import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'img/*'],
      manifest: {
        name: 'PinWiz',
        short_name: 'PinWiz',
        description: 'Your personal pinball wizard: tips, techniques and game rules for real machines.',
        theme_color: '#0d0907',
        background_color: '#0d0907',
        display: 'standalone',
        start_url: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,jpg,webp,woff2,ttf,svg}'], maximumFileSizeToCacheInBytes: 6_000_000 }
    })
  ],
  server: { host: true }
})
