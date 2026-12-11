#!/usr/bin/env python3
"""0.80, блок 7 (ТЗ 1.3.1, 1.3.4): паспорта всех 1 155 заездов → game/src/js/02f-pass80-data.js.

Источник — research/0.80/races-R1…R5/passports.jsonl (помощники, правки research-0.80 и Sonnet; источник на каждое поле).
В игру идёт сжатая запись на ключ заезда (id-год):
  d, d2   — дни гонки 'ГГГГ-ММ-ДД' (с — по);              h0 — 0, если гонки не было (held: false)
  km      — дистанция победителя, км;  lap — круг, км;  laps — кругов;  dir — 'cw' | 'ccw'
  v, vv   — трасса и её вариант этого года;  pl — место
  f       — формат паспорта (circuit, endurance, oval, road, hillclimb, rally-stages, city-to-city, rally-concentration,
            stage-marathon, rally-raid, sprint, record)
  st      — старт: grid | interval | rolling | lemans | multi | mass;  t0 — час первого старта 'ЧЧ:ММ';  iv — интервал
  days    — дней;  wb — зачёт: time | distance | penalty | index | points | handicap;  ch — чемпионат (строкой)
  w, car  — победитель и машина;  tm — время;  avg — средняя, км/ч;  n — стартовало;  cl — классифицировано
  wx      — погода по истории (по-русски);  pz — призы [[приз, кому, машина]];  rt — маршрут [[место, км]] у дорожных гонок
  src     — главный источник (адрес страницы)
Чего в паспорте нет — поля нет: игра берёт прежнее значение и помечает его «оценка» (решение 7).
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'research/0.80')
OUT = os.path.join(ROOT, 'game/src/js/02f-pass80-data.js')
ST = {'grid': 'grid', 'interval': 'interval', 'rolling': 'rolling', 'le-mans-run': 'lemans', 'multi-city': 'multi', 'mass': 'mass'}
WB = {'time': 'time', 'distance': 'distance', 'penalty-points': 'penalty', 'index': 'index', 'points': 'points', 'handicap': 'handicap'}


def num(x):
    try:
        v = float(x)
        return v if v == v else None
    except (TypeError, ValueError):
        return None


def rnd(v, k=3):
    if v is None: return None
    r = round(v, k)
    return int(r) if r == int(r) else r


def short(s, n):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    return s if len(s) <= n else s[:n - 1].rstrip() + '…'


def main():
    TR = {}
    trp = os.path.join(SRC, 'patches/ru-strings.json')
    if os.path.exists(trp): TR = json.load(open(trp, encoding='utf-8'))
    tr = lambda kind, x: (TR.get(kind) or {}).get(str(x).strip(), x)
    cyr = lambda x: bool(re.search('[а-яё]', str(x or ''), re.I))
    def yr(s):   # «1957 чемпионат мира…, этап 1 из 8» → «чемпионат мира 1957, этап 1 из 8»
        m = re.match(r'^(\d{4}) (.*)$', s)
        if not m or not re.match('[а-яё]', m.group(2), re.I): return s
        y, b = m.group(1), m.group(2).replace(' и ' + m.group(1) + ' ', ' и ')
        k = re.search(r'[,;:]', b)
        return (b[:k.start()] + ' ' + y + b[k.start():]) if k else b + ' ' + y
    P = {}
    for fn in sorted(glob.glob(os.path.join(SRC, 'races-R*/passports.jsonl'))):
        for line in open(fn, encoding='utf-8'):
            if not line.strip(): continue
            p = json.loads(line); P[p['key']] = p
    out = {}
    for k, p in sorted(P.items()):
        r = {}
        if p.get('held') is False: r['h0'] = 0
        d = p.get('date') or {}
        if d.get('from'): r['d'] = d['from'][:10]
        if d.get('to') and d.get('to') != d.get('from'): r['d2'] = d['to'][:10]
        v = p.get('venue') or {}
        for a, b, kk in (('dist_km', 'km', 1), ('lap_km', 'lap', 3)):
            x = num(v.get(a))
            if x and x > 0: r[b] = rnd(x, kk)
        if num(v.get('laps')): r['laps'] = int(num(v['laps']))
        if v.get('direction') in ('clockwise', 'counter-clockwise'): r['dir'] = 'cw' if v['direction'] == 'clockwise' else 'ccw'
        if v.get('name'): r['v'] = short(v['name'], 60)
        if v.get('variant'): r['vv'] = short(v['variant'], 50)
        if v.get('place'): r['pl'] = short(v['place'], 50)
        if p.get('format'): r['f'] = p['format']
        s = p.get('start') or {}
        if s.get('type') in ST: r['st'] = ST[s['type']]
        if s.get('first_time') and re.match(r'^\d{1,2}:\d\d', str(s['first_time'])): r['t0'] = str(s['first_time'])[:5]
        if s.get('interval'): r['iv'] = short(s['interval'], 20)
        sc = p.get('schedule') or {}
        if num(sc.get('days')): r['days'] = int(num(sc['days']))
        ru = p.get('rules') or {}
        if ru.get('winner_by') in WB: r['wb'] = WB[ru['winner_by']]
        ch = ru.get('championship')
        if ch and str(ch).lower() not in ('none', 'non-championship') and not str(ch).startswith('вне чемпионат'): r['ch'] = short(yr(tr('champ', ch)), 90)
        res = p.get('result') or {}
        if res.get('winner'): r['w'] = short(res['winner'], 70)
        if res.get('car'): r['car'] = short(res['car'], 50)
        if res.get('time'): r['tm'] = short(res['time'], 24)
        if num(res.get('avg_kmh')): r['avg'] = rnd(num(res['avg_kmh']), 1)
        if num(res.get('starters')): r['n'] = int(num(res['starters']))
        if num(res.get('classified')): r['cl'] = int(num(res['classified']))
        wx = tr('weather', p['weather']) if p.get('weather') else None
        if wx and cyr(wx): r['wx'] = short(wx, 60)   # непереведённую погоду не показываем: игра берёт обычную для места и месяца
        pz = []
        for z in (p.get('prizes') or [])[:8]:
            if isinstance(z, dict) and z.get('name'):
                pz.append([short(tr('prize', z['name']), 70), short(z.get('to') or '', 50), short(z.get('car') or '', 30), short(z.get('by') or '', 60)])
        if pz: r['pz'] = pz
        if p.get('format') in ('road', 'city-to-city', 'stage-marathon', 'rally-raid', 'rally-concentration'):
            rt = [[short(x.get('place'), 40), rnd(num(x.get('km')), 0)] for x in (p.get('route') or []) if isinstance(x, dict) and x.get('place')]
            if len(rt) >= 2: r['rt'] = rt[:14]
        srcs = p.get('sources') or {}
        main_ = ((p.get('src') or {}).get('result') or (p.get('src') or {}).get('date') or 'S1').split('+')[0]
        u = (srcs.get(main_) or next(iter(srcs.values()), {}) or {}).get('url') if srcs else None
        if u: r['src'] = u
        out[k] = r
    # 8.38, п. 1–2: круг пилотов по странам — настоящие имена из протоколов (победители классов и не главных гонок года).
    # Победители больших гонок не берутся: звёзды уже есть в игре под русскими именами.
    import csv
    major = set()
    for row in csv.DictReader(open(os.path.join(SRC, 'lists/races.tsv'), encoding='utf-8'), delimiter='\t'):
        if row.get('major') == '1': major.add(row['key'])
    star = set(); pil = {}
    def one(n):
        n = re.sub(r'\s*\(.*?\)', '', str(n or '')).strip()
        return n if re.match(r'^[A-ZÀ-Ý][\w\'’.-]+( [A-Za-zÀ-ÿ\'’.-]+){1,3}$', n) and '/' not in n else None
    for k, p in P.items():
        res = p.get('result') or {}
        for w in re.split(r'\s*/\s*', str(res.get('winner') or '')):
            n = one(w)
            if n and (k in major or (p.get('rules') or {}).get('championship')): star.add(n)
    for k, p in P.items():
        y = p.get('year'); c = ((p.get('venue') or {}).get('country') or (p.get('game') or {}).get('country') or '').lower()
        names = []
        if k not in major: names += [(x, 2) for x in re.split(r'\s*/\s*', str((p.get('result') or {}).get('winner') or ''))]
        names += [(x, 1) for z in (p.get('prizes') or []) if isinstance(z, dict) for x in re.split(r'\s*/\s*', str(z.get('to') or ''))]
        for x, w in names:
            n = one(x)
            if not n or n in star: continue
            o = pil.setdefault(n, {'n': n, 'y0': y, 'y1': y, 'c': {}, 'w': 0, 'r': ''})
            o['y0'] = min(o['y0'], y); o['y1'] = max(o['y1'], y); o['c'][c] = o['c'].get(c, 0) + 1; o['w'] += w
            if not o['r']: o['r'] = f"{(p.get('game') or {}).get('name') or k} {y}"
    PL = [{'n': o['n'], 'y0': o['y0'], 'y1': o['y1'], 'c': max(o['c'], key=o['c'].get) if o['c'] else '', 'w': o['w'], 'r': o['r']} for o in pil.values()]
    PL.sort(key=lambda o: (o['y0'], o['n']))
    js = ('/* 0.80, блок 7 (ТЗ 1.3.1): паспорта заездов — сгенерировано tools/gen_pass80.py из паспортов research/0.80/races-R1…R5. Не править руками. */\n'
          'const PASS80=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'const PILOTS80=' + json.dumps(PL, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(OUT, 'w', encoding='utf-8').write(js)
    held = sum(1 for r in out.values() if r.get('h0') != 0)
    print(f'пилотов из протоколов: {len(PL)}');print(f'{len(out)} паспортов, проведено {held}, с датой {sum(1 for r in out.values() if r.get("d"))}, '
          f'с дистанцией {sum(1 for r in out.values() if r.get("km"))}, файл {len(js)//1024} КБ')


if __name__ == '__main__':
    main()
