import { url, esc, pic, pagesByPath, pageFromPrice, uah, strip, processHtml, imgInfo } from './core.mjs';
import { icon } from './icons.mjs';
import { site, homeFaq, partners, promos, brandsSto, serviceCategories } from '../data/site.mjs';
const serviceCount = () => serviceCategories.reduce((n, c) => n + c.items.length, 0);
import { page, bookingForm, ctaBand, advBlock, reviewsSection, faqBlock, faqLd, tel, svcPath } from './layout.mjs';
import { priceGroups, gboInstall, findPrice } from './prices.mjs';
import { carList, carCard, firstImage, localBusinessLd } from './shared.mjs';

const U = 'https://gepard.org.ua/wp-content/uploads/';
const P = site.phones;

const intent = (key, ic, t, d, price) => {
  const p = svcPath(key);
  return `<a class="intent" href="${url(p)}"><span class="intent__ic">${icon(ic)}</span><div><span class="intent__t">${esc(t)}</span><span class="intent__d">${esc(d)}</span></div><span class="intent__p"><b>${esc(price)}</b>${icon('arrow')}</span></a>`;
};
const fromCini = (name) => { const v = findPrice(name); return v ? 'від ' + v.replace(/^від\s*/, '').split('/')[0].trim() + ' грн' : ''; };
const fromPage = (key) => uah(pageFromPrice(pagesByPath[svcPath(key)]));

export const homePage = () => {
  const orig = pagesByPath['/ua/'];
  const cars = carList().slice(0, 3);
  const seoBlocks = orig.blocks.filter(b => /<h2/.test(b) && strip(b).length > 300).map(b => b.replace(/<img[^>]*>/g, '').replace(/<p>\s*<\/p>/g, '')).map(processHtml).join('');
  const promo = promos.find(p => p.permanent);

  const body = `
<section class="hero">
  <div class="hero__media">${pic(U + '2022/02/7777-min-1.jpg', { alt: 'Ремонтна зона СТО «Гепард» у Києві', eager: true })}</div>
  <div class="container hero__in">
    <div>
      <div class="hero__loc"><span class="tag">СТО у Києві</span><span class="pill" data-open-status><span class="dot"></span><span class="txt">вул. Льва Толстого, 63</span></span></div>
      <h1 class="hero__title">Чесний автосервіс у Києві. <em>Ремонт з гарантією</em></h1>
      <p class="hero__lead">Діагностика, ремонт і технічне обслуговування авто з гарантією на роботи та запчастини. Встановлення ГБО, ремонт електромобілів і гібридів, авто з США під ключ — в одному місці.</p>
      <div class="hero__ctas">
        <a class="btn btn--lg" href="#zapys" data-book>Записатися на СТО ${icon('arrow')}</a>
        <a class="btn btn--lg btn--outline-light" href="${url('/ua/cini-ua/')}">Дізнатися ціну</a>
      </div>
      <div class="hero__facts">
        <div class="hero__fact"><b>Гарантія</b><span>на всі роботи, запчастини та комплектуючі</span></div>
        <div class="hero__fact"><b>10 автоклубів</b><span>всеукраїнських автоклубів довіряють нам</span></div>
        <div class="hero__fact"><b>Усі марки</b><span>легкові авто, позашляховики, EV та гібриди</span></div>
        <div class="hero__fact"><b>Прозорі ціни</b><span>повний прайс на сайті до початку робіт</span></div>
      </div>
    </div>
    <div class="reveal">${bookingForm({ source: 'hero' })}</div>
  </div>
</section>

<section class="section section--paper">
  <div class="container">
    <div class="section-head reveal">
      <div><span class="eyebrow">Послуги</span><h2 class="h2">Що потрібно вашому авто?</h2><p class="lead">Оберіть напрям — покажемо деталі, ціни та запишемо на зручний час. Повний цикл робіт в одному сервісі: огляд, ремонт і підбір запчастин.</p></div>
      <a class="btn btn--ghost" href="${url('/ua/poslugi/')}">Усі ${serviceCount()} послуг ${icon('arrow')}</a>
    </div>
    <div class="intents reveal-stagger">
      <a class="intent intent--feature" href="${url('/ua/poslugi/gbo-ua/')}">
        <span class="intent__media">${pic(firstImage('/ua/poslugi/gbo-ua/') || U + '2022/01/gbo-gepard.png', { alt: 'Встановлення ГБО на СТО «Гепард»', sizes: '(max-width: 1060px) 100vw, 600px' })}</span>
        <span class="tag">Газобалонне обладнання</span>
        <span class="intent__t">Встановлення та сервіс ГБО</span>
        <span class="intent__d">Правильно встановлене та налаштоване обладнання саме до вашого автомобіля. Гарантія до 3-х років або 200 тис. км.</span>
        <span class="intent__p"><b>від ${gboInstall[0].eur.replace('від ', '')} €</b><span>${gboInstall[0].term} · 4 цил.</span></span>
      </a>
      ${intent('kompjuterna-diagnostika-avto-ua', 'diag', 'Комп’ютерна діагностика', 'Кожні 10–15 тис. км або при появі шумів і нестандартної роботи двигуна', fromCini('Комп\'ютерна діагностика') || 'від 650 грн')}
      ${intent('planove-to-ua', 'to', 'Планове ТО', 'Заміна олії, масляного, повітряного фільтра та фільтра салону + діагностика', fromCini('ТО комплекс - легковий/кросовер: заміна олії, масляного фільтра, фільтра повітряного та салону + діагностика автомобіля') || fromPage('planove-to-ua'))}
      ${intent('diagnostika-ta-remont-hodovoi-ua', 'susp', 'Ходова частина', 'Огляд на підйомнику та перелік рекомендацій щодо ремонту', fromCini('Діагностика ходової частини - легковий/кросовер'))}
      ${intent('remont-ta-zamina-galmivnoi-chastini-ua', 'brake', 'Гальмівна система', 'Діагностику гальм радимо робити не рідше ніж раз на 10 тис. км', fromCini('Заміна гальмівних колодок легковий/кросовер (позашляховик/преміум)'))}
      <a class="intent intent--feature" href="${url('/ua/poslugi/remont-elektromobiliv-ua/')}">
        <span class="intent__media">${pic(U + '2023/10/remont-jelektromobilej-foto-1.jpg', { alt: 'Ремонт електромобілів у Києві', sizes: '(max-width: 1060px) 100vw, 600px' })}</span>
        <span class="tag">EV · Hybrid · Tesla</span>
        <span class="intent__t">Ремонт електромобілів і гібридів</span>
        <span class="intent__d">Діагностика високовольтних систем, ремонт EV та гібридів, зокрема Tesla, BYD, Nissan Leaf, Hyundai Ioniq 5, VW ID.</span>
        <span class="intent__p"><b>Ціна після діагностики</b></span>
      </a>
      ${intent('kompleksna-diagnostika-ta-remont-dviguna-ua', 'engine', 'Двигун', 'Повна діагностика та висновок про доцільність ремонту', fromCini('Діагностика двигуна (стандарт)'))}
      ${intent('regulirovka-razvala-shozhdenija-ua', 'steer', 'Розвал-сходження 3D', 'Від цього залежить стійкість авто на дорозі та безпека руху', fromCini('Розвал-сходження - легковий автомобіль: одна вісь/дві осі'))}
      ${intent('remont-kpp-ua', 'gear', 'КПП та зчеплення', 'АКПП, МКПП, DSG: ремонт і заміна оливи', fromCini('Заміна олії в МКПП'))}
      ${intent('zapravka-kondicionera-avto-ua', 'climate', 'Кондиціонер', 'Діагностика на витоки, заправка фреоном, консультація', fromPage('zapravka-kondicionera-avto-ua') || fromCini('Діагностика системи кондиціювання'))}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head reveal">
      <div><span class="eyebrow">Чому «Гепард»</span><h2 class="h2">Ремонт, якому можна довіряти</h2><p class="lead">Наші головні принципи — якість і безпека. Тому ми приділяємо увагу найменшим деталям і перевіряємо авто перед видачею.</p></div>
    </div>
    ${advBlock()}
    <div class="steps reveal-stagger" style="margin-top:clamp(40px,5vw,64px)">
      <div class="step"><h3>Заявка або дзвінок</h3><p>Залиште номер на сайті чи зателефонуйте — менеджер уточнить список робіт і підбере зручний час.</p></div>
      <div class="step"><h3>Діагностика</h3><p>Фахівці оглядають авто на підйомнику та видають перелік рекомендацій щодо ремонту.</p></div>
      <div class="step"><h3>Погодження</h3><p>Ціни прописані в прайсі. Підбираємо запчастини: оригінали та найкращі аналоги зі складу.</p></div>
      <div class="step"><h3>Ремонт з гарантією</h3><p>Виконуємо роботи, перевіряємо перед видачею та оформлюємо гарантію на роботу й деталі.</p></div>
    </div>
  </div>
</section>

<section class="section section--dark">
  <div class="container split split--wide-left">
    <div class="reveal">
      <span class="eyebrow">Прайс СТО</span>
      <h2 class="h2" style="margin-top:14px">Прозорі ціни ще до візиту</h2>
      <p class="lead" style="margin-top:14px">Весь прайс-лист з окремими видами робіт і комплексними послугами — на сайті. Ви знаєте, на яку суму орієнтуватися.</p>
      <div class="price-grid" style="margin-top:28px;grid-template-columns:1fr">
        ${[
          ['Комп’ютерна діагностика', findPrice('Комп\'ютерна діагностика')],
          ['ТО комплекс (легковий / кросовер)', findPrice('ТО комплекс - легковий/кросовер: заміна олії, масляного фільтра, фільтра повітряного та салону + діагностика автомобіля')],
          ['Заміна олії ДВЗ', findPrice('Заміна олії ДВС')],
          ['Діагностика ходової частини', findPrice('Діагностика ходової частини - легковий/кросовер')],
          ['Розвал-сходження, легковий (1 / 2 осі)', findPrice('Розвал-сходження - легковий автомобіль: одна вісь/дві осі')],
          ['Заміна гальмівних колодок', findPrice('Заміна гальмівних колодок легковий/кросовер (позашляховик/преміум)')],
          ['Заміна антифризу', findPrice('Заміна охолоджувальної рідини (антифризу)')],
        ].map(([n, v]) => `<div class="price-row"><span class="price-row__n">${esc(n)}</span><span class="price-row__v">${esc(v || '')} <small>грн</small></span></div>`).join('')}
      </div>
      <div style="margin-top:30px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="${url('/ua/cini-ua/')}">Повний прайс ${icon('arrow')}</a><a class="btn btn--outline-light" href="#zapys" data-book>Записатися</a></div>
    </div>
    <div class="reveal">
      <div class="split__media" style="aspect-ratio:4/5">${pic(U + '2022/10/sto-kiev.jpg', { alt: 'Фасад СТО «Гепард» на вул. Льва Толстого, 63', sizes: '(max-width: 1060px) 100vw, 520px' })}
        <div class="split__badge"><span class="tag">вул. Льва Толстого, 63</span><span class="tag tag--dark">Пн–Пт 9–19 · Сб 10–18</span></div>
      </div>
    </div>
  </div>
</section>

<section class="section section--paper">
  <div class="container">
    <div class="section-head reveal">
      <div><span class="eyebrow">Спеціалізація</span><h2 class="h2">Складні роботи — до профільних майстрів</h2></div>
    </div>
    <div class="directions reveal-stagger">
      ${[
        ['/ua/poslugi/remont-tesla-ua/', 'Ремонт Tesla', 'Model 3, Model S, Model X, Model Y'],
        ['/ua/poslugi/vag-group-service-ua/', 'VAG Group Service', 'Audi, Volkswagen, Skoda, Seat, Porsche'],
        ['/ua/poslugi/remont-turbin-ua/', 'Ремонт турбін', 'BMW, Mercedes, VW, Ford, Mazda, Opel та ін.'],
        ['/ua/poslugi/remont-kpp-ua/akpp-ua/', 'Ремонт АКПП', 'Діагностика, ремонт, апаратна заміна оливи'],
        ['/ua/poslugi/remont-ta-obslugovuvannja-pnevmopidviski-ua/', 'Пневмопідвіска', 'Ремонт та обслуговування'],
        ['/ua/poslugi/diagnostika-avto-pered-pokupkoju-ua/', 'Перевірка перед покупкою', 'Повна картина стану авто до угоди'],
      ].map(([p, t, s]) => `<a class="direction" href="${url(p)}">${pic(firstImage(p) || firstImage('/ua/sto-audi-ua/'), { alt: t, sizes: '(max-width: 720px) 100vw, 400px', small: true })}<b>${esc(t)}</b><span>${esc(s)}</span>${icon('arrow')}</a>`).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="promo reveal">
      <div class="promo__body">
        <span class="tag">Постійна акція</span>
        <div class="promo__big" style="margin-top:22px">−20%</div>
        <h2 class="h3" style="margin-top:18px;color:#fff">на комплексне ТО авто та системи ГБО</h2>
        <p style="margin-top:12px;color:var(--on-dark-muted)">Знижка на фільтри, моторне масло, заміну масла й фільтрів, діагностику автомобіля та комп’ютерну діагностику ГБО.</p>
        <div style="margin-top:26px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#zapys" data-book="Технічне обслуговування (ТО)" data-book-title="Комплексне ТО зі знижкою −20%">Записатися зі знижкою</a><a class="btn btn--outline-light" href="${url('/ua/akcii-ua/')}">Умови акції</a></div>
      </div>
      <div class="promo__media">${pic(promo.img, { alt: 'Акція −20% на комплексне ТО та ГБО', sizes: '(max-width: 1060px) 100vw, 600px' })}</div>
    </div>
  </div>
</section>

${reviewsSection()}

<section class="section section--dark">
  <div class="container">
    <div class="section-head reveal">
      <div><span class="eyebrow">GEPARD AutoHub</span><h2 class="h2">Авто з США та Канади під ключ</h2><p class="lead">Авто, яким довіряють. Ціна нижча за ринкову, власні СТО, кредит і trade-in — викуп та продаж.</p></div>
      <a class="btn btn--outline-light" href="${url('/ua/avto-v-nayavnosti/')}">Усі авто ${icon('arrow')}</a>
    </div>
    <div class="cars reveal-stagger">${cars.map(carCard).join('')}</div>
    <div class="chips" style="margin-top:32px">
      ${['Підбір на аукціонах', 'Доставка в Україну', 'Розмитнення', 'Ремонт і адаптація на власному СТО', 'Кредит + trade-in'].map(c => `<span class="chip">${icon('check')}${c}</span>`).join('')}
    </div>
    <div style="margin-top:28px"><a class="btn" href="${url('/ua/poslugi/avto-z-usa-ua/')}">Як це працює ${icon('arrow')}</a></div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">Нам довіряють</span><h2 class="h2">10 всеукраїнських автоклубів і постійні клієнти-компанії</h2></div><a class="link" href="${url('/ua/nam-dovirjajut-ua/')}">Детальніше ${icon('arrow')}</a></div>
    <div class="media-panel reveal">${pic(U + '2018/11/автоклубы-3.png', { alt: 'Автоклуби, які довіряють СТО «Гепард»: Civic Club, Mazda Club, Mercedes-Benz Club Ukraine, Skoda Club, Toyota Club UA, Ford Club Ukraine, Mitsubishi Ukrainian Club та інші', sizes: '(max-width: 1240px) 100vw, 1200px' })}</div>
    <h3 class="h4" style="margin:40px 0 16px">Наші партнери</h3>
    <div class="logos reveal-stagger">${partners.map(p => `<div>${pic(U + '2018/12/' + p + '.png', { alt: p.toUpperCase() })}</div>`).join('')}</div>
  </div>
</section>

<section class="section section--paper">
  <div class="container">
    <div class="section-head reveal"><div><span class="eyebrow">Марки</span><h2 class="h2">Обслуговуємо майже всі марки авто</h2><p class="lead">Легкові автомобілі та позашляховики. Оберіть свою марку — розкажемо про особливості обслуговування.</p></div></div>
    <div class="brands reveal-stagger">${brandsSto.map(([s, n]) => `<a class="brand" href="${url('/ua/sto-' + s + '-ua/')}">${esc(n)}${icon('arrow')}</a>`).join('')}</div>
  </div>
</section>

<section class="section">
  <div class="container split">
    <div class="reveal">
      <span class="eyebrow">Як проїхати</span>
      <h2 class="h2" style="margin-top:14px">СТО «Гепард-Центр»</h2>
      <div class="loc__rows">
        <div class="loc__row">${icon('pin')}<div><b>Адреса</b>Київ, вул. Льва Толстого, 63<br><span class="muted">Під’їзд із Солом’янської площі або з проспекту Перемоги</span></div></div>
        <div class="loc__row">${icon('clock')}<div><b>Графік</b>Пн – Пт: 09:00 – 19:00<br>Сб: 10:00 – 18:00 · за попереднім записом</div></div>
        <div class="loc__row">${icon('phone')}<div><b>Телефони</b><a href="${tel('main')}">${P.main.display}</a> <span class="muted">— СТО</span><br><a href="${tel('gbo')}">${P.gbo.display}</a> <span class="muted">— ГБО</span></div></div>
      </div>
      <p class="pill pill--warn" style="margin-top:24px">${icon('info')} СТО «Гепард-Окружна» (Кільцева дорога, 4б) тимчасово не працює</p>
      <div class="loc__btns"><a class="btn" href="${site.locations[0].mapsUrl}" target="_blank" rel="noopener">${icon('route')} Прокласти маршрут</a><a class="btn btn--ghost" href="${url('/ua/kontakti/')}">Відео-схема проїзду</a></div>
    </div>
    <div class="reveal">${mapBox(site.locations[0])}</div>
  </div>
</section>

${faqBlock(homeFaq, { lead: 'Не знайшли відповідь? Зателефонуйте або залиште заявку — майстер проконсультує.' })}

${ctaBand({ source: 'home-cta' })}

<section class="section section--paper">
  <div class="container">
    <div class="seo-more">
      <span class="eyebrow">Про СТО «Гепард»</span>
      <div class="seo-more__body prose" style="margin-top:18px">${seoBlocks}</div>
      <button class="btn btn--ghost seo-more__toggle" type="button" data-more aria-expanded="false"><span class="txt">Читати повністю</span> ${icon('chevron')}</button>
    </div>
  </div>
</section>`;

  return page({
    title: 'СТО Київ — ремонт автомобілів з гарантією | Автосервіс «Гепард»',
    description: 'СТО «Гепард» у Києві: діагностика, ремонт і технічне обслуговування авто з гарантією на роботи та запчастини. Встановлення ГБО, ремонт електромобілів, авто з США. Запис онлайн.',
    canonical: '/ua/',
    jsonld: [localBusinessLd(), faqLd(homeFaq)],
  }, body);
};

export const mapBox = (loc) => `<div class="map"><div class="map__ph">${icon('pin')}<div><b style="display:block;font-size:18px">${esc(loc.address)}</b><span class="muted">${esc(loc.city)}</span></div><button class="btn btn--dark btn--sm" type="button" data-map="${esc(loc.embed)}">Показати карту</button></div></div>`;
