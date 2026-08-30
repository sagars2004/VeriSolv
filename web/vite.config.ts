import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'url';
import path from 'path';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5199,
    host: '0.0.0.0',
    strictPort: true,
  },
  optimizeDeps: {
    entries: [],
    include: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      'react-dom/client',
      'ethers',
      'clsx',
      'tailwind-merge',
      'canvas-confetti',
    ],
  },
});


