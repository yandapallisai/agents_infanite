import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { headTags, pages } from './src/seo.js'

const seo = { name: 'seo-head', transformIndexHtml: { order: 'post', handler: (html, { path }) => headTags(path.replace(/^\//, '') || 'index.html') } }

// one HTML file per page: home, About, Articles and each article. The second build (--ssr) makes the code that scripts/prerender.mjs runs.
export default defineConfig(({ isSsrBuild }) => ({
  base: './', plugins: [react(), seo],
  ...(isSsrBuild && { define: { 'import.meta.env.BASE_URL': '"./"' } }), // Vite would use "/" here, which breaks the pictures in a subfolder
  build: { chunkSizeWarningLimit: 1000, copyPublicDir: !isSsrBuild, rollupOptions: isSsrBuild ? {} : { input: Object.keys(pages) } },
}))
