import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    host: true,
    allowedHosts: ['atlas.tail4eb87b.ts.net'],
    proxy: {
      '/api': {
        target: 'http://localhost:3041',
        changeOrigin: true,
      }
    }
  },
  preview: {
    port: 4173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3041',
        changeOrigin: true,
      }
    }
  },
  build: {
    outDir: 'dist',
  },
});
