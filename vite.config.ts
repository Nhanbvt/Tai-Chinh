import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' => chạy được cả trên GitHub Pages (/<repo>/) lẫn trong WebView của Capacitor
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false, chunkSizeWarningLimit: 900 },
});
