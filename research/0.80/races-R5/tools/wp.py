#!/usr/bin/env python3
"""Загрузка вики-текста статей Википедии с кэшем на диске.
Использование:
  wp.py get <lang> <Название> [<Название> ...]   — скачать (если нет в кэше) и показать размер, revid
  wp.py search <lang> <запрос>                    — поиск
  wp.py show <lang> <Название>                    — напечатать вики-текст из кэша (качает при необходимости)
  wp.py links <lang> <Название>                   — межъязыковые ссылки
Кэш: /home/claude/work/cache-0.80/races-R5/<lang>/<название>.json
"""
import sys, os, json, time, urllib.parse, urllib.request, urllib.error, hashlib, re
CACHE = '/home/claude/work/cache-0.80/races-R5'
UA = 'AvtoimperiaResearch/0.80 (github.com/akechko-tech/avtoimperia)'
_last = [0.0]

def _req(url):
    """Запрос с паузой и повтором при 429 (общий адрес с другими помощниками — лимит общий)."""
    err = None
    for attempt in range(10):
        dt = time.time() - _last[0]
        if dt < 0.6:
            time.sleep(0.6 - dt)
        _last[0] = time.time()
        r = urllib.request.Request(url, headers={'User-Agent': UA})
        try:
            with urllib.request.urlopen(r, timeout=60) as f:
                return json.loads(f.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            err = e
            ra = e.headers.get('retry-after') if e.headers else None
            wait = float(ra) if ra and ra.isdigit() else 2
            time.sleep(wait + 1.5 * attempt + (hash(url) % 7) / 5.0)
        except Exception as e:
            err = e
            time.sleep(2 + attempt * 2)
    raise err

def _path(lang, title):
    safe = re.sub(r'[^\w\-\. ]', '_', title)[:120]
    h = hashlib.md5(title.encode('utf-8')).hexdigest()[:6]
    d = os.path.join(CACHE, lang)
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, f'{safe}.{h}.json')

def get(lang, titles, force=False):
    """Возвращает {title: {'title','revid','text','missing'}}; следует перенаправлениям."""
    out = {}
    todo = []
    for t in titles:
        p = _path(lang, t)
        if os.path.exists(p) and not force:
            out[t] = json.load(open(p, encoding='utf-8'))
        else:
            todo.append(t)
    for i in range(0, len(todo), 20):
        chunk = todo[i:i+20]
        url = (f'https://{lang}.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content|ids'
               f'&rvslots=main&format=json&formatversion=2&redirects=1&titles=' + urllib.parse.quote('|'.join(chunk)))
        j = _req(url)
        q = j.get('query', {})
        norm = {n['from']: n['to'] for n in q.get('normalized', [])}
        red = {n['from']: n['to'] for n in q.get('redirects', [])}
        pages = {p['title']: p for p in q.get('pages', [])}
        for t in chunk:
            t2 = norm.get(t, t)
            t3 = red.get(t2, t2)
            p = pages.get(t3)
            if p and not p.get('missing') and 'revisions' not in p and len(chunk) > 1:
                out.update(get(lang, [t], force=True))
                continue
            if not p or p.get('missing') or 'revisions' not in p:
                rec = {'asked': t, 'title': t3, 'missing': True, 'revid': None, 'text': None, 'lang': lang}
            else:
                rv = p['revisions'][0]
                rec = {'asked': t, 'title': p['title'], 'missing': False, 'revid': rv['revid'],
                       'text': rv['slots']['main']['content'], 'lang': lang}
            json.dump(rec, open(_path(lang, t), 'w', encoding='utf-8'), ensure_ascii=False)
            out[t] = rec
    return out

def search(lang, query, limit=10):
    url = (f'https://{lang}.wikipedia.org/w/api.php?action=query&list=search&srlimit={limit}&format=json&srsearch='
           + urllib.parse.quote(query))
    j = _req(url)
    return [(s['title'], s.get('size')) for s in j.get('query', {}).get('search', [])]

def langlinks(lang, title):
    url = (f'https://{lang}.wikipedia.org/w/api.php?action=query&prop=langlinks&lllimit=500&format=json&formatversion=2&redirects=1&titles='
           + urllib.parse.quote(title))
    j = _req(url)
    out = {}
    for p in j.get('query', {}).get('pages', []):
        for l in p.get('langlinks', []):
            out[l['lang']] = l['title']
    return out

def url_of(lang, title):
    return f'https://{lang}.wikipedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_'))

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'get':
        for t, r in get(sys.argv[2], sys.argv[3:]).items():
            print(t, '->', r['title'], 'MISSING' if r['missing'] else (r['revid'], len(r['text'])))
    elif cmd == 'search':
        for t, s in search(sys.argv[2], ' '.join(sys.argv[3:])):
            print(s, t)
    elif cmd == 'show':
        r = get(sys.argv[2], [sys.argv[3]])[sys.argv[3]]
        print('#', r['title'], r['revid'])
        print(r['text'])
    elif cmd == 'links':
        for k, v in sorted(langlinks(sys.argv[2], sys.argv[3]).items()):
            print(k, v)
