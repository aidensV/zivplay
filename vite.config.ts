import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'pwa-icon.svg'],
      manifest: {
        name: 'ZivPlay — 9 Permainan Ramah Anak Bersama Zivi',
        short_name: 'ZivPlay',
        description: 'Kumpulan 9 permainan luring ramah anak usia 4 tahun bersama Zivi si kelinci: Pasar Ceria, Peternakan Zivi, Kereta Zivi, Dapur Zivi, Laut Zivi, Bengkel Zivi, Kebun Bunga Zivi, Angkasa Zivi, dan Studio Lukis Zivi.',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#8ad8fa',
        theme_color: '#279480',
        icons: [
          {
            src: '/pwa-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true
      }
    })
  ],
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['motion'],
          howler: ['howler']
        }
      }
    }
  }
});
