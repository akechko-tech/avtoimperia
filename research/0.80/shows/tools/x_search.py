#!/usr/bin/env python3
"""Премьеры из статей о моделях: разбор страниц поиска Википедии (только из общего кэша, сеть не нужна).
Берётся статья, если её название начинается с известной марки, а в выдержке рядом с «выставка + год» стоит глагол показа.
Источник записи — сама статья о модели (адрес en-Википедии); пометка via=search: полный текст статьи не читался."""
import re, sys, os, json, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk
import fetch_search as fs
from makes import maker_of, airmaker_of

DEB = r'(debut|introduc|unveil|launch|present|premi[eè]r|reveal|first shown|first appear|first seen|announc|first displayed|first exhibited|made its (?:first )?(?:public )?appearance|world premiere)'
SHOWN = r'(shown|exhibit|display|appear|showcas|on show|on display|stand at)'
P = lib.Parts('30-search')
GY = collections.defaultdict(list)
for _g in lib.game_rows():
    GY[(_g['h'], int(_g['y']))].append(int(_g['m']))
skipped = {}
air = []
made = set()
n_rows = n_hit = 0
targets = [(g['h'], g['y']) for g in lib.game_rows()]
ap = os.path.join(lib.ROOT, 'hand', 'air.json')
airyears = collections.defaultdict(set)
for l in open(os.path.join(lib.ROOT, 'parts', '17-air-paris.jsonl'), encoding='utf-8'):
    airyears['air-paris'].add(json.loads(l)['year'])
for r in json.load(open(ap, encoding='utf-8'))['rows']:
    for yy in (range(r['years'][0], r['years'][1] + 1, r.get('step', 1)) if 'years' in r else [r['year']]):
        airyears[r['h']].add(yy)
for hh in ('air-paris', 'air-farnborough', 'air-ila', 'air-maks', 'air-sbac'):
    targets += [(hh, str(yy)) for yy in sorted(airyears[hh])]
targets += [('air-olympia', str(yy)) for yy in range(1909, 1931)] + [('air-sbac', str(yy)) for yy in range(1932, 1948)] + [('air-ila', str(yy)) for yy in range(1957, 2000)]
targets = list(dict.fromkeys(targets))
for h, y in targets:
    if h not in fs.Q:
        continue
    hits = lib.search_hits('en', fs.query(h, y), fs.N, net=False)
    if hits is None:
        continue
    n_rows += 1
    phrases = [p.format(y=y).lower() for p in fs.Q[h] if '{y}' in p]        # только обороты с годом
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
        if h.startswith('air-'):
            am = airmaker_of(title)
            bad = re.search(r'crash|^List of|Squadron|in aviation|^\d{4}|disaster|\bWing\b|\bGroup\b|\bRAF\b|Regiment|Airshow|Air Show|Airport|Aerodrome|Company$|Aircraft$|Aviation$|\(company\)|\(aircraft manufacturer\)', title)
            if not bad and (am and am.lower() != title.lower() or (re.search(r'\d', title) and not maker_of(title))):
                air.append((h, int(y), title, am, kind))
            else:
                skipped[title] = skipped.get(title, 0) + 1
            continue
        if re.search(r'\b(?:engine|transmission|platform)s?$|\b(?:Company|Motors|Cars|Limited|Ltd|Corporation|Works|Group)$', title):
            skipped[title] = skipped.get(title, 0) + 1
            continue
        base = re.sub(r'\s*\([^)]*\)$', '', title)
        marque = bool(re.search(r'\((?:[^)]*automobile[^)]*|car|marque|carmaker)\)$', title)) or (maker_of(base) or '').lower() == base.lower() or title.startswith('Automobiles ')
        am = airmaker_of(title, strict=True)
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
    # месяц выставки — только из оборота «… Show in October 1922» в выдержке
    mons = collections.Counter()
    first = {}
    for title, snip in hits:
        if re.search(r'aero|aircraft|aviation|biplane|monoplane', snip.lower()) or (airmaker_of(title) and not maker_of(title)):
            continue                      # авиасалон того же года шёл в другие дни
        for mm in re.finditer(r'(?:show|salon|exhibition|olympia|earls court|motorfair)\s+(?:in|of)\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+' + y, snip.lower()):
            mons[lib.MON[mm.group(1)]] += 1
            first.setdefault(lib.MON[mm.group(1)], title)
    twin = len(GY[(h, int(y))]) > 1
    if mons and not h.startswith('air-') and not twin:
        mo = mons.most_common(1)[0][0]
        if len(mons) == 1 or mons.most_common(2)[0][1] > mons.most_common(2)[1][1]:
            P.add(h, int(y), 'en:' + first[mo], set={'date': {'from': None, 'to': None, 'month': mo}, '_month_note': 'месяц — из выдержки поиска («… Show in <месяц> %s»), статей с таким оборотом: %d' % (y, mons[mo])})
            P.sources['en:' + first[mo]] = {'url': 'https://en.wikipedia.org/wiki/' + first[mo].replace(' ', '_'), 'lang': 'en', 'title': first[mo], 'fetched': None, 'via': 'страница поиска en.wikipedia.org (выдержка), текст статьи не загружался'}
    if twin:
        # две выставки в год: премьера уходит к той, чей месяц ближе к месяцу из выдержки; без месяца — к обеим
        ms = sorted(GY[(h, int(y))])
        for d in deb:
            if d.get('_month'):
                d['_slot'] = 'ab'[min((0, 1), key=lambda i: min(abs(ms[i] + 1 - d['_month']), 12 - abs(ms[i] + 1 - d['_month'])))]
    if h.startswith('air-'):
        deb = []            # у авиасалонов машины не нужны — самолёты собраны выше в air
    for d in deb:
        P.add(h, int(y), 'en:' + d['article'], set=({'_slot': d['_slot']} if d.get('_slot') else {}), add={'debuts': [d]})
        P.sources['en:' + d['article']] = {'url': 'https://en.wikipedia.org/wiki/' + d['article'].replace(' ', '_'), 'lang': 'en', 'title': d['article'], 'fetched': None, 'via': 'страница поиска en.wikipedia.org (выдержка), текст статьи не загружался'}
    n_hit += bool(deb)
# самолёты из тех же страниц поиска («Paris Salon in 1919» — это и авиасалон в Гран-Пале)
for hh, y, title, am, kind in air:
    if hh == 'air-olympia' and ('air-olympia', y) not in made:
        made.add(('air-olympia', y))
        P.add(hh, y, 'en:' + title, set={'held': True, 'name': {'orig': 'Olympia Aero Show (International Aero Exhibition)', 'ru': None}, 'venue': {'name': 'Olympia', 'city': 'London', 'country': 'GB'}, '_rule': 'запись создана по упоминаниям выставки этого года в статьях о самолётах (выдержки поиска); статьи о самой выставке в Википедии не найдено'}, kind='air')
    P.add(hh, y, 'en:' + title, add={'debuts': [{'car': title, 'maker': am, 'article': title, 'note': kind + ' (по выдержке поиска)'}]}, kind='air-extra')
    P.sources['en:' + title] = {'url': 'https://en.wikipedia.org/wiki/' + title.replace(' ', '_'), 'lang': 'en', 'title': title, 'fetched': None, 'via': 'страница поиска en.wikipedia.org (выдержка), текст статьи не загружался'}
import time
day = time.strftime('%Y-%m-%d')
for s in P.sources.values():
    s['fetched'] = day
P.save()
print('выставок со страницей поиска', n_rows, 'с находками', n_hit)
json.dump(dict(sorted(skipped.items(), key=lambda x: -x[1])), open(os.path.join(lib.ROOT, 'parts', '30-search.skipped.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
