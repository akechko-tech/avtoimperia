#!/usr/bin/env python3
"""0.81 · трассы, 81.Т22: карточка-лицензия пилота (вместо фото) и истории пилотов → game/src/js/02k-lic81-data.js.

Источники:
  research/0.81/drivers/bio_*.tsv — истории помощников (status ok, у каждой — ссылка на источник);
  research/0.81/series/*_champions.tsv — чемпионы серий по годам (Википедия и др.);
  F1 — чемпионы мира среди пилотов 1950–1999 и чемпионат Европы 1935–1938 (общеизвестные итоги сезонов).
Гражданство: у пилотов из протоколов (p80_*) в игре записана страна гонки, а не пилота, — берём его из первой фразы истории
(«британский гонщик», «итальянец»); у остальных — поле игры. Не нашлось — флага на карточке нет."""
import csv, glob, json, os, re, unicodedata, urllib.parse
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
D = os.path.join(R, 'research/0.81/drivers')
S = os.path.join(R, 'research/0.81/series')
OUT = os.path.join(R, 'game/src/js/02k-lic81-data.js')

# --- истории
BIO, LAT, NAT = {}, {}, {}
NATW = [(r'британ|англичан|английск|шотланд|валлий', 'uk'), (r'американ', 'us'), (r'итальян', 'it'), (r'француз|французск', 'fr'),
        (r'немец|немецк|германск|западногерман', 'de'), (r'бельги', 'be'), (r'швейцар', 'ch'), (r'австрий|австриец', 'at'),
        (r'голланд|нидерланд', 'nl'), (r'аргентин', 'ar'), (r'бразил', 'br'), (r'австрали', 'au'), (r'японск|японец|японка', 'jp'),
        (r'швед', 'se'), (r'финн|финск|финлянд', 'fi'), (r'испан', 'es'), (r'мексикан', 'mx'), (r'канад', 'ca'),
        (r'новозеланд', 'nz'), (r'южноафрикан|юар', 'za'), (r'датч|датск', 'dk'), (r'норвеж', 'no'), (r'чехословац|чешск|чех ', 'cs'),
        (r'польск|поляк', 'pl'), (r'венгер|венгр', 'hu'), (r'советск', 'su'), (r'португал', 'pt'), (r'ирланд', 'ie'),
        (r'монегаск', 'mc'), (r'сиамск|таиланд|тайск', 'th'), (r'гонконг', 'hk'), (r'макао|макаоск', 'mo'), (r'китайск', 'cn'),
        (r'уругвай', 'uy'), (r'чилий', 'cl'), (r'венесуэл', 've'), (r'колумби', 'co'), (r'марокк', 'ma'), (r'родези', 'rh')]
def clean(t):
    t = re.sub(r'\s*\([^()]*(p80_|pj80_|дубль|запис[иь] в списке)[^()]*\)', '', t)
    t = re.sub(r'\s+', ' ', t).strip()
    return t
for f in sorted(glob.glob(os.path.join(D, 'bio_*.tsv'))):
    for r in list(csv.reader(open(f, encoding='utf-8'), delimiter='\t'))[1:]:
        if len(r) < 5 or r[4].strip() != 'ok' or not r[1].strip(): continue
        i, bio, yrs, src = r[0].strip(), clean(r[1]), r[2].strip(), r[3].strip()
        url = re.search(r'https?://[^\s|,;]+', src)
        if not url: continue   # без ссылки на источник истории нет
        BIO[i] = [bio, yrs, url.group(0)]
        m = re.search(r'en\.wikipedia\.org/wiki/([^\s#?|,;]+)', src)
        if m:
            t = urllib.parse.unquote(m.group(1)).replace('_', ' ')
            if not re.match(r'^\d{4} ', t): LAT.setdefault(i, re.sub(r'\s*\(.*?\)', '', t))
        first = bio[:200].lower()   # первая фраза (в «S. F. Edge» точка — не конец фразы); берём самое раннее упоминание
        hits = [(m.start(), cc) for pat, cc in NATW for m in [re.search(pat, first)] if m]
        if hits: NAT[i] = min(hits)[1]

# --- титулы: [фамилия латиницей, первая буква имени, что, год]
def norm(s): return unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower().strip()
def key(name):
    p = [w for w in re.split(r'[\s.]+', norm(name)) if w and w not in ('jr', 'sr', 'ii', 'iii')]
    return (p[-1], p[0][0]) if p else None
T = []
F1 = {1950: 'Giuseppe Farina', 1951: 'Juan Manuel Fangio', 1952: 'Alberto Ascari', 1953: 'Alberto Ascari', 1954: 'Juan Manuel Fangio',
      1955: 'Juan Manuel Fangio', 1956: 'Juan Manuel Fangio', 1957: 'Juan Manuel Fangio', 1958: 'Mike Hawthorn', 1959: 'Jack Brabham',
      1960: 'Jack Brabham', 1961: 'Phil Hill', 1962: 'Graham Hill', 1963: 'Jim Clark', 1964: 'John Surtees', 1965: 'Jim Clark',
      1966: 'Jack Brabham', 1967: 'Denny Hulme', 1968: 'Graham Hill', 1969: 'Jackie Stewart', 1970: 'Jochen Rindt', 1971: 'Jackie Stewart',
      1972: 'Emerson Fittipaldi', 1973: 'Jackie Stewart', 1974: 'Emerson Fittipaldi', 1975: 'Niki Lauda', 1976: 'James Hunt',
      1977: 'Niki Lauda', 1978: 'Mario Andretti', 1979: 'Jody Scheckter', 1980: 'Alan Jones', 1981: 'Nelson Piquet', 1982: 'Keke Rosberg',
      1983: 'Nelson Piquet', 1984: 'Niki Lauda', 1985: 'Alain Prost', 1986: 'Alain Prost', 1987: 'Nelson Piquet', 1988: 'Ayrton Senna',
      1989: 'Alain Prost', 1990: 'Ayrton Senna', 1991: 'Ayrton Senna', 1992: 'Nigel Mansell', 1993: 'Alain Prost', 1994: 'Michael Schumacher',
      1995: 'Michael Schumacher', 1996: 'Damon Hill', 1997: 'Jacques Villeneuve', 1998: 'Mika Hakkinen', 1999: 'Mika Hakkinen'}
for y, n in F1.items(): T.append([*key(n), 'чемпион мира', y, 'f1'])
for y, n in {1931: 'Ferdinando Minoia', 1932: 'Tazio Nuvolari', 1935: 'Rudolf Caracciola', 1936: 'Bernd Rosemeyer', 1937: 'Rudolf Caracciola', 1938: 'Rudolf Caracciola'}.items():
    T.append([*key(n), 'чемпион Европы', y, 'eu'])
def rd(f): return list(csv.DictReader(open(os.path.join(S, f), encoding='utf-8'), delimiter='\t'))
for r in rd('champcar_champions.tsv'):
    if r.get('driver') and key(r['driver']): T.append([*key(r['driver']), 'чемпион ' + (r.get('sanction') or 'США'), int(r['year'][:4]), 'us'])
for r in rd('nascar_champions.tsv'):
    if r.get('driver') and key(r['driver']): T.append([*key(r['driver']), 'чемпион NASCAR', int(r['year'][:4]), 'us'])
for r in rd('wrc_champions.tsv'):
    if r.get('drivers_champion') and key(r['drivers_champion']): T.append([*key(r['drivers_champion']), 'чемпион мира по ралли', int(r['year'][:4]), 'wrc'])
SER = {'British Touring Car': 'чемпион Британии', 'Australian Touring Car': 'чемпион Австралии', 'Deutsche Rennsport': 'чемпион DRM',
       'Deutsche Tourenwagen': 'чемпион DTM'}
for r in rd('national_champions.tsv'):
    d = r.get('champion_driver') or ''
    if not d or not key(d): continue
    lab = next((v for k, v in SER.items() if k in r['series']), 'чемпион страны')
    try: T.append([*key(d), lab, int(r['year']), r['country'].lower()])
    except ValueError: pass
T = [t for t in T if t[0] and len(t[0]) > 1]
js = ('/* 0.81 · трассы, 81.Т22 — карточка-лицензия пилота и истории пилотов (tools/gen_lic81.py). Истории — помощники по источникам, у каждой ссылка. */\n'
      'const LIC81_BIO=' + json.dumps(BIO, ensure_ascii=False, separators=(',', ':')) + ';\n'
      'const LIC81_LAT=' + json.dumps(LAT, ensure_ascii=False, separators=(',', ':')) + ';\n'
      'const LIC81_NAT=' + json.dumps(NAT, separators=(',', ':')) + ';\n'
      'const LIC81_TITLES=' + json.dumps(T, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(OUT, 'w', encoding='utf-8').write(js)
print('истории', len(BIO), 'латиница', len(LAT), 'гражданство', len(NAT), 'титулов', len(T), round(len(js) / 1024), 'КБ')
