import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// PWA first. The same build can later be wrapped for Google Play
// (Trusted Web Activity via Bubblewrap, or Capacitor) — see docs/ROADMAP.md.
// BASE_PATH is set by the GitHub Pages workflow (e.g. /BudgGo/). Locally it's '/'.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'favicon.svg'],
      manifest: {
        id: base,
        name: 'BudgGo',
        short_name: 'BudgGo',
        description: 'Budget around every shift, every income and every "should I buy this?" moment.',
        lang: 'en-ZA',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FAF9F2',
        theme_color: '#2E6B67',
        categories: ['finance', 'productivity'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] }
    })
  ]
});
