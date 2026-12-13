// Home 2 (Astro). Builds ONE static page, home-2.html, which home2.mjs then copies into ../dist next to the Framer export.
// Dev: `npm run dev:home2` -> http://localhost:4321/home-2 (images/fonts under /_fr/ are served from ../dist, so run `npm run build` once first).
import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mjs': 'text/javascript' };

// dev only: serve the Framer export's assets (/_fr/...) from the built ../dist
const siteAssets = {
  name: 'home2-site-assets',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = decodeURIComponent((req.url || '').split('?')[0]);
      if (!url.startsWith('/_fr/')) return next();
      const file = path.join(repo, 'dist', url);
      if (!file.startsWith(path.join(repo, 'dist')) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
      res.setHeader('Content-Type', MIME[path.extname(file)] || 'application/octet-stream');
      fs.createReadStream(file).pipe(res);
    });
  },
};

export default defineConfig({
  build: { format: 'file', assets: '_astro' },
  devToolbar: { enabled: false },
  server: { port: 4321 },
  vite: { define: { __REPO__: JSON.stringify(repo) }, plugins: [siteAssets] },
});
