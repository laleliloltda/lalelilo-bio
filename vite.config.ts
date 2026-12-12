/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

const caminho = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// Site estático publicado no GitHub Pages (bio.lalelilo.com.br): tudo servido a partir da raiz.
// Duas páginas: o link da bio (index.html) e os telefones das lojas para a equipe (telefones/index.html).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': caminho('./src') } },
  build: {
    rollupOptions: { input: { bio: caminho('./index.html'), telefones: caminho('./telefones/index.html') } },
  },
  server: { port: 5180 },
  preview: { port: 4180 },
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], css: false },
})
