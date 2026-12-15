import { url, esc, pic, pagesByPath, imgSrc, processHtml, strip, truncate } from './core.mjs';
import { icon } from './icons.mjs';
import { site, usaBrands } from '../data/site.mjs';
import { page, bookingForm, ctaBand, faqBlock, faqLd, crumbs, crumbsLd, tel } from './layout.mjs';
import { carList, carCard } from './shared.mjs';

const U = 'https://gepard.org.ua/wp-content/uploads/';
const P = site.phones;
const HOME = ['Головна', '/ua/'];

const usaFaq = [
  { q: 'Чому варто купувати авто з США та Канади?', a: 'Автомобілі з США та Канади часто мають менший пробіг, перебувають у хорошому технічному стані та коштують дешевше порівняно з аналогічними моделями на інших ринках. Крім того, у США та Канаді представлений великий вибір моделей, включно з рідкісними комплектаціями.' },
  { q: 'Які аукціони найпопулярніші для купівлі авто з США та Канади?', a: 'Copart — найбільший, пропонує автомобілі як з пошкодженнями, так і без них; IAAI спеціалізується на страхових автомобілях; Manheim — закритий аукціон для дилерів, доступ до якого можливий через посередників; а також канадські майданчики з продажу автомобілів.' },
  { q: 'Скільки коштує доставка авто з США та Канади?', a: 'Вартість залежить від відстані до порту (від $500 до $1500), морського перевезення (приблизно $1000–$2000 залежно від порту призначення) та митних зборів, які розраховуються на основі об’єму двигуна, року випуску та вартості автомобіля.' },
  { q: 'Які ризики при купівлі авто з США та Канади?', a: 'Приховані пошкодження, не вказані у звітах, непередбачені витрати на ремонт, затримки в доставці та помилки в документах. Щоб мінімізувати ризики, рекомендується працювати з перевіреними посередниками та ретельно перевіряти автомобіль перед купівлею.' },
];

const usaPhones = () => `<div class="loc__row" style="margin-top:22px">${icon('phone')}<div><b>Відділ авто з США</b><a href="${tel('usa1')}">${P.usa1.display}</a><br><a href="${tel('usa2')}">${P.usa2.display}</a></div></div>`;

export const usaPage = () => {
  const p = pagesByPath['/ua/poslugi/avto-z-usa-ua/'];
  const trail = [HOME, ['Послуги', '/ua/poslugi/'], ['Авто з США та Канади', '/ua/poslugi/avto-z-usa-ua/']];
  const cars = carList();
  const body = `
<section class="page-hero page-hero--media">
  <div class="page-hero__bg">${pic(U + '2025/06/avto-iz-usa-foto-1.jpg', { alt: '', eager: true })}</div>
  <div class="container page-hero__in">
    ${crumbs(trail)}
    <div class="page-hero__grid" style="grid-template-columns:minmax(0,1fr) 420px">
      <div>
        <div class="chips" style="gap:6px"><span class="tag">Авто, яким довіряють</span><span class="tag tag--dark">Ціна нижча за ринкову</span></div>
        <h1 style="margin-top:20px">Авто з США та Канади під ключ</h1>
        <p class="lead">Підбір, доставка, розмитнення та супровід авто з США та Канади. Ремонт і адаптація — на власному СТО «Гепард» у Києві. Кредит + trade-in: викуп та продаж.</p>
        <div class="page-hero__ctas"><a class="btn btn--lg" href="${url('/ua/avto-v-nayavnosti/')}">Авто в наявності ${icon('arrow')}</a><a class="btn btn--lg btn--outline-light" href="${tel('usa1')}">${icon('phone')} ${P.usa1.display}</a></div>
        <div class="page-hero__points"><span>${icon('check')}Аукціони Copart, IAAI, Manheim</span><span>${icon('check')}Власні СТО</span><span>${icon('check')}Кредит + trade-in</span></div>
      </div>
      ${bookingForm({ title: 'Підібрати авто з США', sub: 'Вкажіть марку, модель, рік і бюджет — ми підберемо варіанти на аукціонах США та Канади.', source: 'usa-hero', withCar: true, button: 'Отримати підбір' })}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">Що ми робимо</span><h2 class="h2">Повний супровід — від аукціону до ключів у Києві</h2></div></div>
    <div class="adv reveal-stagger" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))">
      ${[
        ['search', 'Підбір авто', 'Допоможемо обрати автомобіль на аукціонах США та Канади з урахуванням бюджету й побажань.'],
        ['ship', 'Доставка в Україну', 'Транспортування з аукціону до порту, морське перевезення та доставка до Києва.'],
        ['doc', 'Розмитнення', 'Допомога з митним оформленням і точний розрахунок усіх платежів.'],
        ['key', 'Під ключ', 'Від вибору машини на аукціоні до передачі ключів. Є розмитнені авто в наявності.'],
        ['wrench', 'Ремонт і адаптація', 'Діагностика, ремонт і адаптація американських авто до українських стандартів на СТО «Гепард».'],
      ].map(([i, t, d]) => `<div class="adv__item"><span class="ic">${icon(i)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section section--dark">
  <div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">Каталог</span><h2 class="h2">Авто в наявності та в дорозі</h2><p class="lead">Фото, опис і актуальна ціна кожного авто. Готові до будь-яких перевірок.</p></div>
      <div class="chips"><a class="btn btn--outline-light btn--sm" href="${url('/ua/avto-v-nayavnosti/')}">В наявності</a><a class="btn btn--outline-light btn--sm" href="${url('/ua/avto-v-dorozi/')}">В дорозі</a></div></div>
    <div class="cars reveal-stagger">${cars.slice(0, 6).map(carCard).join('')}</div>
  </div>
</section>

<section class="section">
  <div class="container split">
    <div class="reveal">
      <span class="eyebrow">Вартість</span>
      <h2 class="h2" style="margin-top:14px">Скільки коштує пригнати авто з США та Канади?</h2>
      <p class="lead" style="margin-top:14px">Вартість пригону залежить від кількох факторів:</p>
      <ul class="checklist" style="margin-top:20px">
        <li>Ціна автомобіля на аукціоні</li><li>Аукціонні збори</li><li>Вартість доставки (в середньому $1500–$3000)</li><li>Митні збори та податки (розраховуються за калькулятором розмитнення)</li><li>Послуги СТО з адаптації та ремонту</li>
      </ul>
    </div>
    <div class="reveal">
      <div class="book-card" style="box-shadow:var(--shadow)">
        <span class="eyebrow">Приклад</span>
        <p style="font-family:var(--f-display);font-weight:600;font-size:clamp(34px,4vw,48px);line-height:1.05;margin-top:14px">$10 000 – $25 000</p>
        <p class="muted" style="margin-top:14px">Пригін авто з урахуванням усіх витрат (доставка, розмитнення, послуги) для популярних моделей — Ford, Tesla, Toyota або Jeep — залежно від моделі та стану.</p>
        <a class="btn btn--block" style="margin-top:22px" href="#zapys" data-book="Авто з США та Канади" data-book-title="Розрахувати вартість авто з США">Розрахувати для свого авто ${icon('arrow')}</a>
      </div>
    </div>
  </div>
</section>

<section class="section section--paper">
  <div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">Як замовити</span><h2 class="h2">5 кроків до авто мрії</h2></div></div>
    <div class="steps reveal-stagger" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))">
      <div class="step"><h3>Звернення</h3><p>Зв’яжіться з нами через сайт або за телефоном.</p></div>
      <div class="step"><h3>Параметри</h3><p>Вкажіть марку, модель, рік і бюджет.</p></div>
      <div class="step"><h3>Підбір</h3><p>Підберемо варіанти на аукціонах США та Канади, надамо каталог і ціни.</p></div>
      <div class="step"><h3>Купівля та доставка</h3><p>Після узгодження організуємо покупку, доставку та розмитнення.</p></div>
      <div class="step"><h3>Ключі у Києві</h3><p>Отримайте своє авто з США та Канади під ключ.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">Переваги</span><h2 class="h2">Чому GEPARD AutoHub</h2><p class="lead">СТО «Гепард» — не лише сервісний центр, а й надійний партнер для покупки авто з Америки та Канади.</p></div></div>
    <div class="adv reveal-stagger">
      ${[['shield', 'Прозорість', 'Повна інформація про вартість доставки, розмитнення та додаткових послуг.'], ['badge', 'Досвід', 'Багаторічний досвід роботи з аукціонами та пригоном авто в Україну.'], ['key', 'Авто в наявності', 'Розмитнені авто в Києві, готові до продажу — заберіть у найкоротші терміни.'], ['club', 'Індивідуальний підхід', 'Враховуємо всі побажання — від моделі та комплектації до бюджету.']].map(([i, t, d]) => `<div class="adv__item"><span class="ic">${icon(i)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}
    </div>
    <h3 class="h4" style="margin:48px 0 16px">Популярні марки з США</h3>
    <div class="brands">${usaBrands.map(([s, n]) => `<a class="brand" href="${url(`/ua/poslugi/avto-z-usa-ua/${s}-ua/`)}">${n} з США${icon('arrow')}</a>`).join('')}</div>
  </div>
</section>
${faqBlock(usaFaq, { title: 'Авто з США та Канади: запитання', dark: false })}
${ctaBand({ source: 'usa-cta', withCar: true, title: 'Підберемо авто з США під ваш бюджет', text: 'Телефонуйте або залишайте заявку на сайті. СТО «Гепард» — ваш ключ до автомобіля мрії з США та Канади на дорогах України!' })}`;
  return page({ title: 'Авто з США та Канади під ключ — купити в Києві | GEPARD AutoHub', description: 'Купити авто з США та Канади під ключ у Києві: підбір на аукціонах Copart, IAAI, Manheim, доставка, розмитнення, ремонт на власному СТО. Авто в наявності.', canonical: '/ua/poslugi/avto-z-usa-ua/', jsonld: [crumbsLd(trail), faqLd(usaFaq)] }, body);
};

export const carsListPage = (path) => {
  const transit = path === '/ua/avto-v-dorozi/';
  const title = transit ? 'Авто в дорозі' : 'Авто в наявності';
  const trail = [HOME, ['Авто з США', '/ua/poslugi/avto-z-usa-ua/'], [title, path]];
  const all = carList();
  const body = `
<section class="page-hero page-hero--dark"><div class="container page-hero__in">${crumbs(trail)}
  <div class="page-hero__grid" style="grid-template-columns:minmax(0,1fr) auto;align-items:end">
    <div><span class="eyebrow">GEPARD AutoHub</span><h1 style="margin-top:14px">${title}</h1><p class="lead">${transit ? 'Автомобілі, що вже прямують до України: фото, опис, актуальна ціна та деталі доставки кожного авто.' : 'Автомобілі в наявності: фотографії, детальний опис та актуальна ціна кожного авто. Готові до будь-яких перевірок.'}</p></div>
    <div style="display:grid;gap:10px"><a class="btn btn--lg" href="#zapys" data-book="Авто з США та Канади" data-book-title="Підібрати авто з США">Підібрати авто ${icon('arrow')}</a><a class="btn btn--outline-light" href="${tel('usa1')}">${icon('phone')} ${P.usa1.display}</a></div>
  </div>
</div></section>
<section class="section"><div class="container">
  <div class="filter-bar" role="group" aria-label="Фільтр авто"><button type="button" data-filter="all" aria-pressed="${transit ? 'false' : 'false'}">Усі (${all.length})</button><button type="button" data-filter="stock" aria-pressed="${!transit}">В наявності (${all.filter(c => !c.inTransit).length})</button><button type="button" data-filter="transit" aria-pressed="${transit}">В дорозі (${all.filter(c => c.inTransit).length})</button></div>
  <div class="cars">${all.map(c => carCard(c).replace('<a class="car"', `<a class="car"${(transit ? !c.inTransit : c.inTransit) ? ' hidden' : ''}`)).join('')}</div>
</div></section>
${ctaBand({ source: 'cars-cta', withCar: true, title: 'Не знайшли своє авто?', text: 'Підберемо автомобіль на аукціонах США та Канади під ваш бюджет: доставка, розмитнення та ремонт під ключ.' })}`;
  return page({ title: `${title} — купити автомобіль у Києві | GEPARD AutoHub`, description: transit ? 'Автомобілі з США, що вже прямують до України. Фото, опис, актуальна ціна та деталі доставки кожного авто.' : 'Автомобілі в наявності у GEPARD AutoHub: фотографії, детальний опис та актуальна ціна кожного авто.', canonical: path, jsonld: [crumbsLd(trail)] }, body);
};

export const carPage = (p) => {
  const c = carList().find(x => x.path === p.path);
  const trail = [HOME, ['Авто з США', '/ua/poslugi/avto-z-usa-ua/'], [c.inTransit ? 'Авто в дорозі' : 'Авто в наявності', c.inTransit ? '/ua/avto-v-dorozi/' : '/ua/avto-v-nayavnosti/'], [c.title, p.path]];
  const imgs = c.images.map(i => imgSrc(i));
  const others = carList().filter(x => x.path !== p.path).slice(0, 3);
  const desc = processHtml(c.description).replace(/<h2>Опис автомобіля<\/h2>/, '');
  const body = `
<section class="section section--tight" style="padding-top:28px">
  <div class="container">
    ${crumbs(trail)}
    <div class="car-detail" style="margin-top:22px">
      <div>
        ${imgs.length ? `<div class="gallery" data-gallery='${JSON.stringify(imgs).replace(/'/g, '&#39;')}'>
          <div class="gallery__main" role="button" tabindex="0" aria-label="Відкрити фото на весь екран">${pic(c.images[0], { alt: c.title, eager: true, sizes: '(max-width: 1060px) 100vw, 760px' })}
            <button class="gallery__nav gallery__nav--prev" type="button" aria-label="Попереднє фото">${icon('arrow', 'flip')}</button>
            <button class="gallery__nav gallery__nav--next" type="button" aria-label="Наступне фото">${icon('arrow')}</button>
            <span class="gallery__count">1 / ${imgs.length}</span>
          </div>
          <div class="gallery__thumbs">${c.images.map((im, i) => `<button type="button" aria-label="Фото ${i + 1}" aria-current="${i === 0}">${pic(im, { alt: '', small: true, sizes: '92px' })}</button>`).join('')}</div>
        </div>` : ''}
        <div class="prose" style="margin-top:40px"><h2>Опис автомобіля</h2>${desc}</div>
      </div>
      <aside class="car-panel">
        <span class="tag${c.inTransit ? ' tag--dark' : ''}">${esc(c.status)}</span>
        <h1 class="h3" style="margin-top:16px">${esc(c.title)}</h1>
        <p class="car-panel__price">${esc(c.price)}</p>
        <dl class="car-specs">${c.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <div style="display:grid;gap:10px;margin-top:22px">
          <a class="btn btn--lg btn--block" href="#zapys" data-book="Авто: ${esc(c.title)}" data-book-title="Заявка на ${esc(c.title)}">Залишити заявку ${icon('arrow')}</a>
          ${c.telegram ? `<a class="btn btn--ghost btn--block" href="${esc(c.telegram)}" target="_blank" rel="noopener">${icon('telegram')} Написати в Telegram</a>` : ''}
          <a class="btn btn--ghost btn--block" href="${tel('usa1')}">${icon('phone')} ${P.usa1.display}</a>
        </div>
        <p class="form__note" style="margin-top:16px">${icon('shield')}<span>Залиште контакти — менеджер уточнить деталі та зв’яжеться з вами. Кредит + trade-in.</span></p>
      </aside>
    </div>
  </div>
</section>
<section class="section section--paper"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Ще авто</span><h2 class="h2">Інші автомобілі</h2></div><a class="link" href="${url('/ua/avto-v-nayavnosti/')}">Усі авто ${icon('arrow')}</a></div><div class="cars">${others.map(carCard).join('')}</div></div></section>
${ctaBand({ source: 'car-cta', withCar: true, title: 'Шукаєте інше авто?', text: 'Підберемо автомобіль на аукціонах США та Канади під ваш бюджет.' })}`;
  const priceNum = +(c.price.replace(/\D/g, '')) || undefined;
  const ld = [crumbsLd(trail), { '@context': 'https://schema.org', '@type': 'Car', name: c.title, image: imgs.slice(0, 3).map(i => site.domain + '/' + i.replace(/^(\.\.\/)+/, '')), ...(c.specs.find(s => s[0] === 'VIN') ? { vehicleIdentificationNumber: c.specs.find(s => s[0] === 'VIN')[1] } : {}), offers: { '@type': 'Offer', priceCurrency: 'USD', price: priceNum, availability: c.inTransit ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock' } }];
  return page({ title: `${c.title} — ${c.price} | GEPARD AutoHub`, description: truncate(`${c.title}: ${c.status.toLowerCase()}, ціна ${c.price}. ${strip(c.description).replace(/^Опис автомобіля\s*/, '')}`, 158), canonical: p.path, jsonld: ld, image: imgs[0] ? imgs[0].replace(/^(\.\.\/)+/, '') : null }, body, { gallery: true });
};
