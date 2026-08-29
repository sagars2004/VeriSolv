import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'url';
import path from 'path';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^react\/jsx-dev-runtime$/, replacement: path.resolve(__dirname, './src/lib/react.ts') },
      { find: /^react\/jsx-runtime$/, replacement: path.resolve(__dirname, './src/lib/react.ts') },
      { find: /^react-dom\/client$/, replacement: path.resolve(__dirname, './src/lib/react-dom.ts') },
      { find: /^react-dom$/, replacement: path.resolve(__dirname, './src/lib/react-dom.ts') },
      { find: /^react$/, replacement: path.resolve(__dirname, './src/lib/react.ts') },
      { find: '@', replacement: path.resolve(__dirname, './src') },
    ],
  },
  server: {
    port: 5199,
    host: '0.0.0.0',
    strictPort: true,
  },
});
