import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    // Split large vendor chunks so the browser can cache them separately.
    // Vite 8 (rolldown) uses codeSplitting.groups instead of manualChunks.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor',    test: /node_modules\/(react|react-dom|react-router)/ },
            { name: 'supabase-vendor', test: /node_modules\/@supabase/ },
            { name: 'axios-vendor',    test: /node_modules\/axios/ },
          ],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
