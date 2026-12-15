// Static checks over docs/: broken internal links/assets, missing alt, duplicate titles, empty meta.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('docs');
const files = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
  const f = path.join(d, e.name);
  if (e.isDirectory()) walk(f); else if (f.endsWith('.html')) files.push(f);
});
walk(root);

const errors = [];
const titles = new Map();
const exists = (f) => fs.existsSync(f) && (fs.statSync(f).isFile() || fs.existsSync(path.join(f, 'index.html')));

for (const f of files) {
  const html = fs.readFileSync(f, 'utf8').replace(/<script>[\s\S]*?<\/script>/g, '');
  const rel = path.relative(root, f);
  const dir = path.dirname(f);
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g), ...html.matchAll(/srcset="([^"]+)"/g)].flatMap(m => m[0].startsWith('srcset') ? m[1].split(',').map(s => s.trim().split(' ')[0]) : [m[1]]);
  for (const r of refs) {
    if (/^(https?:|mailto:|tel:|#|data:|javascript:)/.test(r) || r.startsWith('//')) continue;
    const clean = decodeURIComponent(r.split('#')[0].split('?')[0]);
    if (!clean) continue;
    const target = clean.startsWith('/') ? path.join(root, clean) : path.join(dir, clean);
    if (!exists(target)) errors.push(`${rel}: broken ${r}`);
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) errors.push(`${rel}: img without alt`);
  const t = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (!t) errors.push(`${rel}: no title`); else if (!/http-equiv="refresh"/.test(html)) titles.set(t, [...(titles.get(t) || []), rel]);
  if (!/http-equiv="refresh"/.test(html) && !rel.startsWith("404") && !/<meta name="description" content="[^"]{30,}/.test(html)) errors.push(`${rel}: weak description`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1 && !/http-equiv="refresh"/.test(html)) errors.push(`${rel}: h1 count ${(html.match(/<h1[\s>]/g) || []).length}`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) errors.push(`${rel}: duplicate ids ${[...new Set(dup)].join(',')}`);
}
for (const [t, fs_] of titles) if (fs_.length > 1) errors.push(`duplicate title "${t}": ${fs_.join(', ')}`);
console.log(`${files.length} html files checked, ${errors.length} issues`);
errors.slice(0, 200).forEach(e => console.log(' -', e));
process.exitCode = errors.length ? 1 : 0;
