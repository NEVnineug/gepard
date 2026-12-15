import { url, esc, pic, pagesByPath, builtPaths, pageFromPrice, uah, strip, truncate, processHtml, structureArticle, insertMid, fmtPrice, cleanEmoji, sentence, imgSrc, current, imgInfo } from './core.mjs';
import { icon } from './icons.mjs';
import { site, serviceCategories, promos, partners, brandsSto, usaBrands, reviews, duplicates } from '../data/site.mjs';
import { page, bookingForm, ctaBand, advBlock, reviewsSection, faqBlock, faqLd, crumbs, crumbsLd, relatedLinks, svcIndex, svcPath, tel, reviewCards, plural } from './layout.mjs';
import { priceGroups, gboInstall, gboTo } from './prices.mjs';
import { carList, carCard, firstImage, localBusinessLd } from './shared.mjs';
import { mapBox } from './home.mjs';

const U = 'https://gepard.org.ua/wp-content/uploads/';
const P = site.phones;
const HOME = ['Головна', '/ua/'];

// ---------- helpers ----------
const titleFor = (p) => cleanEmoji(p.title || p.h1).replace(/\s*\|\s*GEPARD AutoHub\s*$/, ' | GEPARD AutoHub');
const descFor = (p, fallbackHtml = '') => {
  const d = cleanEmoji(p.description || '');
  if (d.length > 50) return d;
  return truncate(strip(fallbackHtml), 158);
};
const categoryOf = (path) => {
  if (svcIndex[path]) return svcIndex[path].cat;
  let p = path;
  while (p.split('/').filter(Boolean).length > 2) {
    p = p.replace(/[^/]+\/$/, '');
    if (svcIndex[p]) return svcIndex[p].cat;
  }
  return null;
};
const childrenOf = (path) => [...builtPaths].filter(p => p.startsWith(path) && p !== path && p.slice(path.length).split('/').filter(Boolean).length === 1).sort();
const nameOf = (path) => (svcIndex[path] && svcIndex[path].name) || sentence((pagesByPath[path] || {}).h1 || '');

const trailFor = (path) => {
  const items = [HOME];
  if (path.startsWith('/ua/poslugi/')) {
    items.push(['Послуги', '/ua/poslugi/']);
    let acc = '/ua/poslugi/';
    const segs = path.slice(acc.length).split('/').filter(Boolean);
    segs.slice(0, -1).forEach(s => { acc += s + '/'; if (builtPaths.has(acc)) items.push([nameOf(acc), acc]); });
  } else if (path.startsWith('/ua/sto-')) {
    items.push(['Марки авто', '/ua/nashi-roboti-ua/']);
  } else if (path.startsWith('/ua/avtomobili/')) {
    items.push(['Авто з США', '/ua/poslugi/avto-z-usa-ua/']);
  }
  items.push([nameOf(path) || 'Сторінка', path]);
  return items;
};

/** take the first paragraph as hero lead (moved out of the article when short) */
const extractLead = (html) => {
  const m = html.match(/<p>([\s\S]*?)<\/p>/);
  if (!m || m.index > 600 || /<img/.test(m[1])) return { lead: '', html };
  const text = strip(m[1]);
  if (text.length < 60 || /^\*/.test(text)) return { lead: '', html };
  if (text.length <= 340) return { lead: text, html: html.replace(m[0], '') };
  return { lead: truncate(text, 230), html };
};

const priceCard = (tables, service, { title = 'Вартість робіт', note = 'Точну вартість майстер назве після огляду авто', unit = 'ціна від, грн', phone = 'main' } = {}) => {
  const rows = [];
  tables.forEach(t => t.forEach(r => {
    if (r.length === 1) rows.push(`<div class="price-card__row sub">${esc(r[0])}</div>`);
    else rows.push(`<div class="price-card__row"><span>${esc(r[0])}</span><b>${esc(fmtPrice(r[1]))}${/^\D*\d/.test(r[1]) && !/грн|\$|€|EUR/i.test(r[1]) ? ' грн' : ''}</b></div>`);
  }));
  return `<aside class="price-card reveal" aria-label="${esc(title)}">
  <div class="price-card__head"><b>${esc(title)}</b><span>${esc(unit)}</span></div>
  <div class="price-card__rows">${rows.join('')}</div>
  <div class="price-card__foot">
    <a class="btn btn--block" href="#zapys" data-book="${esc(service)}">Записатися ${icon('arrow')}</a>
    <a class="btn btn--ghost btn--block" href="${tel(phone)}">${icon('phone')} ${P[phone].display}</a>
    <small>${esc(note)}</small>
  </div>
</aside>`;
};

const inlineCta = (service) => `<div class="inline-cta"><div><b>Потрібна ця послуга?</b><span>Запишіться онлайн — менеджер передзвонить і підбере зручний час.</span></div><div class="inline-cta__btns"><a class="btn" href="#zapys" data-book="${esc(service)}">Записатися</a><a class="btn btn--outline-light" href="${tel('main')}">${icon('phone')} Подзвонити</a></div></div>`;

const heroPoints = () => `<div class="page-hero__points"><span>${icon('shield')}Гарантія на роботи та запчастини</span><span>${icon('parts')}Оригінали й аналоги на складі</span><span>${icon('calendar')}Запис на зручний час</span></div>`;

const gboPrices = () => `<section class="section section--tight section--paper" id="ceny-gbo">
  <div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">Ціни на ГБО</span><h2 class="h2">Вартість встановлення та обслуговування ГБО</h2><p class="lead">Ціна залежить від кількості циліндрів, виробника обладнання та технічних особливостей автомобіля.</p></div><a class="btn btn--ghost btn--sm" href="${url('/ua/cini-ua/')}#gbo">Повний прайс ${icon('arrow')}</a></div>
    <div class="split reveal" style="align-items:start">
      <div class="table-wrap"><table class="ptable"><caption class="h4" style="padding-bottom:12px">Встановлення ГБО 4 покоління</caption><thead><tr><th scope="col">Тип двигуна</th><th scope="col">Термін</th><th scope="col">Гарантія</th><th scope="col">Вартість</th></tr></thead><tbody>
        ${gboInstall.map(r => `<tr><td><b>${esc(r.cyl)}</b></td><td>${esc(r.term)}</td><td>${esc(r.warranty)}</td><td class="v">${esc(r.eur)} €</td></tr>`).join('')}
      </tbody></table></div>
      <div class="table-wrap"><table class="ptable"><caption class="h4" style="padding-bottom:12px">Регламентне ТО ГБО</caption><thead><tr><th scope="col">Послуга</th><th scope="col">Вартість від, грн</th></tr></thead><tbody>
        ${gboTo.map(r => `<tr><td>${esc(r.name)}</td><td class="v">${esc(r.value)}</td></tr>`).join('')}
      </tbody></table><p class="muted" style="margin-top:10px;font-size:13.5px">¹ — залежно від потужності автомобіля і, відповідно, використання фільтра тонкого очищення (1-2 / 2-2).</p></div>
    </div>
  </div>
</section>`;

// ---------- generic content / service page ----------
export const contentPage = (p) => {
  const path = p.path;
  const cat = categoryOf(path);
  const service = nameOf(path);
  let raw = p.blocks.join('\n').replace(/<h2>(<img[^>]*>)/g, '$1<h2>');
  const isGbo = p.path === '/ua/poslugi/gbo-ua/';
  const phoneKey = isGbo || (categoryOf(p.path) || {}).id === 'gbo' ? 'gbo' : 'main';
  if (isGbo && raw.indexOf('<img') > -1) raw = raw.slice(raw.indexOf('<img'));
  let html = processHtml(raw);
  if (p.path.startsWith('/ua/sto-')) html = html.replace(/<(h3|h4|p)>\s*(?:<strong>)?Дивіться також:?\s*(?:<\/strong>)?<\/\1>\s*<ul>[\s\S]*?<\/ul>/, '');
  const usaSub = p.path.startsWith('/ua/poslugi/avto-z-usa-ua/') && p.path !== '/ua/poslugi/avto-z-usa-ua/';
  let { lead, html: html2 } = usaSub ? { lead: '', html } : extractLead(html);
  if (isGbo) lead = 'Ви отримаєте доцільне рішення щодо встановлення ГБО саме для вашого автомобіля. Гарантія до 3-х років або 200 тис. км. Передзвонимо максимум через 30 хвилин (з 10:00 до 19:00).';
  if (usaSub) {
    const bn = (usaBrands.find(b => p.path.includes('/' + b[0] + '-ua/')) || [0, 'авто'])[1];
    lead = `Підбір, доставка та розмитнення ${bn} з аукціонів США та Канади під ключ. Ремонт і адаптація — на власному СТО «Гепард» у Києві.`;
  }
  if (!lead) {
    const d = (p.description || '').split(/[✓✔☑⚡➤►✅⭐⏩\u2300-\u23FF\u{1F300}-\u{1FAFF}]\uFE0F?/u).map(x => cleanEmoji(x).replace(/\+?38\s?\(?0\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/g, '').replace(/\s+-\s+(СТО[\s-]*)?Гепард\s*$/i, '').trim().replace(/[.\s]+$/, '')).filter(x => x.length > 25).join('. ');
    if (d.length > 60) lead = truncate(d + '.', 220);
  }
  const { html: html3, toc, faq } = structureArticle(html2);
  const isUsaPath = p.path.startsWith('/ua/poslugi/avto-z-usa-ua/');
  html = isUsaPath ? html3 : toc.length >= 3 ? insertMid(html3, inlineCta(service), toc) : html3 + inlineCta(service);
  const trail = trailFor(path);
  const kids = childrenOf(path);
  const hasPrices = p.prices && p.prices.length;
  const fromP = pageFromPrice(p);
  const isBrand = path.startsWith('/ua/sto-');
  const isUsa = path.startsWith('/ua/poslugi/avto-z-usa-ua/') && path !== '/ua/poslugi/avto-z-usa-ua/';
  const usaBrand = isUsa ? (path.match(/avto-z-usa-ua\/([^/]+)-ua\//) || [])[1] : null;
  const usaCars = isUsa ? carList().filter(c => usaBrand && c.title.toLowerCase().includes(usaBrand.replace('mercedes', 'mercedes'))).slice(0, 3) : [];

  // children share a long common prefix ("Ремонт електромобілів, гібридів Audi") — show the distinctive part
  const kidPrefixes = (() => {
    if (kids.length < 3) return [];
    const words = kids.map(k => nameOf(k).replace(/,/g, '').split(' '));
    const shareOf = (pre) => words.filter(w => w.slice(0, pre.length).join(' ') === pre.join(' ')).length / words.length;
    const out = [];
    for (const w of words) for (let n = w.length - 1; n >= 2; n--) {
      const pre = w.slice(0, n); const sh = shareOf(pre);
      if (sh === 1 || sh >= 0.6) { const str = pre.join(' ') + ' '; if (!out.includes(str)) out.push(str); break; }
    }
    return out.filter(x => x.length > 8).sort((x, y) => y.length - x.length);
  })();
  const kidName = (k) => { const n = nameOf(k).replace(/,/g, ''); const pre = kidPrefixes.find(x => n.startsWith(x)); const r = pre ? n.slice(pre.length) : n; return r.charAt(0).toUpperCase() + r.slice(1); };
  const related = cat ? cat.items.map(([k]) => svcPath(k)).filter(x => x !== path) : [];
  const siblings = (() => { const parent = path.replace(/[^/]+\/$/, ''); return parent === '/ua/poslugi/' && cat ? [] : childrenOf(parent).filter(x => x !== path); })();

  const body = `
<section class="page-hero">
  <div class="container page-hero__in">
    ${crumbs(trail)}
    <div class="page-hero__grid">
      <div class="reveal">
        ${isUsa ? '<span class="eyebrow">Авто з США та Канади</span>' : cat ? `<span class="eyebrow">${esc(cat.title)}</span>` : isBrand ? '<span class="eyebrow">СТО за марками</span>' : ''}
        <h1 style="margin-top:14px">${esc(sentence(p.h1))}</h1>
        ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
        ${isUsa ? `<div class="page-hero__ctas">
          <a class="btn btn--lg" href="${url('/ua/avto-v-nayavnosti/')}">Авто в наявності ${icon('arrow')}</a>
          <a class="btn btn--lg btn--ghost" href="${tel('usa1')}">${icon('phone')} ${P.usa1.display}</a>
        </div>
        <div class="page-hero__points"><span>${icon('check')}Аукціони Copart, IAAI, Manheim</span><span>${icon('check')}Доставка та розмитнення</span><span>${icon('check')}Ремонт на власному СТО</span></div>` : `<div class="page-hero__ctas">
          <a class="btn btn--lg" href="#zapys" data-book="${esc(service)}">Записатися ${icon('arrow')}</a>
          <a class="btn btn--lg btn--ghost" href="${tel(phoneKey)}">${icon('phone')} ${P[phoneKey].display}</a>
        </div>
        ${heroPoints()}`}
      </div>
      ${isGbo ? priceCard([gboInstall.map(r => [`${r.cyl} · ${r.term}`, `${r.eur} €`])], 'Встановлення ГБО', { title: 'Встановлення ГБО', unit: 'ціна від, EUR', phone: 'gbo', note: `Гарантія ${gboInstall[0].warranty}. Точну вартість назвемо після огляду авто.` }) : isUsa ? `<div class="reveal">${bookingForm({ title: `Підібрати ${usaBrand ? (usaBrands.find(b => b[0] === usaBrand) || [0, ''])[1] : 'авто'} з США`, sub: 'Вкажіть модель, рік і бюджет — ми підберемо варіанти на аукціонах США та Канади.', source: 'usa-brand-hero', withCar: true, button: 'Отримати підбір' })}</div>` : hasPrices ? priceCard(p.prices, service, { phone: phoneKey }) : `<div class="reveal">${bookingForm({ title: 'Записатися на послугу', service: service, source: 'service-hero', sub: 'Менеджер передзвонить, уточнить деталі та назве орієнтовну вартість.' })}</div>`}
    </div>
  </div>
</section>
${isGbo ? gboPrices() : ''}
${kids.length ? `<section class="section section--tight"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Оберіть модель або напрям</span><h2 class="h2">${esc(service)}: детальніше</h2></div></div><div class="related reveal-stagger">${kids.map(k => `<a href="${url(k)}"><span>${esc(kidName(k))}${uah(pageFromPrice(pagesByPath[k])) ? `<small>${uah(pageFromPrice(pagesByPath[k]))}</small>` : ''}</span>${icon('arrow')}</a>`).join('')}</div></div></section>` : ''}
<section class="section${kids.length ? ' section--paper' : ''}">
  <div class="container ${toc.length >= 3 ? 'article-layout' : ''}">
    ${toc.length >= 3 ? `<aside class="toc" aria-label="Зміст"><p class="toc__t">Зміст</p><ol>${toc.map(t => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}</ol>${isUsa ? `<div class="toc__cta"><b>Підбір авто з США</b><p>${P.usa1.display}</p><a class="btn btn--sm btn--block" href="#zapys">Отримати підбір</a></div>` : `<div class="toc__cta"><b>Запис на СТО</b><p>Пн–Пт 09–19, Сб 10–18</p><a class="btn btn--sm btn--block" href="#zapys" data-book="${esc(service)}">Записатися</a></div>`}</aside>` : ''}
    <article class="prose" style="${toc.length >= 3 ? '' : 'margin-inline:auto'}">${html}</article>
  </div>
</section>
${usaCars.length ? `<section class="section section--tight"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Каталог</span><h2 class="h2">Доступні авто</h2></div><a class="btn btn--ghost btn--sm" href="${url('/ua/avto-v-nayavnosti/')}">Усі авто ${icon('arrow')}</a></div><div class="cars reveal-stagger">${usaCars.map(carCard).join('')}</div></div></section>` : ''}
${faq.length ? faqBlock(faq, { title: 'Часті запитання' }) : ''}
${relatedLinks([...new Set([...siblings, ...related])], isUsa ? 'Авто з США за марками' : isBrand ? 'Популярні послуги' : 'Схожі послуги')}
${isBrand ? brandsStrip(path) : ''}
${isUsa ? ctaBand({ source: 'usa-brand-cta', withCar: true, title: 'Підберемо авто з США під ваш бюджет', text: 'Залиште номер телефону — менеджер відділу авто з США зв’яжеться з вами та підбере варіанти на аукціонах.', button: 'Отримати підбір' }) : ctaBand({ service, source: 'service-cta', title: `${service}: запишіться — ми передзвонимо` })}`;

  const canonicalPath = duplicates[path] || path;
  const ld = [crumbsLd(trail), {
    '@context': 'https://schema.org', '@type': 'Service', name: sentence(p.h1), serviceType: isUsa ? 'Підбір і доставка авто з США' : cat ? cat.title : 'Ремонт автомобілів',
    provider: { '@type': 'AutoRepair', name: 'СТО «Гепард»', telephone: P.main.tel, address: { '@type': 'PostalAddress', streetAddress: 'вул. Льва Толстого, 63', addressLocality: 'Київ', addressCountry: 'UA' } },
    areaServed: 'Київ', ...(fromP ? { offers: { '@type': 'Offer', priceCurrency: 'UAH', price: fromP } } : {}),
  }];
  if (faq.length) ld.push(faqLd(faq));
  const firstImg = (html.match(/<img src="([^"]+)"/) || [])[1];
  return page({ title: titleFor(p), description: descFor(p, html), canonical: canonicalPath, jsonld: ld, image: firstImg ? firstImg.replace(/^(\.\.\/)+/, '') : null }, body);
};

const brandsStrip = (path) => `<section class="section section--tight"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Інші марки</span><h2 class="h2">СТО для вашої марки</h2></div></div><div class="brands">${brandsSto.map(([s, n]) => `/ua/sto-${s}-ua/` === path ? '' : `<a class="brand" href="${url('/ua/sto-' + s + '-ua/')}">${esc(n)}${icon('arrow')}</a>`).join('')}</div></div></section>`;

// ---------- services hub ----------
export const servicesHub = () => {
  const p = pagesByPath['/ua/poslugi/'];
  const total = serviceCategories.reduce((n, c) => n + c.items.length, 0);
  const trail = [HOME, ['Послуги', '/ua/poslugi/']];
  const seo = processHtml(p.blocks.filter(b => /<h2/.test(b) && strip(b).length > 250).join(''));
  const body = `
<section class="page-hero">
  <div class="container page-hero__in">
    ${crumbs(trail)}
    <div class="page-hero__grid" style="grid-template-columns:minmax(0,1fr) auto;align-items:end">
      <div>
        <span class="eyebrow">${total} ${plural(total, 'послуга', 'послуги', 'послуг')} · ${serviceCategories.length} напрямів</span>
        <h1 style="margin-top:14px">Послуги СТО «Гепард»</h1>
        <p class="lead">Повний цикл ремонтних робіт для легкових авто та позашляховиків: діагностика, ремонт, обслуговування й підбір запчастин в одному місці.</p>
        <label class="svc-search"><span class="sr-only">Пошук послуги</span>${icon('search')}<input type="search" placeholder="Знайти послугу: наприклад, «колодки» або «ГБО»" data-svc-search aria-label="Пошук послуги" autocomplete="off"></label>
      </div>
      <div style="display:grid;gap:10px"><a class="btn btn--lg" href="#zapys" data-book>Записатися ${icon('arrow')}</a><a class="btn btn--ghost" href="${url('/ua/cini-ua/')}">Прайс-лист</a></div>
    </div>
  </div>
</section>
<nav class="cat-nav" aria-label="Категорії послуг"><div class="container cat-nav__in">${serviceCategories.map(c => `<a href="#${c.id}">${esc(c.title)}</a>`).join('')}</div></nav>
<section class="section" style="padding-top:8px">
  <div class="container">
    ${serviceCategories.map(c => `<div class="svc-cat" id="${c.id}" data-title="${esc(c.title)}">
      <div class="svc-cat__head"><span class="ic">${icon(c.icon)}</span><h2>${esc(c.title)}</h2><p>${esc(c.lead)}</p><span class="count">${c.items.length} ${plural(c.items.length, 'послуга', 'послуги', 'послуг')}</span></div>
      <ul class="svc-list">${c.items.map(([k, n]) => { const pp = svcPath(k); const pr = uah(pageFromPrice(pagesByPath[pp])); return builtPaths.has(pp) ? `<li><a href="${url(pp)}"><span>${esc(n)}</span>${pr ? `<small>${pr}</small>` : ''}${icon('arrow')}</a></li>` : ''; }).join('')}</ul>
    </div>`).join('')}
    <p class="svc-empty">Нічого не знайдено. Зателефонуйте <a class="link" href="${tel('main')}">${P.main.display}</a> — підкажемо.</p>
  </div>
</section>
<section class="section section--paper">
  <div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">Ще напрями</span><h2 class="h2">Авто з США та продаж авто</h2></div></div>
    <div class="directions reveal-stagger">
      <a class="direction" href="${url('/ua/poslugi/avto-z-usa-ua/')}">${pic(U + '2025/06/avto-iz-usa-foto-1.jpg', { alt: 'Авто з США та Канади', small: true })}<b>Авто з США та Канади</b><span>Підбір, доставка, розмитнення під ключ</span>${icon('arrow')}</a>
      <a class="direction" href="${url('/ua/avto-v-nayavnosti/')}">${pic(carList()[0]?.images[0], { alt: 'Авто в наявності', small: true })}<b>Авто в наявності</b><span>Готові до продажу в Києві</span>${icon('arrow')}</a>
      <a class="direction" href="${url('/ua/akcii-ua/')}">${pic(promos[0].img, { alt: 'Акції', small: true })}<b>Акції та знижки</b><span>−20% на комплексне ТО та ГБО</span>${icon('arrow')}</a>
    </div>
  </div>
</section>
${ctaBand({ source: 'services-cta', title: 'Не знайшли потрібну послугу?', text: 'Опишіть проблему — майстер підкаже, що потрібно зробити, і запише на зручний час.' })}
${seo ? `<section class="section section--paper"><div class="container"><div class="seo-more"><div class="seo-more__body prose">${seo}</div><button class="btn btn--ghost seo-more__toggle" type="button" data-more aria-expanded="false"><span class="txt">Читати повністю</span> ${icon('chevron')}</button></div></div></section>` : ''}`;
  return page({ title: titleFor(p), description: descFor(p), canonical: '/ua/poslugi/', jsonld: [crumbsLd(trail)] }, body);
};

// ---------- prices ----------
export const pricesPage = () => {
  const p = pagesByPath['/ua/cini-ua/'];
  const trail = [HOME, ['Ціни', '/ua/cini-ua/']];
  const seo = processHtml(p.blocks.filter(b => /<h2/.test(b) && strip(b).length > 250).join(''));
  const body = `
<section class="page-hero page-hero--dark">
  <div class="container page-hero__in">
    ${crumbs(trail)}
    <div class="page-hero__grid" style="grid-template-columns:minmax(0,1fr) auto;align-items:end">
      <div>
        <span class="eyebrow">Прайс-лист</span>
        <h1 style="margin-top:14px">Ціни на послуги СТО у Києві</h1>
        <p class="lead">Чесні ціни на ремонт автомобіля: вартість основних видів робіт, встановлення та техобслуговування ГБО. Ціни вказані «від» — точну суму майстер назве після огляду.</p>
        <label class="svc-search"><span class="sr-only">Пошук у прайсі</span>${icon('search')}<input type="search" placeholder="Пошук у прайсі: «колодки», «розвал», «олія»…" data-price-search aria-label="Пошук у прайсі" autocomplete="off" style="background:#fff;color:var(--text)"></label>
      </div>
      <div style="display:grid;gap:10px"><a class="btn btn--lg" href="#zapys" data-book>Записатися ${icon('arrow')}</a><a class="btn btn--outline-light" href="${tel('main')}">${icon('phone')} ${P.main.display}</a></div>
    </div>
  </div>
</section>
<nav class="cat-nav" aria-label="Розділи прайсу"><div class="container cat-nav__in">${priceGroups.map(g => `<a href="#${g.id}">${esc(g.title)}</a>`).join('')}<a href="#gbo">Встановлення ГБО</a><a href="#gbo-to">ТО ГБО</a></div></nav>
<section class="section" style="padding-top:40px">
  <div class="container price-layout">
   <div class="price-layout__main">
    ${priceGroups.map(g => `<div class="price-cat" id="${g.id}">
      <div class="price-cat__head"><span class="ic">${icon(g.icon)}</span><h2>${esc(g.title)}</h2></div>
      <div class="table-wrap"><table class="ptable"><thead><tr><th scope="col">Послуга</th><th scope="col">Вартість від, грн</th></tr></thead><tbody>
        ${g.rows.map(r => r.sub ? `<tr class="sub"><td colspan="2">${esc(r.sub)}</td></tr>` : `<tr><td>${esc(r.name)}<button class="row-book" type="button" data-book="${esc(r.name)}">Записатися</button></td><td class="v">${esc(fmtPrice(r.value))}</td></tr>`).join('')}
      </tbody></table></div>
    </div>`).join('')}
    <div class="price-cat" id="gbo">
      <div class="price-cat__head"><span class="ic">${icon('gas')}</span><h2>Встановлення ГБО</h2></div>
      <div class="table-wrap"><table class="ptable"><thead><tr><th scope="col">Тип двигуна</th><th scope="col">Термін</th><th scope="col">Гарантія</th><th scope="col">Вартість, EUR</th></tr></thead><tbody>
        ${gboInstall.map(r => `<tr><td><b>${esc(r.cyl)}</b></td><td>${esc(r.term)}</td><td>${esc(r.warranty)}</td><td class="v">${esc(r.eur)} €</td></tr>`).join('')}
      </tbody></table></div>
    </div>
    <div class="price-cat" id="gbo-to">
      <div class="price-cat__head"><span class="ic">${icon('gas')}</span><h2>Регламентне техобслуговування ГБО</h2></div>
      <div class="table-wrap"><table class="ptable"><thead><tr><th scope="col">Послуга</th><th scope="col">Вартість від, грн</th></tr></thead><tbody>
        ${gboTo.map(r => `<tr><td>${esc(r.name)}<button class="row-book" type="button" data-book="${esc(r.name)}">Записатися</button></td><td class="v">${esc(r.value)}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="muted" style="margin-top:12px;font-size:14px">¹ — залежно від потужності автомобіля і, відповідно, використання фільтра тонкого очищення (1-2 / 2-2).</p>
    </div>
   </div>
   <aside class="price-aside" aria-label="Запис на СТО">
     <div class="price-aside__box">
       <b class="price-aside__t">Запишіться на СТО</b>
       <p>Менеджер передзвонить, уточнить список робіт і запропонує зручний час.</p>
       <a class="btn btn--block" href="#zapys" data-book="">Записатися ${icon('arrow')}</a>
       <a class="btn btn--ghost btn--block" href="${tel('main')}">${icon('phone')} ${P.main.display}</a>
       <small>Пн–Пт 09–19, Сб 10–18<br>ГБО: <a href="${tel('gbo')}">${P.gbo.display}</a></small>
     </div>
     <a class="price-aside__promo" href="${url('/ua/akcii-ua/')}"><span class="tag">Постійна акція</span><b>−20%</b><span>на комплексне ТО авто та системи ГБО — запчастини й роботи</span></a>
   </aside>
  </div>
</section>
<section class="section section--paper"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Чому «Гепард»</span><h2 class="h2">Ціна. Якість. Гарантія.</h2></div></div>${advBlock()}</div></section>
${ctaBand({ source: 'prices-cta', title: 'Дізнайтеся точну вартість для вашого авто', text: 'Ціна залежить від марки та стану авто. Залиште заявку — менеджер зорієнтує за вартістю робіт і запчастин.' })}
${seo ? `<section class="section section--paper"><div class="container"><div class="seo-more"><div class="seo-more__body prose">${seo}</div><button class="btn btn--ghost seo-more__toggle" type="button" data-more aria-expanded="false"><span class="txt">Читати повністю</span> ${icon('chevron')}</button></div></div></section>` : ''}`;
  return page({ title: 'Ціни СТО Київ — прайс-лист на ремонт і обслуговування авто | Гепард', description: 'Прайс-лист СТО «Гепард» у Києві: вартість діагностики, ТО, ремонту ходової, гальм, двигуна, сервісу рідин. Встановлення ГБО від 420 € з гарантією до 3 років.', canonical: '/ua/cini-ua/', jsonld: [crumbsLd(trail)] }, body);
};

// ---------- contacts ----------
export const contactsPage = () => {
  const [c, o] = site.locations;
  const trail = [HOME, ['Контакти', '/ua/kontakti/']];
  const body = `
<section class="page-hero">
  <div class="container page-hero__in">
    ${crumbs(trail)}
    <div style="margin-top:22px"><span class="eyebrow">Контакти</span><h1 style="margin-top:14px">Як з нами зв’язатися</h1><p class="lead">Телефонуйте, пишіть у Telegram або залиште заявку — менеджер передзвонить і запише на зручний час.</p></div>
  </div>
</section>
<section class="section section--tight">
  <div class="container locs">
    <div class="loc reveal">
      <span class="pill" data-open-status><span class="dot"></span><span class="txt">Працює за попереднім записом</span></span>
      <h3>СТО «${esc(c.name)}»</h3>
      <div class="loc__rows">
        <div class="loc__row">${icon('pin')}<div><b>Адреса</b>${esc(c.address)}, ${esc(c.city)}<br><span class="muted">${esc(c.directions)}</span></div></div>
        <div class="loc__row">${icon('clock')}<div><b>Графік роботи</b>Пн – Пт: 09:00 – 19:00<br>Сб: 10:00 – 18:00 · попередній запис</div></div>
        <div class="loc__row">${icon('phone')}<div><b>СТО</b><a href="${tel('main')}">${P.main.display}</a><br><a href="${tel('extra')}">${P.extra.display}</a></div></div>
        <div class="loc__row">${icon('gas')}<div><b>ГБО сервіс</b><a href="${tel('gbo')}">${P.gbo.display}</a></div></div>
        <div class="loc__row">${icon('ship')}<div><b>Авто з США та Канади</b><a href="${tel('usa1')}">${P.usa1.display}</a><br><a href="${tel('usa2')}">${P.usa2.display}</a></div></div>
        <div class="loc__row">${icon('mail')}<div><b>E-mail</b><a href="mailto:${site.email.service}">${site.email.service}</a> <span class="muted">— консультація, запис</span><br><a href="mailto:${site.email.info}">${site.email.info}</a> <span class="muted">— зв’язок з керівництвом, скарги</span></div></div>
      </div>
      <div class="loc__btns"><a class="btn" href="${c.mapsUrl}" target="_blank" rel="noopener">${icon('route')} Прокласти маршрут</a><a class="btn btn--ghost" href="${site.socials[0].url}" target="_blank" rel="noopener">${icon('telegram')} Telegram</a></div>
    </div>
    <div class="reveal" style="display:grid;gap:20px;align-content:start">
      ${bookingForm({ title: 'Залиште заявку', sub: 'Залиште ваші контактні дані — менеджер зв’яжеться з вами найближчим часом.', source: 'contacts', withMsg: true })}
      <div class="loc loc--off">
        <span class="pill pill--warn">${icon('info')} Тимчасово не працює</span>
        <h3>СТО «${esc(o.name)}»</h3>
        <p class="muted" style="margin-top:10px">${esc(o.address)}, ${esc(o.city)}. Звертайтесь за номером <a href="${tel('main')}"><b>${P.main.display}</b></a> або приїжджайте на вул. Льва Толстого, 63.</p>
      </div>
    </div>
  </div>
</section>
<section class="section section--paper">
  <div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">Схема проїзду</span><h2 class="h2">Як доїхати до «Гепард-Центр»</h2><p class="lead">Проїхати до сервісу можна з Солом’янської площі або з проспекту Перемоги — дивіться відео-інструкції.</p></div></div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">
      <div class="reveal">${mapBox(c)}</div>
      ${c.videos.map(v => `<div class="reveal"><div class="yt"><button type="button" data-yt="${v.id}" aria-label="Відео: ${esc(v.title)}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="play">${icon('play')}</span></button></div><p class="yt__t">${esc(v.title)}</p></div>`).join('')}
    </div>
  </div>
</section>
${faqBlock([
    { q: 'Чи потрібен попередній запис?', a: 'Так, ми працюємо за попереднім записом: Пн – Пт 09:00 – 19:00, Сб 10:00 – 18:00. Залиште заявку на сайті або зателефонуйте.' },
    { q: 'Чи працює СТО на Кільцевій дорозі?', a: 'СТО «Гепард-Окружна» (Кільцева дорога, 4б) тимчасово не працює. Чекаємо вас на вул. Льва Толстого, 63 або телефонуйте +38 095 554 99 77.' },
    { q: 'Куди звернутися щодо авто з США?', a: 'З питань підбору та купівлі авто з США та Канади телефонуйте +38 (063) 428-77-73 або +38 (095) 820-56-03.' },
  ], { title: 'Корисно знати' })}`;
  return page({ title: 'Контакти СТО «Гепард» у Києві — адреса, телефони, графік', description: 'Контакти СТО «Гепард» у Києві: вул. Льва Толстого, 63. СТО ☎ +38 (095) 554-99-77, ГБО ☎ +38 (097) 554-99-77. Пн–Пт 09:00–19:00, Сб 10:00–18:00.', canonical: '/ua/kontakti/', jsonld: [crumbsLd(trail), localBusinessLd()] }, body);
};

// ---------- promos ----------
export const promosPage = () => {
  const trail = [HOME, ['Акції', '/ua/akcii-ua/']];
  const [perm, past] = promos;
  const body = `
<section class="page-hero">
  <div class="container page-hero__in">${crumbs(trail)}
    <div style="margin-top:22px"><span class="eyebrow">Акції та знижки</span><h1 style="margin-top:14px">Акції СТО «Гепард»</h1><p class="lead">Наші менеджери розробляють найвигідніші пропозиції для вас. Слідкуйте за оновленнями в Telegram та Instagram.</p></div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="promo reveal">
      <div class="promo__body">
        <span class="tag">Постійна акція</span>
        <div class="promo__big" style="margin-top:22px">−20%</div>
        <h2 class="h3" style="margin-top:18px;color:#fff">${esc(perm.title.replace('−20% ', ''))}</h2>
        <p style="margin-top:12px;color:var(--on-dark-muted)">${esc(perm.lead)}</p>
        <div class="promo__lists">${perm.lists.map(l => `<div><h3>${esc(l.title)}</h3><ul class="checklist">${l.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>
        <div style="margin-top:30px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn--lg" href="#zapys" data-book="Технічне обслуговування (ТО)" data-book-title="Комплексне ТО зі знижкою −20%">Записатися зі знижкою ${icon('arrow')}</a></div>
      </div>
      <div class="promo__media">${pic(perm.img, { alt: perm.title })}</div>
    </div>
    <div class="section-head reveal" style="margin-top:72px"><div><span class="eyebrow">Архів</span><h2 class="h3">Завершені акції</h2></div></div>
    <div class="promo promo--past reveal">
      <div class="promo__body">
        <span class="tag tag--muted">Завершена · ${esc(past.period)}</span>
        <div class="promo__big" style="margin-top:22px">−15%</div>
        <h3 class="h3" style="margin-top:18px">${esc(past.title.replace('−15% ', ''))}</h3>
        <p class="muted" style="margin-top:12px">${esc(past.lead)}</p>
      </div>
      <div class="promo__media">${pic(past.img, { alt: past.title })}</div>
    </div>
  </div>
</section>
${ctaBand({ source: 'promo-cta', service: 'Технічне обслуговування (ТО)', title: 'Скористайтеся знижкою −20% на ТО', text: 'Залиште заявку — менеджер розповість про умови акції та запише на зручний час.' })}`;
  return page({ title: 'Акції та знижки СТО у Києві | Автосервіс «Гепард»', description: 'Акції СТО «Гепард»: постійна знижка −20% на комплексне техобслуговування авто та системи ГБО — запчастини та роботи. Запис онлайн.', canonical: '/ua/akcii-ua/', jsonld: [crumbsLd(trail)] }, body);
};

// ---------- reviews ----------
export const reviewsPage = () => {
  const trail = [HOME, ['Відгуки', '/ua/vidguki-kliientiv-ua/']];
  const body = `
<section class="page-hero"><div class="container page-hero__in">${crumbs(trail)}
  <div style="margin-top:22px"><span class="eyebrow">Відгуки клієнтів</span><h1 style="margin-top:14px">Тільки чесні відгуки наших клієнтів</h1><p class="lead">Що говорять автовласники про діагностику, ремонт і технічне обслуговування на СТО «Гепард».</p></div>
</div></section>
<section class="section"><div class="container"><div class="grid reveal-stagger" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))">${reviewCards()}</div>
  <div class="inline-cta reveal" style="margin-top:48px"><div><b>Більше правдивих відгуків — із незалежних джерел</b><span>Перегляньте відгуки про СТО «Гепард» на Google Maps.</span></div><div class="inline-cta__btns"><a class="btn" href="${site.locations[0].mapsUrl}" target="_blank" rel="noopener">Відгуки на Google Maps ${icon('arrow')}</a></div></div>
</div></section>
<section class="section section--paper"><div class="container">${advBlock()}</div></section>
${ctaBand({ source: 'reviews-cta' })}`;
  return page({ title: 'Відгуки клієнтів СТО «Гепард» у Києві', description: 'Відгуки клієнтів про роботу СТО «Гепард»: якість діагностики, ремонту та технічного обслуговування автомобілів, встановлення ГБО.', canonical: '/ua/vidguki-kliientiv-ua/', jsonld: [crumbsLd(trail)] }, body);
};

// ---------- trust ----------
export const trustPage = () => {
  const trail = [HOME, ['Нам довіряють', '/ua/nam-dovirjajut-ua/']];
  const body = `
<section class="page-hero"><div class="container page-hero__in">${crumbs(trail)}
  <div style="margin-top:22px"><span class="eyebrow">Нам довіряють</span><h1 style="margin-top:14px">Нам довіряють 10 всеукраїнських автоклубів</h1><p class="lead">А також компанії — наші постійні клієнти. Нашими головними принципами в роботі є якість та безпека.</p></div>
</div></section>
<section class="section"><div class="container">
  <h2 class="h3 reveal">Всеукраїнські автоклуби</h2>
  <div class="media-panel reveal" style="margin-top:20px">${pic(U + '2018/11/автоклубы-3.png', { alt: 'Всеукраїнські автоклуби: Civic Club, Mazda Club, Mercedes-Benz Club Ukraine, Skoda Club, Toyota Club UA, Ford Club Ukraine, Mitsubishi Ukrainian Club та інші' })}</div>
  <h2 class="h3 reveal" style="margin-top:56px">Наші постійні клієнти</h2>
  <div class="media-panel reveal" style="margin-top:20px">${pic(U + '2018/11/клиенты.png', { alt: 'Постійні клієнти СТО «Гепард» — компанії' })}</div>
  <h2 class="h3 reveal" style="margin-top:56px">Наші партнери</h2>
  <div class="logos reveal-stagger" style="margin-top:20px">${partners.map(p => `<div>${pic(U + '2018/12/' + p + '.png', { alt: p.toUpperCase() })}</div>`).join('')}</div>
</div></section>
<section class="section section--paper"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Встановлення та сервіс ГБО</span><h2 class="h2">Повний комплекс послуг з ГБО</h2><p class="lead">СТО «Гепард» надає повний комплекс послуг, пов’язаних із встановленням газобалонного обладнання та обслуговуванням автомобілів з ГБО більшості відомих брендів.</p></div><a class="btn" href="${url('/ua/poslugi/gbo-ua/')}">Встановлення ГБО ${icon('arrow')}</a></div>${advBlock()}</div></section>
${reviewsSection({ paper: false })}
${ctaBand({ source: 'trust-cta' })}`;
  return page({ title: 'Нам довіряють — автоклуби та компанії | СТО «Гепард»', description: 'Нам довіряють 10 всеукраїнських автоклубів та компанії — постійні клієнти автосервісу «Гепард» у Києві. Партнери: BRC, KME, Motul, KYB та інші.', canonical: '/ua/nam-dovirjajut-ua/', jsonld: [crumbsLd(trail)] }, body);
};

// ---------- brands (our works) ----------
export const worksPage = () => {
  const trail = [HOME, ['Марки авто', '/ua/nashi-roboti-ua/']];
  const body = `
<section class="page-hero"><div class="container page-hero__in">${crumbs(trail)}
  <div style="margin-top:22px"><span class="eyebrow">Наші роботи</span><h1 style="margin-top:14px">Марки авто, які ми обслуговуємо</h1><p class="lead">Ремонт і технічне обслуговування автомобілів провідних марок на високому рівні — легкових авто, кросоверів і позашляховиків. Оберіть марку, щоб дізнатися більше.</p></div>
</div></section>
<section class="section"><div class="container"><div class="brands reveal-stagger">${brandsSto.map(([s, n]) => `<a class="brand" href="${url('/ua/sto-' + s + '-ua/')}">${esc(n)}${icon('arrow')}</a>`).join('')}</div>
  <div class="section-head reveal" style="margin-top:72px"><div><span class="eyebrow">Профільні напрями</span><h2 class="h2">Спеціалізований сервіс</h2></div></div>
  <div class="related reveal-stagger">${['/ua/poslugi/vag-group-service-ua/', '/ua/poslugi/remont-tesla-ua/', '/ua/poslugi/remont-elektromobiliv-ua/', '/ua/poslugi/remont-turbin-ua/', '/ua/poslugi/gbo-ua/', '/ua/poslugi/avto-z-usa-ua/'].map(pp => `<a href="${url(pp)}"><span>${esc(nameOf(pp))}</span>${icon('arrow')}</a>`).join('')}</div>
</div></section>
${ctaBand({ source: 'works-cta' })}`;
  return page({ title: 'Наші роботи — марки авто, які обслуговує СТО «Гепард» у Києві', description: 'СТО «Гепард» обслуговує майже всі марки: Audi, BMW, Mercedes, Toyota, Volkswagen, Honda, Hyundai, Volvo та інші. Сертифікований сервіс, гарантія якості.', canonical: '/ua/nashi-roboti-ua/', jsonld: [crumbsLd(trail)] }, body);
};

// ---------- blog ----------
export const blogPosts = () => Object.values(pagesByPath).filter(p => p.post && !duplicates[p.path]).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
const fmtDate = (d) => d ? d.split('-').reverse().join('.') : '';
const postCard = (p, hidden = false) => {
  const text = strip(p.blocks.join(' '));
  return `<a class="post${hidden ? ' post--hidden' : ''}" href="${url(p.path)}"><div class="post__img">${pic(p.image, { alt: p.h1, small: true, sizes: '(max-width: 720px) 100vw, 400px' }) || `<div style="height:100%;display:grid;place-items:center;color:var(--line-strong)">${icon('doc')}</div>`}</div><span class="post__meta">${fmtDate(p.date)} · ${Math.max(2, Math.round(text.split(' ').length / 180))} хв читання</span><h3 class="post__t">${esc(p.h1)}</h3><p class="post__d">${esc(truncate(text.replace(p.h1, ''), 160))}</p></a>`;
};
export const blogList = () => {
  const posts = blogPosts();
  const trail = [HOME, ['Блог', '/ua/category/blog-ua/']];
  const body = `
<section class="page-hero"><div class="container page-hero__in">${crumbs(trail)}
  <div style="margin-top:22px"><span class="eyebrow">${posts.length} статей</span><h1 style="margin-top:14px">Блог автосервісу</h1><p class="lead">Корисні поради від майстрів СТО «Гепард»: діагностика несправностей, обслуговування, вибір запчастин і рідин.</p></div>
</div></section>
<section class="section"><div class="container"><div class="posts">${posts.map((p, i) => postCard(p, i >= 12)).join('')}</div>
${posts.length > 12 ? `<div style="text-align:center;margin-top:48px"><button class="btn btn--ghost btn--lg" type="button" data-load-more>Показати ще статті ${icon('chevron')}</button></div>` : ''}
</div></section>
${ctaBand({ source: 'blog-cta', title: 'Краще за статтю — огляд майстра', text: 'Помітили симптом із статті? Запишіться на діагностику — майстри знайдуть причину та нададуть рекомендації.' })}`;
  return page({ title: 'Блог автосервісу «Гепард» — корисні статті для автовласників', description: 'Блог СТО «Гепард»: поради з діагностики та ремонту, технічного обслуговування авто, вибору масел, шин і запчастин.', canonical: '/ua/category/blog-ua/', jsonld: [crumbsLd(trail)] }, body);
};

export const blogPost = (p) => {
  const trail = [HOME, ['Блог', '/ua/category/blog-ua/'], [p.h1, p.path]];
  let raw = p.blocks.join('\n').replace(/<h2>(<img[^>]*>)/g, '$1<h2>');
  const isGbo = p.path === '/ua/poslugi/gbo-ua/';
  if (isGbo && raw.indexOf('<img') > -1) raw = raw.slice(raw.indexOf('<img'));
  let html = processHtml(raw);
  // drop first image if it is the featured image
  const feat = p.image && imgSrc(p.image);
  if (feat) html = html.replace(new RegExp(`<p>\\s*<img src="${feat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>\\s*</p>|<img src="${feat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`), '');
  html = html.replace(/^\s*<h2[^>]*>[\s\S]*?<\/h2>/, (m) => strip(m).toLowerCase() === p.h1.toLowerCase() ? '' : m);
  const { html: h2, toc, faq } = structureArticle(html);
  html = insertMid(h2, inlineCta('Діагностика'), toc);
  const more = blogPosts().filter(x => x.path !== p.path).slice(0, 3);
  const words = strip(html).split(' ').length;
  const body = `
<section class="page-hero"><div class="container page-hero__in">${crumbs(trail)}
  <div style="margin-top:22px;max-width:900px"><span class="eyebrow">Блог · ${fmtDate(p.date)} · ${Math.max(2, Math.round(words / 180))} хв</span><h1 style="margin-top:14px;max-width:none">${esc(p.h1)}</h1></div>
  ${p.image && imgInfo(p.image) ? `<div class="article-hero-img">${pic(p.image, { alt: p.h1, eager: true, sizes: '(max-width: 1240px) 100vw, 1240px' })}</div>` : ''}
</div></section>
<section class="section"><div class="container article-layout article-layout--right">
  <article class="prose">${html}</article>
  <aside class="toc" aria-label="Зміст">${toc.length >= 3 ? `<p class="toc__t">Зміст статті</p><ol>${toc.map(t => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}</ol>` : ''}<div class="toc__cta"><b>Потрібна допомога майстра?</b><p>Діагностика на СТО «Гепард» — знайдемо причину та підкажемо рішення.</p><a class="btn btn--sm btn--block" href="#zapys" data-book="Діагностика">Записатися</a></div></aside>
</div></section>
${faq.length ? faqBlock(faq, { title: 'Часті запитання' }) : ''}
<section class="section section--paper"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Читайте також</span><h2 class="h2">Інші статті</h2></div><a class="link" href="${url('/ua/category/blog-ua/')}">Усі статті ${icon('arrow')}</a></div><div class="posts">${more.map(x => postCard(x)).join('')}</div></div></section>
${ctaBand({ source: 'post-cta', service: 'Діагностика' })}`;
  const ld = [crumbsLd(trail), { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.h1, datePublished: p.date, author: { '@type': 'Organization', name: 'СТО «Гепард»' }, publisher: { '@type': 'Organization', name: 'GEPARD AutoHub' }, image: p.image ? site.domain + '/' + (imgSrc(p.image) || '').replace(/^(\.\.\/)+/, '') : undefined, mainEntityOfPage: site.domain + p.path }];
  if (faq.length) ld.push(faqLd(faq));
  return page({ title: titleFor(p), description: descFor(p, html), canonical: p.path, jsonld: ld, image: feat ? feat.replace(/^(\.\.\/)+/, '') : null }, body);
};
