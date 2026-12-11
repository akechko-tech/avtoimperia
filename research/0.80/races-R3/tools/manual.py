#!/usr/bin/env python3
"""Ручные паспорта R3 (всё, кроме «Индианаполиса 500»): факты выписаны из статей, источник — на группу полей.
DATA[key] = {'S': {'S1': (lang, title), …}, 'gp': заголовок статьи с карточкой Grand Prix (необязательно),
             'na': [поля, не применимые к формату], 'set': {вложенные поля паспорта}, 'diff': [...], 'src': {...}}"""
import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C, gp, indy
import wk
def wk_target(lang, title):
    try: return wk.target(lang, title)
    except Exception: return title

DATA = {}
# русские статьи о серии (название — только если статья есть в кэше)
RU_SERIES = [('vanderbilt', 'ru', 'Кубок Вандербильта'), ('santamonica-1914', 'ru', 'Кубок Вандербильта'), ('santamonica-1916', 'ru', 'Кубок Вандербильта'),
             ('savannah', 'ru', 'Гран-при США'), ('x30184', 'ru', 'Гран-при США'), ('pikes', 'ru', 'Пайкс-Пик (гонка)'), ('daytona1927', 'ru', 'Sunbeam 1000 hp'), ('chicago', 'ru', 'Гонка Chicago Times-Herald')]

def merge(a, b):
    for k, v in b.items():
        if isinstance(v, dict) and isinstance(a.get(k), dict): merge(a[k], v)
        else: a[k] = v

def make(row):
    d = DATA[row['key']]; p = C.base(row)
    for sid, (lang, title) in d.get('S', {}).items():
        p['sources'][sid] = C.src(lang, title)
    if d.get('gp'):
        g = gp.parse(d['gp'])
        if g:
            sid = d.get('gp_sid', 'S1')
            p['held'] = True
            p['name']['orig'] = g.get('name')
            p['date']['from'], p['date']['to'] = g['date']
            v = p['venue']; v['lap_km'] = g.get('lap_km'); v['laps'] = g.get('laps'); v['dist_km'] = g.get('dist_km')
            r = p['result']
            for k in ('winner', 'car', 'time', 'starters', 'classified', 'pole'): r[k] = g.get(k)
            if g.get('avg_kmh'): r['avg_kmh'] = g['avg_kmh']; r['avg_mph'] = g['avg_mph']
            f = g.get('fast')
            if f and f[0]: r['fastest_lap'] = f[0] + (' (%s)' % f[1] if f[1] else '') + (', ' + f[2] if f[2] else '') + (', круг %s' % f[3] if f[3] else '')
            for k in ('date', 'venue', 'result', 'name'): p['src'][k] = sid
    merge(p, d.get('set', {}))
    p['src'].update(d.get('src', {}))
    for pref, lang, title in RU_SERIES:
        if row['key'].startswith(pref) and indy.cached(lang, title):
            sid = 'Sru' if 'Sru' not in p['sources'] or p['sources']['Sru']['title'] == title else 'Sru_series'
            p['name']['ru_series'] = wk_target(lang, title); p['sources'][sid] = C.src(lang, title); p['src']['name.ru_series'] = sid
            break
    if p['held'] is not False:
        C.diff_month(p)
        if not d.get('no_km_diff'): C.diff_km(p)
    p['diff'] += d.get('diff', [])
    if d.get('searched'): p['searched'] = d['searched']
    C.finish(p, na=tuple(d.get('na', ())))
    if p['held'] is False:
        for k in ('name', 'date', 'venue', 'start', 'schedule', 'rules', 'result'):
            if not d.get('keep_' + k): p[k] = None if k not in d.get('set', {}) else p[k]
        p['format'] = d.get('set', {}).get('format')
    return p

def E(key, **kw):
    DATA[key] = kw

NA_ROAD = ['result.pole', 'rules.points']   # старт по одному — поула нет; вне чемпионата с очками

# ───────────── Большой приз Америки (American Grand Prize), 1908–1916 ─────────────
GP_S = lambda y: {'S1': ('en', '%d American Grand Prize' % y), 'S2': ('en', '%d Grand Prix season' % y), 'S3': ('en', 'United States Grand Prix')}

E('savannah-1908', S=GP_S(1908), gp='1908 American Grand Prize', na=NA_ROAD, set={
    'name': {'ru': None},
    'venue': {'name': 'дороги общего пользования под Саванной', 'place': 'Savannah, Georgia', 'country': 'US', 'variant': '1908 (круг 25,13 мили)'},
    'format': 'road',
    'start': {'type': 'interval', 'first_time': None, 'interval': None, 'note': 'раздельный старт: Эмери пересёк финиш первым, но Вагнер победил по времени'},
    'schedule': {'days': 1, 'night': False, 'notes': 'гонка в День благодарения, через месяц после кубка Вандербильта; трассу охраняли вооружённые полицейские и солдаты'},
    'rules': {'winner_by': 'time', 'formula': 'по правилам AIACR (в отличие от кубка Вандербильта, шедшего по собственным правилам AAA)', 'championship': 'вне чемпионатов; первая гонка «Большого приза» Автомобильного клуба Америки (ACA), устроенная в противовес кубку Вандербильта AAA', 'classes': None},
    'result': {'avg_note': 'средняя 65,111 мили/ч; лучший круг — 69,80 мили/ч'}},
  src={'rules': 'S2', 'start': 'S2', 'schedule': 'S2'},
  diff=['в игре победитель «Луи Вагнер (Fiat)» — совпадает', 'в игре тип «circuit», в истории — круг по дорогам общего пользования (формат road)'])

E('x30184-1910', S=GP_S(1910), gp='1910 American Grand Prize', na=NA_ROAD, set={
    'venue': {'name': 'дороги общего пользования под Саванной', 'place': 'Savannah, Georgia', 'country': 'US', 'variant': '1910 (укороченный круг 17,3 мили, размечен за месяц)'},
    'format': 'road',
    'start': {'type': 'interval', 'first_time': '09:00', 'interval': '30 с'},
    'schedule': {'days': 1, 'night': False, 'notes': 'гонку перенесли с Лонг-Айленда после жертв на кубке Вандербильта 1910 года; Саванна получила месяц на подготовку'},
    'rules': {'winner_by': 'time', 'formula': 'свободная формула (Formula Libre)', 'championship': 'вне чемпионатов; организатор — ACA, проводил Автомобильный клуб Саванны'},
    'result': {'gap': 'Брюс-Браун опередил Эмери на 1,42 с по времени', 'avg_kmh': 113.5, 'avg_note': 'вычислено из дистанции 668,1 км и времени 5:53:05,35'}},
  src={'rules': 'S2', 'start': 'S1', 'schedule': 'S1'},
  diff=['в игре победитель «Дэвид Брюс-Браун (Benz)» — совпадает', 'в игре тип «circuit» — в истории круг по дорогам общего пользования'])

E('x30184-1911', S=GP_S(1911), gp='1911 American Grand Prize', na=NA_ROAD, set={
    'venue': {'name': 'Savannah-Effingham Raceway (дороги общего пользования)', 'place': 'Savannah, Georgia', 'country': 'US', 'variant': '1911 (круг 17,1 мили)'},
    'format': 'road',
    'start': {'type': None},
    'schedule': {'days': 1, 'night': False, 'notes': 'через три дня после кубка Вандербильта на той же трассе; покрытие — большей частью макадам'},
    'rules': {'winner_by': 'time', 'formula': 'свободная формула (Formula Libre)', 'championship': 'вне чемпионатов; организатор — ACA'}},
  src={'rules': 'S2', 'schedule': 'S1'},
  diff=['в игре «Дэвид Брюс-Браун (Fiat S74)» — совпадает (S2: команда из трёх 14-литровых FIAT S74)'])

E('x30184-1912', S=GP_S(1912), gp='1912 American Grand Prize', na=NA_ROAD, set={
    'venue': {'name': 'Wauwatosa Road Race Course', 'place': 'Wauwatosa (Milwaukee), Wisconsin', 'country': 'US', 'variant': '1912 (круг 7,88 мили)'},
    'format': 'road',
    'start': {'type': None},
    'schedule': {'days': 1, 'night': False, 'notes': 'через три дня после кубка Вандербильта (2 октября) на той же трассе; на тренировке погибли Дэвид Брюс-Браун и его механик'},
    'rules': {'winner_by': 'time', 'formula': 'свободная формула (Formula Libre)', 'championship': 'вне чемпионатов; организатор — ACA; седьмая и последняя гонка сезона Гран-при 1912 года'},
    'result': {'car': 'Fiat S74'}},
  src={'rules': 'S2', 'schedule': 'S2'},
  diff=['в игре «Калеб Брэгг (Fiat)» — совпадает', 'в игре трасса «Милуоки» — точнее Уоватоса под Милуоки'])

E('x30184-1914', S=GP_S(1914), gp='1914 American Grand Prize', na=NA_ROAD, set={
    'venue': {'name': 'Santa Monica Road Race Course', 'place': 'Santa Monica, California', 'country': 'US', 'variant': '1914 (круг 8,417 мили)'},
    'format': 'road',
    'start': {'type': None},
    'schedule': {'days': 1, 'night': False, 'notes': 'через два дня после кубка Вандербильта (26 февраля) на той же трассе; около 250 тысяч зрителей'},
    'rules': {'winner_by': 'time', 'formula': 'свободная формула (у кубка Вандербильта в том же году — 301–600 куб. дюймов, у Индианаполиса — до 450)', 'championship': 'вне чемпионатов с очками; третья гонка сезона Гран-при 1914 года'},
    'result': {'car': 'Mercer 35-R', 'avg_kmh': 124.4, 'avg_note': 'вычислено из дистанции 650,2 км и времени 5:13:30'}},
  src={'rules': 'S2', 'schedule': 'S2'},
  diff=['в игре «Эдди Пуллен (Mercer)» — совпадает; первая победа американской машины в «Большом призе»'])

E('x30184-1915', S=dict(GP_S(1915), S5=('en', '1915 AAA Championship Car season')), gp='1915 American Grand Prize', na=['rules.points'], set={
    'name': {'orig': 'VI American Grand Prize'},
    'venue': {'name': 'временная трасса на территории Панамо-Тихоокеанской выставки', 'place': 'San Francisco, California', 'country': 'US', 'variant': '1915 (бо́льшая часть покрытия — деревянный настил)', 'laps': 104, 'dist_km': 653.6, 'lap_km': 6.284, 'lap_note': 'круг 3,905 мили — по календарю AAA 1915 года (S5); 104 круга = 406 миль; в статье о сезоне Гран-при дистанция округлена до 400 миль'},
    'format': 'road',
    'start': {'type': None},
    'schedule': {'days': 1, 'night': False, 'notes': 'заявлено 39 машин, приехали 35, стартовали 30; кубок Вандербильта из-за непогоды перенесён на неделю (6 марта)'},
    'rules': {'winner_by': 'time', 'formula': 'объём двигателя до 450 куб. дюймов (как в правилах Индианаполиса 1914 года)', 'championship': 'первая гонка сезона Гран-при 1915 года; гонка календаря AAA (очки в 1915 году не начислялись)'},
    'result': {'car': 'Peugeot EX-3', 'pole': 'Earl Cooper', 'pole_note': 'первое место на старте по таблице статьи года; по статье о сезоне быстрейшим в квалификации был Barney Oldfield', 'classified': 5, 'classified_note': 'полную дистанцию прошли пять машин (S2: «ещё только две»), остальные отстали на круги или сошли'},
    'weather': 'в середине гонки начался сильный дождь, деревянный настил стал скользким; 11 машин съехали с трассы и снялись; победитель из-за дождя показал всего 56,13 мили/ч'},
  src={'rules': 'S2', 'schedule': 'S1', 'weather': 'S1+S2', 'venue': 'S1+S2+S5'},
  diff=['в игре «Дарио Реста (Peugeot)» — совпадает'])

E('x30184-1916', S=dict(GP_S(1916), S4=('en', 'List of American Championship car racing point scoring systems')), gp='1916 American Grand Prize', na=['result.pole'], set={
    'venue': {'name': 'Santa Monica Road Race Course', 'place': 'Santa Monica, California', 'country': 'US', 'variant': '1916 (круг 8,402 мили)'},
    'format': 'road',
    'start': {'type': None},
    'schedule': {'days': 1, 'night': False, 'driver_changes': 'смена разрешена: Эйткен на 20-м круге сел в машину Уилкокса и довёл её до победы; пересадить его раньше судьи AAA не дали', 'notes': 'через два дня после кубка Вандербильта (16 ноября) на той же трассе; на 13-м круге Marmon Льюиса Джексона пробил ограждение — погибли гонщик и трое зрителей'},
    'rules': {'winner_by': 'time', 'formula': 'объём двигателя до 450 куб. дюймов (7,38 л)', 'championship': 'этап национального чемпионата AAA 1916 года (National Championship Trail); санкция гоночного комитета AAA',
              'points': '1000-520-270-140-90-60-50-40-30-25 (шкала AAA 1916 года для гонок от 350 миль); Уилкокс получил 438 очков за свою долю дистанции, Эйткен как сменщик, уже стартовавший в гонке, — ничего'},
    'result': {'avg_kmh': 137.7, 'avg_note': 'вычислено из дистанции 648,9 км и времени 4:42:47', 'time_conflict': 'в таблице статьи о сезоне 1916 года стоит «7h 08m» — это время гонки 1915 года, ошибка источника; в статье о гонке — 4:42:47'}},
  src={'rules': 'S1+S2', 'rules.points': 'S4+S1', 'schedule': 'S1'},
  diff=['в игре «Хауди Уилкокс / Джонни Эйткен (Peugeot)» — совпадает'])

# ───────────── Гонки по календарям сезонов AAA (дощатые треки, Элгин, Санта-Моника, кубок Вандербильта 1909–1911) ─────────────
import aaa
MONTHS = {m: i + 1 for i, m in enumerate('January February March April May June July August September October November December'.split())}
BT = ('en', 'Board track racing')
TR = {
 'maywood':    dict(name='Speedway Park', place='Maywood (Chicago), Illinois', mi=2.0, page=None, years='1915–1918'),
 'sheepshead': dict(name='Sheepshead Bay Speedway', place='Sheepshead Bay, Brooklyn, New York', mi=2.0, page=('en', 'Sheepshead Bay Speedway'), years='1915–1919'),
 'cincinnati': dict(name='Cincinnati Motor Speedway', place='Sharonville, Ohio', mi=2.0, page=None, years='1916–1919'),
 'uniontown':  dict(name='Uniontown Speedway', place='Hopwood (Uniontown), Pennsylvania', mi=1.125, page=('en', 'Uniontown Speedway'), years='1916–1922', bank='34°'),
 'beverly':    dict(name='Beverly Hills Speedway (Los Angeles Motor Speedway)', place='Beverly Hills, California', mi=1.25, page=('en', 'Beverly Hills Speedway'), years='1920–1924'),
 'altoona':    dict(name='Altoona Speedway', place='Tipton (Tyrone), Pennsylvania', mi=1.25, page=None, years='1923–1931'),
 'rockingham': dict(name='Rockingham Park', place='Salem, New Hampshire', mi=1.25, page=('en', 'Rockingham Park'), years='1925–1928'),
 'fresno':     dict(name='Fresno Speedway', place='Fresno, California', mi=1.0, page=None, years='1920–1927'),
 'culver':     dict(name='Culver City Speedway', place='Culver City, California', mi=1.25, page=None, years='1924–1927'),
 'charlotte':  dict(name='Charlotte Speedway', place='Pineville, North Carolina', mi=1.25, page=('en', 'Charlotte Speedway (board track)'), years='1924–1927'),
 'atlantic':   dict(name='Atlantic City Speedway', place='Hammonton, New Jersey', mi=1.5, page=('en', 'Atlantic City Speedway'), years='1926–1928', bank='45°'),
}

def pts_aaa(y, miles):
    """Шкала очков AAA по году и дистанции (статья о системах очков)."""
    T16 = {100: '500-260-140-80-50-30-15-10', 150: '600-320-170-90-55-35-20-15', 200: '700-360-190-100-60-40-25-20-10', 250: '800-420-220-120-70-45-30-25-15-10', 300: '900-470-240-130-80-50-40-30-25-20', 350: '1000-520-270-140-90-60-50-40-30-25'}
    T20 = {50: '100-55-30-20-10-5', 100: '200-110-60-35-20-15-10-5', 150: '300-160-90-50-30-20-15-10', 200: '400-210-110-60-40-25-15-10', 250: '500-260-140-80-50-35-25-15-10-5', 300: '600-420-220-120-70-45-35-25-15-10', 400: '800-420-220-120-70-45-35-25-15-10', 500: '1000-520-270-140-90-60-50-40-35-30'}
    if y == 1916:
        k = max([d for d in T16 if d <= miles] or [0])
        return ('%s (шкала AAA 1916 года, гонки на %d миль%s)' % (T16[k], k, ' и больше' if k == 350 else '')) if k else None
    if 1920 <= y <= 1929:
        k = int(round(miles))
        return ('%s (AAA 1920–1929, %d миль: 2 очка за милю победителю)' % (T20[k], k)) if k in T20 else 'AAA 1920–1929: победителю 2 очка за милю (%g миль — %g очков); шкалы для такой дистанции в источнике нет' % (miles, miles * 2)
    return None

def aaa_rows(y, date, pat=None):
    out = []
    for d in aaa.season(y):
        dd = re.sub(r',\s*\d{4}', '', d['date'] or '').strip()
        if dd == date and (pat is None or re.search(pat, (d['name'] or '') + ' ' + (d['track'] or ''), re.I)): out.append(d)
    return out

def clean_name(s):
    s = re.sub(r'\{\{.*?\}\}', '', s or '')
    s = re.sub(r'^(USA|US|GBR|Italy|Kingdom of Italy|Canada|United States)\s+', '', s.strip())
    return s.strip(' *') or None

def race_miles(d):
    if d.get('miles'): return d['miles']
    m = re.search(r'-\s*([\d.]+)\s*$', re.sub(r'\{\{.*?\}\}', '', d['name'] or '').strip())
    return float(m.group(1)) if m else None

def race_title(d):
    s = clean_name(d['name']).replace('*', ''); s = re.sub(r'\s*\([\d.]+\)\s*$', '', s); s = re.sub(r'\s*-\s*[\d.]+\s*$', '', s)
    return s

def AE(key, year, date, main, track=None, lap_mi=None, venue=None, fmt='oval', car=None, avg_mph=None, time=None, extra_S=None, **kw):
    """Паспорт по строке календаря AAA. main — regex главного заезда дня; остальные заезды дня идут в schedule.stages."""
    rows = aaa_rows(year, date)
    sel = [d for d in rows if re.search(main, d['name'] or '', re.I)]
    S = {'S1': ('en', '%d AAA Championship Car season' % year)}
    if extra_S: S.update(extra_S)
    st = {}
    if not sel:
        DATA[key] = dict(S=S, set={'held': None}, diff=['строка календаря AAA не найдена: %s %d, %s' % (date, year, main)]); return
    d = sel[-1]
    mon, day = date.split(); iso = '%04d-%02d-%02d' % (year, MONTHS[mon], int(day))
    miles = race_miles(d)
    tr = TR.get(track) if track else None
    v = dict(venue or {})
    if tr:
        S['S2'] = BT
        v.update({'name': tr['name'], 'place': tr['place'], 'country': 'US', 'variant': 'дощатый овал %s мили (%s)%s' % (('%g' % tr['mi']).replace('.', ','), tr['years'], ', уклон виражей ' + tr['bank'] if tr.get('bank') else ''),
                  'lap_km': round(tr['mi'] * C.MI, 3)})
        if tr.get('page'): S['S3'] = tr['page']
        lap_mi = tr['mi']
    if not tr and lap_mi is None:
        m0 = re.search(r'([\d.]+)[- ]mile', d.get('type') or '', re.I)
        if m0: lap_mi = float(m0.group(1))
    if not tr:
        v.setdefault('name', d.get('track')); v.setdefault('place', d.get('loc')); v.setdefault('country', 'US')
        v.setdefault('variant', (d.get('type') or '').strip() or None)
    if miles:
        v['dist_km'] = round(miles * C.MI, 1); v['dist_mi'] = miles
        if lap_mi:
            n = miles / lap_mi
            v['laps'] = int(round(n)); v['laps_note'] = 'вычислено: %g миль / круг %g мили%s' % (miles, lap_mi, '' if abs(n - round(n)) < 0.02 else ' (не целое: %.2f)' % n)
            if 'lap_km' not in v: v['lap_km'] = round(lap_mi * C.MI, 3)
    others = [x for x in rows if x is not d and (x['track'] == d['track'])]
    stages = [{'name': race_title(x), 'miles': race_miles(x), 'winner': clean_name(x['win']), 'notes': x.get('notes') or None} for x in others]
    rnd = (d.get('rnd') or '').strip()
    champ = None
    if rnd and rnd != 'NC': champ = 'этап %s национального чемпионата AAA %d года' % (rnd, year)
    elif rnd == 'NC' or re.search(r'[Nn]on-championship', d.get('notes') or ''): champ = 'гонка AAA вне зачёта чемпионата %d года' % year
    else: champ = 'гонка календаря AAA %d года (очки чемпионата в этом году не начислялись)' % year
    pts = pts_aaa(year, miles) if (miles and rnd and rnd != 'NC') else None
    na = ['rules.points'] if pts is None else []
    r = {'winner': clean_name(d['win']), 'pole': clean_name(d['pole']) if d.get('pole') and d['pole'].strip() not in ('', '—') else None, 'car': car, 'time': time}
    if avg_mph: r['avg_mph'] = avg_mph; r['avg_kmh'] = round(avg_mph * C.MI, 2)
    mt = re.match(r'^(\d+)h (\d+)m$', time or '')
    if mt and miles and not avg_mph:
        hrs = int(mt.group(1)) + int(mt.group(2)) / 60.0
        r['avg_kmh'] = round(miles * C.MI / hrs, 1); r['avg_note'] = 'вычислено из %g миль и времени %s (время в источнике округлено до минут)' % (miles, time)
    note = (d.get('notes') or '').strip()
    st = {'held': True, 'name': {'orig': race_title(d) + (' (%g miles)' % miles if miles else '')}, 'date': {'from': iso, 'to': iso}, 'venue': v, 'format': fmt,
          'schedule': {'days': 1, 'night': False, 'stages': stages or None},
          'rules': {'winner_by': 'time', 'formula': None, 'championship': champ, 'points': pts}, 'result': r}
    m = re.search(r'(\d{3})(?:[–-](\d{3}))?\s*(?:cu\.? ?in|ci\b|in3)', note)
    if m: st['rules']['formula'] = ('объём двигателя %s–%s куб. дюймов' % (m.group(1), m.group(2))) if m.group(2) else 'объём двигателя до %s куб. дюймов' % m.group(1)
    if re.search(r'[Ss]tock chassis', note): st['rules']['formula'] = ((st['rules']['formula'] + '; ') if st['rules']['formula'] else '') + 'серийные шасси (stock chassis)'
    if re.search(r'[Ff]ree-for-all', note, re.I): st['rules']['formula'] = 'свободный класс (free-for-all)'
    if note and not re.fullmatch(r'[\d\s–\-.]*(cu\.? ?in\.?|ci)\.?', note): st['schedule']['notes'] = 'примечание календаря: ' + note
    over = kw.pop('set', {})
    merge(st, over)
    src = {'date': 'S1', 'name': 'S1', 'venue': 'S1' + ('+S2' if tr else ''), 'result': 'S1' + ('+S3' if (car or avg_mph) and 'S3' in S else ''), 'rules': 'S1', 'schedule': 'S1'}
    if pts: S['S4'] = ('en', 'List of American Championship car racing point scoring systems'); src['rules.points'] = 'S4'
    src.update(kw.pop('src', {}))
    DATA[key] = dict(S=S, set=st, na=na + list(kw.pop('na', [])), src=src, **kw)

def NOT_HELD(key, why, S, **kw):
    DATA[key] = dict(S=S, set={'held': False, 'format': 'oval'}, diff=[why] + kw.get('diff', []))

BH = {'S3': ('en', 'Beverly Hills Speedway')}
# — именные записи игры —
AE('x49337-1915', 1915, 'June 26', r'Chicago Race', track='maywood',
   diff=['в игре победитель «Дарио Реста (Peugeot)» — гонщик совпадает; марка в календаре AAA не названа', 'в игре название «Чикаго-500 (открытие трека Мэйвуд)» — в календаре AAA «Chicago Race (500)»'])
AE('x20757-1915', 1915, 'October 9', r'Astor Cup', track='sheepshead',
   diff=['в игре победитель «Гил Андерсен (Stutz)» — гонщик совпадает; марка в календаре AAA не названа'])
AE('x55729-1917', 1917, 'May 30', r'Sharonville', track='cincinnati',
   diff=['в игре победитель «Луи Шевроле (Frontenac)» — гонщик совпадает; марка в календаре AAA не названа'])
AE('x73534-1917', 1917, 'June 16', r'War Derby', track='maywood',
   diff=['в игре победитель «Эрл Купер (Stutz)» — гонщик совпадает; марка в календаре AAA не названа'])
AE('x57075-1918', 1918, 'May 16', r'Liberty Sweepstakes Main', track='uniontown', car='Frontenac',
   set={'schedule': {'notes': 'программа дня: четыре предварительных заезда и финал, все по 27 миль (24 круга); 2 сентября 1918 года на том же треке прошла ещё одна гонка «Liberty Sweepstakes» на 112,5 мили, её тоже выиграл Малфорд'}},
   diff=['в игре победитель «Ральф Малфорд» — совпадает (машина Frontenac по таблице статьи о треке)', 'в игре это одна гонка на 480 км; в истории — серия заездов по 27 миль (43,5 км)'])
AE('x60423-1918', 1918, 'August 17', r'International Sweepstakes Race 3', track='sheepshead',
   set={'schedule': {'notes': 'три заезда в один день — на 20, 30 и 50 миль; все три выиграл Ральф Де Пальма'}},
   diff=['в игре «Ральф Де Пальма (три победы в заездах)» — совпадает', 'в игре 480 км; в истории три заезда — 20, 30 и 50 миль (всего 100 миль, 160,9 км)'])
AE('x78542-1920', 1920, 'November 25', r'Beverly Hills Race 5', track='beverly', car='Duesenberg', avg_mph=103.2, extra_S=BH,
   set={'schedule': {'notes': 'на этом треке в 1920 году погиб Гастон Шевроле (статья о треке; гонка в ней не названа)'}},
   diff=['в игре победитель «Роско Сарлз» — совпадает (Duesenberg)'])
# — «дощатый трек N» (в игре трек и месяц подставлены формулой) —
AE('board1-1921', 1921, 'February 27', r'Beverly Hills Main', track='beverly', car='Ballot', avg_mph=107.39, extra_S=BH,
   set={'schedule': {'notes': 'ближайшая к игровому марту программа: 27 февраля — четыре заезда по 25 миль и финал на 50 миль; ещё в 1921 году на треке гонялись 10 апреля (заезды и финал 50 миль, Джимми Мёрфи) и 24 ноября (250 миль, Эдди Хирн, Duesenberg, 109,7 мили/ч)'}},
   diff=['в игре гонка одна, 400 км; в истории 27 февраля — заезды по 25 миль и финал 50 миль (80,5 км); 250 миль (402 км) ехали только 24 ноября'])
AE('board0-1923', 1923, 'September 4', r'Altoona Race', track='altoona',
   set={'schedule': {'notes': 'единственная гонка 1923 года на этом треке в календаре AAA; трек в Типтоне работал с 1923 года'}}, diff=['в игре трек «Алтуна» стоит в июне; единственная гонка 1923 года на этом треке — 4 сентября'])
AE('board1-1924', 1924, 'June 14', r'Altoona Race', track='altoona',
   set={'schedule': {'notes': 'вторая гонка года на треке — 1 сентября («Fall Classic», 250 миль), её тоже выиграл Джимми Мёрфи'}})
AE('board1-1925', 1925, 'October 31', r'Autumn Classic', track='rockingham',
   set={'schedule': {'notes': 'первая в календаре AAA гонка на досках в Сейлеме; 4 июля 1925 года там же прошла гонка на 100 миль ещё по грунту (вне зачёта, победил Ральф Де Пальма)'}},
   diff=['в игре «Сейлем» стоит в августе; гонка на досках в 1925 году одна — 31 октября'])
AE('board0-1925', 1925, 'October 3', r'Fresno Race', track='fresno',
   set={'schedule': {'notes': 'весной на том же треке — «Raisin Day Classic», 30 апреля, 150 миль, этап чемпионата, победил Питер Де Паоло'}})
AE('board1-1926', 1926, 'October 2', r'Fresno Race', track='fresno',
   set={'schedule': {'notes': 'программа дня: два заезда по 25 миль и гонка на 50 миль; 15 апреля там же — «Raisin Day Classic» на 50 миль вне зачёта (Питер Де Паоло)'}},
   diff=['в игре «Фресно» в сентябре, гонка 400 км; в истории — 2 октября, главный заезд 50 миль (80,5 км)'])
AE('board0-1926', 1926, 'March 21', r'Culver City Race', track='culver',
   diff=['в игре «Калвер-Сити» в декабре; единственная гонка 1926 года на этом треке — 21 марта'])
AE('board0-1927', 1927, 'September 19', r'Charlotte Main', track='charlotte',
   set={'schedule': {'notes': 'программа дня: заезд 25 миль, полуфинал 50 миль, финал 100 миль; последняя гонка на треке'}},
   diff=['в игре «Шарлотт» в октябре, гонка 400 км; в истории — 19 сентября, финал 100 миль (160,9 км)'])
AE('board1-1927', 1927, 'March 6', r'Culver City Race', track='culver',
   diff=['в игре «Калвер-Сити» в декабре; единственная гонка 1927 года на этом треке — 6 марта'])
def _nh(key, y, track, why):
    tr = TR[track]; S = {'S1': ('en', '%d AAA Championship Car season' % y), 'S2': BT}
    if tr.get('page'): S['S3'] = tr['page']
    NOT_HELD(key, why, S)
_nh('board0-1921', 1921, 'atlantic', 'в игре — гонка на дощатом треке Атлантик-Сити в мае 1921 года; трек в Хаммонтоне построен в 1926 году (первая гонка — 1 мая 1926 года), в календаре AAA 1921 года такой гонки нет')
_nh('board1-1922', 1922, 'atlantic', 'в игре — Атлантик-Сити в мае 1922 года; трек построен в 1926 году, в календаре AAA 1922 года такой гонки нет')
_nh('board0-1922', 1922, 'rockingham', 'в игре — дощатый трек Рокингем в июле 1922 года; дощатый овал в Сейлеме работал в 1925–1928 годах, в календаре AAA 1922 года такой гонки нет')
_nh('board1-1923', 1923, 'rockingham', 'в игре — Рокингем в июле 1923 года; дощатый овал в Сейлеме работал в 1925–1928 годах, в календаре AAA 1923 года такой гонки нет')
_nh('board0-1924', 1924, 'rockingham', 'в игре — «Сейлем» в августе 1924 года (это тот же Рокингем-парк в Сейлеме); дощатый овал работал в 1925–1928 годах, в календаре AAA 1924 года такой гонки нет')
_nh('board0-1928', 1928, 'beverly', 'в игре — Беверли-Хиллз в марте 1928 года; последняя гонка на этом треке прошла 24 февраля 1924 года, трек снесён; в календаре AAA 1928 года такой гонки нет')
_nh('board1-1928', 1928, 'charlotte', 'в игре — Шарлотт в октябре 1928 года; трек работал в 1924–1927 годах, в календаре AAA 1928 года такой гонки нет')
_nh('board1-1929', 1929, 'beverly', 'в игре — Беверли-Хиллз в марте 1929 года; последняя гонка на этом треке прошла 24 февраля 1924 года; в календаре AAA 1929 года такой гонки нет')
_nh('board0-1929', 1929, 'atlantic', 'в игре — Атлантик-Сити в марте 1929 года; последние гонки на треке — 4 июля и 16 сентября 1928 года (обе вне зачёта), в календаре AAA 1929 года такой гонки нет')

# ───────────── Элгин (Elgin National Trophy), 1910–1915, 1919, 1920 ─────────────
EL = {'S3': ('en', 'Elgin National Road Races')}
EL_PRIZE = [{'name': 'Elgin National Trophy — серебряный кубок и $1 000 победителю главного класса', 'to': None, 'car': None, 'by': 'Elgin National Watch Company', 'src': 'S3'}]
EL_NOTE = 'круг по перекрытым дорогам общего пользования под Элгином: промасленный грунт и гравий, без перекрёстков, переездов и крутых холмов'
def _elgin(y, date, car, who, extra=None, diff=None, **kw):
    st = {'venue': {'name': 'Elgin Road Race Course', 'place': 'Elgin, Illinois', 'country': 'US', 'surface': 'промасленный грунт и гравий'},
          'schedule': {'venue_note': EL_NOTE}, 'prizes': [dict(EL_PRIZE[0], to=who, car=car)], 'result': {'car': car}}
    if extra: merge(st, extra)
    AE('elgin-%d' % y, y, date, r'Elgin National Trophy', fmt='road', extra_S=EL, set=st, na=['result.pole'] if False else [], src={'prizes': 'S3', 'result': 'S1+S3'}, diff=diff or [], **kw)
_elgin(1910, 'August 27', 'Lozier', 'Ralph Mulford', extra={'result': {'avg_mph': 62.5, 'avg_kmh': 100.58}, 'schedule': {'notes': 'первые гонки в Элгине; организатор — Chicago Motor Club. По календарю AAA: 26 августа — Kane County Trophy (231–300 куб. дюймов) и Illinois Trophy (301–450), 27 августа — главный приз (до 600 куб. дюймов)'}},
       diff=['conflict: в статье о гонках первые гонки названы «23 августа 1910 года», в её же таблице и в календаре AAA главный заезд — 27 августа'])
_elgin(1911, 'August 26', 'National', 'Len Zengel', extra={'schedule': {'notes': 'на втором круге рухнула трибуна, рестарт через 35 минут; погибли Дэйв Бак и его механик Сэм Джейкобс'}})
_elgin(1912, 'August 31', 'Mercedes', 'Ralph DePalma')
_elgin(1913, 'August 30', 'Stutz', 'Gil Andersen')
_elgin(1914, 'August 22', 'Mercedes', 'Ralph DePalma', extra={'schedule': {'notes': 'в гонке погибли Спенсер Уишарт и его механик Джек Дженнер'}})
_elgin(1915, 'August 21', 'Stutz', 'Gil Andersen')
_elgin(1919, 'August 23', 'Duesenberg', 'Tommy Milton')
_elgin(1920, 'August 28', 'Ballot', 'Ralph DePalma', diff=['conflict: дата гонки 1920 года — 28 августа по календарю AAA и 21 августа (8/21/1920) по таблице статьи о гонках'])

# ───────────── Санта-Моника, 1909–1916, 1919 ─────────────
SM = {'S3': ('en', 'Santa Monica Road Race Course')}
SM_V = {'name': 'Santa Monica Road Race Course', 'place': 'Santa Monica, California', 'country': 'US'}
def _sm(key, y, date, main, car=None, extra=None, diff=None, extra_S=None, **kw):
    st = {'venue': dict(SM_V), 'result': {'car': car}}
    if extra: merge(st, extra)
    if st['result'].get('time') and 'time' not in kw: kw['time'] = st['result']['time']
    S = dict(SM); S.update(extra_S or {})
    sr = {'result': 'S1+S3'}; sr.update(kw.pop('src', {}))
    AE(key, y, date, main, fmt='road', extra_S=S, set=st, src=sr, diff=diff or [], **kw)
_sm('santamonica-1909', 1909, 'July 10', r'Leon Shettler', car='Chalmers-Detroit Forty',
    extra={'name': {'orig': 'Santa Monica Road Races: Dick Ferris Trophy / Leon Shettler Trophy (202.42 miles each)'},
           'rules': {'classes': 'два заезда по 202,42 мили на серийных шасси: лёгкие машины (Dick Ferris Trophy) и тяжёлые (Leon Shettler Trophy)'},
           'result': {'winner': 'Bert Dingley (Leon Shettler Trophy) / Harris Hanshue (Dick Ferris Trophy)', 'car': 'Chalmers-Detroit Forty (Dingley) / Apperson Jackrabbit (Hanshue)'},
           'schedule': {'notes': 'первые гонки в Санта-Монике, около 50 тысяч зрителей; устроители — автоторговцы Южной Калифорнии'}},
    diff=['conflict: по календарю AAA Хэншью выиграл класс лёгких машин, Дингли — тяжёлых; по статье о трассе наоборот: Хэншью (Apperson Jackrabbit) — тяжёлый класс, Дингли (Chalmers-Detroit Forty) — лёгкий'])
E('santamonica-1910', S={'S1': ('en', '1910 Grand Prix season'), 'S3': ('en', 'Santa Monica Road Race Course'), 'S4': ('en', '1910 AAA Championship Car season')}, na=['rules.points'], set={
    'held': True, 'name': {'orig': 'Free-For-All Race (Santa Monica)'}, 'date': {'from': '1910-11-24', 'to': '1910-11-24'},
    'venue': dict(SM_V, variant='1909–1916, круг 8,417 мили', lap_km=13.546, laps=24, laps_note='вычислено: 202 мили / круг 8,417 мили', dist_km=325.1, dist_mi=202),
    'format': 'road', 'schedule': {'days': 1, 'night': False},
    'rules': {'winner_by': 'time', 'formula': 'свободный класс (free-for-all), правила AAA', 'championship': 'вне чемпионата; в календаре сезона AAA 1910 года (S4) этой гонки нет — он заканчивается 1 октября'},
    'result': {'winner': 'Teddy Tetzlaff', 'car': 'Lozier', 'time': '2h 50m', 'avg_kmh': 114.7, 'avg_note': 'вычислено из 202 миль и времени 2 ч 50 мин (время в источнике округлено до минут)'}},
  src={'date': 'S1', 'name': 'S1', 'venue': 'S1+S3', 'result': 'S1', 'rules': 'S1'})
_sm('santamonica-1911', 1911, 'October 14', r'Dick Ferris', car='National', extra_S={'S5': ('en', '1911 Grand Prix season')},
    extra={'result': {'time': '2h 42m', 'time_note': 'по таблице статьи о сезоне Гран-при 1911 года (там дистанция 202 мили)'}, 'rules': {'classes': 'в тот же день: Chanslor & Lyon Trophy (серийные шасси до 230 куб. дюймов, 100 миль), Jepsen Trophy (231–300, 150 миль), Leon Shettler Cup (301–450, 150 миль), Dick Ferris Trophy (свободный класс, 200 миль)'}},
    src={'result': 'S1+S5'})
_sm('santamonica-1912', 1912, 'May 4', r'Dick Ferris', car='Fiat',
    extra={'prizes': [{'name': 'медаль победителю свободного класса', 'to': 'Teddy Tetzlaff', 'car': 'Fiat', 'by': None, 'src': 'S3'}],
           'rules': {'classes': 'в тот же день: Chanslor & Lyon Trophy (до 230 куб. дюймов, 101 миля), Jepsen Trophy (231–300, 152 мили), Dick Ferris Trophy (свободный класс, 303 мили)'}}, src={'prizes': 'S3'})
_sm('santamonica-1913', 1913, 'August 9', r'Santa Monica Road Race')
_sm('santamonica-1914', 1914, 'February 26', r'Vanderbilt', car='Mercedes GP', extra_S={'S5': ('en', '1914 Grand Prix season'), 'S6': ('en', 'Vanderbilt Cup')},
    extra={'name': {'orig': 'IX William K. Vanderbilt Cup'}, 'result': {'time': '3h 54m'},
           'rules': {'formula': 'объём двигателя 301–600 куб. дюймов'},
           'prizes': [{'name': 'Vanderbilt Cup', 'to': 'Ralph DePalma', 'car': 'Mercedes', 'by': 'William K. Vanderbilt II (учредитель кубка)', 'src': 'S6'}],
           'schedule': {'notes': 'в 1914 году гонки в Санта-Монике — это кубок Вандербильта (26 февраля) и «Большой приз» (28 февраля, в игре отдельная запись x30184-1914); на тренировке машина Дэйва Льюиса влетела в толпу, погиб зритель'}},
    src={'result': 'S1+S5', 'rules.formula': 'S5', 'prizes': 'S6'},
    diff=['в игре «Санта-Моника» 1914 года стоит в апреле как отдельная гонка; в истории на этой трассе в 1914 году ехали только кубок Вандербильта (26 февраля) и «Большой приз» (28 февраля)'])
DATA['santamonica-1915'] = dict(S={'S1': ('en', '1915 AAA Championship Car season'), 'S3': ('en', 'Santa Monica Road Race Course'), 'S5': ('en', '1915 Grand Prix season')}, set={'held': False, 'format': 'road'},
    diff=['в игре — гонка в Санта-Монике в мае 1915 года; в календаре AAA 1915 года гонок в Санта-Монике нет: кубок Вандербильта и «Большой приз» в том году прошли в Сан-Франциско (27 февраля и 6 марта), в Санта-Монику они вернулись в ноябре 1916 года'])
_sm('santamonica-1916', 1916, 'November 16', r'Vanderbilt', car='Peugeot EX-5', lap_mi=8.402, extra_S={'S5': ('en', '1916 Grand Prix season'), 'S6': ('en', 'Vanderbilt Cup'), 'S7': ('en', '1916 American Grand Prize')},
    extra={'name': {'orig': 'XI William K. Vanderbilt Cup'}, 'result': {'time': '3h 23m'},
           'venue': {'lap_km': 13.519, 'variant': '1916, круг 8,402 мили (по карточке статьи о «Большом призе» 1916 года)', 'dist_km': 482.8, 'dist_mi': 300, 'laps': 35, 'laps_note': 'вычислено: 300 миль / круг 8,402 мили (не целое: 35,7); число кругов в источниках не названо'},
           'rules': {'formula': 'объём двигателя до 450 куб. дюймов (7,38 л)', 'points': '900-470-240-130-80-50-40-30-25-20 (шкала AAA 1916 года, 300 миль); Реста получил 900 очков'},
           'prizes': [{'name': 'Vanderbilt Cup', 'to': 'Dario Resta', 'car': 'Peugeot', 'by': 'William K. Vanderbilt II (учредитель кубка)', 'src': 'S6'}],
           'schedule': {'notes': 'в 1916 году гонки в Санта-Монике — кубок Вандербильта (16 ноября) и «Большой приз» (18 ноября, в игре отдельная запись x30184-1916); на тренировке погиб Гарри Хорстман'}},
    src={'result': 'S1+S5', 'rules.formula': 'S5', 'rules.points': 'S7', 'prizes': 'S6'},
    diff=['в игре «Санта-Моника» 1916 года стоит в мае; в истории гонки на этой трассе в 1916 году — 16 и 18 ноября'])
_sm('santamonica-1919', 1919, 'March 15', r'Santa Monica Race', car='Chevrolet Special',
    extra={'venue': {'variant': '1919, укороченный круг 7,36 мили (11,845 км)'}, 'schedule': {'notes': 'последняя гонка в Санта-Монике; рекордная толпа — около 150 тысяч зрителей; погиб Уолтер Мелчер'}})

# ───────────── Кубок Вандербильта, 1904–1911 ─────────────
VC = ('en', 'Vanderbilt Cup')
VC_PRIZE = lambda to, car: [{'name': 'Vanderbilt Cup — серебряный кубок высотой 2,5 фута (0,76 м) и денежный приз', 'to': to, 'car': car, 'by': 'William Kissam Vanderbilt II', 'src': 'S1'}]
E('vanderbilt-1904', S={'S1': VC, 'S2': ('en', 'Motorsport before 1906'), 'S3': ('en', 'George Heath (racing driver)'), 'S4': ('fr', 'Coupe Vanderbilt')}, na=NA_ROAD, set={
    'held': True, 'name': {'orig': 'Vanderbilt Cup', 'fr': 'Coupe Vanderbilt'}, 'date': {'from': '1904-10-08', 'to': '1904-10-08'},
    'venue': {'name': 'дороги общего пользования округа Нассо', 'place': 'Nassau County, Long Island, New York', 'country': 'US', 'variant': '1904 (круг 30,24 мили по извилистым грунтовым дорогам)', 'lap_km': 48.7},
    'format': 'road', 'schedule': {'days': 1, 'night': False, 'notes': 'первая гонка на кубок; перед ней — судебные иски и публичные слушания с требованием запретить гонку'},
    'rules': {'winner_by': 'time', 'championship': 'вне чемпионатов; международная гонка на приз У. К. Вандербильта-младшего'},
    'prizes': VC_PRIZE('George Heath', 'Panhard'),
    'result': {'winner': 'George Heath', 'car': 'Panhard', 'starters': 17}},
  src={'date': 'S2', 'venue': 'S1+S4', 'result': 'S1+S2+S3', 'prizes': 'S1', 'rules': 'S1', 'schedule': 'S1'},
  diff=['в игре победитель «Джордж Хит (Panhard)» — совпадает', 'в игре 457 км; число кругов и дистанция 1904 года в доступных источниках не названы (круг — 48,7 км)'])
E('vanderbilt-1905', S={'S1': VC, 'S2': ('en', 'Motorsport before 1906'), 'S3': ('en', 'Victor Hémery'), 'S4': ('en', 'George Heath (racing driver)')}, na=NA_ROAD, set={
    'held': True, 'name': {'orig': 'Vanderbilt Cup'}, 'date': {'from': '1905-10-14', 'to': '1905-10-14'},
    'venue': {'name': 'дороги общего пользования округа Нассо', 'place': 'Nassau County, Long Island, New York', 'country': 'US'},
    'format': 'road', 'schedule': {'days': 1, 'night': False, 'notes': '23 сентября прошла отборочная гонка американских машин (Vanderbilt Elimination Race), её выиграл Берт Дингли на Pope-Toledo'},
    'rules': {'winner_by': 'time', 'championship': 'вне чемпионатов; международная гонка на приз У. К. Вандербильта-младшего'},
    'prizes': VC_PRIZE('Victor Hémery', 'Darracq'),
    'result': {'winner': 'Victor Hémery', 'car': 'Darracq', 'second': 'George Heath', 'beat': 'Феличе Надзаро, Луи Шевроле и Ференц Сис — среди побеждённых'}},
  src={'date': 'S2', 'venue': 'S1', 'result': 'S1+S2+S3+S4', 'prizes': 'S1', 'schedule': 'S2'},
  diff=['в игре победитель не указан; в истории — Виктор Эмери (Darracq)'])
E('vanderbilt-1906', S={'S1': ('en', '1906 Vanderbilt Cup'), 'S2': ('en', '1906 Grand Prix season'), 'S3': VC}, gp='1906 Vanderbilt Cup', na=NA_ROAD, set={
    'name': {'orig': 'Vanderbilt Cup'}, 'date': {'from': '1906-10-06', 'to': '1906-10-06'},
    'venue': {'name': 'дороги общего пользования на Лонг-Айленде', 'place': 'Nassau County, Long Island, New York', 'country': 'US', 'variant': '1906 (круг 29,7 мили)', 'lap_km': 47.8, 'laps': 10, 'dist_km': 478.0, 'dist_note': '10 кругов по 29,7 мили = 297 миль; в таблице сезона — «300 mi»'},
    'format': 'road', 'schedule': {'days': 1, 'night': False, 'notes': 'гонку остановили: толпа вышла на трассу (как и на отборочной гонке 22 сентября, которую выиграл Джо Трейси на Locomobile); погиб зритель, после чего гонку 1907 года отменили. Первая фотография финиша под клетчатым флагом'},
    'rules': {'winner_by': 'time', 'championship': 'вне чемпионатов; международная гонка на приз У. К. Вандербильта-младшего'},
    'prizes': [{'name': 'Vanderbilt Cup', 'to': 'Louis Wagner', 'car': 'Darracq 120 hp', 'by': 'William Kissam Vanderbilt II', 'src': 'S3'}],
    'result': {'time': '4:50:10.0', 'avg_kmh': 98.8, 'avg_note': 'вычислено из 297 миль и времени 4:50:10'}},
  src={'rules': 'S3', 'schedule': 'S1+S3', 'prizes': 'S3'},
  diff=['в игре победитель не указан; в истории — Луи Вагнер (Darracq 120 hp)'])
E('vanderbilt-1908', S={'S1': ('en', '1908 Grand Prix season'), 'S2': VC, 'S3': ('en', 'Long Island Motor Parkway'), 'S4': ('en', 'George Robertson (racing driver)')}, na=NA_ROAD, set={
    'held': True, 'name': {'orig': 'IV Vanderbilt Cup'}, 'date': {'from': '1908-10-24', 'to': '1908-10-24'},
    'venue': {'name': 'Long Island Motor Parkway (частично) и дороги округа Нассо', 'place': 'Long Island, New York', 'country': 'US', 'variant': '1908 (часть трассы — только что открытый участок платной бетонной дороги Вандербильта с профилированными поворотами; 10-мильный участок открыт 10 октября 1908 года)', 'dist_km': 418.4, 'dist_mi': 260},
    'format': 'road', 'schedule': {'days': 1, 'night': False},
    'rules': {'winner_by': 'time', 'formula': 'собственные правила AAA (не международная формула) — европейские команды гонку бойкотировали', 'championship': 'вне чемпионатов; гонка AAA'},
    'prizes': [{'name': 'Vanderbilt Cup', 'to': 'George Robertson', 'car': 'Locomobile', 'by': 'William Kissam Vanderbilt II', 'src': 'S2'}],
    'result': {'winner': 'George Robertson', 'car': 'Locomobile («Old 16»)', 'time': '4h 01m', 'third': 'Joe Florida (Locomobile)', 'note': 'первая победа американской машины в международной гонке; Робертсон стартовал под № 16'}},
  src={'date': 'S1', 'venue': 'S1+S3', 'result': 'S1+S2+S4', 'rules': 'S1', 'prizes': 'S2'},
  diff=['в игре победитель не указан; в истории — Джордж Робертсон (Locomobile)', 'в игре 457 км, в истории 260 миль (418,4 км)'], no_km_diff=True)
AE('vanderbilt-1909', 1909, 'October 30', r'Vanderbilt', fmt='road', car='ALCO', time='4h 25m',
   extra_S={'S5': ('en', '1909 Grand Prix season'), 'S6': VC, 'S7': ('en', 'Long Island Motor Parkway')},
   set={'name': {'orig': 'V William K. Vanderbilt Cup'}, 'venue': {'name': 'Long Island Motor Parkway', 'place': 'Long Island, New York', 'country': 'US', 'variant': '1909–1910, круг 12,64 мили'},
        'rules': {'formula': 'серийные шасси, объём двигателя 301–600 куб. дюймов (4,9–9,8 л); из-за этого европейские заводы не приехали'},
        'prizes': [{'name': 'Vanderbilt Cup', 'to': 'Harry Grant', 'car': 'ALCO', 'by': 'William Kissam Vanderbilt II', 'src': 'S6'}],
        'result': {'car_alt': 'ALCO-Berliet (по статье о сезоне Гран-при)'},
        'rules_note': None},
   src={'result': 'S1+S5+S6', 'rules.formula': 'S1+S5', 'prizes': 'S6'},
   diff=['conflict: дата — 30 октября 1909 года по календарю AAA и статье о Long Island Motor Parkway, 24 октября по таблице статьи о сезоне Гран-при 1909 года', 'в игре победитель не указан; в истории — Гарри Грант (ALCO)'])
AE('vanderbilt-1910', 1910, 'October 1', r'Vanderbilt', fmt='road', car='ALCO', time='4h 16m',
   extra_S={'S5': ('en', '1910 Grand Prix season'), 'S6': VC, 'S7': ('en', 'Long Island Motor Parkway')},
   set={'name': {'orig': 'VI William K. Vanderbilt Cup'}, 'venue': {'name': 'Long Island Motor Parkway', 'place': 'Long Island, New York', 'country': 'US', 'variant': '1909–1910, круг 12,64 мили'},
        'prizes': [{'name': 'Vanderbilt Cup', 'to': 'Harry Grant', 'car': 'ALCO', 'by': 'William Kissam Vanderbilt II', 'src': 'S6'}],
        'rules': {'classes': 'в тот же день на той же трассе: Massapequa Sweepstakes (161–230 куб. дюймов, 126 миль) и Wheatley Hills Sweepstakes (231–300, 190 миль)'},
        'schedule': {'notes': 'около 300 тысяч зрителей; погибли два механика (Милтон Бэкон и Чарльз Миллер, механик Луи Шевроле), толпа снова вышла на трассу — за уик-энд трое погибших и 20 раненых; после этого власти штата запретили гонки вне автодромов, «Большой приз» на Лонг-Айленде отменили'}},
   src={'result': 'S1+S5+S6', 'prizes': 'S6', 'schedule': 'S5+S7'},
   diff=['conflict: в статье о Long Island Motor Parkway гонки 1910 года датированы 10 октября; по календарю AAA и статье о сезоне Гран-при — 1 октября', 'в игре победитель не указан; в истории — Гарри Грант (ALCO)'])
AE('vanderbilt-1911', 1911, 'November 27', r'Vanderbilt', fmt='road', car='Lozier', time='3h 56m',
   extra_S={'S5': ('en', '1911 Grand Prix season'), 'S6': VC},
   set={'name': {'orig': 'VII William K. Vanderbilt Cup'}, 'venue': {'name': 'Savannah-Effingham Raceway (дороги общего пользования)', 'place': 'Savannah, Georgia', 'country': 'US', 'variant': '1911, круг 17,1 мили'},
        'prizes': [{'name': 'Vanderbilt Cup', 'to': 'Ralph Mulford', 'car': 'Lozier', 'by': 'William Kissam Vanderbilt II', 'src': 'S6'}],
        'result': {'second': 'Ralph DePalma (Mercedes), +2 мин', 'third': 'Spencer Wishart (Mercedes)'},
        'schedule': {'notes': 'кубок впервые уехал из Нью-Йорка — в Саванну, за три дня до «Большого приза» на той же трассе; около 100 тысяч зрителей; на тренировке погибли Джей Макней и его механик'}},
   src={'result': 'S1+S5+S6', 'prizes': 'S6', 'schedule': 'S1+S5'},
   diff=['в игре победитель не указан; в истории — Ральф Малфорд (Lozier)'])

# ───────────── Chicago Times-Herald, 1895 ─────────────
E('chicago-1895', S={'S1': ('en', 'Chicago Times-Herald race'), 'S2': ('en', 'Motorsport before 1906')}, na=['result.pole', 'rules.points', 'venue.lap_km', 'venue.laps', 'venue.direction', 'result.fastest_lap'], set={
    'held': True, 'name': {'orig': 'Chicago Times-Herald race'}, 'date': {'from': '1895-11-28', 'to': '1895-11-28'},
    'venue': {'name': 'улицы Чикаго и дорога до Эванстона', 'place': 'Chicago — Evanston — Chicago, Illinois', 'country': 'US', 'variant': '1895: туда и обратно, 54 мили', 'dist_km': 86.9, 'dist_mi': 54},
    'route': [{'place': 'Chicago, Jackson Park (старт; финиш — у нынешнего Музея науки и промышленности)', 'km': 0, 'day': 1}, {'place': 'Evanston (поворот)', 'km': None, 'day': 1}, {'place': 'Douglas Park (за 12 миль до финиша)', 'km': 67.6, 'day': 1}, {'place': 'Chicago, Jackson Park (финиш)', 'km': 86.9, 'day': 1}],
    'format': 'city-to-city',
    'start': {'type': 'interval', 'first_time': '08:55', 'interval': None, 'note': 'старт назначен на 9:00; Дурьеа отпущен в 8:55, Benz Мюллера опоздал и ушёл в 10:06'},
    'schedule': {'days': 1, 'night': True, 'driver_changes': 'на Benz Мюллера с 31-й отметки до финиша за руль сел судья Чарльз Кинг: Мюллер потерял сознание от холода',
                 'notes': 'гонку объявили 10 июля 1895 года как пробег Чикаго — Милуоки, потом сократили до Уокигана и обратно (100 миль, 2 ноября); 2 ноября вышел только показательный пробег двух машин, гонку перенесли на День благодарения и сократили до 54 миль. Финиш победителя — в 19:18, второго — в 20:53'},
    'rules': {'winner_by': 'time', 'formula': 'самодвижущиеся экипажи любой системы (бензин, электричество); помимо гонки — лабораторные испытания, у которых по правилам был приоритет при распределении призов; запрещены посторонняя помощь и ремонт у кузнеца, обязателен маршрут — эти правила нарушили все финишировавшие',
              'classes': None, 'championship': 'вне чемпионатов; первая автомобильная гонка в США, приз газеты Chicago Times-Herald (издатель Герман Кольсаат)',
              'team_scoring': None},
    'prizes': [{'name': 'первый приз по условиям — $2 000 и золотая медаль; судьи 5 декабря разделили: $2 000 — за лучший результат и среднюю скорость', 'to': 'J. Frank Duryea (Duryea Motor Wagon Company)', 'car': 'Duryea, № 5', 'by': 'Chicago Times-Herald (H. H. Kohlsaat)'},
               {'name': '$1 500 — «лучший результат на дороге, самая экономичная»', 'to': 'H. Mueller & Co. (Oscar Mueller / Charles King)', 'car': 'Benz, № 19', 'by': 'Chicago Times-Herald'},
               {'name': '$500 — за выступление в гонке', 'to': 'R. H. Macy & Co.', 'car': 'Benz, № 22', 'by': 'Chicago Times-Herald'},
               {'name': '$500 — за выступление в гонке', 'to': 'Sturges Electro Motocycle', 'car': 'Sturges (электромобиль), № 25', 'by': 'Chicago Times-Herald'},
               {'name': 'золотая медаль (оценена в $250) — лучший в официальных испытаниях', 'to': 'Morris & Salom', 'car': 'Electrobat (электромобиль), № 18', 'by': 'Chicago Times-Herald'},
               {'name': 'особые призы за конструкцию: $200, $150, $100, $50', 'to': 'G. W. Lewis; Haynes & Apperson; George Hertel; De La Vergne (Benz № 7)', 'car': None, 'by': 'Chicago Times-Herald'}],
    'result': {'winner': 'J. Frank Duryea', 'car': 'Duryea Motor Wagon', 'time': '10:23 (от старта до финиша; чистое время хода — 7:53)', 'avg_kmh': 8.0, 'avg_mph': 5.0, 'avg_note': 'по всему времени — 5,0 мили/ч; по времени хода — около 6,7 мили/ч',
               'starters': 6, 'classified': 2, 'second': 'Benz Оскара Мюллера: 10:47 (чистое время 9:32)', 'entries': 83},
    'weather': 'снег, 38 °F (4 °C), дороги в грязи и сугробах; финиш затемно. Последние 12 миль Дурьеа ехал по следу конных саней'},
  src={'date': 'S1+S2', 'venue': 'S1', 'route': 'S1', 'start': 'S1', 'schedule': 'S1', 'rules': 'S1', 'prizes': 'S1', 'result': 'S1', 'weather': 'S1'},
  diff=['в игре победитель «Фрэнк Дурьеа (Duryea)» — совпадает', 'в игре в описании «из шести стартовавших до финиша добрались две» — совпадает'])

# ───────────── Пайкс-Пик, 1916 ─────────────
E('pikes-1916', S={'S1': ('en', 'Pikes Peak International Hill Climb')}, na=['result.pole', 'rules.points', 'venue.laps', 'venue.direction', 'result.fastest_lap', 'result.avg_kmh'], set={
    'held': True, 'name': {'orig': 'Pikes Peak Hill Climb (Penrose Trophy)'}, 'date': {'from': None, 'to': None, 'year_only': 1916},
    'venue': {'name': 'Pikes Peak Highway', 'place': 'Colorado Springs, Colorado', 'country': 'US',
              'variant': 'в источнике описана нынешняя трасса: 12,42 мили (19,99 км), 156 поворотов, подъём на 4 720 футов (1 439 м) от 7-й мили шоссе до финиша на 14 115 футах (4 302 м), средний уклон 7,2 %; длина дистанции 1916 года отдельно не названа; покрытие исторически — грунт и гравий',
              'lap_km': None, 'dist_km': None},
    'format': 'hillclimb', 'start': {'type': 'interval', 'first_time': None, 'interval': None, 'note': 'подъём на время по одному (формат гонки); интервал в источнике не назван'},
    'schedule': {'days': None, 'night': False, 'notes': 'первая гонка; её устроил Спенсер Пенроуз, расширивший узкую каретную дорогу до шоссе Pikes Peak Highway'},
    'rules': {'winner_by': 'time', 'formula': None, 'classes': 'автомобили и мотоциклы (мотоциклы — только в 1916 году и потом с 1954-го)', 'championship': 'вне чемпионатов; гонка без внешней санкции'},
    'prizes': [{'name': 'Penrose Trophy', 'to': 'Rea Lentz', 'car': 'Romano Demon Special', 'by': 'Spencer Penrose'},
               {'name': 'победа среди мотоциклов', 'to': 'Floyd Clymer', 'car': 'Excelsior, 21:58.41', 'by': None}],
    'result': {'winner': 'Rea Lentz', 'car': 'Romano Demon Special', 'time': '20:55.600'}},
  src={'venue': 'S1', 'result': 'S1', 'prizes': 'S1', 'rules': 'S1', 'schedule': 'S1'},
  diff=['в игре победитель «Рэа Ленц» — совпадает', 'в игре финиш «на высоте 4300 метров» — по источнику 14 115 футов (4 302 м)', 'в игре 20 км — нынешняя трасса 19,99 км'], no_km_diff=True)

# ───────────── Рекорд скорости в Дейтоне, 1927 ─────────────
E('daytona1927-1927', S={'S1': ('en', 'Sunbeam 1000 hp'), 'S2': ('en', 'Land speed record'), 'S3': ('en', 'Daytona Beach and Road Course'), 'S4': ('en', 'Henry Segrave')},
  na=['result.pole', 'rules.points', 'venue.laps', 'venue.lap_km', 'venue.direction', 'result.fastest_lap', 'result.time', 'result.classified', 'result.starters', 'prizes'], set={
    'held': True, 'name': {'orig': 'World land speed record attempt, Daytona Beach'}, 'date': {'from': '1927-03-29', 'to': '1927-03-29'},
    'venue': {'name': 'Daytona Beach (песок пляжа)', 'place': 'Daytona Beach, Florida', 'country': 'US', 'variant': 'прямая по плотному песку пляжа; мерный отрезок — 1 км', 'dist_km': 1.0},
    'format': 'record', 'start': {'type': 'rolling', 'first_time': None, 'interval': None, 'note': 'заезд с ходу через мерный отрезок'},
    'schedule': {'days': 1, 'night': False, 'notes': 'первый неамериканский автомобиль, приехавший за рекордом на пляж Дейтоны; шины рассчитаны на 3,5 минуты хода на скорости 200 миль/ч'},
    'rules': {'winner_by': 'time', 'winner_by_note': 'рекорд: средняя скорость на мерном отрезке', 'formula': 'мировой рекорд скорости на суше: средняя скорость на мерном километре', 'championship': 'рекордный заезд, не гонка'},
    'result': {'winner': 'Henry Segrave', 'car': 'Sunbeam 1000 hp «Mystery» (два авиамотора Sunbeam Matabele V12 по 22,4 л, около 900 л. с.)', 'avg_kmh': 327.97, 'avg_mph': 203.79, 'top_mph': 211, 'note': 'первый автомобиль быстрее 200 миль/ч'}},
  src={'date': 'S1+S2', 'venue': 'S2+S3', 'result': 'S1+S2+S3+S4', 'rules': 'S2', 'schedule': 'S1'},
  diff=['в игре месяц март — совпадает (29 марта 1927 года)', 'в игре «Генри Сигрейв (Sunbeam 1000 hp) — первым превысил 200 миль/ч» — совпадает', 'в игре в описании «британцы Сигрейв и Кэмпбелл по очереди отнимали рекорд» — в Дейтоне Кэмпбелл ставил рекорды с 19 февраля 1928 года', 'в игре 5 км; рекорд считался на мерном километре'], no_km_diff=True)

# ───────────── Скоростная неделя Ормонд-Бич, 1903–1910 ─────────────
OR_S = {'S1': ('de', 'Daytona Beach Road Course'), 'S2': ('en', 'Ormond Beach, Florida')}
OR_NA = ['result.pole', 'rules.points', 'venue.laps', 'venue.lap_km', 'venue.direction', 'result.fastest_lap', 'result.time', 'result.classified', 'result.starters', 'venue.dist_km']
OR_V = {'name': 'пляж Ормонд — Дейтона (плотный песок)', 'place': 'Ormond Beach / Daytona Beach, Florida', 'country': 'US', 'variant': 'прямая по песку пляжа от Ормонда на юг к Дейтоне; с 1905 года клубный дом стоял уже на земле Дейтона-Бич, и газеты писали «Дейтона»'}
OR_RULES = {'winner_by': 'time', 'winner_by_note': 'заезды на время на мерной миле и километре; хронометраж AAA с 1903 года', 'championship': 'вне чемпионатов; зимний турнир (Winter Carnival), устроитель — отель «Ормонд», хронометраж — AAA'}
def _or(y, S=None, na_extra=(), **st):
    base_set = {'name': {'orig': 'Ormond–Daytona Beach speed tournament'}, 'venue': dict(OR_V), 'format': 'sprint',
                'start': {'type': 'rolling', 'first_time': None, 'interval': None, 'note': 'заезд с ходу через мерный отрезок, по одному'},
                'rules': dict(OR_RULES)}
    diff = st.pop('diff', []); src = st.pop('src', {})
    merge(base_set, st)
    SS = dict(OR_S); SS.update(S or {})
    s0 = {'venue': 'S1+S2', 'rules': 'S1+S2'}; s0.update(src)
    DATA['ormond-%d' % y] = dict(S=SS, set=base_set, na=OR_NA + list(na_extra), diff=diff, src=s0, no_km_diff=True,
                                 searched='en: Ormond Beach, Florida; Daytona Beach and Road Course; Land speed record; de: Daytona Beach Road Course; Landgeschwindigkeitsrekord')
_or(1903, held=True, schedule={'notes': 'первые организованные заезды с хронометражем AAA; за год до того, в 1902 году, на пляже неофициально гонялись Рэнсом Олдс и Александр Уинтон'},
    diff=['в игре победитель не указан; в доступных источниках имён и скоростей 1903 года нет — только то, что AAA впервые привезла хронометраж'])
_or(1904, held=True, S={'S3': ('en', 'William Kissam Vanderbilt II')},
    result={'winner': 'William Kissam Vanderbilt II', 'car': 'Mercedes', 'avg_mph': 92.30, 'avg_kmh': 148.54, 'note': 'рекорд скорости на суше'},
    src={'result': 'S3'}, diff=['в игре победитель не указан; в истории главный результат — рекорд У. К. Вандербильта-младшего на Mercedes, 92,30 мили/ч; дата в источнике не названа'])
_or(1905, held=True, S={'S3': ('de', 'Landgeschwindigkeitsrekord')}, date={'from': '1905-01-24', 'to': '1905-01-24'},
    result={'winner': 'Arthur MacDonald', 'car': 'Napier 6', 'avg_mph': 104.65, 'avg_kmh': 168.42, 'note': 'рекорд на километре'},
    schedule={'days': None, 'notes': 'дата — день рекорда; сколько дней шёл турнир, в источнике не сказано'},
    src={'result': 'S3', 'date': 'S3'}, diff=['в игре победитель не указан; в истории — рекорд Артура Макдональда на Napier, 104,65 мили/ч, 24 января 1905 года'])
_or(1906, held=True, S={'S3': ('en', 'Land speed record'), 'S4': ('en', 'Fred Marriott'), 'S5': ('en', 'Stanley Motor Carriage Company')}, date={'from': '1906-01-26', 'to': '1906-01-26'},
    result={'winner': 'Fred Marriott', 'car': 'Stanley Rocket (паровой)', 'avg_mph': 127.659, 'avg_kmh': 205.44, 'note': 'первый рекорд быстрее 200 км/ч; миля за 28,2 с'},
    prizes=[{'name': 'Dewar Trophy', 'to': 'Stanley Motor Carriage Company (Fred Marriott)', 'car': 'Stanley Rocket', 'by': None}],
    schedule={'days': None, 'notes': 'дата — день рекорда; с машиной в Дейтону приехали четверо, за руль посадили Марриотта — единственного холостяка'},
    src={'result': 'S3+S4+S5', 'date': 'S3', 'prizes': 'S4'},
    diff=['в игре в описании серии «в 1906 году паровой „Стэнли“ разогнался до 205 км/ч» — совпадает (205,44 км/ч, 26 января 1906 года)', 'в игре приз серии — «Кубок Дьюара за милю»: по источнику Dewar Trophy в 1906 году получила фирма Stanley'])
_or(1907, held=True, S={'S3': ('de', 'Landgeschwindigkeitsrekord'), 'S4': ('en', 'Fred Marriott')}, date={'from': '1907-01-24', 'to': '1907-01-24'},
    result={'winner': 'Glenn Curtiss', 'car': 'мотоцикл Curtiss V8 (40 л. с., 269 куб. дюймов)', 'avg_mph': 136.27, 'avg_kmh': 219.31, 'note': 'неофициальный рекорд на миле; среди автомобилей рекордов не было: Stanley Марриотта на скорости около 140–150 миль/ч попал в колею, взлетел и разломился пополам, гонщик ранен'},
    schedule={'days': None, 'notes': 'дата — день заезда Кёртисса'},
    src={'result': 'S3+S4+S2', 'date': 'S3'},
    diff=['conflict: скорость Кёртисса — 136,27 мили/ч (de, список рекордов) и 136,36 мили/ч (en, статья об Ормонд-Бич)', 'в игре победитель не указан'])
_or(1908, held=None, diff=['в доступных источниках о заездах 1908 года на пляже Ормонд — Дейтона ничего не найдено'])
_or(1909, held=None, diff=['в доступных источниках о заездах 1909 года на пляже Ормонд — Дейтона ничего не найдено'])
_or(1910, held=True, S={'S3': ('en', 'Barney Oldfield'), 'S4': ('en', 'Blitzen Benz')}, date={'from': '1910-03-16', 'to': '1910-03-16'},
    result={'winner': 'Barney Oldfield', 'car': 'Blitzen Benz', 'avg_mph': 131.724, 'avg_kmh': 211.99, 'note': 'побил рекорды на миле, двух милях и километре; прозвище «король скорости»'},
    schedule={'days': None, 'notes': 'дата — день рекорда'},
    src={'result': 'S3+S4', 'date': 'S3'}, diff=['в игре победитель не указан; в истории — Барни Олдфилд на Blitzen Benz, 131,724 мили/ч'])

# ───────────── Тур Глиддена, 1905–1913 ─────────────
GL_S = {'S1': ('en', 'Glidden Tour'), 'S2': ('de', 'Charles Jasper Glidden'), 'S3': ('en', 'Charles Jasper Glidden')}
GL_NA = ['result.pole', 'rules.points', 'venue.laps', 'venue.lap_km', 'venue.direction', 'result.fastest_lap', 'result.avg_kmh', 'result.time']
GL_RULES = {'winner_by': 'penalty-points', 'winner_by_note': 'пробег на надёжность: пройти дневные перегоны в заданное время, не пропустив ни одного контрольного пункта; победителя определяла система очков',
            'formula': 'за рулём должен быть владелец машины (поэтому управляющие заводов заявлялись на «личных» автомобилях)', 'championship': 'вне чемпионатов; ежегодный тур AAA на надёжность (National Reliability Run), организатор — Огастес Пост',
            'team_scoring': None}
GL_PRIZE = {'name': 'Glidden Trophy — серебряный кубок и $2 000 ежегодно', 'to': None, 'car': None, 'by': 'Charles J. Glidden'}
def _gl(y, held, prize_to=None, prize_car=None, **st):
    base_set = {'held': held, 'name': {'orig': 'Glidden Tour (AAA National Reliability Run)'}, 'format': 'stage-marathon',
                'venue': {'name': 'дороги общего пользования США (иногда с заездом в Канаду)', 'place': None, 'country': 'US', 'variant': 'маршрут каждый год новый, несколько сотен миль'},
                'start': {'type': None}, 'rules': dict(GL_RULES), 'prizes': [dict(GL_PRIZE, to=prize_to, car=prize_car)]}
    diff = st.pop('diff', []); src = st.pop('src', {}); S = dict(GL_S); S.update(st.pop('S', {}))
    merge(base_set, st)
    s0 = {'rules': 'S1+S2', 'prizes': 'S2', 'venue': 'S1'}; s0.update(src)
    DATA['glidden-%d' % y] = dict(S=S, set=base_set, na=GL_NA, diff=diff + ['в игре 1400 км на каждый год; длина маршрута этого года в доступных источниках не названа'], src=s0, no_km_diff=True,
                                  searched='en: Glidden Tour, Charles Jasper Glidden; de: Charles Jasper Glidden, Pierce-Arrow; поиск en/de «Glidden Tour»')
PA = {'S4': ('de', 'Pierce-Arrow')}
_gl(1905, True, 'Percy Pierce', 'Pierce Great Arrow', result={'winner': 'Percy Pierce', 'car': 'Pierce Great Arrow'},
    rules={'winner_by': 'points', 'winner_by_note': 'первый тур сочли слишком лёгким: победителя выбрали голосованием сами участники'},
    schedule={'notes': 'первый тур; кубок учреждён после пробега AAA Нью-Йорк — Сент-Луис 1904 года; Чарльз Глидден сам ехал на Napier'}, src={'result': 'S2+S3'},
    diff=['в игре победитель не указан; в истории — Перси Пирс (Pierce Great Arrow), выбран голосованием участников'])
_gl(1906, True, 'команда Pierce (имя гонщика в источнике не названо)', 'Pierce', S=PA, result={'winner': None, 'car': 'Pierce', 'note': 'машины Pierce выиграли все туры 1905–1909 годов, вся команда — с лучшим возможным результатом'},
    schedule={'notes': 'первое в автоспорте применение клетчатого флага: Сидни Уолден разбил маршрут на участки, судьи на контрольных пунктах («checkers») обозначали себя клетчатыми флагами'}, src={'result': 'S4', 'schedule': 'S1'})
_gl(1907, True, 'команда Pierce (имя гонщика в источнике не названо)', 'Pierce', S=PA, result={'winner': None, 'car': 'Pierce', 'note': 'машины Pierce выиграли все туры 1905–1909 годов'},
    schedule={'notes': 'первые два дня — череда аварий: один погибший (Томас Кларк на Packard перевернулся перед мостом в двух милях к востоку от Брайана, штат Огайо, умер через четыре дня) и четверо тяжело раненных'},
    route=[{'place': 'Bryan, Ohio (место аварии в первые дни тура)', 'km': None, 'day': None}], src={'result': 'S4', 'schedule': 'S1', 'route': 'S1'})
_gl(1908, True, 'команда Pierce (имя гонщика в источнике не названо)', 'Pierce', S=PA, result={'winner': None, 'car': 'Pierce', 'note': 'машины Pierce выиграли все туры 1905–1909 годов'}, src={'result': 'S4'})
_gl(1909, True, 'команда Pierce (имя гонщика в источнике не названо)', 'Pierce', S=PA, result={'winner': None, 'car': 'Pierce', 'note': 'машины Pierce выиграли все туры 1905–1909 годов'},
    route=[{'place': 'Detroit, Belle Isle Park (парад участников тура)', 'km': None, 'day': None}], src={'result': 'S4', 'route': 'S1'})
_gl(1910, None, diff=['по источникам туры шли ежегодно с 1905 по 1913 год, но о туре 1910 года отдельных сведений не найдено'])
_gl(1911, True, route=[{'place': 'New York (старт)', 'km': 0, 'day': None}, {'place': 'Jacksonville, Florida (финиш)', 'km': None, 'day': None}],
    schedule={'notes': 'маршрут прокладывала машина-разведчик Flanders 20'}, src={'route': 'S1', 'schedule': 'S1'})
_gl(1912, None, diff=['по источникам туры шли ежегодно с 1905 по 1913 год, но о туре 1912 года отдельных сведений не найдено (в ролике игры — «грузовики вязнут под Батон-Ружем, Детройт — Новый Орлеан»: источника в Википедии нет)'])
_gl(1913, None, diff=['по источникам 1913 год — последний из первоначальных туров; отдельных сведений о нём не найдено'])

# ───────────── Дополнения по Глиддену и Ормонду из статей о марках и гонщиках ─────────────
def _upd(key, S=None, set=None, src=None, diff=None, drop_diff=None):
    d = DATA[key]
    if S: d['S'].update(S)
    if set: merge(d['set'], set)
    if src: d.setdefault('src', {}).update(src)
    if drop_diff: d['diff'] = [x for x in d['diff'] if drop_diff not in x]
    if diff: d['diff'] = diff + d['diff']
_upd('glidden-1905', S={'S5': ('en', 'Augustus Post'), 'S6': ('en', 'Joan Newton Cuneo'), 'S7': ('en', 'Pierce-Arrow Motor Car Company')},
     set={'route': [{'place': 'Stony Brook, Massachusetts (здесь Огастес Пост на White Steamer едва не попал под поезд)', 'km': None, 'day': None}],
          'schedule': {'notes': 'первый тур; кубок учреждён после пробега AAA Нью-Йорк — Сент-Луис 1904 года; Чарльз Глидден ехал на Napier, Огастес Пост — на паровом White, Джоан Кунео — на White 1905 года с тремя пассажирами'}},
     src={'route': 'S5', 'schedule': 'S2+S5+S6', 'result': 'S2+S3+S7'})
_upd('glidden-1908', S={'S6': ('en', 'Joan Newton Cuneo')},
     set={'prizes': [dict(GL_PRIZE, to='команда Pierce (имя гонщика в источнике не названо)', car='Pierce'),
                     {'name': 'серебряная пластина Gorham «за мастерство, энергию и отвагу» — за безупречный счёт (perfect score)', 'to': 'Joan Newton Cuneo', 'car': 'Rainier, № 15', 'by': 'Rainier Motor Company'}],
          'schedule': {'notes': 'Джоан Кунео на Rainier прошла тур без штрафных очков; сразу после этого гоночный комитет AAA запретил женщинам участвовать в своих соревнованиях, включая туры Глиддена'}},
     src={'prizes': 'S2+S6', 'schedule': 'S6'})
_upd('glidden-1909', S={'S5': ('en', 'Moline Automobile Company'), 'S6': ('en', 'Chalmers Automobile')},
     set={'route': [{'place': 'Detroit, Belle Isle Park (парад участников)', 'km': None, 'day': None}, {'place': 'Fort Dodge, Iowa', 'km': None, 'day': None}, {'place': 'Colorado Springs, Colorado', 'km': None, 'day': None}],
          'prizes': [dict(GL_PRIZE, to=None, car='Pierce или Chalmers — источники расходятся'),
                     {'name': 'Hower (Chicago) Trophy', 'to': 'команда Moline (Model K, 40 л. с.)', 'car': 'Moline', 'by': None}],
          'result': {'car': 'Pierce (de, статья о Pierce-Arrow) / Chalmers (en, статья о Chalmers)'}},
     src={'route': 'S1+S5', 'prizes': 'S5', 'result': 'S4+S6'},
     diff=['conflict: победитель тура 1909 года — машины Pierce (de: «выиграли все туры 1905–1909 годов») или Chalmers (en: «A Chalmers won the 1909 and 1910 Glidden Tour»)'])
_upd('glidden-1910', S={'S5': ('en', 'Chalmers Automobile'), 'S6': ('de', 'Chalmers Motor Car Company'), 'S7': ('en', 'Moline Automobile Company')},
     set={'held': True, 'result': {'winner': None, 'car': 'Chalmers Model 30'}, 'prizes': [dict(GL_PRIZE, to='Chalmers (имя гонщика в источнике не названо)', car='Chalmers Model 30')],
          'schedule': {'notes': 'в туре участвовали и Moline Model K'}},
     src={'result': 'S5+S6', 'prizes': 'S5', 'schedule': 'S7'}, drop_diff='отдельных сведений не найдено', diff=['в игре победитель не указан; в истории кубок 1910 года выиграл Chalmers Model 30 (имя гонщика в источнике не названо)'])
_upd('glidden-1913', S={'S5': ('en', 'Metz Company'), 'S6': ('de', 'Metz Company')},
     set={'held': True, 'result': {'winner': None, 'car': 'Metz', 'note': 'все три машины Metz прошли тур с безупречным счётом и выиграли командный зачёт'},
          'rules': {'team_scoring': 'командный зачёт: победила команда Metz из трёх машин'},
          'prizes': [dict(GL_PRIZE, to='команда Metz (три машины без штрафных очков)', car='Metz')]},
     src={'result': 'S5+S6', 'prizes': 'S5+S6'}, drop_diff='отдельных сведений о нём не найдено', diff=['в игре победитель не указан; в истории тур 1913 года выиграла команда Metz (три машины без штрафных очков)'])
_upd('ormond-1906', S={'S6': ('en', 'Clifford Earp')},
     set={'prizes': [{'name': 'Dewar Trophy', 'to': 'Stanley Motor Carriage Company (Fred Marriott)', 'car': 'Stanley Rocket', 'by': None},
                     {'name': 'Minneapolis Automobile Club Trophy — гонка на 100 миль, 27 января 1906 года', 'to': 'Clifford Earp', 'car': 'Napier 90 hp, 1:15:40.4 — мировой рекорд на 100 миль', 'by': 'Minneapolis Automobile Club'}],
          'date': {'from': '1906-01-26', 'to': '1906-01-27'}, 'schedule': {'days': 2, 'notes': 'известные дни турнира: 26 января — рекорд Марриотта, 27 января — гонка на 100 миль; полная программа в источниках не приведена'}},
     src={'prizes': 'S4+S6', 'date': 'S3+S6'})

# ───────────── Кубок Вандербильта: добавки из русской статьи (ru, «Кубок Вандербильта», «Кубок Вандербильта 1906») ─────────────
RUV = {'Sru': ('ru', 'Кубок Вандербильта')}
_upd('vanderbilt-1904', S=RUV, set={
    'name': {'ru': 'Кубок Вандербильта (1904)'},
    'start': {'type': 'interval', 'first_time': None, 'interval': '2 мин'},
    'schedule': {'notes': 'первая гонка на кубок; 23 августа 1904 года власти округа Нассо разрешили гонку на дорогах общего пользования — после исков и протестов фермеров. Дорогу засыпали гравием и перед гонкой залили нефтью; в населённых местах — нейтрализация: один участок полагалось проходить не быстрее чем за 6 минут, другой — за 3; у переездов — своя процедура; у деревни Джерико фермеры насыпали на дорогу стекла и гвоздей; вдоль трассы стояли пункты ремонта шин. Гонку остановили, когда после финиша второго призёра толпа пошла на трассу; на ходу оставалось пять машин',
                 'driver_changes': 'экипаж — водитель и механик'},
    'rules': {'formula': 'машина целиком построена в стране, которую представляет; масса от 400 кг до 1 т; экипаж из двух человек — водитель и механик, каждый не легче 60 кг (иначе балласт)',
              'classes': None, 'team_scoring': 'национальные команды (заявки: 6 от Франции, по 5 от США и Германии, 2 от Италии); следующую гонку принимает страна победителя — первые две проводит сам Вандербильт'},
    'result': {'starters': 17, 'entries': 18, 'classified': 5, 'classified_note': 'на ходу к остановке гонки — пять машин', 'second': 'Albert Clément (оштрафован за нарушение в зоне нейтрализации на 8-м круге; протест отклонил сам Вандербильт)',
               'time_note': 'гонка шла около семи часов; точное время победителя в источниках не названо', 'attendance': 'от 30 до 50 тысяч зрителей',
               'note': 'на втором круге перевернулся Mercedes — погиб механик Карл Мензель'}},
  src={'start': 'Sru', 'schedule': 'S1+Sru', 'rules': 'S1+Sru', 'result': 'S1+S2+S3+Sru'},
  diff=['conflict: в английской статье о кубке — 17 машин на старте, в русской — принято 18 заявок'])
_upd('vanderbilt-1905', S=RUV, set={
    'name': {'ru': 'Кубок Вандербильта (1905)'},
    'venue': {'variant': '1905: круг изменён — трасса больше не шла через населённые пункты; длина в источниках не названа'},
    'rules': {'formula': 'правила 1904 года (машина целиком из своей страны, масса 400–1000 кг, экипаж из двух человек) с поправкой: не больше пяти машин от страны', 'team_scoring': 'национальные команды по пять машин; команду США собирали отборочной гонкой из 12 заявок'},
    'result': {'note': 'Винченцо Лянча лидировал с большим отрывом, но его выбил отстающий; второй — Джордж Хит'}},
  src={'venue': 'S1+Sru', 'rules': 'Sru', 'result': 'S1+S2+S3+S4+Sru'})
_upd('vanderbilt-1906', S={'Sru': ('ru', 'Кубок Вандербильта 1906'), 'Sru2': ('ru', 'Кубок Вандербильта')}, set={
    'name': {'orig': 'III W.K. Vanderbilt Cup Race', 'ru': 'Кубок Вандербильта 1906 года'},
    'schedule': {'notes': 'по правилу кубка гонку должна была принять Франция (победил француз Эмери), но Автомобильный клуб Франции отказался. Больше 150 тысяч зрителей сразу после старта повалили ограждения; Вандербильт сам проехал круг на Mercedes, расчищая трассу; погиб один зритель, гонку 1907 года отменили. Отборочная гонка 22 сентября — Джо Трейси (Locomobile). Первая фотография финиша под клетчатым флагом; к гонке приурочили бродвейский мюзикл «Кубок Вандербильта»'},
    'result': {'note': 'Вагнер лидировал от старта до финиша; заявлено 18 машин, одна не стартовала', 'second': 'Vincenzo Lancia (Fiat 130 hp), +3:18', 'third': 'Arthur Duray (Lorraine-Dietrich), +3:34'}},
  src={'name': 'Sru', 'schedule': 'S1+S3+Sru', 'result': 'S1+Sru'})
_upd('vanderbilt-1908', S=RUV, set={
    'name': {'ru': 'Кубок Вандербильта (1908)'},
    'venue': {'lap_km': 26.0, 'lap_note': 'по русской статье для гонки выбрали маршрут длиной 26 км на новой 77-километровой дороге; в английских статьях длина круга не названа — число стоит сверить по vanderbiltcupraces.com'},
    'rules': {'formula': 'собственные правила AAA: допущены серийные автомобили с гоночными кузовами массой до 1,2 т (европейские команды гонку бойкотировали и поехали на «Большой приз» в Саванну)'},
    'schedule': {'notes': 'после финиша победителя зрители обступили машину; сигнальщикам по телефону передали тревогу, но шедший третьим Джо Флорида въехал в толпу — пострадал один зритель'}},
  src={'venue': 'S1+S3+Sru', 'rules': 'S1+Sru', 'schedule': 'Sru'})
_upd('vanderbilt-1909', S=RUV, set={'name': {'ru': 'Кубок Вандербильта (1909)'},
    'schedule': {'notes': 'круг укоротили (с 26 до 20 км — для зрелищности); из-за холода пришло всего около 20 тысяч зрителей'},
    'weather': 'поздняя осень, холодно (из-за холода зрителей было мало)'}, src={'weather': 'Sru', 'schedule': 'Sru'})
_upd('vanderbilt-1910', S=RUV, set={'name': {'ru': 'Кубок Вандербильта (1910)'},
    'result': {'attendance': 'по разным оценкам, от 100 до 500 тысяч зрителей (в английской статье о шоссе — около 300 тысяч)'}}, src={})
_upd('vanderbilt-1911', S=RUV, set={'name': {'ru': 'Кубок Вандербильта (1911)'}}, src={})
for k in ('vanderbilt-1904', 'vanderbilt-1905', 'vanderbilt-1908', 'vanderbilt-1909', 'vanderbilt-1910', 'vanderbilt-1911'):
    DATA[k]['set']['name'].pop('ru', None)   # статей года в ru нет — название серии запишется в name.ru_series
