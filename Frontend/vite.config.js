import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Split heavy third-party libraries into their own long-cached chunks
const vendorGroups = {
  'vendor-react': ['react', 'react-dom', 'react-router', 'react-router-dom', 'scheduler'],
  'vendor-firebase': ['firebase', '@firebase'],
  'vendor-charts': ['recharts', 'd3-', 'victory-vendor'],
  'vendor-motion': ['framer-motion', 'motion-dom', 'motion-utils'],
  'vendor-gsap': ['gsap'],
  'vendor-maps': ['@react-google-maps', '@googlemaps'],
  'vendor-socket': ['socket.io-client', 'engine.io-client', 'socket.io-parser'],
  'vendor-icons': ['react-icons'],
  'vendor-date': ['moment', 'date-fns'],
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
    chunkSizeWarningLimit: 600,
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
