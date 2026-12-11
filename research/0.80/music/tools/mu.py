#!/usr/bin/env python3
"""Помощник темы «музыка» 0.80: поиск звуковых файлов Commons и разбор страниц файлов — ТОЛЬКО через общий wk (index.php, общий кэш и очередь).
  find(q, n)  -> [{'file','dur','snip'}]   страница поиска Commons (пространство File); длительность — из data-durationhint результата поиска
  info(file)  -> {'file','lic':[шаблоны лицензий],'free':bool|None,'author','date','source','desc','cats','raw_len'}  — вики-текст страницы файла
  cand(country, q, n) — find + запись в candidates.jsonl (без повторов)
Из оболочки:  python3 mu.py find "<запрос>" [n]   |   python3 mu.py info "File:…"   |   python3 mu.py cand jp "<запрос>" [n]
"""
import sys, os, re, json, html, time, urllib.parse
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk
D = '/home/claude/avtoimperia/research/0.80/music'
AUD = re.compile(r'\.(ogg|oga|opus|flac|wav|mp3|mid|midi|webm)$', re.I)


def search_url(q, n, ns=6):
    return 'https://commons.wikimedia.org/w/index.php?' + urllib.parse.urlencode({'search': q, 'ns%d' % ns: '1', 'fulltext': '1', 'limit': str(n)})


def find(q, n=100):
    h = wk._fetch(search_url(q, n))          # тот же адрес, что строит wk.search -> общий кэш
    out = []
    if not h:
        return out
    for li in re.split(r'<li class="mw-search-result', h)[1:]:
        m = re.search(r'<div class="mw-search-result-heading">\s*<a href="[^"]*" title="([^"]+)"', li)
        if not m:
            continue
        t = html.unescape(m.group(1))
        d = re.search(r'data-durationhint="(\d+)"', li)
        s = re.search(r'<div class="searchresult">(.*?)</div>', li, re.S)
        dat = re.search(r"<div class='mw-search-result-data'>(.*?)</div>", li, re.S)
        out.append({'file': t, 'dur': int(d.group(1)) if d else None,
                    'snip': html.unescape(re.sub(r'<[^>]+>', '', s.group(1)))[:200] if s else '',
                    'data': html.unescape(re.sub(r'<[^>]+>', '', dat.group(1))) if dat else ''})
    return out


LIC = re.compile(r'\{\{\s*((?:PD|Pd|pd|CC|Cc|cc|GFDL|FAL|Attribution|Copyrighted free use|Licensed-PD|KOGL|GODL|OGL|Mil\.ru|Kremlin\.ru|Anonymous-EU|Musopen|Art Libre|LAL|WTFPL|Open Government|YouTube CC|Bild-PD|EdictGov|Not-PD-US-URAA|PDMark|No known|Pdproject)[^|{}\n]*)')
SELF = re.compile(r'\{\{\s*[Ss]elf\s*\|([^{}]*)\}\}')


def info(name):
    if not name.startswith('File:'):
        name = 'File:' + name
    t = page_cached('commons', name)
    if t is None:
        t = wk.raw('commons', name)
    r = {'file': name, 'raw_len': len(t), 'lic': [], 'free': None, 'author': None, 'date': None, 'source': None, 'desc': None, 'cats': []}
    if not t:
        return r
    lic = [m.group(1).strip() for m in LIC.finditer(t)]
    for m in SELF.finditer(t):
        lic += [p.strip() for p in m.group(1).split('|') if p.strip() and '=' not in p]
    lic = [x for x in lic if x.lower() not in ('pd', 'cc') and not x.lower().startswith('pdproject/')]
    r['lic'] = sorted(set(lic), key=lic.index)
    T = wk.templates(t, r'[Ii]nformation|Musikverket-audio|[Mm]usical[ _]work|[Aa]rtwork|[Bb]ook')
    f = T[0][1] if T else {}
    g = lambda *ks: next((wk.plain(f[k])[:400] for k in ks if f.get(k)), None)
    r['author'] = g('author', 'Author', 'artist', 'composer', 'performer')
    r['performer'] = g('performer', 'performers', 'Performer')
    r['composer'] = g('composer', 'Composer')
    r['date'] = g('date', 'Date', 'performance_date', 'recording date', 'composition date')
    r['label'] = g('record_label', 'label')
    r['rec_title'] = g('title', 'Title')
    r['source'] = g('source', 'Source')
    r['desc'] = g('description', 'Description', 'title', 'Title')
    r['perm'] = g('permission', 'Permission')
    # страницы Public Domain Project (PDP-CH, CC0-CH): сведения лежат строками «Ключ: значение» в описании
    dd = f.get('description') or f.get('Description') or ''
    if 'Title/Work:' in dd or 'Titel:' in dd:
        pd = {}
        dd2 = re.sub(r'<br\s*/?>', '\n', dd)
        for k, key in (('title', r'(?:Title/Work|Titel)'), ('genre', r'Genre(?:\(s\))?'), ('composer', r'(?:Author\(s\)/\(?Composer\(s\)|Composer(?:\(s\))?|Komponist)'), ('arranger', r'Music arranger\(s\)'), ('lyricist', r'Lyricist(?:\(s\))?'),
                       ('performer', r'(?:Performer(?:\(s\))?|Interpret(?:\(en\))?(?: 1)?)'), ('conductor', r'(?:Conductor|Dirigent|Leitung)'), ('place', r'Place of recording'), ('released', r'(?:(?:1st|First) release date|Erstveröffentlichung)'), ('recorded', r'(?:(?:1st|First) recording date|Aufnahmedatum)'), ('vocal', r'Vocal range')):
            m = re.search(r'(?:^|\n|\{\{(?:en|de)\|1=|\|)\s*' + key + r'\s*:\s*([^\n]*)', dd2)
            v = wk.plain(re.sub(r'\}\}\s*$', '', m.group(1))).strip() if m else ''
            pd[k] = None if v.lower() in ('', 'none', 'unknown') else v
        r['pdp'] = pd
        r['desc'] = ' / '.join('%s' % v for v in (pd['title'], pd['genre']) if v)
        r['composer'] = pd['composer']; r['performer'] = '; '.join(x for x in (pd['performer'], pd['conductor']) if x) or None
        r['author'] = r['performer']; r['date'] = pd['recorded'] or pd['released']
    r['cats'] = [c.strip() for c in re.findall(r'\[\[\s*Category\s*:\s*([^\]|]+)', t)]
    nd = re.search(r'\{\{\s*(delete|Delete|Copyvio|copyvio|No permission|no permission|No license|Deletion request|speedy|Speedy|No source|OP)', t)
    r['flag'] = nd.group(1) if nd else None
    L = ' '.join(r['lic']).lower()
    r['free'] = bool(r['lic']) and not r['flag'] and bool(re.search(r'pd|cc|gfdl|fal|attribution|free|kogl|godl|ogl|mil\.ru|kremlin|musopen|libre|anonymous', L))
    r['page'] = 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(name.replace(' ', '_'))
    r['fetched'] = time.strftime('%Y-%m-%d')
    return r


# ---- Пакетная загрузка вики-текста: Special:Export (обычный index.php, не api.php) через wk._fetch — общий кэш и очередь; одна загрузка на 30–40 страниц
import hashlib
import xml.etree.ElementTree as ET
PC = '/home/claude/work/cache-0.80/music/pages'
os.makedirs(PC, exist_ok=True)


def _norm(t):
    t = t.replace('_', ' ').strip()
    if ':' in t and t.split(':', 1)[0] in ('File', 'Category', 'Template'):
        a, b = t.split(':', 1); b = b.strip(); t = a + ':' + b[:1].upper() + b[1:]
    else:
        t = t[:1].upper() + t[1:]
    return t


def _pk(lang, t):
    return os.path.join(PC, hashlib.sha1((lang + '|' + _norm(t)).encode()).hexdigest() + '.txt')


def page_cached(lang, t):
    k = _pk(lang, t)
    return open(k, encoding='utf-8').read() if os.path.exists(k) else None


def pages(lang, titles, chunk=35, follow=True):
    """{название: вики-текст} ('' — нет страницы). Недостающее качается пакетами через Special:Export."""
    titles = [_norm(t) for t in titles if t and t.strip()]
    need = [t for t in dict.fromkeys(titles) if page_cached(lang, t) is None]
    host = 'commons.wikimedia.org' if lang == 'commons' else lang + '.wikipedia.org'
    redirs = {}
    for i in range(0, len(need), chunk):
        part = need[i:i + chunk]
        u = 'https://' + host + '/w/index.php?' + urllib.parse.urlencode({'title': 'Special:Export', 'pages': '\n'.join(part), 'curonly': '1', 'action': 'submit'})
        x = wk._fetch(u)
        got = {}
        if x:
            try:
                root = ET.fromstring(x)
                ns = root.tag.split('}')[0] + '}'
                for pg in root.iter(ns + 'page'):
                    ti = pg.find(ns + 'title').text
                    tx = pg.find(ns + 'revision').find(ns + 'text').text or ''
                    got[_norm(ti)] = tx
            except ET.ParseError:
                pass
        for t in part:
            tx = got.get(t)
            if tx is None:
                # возможно, название нормализовано иначе — ищем без учёта регистра
                low = {k.lower(): k for k in got}
                tx = got.get(low.get(t.lower(), ''), '') if x else None
            if tx is None:
                continue                     # сбой загрузки — не кэшируем
            open(_pk(lang, t), 'w', encoding='utf-8').write(tx)
            m = re.match(r'\s*#\s*\w+\s*:?\s*\[\[([^\]|#]+)', tx)
            if m:
                redirs[t] = _norm(m.group(1))
    out = {}
    if follow and redirs:
        sub = pages(lang, list(redirs.values()), chunk, follow=False)
        for a, b in redirs.items():
            open(_pk(lang, a), 'w', encoding='utf-8').write('#REDIRECT [[' + b + ']]\n' + sub.get(b, ''))
    for t in titles:
        tx = page_cached(lang, t) or ''
        m = re.match(r'#REDIRECT \[\[([^\]]+)\]\]\n', tx)
        if m:
            tx = tx[m.end():]
        out[t] = tx
    return out


def src(lang, title):
    host = 'commons.wikimedia.org' if lang == 'commons' else lang + '.wikipedia.org'
    tx = page_cached(lang, title) or ''
    m = re.match(r'#REDIRECT \[\[([^\]]+)\]\]\n', tx)
    t = m.group(1) if m else _norm(title)
    return {'url': 'https://' + host + '/wiki/' + urllib.parse.quote(t.replace(' ', '_')), 'lang': lang, 'title': t, 'fetched': time.strftime('%Y-%m-%d')}


def cand(country, q, n=100, tag=''):
    p = D + '/candidates.jsonl'
    seen = set()
    if os.path.exists(p):
        for l in open(p, encoding='utf-8'):
            j = json.loads(l); seen.add((j['country'], j['file']))
    res = [x for x in find(q, n) if AUD.search(x['file'])]
    new = 0
    with open(p, 'a', encoding='utf-8') as o:
        for x in res:
            if (country, x['file']) in seen:
                continue
            seen.add((country, x['file'])); new += 1
            o.write(json.dumps({'country': country, 'file': x['file'], 'dur': x['dur'], 'q': q, 'tag': tag, 'snip': x['snip'][:120], 'found': time.strftime('%Y-%m-%d')}, ensure_ascii=False) + '\n')
    return res, new


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'find':
        for x in find(a[1], int(a[2]) if len(a) > 2 else 100):
            print('%5s  %s' % (x['dur'], x['file']))
    elif a[0] == 'info':
        print(json.dumps(info(a[1]), ensure_ascii=False, indent=1))
    elif a[0] == 'cand':
        res, new = cand(a[1], a[2], int(a[3]) if len(a) > 3 else 100)
        print(len(res), 'found,', new, 'new')
        for x in res:
            print('%5s  %s' % (x['dur'], x['file']))
