import { defineConfig } from 'vite';

// base relativa: funciona igual en Netlify, Vercel y GitHub Pages (usuario.github.io/repo/)
export default defineConfig({
  base: './',
  build: {
    chunkSizeWarningLimit: 900,
  },
});
