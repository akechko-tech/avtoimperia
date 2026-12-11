#!/usr/bin/env python3
"""Общий инструмент помощников 0.80: Википедия и Commons БЕЗ api.php.

С адреса рабочей среды api.php, rest.php и api/rest_v1 отвечают 429 («слишком много запросов») — их не трогаем вовсе.
Работает обычный index.php: вики-текст (action=raw), поиск (страница поиска), страница статьи (межъязыковые ссылки),
файлы Commons (описание и адрес картинки). Все помощники ходят через этот файл:
  - один общий кэш на диске (страница качается один раз на всех);
  - одна общая очередь: между двумя запросами ВСЕХ помощников — не меньше секунды (замок на файле);
  - при отказе 429 или 5xx — пауза с удвоением, и её видят все.
Свои загрузчики не пишите и запросы параллельно не пускайте: иначе адрес закроют совсем.

Как модуль (python3):
    import sys; sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools'); import wk
    text = wk.raw('en', '1955 Mille Miglia')          # вики-текст; '' — статьи нет. Перенаправления раскрыты.
    src  = wk.source('en', '1955 Mille Miglia')       # {'url','lang','title','fetched'} — для поля sources
    hits = wk.search('it', 'Coppa Acerbo 1937', 8)    # [названия статей]
    ll   = wk.langlinks('en', 'Mille Miglia')         # {'it':'Mille Miglia','ru':'Милле Милья',…} (тяжёлый запрос — по нужде)
    box  = wk.infobox(text)                           # {'поле':'значение'} первой карточки (или wk.infobox(text,'Infobox motor race'))
    f    = wk.files('Monza circuit map 1955', 10)     # [названия файлов Commons]
    info = wk.file_info('File:Monza 1955.svg')        # {'title','desc' (вики-текст описания),'url' (Special:FilePath)}
Из оболочки:
    python3 wk.py raw en "1955 Mille Miglia" | head
    python3 wk.py search it "Coppa Acerbo 1937"
    python3 wk.py langlinks en "Mille Miglia"
    python3 wk.py files "Monza circuit map"
"""
import fcntl, hashlib, html, json, os, re, subprocess, sys, time, urllib.parse

CACHE = os.environ.get('WK_CACHE', '/home/claude/work/cache-0.80/wk')
UA = 'AvtoimperiaResearch/0.80 (github.com/akechko-tech/avtoimperia)'
GAP = 1.0            # секунд между запросами всех помощников вместе
LOCK = os.path.join(CACHE, '_queue.lock')
os.makedirs(CACHE, exist_ok=True)


def _host(lang):
    return 'commons.wikimedia.org' if lang == 'commons' else lang + '.wikipedia.org'


def _fetch(url, tries=6):
    """Тело ответа (str) или None. Кэш по адресу; общая очередь; повтор при 429/5xx."""
    key = os.path.join(CACHE, hashlib.sha1(url.encode()).hexdigest())
    if os.path.exists(key + '.txt'):
        return open(key + '.txt', encoding='utf-8').read()
    if os.path.exists(key + '.404'):
        return None
    wait = 20
    for _ in range(tries):
        with open(LOCK, 'a+') as lk:
            fcntl.flock(lk, fcntl.LOCK_EX)
            lk.seek(0)
            try:
                nxt = float(lk.read().strip() or 0)
            except ValueError:
                nxt = 0.0
            now = time.time()
            if nxt > now:
                time.sleep(min(nxt - now, 300))
            r = subprocess.run(['curl', '-s', '-L', '-m', '60', '-w', '\n%{http_code}', '-H', 'User-Agent: ' + UA, url], capture_output=True)
            body, _, code = r.stdout.decode('utf-8', 'replace').rpartition('\n')
            bad = code in ('429', '500', '502', '503', '504', '000')
            lk.seek(0); lk.truncate(); lk.write(str(time.time() + (wait if bad else GAP))); lk.flush()
            fcntl.flock(lk, fcntl.LOCK_UN)
        if code == '200':
            open(key + '.txt', 'w', encoding='utf-8').write(body)
            return body
        if code in ('404', '410'):
            open(key + '.404', 'w').write('')
            return None
        if not bad:
            return None
        wait = min(600, wait * 2)
    return None


def _url(lang, title, **kw):
    q = {'title': title.replace(' ', '_')}
    q.update(kw)
    return 'https://' + _host(lang) + '/w/index.php?' + urllib.parse.urlencode(q)


def raw(lang, title, depth=0):
    """Вики-текст статьи; перенаправление раскрывается (до трёх раз). Нет статьи — ''."""
    t = _fetch(_url(lang, title, action='raw'))
    if not t:
        return ''
    m = re.match(r'\s*#\s*(?:REDIRECT|перенаправление|WEITERLEITUNG|REDIRECTION|RINVIA|REDIRECCIÓN|転送|OMDIRIGERING|PŘESMĚRUJ|DOORVERWIJZING)\s*:?\s*\[\[([^\]|#]+)', t, re.I)
    if m and depth < 3:
        return raw(lang, m.group(1).strip(), depth + 1)
    return t


def target(lang, title, depth=0):
    """Название статьи после перенаправлений (для адреса источника)."""
    t = _fetch(_url(lang, title, action='raw')) or ''
    m = re.match(r'\s*#\s*\w+\s*:?\s*\[\[([^\]|#]+)', t)
    if m and depth < 3:
        return target(lang, m.group(1).strip(), depth + 1)
    return title


def source(lang, title):
    """Запись для поля sources. revid через api.php недоступен — ставим дату загрузки."""
    t = target(lang, title)
    return {'url': 'https://' + _host(lang) + '/wiki/' + urllib.parse.quote(t.replace(' ', '_')), 'lang': lang, 'title': t,
            'fetched': time.strftime('%Y-%m-%d')}


def search(lang, q, n=8, ns=0):
    """Поиск по страницам (обычная страница поиска). Возвращает названия."""
    h = _fetch('https://' + _host(lang) + '/w/index.php?' + urllib.parse.urlencode({'search': q, 'ns%d' % ns: '1', 'fulltext': '1', 'limit': str(n)}))
    if not h:
        return []
    out = []
    for m in re.finditer(r'<div class="mw-search-result-heading">\s*<a href="[^"]*" title="([^"]+)"', h):
        t = html.unescape(m.group(1))
        if t not in out:
            out.append(t)
    return out[:n]


def langlinks(lang, title):
    """Межъязыковые ссылки со страницы статьи: {язык: название}."""
    h = _fetch('https://' + _host(lang) + '/wiki/' + urllib.parse.quote(title.replace(' ', '_')))
    out = {}
    if not h:
        return out
    for m in re.finditer(r'<a[^>]+href="https://([a-z\-]+)\.wikipedia\.org/wiki/([^"]+)"[^>]*class="[^"]*interlanguage-link-target', h):
        out[m.group(1)] = urllib.parse.unquote(m.group(2)).replace('_', ' ')
    for m in re.finditer(r'<a[^>]+class="[^"]*interlanguage-link-target[^"]*"[^>]+href="https://([a-z\-]+)\.wikipedia\.org/wiki/([^"]+)"', h):
        out.setdefault(m.group(1), urllib.parse.unquote(m.group(2)).replace('_', ' '))
    return out


def _split_top(s, sep='|'):
    """Деление по разделителю вне {{…}} и [[…]]."""
    out, cur, d1, d2, i = [], [], 0, 0, 0
    while i < len(s):
        two = s[i:i + 2]
        if two == '{{':
            d1 += 1; cur.append(two); i += 2; continue
        if two == '}}':
            d1 -= 1; cur.append(two); i += 2; continue
        if two == '[[':
            d2 += 1; cur.append(two); i += 2; continue
        if two == ']]':
            d2 -= 1; cur.append(two); i += 2; continue
        if s[i] == sep and d1 == 0 and d2 == 0:
            out.append(''.join(cur)); cur = []; i += 1; continue
        cur.append(s[i]); i += 1
    out.append(''.join(cur))
    return out


def templates(text, name_re):
    """Все шаблоны, чьё имя подходит под name_re: [(имя, {поле: значение})]. Позиционные поля — '1', '2', …"""
    out = []
    for m in re.finditer(r'\{\{\s*(' + name_re + r')\s*(?=[|}\n])', text, re.I):
        i, d = m.end(), 1
        while i < len(text) and d > 0:
            two = text[i:i + 2]
            if two == '{{':
                d += 1; i += 2
            elif two == '}}':
                d -= 1; i += 2
            else:
                i += 1
        body = text[m.end():i - 2]
        f, pos = {}, 0
        for part in _split_top(body)[1:]:
            if '=' in part and not re.match(r'\s*(\[\[|\{\{)', part.split('=', 1)[0][-2:] or ''):
                k, v = part.split('=', 1)
                if re.match(r'^[\w \-]+$', k.strip()):
                    f[k.strip()] = v.strip(); continue
            pos += 1
            f[str(pos)] = part.strip()
        out.append((m.group(1).strip(), f))
    return out


def infobox(text, name_re=r'Infobox[^|}\n]*'):
    """Поля первой карточки статьи ({} — карточки нет)."""
    T = templates(text, name_re)
    return T[0][1] if T else {}


def plain(v):
    """Вики-разметка → простой текст (ссылки, сноски, простые шаблоны)."""
    if v is None:
        return ''
    v = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', v, flags=re.S)
    v = re.sub(r'<!--.*?-->', '', v, flags=re.S)
    v = re.sub(r'\{\{(?:convert|cvt)\|([\d.,]+)\|([^|}]+)[^}]*\}\}', r'\1 \2', v, flags=re.I)
    v = re.sub(r'\{\{(?:flagicon|flag|flagcountry|flagu)\|([^|}]+)[^}]*\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{(?:nowrap|small|lang\|[a-z\-]+)\|([^{}]*)\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', v)
    v = re.sub(r"'{2,}", '', v)
    v = re.sub(r'<br\s*/?>', '; ', v, flags=re.I)
    v = re.sub(r'<[^>]+>', '', v)
    return html.unescape(re.sub(r'[ \t]+', ' ', v)).strip()


def files(q, n=10):
    """Поиск файлов на Commons: названия вида 'File:….svg'."""
    return search('commons', q, n, ns=6)


def file_info(name):
    """Описание файла Commons (вики-текст страницы файла) и постоянный адрес картинки."""
    if not name.startswith('File:'):
        name = 'File:' + name
    return {'title': name, 'desc': raw('commons', name),
            'url': 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(name[5:].replace(' ', '_')),
            'page': 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(name.replace(' ', '_'))}


def download(name, path, width=None):
    """Скачать файл Commons в path (через Special:FilePath; width — ширина в пикселях для растра). True — удалось."""
    u = file_info(name)['url'] + ('?width=%d' % width if width else '')
    with open(LOCK, 'a+') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        r = subprocess.run(['curl', '-s', '-L', '-m', '120', '-o', path, '-w', '%{http_code}', '-H', 'User-Agent: ' + UA, u], capture_output=True)
        lk.seek(0); lk.truncate(); lk.write(str(time.time() + GAP)); lk.flush()
        fcntl.flock(lk, fcntl.LOCK_UN)
    return r.stdout.decode().strip() == '200' and os.path.getsize(path) > 0


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__)
    elif a[0] == 'raw':
        sys.stdout.write(raw(a[1], a[2]))
    elif a[0] == 'search':
        print('\n'.join(search(a[1], ' '.join(a[2:]))))
    elif a[0] == 'langlinks':
        print(json.dumps(langlinks(a[1], a[2]), ensure_ascii=False, indent=1))
    elif a[0] == 'files':
        print('\n'.join(files(' '.join(a[1:]))))
    elif a[0] == 'infobox':
        print(json.dumps({k: plain(v) for k, v in infobox(raw(a[1], a[2])).items()}, ensure_ascii=False, indent=1))
