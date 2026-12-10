import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

// Serve /blog/<slug> from its static file in `vite preview`, as Vercel does.
const blogPreview: Plugin = {
  name: 'blog-preview',
  configurePreviewServer(server) {
    server.middlewares.use((req, _res, next) => {
      const match = req.url?.match(/^(\/blog(?:\/(?:de|fr))?(?:\/[a-z0-9-]+)?)\/?(\?.*)?$/);
      if (match) req.url = `${match[1]}/index.html${match[2] ?? ''}`;
      next();
    });
  },
};

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), blogPreview],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            motion: ['motion'],
            gsap: ['gsap'],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
