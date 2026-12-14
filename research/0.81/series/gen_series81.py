#!/usr/bin/env python3
"""0.81 · трассы, 81.Т15–81.Т20: серии и чемпионаты из исследований помощников → game/src/js/02j-series81-data.js.
Источники — TSV в этой папке (у каждой строки source_url). Этапы национальных чемпионатов без календаря года
строятся по обычным трассам серии и помечаются est (даты условные)."""
import csv, json, re, os, datetime
D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, '../../../game/src/js/02j-series81-data.js')
def rd(f): return list(csv.DictReader(open(os.path.join(D, f), encoding='utf-8'), delimiter='\t'))
MON = {m: i for i, m in enumerate(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'])}
def ymd(s):
    s = (s or '').strip()
    m = re.match(r'(\d{4})-(\d{2})-(\d{2})', s)
    if m: return int(m.group(1)), int(m.group(2)) - 1, int(m.group(3))
    m = re.search(r'(\d{1,2})(?:-\d{1,2})?\s+([A-Za-z]{3})[a-z]*\s+(\d{4})', s)
    if m and m.group(2).lower()[:3] in MON: return int(m.group(3)), MON[m.group(2).lower()[:3]], int(m.group(1))
    return None
CC = {'GB': 'uk', 'UK': 'uk', 'SU': 'ru', 'CS': 'cz', 'CZ': 'cz', 'US': 'us', 'Czech Republic': 'cz', 'United Kingdom': 'uk', 'Germany': 'de',
      'France': 'fr', 'Italy': 'it', 'Spain': 'es', 'Belgium': 'be', 'Netherlands': 'nl', 'Sweden': 'se', 'Finland': 'fi', 'Austria': 'at',
      'Hungary': 'hu', 'Denmark': 'dk', 'Canada': 'ca', 'Mexico': 'mx', 'Japan': 'jp', 'Australia': 'au'}
def cc(x):
    x = (x or '').strip()
    if x in CC: return CC[x]
    if len(x) == 2: return x.lower()
    if ', ' in x: return cc(x.split(', ')[-1])
    return 'us'   # штаты США
SER = {}; R = []
def ser(i, **k): SER[i] = k
def add(sid, y, m, d, name, track, city, host, typ, km, win, make, est=0):
    R.append([sid, y, m, d, name, track, city, host, typ, round(km, 1) if km else 0, win, make, est])
# --- ралли
ser('wrc', n='Чемпионат мира по ралли', reg='world', cls='rally', kind='rally', y0=1973, y1=1999, src='wrc.tsv (Rallypedia, Википедия)', skip='Monte|Safari')
ser('imc', n='Международный кубок производителей (ралли)', reg='world', cls='rally', kind='rally', y0=1970, y1=1972, src='imc.tsv')
for f, sid in (('wrc.tsv', 'wrc'), ('imc.tsv', 'imc')):
    for r in rd(f):
        if r['round'] == 'C': continue
        t = ymd(r['start_date']); y = int(r['year'])
        if re.search(SER[sid].get('skip', '^$'), r['event']) and sid == 'wrc': continue   # Монте-Карло и «Сафари» — уже гонки игры
        add(sid, y, t[1] if t else 5, t[2] if t else 1, r['event'], r['event'], r.get('base_town') or '', cc(r['country']), 'rally', 0, r['winner_driver'], r['winner_make'])
# --- NASCAR
ser('nascar', n='NASCAR', names=[[1949, 'NASCAR Strictly Stock'], [1950, 'NASCAR Grand National'], [1971, 'NASCAR Winston Cup']], reg='us', cls='stock', kind='oval', y0=1949, y1=1999, src='nascar.tsv (Racing-Reference)')
for r in rd('nascar.tsv'):
    t = ymd(r['date']); y = int(r['year'])
    typ = 'circuit' if r['surface'] == 'road' else 'oval'
    km = float(r['race_miles']) * 1.609 if r.get('race_miles') else 0
    add('nascar', y, (t[1] if t[0] == y else 0) if t else 5, (t[2] if t[0] == y else 1) if t else 1, r['race_name'] or r['track'], r['track'], r['city'], 'us', typ, km, r['winner_driver'], r['winner_make'])
# --- чемпионат машин с открытыми колёсами
ser('champ', n='Чемпионат США', names=[[1905, 'Чемпионат AAA'], [1956, 'Чемпионат USAC'], [1979, 'CART']], reg='us', cls='open', kind='oval', y0=1905, y1=1999, src='champcar.tsv (Википедия)', skip='Indianapolis|International 500')
ser('irl', n='Indy Racing League', reg='us', cls='open', kind='oval', y0=1996, y1=1999, src='champcar.tsv (Википедия)')
for r in rd('champcar.tsv'):
    if re.search('Indianapolis 500|500 Mile Sweepstakes|Indianapolis Motor', r['race_name'] + ' ' + r['track']) and 'Indianapolis' in r['track']: continue   # «Инди 500» — уже гонка игры
    t = ymd(r['date']); y = int(r['year'])
    try:
        if r.get('distance_miles') and float(r['distance_miles']) < 75: continue   # заезды-«хиты» ранних лет
    except ValueError: pass
    typ = 'circuit' if r['track_type'] in ('road', 'street') else 'oval'
    km = float(r['distance_miles']) * 1.609 if r.get('distance_miles') else 0
    add('irl' if r['sanction'] == 'IRL' else 'champ', y, t[1] if t else 5, t[2] if t else 1, r['race_name'], r['track'], r['city'], cc(r['state_or_country']), typ, km, r['winner_driver'], (r.get('winner_chassis') or ''))
# --- Trans-Am, Can-Am, IMSA
for sid, nm, y0, y1, cls in (('transam', 'Trans-Am', 1966, 1999, 'sedan'), ('canam', 'Can-Am', 1966, 1986, 'gt'), ('imsa', 'IMSA GT', 1971, 1998, 'gt')):
    ser(sid, n=nm, reg='us', cls=cls, kind='road', y0=y0, y1=y1, src='usroad.tsv (Википедия)')
SID = {'Trans-Am': 'transam', 'Can-Am': 'canam', 'IMSA GT': 'imsa'}
for r in rd('usroad.tsv'):
    sid = SID.get(r['series']); y = int(r['year']); t = ymd(r['date'])
    if not sid: continue
    add(sid, y, t[1] if t else 5, t[2] if t else 1, r['race_name'] or r['track'], r['track'], r['city'], cc(r['state_or_country']), 'circuit', 0, r['winner_driver'], r['winner_make'], 0 if t else 1)
# --- грузовики
ser('etrc', n='Чемпионат Европы по гонкам грузовиков', reg='eu', cls='truck', kind='road', y0=1985, y1=1999, src='etrc.tsv (racingcalendar.net), etrc_champions.tsv (Википедия)')
for r in rd('etrc.tsv'):
    t = ymd(r['date']); y = int(r['year'])
    add('etrc', y, t[1] if t else 5, t[2] if t else 1, r['track'], r['track'], '', cc(r['country']), 'circuit', 0, '', '')
# --- национальные чемпионаты
NAT = [  # id, страна, название, годы, класс, вид, ключ в national_rounds, строка national_series (подстрока)
    ('n_btcc', 'uk', 'Чемпионат Британии среди легковых машин (BSCC/BTCC)', 1958, 1999, 'touring', 'circuit', 'BTCC', 'British Saloon'),
    ('n_bric', 'uk', 'Чемпионат Британии по ралли (RAC)', 1958, 1999, 'rally', 'rally', 'RAC British Rally', 'RAC British Rally'),
    ('n_frst', 'fr', 'Чемпионат Франции среди серийных машин / Супертуризм', 1976, 1999, 'touring', 'circuit', None, 'Supertourisme'),
    ('n_frpr', 'fr', 'Чемпионат Франции по кольцевым гонкам (спорт-прототипы)', 1967, 1986, 'gt', 'circuit', None, 'des circuits'),
    ('n_drm', 'de', 'Немецкий чемпионат по гонкам (DRM)', 1972, 1985, 'gt', 'circuit', None, 'Rennsport'),
    ('n_dtm', 'de', 'Немецкий чемпионат туринговых машин (DTM)', 1984, 1996, 'touring', 'circuit', 'DTM', 'Tourenwagen'),
    ('n_itst', 'it', 'Чемпионат Италии «Супертуризм»', 1990, 1999, 'touring', 'circuit', None, 'Superturismo'),
    ('n_su_f', 'ru', 'Чемпионат СССР по кольцевым гонкам (формулы)', 1955, 1991, 'single', 'circuit', 'Чемпионат СССР', 'formula classes'),
    ('n_su_s', 'ru', 'Чемпионат СССР по кольцевым гонкам (стандартные машины)', 1968, 1991, 'touring', 'circuit', None, 'стандартные'),
    ('n_cs_h', 'cz', 'Чемпионат Чехословакии по гонкам в гору', 1970, 1991, 'touring', 'hill', None, 'do vrchu'),
    ('n_se', 'se', 'Чемпионат Швеции среди легковых машин', 1959, 1999, 'touring', 'circuit', None, 'standardvagnar'),
    ('n_es', 'es', 'Чемпионат Испании среди легковых машин', 1966, 1998, 'touring', 'circuit', None, 'Turismos'),
    ('n_be', 'be', 'Чемпионат Бельгии среди легковых машин', 1972, 1993, 'touring', 'circuit', None, 'Belgian Touring'),
    ('n_nl', 'nl', 'Чемпионат Нидерландов среди легковых машин', 1963, 1999, 'touring', 'circuit', None, 'Toerwagen'),
    ('n_jp_f2', 'jp', 'Чемпионат Японии F2000/F2', 1973, 1986, 'single', 'circuit', None, 'F2000'),
    ('n_jp_f3k', 'jp', 'Чемпионат Японии «Формула-3000»', 1987, 1995, 'single', 'circuit', 'All-Japan F3000', 'F3000'),
    ('n_jp_fn', 'jp', 'Чемпионат Японии «Формула Ниппон»', 1996, 1999, 'single', 'circuit', 'Formula Nippon', 'Nippon'),
    ('n_jtc', 'jp', 'Чемпионат Японии среди туринговых машин (JTC)', 1985, 1998, 'touring', 'circuit', None, 'JTC'),
    ('n_atcc', 'au', 'Чемпионат Австралии среди туринговых машин (ATCC)', 1960, 1999, 'touring', 'circuit', 'ATCC', 'ATCC'),
    ('n_ar_tc', 'ar', 'Турismo Carretera (Аргентина)', 1937, 1999, 'touring', 'circuit', None, 'Turismo Carretera'),
    ('n_br_sc', 'br', 'Сток-кар Бразилии', 1979, 1999, 'touring', 'circuit', None, 'Stock Car Brasil'),
    ('n_za_f', 'za', 'Чемпионат ЮАР (одноместные машины)', 1960, 1986, 'single', 'circuit', None, 'Drivers Championship'),
    ('n_za_tc', 'za', 'Чемпионат ЮАР среди туринговых машин', 1992, 1999, 'touring', 'circuit', None, 'South African Touring'),
    ('n_kr', 'kr', 'Чемпионат Кореи', 1992, 1999, 'touring', 'circuit', None, 'Korea Championship'),
    ('n_cn', 'cn', 'Чемпионат Китая по кольцевым гонкам', 1997, 1999, 'touring', 'circuit', None, 'China national')]
NS = rd('national_series.tsv'); NR = rd('national_rounds.tsv')
for sid, c, nm, y0, y1, cls, kind, key, sub in NAT:
    row = next((r for r in NS if sub.lower() in r['series_name'].lower()), None)
    nm = nm.replace('Турismo', 'Турисмо')
    ser(sid, n=nm, reg=c, cls=cls, kind=kind, y0=y0, y1=y1, nat=1, src='national_series.tsv' + (' — ' + row['source_url'] if row else ''))
    real = {}
    if key:
        for r in NR:
            if r['series'].startswith(key): real.setdefault(int(r['year']), []).append(r)
    tracks = []
    if row and row.get('typical_tracks'):
        tracks = [re.sub(r'\s*\(.*?\)', '', t).strip() for t in row['typical_tracks'].split(',')]
        tracks = [t for t in tracks if t and len(t) < 40 and not re.search('modern|names|others|and', t)]
    m = re.search(r'\d+', (row or {}).get('typical_rounds_per_year') or '')
    nr = max(4, min(10, int(m.group()) if m else 6))
    for y in range(y0, y1 + 1):
        if y in real:
            for r in real[y]:
                t = ymd(r['date'])
                add(sid, y, t[1] if t else 5, t[2] if t else 1, r['track'], r['track'], '', c, 'rally' if kind == 'rally' else kind, 0, r['winner'], r['car'])
        elif tracks:
            for i in range(nr):
                mo = 3 + round(i * 6 / max(1, nr - 1)); tr = tracks[(i + y) % len(tracks)]
                add(sid, y, mo, 10 + (i * 7) % 15, tr, tr, '', c, 'rally' if kind == 'rally' else kind, 0, '', '', 1)
R.sort(key=lambda r: (r[1], r[2], r[3], r[0]))
# --- взносы и регистрация по истории (registration.tsv) — что нашлось
REG = {'wc': [[1981, 1988, 0, 'с 1981 года (договор «Конкорд») — заявка на все этапы сезона; взнос новой команды не найден', 1], [1989, 1993, 50000, 'взнос новой команды $50 000 (1989)', 0], [1994, 1999, 500000, 'взнос новой команды $500 000 (1994)', 0]],
       'wrc': [[1973, 1999, 25000, 'регистрация марки $25 000 (1995) и обязательство ехать все этапы; другие годы — по 1995 году с поправкой на цены', 1]],
       'nascar': [[1949, 1999, 15, 'взноса за заявку нет, техосмотр $15 (1949); лицензии пилота и механика — суммы не найдены', 0]],
       'wsc': [[1991, 1992, 600000, 'чемпионат мира спортивных машин 1991 — $600 000 за машину на сезон', 0]]}
js = '/* 0.81 · трассы, 81.Т15–81.Т20: серии и чемпионаты — данные (research/0.81/series/gen_series81.py; источники — TSV с source_url). Не править руками. */\n'
js += 'const SER81_DEF=' + json.dumps(SER, ensure_ascii=False, separators=(',', ':')) + ';\n'
js += '// [серия, год, месяц 0–11, день, название, трасса, город, страна, вид (oval|circuit|rally|hill), км, победитель, марка, est — даты условные]\n'
js += 'const SER81_R=' + json.dumps(R, ensure_ascii=False, separators=(',', ':')) + ';\n'
js += 'const SER81_REG=' + json.dumps(REG, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(OUT, 'w', encoding='utf-8').write(js)
from collections import Counter
print(len(SER), 'серий,', len(R), 'этапов;', sum(1 for r in R if r[12]), 'с условными датами;', os.path.getsize(OUT) // 1024, 'КБ')
print(Counter(r[0] for r in R).most_common())
