// Core helpers: paths, escaping, images, content processing.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const OUT = path.join(ROOT, 'docs');

export const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/content.json'), 'utf8'));
export const images = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/images.json'), 'utf8'));
export const pagesByPath = Object.fromEntries(content.map(p => [p.path, p]));
export const builtPaths = new Set(); // filled by build: every path that will exist

// ---- current page context (synchronous build) ----
let cur = '/ua/';
export const setCurrent = (p) => { cur = p; };
export const current = () => cur;
const depth = () => cur.split('/').filter(Boolean).length;
const prefix = () => '../'.repeat(depth());

/** relative URL to a site path like /ua/cini-ua/ or an asset path assets/... */
export const url = (to) => {
  if (!to) return '#';
  if (/^(https?:|tel:|mailto:|#)/.test(to)) return to;
  const [p, hash] = to.split('#');
  let rel = prefix() + p.replace(/^\//, '');
  if (rel === '') rel = './';
  return rel + (hash ? '#' + hash : '');
};
export const asset = (p) => prefix() + 'assets/' + p;

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const strip = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#8217;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();
export const truncate = (s, n) => {
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const dot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  if (dot > n * 0.55) return cut.slice(0, dot + 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:–—-]$/, '') + '…';
};
export const cleanEmoji = (s = '') => s.replace(/[☀-➿\u{1F300}-\u{1FAFF}️⭐✅☑]/gu, '').replace(/\s+/g, ' ').replace(/\s([,.!])/g, '$1').trim();
/** Sentence-case an ALL-CAPS heading */
export const sentence = (s = '') => (s === s.toUpperCase() && /[А-ЯІЇЄҐA-Z]{4}/.test(s)) ? s.charAt(0) + s.slice(1).toLowerCase() : s;

// ---- images ----
const normImg = (u) => u.replace(/&amp;/g, '&').replace(/-\d{2,4}x\d{2,4}(\.\w+)$/, '$1');
export const imgInfo = (u) => u && (images[u] || images[normImg(u)]);
export const imgSrc = (u, small = false) => {
  const m = imgInfo(u);
  if (!m) return null;
  return asset('img/u/' + (small && m.small ? m.small : m.file));
};
/** <img> for an original-site image URL (optimized local copy) */
export const pic = (u, { alt = '', cls = '', sizes = '100vw', eager = false, small = false } = {}) => {
  const m = imgInfo(u);
  if (!m) return '';
  const src = asset('img/u/' + (small && m.small ? m.small : m.file));
  const srcset = m.small ? ` srcset="${asset('img/u/' + m.small)} 640w, ${asset('img/u/' + m.file)} ${m.w}w" sizes="${sizes}"` : '';
  const w = small && m.small ? 640 : m.w, h = small && m.small ? Math.round(m.h * 640 / m.w) : m.h;
  return `<img src="${src}"${srcset} width="${w}" height="${h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};

// ---- prices ----
/** first numeric price in a string → number */
export const priceNum = (s = '') => { const m = String(s).replace(/\s/g, '').match(/(\d{2,6})/); return m ? +m[1] : null; };
export const fmtPrice = (s = '') => {
  let v = String(s).replace(/грн\.?/gi, '').replace(/\s+/g, ' ').replace(/\bот\b/g, 'від').trim();
  if (/^\d[\d\s/]*$/.test(v)) v = v.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1 ');
  return v;
};
/** smallest "from" price of a page price table (UAH) */
export const pageFromPrice = (page) => {
  if (!page || !page.prices || !page.prices.length) return null;
  const nums = [];
  for (const t of page.prices) for (const r of t) if (r.length >= 2) { const n = priceNum(r[1]); if (n && n >= 50) nums.push(n); }
  return nums.length ? Math.min(...nums) : null;
};
export const uah = (n) => n ? `від ${String(n).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1 ')} грн` : '';

// ---- content HTML processing ----
export const slugify = (s) => s.toLowerCase().replace(/[’'"«»“”]/g, '').replace(/[^a-z0-9а-яіїєґ]+/gi, '-').replace(/^-|-$/g, '').slice(0, 60);

/** rewrite internal links + images in extracted content html */
export const processHtml = (html) => {
  let out = html
    .replace(/<a href="@([^"]+)">([\s\S]*?)<\/a>/g, (m, p, inner) => {
      const target = p.split('#')[0];
      return builtPaths.has(target) ? `<a href="${url(p)}">${inner}</a>` : inner;
    })
    .replace(/<a href="tel:([^"]+)">/g, (m, t) => `<a href="tel:${t.replace(/[^\d+]/g, '')}">`)
    .replace(/<img src="([^"]+)" alt="([^"]*)"\s*\/?>/g, (m, src, alt) => pic(src.replace(/&amp;/g, '&'), { alt: alt.replace(/&quot;/g, '"').replace(/&amp;/g, '&'), sizes: '(max-width: 800px) 100vw, 760px' }))
    .replace(/<img alt="([^"]*)" src="([^"]+)"\s*\/?>/g, (m, alt, src) => pic(src.replace(/&amp;/g, '&'), { alt: alt.replace(/&quot;/g, '"').replace(/&amp;/g, '&'), sizes: '(max-width: 800px) 100vw, 760px' }))
    .replace(/<p>\s*<\/p>/g, '')
    .replace(/(<br\s*\/?>\s*){2,}/g, '<br>')
    // long tables (e.g. model lists) are collapsed behind a "show all" button
    .replace(/<table>[\s\S]*?<\/table>/g, (t) => {
      const rows = (t.match(/<tr>/g) || []).length;
      return rows > 14 ? `<div class="t-collapse" data-collapse>${t}<button class="btn btn--ghost btn--sm t-collapse__btn" type="button" aria-expanded="false"><span class="txt">Показати всі ${rows - 1}</span></button></div>` : t;
    });
  return out;
};

/**
 * Split article html: extract FAQ (h2 with FAQ/запитання followed by h3 Q + answers),
 * add ids to h2 for TOC, and return { html, toc, faq }.
 */
export const structureArticle = (html) => {
  const faq = [];
  // FAQ section detection
  const faqRe = /<h2[^>]*>([^<]*(?:FAQ|Часті запитання|Поширені запитання|Відповіді на (?:часті )?запитання|Питання та відповіді|Часті питання)[^<]*)<\/h2>([\s\S]*?)(?=<h2|$)/i;
  const m = html.match(faqRe);
  if (m) {
    const body = m[2];
    const parts = body.split(/<h3[^>]*>/).slice(1);
    for (const part of parts) {
      const [q, ...rest] = part.split('</h3>');
      const a = rest.join('</h3>').trim();
      const qText = strip(q).replace(/^\d+[.)]\s*/, '');
      if (qText && strip(a)) faq.push({ q: qText, a });
    }
    if (faq.length >= 2) html = html.replace(m[0], '');
    else faq.length = 0;
  }
  const toc = [];
  const used = new Set();
  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (mm, inner) => {
    const text = strip(inner);
    let id = slugify(text) || 'section';
    while (used.has(id)) id += '-2';
    used.add(id);
    toc.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  // the generated sidebar TOC replaces the in-text "Зміст" list of the original
  if (toc.length >= 3) html = html.replace(/<(p|h3|h4)>\s*(?:<(?:strong|b)>)?\s*Зміст[^<]{0,20}(?:<\/(?:strong|b)>)?\s*<\/\1>\s*<(ul|ol)>[\s\S]*?<\/\2>/, '');
  return { html, toc, faq };
};

/** insert a node after the Nth h2 section (for inline CTA) */
export const insertMid = (html, node, toc) => {
  if (toc.length < 3) return html + node;
  const target = toc[Math.floor(toc.length / 2)].id;
  return html.replace(`<h2 id="${target}">`, node + `<h2 id="${target}">`);
};

export const write = (p, html) => {
  const file = path.join(OUT, p.replace(/^\//, ''), p.endsWith('.html') || p.endsWith('.xml') || p.endsWith('.txt') ? '' : 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};
