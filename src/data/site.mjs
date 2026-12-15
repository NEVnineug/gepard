// Business facts — every value here is taken from the original site gepard.org.ua/ua/.
// Edit this file to update contacts, hours, promos, reviews etc.

export const site = {
  name: 'GEPARD AutoHub',
  shortName: 'СТО «Гепард»',
  domain: 'https://gepard.org.ua',
  gaId: 'G-H25FP57D5N',
  email: { service: 'service@gepard.org.ua', info: 'info@gepard.org.ua' },
  phones: {
    main: { label: 'СТО', display: '+38 095 554 99 77', tel: '+380955549977' },
    gbo: { label: 'ГБО', display: '+38 097 554 99 77', tel: '+380975549977' },
    extra: { label: 'СТО', display: '+38 093 554 99 77', tel: '+380935549977' },
    usa1: { label: 'Авто з США', display: '+38 063 428 77 73', tel: '+380634287773' },
    usa2: { label: 'Авто з США', display: '+38 095 820 56 03', tel: '+380958205603' },
  },
  hours: [
    { days: 'Пн – Пт', time: '09:00 – 19:00' },
    { days: 'Сб', time: '10:00 – 18:00' },
  ],
  hoursNote: 'за попереднім записом',
  // [day 0=Sun..6, open, close] — used for the live "open now" indicator
  schedule: { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [10, 18] },
  socials: [
    { id: 'telegram', label: 'Telegram', url: 'https://t.me/gepard_autohub' },
    { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/gepard.auto.hub' },
    { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/gepard.org.ua/' },
  ],
  locations: [
    {
      id: 'center',
      name: 'Гепард-Центр',
      address: 'вул. Льва Толстого, 63',
      city: 'Київ',
      directions: 'Під’їзд із Солом’янської площі або з проспекту Перемоги',
      phones: ['main', 'extra', 'gbo'],
      active: true,
      geo: { lat: 50.436409, lng: 30.4952128 },
      mapsUrl: 'https://www.google.com/maps/place/%D0%90%D0%B2%D1%82%D0%BE%D1%81%D0%B5%D1%80%D0%B2%D1%96%D1%81+%22%D0%93%D0%B5%D0%BF%D0%B0%D1%80%D0%B4%22/@50.436411,30.4939114,17z/data=!3m1!4b1!4m5!3m4!1s0x40d4cfe536636dcd:0x1db52d046cb9764a!8m2!3d50.436409!4d30.4952128',
      embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d6044.271860198719!2d30.49281476532325!3d50.435451563755706!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40d4cfe536636dcd%3A0x1db52d046cb9764a!2z0KHQotCeIMKr0JPQtdC_0LDRgNC0wrsg4oCTINC-0LHRgdC70YPQs9C-0LLRg9Cy0LDQvdC90Y8sINGA0LXQvNC-0L3RgiDQsNCy0YLQviwg0LLRgdGC0LDQvdC-0LLQu9C10L3QvdGPINCT0JHQniAoQlJDKSDRgyDQmtC40ZTQstGW!5e0!3m2!1sru!2sua!4v1538547525385',
      videos: [
        { id: 'aiFklJRvC9Q', title: 'Проїзд із Солом’янської площі' },
        { id: 'aHc6mPk1qpc', title: 'Проїзд з проспекту Перемоги' },
      ],
    },
    {
      id: 'okruzhna',
      name: 'Гепард-Окружна',
      address: 'Кільцева дорога, 4б',
      city: 'Київ, біля ТЦ «Ашан»',
      phones: [],
      phonesRaw: ['+38 099 554 99 55', '+38 098 554 99 55'],
      active: false,
      statusNote: 'Тимчасово не працює. Звертайтесь за номером +38 095 554 99 77',
      embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2541.774480475355!2d30.35597771573049!3d50.426673279472084!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40d4cb9e86e55515%3A0xd051da3d93e66a66!2sHepard!5e0!3m2!1sru!2sua!4v1538547319097',
    },
  ],
};

// "Чому СТО Гепард" — the four advantages from the original site
export const advantages = [
  { icon: 'shield', title: 'Гарантія', text: 'на всі роботи, запчастини та комплектуючі' },
  { icon: 'badge', title: 'Сертифікований сервіс', text: 'високоякісне обслуговування провідних марок авто' },
  { icon: 'club', title: '10 автоклубів', text: 'всеукраїнські автоклуби довіряють нам свої авто' },
  { icon: 'parts', title: 'Перевірені запчастини', text: 'якісні матеріали; оригінали та найкращі аналоги на складі' },
];

export const reviews = [
  { name: 'Станислав Шабельский', text: 'Відмінні хлопці, які знають свою справу на 5+ Звертався не один раз з різних питань: завжди все швидко, якісно, а найголовніше – за адекватною ціною. Спасибі вам! Однозначно всім рекомендую!' },
  { name: 'Денис Алексеев', text: 'Хорошее СТО, заезжал к ним сменить тормозные колодки. Работу сделали быстро, была задержка, но это буквально 10 мин. Сделано все качественно. Хочется отметить грамотных мастеров, видно, знают своё дело.' },
  { name: 'Viktor Orkush', text: 'Швидко визначили проблему, назначели час, зробили все як домовлятися: вчасно і за нормальну ціну. Дякую.' },
  { name: 'Юлия Сидорченко', text: 'Добрый день! На днях привезли машину на данную СТО, по рекомендации друзей. Машина была не на ходу, на дороге случился форс-мажор и на другой СТО отказались браться за ремонт. Сотрудники сделали диагностику и сразу принялись за устранение поломки!' },
  { name: 'Enver Ablyaev', text: 'Люблю ГБО, ставлю его на всё свои машины. На этом СТО в первый раз получил установку, которую не пришлось “допиливать” у других. Однозначно рекомендую для установки ГБО BRC!' },
];

export const homeFaq = [
  { q: 'Де знаходиться GEPARD AutoHub?', a: 'СТО «Гепард-Центр» працює за адресою: Київ, вул. Льва Толстого, 63. Сервіс на Кільцевій дорозі, 4б тимчасово не працює.' },
  { q: 'Як з вами зв’язатися?', a: 'Телефонуйте: +38 095 554 99 77 (СТО), +38 097 554 99 77 (ГБО) або залиште заявку на сайті — менеджер передзвонить у зручний для вас час.' },
  { q: 'З якими марками авто ви працюєте?', a: 'Ми працюємо майже з усіма марками автомобілів — як з легковими авто, так і з позашляховиками. Окремо обслуговуємо електромобілі та гібриди.' },
  { q: 'Які ваші головні принципи?', a: 'Наші основні принципи — якість і безпека. Ми надаємо гарантію на всі роботи, запчастини та комплектуючі.' },
  { q: 'Чи потрібен попередній запис?', a: 'Так, ми працюємо за попереднім записом: Пн – Пт 09:00 – 19:00, Сб 10:00 – 18:00. Записатися можна телефоном або через форму на сайті.' },
];

export const partners = ['andrmax', 'atiker', 'brc', 'kme', 'kroon', 'kyb', 'motul', 'romano', 'toptul', 'ttc'];

// Promotions (from /ua/akcii-ua/)
export const promos = [
  {
    id: 'to-gbo-20', permanent: true,
    title: '−20% на комплексне ТО авто та системи ГБО',
    lead: 'Постійна акція: проведіть комплексне техобслуговування автомобіля разом із системою ГБО на автосервісі «Гепард» зі знижкою 20% на все.',
    lists: [
      { title: '−20% на запчастини', items: ['фільтр масляний', 'фільтр повітря', 'фільтр салону', 'фільтр грубої очистки газу', 'фільтр парової фази газу', 'моторне масло', 'кільце зливної пробки'] },
      { title: '−20% на роботи', items: ['заміна масла', 'заміна фільтрів', 'діагностика автомобіля', 'заміна газових фільтрів', 'комп’ютерна діагностика ГБО'] },
    ],
    img: 'https://gepard.org.ua/wp-content/uploads/2022/10/remont-avto.jpg', // original banner showed an expired −15% winter promo
  },
  {
    id: 'to-15', permanent: false, period: '01.09 – 30.09',
    title: '−15% на комплексне технічне обслуговування',
    lead: '−15% на комплексне технічне обслуговування авто + безкоштовна діагностика ходової частини та всіх рідин. Знижка поширювалась на запчастини, комплектуючі та роботи з комплексного ТО.',
    img: 'https://gepard.org.ua/wp-content/uploads/2026/08/IMG_0929.jpg',
  },
];

// Service taxonomy. Each original service page appears exactly once (primary category).
// Keys are paths relative to /ua/poslugi/. Optional short name overrides the page H1.
export const serviceCategories = [
  { id: 'diag', icon: 'diag', title: 'Діагностика', lead: 'Комп’ютерна та інструментальна діагностика всіх систем авто', items: [
    ['kompjuterna-diagnostika-avto-ua', 'Комп’ютерна діагностика'],
    ['diagnostika-avto-pered-pokupkoju-ua', 'Діагностика авто перед покупкою'],
    ['endoskopiya-ua', 'Діагностика двигуна ендоскопом'],
    ['diagnostika-pidviski-ua', 'Діагностика підвіски'],
    ['diagnostika-galmivnoi-sistemi-ua', 'Діагностика гальмівної системи'],
    ['diagnostika-kermovogo-upravlinnja-ua', 'Діагностика кермового управління'],
    ['diagnostika-sistemi-zapalyuvannya-ua', 'Діагностика системи запалювання'],
    ['diagnostika-sistemi-oholodzhennya-ua', 'Діагностика системи охолодження'],
    ['diagnostika-sistemi-opalennja-ua', 'Діагностика системи опалення'],
    ['zaryadzhannya-akumulyatora-ua', 'Заряджання акумулятора'],
  ] },
  { id: 'to', icon: 'to', title: 'ТО та заміна рідин', lead: 'Планове обслуговування, оливи, фільтри та технічні рідини', items: [
    ['planove-to-ua', 'Планове ТО'],
    ['zamina-olii-dvs-ua', 'Заміна олії у двигуні'],
    ['zamina-filtra-salonu-ua', 'Заміна фільтра салону'],
    ['zamina-antifrizu-ua', 'Заміна антифризу'],
    ['zamina-galmivnoi-ridini-ua', 'Заміна гальмівної рідини'],
    ['remont-kpp-ua/zamina-ridini-gidropidsilyuvacha-kerma-ua', 'Заміна рідини ГУР'],
    ['remont-kpp-ua/zamina-olii-v-reduktori-ua', 'Заміна масла в редукторі'],
    ['zamina-svichok-zapaljuvannja-ua', 'Заміна свічок запалювання'],
    ['prodazh-zapchastin-ua', 'Продаж автозапчастин'],
  ] },
  { id: 'engine', icon: 'engine', title: 'Двигун', lead: 'Діагностика, регулювання та ремонт двигуна будь-якої складності', items: [
    ['kompleksna-diagnostika-ta-remont-dviguna-ua', 'Діагностика та ремонт двигуна'],
    ['reguljuvannja-klapaniv-ua', 'Регулювання клапанів'],
    ['zamina-grm-ua', 'Заміна ременя та ланцюга ГРМ'],
    ['chishhennja-forsunok-ua', 'Чищення паливних форсунок'],
    ['remont-porshnevoi-grupi-dviguna-ua', 'Ремонт поршневої групи'],
    ['remont-palivnoi-sistemi-ua', 'Ремонт паливної системи'],
    ['remont-turbin-ua', 'Ремонт турбін'],
  ] },
  { id: 'trans', icon: 'gear', title: 'Трансмісія', lead: 'АКПП, МКПП, зчеплення та заміна оливи в коробці', items: [
    ['remont-kpp-ua', 'Діагностика та ремонт КПП'],
    ['remont-kpp-ua/akpp-ua', 'Ремонт АКПП'],
    ['remont-kpp-ua/mkpp-ua', 'Ремонт МКПП'],
    ['zamina-olii-v-kpp-ua', 'Заміна олії в КПП'],
    ['zamina-olii-v-akpp-ua', 'Заміна масла в АКПП'],
    ['povna-zamina-olii-v-akpp-ua', 'Повна заміна олії в АКПП'],
    ['chastkova-zamina-olii-v-akpp-ua', 'Часткова заміна олії в АКПП'],
    ['aparatna-zamina-olii-v-akpp-ua', 'Апаратна заміна олії в АКПП'],
    ['zamina-olii-v-mkpp-ua', 'Заміна масла в МКПП'],
    ['remont-kpp-ua/zamina-zcheplennya-ua', 'Заміна зчеплення'],
    ['zamina-vichavnogo-pidshipnika-ua', 'Заміна вичавного підшипника'],
    ['zamina-vilki-zcheplennya-ua', 'Заміна вилки зчеплення'],
    ['zamina-pedali-zcheplennya-ua', 'Заміна педалі зчеплення'],
  ] },
  { id: 'susp', icon: 'susp', title: 'Ходова та підвіска', lead: 'Огляд на підйомнику, ремонт ходової, розвал-сходження 3D', items: [
    ['diagnostika-ta-remont-hodovoi-ua', 'Діагностика та ремонт ходової'],
    ['regulirovka-razvala-shozhdenija-ua', 'Розвал-сходження 3D'],
    ['remont-ta-obslugovuvannja-pnevmopidviski-ua', 'Ремонт пневмопідвіски'],
    ['zamina-amortizatoriv-ua', 'Заміна амортизаторів'],
    ['zamina-pruzhin-ua', 'Заміна пружин підвіски'],
    ['zamina-vazheliv-pidviski-ua', 'Заміна важелів підвіски'],
    ['zamina-saylentblokiv-ua', 'Заміна сайлентблоків'],
    ['zamina-zadnoi-balki-ua', 'Сайлентблоки задньої балки'],
    ['zamina-stijok-stabilizatora-ua', 'Заміна стійок стабілізатора'],
    ['zamina-pidshipnika-matochini-ua', 'Заміна підшипника маточини'],
    ['zamina-pilovika-shrusa-ua', 'Заміна пильовика ШРУСа'],
  ] },
  { id: 'steer', icon: 'steer', title: 'Рульове управління', lead: 'Рульові рейки, ГУР, тяги та наконечники', items: [
    ['remont-rulovoi-rejki-ua', 'Ремонт рульової рейки'],
    ['remont-gidropidsiljuvacha-kerma-ua', 'Ремонт гідропідсилювача керма'],
    ['remont-nasosu-gur-ua', 'Ремонт насоса ГУР'],
    ['zamina-rulovih-tjag-ta-nakonechnikiv-ua', 'Заміна рульових тяг і наконечників'],
  ] },
  { id: 'brake', icon: 'brake', title: 'Гальмівна система', lead: 'Колодки, диски, супорти — ваша безпека на дорозі', items: [
    ['remont-ta-zamina-galmivnoi-chastini-ua', 'Ремонт гальмівної системи'],
    ['zamina-galmivnih-kolodok-ua', 'Заміна гальмівних колодок'],
    ['zamina-galmivnih-diskiv-ua', 'Заміна гальмівних дисків'],
    ['protochka-galmivnih-diskiv-ua', 'Проточка гальмівних дисків'],
    ['zamina-galmivnih-suportiv-ua', 'Заміна гальмівних супортів'],
    ['zamina-galmivnih-shlangiv-ua', 'Заміна гальмівного шлангу'],
  ] },
  { id: 'climate', icon: 'climate', title: 'Кондиціонер та опалення', lead: 'Заправка, чищення й ремонт кондиціонера, пічки та радіаторів', items: [
    ['zapravka-kondicionera-avto-ua', 'Заправка кондиціонера'],
    ['diagnostika-kondicionera-ua', 'Ремонт автокондиціонерів'],
    ['antibakterialne-chishhennja-kondicionera-ua', 'Антибактеріальне чищення кондиціонера'],
    ['remont-ta-zamina-kompresora-ua', 'Ремонт та заміна компресора'],
    ['remont-pichki-ua', 'Ремонт пічки'],
    ['promivannja-radiatora-pichki-ua', 'Промивання радіатора пічки'],
    ['remont-sistem-opalennja-ta-oholodzhennja-ua', 'Ремонт радіатора'],
  ] },
  { id: 'elec', icon: 'elec', title: 'Автоелектрика', lead: 'Електрообладнання, проводка, сигналізації', items: [
    ['avtoelektrik-ua', 'Автоелектрик'],
    ['diagnostika-elektroobladnannya-ua', 'Діагностика та ремонт електрообладнання'],
    ['vstanovlennya-avtosignalizacii-ua', 'Встановлення автосигналізації'],
  ] },
  { id: 'gbo', icon: 'gas', title: 'Газобалонне обладнання', lead: 'Встановлення, налаштування та сервіс ГБО', items: [
    ['gbo-ua', 'Встановлення ГБО'],
    ['gbo-4-pokolinnya-ua', 'Купити ГБО 4 покоління'],
    ['servis-ta-remont-gbo-ua', 'Сервіс та ремонт ГБО'],
    ['diagnostika-gbo-ua', 'Діагностика ГБО'],
    ['kompjuterna-diagnostika-ta-nalashtuvannja-gbo-ua', 'Комп’ютерна діагностика та налаштування ГБО'],
    ['ultrazvukove-chishhennja-gazovih-forsunok-ua', 'Ультразвукове чищення газових форсунок'],
    ['zamina-remkomplektu-gazovogo-reduktora-ua', 'Заміна ремкомплекту газового редуктора'],
    ['zamina-reduktora-gbo-ua', 'Заміна редуктора ГБО'],
    ['zamina-elektroniki-gbo-ua', 'Заміна електроніки ГБО'],
    ['zamina-balona-gbo-ua', 'Заміна балона ГБО'],
    ['zamina-gazovih-shlangiv-ua', 'Заміна газових шлангів'],
    ['zamina-truboprovodu-magistrali-pid-gbo-ua', 'Заміна магістралі під ГБО'],
    ['zamina-gazovogo-filtra-gbo-4-ua', 'Заміна газового фільтра ГБО 4'],
    ['perevirka-vitoku-gazu-ua', 'Перевірка витоку газу'],
  ] },
  { id: 'tires', icon: 'tire', title: 'Шиномонтаж', lead: 'Шиномонтаж та балансування', items: [
    ['shinomontazh-ua', 'Шиномонтаж'],
    ['balansuvannja-kolis-ua', 'Балансування коліс'],
    ['shinomontazh-ua/balansuvannja-diskiv-ua', 'Балансування дисків'],
  ] },
  { id: 'exhaust', icon: 'exhaust', title: 'Вихлопна система', lead: 'Діагностика та ремонт вихлопної системи і глушників', items: [
    ['diagnostika-vihlopnoi-sistemi-ua', 'Діагностика вихлопної системи'],
    ['remont-vihlopnoi-sistemi-ua', 'Ремонт вихлопної системи'],
  ] },
  { id: 'ev', icon: 'ev', title: 'Електромобілі та гібриди', lead: 'Діагностика й ремонт EV та гібридів, зокрема Tesla', items: [
    ['remont-elektromobiliv-ua', 'Ремонт електромобілів і гібридів'],
    ['remont-tesla-ua', 'Ремонт Tesla'],
  ] },
  { id: 'vag', icon: 'vag', title: 'VAG Group Service', lead: 'Профільний сервіс Audi, Volkswagen, Skoda, Seat, Porsche', items: [
    ['vag-group-service-ua', 'VAG Group Service'],
    ['vag-audi-ua', 'VAG Audi'],
    ['vag-volkswagen-ua', 'VAG Volkswagen'],
    ['vag-skoda-ua', 'VAG Skoda'],
    ['vag-seat-ua', 'VAG Seat'],
    ['vag-porsche-ua', 'VAG Porsche'],
  ] },
];

// Canonical duplicates: page path -> canonical path
export const duplicates = {
  '/ua/poslugi/remont-gidropidsiljuvacha-kerma-ua/remont-nasosu-gur-ua/': '/ua/poslugi/remont-nasosu-gur-ua/',
  '/ua/zamina-olii-v-akpp-ua/': '/ua/poslugi/zamina-olii-v-akpp-ua/',
};

export const brandsSto = [
  ['acura', 'Acura'], ['alfa-romeo', 'Alfa Romeo'], ['audi', 'Audi'], ['bmw', 'BMW'], ['chevrolet', 'Chevrolet'],
  ['citroen', 'Citroen'], ['dodge', 'Dodge'], ['fiat', 'Fiat'], ['ford', 'Ford'], ['honda', 'Honda'], ['hyundai', 'Hyundai'],
  ['infiniti', 'Infiniti'], ['jaguar', 'Jaguar'], ['jeep', 'Jeep'], ['kia', 'Kia'], ['land-rover', 'Land Rover'], ['lexus', 'Lexus'],
  ['mazda', 'Mazda'], ['mercedes', 'Mercedes-Benz'], ['mitsubishi', 'Mitsubishi'], ['nissan', 'Nissan'], ['opel', 'Opel'],
  ['peugeot', 'Peugeot'], ['porsche', 'Porsche'], ['renault', 'Renault'], ['seat', 'Seat'], ['skoda', 'Skoda'], ['smart', 'Smart'],
  ['subaru', 'Subaru'], ['suzuki', 'Suzuki'], ['toyota', 'Toyota'], ['volkswagen', 'Volkswagen'], ['volvo', 'Volvo'],
];

export const usaBrands = [
  ['audi', 'Audi'], ['bmw', 'BMW'], ['chevrolet', 'Chevrolet'], ['dodge', 'Dodge'], ['ford', 'Ford'],
  ['jeep', 'Jeep'], ['lexus', 'Lexus'], ['mercedes', 'Mercedes'], ['toyota', 'Toyota'], ['volkswagen', 'Volkswagen'],
];
