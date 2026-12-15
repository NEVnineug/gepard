#!/usr/bin/env python3
"""Extract clean, structured content from the crawled original site (gepard.org.ua/ua/).

Usage: python3 -I tools/extract.py <pages_dir> <out_json>
Each crawled page is saved as  ua__path__to__page.html  (see tools/crawl.py).
Produces a JSON list of pages with cleaned HTML blocks, FAQ, images and car data.
"""
import sys, os, re, json, glob
from urllib.parse import urlparse, urljoin
from bs4 import BeautifulSoup, NavigableString, Tag

PAGES, OUT = sys.argv[1], sys.argv[2]
BOILER_TEXT = [
    'чому СТО', 'чому “ГЕПАРД', 'ЗАПИШІТЬСЯ НА СТО', 'Ми працюємо з', 'Мы работаем с', 'Наші партнери',
    'Схема проїзду', 'Проїзд із Солом', 'Проїзд з Проспекту', 'Відповіді на запитання',
]
ALLOWED = {'h2','h3','h4','p','ul','ol','li','table','thead','tbody','tr','th','td','strong','b','em','i','a','br','img','blockquote'}
IMAGES = set()

def path_of(fname):
    p = os.path.basename(fname)[:-5].replace('__', '/')
    return '/' + p + '/'

def clean_text(t):
    return re.sub(r'\s+', ' ', t).strip()

def img_src(el):
    for k in ('data-src', 'data-lazy-src', 'src'):
        v = el.get(k)
        if v and not v.startswith('data:'):
            return v
    return None

def sanitize(node, base):
    """Return clean HTML string of node's children."""
    out = []
    for ch in node.children:
        if isinstance(ch, NavigableString):
            if ch.__class__.__name__ in ('Comment', 'Doctype'):
                continue
            out.append(escape(str(ch)))
            continue
        if not isinstance(ch, Tag):
            continue
        name = ch.name
        if name in ('script', 'style', 'noscript', 'iframe', 'form', 'svg', 'button', 'input', 'select', 'textarea'):
            continue
        if name == 'h1': name = 'h2'
        if name == 'h5' or name == 'h6': name = 'h4'
        if name not in ALLOWED:
            out.append(sanitize(ch, base))
            continue
        if name == 'img':
            src = img_src(ch)
            if not src: continue
            src = urljoin(base, src)
            if 'gravatar' in src: continue
            # prefer full size image (strip -WxH suffix)
            full = re.sub(r'-\d{2,4}x\d{2,4}(\.\w+)$', r'\1', src)
            IMAGES.add(full)
            alt = clean_text(ch.get('alt') or '')
            out.append(f'<img src="{escape(full)}" alt="{escape(alt)}">')
            continue
        if name == 'a':
            href = ch.get('href', '')
            inner = sanitize(ch, base)
            if not clean_text(BeautifulSoup(inner, 'html.parser').get_text()) and '<img' not in inner:
                continue
            full = urljoin(base, href)
            u = urlparse(full)
            if u.netloc.endswith('gepard.org.ua') and u.path.startswith('/ua/') and not re.search(r'\.(jpe?g|png|webp|gif|pdf)$', u.path, re.I):
                p = u.path if u.path.endswith('/') else u.path + '/'
                out.append(f'<a href="@{p}">{inner}</a>')
            elif href.startswith('tel:') or href.startswith('mailto:'):
                out.append(f'<a href="{escape(href)}">{inner}</a>')
            else:
                out.append(inner)
            continue
        inner = sanitize(ch, base)
        if name in ('p', 'li', 'td', 'th', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i'):
            txt = clean_text(BeautifulSoup(inner, 'html.parser').get_text())
            if not txt and '<img' not in inner:
                continue
        attrs = ''
        if name in ('td', 'th'):
            for k in ('colspan', 'rowspan'):
                if ch.get(k): attrs += f' {k}="{escape(ch.get(k))}"'
        out.append(f'<{name}{attrs}>' + (inner if name != 'br' else '') + (f'</{name}>' if name != 'br' else ''))
    return ''.join(out)

def escape(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

def is_boiler(el):
    t = el.get_text(' ', strip=True)
    if not t: return True
    head = t[:80]
    if any(b.lower() in head.lower() for b in BOILER_TEXT):
        return True
    if el.find_parent(class_='widget_nav_menu') or el.select_one('.widget_nav_menu'):
        return True
    return False

def faq_of(s):
    items = []
    for it in s.select('.vc_tta-panel, .mkd-accordion-holder .mkd-title-holder'):
        pass
    # accordion (mikado)
    for acc in s.select('.mkd-accordion-holder'):
        titles = acc.select('.mkd-title-holder, .mkd-accordion-title')
        contents = acc.select('.mkd-accordion-content')
        for t, c in zip(titles, contents):
            q = clean_text(t.get_text(' '))
            a = sanitize(c, '')
            if q and a: items.append({'q': q, 'a': a})
    for p in s.select('.vc_tta-panel'):
        t = p.select_one('.vc_tta-panel-title'); b = p.select_one('.vc_tta-panel-body')
        if t and b:
            items.append({'q': clean_text(t.get_text(' ')), 'a': sanitize(b, '')})
    return items

def strip_faq_numbers(q):
    return re.sub(r'^[❶-❿\d\.\)\s]+', '', q).strip()

def content_blocks(s, base):
    blocks = []
    c = s.select_one('div.mkd-content') or s.body
    # blog post
    post = c.select_one('.mkd-post-text-inner .mkd-post-content') or c.select_one('.mkd-post-content')
    if post and not c.select('.wpb_text_column'):
        for junk in post.select('.mkd-post-info, .mkd-post-image, .mkd-share, .mkd-tags-holder, .mkd-post-info-bottom, h2.mkd-post-title, .mkd-post-title'):
            junk.decompose()
        return [sanitize(post, base)]
    for col in c.select('.wpb_text_column, .mkd-section-title-holder, .wpb_single_image'):
        if col.find_parent(class_='wpb_text_column'):
            continue
        row = col.find_parent(class_='vc_row')
        trim = False
        if is_boiler(col):
            if len(col.get_text(' ', strip=True)) > 1500 and col.find('h2') and not col.find_parent(class_='widget_nav_menu'):
                trim = True
            else:
                continue
        if col.find_parent(class_='widget_nav_menu'):
            continue
        if 'wpb_single_image' in col.get('class', []):
            continue  # decorative images handled separately
        h = sanitize(col, base)
        if trim and '<h2' in h:
            h = h[h.index('<h2'):]
        if clean_text(BeautifulSoup(h, 'html.parser').get_text()):
            blocks.append(h)
    return blocks

def car_of(s, base):
    car = {}
    single = s.select_one('.gepard-car-single')
    if not single: return None
    car['price'] = clean_text(s.select_one('.gepard-car-single__price').get_text(' ')) if s.select_one('.gepard-car-single__price') else ''
    st = s.select_one('.gepard-car-status'); car['status'] = clean_text(st.get_text(' ')) if st else ''
    specs = []
    for sp in s.select('.gepard-car-single__spec'):
        parts = [clean_text(x.get_text(' ')) for x in sp.find_all(recursive=False) if clean_text(x.get_text(' '))]
        if len(parts) >= 2: specs.append([parts[0], ' '.join(parts[1:])])
        else:
            t = clean_text(sp.get_text(' ')); k, _, v = t.partition(' '); specs.append([k, v])
    car['specs'] = specs
    d = s.select_one('.gepard-car-single__description')
    car['description'] = sanitize(d, base) if d else ''
    imgs = []
    for th in s.select('.gepard-car-gallery__thumb'):
        src = th.get('data-full') or th.get('data-src') or th.get('href')
        if not src:
            im = th.find('img'); src = im and (img_src(im))
            if src: src = re.sub(r'-\d{2,4}x\d{2,4}(\.\w+)$', r'\1', src)
        if src:
            src = urljoin(base, src); imgs.append(src)
    car['images'] = imgs
    tg = s.select_one('.gepard-cars-button--telegram'); car['telegram'] = tg.get('href') if tg else ''
    return car

def cars_list(s, base):
    items = []
    for card in s.select('.gepard-cars-grid > *, .gepard-car-card, article'):
        a = card.find('a', href=True)
        h = card.find(['h3', 'h2'])
        if not a or not h: continue
        im = card.find('img')
        items.append({'href': urlparse(urljoin(base, a['href'])).path, 'title': clean_text(h.get_text(' ')),
                      'img': urljoin(base, img_src(im)) if im and img_src(im) else '',
                      'text': clean_text(card.get_text(' '))[:600]})
    return items


DROP_MARKERS = ['гарантія на всі роботи, запчастини', 'Наш менеджер передзвонить', 'див. всі ціни',
                'ВАРТІСТЬ РЕГЛАМЕНТНОГО', 'ВАРТІСТЬ ОСНОВНИХ', 'залежно від потужності автомобіля']
DROP_EXACT = ['Встановлення ГБО']

def is_price_table(t):
    head = clean_text((t.find('tr') or t).get_text(' ')).lower()
    return ('ціна' in head or 'вартість' in head or 'цена' in head) and len(t.find_all('tr')) <= 60

def post_process(page):
    prices, keep = [], []
    h1 = page['h1'].lower()
    for i, b in enumerate(page['blocks']):
        bs = BeautifulSoup(b, 'html.parser')
        txt = clean_text(bs.get_text(' '))
        if not txt: continue
        if ('Gepard' in txt and ' - ' in txt and len(txt) < 400) and not bs.find('table'):
            # breadcrumb (possibly with h2 = page title)
            continue
        if 'Льва Толстого' in txt and ('Час' in txt or 'роботи' in txt) and len(txt) < 1500:
            continue
        if txt.startswith('Телефон') and 'Льва Толстого' in txt and '<h2' in b:
            b = b[b.index('<h2'):]
            bs = BeautifulSoup(b, 'html.parser')
            txt = clean_text(bs.get_text(' '))
        if txt in DROP_EXACT: continue
        if any(m in txt for m in DROP_MARKERS) and len(txt) < 700:
            continue
        # remove stray breadcrumb fragments at the start of a block
        for a in bs.find_all('a', recursive=False):
            if a.get_text(strip=True) == 'СТО - Gepard':
                nxt = a
                while nxt is not None and not (isinstance(nxt, Tag) and nxt.name in ('h2','h3','p','ul','ol','table')):
                    n2 = nxt.next_sibling; nxt.extract(); nxt = n2
        # price tables
        for t in bs.find_all('table'):
            if is_price_table(t):
                rows = []
                for tr in t.find_all('tr'):
                    cells = [clean_text(c.get_text(' ')) for c in tr.find_all(['td', 'th'])]
                    cells = [c for c in cells]
                    if len(cells) >= 2 and not any(k in cells[1].lower() for k in ('ціна', 'вартість')):
                        rows.append(cells[:4])
                    elif len(cells) == 1 and cells[0]:
                        rows.append([cells[0]])  # group header
                if rows:
                    prices.append(rows)
                    prev = t.find_previous_sibling()
                    if prev is not None and prev.name in ('h2', 'h3') and re.search(r'(Ціна|Вартість|Цін|ціни|вартість|Прайс)', prev.get_text()):
                        prev.decompose()
                    t.decompose()
        # drop heading duplicating h1
        first = bs.find(['h2'])
        if first is not None and i < 3 and clean_text(first.get_text()).lower() == h1:
            first.decompose()
        # unwrap empty paragraphs
        for p in bs.find_all('p'):
            if not clean_text(p.get_text()) and not p.find('img'):
                p.decompose()
        out = str(bs).strip()
        if clean_text(BeautifulSoup(out, 'html.parser').get_text()) or '<img' in out:
            keep.append(out)
    page['blocks'] = keep
    page['prices'] = prices

pages = []
for f in sorted(glob.glob(os.path.join(PAGES, '*.html'))):
    html = open(f, encoding='utf-8', errors='ignore').read()
    s = BeautifulSoup(html, 'html.parser')
    path = path_of(f)
    if path == '/ua/' : pass
    base = 'https://gepard.org.ua' + path
    title = clean_text(s.title.get_text()) if s.title else ''
    md = s.find('meta', attrs={'name': 'description'})
    h1s = [clean_text(h.get_text(' ')) for h in s.find_all('h1')]
    og = s.find('meta', attrs={'property': 'og:image'})
    faq = [{'q': strip_faq_numbers(x['q']), 'a': x['a']} for x in faq_of(s)]
    blocks = content_blocks(s, base)
    page = {
        'path': path, 'file': os.path.basename(f), 'title': title,
        'description': md['content'].strip() if md and md.get('content') else '',
        'h1': h1s[0] if h1s else '', 'og_image': og['content'] if og else '',
        'blocks': blocks, 'faq': faq,
    }
    car = car_of(s, base)
    if car: page['car'] = car; IMAGES.update(car['images'])
    if '/avto-v-' in path: page['cars'] = cars_list(s, base)
    # post date/category for blog
    pt = s.find('meta', attrs={'property': 'article:published_time'})
    if s.select_one('article.category-blog-ua'):
        page['post'] = True
        if pt: page['date'] = pt['content'][:10]
        if og and og.get('content'): page['image'] = og['content']; IMAGES.add(og['content'])
    fimg = s.select_one('.mkd-post-image img')
    if fimg and img_src(fimg):
        page['image'] = re.sub(r'-\d{2,4}x\d{2,4}(\.\w+)$', r'\1', urljoin(base, img_src(fimg))); IMAGES.add(page['image'])
    post_process(page)
    pages.append(page)

# global pass: drop blocks repeated on many pages (template boilerplate)
import collections
norm = lambda b: clean_text(BeautifulSoup(b, 'html.parser').get_text(' '))
freq = collections.Counter(norm(b) for p in pages for b in set(p['blocks']))
for p in pages:
    p['blocks'] = [b for b in p['blocks'] if not (freq[norm(b)] > 3 and len(norm(b)) < 600) and 'залежно від потужності' not in b]
json.dump(pages, open(OUT, 'w'), ensure_ascii=False, indent=1)
open(OUT.replace('.json', '-images.txt'), 'w').write('\n'.join(sorted(IMAGES)))
print(len(pages), 'pages;', len(IMAGES), 'images')
