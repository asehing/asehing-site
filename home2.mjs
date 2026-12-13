// Home 2 is an Astro page (./home2). `astro build` renders it to home2/dist; this copies the page and its assets into ./dist
// next to the Framer export. Runs after images.mjs and before security.mjs (which adds the per-page CSP). Run: npm run build
import fs from 'node:fs/promises';
import path from 'node:path';

const SRC = path.resolve('home2/dist'), OUT = path.resolve('dist');
await fs.copyFile(path.join(SRC, 'home-2.html'), path.join(OUT, 'home-2.html'));
for (const dir of ['_astro', '_home2']) await fs.cp(path.join(SRC, dir), path.join(OUT, dir), { recursive: true });
console.log('home-2: copied into dist (/home-2)');
