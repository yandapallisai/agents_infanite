import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// three pages: home, About and Articles
export default defineConfig({ base: './', plugins: [react()], build: { chunkSizeWarningLimit: 1000, rollupOptions: { input: ['index.html', 'about.html', 'articles.html'] } } })
