import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => ({
  // GitHub Pages project subdirectory in production build & preview; root '/' during local dev.
  // Override via VITE_BASE_PATH if deploying under a custom domain or different subpath.
  base:
    process.env.VITE_BASE_PATH ||
    (command === 'build' || mode === 'production' ? 'author-blog//' : '/'),
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
  preview: {
    port: 4173,
    open: false,
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'three';
          }
          if (id.includes('node_modules/lenis')) {
            return 'lenis';
          }
          return undefined;
        },
      },
    },
  },
}));
