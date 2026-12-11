#!/usr/bin/env python3
"""Доли новых классов (мотороллер, мопед) в рынке двухколёсных по странам и годам — из исследований в данные игры.

Источники: research/0.80/refs/class-shares.tsv (свод помощника с шагом пять лет: доля мотороллеров в «мотоциклы + мотороллеры»,
мопедов на единицу «мотоциклы + мотороллеры») и, для Японии, годовой ряд JAMA из research/0.80/refs/moto-markets.jsonl
(выпуск мотоциклов, мотороллеров и мопедов по годам — так виден скачок 1958–1961 годов, когда вышел Super Cub).
Пишет game/src/js/03m2-kinds80-data.js. Запуск из корня репозитория: python3 tools/gen_kinds80.py

Правила:
  * в игру идут только посчитанные числа; «нет данных» — пропуск (в игре в такие годы класс от мотоциклов не отделён);
  * за пять лет до первого числа ряда — ноль (класс только появляется), но не раньше 1945 года;
  * inc — входят ли мопеды в число игры «мотоциклов в год» (MKT_MOTO): Япония и Индия — да (ряды JAMA и SIAM считают всё
    двухколёсное), Италия до 1957 года — да (число игры близко к итогу ANCMA с мопедами: 1955 — 400 и 416 тысяч), Германия — нет
    (регистрации мотоциклов и мотороллеров; мопеды сверху), СССР — с 1975 года да;
  * Италия с 1957 года — не доли, а сами числа: регистрации ANCMA по годам (мотоциклы, мотороллеры, мопеды) — MOTO_ABS.
    Прежний ряд игры (оценка 0.60) в 1970–1995 годах расходился с ними в разы.
"""
import csv, json, os, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'research', '0.80', 'refs')
OUT = os.path.join(ROOT, 'game', 'src', 'js', '03m2-kinds80-data.js')
INC = {'jp': {1945: 1}, 'in': {1945: 1}, 'it': {1945: 1}, 'de': {1945: 0}, 'ru': {1945: 0, 1975: 1}}

def f(v):
    try: return float(v)
    except (TypeError, ValueError): return None

def main():
    K = collections.OrderedDict()
    for r in csv.DictReader(open(os.path.join(SRC, 'class-shares.tsv'), encoding='utf-8'), delimiter='\t'):
        c, y = r['country'], int(r['year']); sc, mp = f(r['scooter_share']), f(r['moped_ratio'])
        if sc is not None: K.setdefault(c, {}).setdefault('scooter', {})[y] = round(sc, 3)
        if mp is not None: K.setdefault(c, {}).setdefault('moped', {})[y] = round(mp, 3)
    # Япония: годовой ряд JAMA главнее пятилетнего свода
    J = {}
    for fn in ('moto-markets.jsonl', 'moto-markets-3.jsonl'):
        for line in open(os.path.join(SRC, fn), encoding='utf-8'):
            if not line.strip(): continue
            x = json.loads(line)
            if x.get('country') == 'jp' and x.get('what') == 'production' and x.get('total'): J[int(x['year'])] = x
    if J:
        sc, mp = {}, {}
        for y, x in sorted(J.items()):
            moped = x.get('moped') or 0; ms = x['total'] - moped          # мотоциклы + мотороллеры без мопедов
            if x.get('scooter') is not None and ms > 0 and (x.get('moped') is not None or y < 1958): sc[y] = round(x['scooter'] / ms, 3)
            if x.get('moped') is not None and ms > 0: mp[y] = round(moped / ms, 3)
        K.setdefault('jp', {})['scooter'] = sc; K['jp']['moped'] = mp
    out = collections.OrderedDict()
    for c, D in K.items():
        o = collections.OrderedDict()
        for g in ('scooter', 'moped'):
            T = D.get(g)
            if not T: continue
            y0 = min(T)
            if T[y0] > 0: T[max(1945, y0 - 5)] = 0
            o[g] = collections.OrderedDict(sorted(T.items()))
        if o: o['inc'] = INC.get(c, {1945: 0}); out[c] = o
    # Италия: регистрации ANCMA по годам — мотоциклы, мотороллеры, мопеды (с 1957 года все три столбца)
    A = {}
    for fn in ('moto-markets.jsonl', 'moto-markets-3.jsonl'):
        for line in open(os.path.join(SRC, fn), encoding='utf-8'):
            if not line.strip(): continue
            x = json.loads(line)
            if x.get('country') == 'it' and x.get('what') == 'registrations' and all(x.get(k) is not None for k in ('moto', 'scooter', 'moped')):
                A[int(x['year'])] = [int(x['moto']), int(x['scooter']), int(x['moped'])]
    ABS = collections.OrderedDict()
    if A:
        ABS['it'] = collections.OrderedDict(sorted(A.items()))
        for g in ('scooter', 'moped'):                         # доли нужны только до первого года ряда
            T = out.get('it', {}).get(g)
            if T:
                for y in [y for y in T if y >= min(A)]: del T[y]
    # малолитражки: доля в продажах легковых (mini-shares.tsv); ноль — за пять лет до первого числа, в Японии — в 1955 году (первый кэй-кар, Suzulight)
    MS = collections.OrderedDict(); fn = os.path.join(SRC, 'mini-shares.tsv')
    if os.path.exists(fn):
        for r in csv.DictReader(open(fn, encoding='utf-8'), delimiter='\t'):
            sh = f(r.get('share'))
            try: y = int(r['year'])
            except (TypeError, ValueError): continue
            if sh is None or not (0 < sh < 1): continue
            MS.setdefault(r['country'], {})[y] = round(sh, 4)
        for c, T in MS.items():
            y0 = min(T); T[1955 if c == 'jp' else max(1936, y0 - 5)] = 0
            MS[c] = collections.OrderedDict(sorted(T.items()))
    js = ['/* ================= 0.80, блок 5: ДОЛИ МОТОРОЛЛЕРОВ И МОПЕДОВ ПО СТРАНАМ И ГОДАМ — ДАННЫЕ =================',
          '   Собрано tools/gen_kinds80.py из research/0.80/refs/class-shares.tsv и ряда JAMA (moto-markets.jsonl). Руками не править.',
          '   scooter — доля мотороллеров в «мотоциклы + мотороллеры»; moped — мопедов (до 50 см³) на единицу «мотоциклы + мотороллеры»;',
          '   inc — входят ли мопеды в число игры «мотоциклов в год» (MKT_MOTO) с этого года. Стран без чисел здесь нет: там класс от мотоциклов не отделён. */',
          'Object.assign(MOTO_KIND,' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('"', '') + ');',
          '// регистрации по годам, штук: [мотоциклы (с колясками), мотороллеры, мопеды] — Италия, ANCMA',
          'Object.assign(MOTO_ABS,' + json.dumps(ABS, ensure_ascii=False, separators=(',', ':')).replace('"', '') + ');',
          '// доля малолитражек в продажах легковых (кэй-кары, микромобили, Fiat 500, 2CV, Mini, «Запорожец») — research/0.80/refs/mini-shares.tsv',
          'Object.assign(MINI_SH,' + json.dumps(MS, ensure_ascii=False, separators=(',', ':')).replace('"', '').replace('},', '},\n  ') + ');', '']
    js[4] = js[4].replace('},', '},\n  ')
    open(OUT, 'w', encoding='utf-8').write('\n'.join(js))
    for c, T in MS.items(): print(c, 'малолитражки:', dict(T))
    for c, T in ABS.items(): print(c, 'числа по годам:', min(T), '–', max(T), len(T))
    for c, o in out.items(): print(c, {g: '%d точек, %s–%s' % (len(T), min(T), max(T)) for g, T in o.items() if g != 'inc'})

if __name__ == '__main__':
    main()
