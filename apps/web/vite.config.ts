import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'three': path.resolve(__dirname, './node_modules/three'),
      '@': path.resolve(__dirname, './src'),
      '@algoverse/api-client-typescript': path.resolve(__dirname, '../../packages/api-client-typescript/src/index.ts'),
      '@algoverse/shared-design-tokens': path.resolve(__dirname, '../../packages/shared-design-tokens/src/main.ts'),
      '@algoverse/trace-schema': path.resolve(__dirname, '../../packages/trace-schema/src/index.ts'),
      '@algoverse/simulation-engine': path.resolve(__dirname, '../../packages/simulation-engine/src/index.ts'),
      '@algoverse/execution-orchestrator': path.resolve(__dirname, '../../packages/execution-orchestrator/src/index.ts'),
      '@components': path.resolve(__dirname, './src/components'),
      '@features': path.resolve(__dirname, './src/features'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@editor': path.resolve(__dirname, './src/editor'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@stores': path.resolve(__dirname, './src/stores'),
      '@services': path.resolve(__dirname, './src/services'),
      '@styles': path.resolve(__dirname, './src/styles'),
    },
  },
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/ws': {
        target: 'ws://localhost:8000',
        ws: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          query: ['@tanstack/react-query'],
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          editor: ['@monaco-editor/react'],
          ui: ['framer-motion', 'lucide-react', 'clsx', 'tailwind-merge'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  optimizeDeps: {
    include: ['three', '@react-three/fiber', '@react-three/drei'],
  },
  define: {
    'import.meta.env.PACKAGE_VERSION': JSON.stringify(process.env.npm_package_version),
  },
});
