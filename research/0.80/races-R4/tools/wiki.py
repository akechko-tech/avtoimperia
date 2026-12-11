#!/usr/bin/env python3
"""Загрузка вики-текста с кэшем на диске.
Кэш: /home/claude/work/cache-0.80/races-R4/wiki/<lang>/<title>.json
Основной путь — Special:Export (несколько страниц за запрос, с revid): API с общего адреса часто отвечает 429.
Межъязыковые ссылки — через API (langlinks) с ожиданием Retry-After."""
import json, os, sys, time, urllib.parse, urllib.request, urllib.error, hashlib, html, re
import xml.etree.ElementTree as ET
CACHE = '/home/claude/work/cache-0.80/races-R4/wiki'
UA = 'AvtoimperiaResearch/0.80 (github.com/akechko-tech/avtoimperia)'
_last = [0.0]

def _raw(url, data=None, tries=6):
    dt = time.time() - _last[0]
    if dt < 0.4:
        time.sleep(0.4 - dt)
    err = None
    for attempt in range(tries):
        _last[0] = time.time()
        req = urllib.request.Request(url, data=data, headers={'User-Agent': UA})
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                return r.read().decode('utf-8')
        except urllib.error.HTTPError as e:
            err = e
            if e.code == 429:
                ra = int(e.headers.get('retry-after') or 30)
                time.sleep(min(ra, 90) + 1)
            else:
                time.sleep(3 + 3 * attempt)
        except Exception as e:
            err = e
            time.sleep(3 + 3 * attempt)
    raise err

def _path(lang, title):
    safe = title.replace('/', '_').replace(' ', '_')
    if len(safe.encode()) > 180:
        safe = hashlib.md5(title.encode()).hexdigest()
    d = os.path.join(CACHE, lang)
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, safe + '.json')

def host(lang):
    return 'commons.wikimedia.org' if lang == 'commons' else f'{lang}.wikipedia.org'

def api(lang, tries=6, **params):
    params.setdefault('format', 'json')
    params.setdefault('formatversion', '2')
    return json.loads(_raw(f'https://{host(lang)}/w/api.php?' + urllib.parse.urlencode(params), tries=tries))

def _export(lang, titles):
    url = f'https://{host(lang)}/w/index.php?' + urllib.parse.urlencode(
        {'title': 'Special:Export', 'pages': '\n'.join(titles), 'curonly': '1', 'action': 'submit'})
    xml = _raw(url)
    xml = re.sub(r' xmlns="[^"]+"', '', xml, count=1)
    root = ET.fromstring(xml)
    res = {}
    for pg in root.findall('page'):
        title = pg.findtext('title')
        rd = pg.find('redirect')
        rev = pg.find('revision')
        res[title] = {'title': title, 'revid': int(rev.findtext('id')), 'text': rev.findtext('text') or '',
                      'redirect': rd.get('title') if rd is not None else None}
    return res

def _norm(t):
    t = t.replace('_', ' ').strip()
    return t[:1].upper() + t[1:]

def fetch(lang, titles, follow=True):
    """{запрошенное название: {title, revid, text, missing, redirected_from}}"""
    out, need = {}, []
    for t in titles:
        p = _path(lang, t)
        if os.path.exists(p):
            out[t] = json.load(open(p, encoding='utf-8'))
        else:
            need.append(t)
    for i in range(0, len(need), 25):
        chunk = need[i:i + 25]
        res = _export(lang, chunk)
        redirs = {}
        for t in chunk:
            rec = res.get(_norm(t))
            if rec and rec['redirect'] and follow:
                redirs[t] = rec['redirect'].split('#')[0]
        res2 = _export(lang, sorted(set(redirs.values()))) if redirs else {}
        for t in chunk:
            rec = res.get(_norm(t))
            if t in redirs:
                tgt = res2.get(_norm(redirs[t]))
                rec = dict(tgt, redirected_from=t) if tgt else None
            if rec is None:
                rec = {'title': t, 'revid': None, 'text': None, 'missing': True}
            else:
                rec = dict(rec, missing=False)
            rec.update(requested=t, lang=lang, url=f'https://{host(lang)}/wiki/' + urllib.parse.quote(rec['title'].replace(' ', '_'), safe=':/(),'))
            json.dump(rec, open(_path(lang, t), 'w', encoding='utf-8'), ensure_ascii=False)
            out[t] = rec
    return out

def langlinks(lang, titles):
    """{title: {lang: title}} через API, с кэшем."""
    out, need = {}, []
    for t in titles:
        p = _path(lang, 'LL__' + t)
        if os.path.exists(p):
            out[t] = json.load(open(p, encoding='utf-8'))
        else:
            need.append(t)
    for i in range(0, len(need), 50):
        chunk = need[i:i + 50]
        acc = {}
        norm = {}
        cont = {}
        while True:
            js = api(lang, action='query', prop='langlinks', lllimit='max', redirects=1, titles='|'.join(chunk), **cont)
            q = js.get('query', {})
            for n in q.get('normalized', []) + q.get('redirects', []):
                norm[n['from']] = n['to']
            for pg in q.get('pages', []):
                d = acc.setdefault(pg['title'], {})
                for ll in pg.get('langlinks', []):
                    d[ll['lang']] = ll['title']
            if 'continue' in js:
                cont = js['continue']
            else:
                break
        for t in chunk:
            tt = norm.get(t, t); tt = norm.get(tt, tt)
            d = acc.get(tt, {})
            json.dump(d, open(_path(lang, 'LL__' + t), 'w', encoding='utf-8'), ensure_ascii=False)
            out[t] = d
    return out

def search(lang, q, n=5):
    p = _path(lang, 'search_' + hashlib.md5(q.encode()).hexdigest())
    if os.path.exists(p):
        return json.load(open(p))
    js = api(lang, action='query', list='search', srsearch=q, srlimit=n)
    res = [s['title'] for s in js['query']['search']]
    json.dump(res, open(p, 'w'), ensure_ascii=False)
    return res

if __name__ == '__main__':
    lang = sys.argv[1]
    for t, rec in fetch(lang, sys.argv[2:]).items():
        print(t, '->', rec['title'], rec['revid'], 'MISSING' if rec['missing'] else len(rec['text'] or ''))
