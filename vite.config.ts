import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { guides } from './scripts/guides';
export default defineConfig({
  base: './', worker: { format: 'es' }, build: { chunkSizeWarningLimit: 1500 },
  plugins: [guides(), VitePWA({ registerType: 'autoUpdate', injectRegister: false, includeAssets: [],
    manifest: { name: 'Trailvoice', short_name: 'Trailvoice', description: 'Free audio stories for the Florida Keys and national parks.', theme_color: '#0b5c4a', background_color: '#0b5c4a', display: 'standalone', start_url: './', scope: './', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] },
    // Without these two, a new version downloads and then waits for ever while the old one stays open on the phone.
    workbox: { skipWaiting: true, clientsClaim: true, globPatterns: ['**/*.{js,css,html,json,woff2,png}'], globIgnores: ['share.png', 'voices/**'], maximumFileSizeToCacheInBytes: 6e6, navigateFallbackDenylist: [/privacy/, /guide/, /sitemap/, /robots/] } })],
});
