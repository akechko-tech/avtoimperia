#!/usr/bin/env python3
"""Загрузка вики-текста статей Википедии в кэш и выдержки из него.

  wiki.py get <lang> "Title 1" "Title 2" ...       — скачать (до 50 названий в запросе), кэш: CACHE/<lang>/<title>.json
  wiki.py show <lang> "Title" [--sec RE] [--grep RE] [--ctx N] [--max N] [--lead] [--toc] [--box]
  wiki.py search <lang> "query"                    — поиск статей
  wiki.py img <lang> "Title" ...                   — заглавная картинка статьи и её лицензия на Commons

Кэш — вне репозитория: /home/claude/work/cache-0.80/heroes/.
"""
import sys, os, json, re, time, urllib.parse, urllib.request, argparse

CACHE = '/home/claude/work/cache-0.80/heroes'
UA = 'AvtoimperiaResearch/0.80 (github.com/akechko-tech/avtoimperia)'
_last = [0.0]


def api(host, params, tries=7):
    params = dict(params, format='json', formatversion='2', maxlag='5')
    url = 'https://%s/w/api.php?%s' % (host, urllib.parse.urlencode(params))
    delay = 2.0
    for i in range(tries):
        dt = time.time() - _last[0]
        if dt < 0.5:
            time.sleep(0.5 - dt)
        _last[0] = time.time()
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                body = r.read().decode('utf-8')
            if body.lstrip().startswith('{'):
                js = json.loads(body)
                if 'error' in js and js['error'].get('code') == 'maxlag':
                    time.sleep(delay); delay *= 1.7; continue
                return js
        except Exception as e:  # 429 и сетевые сбои — ждём и повторяем
            sys.stderr.write('retry %d: %s\n' % (i + 1, str(e)[:80]))
        time.sleep(delay)
        delay *= 1.8
    raise SystemExit('API failed: ' + url[:200])


def cpath(lang, title):
    safe = re.sub(r'[/\\:*?"<>|]', '_', title.replace(' ', '_'))
    return os.path.join(CACHE, lang, safe + '.json')


def get(lang, titles, force=False):
    os.makedirs(os.path.join(CACHE, lang), exist_ok=True)
    need = [t for t in titles if force or not os.path.exists(cpath(lang, t))]
    for i in range(0, len(need), 40):
        chunk = need[i:i + 40]
        js = api('%s.wikipedia.org' % lang, {'action': 'query', 'prop': 'revisions', 'rvprop': 'content|ids|timestamp',
                                             'rvslots': 'main', 'redirects': '1', 'titles': '|'.join(chunk)})
        q = js.get('query', {})
        norm = {n['from']: n['to'] for n in q.get('normalized', [])}
        red = {n['from']: n['to'] for n in q.get('redirects', [])}
        pages = {p['title']: p for p in q.get('pages', [])}
        for t in chunk:
            t2 = norm.get(t, t)
            t3 = red.get(t2, t2)
            p = pages.get(t3)
            rec = {'lang': lang, 'asked': t, 'title': t3, 'missing': True}
            if p and not p.get('missing') and p.get('revisions'):
                rv = p['revisions'][0]
                rec = {'lang': lang, 'asked': t, 'title': t3, 'revid': rv['revid'], 'ts': rv.get('timestamp'),
                       'url': 'https://%s.wikipedia.org/wiki/%s' % (lang, urllib.parse.quote(t3.replace(' ', '_'))),
                       'text': rv['slots']['main']['content']}
            json.dump(rec, open(cpath(lang, t), 'w', encoding='utf-8'), ensure_ascii=False)
    out = []
    for t in titles:
        rec = json.load(open(cpath(lang, t), encoding='utf-8'))
        out.append(rec)
    return out


def clean(w):
    w = re.sub(r'<!--.*?-->', '', w, flags=re.S)
    w = re.sub(r'<ref[^>]*/>', '', w)
    w = re.sub(r'<ref[^>]*>.*?</ref>', '', w, flags=re.S)
    # convert-шаблоны: оставить число и единицу
    w = re.sub(r'\{\{(?:convert|cvt)\|([^|}]+)\|([^|}]+)[^}]*\}\}', r'\1 \2', w, flags=re.I)
    w = re.sub(r'\{\{(?:nowrap|nobr|lang\|[a-z-]+|ill|interlanguage link)\|([^|}]+)[^}]*\}\}', r'\1', w, flags=re.I)
    w = re.sub(r'\{\{(?:US\$|USD|GBP|£|DM|FRF|JPY|¥|ITL|SEK|INR)\|([^|}]+)[^}]*\}\}', r'\1 (money)', w, flags=re.I)
    w = re.sub(r'\{\{(?:Inflation|formatprice|Format price)[^}]*\}\}', '', w, flags=re.I)
    for _ in range(4):  # прочие шаблоны без вложенности — убрать
        w = re.sub(r'\{\{(?!Infobox)[^{}]{0,2500}\}\}', '', w, flags=re.I)
    w = re.sub(r'\[\[(?:File|Image|Datei|Fichier|Файл|Bild|Soubor|ファイル|Immagine)\s*:[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]', '', w, flags=re.I)
    w = re.sub(r'\[\[[^\]|]*\|([^\]]*)\]\]', r'\1', w)
    w = re.sub(r'\[\[([^\]]*)\]\]', r'\1', w)
    w = re.sub(r"'{2,}", '', w)
    w = re.sub(r'\[https?://\S+\s+([^\]]*)\]', r'\1', w)
    w = re.sub(r'\[https?://\S+\]', '', w)
    w = re.sub(r'&nbsp;', ' ', w)
    w = re.sub(r'<br\s*/?>', '; ', w)
    w = re.sub(r'</?(?:small|sub|sup|center|div|span|abbr|blockquote|u|s|i|b)[^>]*>', '', w)
    w = re.sub(r'\n{3,}', '\n\n', w)
    return w


def sections(w):
    """[(level, title, text)], первый — лид."""
    parts = re.split(r'^(={2,5})\s*(.*?)\s*=+\s*$', w, flags=re.M)
    out = [(1, '(lead)', parts[0])]
    for i in range(1, len(parts), 3):
        out.append((len(parts[i]), parts[i + 1], parts[i + 2]))
    return out


def infobox(w):
    m = re.search(r'\{\{\s*(?:Infobox|Ficha|Infobox_|Карточка|Infobox Unternehmen|Infobox Société|Infobox Biographie|Azienda|Bio|Infobox företag)', w, flags=re.I)
    if not m:
        return ''
    i = m.start(); d = 0; k = i
    while k < len(w):
        if w.startswith('{{', k): d += 1; k += 2; continue
        if w.startswith('}}', k):
            d -= 1; k += 2
            if d == 0: break
            continue
        k += 1
    return w[i:k]


def show(lang, title, a):
    rec = get(lang, [title])[0]
    if rec.get('missing'):
        print('MISSING', lang, title); return
    w = rec['text']
    print('## %s:%s revid=%s len=%d' % (lang, rec['title'], rec['revid'], len(w)))
    secs = sections(w)
    if a.toc:
        print(' | '.join('%s%s(%d)' % ('·' * (l - 2) if l > 1 else '', t, len(x)) for l, t, x in secs))
    if a.box:
        b = infobox(w)
        b = re.sub(r'<ref[^>]*/>', '', b); b = re.sub(r'<ref[^>]*>.*?</ref>', '', b, flags=re.S)
        b = re.sub(r'\[\[[^\]|]*\|([^\]]*)\]\]', r'\1', b); b = re.sub(r'\[\[([^\]]*)\]\]', r'\1', b)
        b = re.sub(r'\n\s*\|\s*(?:[a-z_ ]*(?:logo|image|caption|alt|size|website|homepage|signature|coordinates|map)[a-z_ 0-9]*)\s*=[^\n]*', '', b, flags=re.I)
        print(b[:a.max if a.max else 2500])
    budget = a.max or 6000
    outp = []
    if a.lead:
        outp.append(clean(secs[0][2]).strip())
    if a.sec:
        rx = re.compile(a.sec, re.I)
        # раздел и его подразделы
        i = 0
        while i < len(secs):
            l, t, x = secs[i]
            if l > 1 and rx.search(t):
                outp.append('=== %s ===\n%s' % (t, clean(x).strip()))
                j = i + 1
                while j < len(secs) and secs[j][0] > l:
                    outp.append('--- %s ---\n%s' % (secs[j][1], clean(secs[j][2]).strip()))
                    j += 1
                i = j; continue
            i += 1
    if a.grep:
        rx = re.compile(a.grep, re.I)
        c = clean(w)
        # по предложениям/строкам
        lines = re.split(r'(?<=[.!?。])\s+|\n', c)
        ctx = a.ctx
        seen = set()
        for i, ln in enumerate(lines):
            if rx.search(ln):
                for j in range(max(0, i - ctx), min(len(lines), i + ctx + 1)):
                    if j not in seen and lines[j].strip():
                        seen.add(j); outp.append(lines[j].strip())
    s = '\n'.join(outp)
    print(s[:budget])
    if len(s) > budget:
        print('…[cut %d of %d]' % (budget, len(s)))


def img(lang, titles):
    js = api('%s.wikipedia.org' % lang, {'action': 'query', 'prop': 'pageimages', 'piprop': 'name|original', 'redirects': '1', 'titles': '|'.join(titles)})
    res = {}
    for p in js.get('query', {}).get('pages', []):
        res[p['title']] = p.get('pageimage')
    files = ['File:' + f for f in res.values() if f]
    lic = {}
    for i in range(0, len(files), 40):
        j2 = api('commons.wikimedia.org', {'action': 'query', 'prop': 'imageinfo', 'iiprop': 'extmetadata', 'titles': '|'.join(files[i:i + 40])})
        norm = {n['to']: n['from'] for n in j2.get('query', {}).get('normalized', [])}
        for p in j2.get('query', {}).get('pages', []):
            ii = (p.get('imageinfo') or [{}])[0].get('extmetadata', {})
            key = norm.get(p['title'], p['title'])
            lic[key] = None if p.get('missing') and not p.get('imageinfo') else {
                'license': (ii.get('LicenseShortName') or {}).get('value'),
                'artist': re.sub(r'<[^>]+>', '', (ii.get('Artist') or {}).get('value', ''))[:80],
                'date': re.sub(r'<[^>]+>', '', (ii.get('DateTimeOriginal') or {}).get('value', ''))[:40]}
    for t, f in res.items():
        k = 'File:' + f if f else None
        print(json.dumps({'page': t, 'file': k, 'commons': lic.get(k) if k else None}, ensure_ascii=False))


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'get':
        for r in get(sys.argv[2], sys.argv[3:]):
            print(r['lang'], r['asked'], '->', r.get('title'), r.get('revid', 'MISSING'), len(r.get('text', '')))
    elif cmd == 'search':
        js = api('%s.wikipedia.org' % sys.argv[2], {'action': 'query', 'list': 'search', 'srsearch': sys.argv[3], 'srlimit': '8'})
        for s in js['query']['search']:
            print(s['title'], '|', s['size'])
    elif cmd == 'img':
        img(sys.argv[2], sys.argv[3:])
    elif cmd == 'show':
        ap = argparse.ArgumentParser()
        ap.add_argument('lang'); ap.add_argument('title')
        ap.add_argument('--sec'); ap.add_argument('--grep'); ap.add_argument('--ctx', type=int, default=0)
        ap.add_argument('--max', type=int, default=0)
        ap.add_argument('--lead', action='store_true'); ap.add_argument('--toc', action='store_true'); ap.add_argument('--box', action='store_true')
        a = ap.parse_args(sys.argv[2:])
        show(a.lang, a.title, a)
