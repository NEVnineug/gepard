// Structured price list from the original /ua/cini-ua/ page.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './core.mjs';

const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/prices-raw.json'), 'utf8'));
const GROUPS = {
  'Діагностика': { id: 'diag', icon: 'diag' },
  'Технічне обслуговування': { id: 'to', icon: 'to' },
  'Гальмівна система': { id: 'brake', icon: 'brake' },
  'Рульове управління': { id: 'steer', icon: 'steer' },
  'Ходова частина': { id: 'susp', icon: 'susp' },
  'Двигун': { id: 'engine', icon: 'engine' },
  'Сервіс рідин': { id: 'fluids', icon: 'to' },
};
export const priceGroups = [];
let g = null;
for (const row of raw[0].slice(1)) {
  const [name, val] = row;
  if (!name) continue;
  if (!val) {
    if (GROUPS[name]) { g = { title: name, ...GROUPS[name], rows: [] }; priceGroups.push(g); }
    else if (g) g.rows.push({ sub: name });
    continue;
  }
  if (g) g.rows.push({ name, value: val });
}
export const gboInstall = raw[1].slice(1).map(([cyl, eur, term, warranty]) => ({ cyl, eur, term, warranty }));
export const gboTo = raw[2].slice(1).map(([name, value]) => ({ name, value: value.replace(/\s1$/, '¹') }));

/** look up a price row by exact name */
export const findPrice = (name) => {
  for (const grp of priceGroups) for (const r of grp.rows) if (r.name === name) return r.value;
  return null;
};
