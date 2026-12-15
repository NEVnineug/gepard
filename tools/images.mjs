// Download original images and convert them to optimized WebP (two widths).
// Input: src/data/content-images.txt + src/data/extra-images.txt (one URL per line)
// Output: src/assets/img/u/*.webp + src/data/images.json manifest
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CACHE = path.join(ROOT, '.cache/raw');
const OUT = path.join(ROOT, 'src/assets/img/u');
const MANIFEST = path.join(ROOT, 'src/data/images.json');
fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const read = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').map(s => s.trim()).filter(Boolean) : [];
const urls = [...new Set([...read(path.join(ROOT, 'src/data/content-images.txt')), ...read(path.join(ROOT, 'src/data/extra-images.txt'))])]
  .filter(u => /^https?:\/\/(www\.)?gepard\.org\.ua\//.test(u));
const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};

function slugName(u) {
  const base = decodeURIComponent(u.split('/').pop()).replace(/\.(png|jpe?g|webp|gif)(\.webp)?$/i, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'img';
  return base + '-' + crypto.createHash('md5').update(u).digest('hex').slice(0, 6);
}

async function fetchBuf(u) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(encodeURI(decodeURI(u)), { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { await new Promise(r => setTimeout(r, 800 * (i + 1))); }
  }
  return null;
}

let done = 0, failed = [];
async function one(u) {
  if (manifest[u] && fs.existsSync(path.join(OUT, manifest[u].file))) return;
  const name = slugName(u);
  const rawFile = path.join(CACHE, name);
  let buf = fs.existsSync(rawFile) ? fs.readFileSync(rawFile) : await fetchBuf(u);
  if (!buf) { failed.push(u); return; }
  fs.writeFileSync(rawFile, buf);
  try {
    const img = sharp(buf, { failOn: 'none' });
    const meta = await img.metadata();
    if (!meta.width) throw new Error('not an image');
    const alpha = meta.hasAlpha;
    const w1 = Math.min(meta.width, 1400);
    const file = `${name}.webp`;
    await sharp(buf, { failOn: 'none' }).rotate().resize({ width: w1, withoutEnlargement: true }).webp({ quality: alpha ? 82 : 74, effort: 5 }).toFile(path.join(OUT, file));
    const h1 = Math.round(meta.height * (w1 / meta.width));
    const entry = { file, w: w1, h: h1 };
    if (meta.width > 760) {
      const small = `${name}-640.webp`;
      await sharp(buf, { failOn: 'none' }).rotate().resize({ width: 640 }).webp({ quality: 72, effort: 5 }).toFile(path.join(OUT, small));
      entry.small = small;
    }
    manifest[u] = entry;
  } catch (e) { failed.push(u + ' ' + e.message); }
  if (++done % 50 === 0) console.log(done, '/', urls.length);
}

const queue = [...urls];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await one(queue.shift()); }));
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 0));
console.log('images:', Object.keys(manifest).length, 'failed:', failed.length);
if (failed.length) console.log(failed.slice(0, 20).join('\n'));
