import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// import sfxBridge from './vite-plugin-sfx-bridge.js';  // parked — re-enable with SfxPanel

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Single-page studio. Entries auto-discovered at runtime via
// import.meta.glob in src/registry.js — no rollupOptions.input needed.
export default defineConfig({
  plugins: [react(), tailwindcss() /* , sfxBridge() */],
  resolve: {
    alias: {
      '@lib':     path.resolve(__dirname, 'src/lib'),       // engine: Stage, Sprite, useSprite
      '@shared':  path.resolve(__dirname, 'src/shared'),    // shared/{components,animations}
      '@product': path.resolve(__dirname, 'src/products'),  // per-product brand/components/animations
      '@assets':  path.resolve(__dirname, '../assets'),     // cross-product static assets
    },
  },
  server: {
    // Allow Cloudflare quick-tunnel hosts so we can share the dev server
    // with collaborators. Leading dot matches any subdomain on trycloudflare.com.
    allowedHosts: ['.trycloudflare.com', 'localhost', '127.0.0.1'],
  },
  // appType: 'spa' (the default) makes Vite fall back to index.html for
  // unknown routes, which is what React Router needs for /animations/*
  // and /components/* deep links to work on direct load.
});
