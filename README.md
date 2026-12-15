# GEPARD AutoHub — новий сайт СТО «Гепард»

Редизайн і повна перебудова української версії [gepard.org.ua/ua/](https://gepard.org.ua/ua/).
Сайт статичний: генератор у `src/` збирає готові HTML-сторінки в `docs/`.
Увесь контент (послуги, ціни, авто, статті, відгуки, контакти) узято з оригінального сайту, без вигаданих фактів.

## Структура

| Шлях | Що це |
| --- | --- |
| `src/build.mjs` | Генератор: таблиця маршрутів, sitemap, robots, 404, редиректи |
| `src/lib/` | Шаблони сторінок (`home`, `pages`, `cars`, `layout`, `prices`) |
| `src/data/content.json` | Контент 342 сторінок оригіналу (витягнутий `tools/extract.py`) |
| `src/data/site.mjs` | Факти про бізнес: телефони, адреси, графік, акції, категорії послуг |
| `src/data/prices-raw.json` | Прайс-лист з оригінальної сторінки «Ціни» |
| `src/assets/` | CSS, JS, шрифти (Unbounded + Manrope з кирилицею), оптимізовані WebP |
| `tools/` | Краулер і витяг контенту, обробка зображень, локальний сервер, перевірка посилань |
| `docs/` | Зібраний сайт (його й публікувати) |

## Команди

```bash
npm install          # sharp для зображень
npm run build        # зібрати сайт у docs/
npm run serve        # переглянути на http://localhost:8080/ua/
npm run check        # перевірити посилання, alt, title, description, h1
```

## Публікація

`docs/` — готовий статичний сайт, усі внутрішні посилання відносні.
Його можна викласти на будь-який хостинг (корінь сайту = вміст `docs/`) або увімкнути GitHub Pages з гілки й папки `/docs`.
Канонічні адреси, sitemap і Open Graph вказують на `https://gepard.org.ua`, URL сторінок збережено як в оригіналі.

## Заявки з форм

Усі форми (запис на СТО, підбір авто з США) надсилають JSON на адресу з `src/assets/js/config.js`:

```js
window.GEPARD_CONFIG = { formEndpoint: '', fallbackEmail: 'service@gepard.org.ua' };
```

Поки `formEndpoint` порожній, після відправки відкривається поштовий клієнт із заповненим листом на `fallbackEmail`.
Для повноцінного прийому заявок вкажіть endpoint (CRM, Telegram-бот, Formspree тощо) і перезберіть сайт.
Події GA4 (`generate_lead`, `click_to_call`, `click_telegram`, `open_booking`) відправляються на лічильник оригінального сайту.
