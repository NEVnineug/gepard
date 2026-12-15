// Static site generator: node src/build.mjs  →  docs/
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { ROOT, OUT, content, pagesByPath, builtPaths, setCurrent, write, imgInfo } from './lib/core.mjs';
import { site, duplicates } from './data/site.mjs';
import { homePage } from './lib/home.mjs';
import { contentPage, servicesHub, pricesPage, contactsPage, promosPage, reviewsPage, trustPage, worksPage, blogList, blogPost } from './lib/pages.mjs';
import { usaPage, carsListPage, carPage } from './lib/cars.mjs';
import { page, crumbs } from './lib/layout.mjs';
import { icon } from './lib/icons.mjs';
import { url } from './lib/core.mjs';

const t0 = Date.now();
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// ---- route table ----
const custom = {
  '/ua/': homePage,
  '/ua/poslugi/': servicesHub,
  '/ua/cini-ua/': pricesPage,
  '/ua/kontakti/': contactsPage,
  '/ua/akcii-ua/': promosPage,
  '/ua/vidguki-kliientiv-ua/': reviewsPage,
  '/ua/nam-dovirjajut-ua/': trustPage,
  '/ua/nashi-roboti-ua/': worksPage,
  '/ua/category/blog-ua/': blogList,
  '/ua/poslugi/avto-z-usa-ua/': usaPage,
  '/ua/avto-v-nayavnosti/': () => carsListPage('/ua/avto-v-nayavnosti/'),
  '/ua/avto-v-dorozi/': () => carsListPage('/ua/avto-v-dorozi/'),
};
const routes = [];
for (const p of content) {
  if (!p.path.startsWith('/ua/')) continue;
  builtPaths.add(p.path);
  if (custom[p.path]) routes.push([p.path, custom[p.path]]);
  else if (duplicates[p.path]) routes.push([p.path, () => redirectPage(duplicates[p.path])]);
  else if (p.car) routes.push([p.path, () => carPage(p)]);
  else if (p.post) routes.push([p.path, () => blogPost(p)]);
  else if (p.blocks.length) routes.push([p.path, () => contentPage(p)]);
  else console.warn('skip (no content):', p.path);
}
for (const k of Object.keys(custom)) if (!builtPaths.has(k)) { builtPaths.add(k); routes.push([k, custom[k]]); }
// links to empty-content pages must not be generated
for (const p of content) if (!routes.find(r => r[0] === p.path)) builtPaths.delete(p.path);

function redirectPage(to) {
  return `<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>Переадресація…</title><link rel="canonical" href="${site.domain}${to}"><meta name="robots" content="noindex, follow"><meta http-equiv="refresh" content="0; url=${url(to)}"></head><body><a href="${url(to)}">Перейти</a></body></html>`;
}

// ---- render ----
let n = 0;
for (const [p, fn] of routes) {
  setCurrent(p);
  try { write(p, fn()); n++; } catch (e) { console.error('FAILED', p, e); process.exitCode = 1; }
}

// 404
setCurrent('/404/');
const notFound = page({ title: 'Сторінку не знайдено | СТО «Гепард»', description: 'Сторінку не знайдено.', canonical: '/404.html', noindex: true }, `
<section class="section"><div class="container" style="text-align:center;max-width:720px">
  <p class="promo__big" style="color:var(--brand-600)">404</p>
  <h1 class="h2" style="margin-top:18px">Сторінку не знайдено</h1>
  <p class="lead" style="margin:16px auto 0">Можливо, сторінку перенесено. Перейдіть до послуг або запишіться на СТО — ми допоможемо.</p>
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:28px"><a class="btn btn--lg" href="${url('/ua/')}">На головну</a><a class="btn btn--lg btn--ghost" href="${url('/ua/poslugi/')}">Усі послуги</a></div>
</div></section>`);
// 404 is served at any depth: resolve links against the site root (works on a domain root and on a GitHub Pages project subpath)
const baseScript = `<script>(function(){var h=location.hostname,s=location.pathname.split('/')[1];document.write('<base href="'+(/github\\.io$/.test(h)&&s?'/'+s+'/':'/')+'">');})();</script>`;
fs.writeFileSync(path.join(OUT, '404.html'), notFound.replace(/(href|src|srcset)="(\.\.\/)+/g, '$1="').replace(/, (\.\.\/)+/g, ', ').replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + baseScript));

// root → /ua/
fs.writeFileSync(path.join(OUT, 'index.html'), `<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>СТО «Гепард» — GEPARD AutoHub</title><link rel="canonical" href="${site.domain}/ua/"><meta http-equiv="refresh" content="0; url=ua/"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><a href="ua/">СТО «Гепард» — перейти на сайт</a></body></html>`);

// ---- assets ----
const copyDir = (src, dst) => {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, f.name), d = path.join(dst, f.name);
    if (f.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
};
copyDir(path.join(ROOT, 'src/assets'), path.join(OUT, 'assets'));
// Open Graph image
const og = path.join(ROOT, '.cache/og.jpg');
if (!fs.existsSync(og)) {
  const src = path.join(ROOT, 'src/assets/img/u', imgInfo('https://gepard.org.ua/wp-content/uploads/2022/10/sto-kiev.jpg').file);
  await sharp(src).resize(1200, 630, { fit: 'cover', position: 'centre' }).jpeg({ quality: 80 }).toFile(og);
}
fs.copyFileSync(og, path.join(OUT, 'assets/img/og.jpg'));
fs.writeFileSync(path.join(OUT, 'assets/site.webmanifest'), JSON.stringify({ name: 'GEPARD AutoHub — СТО «Гепард»', short_name: 'Гепард', start_url: '../ua/', display: 'browser', background_color: '#ffffff', theme_color: '#0c0f0d', icons: [{ src: 'img/favicon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'img/favicon-512.png', sizes: '512x512', type: 'image/png' }] }));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

// ---- sitemap & robots ----
const indexable = routes.map(r => r[0]).filter(p => !duplicates[p]);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map(p => `<url><loc>${site.domain}${p}</loc>${p === '/ua/' ? '<priority>1.0</priority>' : ''}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.domain}/sitemap.xml\n`);

console.log(`built ${n} pages in ${((Date.now() - t0) / 1000).toFixed(1)}s → docs/`);
