import re, os, sys, time, hashlib, urllib.request
from urllib.parse import urljoin, urlparse
from bs4 import BeautifulSoup
base='https://gepard.org.ua/ua/'
out='site/pages'; os.makedirs(out, exist_ok=True)
seen=set(); queue=[base]; maxn=int(sys.argv[1]) if len(sys.argv)>1 else 200
def norm(u):
    u=u.split('#')[0].split('?')[0]
    if not u.endswith('/') and '.' not in u.rsplit('/',1)[-1]: u+='/'
    return u
log=open('site/crawl.log','w')
while queue and len(seen)<maxn:
    u=queue.pop(0)
    if u in seen: continue
    seen.add(u)
    try:
        req=urllib.request.Request(u, headers={'User-Agent':'Mozilla/5.0'})
        html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
    except Exception as e:
        log.write(f'ERR {u} {e}\n'); continue
    name=urlparse(u).path.strip('/').replace('/','__') or 'root'
    open(f'{out}/{name}.html','w').write(html)
    log.write(f'OK {u}\n'); log.flush()
    s=BeautifulSoup(html,'html.parser')
    for a in s.find_all('a',href=True):
        h=norm(urljoin(u,a['href']))
        p=urlparse(h)
        if p.netloc!='gepard.org.ua' or not p.path.startswith('/ua/'): continue
        if any(x in p.path for x in ['/wp-','/feed','/page/','/tag/','/author/']): continue
        if re.search(r'\.(jpg|png|pdf|webp|jpeg)$',p.path,re.I): continue
        if h not in seen and h not in queue: queue.append(h)
log.write(f'REMAINING {len(queue)}\n')
for q in queue: log.write(f'Q {q}\n')
