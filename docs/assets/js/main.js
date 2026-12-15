/* GEPARD AutoHub — site interactions (no dependencies) */
(function () {
  'use strict';
  var d = document, w = window;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var cfg = w.GEPARD_CONFIG || {};
  var track = function (name, params) { try { if (w.gtag) w.gtag('event', name, params || {}); } catch (e) {} };

  /* ---------- Header: scrolled state + action bar ---------- */
  var header = $('.header'), bar = $('.actionbar');
  var onScroll = function () {
    var y = w.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (bar) bar.classList.toggle('is-visible', y > 420);
  };
  w.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Desktop dropdowns ---------- */
  $$('.nav__item.has-dd').forEach(function (item) {
    var btn = $('.nav__link', item), t;
    var open = function () { clearTimeout(t); $$('.nav__item.is-open').forEach(function (o) { if (o !== item) close(o); }); item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); };
    var close = function (el) { (el || item).classList.remove('is-open'); $('.nav__link', el || item).setAttribute('aria-expanded', 'false'); };
    item.addEventListener('mouseenter', open);
    item.addEventListener('mouseleave', function () { t = setTimeout(function () { close(); }, 160); });
    btn.addEventListener('click', function (e) { e.preventDefault(); item.classList.contains('is-open') ? close() : open(); });
    item.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); btn.focus(); } });
    item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) close(); });
  });

  /* ---------- Mobile drawer ---------- */
  var drawer = $('#drawer'), lastFocus;
  var lock = function (on) { d.documentElement.style.overflow = on ? 'hidden' : ''; };
  var openDrawer = function () { lastFocus = d.activeElement; drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); lock(true); var f = $('.drawer__close', drawer); f && f.focus(); };
  var closeDrawer = function () { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); lock(false); lastFocus && lastFocus.focus(); };
  $$('[data-drawer-open]').forEach(function (b) { b.addEventListener('click', openDrawer); });
  if (drawer) { $$('[data-drawer-close]', drawer).forEach(function (b) { b.addEventListener('click', closeDrawer); }); $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { if (a.hasAttribute('data-book')) closeDrawer(); }); }); }

  /* ---------- Booking modal ---------- */
  var modal = $('#book-modal');
  var openModal = function (service, title) {
    if (!modal) return;
    lastFocus = d.activeElement;
    var card = $('.book-card', modal); card.classList.remove('is-sent');
    var sel = $('select[name="service"]', modal), inp = $('input[name="service_text"]', modal);
    if (service && sel) {
      var found = false;
      $$('option', sel).forEach(function (o) { if (o.value === service) { found = true; } });
      if (!found) { var o = d.createElement('option'); o.value = o.textContent = service; sel.appendChild(o); }
      sel.value = service;
    }
    if (title) $('.book-card__title', modal).textContent = title;
    modal.classList.add('is-open'); lock(true);
    setTimeout(function () { var f = $('input[name="name"]', modal); f && f.focus(); }, 60);
    track('open_booking', { service: service || '' });
  };
  var closeModal = function () { modal.classList.remove('is-open'); lock(false); lastFocus && lastFocus.focus(); };
  d.addEventListener('click', function (e) {
    var t = e.target.closest('[data-book]');
    if (t) { e.preventDefault(); if (drawer && drawer.classList.contains('is-open')) closeDrawer(); openModal(t.getAttribute('data-book') || '', t.getAttribute('data-book-title')); }
  });
  if (modal) $$('[data-modal-close]', modal).forEach(function (b) { b.addEventListener('click', closeModal); });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (modal && modal.classList.contains('is-open')) closeModal();
    if (drawer && drawer.classList.contains('is-open')) closeDrawer();
  });

  /* ---------- Phone mask ---------- */
  var fmt = function (v) {
    var digits = v.replace('+38', '').replace(/\D/g, '');
    if (digits.indexOf('380') === 0 && digits.length > 10) digits = digits.slice(2);
    if (digits[0] !== '0' && digits.length) digits = '0' + digits;
    digits = digits.slice(0, 10);
    var out = '+38 ';
    if (digits.length) out += '(' + digits.slice(0, 3);
    if (digits.length >= 3) out += ') ' + digits.slice(3, 6);
    if (digits.length >= 6) out += '-' + digits.slice(6, 8);
    if (digits.length >= 8) out += '-' + digits.slice(8, 10);
    return { text: out.trim(), digits: digits };
  };
  $$('input[type="tel"]').forEach(function (i) {
    i.addEventListener('focus', function () { if (!i.value) { i.value = '+38 ('; setTimeout(function () { try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) {} }, 0); } });
    i.addEventListener('blur', function () { if (fmt(i.value).digits.length < 2) i.value = ''; });
    i.addEventListener('input', function () { var pos = i.value.length; i.value = fmt(i.value).text; });
  });

  /* ---------- Lead forms ---------- */
  $$('form[data-lead]').forEach(function (form) {
    var card = form.closest('.book-card') || form.parentElement;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('.field', form).forEach(function (f) { f.classList.remove('is-invalid'); });
      var name = form.elements.name, phone = form.elements.phone;
      if (name && name.required && name.value.trim().length < 2) { name.closest('.field').classList.add('is-invalid'); ok = false; }
      if (phone && fmt(phone.value).digits.length !== 10) { phone.closest('.field').classList.add('is-invalid'); ok = false; }
      if (!ok) { var inv = $('.is-invalid input, .is-invalid select', form); inv && inv.focus(); return; }
      if (form.elements.website && form.elements.website.value) return; // honeypot
      var data = {};
      $$('input, select, textarea', form).forEach(function (el) { if (el.name && el.name !== 'website') data[el.name] = el.value.trim(); });
      data.page = location.href; data.pageTitle = d.title; data.source = form.getAttribute('data-lead') || 'form'; data.createdAt = new Date().toISOString();
      var btn = $('button[type="submit"]', form); btn.disabled = true;
      var done = function () { card.classList.add('is-sent'); btn.disabled = false; form.reset(); track('generate_lead', { form: data.source, service: data.service || '' }); };
      if (cfg.formEndpoint) {
        fetch(cfg.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
          .catch(function () { btn.disabled = false; mailFallback(data); done(); });
      } else { mailFallback(data); done(); }
    });
  });
  function mailFallback(data) {
    var lines = ['Заявка з сайту gepard.org.ua', '', 'Ім’я: ' + (data.name || ''), 'Телефон: ' + (data.phone || '')];
    if (data.service) lines.push('Послуга: ' + data.service);
    if (data.car) lines.push('Авто: ' + data.car);
    if (data.message) lines.push('Коментар: ' + data.message);
    lines.push('Сторінка: ' + data.page);
    var href = 'mailto:' + (cfg.fallbackEmail || 'service@gepard.org.ua') + '?subject=' + encodeURIComponent('Заявка: ' + (data.service || 'запис на СТО')) + '&body=' + encodeURIComponent(lines.join('\n'));
    w.location.href = href;
  }

  /* ---------- Call / messenger tracking ---------- */
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="tel:"], a[href*="t.me/"]');
    if (a) track(a.href.indexOf('tel:') === 0 ? 'click_to_call' : 'click_telegram', { link: a.getAttribute('href') });
  });

  /* ---------- Open-now indicator (Kyiv time) ---------- */
  var sched = { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [10, 18] };
  try {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var get = function (t) { return (parts.filter(function (p) { return p.type === t; })[0] || {}).value; };
    var day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get('weekday')];
    var h = +get('hour') + (+get('minute')) / 60;
    var s = sched[day], open = s && h >= s[0] && h < s[1];
    var txt = open ? 'Зараз відкрито · до ' + s[1] + ':00' : 'Зараз зачинено · залиште заявку онлайн';
    $$('[data-open-status]').forEach(function (el) { el.classList.toggle('is-open', !!open); el.classList.toggle('is-closed', !open); var t = $('.txt', el); if (t) t.textContent = txt; });
  } catch (e) {}

  /* ---------- Reveal on scroll ---------- */
  d.documentElement.classList.add('js');
  if ('IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (entries) { entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    $$('.reveal, .reveal-stagger').forEach(function (el) { io.observe(el); });
  } else { $$('.reveal, .reveal-stagger').forEach(function (el) { el.classList.add('is-in'); }); }

  /* ---------- Sliders ---------- */
  $$('[data-slider]').forEach(function (s) {
    var track_ = $('.slider__track', s), prev = $('[data-prev]', s.parentElement), next = $('[data-next]', s.parentElement);
    if (!track_) return;
    var step = function () { var c = track_.children[0]; return c ? c.getBoundingClientRect().width + 20 : 300; };
    var upd = function () { if (prev) prev.disabled = track_.scrollLeft < 8; if (next) next.disabled = track_.scrollLeft + track_.clientWidth > track_.scrollWidth - 8; };
    prev && prev.addEventListener('click', function () { track_.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next && next.addEventListener('click', function () { track_.scrollBy({ left: step(), behavior: 'smooth' }); });
    track_.addEventListener('scroll', upd, { passive: true }); w.addEventListener('resize', upd); upd();
  });

  /* ---------- Fuzzy search helper: word stems, apostrophes ignored ---------- */
  var normQ = function (s) { return s.toLowerCase().replace(/[’'`ʼ]/g, '').replace(/ё/g, 'е'); };
  var matcher = function (q) {
    var stems = normQ(q).split(/\s+/).filter(Boolean).map(function (w) { return w.length > 5 ? w.slice(0, w.length - 2) : w.length > 4 ? w.slice(0, -1) : w; });
    return function (text) { var t = normQ(text); return stems.every(function (st) { return t.indexOf(st) > -1; }); };
  };

  /* ---------- Services hub search + category nav ---------- */
  var sInput = $('[data-svc-search]');
  if (sInput) {
    var cats = $$('.svc-cat'), empty = $('.svc-empty');
    sInput.addEventListener('input', function () {
      var q = sInput.value.trim(), any = false, test = matcher(q);
      cats.forEach(function (c) {
        var hit = 0, catHit = q && test(c.getAttribute('data-title') || '');
        $$('li', c).forEach(function (li) { var m = !q || catHit || test(li.textContent); li.hidden = !m; if (m) hit++; });
        c.hidden = !hit; if (hit) any = true;
      });
      if (empty) empty.style.display = any ? 'none' : 'block';
    });
  }
  var catNav = $('.cat-nav');
  if (catNav && 'IntersectionObserver' in w) {
    var links = $$('a', catNav);
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { var on = l.getAttribute('href') === '#' + en.target.id; l.classList.toggle('is-active', on); if (on) l.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    links.forEach(function (l) { var t = d.getElementById(l.getAttribute('href').slice(1)); t && io2.observe(t); });
  }

  /* ---------- Price search ---------- */
  var pInput = $('[data-price-search]');
  if (pInput) {
    pInput.addEventListener('input', function () {
      var q = pInput.value.trim(), test = matcher(q);
      $$('.price-cat').forEach(function (cat) {
        var hits = 0;
        $$('tbody tr', cat).forEach(function (tr) { if (tr.classList.contains('sub')) return; var m = !q || test(tr.textContent); tr.hidden = !m; if (m) hits++; });
        $$('tbody tr.sub', cat).forEach(function (tr) { tr.hidden = !!q; });
        cat.hidden = !hits;
      });
    });
  }

  /* ---------- TOC active state ---------- */
  var toc = $('.toc');
  if (toc && 'IntersectionObserver' in w) {
    var tl = $$('a', toc);
    var io3 = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) tl.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); }); }); }, { rootMargin: '-20% 0px -70% 0px' });
    tl.forEach(function (a) { var t = d.getElementById(a.getAttribute('href').slice(1)); t && io3.observe(t); });
  }

  /* ---------- SEO "read more" ---------- */
  $$('[data-more]').forEach(function (b) {
    b.addEventListener('click', function () { var box = b.closest('.seo-more'); var o = box.classList.toggle('is-open'); b.setAttribute('aria-expanded', o); $('.txt', b).textContent = o ? 'Згорнути' : 'Читати повністю'; });
  });

  /* ---------- Collapsed long tables ---------- */
  $$('[data-collapse]').forEach(function (box) {
    var b = $('.t-collapse__btn', box), t = $('.txt', b), label = t.textContent;
    b.addEventListener('click', function () { var o = box.classList.toggle('is-open'); b.setAttribute('aria-expanded', o); t.textContent = o ? 'Згорнути' : label; if (!o) box.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
  });

  /* ---------- Lite YouTube / map ---------- */
  $$('[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = d.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0';
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture'; f.allowFullscreen = true; f.title = b.getAttribute('aria-label') || 'Відео';
      b.parentElement.appendChild(f); b.remove();
    });
  });
  $$('[data-map]').forEach(function (b) {
    var load = function () { var box = b.closest('.map'); var f = d.createElement('iframe'); f.src = b.getAttribute('data-map'); f.loading = 'lazy'; f.title = 'Карта проїзду'; f.referrerPolicy = 'no-referrer-when-downgrade'; box.appendChild(f); var ph = $('.map__ph', box); ph && ph.remove(); };
    b.addEventListener('click', load);
  });

  /* ---------- Car filter ---------- */
  var fb = $('.filter-bar');
  if (fb) {
    $$('button', fb).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', fb).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        var f = b.getAttribute('data-filter');
        $$('[data-status]').forEach(function (c) { c.hidden = f !== 'all' && c.getAttribute('data-status') !== f; });
      });
    });
  }

  /* ---------- Blog: load more ---------- */
  var more = $('[data-load-more]');
  if (more) more.addEventListener('click', function () { var h = $$('.post--hidden').slice(0, 9); h.forEach(function (p) { p.classList.remove('post--hidden'); }); if (!$$('.post--hidden').length) more.remove(); });

  /* ---------- Gallery + lightbox ---------- */
  var gal = $('[data-gallery]');
  if (gal) {
    var imgs = JSON.parse(gal.getAttribute('data-gallery')), idx = 0;
    var main = $('.gallery__main img', gal), cnt = $('.gallery__count', gal), thumbs = $$('.gallery__thumbs button', gal);
    var lb = $('#lightbox'), lbImg = lb && $('img', lb), lbCnt = lb && $('.lightbox__count', lb);
    var show = function (i) {
      idx = (i + imgs.length) % imgs.length; main.src = imgs[idx]; cnt.textContent = (idx + 1) + ' / ' + imgs.length;
      thumbs.forEach(function (t, k) { t.setAttribute('aria-current', k === idx); }); thumbs[idx] && thumbs[idx].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (lb && lb.classList.contains('is-open')) { lbImg.src = imgs[idx]; lbCnt.textContent = cnt.textContent; }
    };
    thumbs.forEach(function (t, k) { t.addEventListener('click', function () { show(k); }); });
    $('.gallery__nav--prev', gal).addEventListener('click', function (e) { e.stopPropagation(); show(idx - 1); });
    $('.gallery__nav--next', gal).addEventListener('click', function (e) { e.stopPropagation(); show(idx + 1); });
    $('.gallery__main', gal).addEventListener('click', function () { if (!lb) return; lb.classList.add('is-open'); lock(true); lbImg.src = imgs[idx]; lbCnt.textContent = cnt.textContent; $('.lightbox__close', lb).focus(); });
    if (lb) {
      var lbClose = function () { lb.classList.remove('is-open'); lock(false); };
      $('.lightbox__close', lb).addEventListener('click', lbClose);
      $('.lightbox__nav--prev', lb).addEventListener('click', function () { show(idx - 1); });
      $('.lightbox__nav--next', lb).addEventListener('click', function () { show(idx + 1); });
      lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
      d.addEventListener('keydown', function (e) { if (!lb.classList.contains('is-open')) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
    }
    var sx = 0; var gm = $('.gallery__main', gal);
    gm.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    gm.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1)); });
  }
})();
