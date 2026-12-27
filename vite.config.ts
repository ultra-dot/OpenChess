import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@supabase')) return 'vendor-supabase';
            if (id.includes('chess.js')) return 'vendor-chess';
            if (id.includes('lucide-react')) return 'vendor-icons';
            return 'vendor-react';
          }
          if (
            id.includes('src/lib/contentI18n') ||
            id.includes('src/lib/courseLinesBuiltinEn') ||
            id.includes('src/lib/courseLinesCommunityEn')
          ) {
            return 'data-i18n';
          }
          if (id.includes('src/data/books')) return 'data-books';
          if (id.includes('src/data/communityCourses')) return 'data-community';
        },
      },
    },
  },
});
