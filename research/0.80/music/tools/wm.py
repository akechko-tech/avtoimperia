#!/usr/bin/env python3
"""Общие функции: запросы к API Wikimedia Commons и Википедии с кэшем на диске.

Кэш: /home/claude/work/cache-0.80/music/ (вне репозитория). Не чаще ~3 запросов в секунду,
при ответе 429 ждём Retry-After и повторяем.
"""
import hashlib, json, os, re, subprocess, time, urllib.parse

CACHE = '/home/claude/work/cache-0.80/music'
UA = 'AvtoimperiaResearch/0.80 (github.com/akechko-tech/avtoimperia)'
COMMONS = 'https://commons.wikimedia.org/w/api.php'
_last = [0.0]


def wiki(lang):
    return 'https://%s.wikipedia.org/w/api.php' % lang


def get(base, params, fresh=False, tries=8):
    params = dict(params)
    params.setdefault('format', 'json')
    params.setdefault('formatversion', '2')
    q = urllib.parse.urlencode(sorted(params.items()))
    url = base + '?' + q
    key = hashlib.sha1(url.encode()).hexdigest()
    path = os.path.join(CACHE, 'api', key[:2], key + '.json')
    if not fresh and os.path.exists(path):
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    wait = 5
    for i in range(tries):
        dt = time.time() - _last[0]
        if dt < 0.35:
            time.sleep(0.35 - dt)
        _last[0] = time.time()
        r = subprocess.run(['curl', '-sS', '-m', '60', '-A', UA, '-D', '-', url], capture_output=True)
        raw = r.stdout.decode('utf-8', 'replace')
        # заголовки прокси + заголовки ответа + тело
        parts = raw.split('\r\n\r\n')
        body = parts[-1]
        head = '\r\n\r\n'.join(parts[:-1])
        m = re.findall(r'HTTP/\S+ (\d+)', head)
        code = int(m[-1]) if m else 0
        if code == 200:
            try:
                d = json.loads(body)
            except Exception:
                d = None
            if d is not None and 'error' not in d:
                with open(path, 'w', encoding='utf-8') as f:
                    json.dump(d, f, ensure_ascii=False)
                return d
            if d is not None:
                raise RuntimeError('api error %s' % d['error'])
        ra = re.search(r'retry-after: (\d+)', head, re.I)
        w = int(ra.group(1)) + 2 if ra else wait
        time.sleep(min(w, 90))
        wait = min(wait * 2, 60)
    raise RuntimeError('no answer: %s (%s)' % (url, code))


def catmembers(cat, types='file|subcat', base=COMMONS):
    out, cont = [], {}
    while True:
        p = {'action': 'query', 'list': 'categorymembers', 'cmtitle': cat if cat.startswith('Category:') else 'Category:' + cat,
             'cmlimit': '500', 'cmtype': types}
        p.update(cont)
        d = get(base, p)
        out += d.get('query', {}).get('categorymembers', [])
        if 'continue' in d:
            cont = {'cmcontinue': d['continue']['cmcontinue']}
        else:
            return out


def walk(cat, depth=2, seen=None, skip=None):
    """Файлы категории и подкатегорий до глубины depth. Возвращает {файл: категория}."""
    seen = seen if seen is not None else set()
    files = {}
    if cat in seen:
        return files
    seen.add(cat)
    for m in catmembers(cat):
        t = m['title']
        if m['ns'] == 6:
            files.setdefault(t, cat)
        elif m['ns'] == 14 and depth > 0:
            if skip and skip(t):
                continue
            for k, v in walk(t, depth - 1, seen, skip).items():
                files.setdefault(k, v)
    return files


def strip(html):
    s = re.sub(r'<[^>]+>', '', html or '')
    s = s.replace('&amp;', '&').replace('&quot;', '"').replace('&#039;', "'").replace('&nbsp;', ' ').replace('&lt;', '<').replace('&gt;', '>')
    return re.sub(r'\s+', ' ', s).strip()


def fileinfo(titles):
    """extmetadata, длительность, размер, mime для списка файлов (кэшируется пачками по 40)."""
    res = {}
    titles = list(titles)
    for i in range(0, len(titles), 40):
        chunk = titles[i:i + 40]
        d = get(COMMONS, {'action': 'query', 'prop': 'imageinfo|categories', 'cllimit': '500', 'clshow': '!hidden',
                          'iiprop': 'extmetadata|url|size|mediatype|mime|metadata', 'titles': '|'.join(chunk)})
        cont = d.get('continue')
        pages = {p['title']: p for p in d.get('query', {}).get('pages', [])}
        while cont:
            p2 = {'action': 'query', 'prop': 'imageinfo|categories', 'cllimit': '500', 'clshow': '!hidden',
                  'iiprop': 'extmetadata|url|size|mediatype|mime|metadata', 'titles': '|'.join(chunk)}
            p2.update(cont)
            d2 = get(COMMONS, p2)
            for p in d2.get('query', {}).get('pages', []):
                if 'categories' in p:
                    pages.setdefault(p['title'], p).setdefault('categories', [])
                    have = {c['title'] for c in pages[p['title']]['categories']}
                    pages[p['title']]['categories'] += [c for c in p['categories'] if c['title'] not in have]
            cont = d2.get('continue')
        norm = {n['from']: n['to'] for n in d.get('query', {}).get('normalized', [])}
        for t in chunk:
            p = pages.get(norm.get(t, t))
            if not p or 'imageinfo' not in p:
                res[t] = None
                continue
            ii = p['imageinfo'][0]
            em = ii.get('extmetadata', {})
            g = lambda k: strip(em.get(k, {}).get('value', '')) if k in em else ''
            dur = ii.get('duration')
            if dur is None:
                for md in ii.get('metadata') or []:
                    if md.get('name') in ('length', 'playtime_seconds'):
                        try:
                            dur = float(md['value'])
                        except Exception:
                            pass
            res[t] = {
                'title': p['title'], 'pageid': p.get('pageid'), 'url': ii.get('url'), 'descurl': ii.get('descriptionurl'),
                'size': ii.get('size'), 'mime': ii.get('mime'), 'mediatype': ii.get('mediatype'),
                'duration': round(float(dur), 1) if dur else None,
                'license': g('LicenseShortName'), 'license_code': g('License'), 'usage': g('UsageTerms'),
                'artist': g('Artist'), 'credit': g('Credit'), 'date': g('DateTimeOriginal'), 'desc': g('ImageDescription')[:600],
                'objname': g('ObjectName'), 'attr_req': g('AttributionRequired'), 'copyrighted': g('Copyrighted'),
                'restrictions': g('Restrictions'), 'license_url': g('LicenseUrl'),
                'cats': [c['title'][9:] for c in p.get('categories', [])],
            }
    return res


def wikitext(lang, titles):
    """{название: (revid, текст)} — до 50 названий за запрос."""
    out = {}
    titles = list(titles)
    for i in range(0, len(titles), 40):
        d = get(wiki(lang), {'action': 'query', 'prop': 'revisions', 'rvprop': 'content|ids', 'rvslots': 'main', 'redirects': '1',
                             'titles': '|'.join(titles[i:i + 40])})
        q = d.get('query', {})
        red = {r['from']: r['to'] for r in q.get('redirects', [])}
        norm = {n['from']: n['to'] for n in q.get('normalized', [])}
        pages = {p['title']: p for p in q.get('pages', [])}
        for t in titles[i:i + 40]:
            t2 = norm.get(t, t)
            t2 = red.get(t2, t2)
            p = pages.get(t2)
            if p and 'revisions' in p:
                out[t] = (t2, p['revisions'][0]['revid'], p['revisions'][0]['slots']['main']['content'])
            else:
                out[t] = None
    return out


def search(base, q, ns='6', limit=50, offset=0):
    d = get(base, {'action': 'query', 'list': 'search', 'srsearch': q, 'srnamespace': ns, 'srlimit': str(limit), 'sroffset': str(offset)})
    return [r['title'] for r in d.get('query', {}).get('search', [])]


FREE_RE = re.compile(r'^(public domain|pd\b|pd-|cc0|cc[ -]by|cc-by|no restrictions|copyrighted free use|attribution|gfdl|fal|free art)', re.I)


def is_free(info):
    lic = (info.get('license') or '').strip()
    if not lic:
        return False
    if re.search(r'\bNC\b|\bND\b|non-?commercial|fair use', lic, re.I):
        return False
    return bool(FREE_RE.match(lic))


AUDIO_EXT = ('.ogg', '.oga', '.flac', '.mp3', '.wav', '.opus', '.mid', '.midi', '.webm')


def is_audio(title):
    return title.lower().endswith(AUDIO_EXT)
