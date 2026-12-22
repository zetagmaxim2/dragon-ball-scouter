import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// Builds <fighter-card> on its own, Vue included, for pages that aren't this app:
//   dist/widget/fighter-card.iife.js  classic <script>: minified, and works from another origin
//                                     without CORS headers (module scripts need them)
//   dist/widget/fighter-card.js       ES module, for hosts that load modules (left unminified by
//                                     Vite's library mode, to keep tree-shaking hints)
export default defineConfig({
  // The widget only uses <script setup>: leaving out the Options API makes it smaller.
  plugins: [vue({ features: { optionsAPI: false } })],
  define: {
    // Library builds keep process.env.NODE_ENV for the next bundler; here the browser is next.
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    outDir: 'dist/widget',
    emptyOutDir: true,
    copyPublicDir: false,
    lib: {
      entry: fileURLToPath(new URL('./src/widget/fighter-card.ts', import.meta.url)),
      name: 'FighterCard',
      formats: ['es', 'iife'],
      fileName: (format) => (format === 'es' ? 'fighter-card.js' : 'fighter-card.iife.js'),
    },
  },
})
