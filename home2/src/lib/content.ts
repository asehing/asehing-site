// Reads the same content the rest of the site is built from: content/pages/{home,social}.yml, content/categories.json, content/work/*.md
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

declare const __REPO__: string;
const read = (f: string) => fs.readFileSync(path.join(__REPO__, f), 'utf8');

export const home = YAML.parse(read('content/pages/home.yml')) as Record<string, string>;
export const social = YAML.parse(read('content/pages/social.yml')) as Record<string, string>;

export interface Work {
  title: string; slug: string; image: string; category: string; format: 'landscape' | 'square' | 'portrait';
  caseStudy: boolean;
}
export const works: Work[] = fs.readdirSync(path.join(__REPO__, 'content/work')).filter((f) => f.endsWith('.md')).sort().map((f) => {
  const m = read(`content/work/${f}`).match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const d = (m ? YAML.parse(m[1]) : {}) || {};
  return {
    title: String(d.title || f), slug: String(d.slug || f.replace(/\.md$/, '')), image: String(d.image || ''), category: String(d.category || ''),
    format: String(d.format || 'Landscape').toLowerCase() as Work['format'], caseStudy: d.has_case_study === true,
  };
}).filter((w) => w.image);

// "Case Study" is a page of its own now (/work), so it is not a gallery filter. Labels follow the design ("UI/UX").
const cats: { name: string }[] = JSON.parse(read('content/categories.json'));
const label = (c: string) => (c === 'UIX' ? 'UI/UX' : c);
export const filters = [{ key: 'all', label: 'All' }, ...cats.filter((c) => c.name !== 'Case Study' && works.some((w) => w.category === c.name)).map((c) => ({ key: c.name, label: label(c.name) }))];
export const categoryLabel = label;

// images.mjs writes 512/1024/2048px WebP copies next to the originals
export const sized = (src: string, w: number) => src.replace(/([^/]+)$/, `_s${w}/$1.webp`);

// Framer's spring({duration, bounce}) as a CSS linear() easing, so hover animations feel like the old Home.
export function spring(duration: number, bounce: number) {
  const w0 = (2 * Math.PI) / duration, z = 1 - bounce;
  const x = (t: number) => {
    if (z >= 1) return 1 - (1 + w0 * t) * Math.exp(-w0 * t);
    const wd = w0 * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
  };
  const settle = -Math.log(0.002) / (z * w0);
  const pts = Array.from({ length: 41 }, (_, i) => +x((i / 40) * settle).toFixed(4));
  pts[pts.length - 1] = 1;
  return { easing: `linear(${pts.join(', ')})`, ms: Math.round(settle * 1000) };
}
