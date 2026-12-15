import { url, esc, pic, pagesByPath, strip, truncate, imgInfo } from './core.mjs';
import { icon } from './icons.mjs';
import { site } from '../data/site.mjs';

/** first content image of an original page */
export const firstImage = (path) => {
  const p = pagesByPath[path];
  if (!p) return null;
  for (const b of p.blocks) {
    for (const m of b.matchAll(/<img[^>]*src="([^"]+)"/g)) {
      const u = m[1].replace(/&amp;/g, '&');
      const info = imgInfo(u);
      if (info && info.w >= 500) return u;
    }
  }
  return p.image || null;
};

const cleanCarTitle = (t) => t.replace(/\s+/g, ' ').trim();
export const carList = () => {
  const order = [];
  for (const listPath of ['/ua/avto-v-nayavnosti/', '/ua/avto-v-dorozi/']) {
    const lp = pagesByPath[listPath];
    for (const c of (lp && lp.cars) || []) if (!order.find(o => o.path === c.href)) order.push({ path: c.href, listImg: c.img, list: listPath });
  }
  // include detail pages not present in lists
  for (const p of Object.values(pagesByPath)) if (p.car && !order.find(o => o.path === p.path)) order.push({ path: p.path, list: null });
  return order.map(o => {
    const p = pagesByPath[o.path];
    if (!p || !p.car) return null;
    const status = p.car.status || (o.list === '/ua/avto-v-dorozi/' ? 'В дорозі' : 'В наявності');
    const descText = strip(p.car.description).replace(/^Опис автомобіля\s*/, '');
    return {
      path: p.path, title: cleanCarTitle(p.h1), price: p.car.price.replace(/\s*\$/, ' $').replace(/(\d)\s(?=\d{3}\b)/g, '$1 '),
      status, inTransit: /дороз/i.test(status), specs: p.car.specs, images: p.car.images.filter(i => imgInfo(i)),
      excerpt: truncate(descText, 170), description: p.car.description, telegram: p.car.telegram,
    };
  }).filter(Boolean);
};

export const carCard = (c) => `<a class="car" href="${url(c.path)}" data-status="${c.inTransit ? 'transit' : 'stock'}">
  <div class="car__img">${pic(c.images[0], { alt: c.title, small: true, sizes: '(max-width: 720px) 100vw, 400px' })}<span class="tag${c.inTransit ? ' tag--dark' : ''}">${esc(c.status)}</span></div>
  <div class="car__body">
    <h3 class="car__t">${esc(c.title)}</h3>
    <p class="car__d">${esc(c.excerpt)}</p>
    <div class="car__f"><span class="car__price">${esc(c.price)}</span><span class="link">Детальніше ${icon('arrow')}</span></div>
  </div>
</a>`;

export const localBusinessLd = () => ({
  '@context': 'https://schema.org', '@type': 'AutoRepair', name: 'СТО «Гепард» — GEPARD AutoHub', url: site.domain + '/ua/',
  telephone: site.phones.main.tel, email: site.email.service, image: site.domain + '/assets/img/og.jpg',
  address: { '@type': 'PostalAddress', streetAddress: 'вул. Льва Толстого, 63', addressLocality: 'Київ', addressCountry: 'UA' },
  geo: { '@type': 'GeoCoordinates', latitude: site.locations[0].geo.lat, longitude: site.locations[0].geo.lng },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '19:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '10:00', closes: '18:00' },
  ],
  sameAs: site.socials.map(s => s.url),
});
