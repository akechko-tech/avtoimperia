#!/usr/bin/env python3
"""Премьеры из статей о моделях: разбор страниц поиска Википедии (только из общего кэша, сеть не нужна).
Берётся статья, если её название начинается с известной марки, а в выдержке рядом с «выставка + год» стоит глагол показа.
Источник записи — сама статья о модели (адрес en-Википедии); пометка via=search: полный текст статьи не читался."""
import re, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk
import fetch_search as fs
from makes import maker_of, airmaker_of

DEB = r'(debut|introduc|unveil|launch|present|premi[eè]r|reveal|first shown|first appear|first seen|announc|first displayed|first exhibited|made its (?:first )?(?:public )?appearance|world premiere)'
SHOWN = r'(shown|exhibit|display|appear|showcas|on show|on display|stand at)'
P = lib.Parts('30-search')
skipped = {}
air = []
n_rows = n_hit = 0
for g in lib.game_rows():
    h, y = g['h'], g['y']
    if h not in fs.Q:
        continue
    hits = lib.search_hits('en', fs.query(h, y), fs.N, net=False)
    if hits is None:
        continue
    n_rows += 1
    phrases = [p.format(y=y).lower() for p in fs.Q[h]]
    deb = []
    for title, snip in hits:
        low = snip.lower()
        pos = [low.find(p) for p in phrases if p in low]
        if not pos:
            continue
        i = min(pos)
        ctx = low[max(0, i - 160):i + 200]
        kind = 'премьера' if re.search(DEB, ctx) else ('показана на выставке' if re.search(SHOWN, ctx) else None)
        if not kind:
            continue
        marque = bool(re.search(r'\((?:[^)]*automobile[^)]*|car|marque)\)$', title)) or (maker_of(title) or '').lower() == title.lower()
        am = airmaker_of(title)
        if am and not maker_of(title) or (am and h == 'paris' and re.search(r'aero|aircraft|air show|aéronautique|aviation|flew|flight|biplane|monoplane|fighter|bomber', low)):
            if am.lower() != title.lower() and not re.search(r'\((?:company|aircraft manufacturer)\)$', title):
                air.append((h if h.startswith('air-') else 'air-paris', int(y), title, am, kind))
            continue
        if re.search(r'\((?:company|engineer|designer|racing driver|businessman|coachbuilder)\)$', title) or not (maker_of(title) or marque):
            skipped[title] = skipped.get(title, 0) + 1
            continue
        m = re.search(r'\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+' + y, ctx)
        car = re.sub(r'\s*\([^)]*\)$', '', title)
        deb.append({'car': car, 'article': title, 'note': ('марка; ' if marque else '') + kind + ' (по выдержке поиска)', 'via': 'search', '_month': lib.MON[m.group(1)] if m else None, **({'maker': car} if marque else {})})
    if h.startswith('air-'):
        deb = []            # у авиасалонов машины не нужны — самолёты собраны выше в air
    for d in deb:
        P.add(h, int(y), P.src('en', d['article']) if False else 'en:' + d['article'], add={'debuts': [d]})
        P.sources['en:' + d['article']] = {'url': 'https://en.wikipedia.org/wiki/' + d['article'].replace(' ', '_'), 'lang': 'en', 'title': d['article'], 'fetched': None, 'via': 'страница поиска en.wikipedia.org (выдержка), текст статьи не загружался'}
    n_hit += bool(deb)
# самолёты из тех же страниц поиска («Paris Salon in 1919» — это и авиасалон в Гран-Пале)
for hh, y, title, am, kind in air:
    P.add(hh, y, 'en:' + title, add={'debuts': [{'car': title, 'maker': am, 'article': title, 'note': kind + ' (по выдержке поиска)'}]}, kind='air-extra')
    P.sources['en:' + title] = {'url': 'https://en.wikipedia.org/wiki/' + title.replace(' ', '_'), 'lang': 'en', 'title': title, 'fetched': None, 'via': 'страница поиска en.wikipedia.org (выдержка), текст статьи не загружался'}
import time
day = time.strftime('%Y-%m-%d')
for s in P.sources.values():
    s['fetched'] = day
P.save()
print('выставок со страницей поиска', n_rows, 'с находками', n_hit)
json.dump(dict(sorted(skipped.items(), key=lambda x: -x[1])), open(os.path.join(lib.ROOT, 'parts', '30-search.skipped.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
