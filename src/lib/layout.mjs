import fs from 'node:fs';
import path from 'node:path';
import { ROOT, url, asset, esc, current, imgSrc, pagesByPath, pageFromPrice, uah, builtPaths } from './core.mjs';
import { icon } from './icons.mjs';
import { site, serviceCategories, advantages, reviews } from '../data/site.mjs';

const markPath = fs.readFileSync(path.join(ROOT, 'src/data/mark-path.txt'), 'utf8').trim();
export const markSvg = (cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 100.4 61.8" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${markPath}"/></svg>`;
export const logo = () => `<a class="logo" href="${url('/ua/')}" aria-label="GEPARD AutoHub — на головну">${markSvg()}<span class="logo__text"><span class="logo__name">GEPARD</span><span class="logo__sub">AutoHub · СТО</span></span></a>`;

const P = site.phones;
export const tel = (k) => `tel:${P[k].tel}`;

// ---- service lookup ----
export const svcPath = (key) => `/ua/poslugi/${key}/`;
export const svcIndex = {};
serviceCategories.forEach(c => c.items.forEach(([k, name]) => { svcIndex[svcPath(k)] = { cat: c, name }; }));

// ---- booking form ----
export const serviceOptions = (selected = '') => {
  const opts = ['Діагностика', 'Технічне обслуговування (ТО)', 'Ремонт двигуна', 'Ходова та підвіска', 'Гальмівна система', 'Рульове управління', 'Трансмісія / КПП', 'Кондиціонер та опалення', 'Автоелектрика', 'Встановлення / сервіс ГБО', 'Шиномонтаж', 'Ремонт електромобіля / гібрида', 'Авто з США та Канади', 'Інше / не знаю, що зламалось'];
  if (selected && !opts.includes(selected)) opts.unshift(selected);
  return `<option value="">Оберіть послугу</option>` + opts.map(o => `<option${o === selected ? ' selected' : ''}>${esc(o)}</option>`).join('');
};
let formId = 0;
export const bookingForm = ({ title = 'Запис на СТО в 1 клік', sub = 'Залиште номер — менеджер передзвонить, щоб уточнити список робіт і підібрати зручний для вас час.', service = '', source = 'booking', withCar = false, withMsg = false, button = 'Записатися на СТО', cls = '' } = {}) => {
  const id = 'f' + (++formId);
  return `<div class="book-card ${cls}">
  <h2 class="book-card__title">${esc(title)}</h2>
  <p class="book-card__sub">${esc(sub)}</p>
  <form class="form" data-lead="${source}" novalidate>
    <div class="field"><label for="${id}n">Ваше ім’я</label><input id="${id}n" name="name" autocomplete="name" required placeholder="Як до вас звертатися"><span class="field__err">Вкажіть ім’я</span></div>
    <div class="field"><label for="${id}p">Телефон</label><input id="${id}p" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+38 (0__) ___-__-__"><span class="field__err">Вкажіть номер повністю: +38 (0XX) XXX-XX-XX</span></div>
    ${withCar ? `<div class="field"><label for="${id}c">Бажане авто</label><input id="${id}c" name="car" placeholder="Марка, модель, рік, бюджет"></div>` : `<div class="field"><label for="${id}s">Послуга</label><select id="${id}s" name="service">${serviceOptions(service)}</select></div>`}
    ${withMsg ? `<div class="field"><label for="${id}m">Коментар (необов’язково)</label><textarea id="${id}m" name="message" placeholder="Що турбує в роботі авто?"></textarea></div>` : ''}
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn btn--lg btn--block" type="submit">${esc(button)} ${icon('arrow')}</button>
    <p class="form__note">${icon('shield')}<span>Передзвонюємо в робочий час: Пн–Пт 09–19, Сб 10–18.</span></p>
  </form>
  <div class="form-success" role="status" aria-live="polite">
    <div class="ok">${icon('check')}</div>
    <h3>Дякуємо, заявку прийнято!</h3>
    <p>Менеджер передзвонить найближчим часом. Якщо питання термінове — телефонуйте <a href="${tel('main')}"><b>${P.main.display}</b></a></p>
  </div>
</div>`;
};

// ---- head ----
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
export const head = ({ title, description, canonical, image, jsonld = [], noindex = false }) => {
  const ogImg = image ? (site.domain + '/' + image) : site.domain + '/assets/img/og.jpg';
  return `<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${site.domain}${canonical}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#0c0f0d">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="GEPARD AutoHub">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${site.domain}${canonical}">
<meta property="og:image" content="${esc(ogImg)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${asset('img/favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${asset('img/favicon-32.png')}" sizes="32x32">
<link rel="apple-touch-icon" href="${asset('img/favicon-180.png')}">
<link rel="manifest" href="${asset('site.webmanifest')}">
<link rel="preload" href="${asset('fonts/manrope-cyrillic.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${asset('fonts/unbounded-cyrillic.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('css/fonts.css')}">
<link rel="stylesheet" href="${asset('css/main.css')}?v=${BUILD_VERSION}">
${jsonld.map(ld).join('\n')}
<script async src="https://www.googletagmanager.com/gtag/js?id=${site.gaId}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${site.gaId}');</script>
</head>`;
};
export const BUILD_VERSION = Date.now().toString(36);

// ---- header ----
const navActive = (prefixes) => prefixes.some(p => current().startsWith(p)) ? ' is-active' : '';
const megaMenu = () => `<div class="dropdown mega" role="menu">
  <div class="mega__in container">
    <div class="mega__cats">
      ${serviceCategories.map(c => `<a href="${url('/ua/poslugi/#' + c.id)}"><span class="ic">${icon(c.icon)}</span><span>${esc(c.title)}<small>${c.items.length} ${plural(c.items.length, 'послуга', 'послуги', 'послуг')}</small></span></a>`).join('')}
    </div>
    <div class="mega__aside">
      <span class="eyebrow">Не знаєте, що зламалось?</span>
      <p class="h4">Почніть з діагностики</p>
      <p>Майстри огляднуть авто на підйомнику та нададуть перелік рекомендацій щодо ремонту.</p>
      <a class="btn btn--sm" href="${url('/ua/poslugi/kompjuterna-diagnostika-avto-ua/')}">Комп’ютерна діагностика ${icon('arrow')}</a>
      <a class="link mega__all" href="${url('/ua/poslugi/')}">Усі послуги ${icon('arrow')}</a>
    </div>
  </div>
</div>`;
export const plural = (n, one, few, many) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? one : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? few : many); };

export const header = () => `
<a class="skip-link" href="#main">Перейти до змісту</a>
<div class="topbar">
  <div class="container topbar__in">
    <span class="topbar__item">${icon('pin')}<a href="${url('/ua/kontakti/')}">Київ, вул. Льва Толстого, 63</a></span>
    <span class="topbar__item topbar__hide-md">${icon('clock')}Пн–Пт 09–19, Сб 10–18</span>
    <span class="topbar__item topbar__status" data-open-status><span class="dot"></span><span class="txt">Працюємо за попереднім записом</span></span>
    <span class="topbar__sep"></span>
    <span class="topbar__item topbar__closed topbar__hide-md">${icon('info')}СТО на Кільцевій, 4б тимчасово не працює</span>
    <span class="topbar__social">${site.socials.map(s => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.label}">${icon(s.id)}</a>`).join('')}</span>
  </div>
</div>
<header class="header">
  <div class="container header__in">
    ${logo()}
    <nav class="nav" aria-label="Головне меню">
      <ul class="nav__list">
        <li class="nav__item has-dd"><a class="nav__link${navActive(['/ua/poslugi/'])}" href="${url('/ua/poslugi/')}" aria-haspopup="true" aria-expanded="false">Послуги ${icon('chevron')}</a>${megaMenu()}</li>
        <li class="nav__item"><a class="nav__link${navActive(['/ua/cini-ua/'])}" href="${url('/ua/cini-ua/')}">Ціни</a></li>
        <li class="nav__item has-dd"><a class="nav__link${navActive(['/ua/poslugi/avto-z-usa-ua/', '/ua/avto-v-', '/ua/avtomobili/'])}" href="${url('/ua/poslugi/avto-z-usa-ua/')}" aria-haspopup="true" aria-expanded="false">Авто з США ${icon('chevron')}</a>
          <div class="dropdown" role="menu">
            <a href="${url('/ua/poslugi/avto-z-usa-ua/')}">${icon('ship')}<span>Авто з США та Канади<small>Підбір, доставка, розмитнення під ключ</small></span></a>
            <a href="${url('/ua/avto-v-nayavnosti/')}">${icon('key')}<span>Авто в наявності<small>Готові до продажу в Києві</small></span></a>
            <a href="${url('/ua/avto-v-dorozi/')}">${icon('route')}<span>Авто в дорозі<small>Вже прямують до України</small></span></a>
          </div></li>
        <li class="nav__item"><a class="nav__link${navActive(['/ua/akcii-ua/'])}" href="${url('/ua/akcii-ua/')}">Акції</a></li>
        <li class="nav__item has-dd"><a class="nav__link${navActive(['/ua/vidguki', '/ua/nam-dov', '/ua/nashi-rob', '/ua/category/'])}" href="${url('/ua/vidguki-kliientiv-ua/')}" aria-haspopup="true" aria-expanded="false">Про нас ${icon('chevron')}</a>
          <div class="dropdown" role="menu">
            <a href="${url('/ua/vidguki-kliientiv-ua/')}">${icon('star')}<span>Відгуки клієнтів</span></a>
            <a href="${url('/ua/nam-dovirjajut-ua/')}">${icon('club')}<span>Нам довіряють</span></a>
            <a href="${url('/ua/nashi-roboti-ua/')}">${icon('car')}<span>Марки, які ми обслуговуємо</span></a>
            <a href="${url('/ua/category/blog-ua/')}">${icon('doc')}<span>Блог</span></a>
          </div></li>
        <li class="nav__item"><a class="nav__link${navActive(['/ua/kontakti/'])}" href="${url('/ua/kontakti/')}">Контакти</a></li>
      </ul>
    </nav>
    <div class="header__actions">
      <div class="header__phone"><a href="${tel('main')}">${P.main.display}</a><small>СТО · ГБО: <a href="${tel('gbo')}" style="font-size:12px;font-weight:700">${P.gbo.display}</a></small></div>
      <a class="btn btn--sm btn--book" href="#zapys" data-book>Записатися</a>
      <a class="icon-btn" href="${tel('main')}" aria-label="Подзвонити ${P.main.display}">${icon('phone')}</a>
      <button class="icon-btn" type="button" data-drawer-open aria-label="Відкрити меню" aria-controls="drawer">${icon('menu')}</button>
    </div>
  </div>
</header>`;

export const drawer = () => `
<div class="drawer" id="drawer" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Меню">
  <div class="drawer__backdrop" data-drawer-close></div>
  <div class="drawer__panel">
    <div class="drawer__head">${logo()}<button class="icon-btn drawer__close" style="display:grid" type="button" data-drawer-close aria-label="Закрити меню">${icon('close')}</button></div>
    <div class="drawer__body">
      <details><summary>Послуги ${icon('chevron')}</summary><div class="sub"><a href="${url('/ua/poslugi/')}"><b>Усі послуги</b></a>${serviceCategories.map(c => `<a href="${url('/ua/poslugi/#' + c.id)}">${esc(c.title)}</a>`).join('')}</div></details>
      <a href="${url('/ua/cini-ua/')}">Ціни ${icon('arrow')}</a>
      <details><summary>Авто з США ${icon('chevron')}</summary><div class="sub"><a href="${url('/ua/poslugi/avto-z-usa-ua/')}">Авто з США та Канади</a><a href="${url('/ua/avto-v-nayavnosti/')}">Авто в наявності</a><a href="${url('/ua/avto-v-dorozi/')}">Авто в дорозі</a></div></details>
      <a href="${url('/ua/akcii-ua/')}">Акції ${icon('arrow')}</a>
      <details><summary>Про нас ${icon('chevron')}</summary><div class="sub"><a href="${url('/ua/vidguki-kliientiv-ua/')}">Відгуки</a><a href="${url('/ua/nam-dovirjajut-ua/')}">Нам довіряють</a><a href="${url('/ua/nashi-roboti-ua/')}">Марки авто</a><a href="${url('/ua/category/blog-ua/')}">Блог</a></div></details>
      <a href="${url('/ua/kontakti/')}">Контакти ${icon('arrow')}</a>
      <div style="padding:18px 0 0;display:grid;gap:6px;font-size:14.5px;color:var(--muted)">
        <span>${icon('pin')} вул. Льва Толстого, 63, Київ</span>
        <span>Пн–Пт 09:00–19:00, Сб 10:00–18:00</span>
      </div>
    </div>
    <div class="drawer__foot">
      <a class="btn btn--block" href="#zapys" data-book>Записатися на СТО ${icon('arrow')}</a>
      <a class="btn btn--ghost btn--block" href="${tel('main')}">${icon('phone')} ${P.main.display}</a>
    </div>
  </div>
</div>`;

export const modal = () => `
<div class="modal" id="book-modal" role="dialog" aria-modal="true" aria-labelledby="book-modal-t">
  <div class="modal__backdrop" data-modal-close></div>
  <div class="modal__dialog">
    <button class="modal__close" type="button" data-modal-close aria-label="Закрити">${icon('close')}</button>
    ${bookingForm({ source: 'modal' }).replace('class="book-card__title"', 'class="book-card__title" id="book-modal-t"')}
  </div>
</div>`;

const isUsaContext = () => /^\/ua\/(poslugi\/avto-z-usa-ua\/|avtomobili\/|avto-v-)/.test(current());
export const actionbar = () => `
<div class="actionbar" role="region" aria-label="Швидкі дії">
  <a class="btn btn--ghost" href="${tel(isUsaContext() ? 'usa1' : 'main')}" aria-label="Подзвонити">${icon('phone')}</a>
  <a class="btn btn--ghost" href="${site.socials[0].url}" target="_blank" rel="noopener" aria-label="Написати в Telegram">${icon('telegram')}</a>
  ${isUsaContext() ? `<a class="btn" href="#zapys">Підібрати авто ${icon('arrow')}</a>` : `<a class="btn" href="#zapys" data-book>Записатися ${icon('arrow')}</a>`}
</div>`;

export const footer = () => `
<footer class="footer">
  <div class="container">
    <div class="footer__grid">
      <div>
        ${logo()}
        <p class="footer__about">Чесний автосервіс у Києві: діагностика, ремонт і обслуговування авто з гарантією, встановлення ГБО, ремонт електромобілів та авто з США під ключ.</p>
        <div class="footer__social">${site.socials.map(s => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.label}">${icon(s.id)}</a>`).join('')}</div>
      </div>
      <div>
        <h3>Послуги</h3>
        <ul>
          ${serviceCategories.slice(0, 8).map(c => `<li><a href="${url('/ua/poslugi/#' + c.id)}">${esc(c.title)}</a></li>`).join('')}
          <li><a href="${url('/ua/poslugi/')}"><b style="color:#fff">Усі послуги →</b></a></li>
        </ul>
      </div>
      <div>
        <h3>Компанія</h3>
        <ul>
          <li><a href="${url('/ua/cini-ua/')}">Прайс СТО</a></li>
          <li><a href="${url('/ua/akcii-ua/')}">Акції</a></li>
          <li><a href="${url('/ua/poslugi/avto-z-usa-ua/')}">Авто з США та Канади</a></li>
          <li><a href="${url('/ua/avto-v-nayavnosti/')}">Авто в наявності</a></li>
          <li><a href="${url('/ua/vidguki-kliientiv-ua/')}">Відгуки</a></li>
          <li><a href="${url('/ua/nam-dovirjajut-ua/')}">Нам довіряють</a></li>
          <li><a href="${url('/ua/nashi-roboti-ua/')}">Марки авто</a></li>
          <li><a href="${url('/ua/category/blog-ua/')}">Блог</a></li>
          <li><a href="${url('/ua/kontakti/')}">Контакти</a></li>
        </ul>
      </div>
      <div class="footer__contact">
        <h3>Контакти</h3>
        <ul>
          <li><a href="${tel('main')}"><b>${P.main.display}</b></a>СТО</li>
          <li><a href="${tel('gbo')}"><b>${P.gbo.display}</b></a>ГБО сервіс</li>
          <li><a href="${tel('usa1')}"><b>${P.usa1.display}</b></a>Авто з США</li>
          <li><a href="mailto:${site.email.service}">${site.email.service}</a></li>
          <li>вул. Льва Толстого, 63, Київ<br>Пн–Пт 09:00–19:00, Сб 10:00–18:00</li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© ${new Date().getFullYear()} GEPARD AutoHub. СТО «Гепард», Київ.</span>
      <span>Ціна · Якість · Гарантія</span>
    </div>
  </div>
</footer>`;

export const lightbox = () => `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Перегляд фото"><button class="lightbox__close" type="button" aria-label="Закрити">${icon('close')}</button><button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Попереднє фото">${icon('arrow', 'flip')}</button><img alt=""><button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Наступне фото">${icon('arrow')}</button><span class="lightbox__count"></span></div>`;

export const page = (meta, body, { gallery = false } = {}) => `${head(meta)}
<body>
${header()}
<main id="main">
${body}
</main>
${footer()}
${drawer()}
${modal()}
${actionbar()}
${gallery ? lightbox() : ''}
<script src="${asset('js/config.js')}?v=${BUILD_VERSION}"></script>
<script src="${asset('js/main.js')}?v=${BUILD_VERSION}" defer></script>
</body>
</html>`;

// ---- shared sections ----
export const crumbs = (items) => `<nav aria-label="Навігація"><ol class="crumbs">${items.map((it, i) => `<li>${i < items.length - 1 && it[1] ? `<a href="${url(it[1])}">${esc(it[0])}</a>` : `<span aria-current="page">${esc(it[0])}</span>`}</li>`).join('')}</ol></nav>`;
export const crumbsLd = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: site.domain + (it[1] || current()) })) });

export const faqBlock = (items, { title = 'Відповіді на запитання', lead = '', dark = false } = {}) => !items.length ? '' : `
<section class="section${dark ? ' section--dark' : ''}">
  <div class="container faq-layout">
    <div class="reveal">
      <span class="eyebrow">FAQ</span>
      <h2 class="h2" style="margin-top:14px">${esc(title)}</h2>
      ${lead ? `<p class="lead" style="margin-top:14px">${lead}</p>` : ''}
      <div style="margin-top:28px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#zapys" data-book>Поставити питання майстру</a></div>
    </div>
    <div class="faq reveal-stagger">
      ${items.map((f, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(f.q)}<span class="pm" aria-hidden="true"></span></summary><div class="faq__a">${/<p|<ul|<ol/.test(f.a) ? f.a : `<p>${f.a}</p>`}</div></details>`).join('')}
    </div>
  </div>
</section>`;
export const faqLd = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } })) });

export const ctaBand = ({ title = 'Запишіться на СТО — ми передзвонимо', text = 'Залиште номер телефону: менеджер уточнить список робіт, підкаже орієнтовну вартість і запропонує зручний час візиту.', service = '', source = 'cta', withCar = false, button } = {}) => `
<section class="section cta-band" id="zapys">
  <div class="container cta-band__in">
    <div class="reveal">
      <span class="eyebrow" style="color:#fff">Запис онлайн</span>
      <h2 class="h2" style="margin-top:14px">${esc(title)}</h2>
      <p>${esc(text)}</p>
      <div class="cta-band__phones">
        ${withCar ? `<a href="${tel('usa1')}">${icon('phone')}<span><small>Авто з США</small>${P.usa1.display}</span></a>
        <a href="${tel('usa2')}">${icon('phone')}<span><small>Авто з США</small>${P.usa2.display}</span></a>` : `<a href="${tel('main')}">${icon('phone')}<span><small>СТО</small>${P.main.display}</span></a>
        <a href="${tel('gbo')}">${icon('phone')}<span><small>ГБО</small>${P.gbo.display}</span></a>`}
      </div>
    </div>
    <div class="reveal">${bookingForm({ title: withCar ? 'Підібрати авто з США' : 'Запис на СТО в 1 клік', service, source, withCar, button: button || (withCar ? 'Отримати підбір' : 'Записатися на СТО'), sub: withCar ? 'Вкажіть бажані параметри — ми підберемо варіанти на аукціонах США та Канади.' : 'Менеджер передзвонить для уточнення списку робіт у зручний для вас час.' })}</div>
  </div>
</section>`;

export const advBlock = () => `<div class="adv reveal-stagger">${advantages.map(a => `<div class="adv__item"><span class="ic">${icon(a.icon)}</span><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></div>`).join('')}</div>`;

export const reviewCards = () => reviews.map(r => `<article class="review"><div class="review__stars" aria-label="Оцінка 5 з 5">${icon('star').repeat(5)}</div><p class="review__text">${esc(r.text)}</p><div class="review__who"><span class="review__av" aria-hidden="true">${esc(r.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><span>${esc(r.name)}<small>Клієнт СТО «Гепард»</small></span></div></article>`).join('');

export const reviewsSection = ({ paper = true } = {}) => `
<section class="section${paper ? ' section--paper' : ''}">
  <div class="container">
    <div class="section-head reveal">
      <div><span class="eyebrow">Відгуки</span><h2 class="h2">Що кажуть клієнти</h2><p class="lead">Тільки чесні відгуки наших клієнтів — про швидкість, якість і адекватні ціни.</p></div>
      <div class="slider__nav"><button class="slider__btn" type="button" data-prev aria-label="Попередній відгук">${icon('arrow', 'flip')}</button><button class="slider__btn" type="button" data-next aria-label="Наступний відгук">${icon('arrow')}</button></div>
    </div>
    <div class="slider reveal" data-slider><div class="slider__track">${reviewCards()}</div></div>
    <div style="margin-top:28px"><a class="link" href="${url('/ua/vidguki-kliientiv-ua/')}">Усі відгуки ${icon('arrow')}</a></div>
  </div>
</section>`;

export const relatedLinks = (paths, title = 'Схожі послуги') => {
  const items = paths.filter(p => builtPaths.has(p) && p !== current());
  if (!items.length) return '';
  return `<section class="section section--tight section--paper"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Також цікавить</span><h2 class="h2">${esc(title)}</h2></div></div><div class="related reveal-stagger">${items.slice(0, 9).map(p => {
    const info = svcIndex[p]; const pg = pagesByPath[p];
    const name = info ? info.name : (pg ? pg.h1 : p);
    const price = uah(pageFromPrice(pg));
    return `<a href="${url(p)}"><span>${esc(name)}${price ? `<small>${price}</small>` : ''}</span>${icon('arrow')}</a>`;
  }).join('')}</div></div></section>`;
};
