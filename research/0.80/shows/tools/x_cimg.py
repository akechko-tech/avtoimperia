#!/usr/bin/env python3
"""Снимки выставки года на Commons: разбор страниц поиска файлов (из общего кэша). Берётся файл, в названии которого есть год выставки
(и нет другого года) и слово выставки. Автор и лицензия — потом, со страницы файла (tools/build.py).
С ключом --queue печатает строки очереди «file<TAB>File:…» для первых кандидатов."""
import re, sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
import fetch_search as fs

KW = {'paris': r"salon[^,;]{0,25}auto|auto[^,;]{0,40}salon|mondial de l'auto|paris motor show|autosalon",
      'london': r'motor show|motor exhibition|earls court|olympia|motorfair',
      'ny': r'new york (?:international )?auto(?:mobile)? show|nyias|madison square garden auto|grand central palace',
      'chicago': r'chicago auto(?:mobile)? show', 'tokyo': r'tokyo motor show|東京モーターショー|all japan motor show',
      'frankfurt': r'\biaa\b|automobil-?ausstellung|frankfurt motor show', 'berlin': r'automobil-?ausstellung|\biaa\b|autoschau|auto-?ausstellung',
      'turin': r'salone[^,;]{0,40}(?:torino|turin)|(?:torino|turin)[^,;]{0,30}(?:salone|auto show|motor show)', 'milan': r'salone[^,;]{0,40}milan|milan[^,;]{0,30}salone',
      'air-paris': r'a[ée]ronautique|locomotion a[ée]rienne|aviation|bourget|paris air ?show|aero salon',
      'air-farnborough': r'farnborough|sbac', 'air-ila': r'luftfahrt(?:schau|ausstellung)|ila[^a-z]{0,6}(?:berlin|hannover|sch[öo]nefeld|19\d\d)|(?:berlin|hannover)[^,;]{0,20}\bila\b', 'air-maks': r'maks|макс'}
BAD = r'course automobile|meeting|machine agricole|arts m[ée]nagers|nautique|de provence|peinture|r[ée]tromobile|poster stamp|timbre'
P = lib.Parts('19-cimg')
day = time.strftime('%Y-%m-%d')
targets = [(g['h'], g['y']) for g in lib.game_rows()]
ap = os.path.join(lib.ROOT, 'airshows.jsonl')
if os.path.exists(ap):
    targets += [(json.loads(l)['h'], str(json.loads(l)['year'])) for l in open(ap, encoding='utf-8')]
n = 0
first = []
pool = {}            # (площадка, год из названия файла) → кандидаты; страница поиска одного года даёт и снимки других лет
years_of = {}
for h, y in dict.fromkeys(targets):
    years_of.setdefault(h, set()).add(y)
for h, y in dict.fromkeys(targets):
    if h not in fs.QC:
        continue
    q = fs.QC[h].format(y=y)
    hits = lib.search_hits('commons', q, 30, net=False, ns=6)
    if hits is None:
        continue
    n += 1
    for title, snip in hits:
        name = title[5:] if title.startswith('File:') else title
        if not re.search(r'\.(jpe?g|png|tiff?|gif)$', name, re.I):
            continue
        years = set(re.findall(r'(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)', name))
        if len(years) != 1 or not (years & years_of[h]):
            continue
        if not re.search(KW[h], name.lower()) or re.search(BAD, name.lower()) or (h == 'air-ila' and not re.search(r'ILA|Luftfahrt', name)):            # слово выставки — в самом названии файла
            continue
        fy = years.pop()
        c = pool.setdefault((h, fy), {})
        c.setdefault('File:' + name, q)
for (h, fy), c in sorted(pool.items()):
    items = list(c.items())[:5]
    sid = 'commons:поиск «%s»' % items[0][1]
    P.sources[sid] = {'url': lib.search_url('commons', items[0][1], 30, ns=6), 'lang': 'commons', 'title': 'поиск файлов: ' + items[0][1], 'fetched': day}
    P.add(h, int(fy), sid, add={'images': [{'commons': f, 'what': re.sub(r'\.\w+$', '', f[5:]) + ' — найден поиском Commons, год и выставка — по названию файла'} for f, q in items]}, kind='air-extra' if h.startswith('air-') else 'show')
    first.append(items[0][0])
nf = len(pool)
P.save()
print('снимки Commons: выставок со страницей поиска', n, 'с кандидатами', nf)
if '--queue' in sys.argv:
    open(os.path.join(lib.HERE, 'queue_cimg.txt'), 'w', encoding='utf-8').write('\n'.join('file\t' + f for f in dict.fromkeys(first)) + '\n')
