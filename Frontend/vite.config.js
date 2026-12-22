import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

// Split heavy third-party libraries into smaller, long-cached chunks
const vendorGroups = {
  'vendor-react-core': ['react', 'react-dom', 'scheduler'],
  'vendor-router': ['react-router', 'react-router-dom'],
  'vendor-firebase': ['firebase', '@firebase'],
  'vendor-recharts': ['recharts', 'victory-vendor'],
  'vendor-d3': ['d3-'],
  'vendor-motion': ['framer-motion', 'motion-dom', 'motion-utils'],
  'vendor-gsap': ['gsap'],
  'vendor-maps': ['@react-google-maps', '@googlemaps'],
  'vendor-leaflet': ['leaflet', 'react-leaflet'],
  'vendor-socket': ['socket.io-client', 'engine.io-client', 'socket.io-parser'],
  'vendor-icons': ['react-icons'],
  'vendor-date': ['moment', 'date-fns'],
  'vendor-utils': ['axios', 'zod', 'react-hot-toast', 'react-dropzone'],
};

export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    port: 5174,
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    reportCompressedSize: false, // skips gzip size calculation -> faster builds
    modulePreload: { polyfill: false },
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          const pkgPath = id.split('node_modules/').pop();
          for (const [chunk, pkgs] of Object.entries(vendorGroups)) {
            if (pkgs.some((p) => pkgPath.startsWith(p))) return chunk;
          }
        },
      },
    },
  },
});
