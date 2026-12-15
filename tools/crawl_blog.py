import urllib.request, re, os, time
from bs4 import BeautifulSoup
out='site/pages'; posts=[]
for n in range(1,13):
    u='https://gepard.org.ua/ua/category/blog-ua/' + (f'page/{n}/' if n>1 else '')
    for i in range(3):
        try:
            html=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read().decode('utf-8','ignore'); break
        except Exception as e: time.sleep(2); html=''
    s=BeautifulSoup(html,'html.parser')
    for h in s.select('article h2 a, .mkd-post-title a'):
        href=h['href'].split('#')[0]
        if href not in posts: posts.append(href)
    print('page',n,len(posts),flush=True)
open('site/blog_posts.txt','w').write('\n'.join(posts))
for i,u in enumerate(posts):
    p=re.sub(r'^https://gepard.org.ua/','',u).strip('/').replace('/','__')
    f=f'{out}/{p}.html'
    if os.path.exists(f) and os.path.getsize(f)>5000: continue
    for k in range(3):
        try:
            html=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read().decode('utf-8','ignore')
            open(f,'w').write(html); break
        except Exception as e: time.sleep(2)
print('done',len(posts))
