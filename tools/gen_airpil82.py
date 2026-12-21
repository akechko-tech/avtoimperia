#!/usr/bin/env python3
# 0.82 · авиация (82.23): лётчики 1930–2000 — research/0.82/air/pilots-*.tsv → game/src/js/03l6-airpil82-data.js
# Настоящие лётчики с источником у каждой строки. Правила игры (не источника):
#   • мастерство — по заслугам: 5 (мировые рекорды, чемпионы) — 0,93; 4 (главный испытатель, победитель больших гонок) — 0,88; 3 — 0,82; 2 — 0,76; ±0,02 — по id;
#   • в источнике часто один датированный полёт: если годы короче шести лет, на рынке лётчик — с запасом (испытатель −3…+4 года, прочие −2…+3), помечен est;
#     гибель (d) этим не отменяется;
#   • кто уже есть в AIR_PILOTS до 1930 года (Дулиттл, Громов, Удет…), тому только продлеваются годы (ext).
import csv, glob, hashlib, json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
old = open(os.path.join(R, 'game/src/js/03d-air.js'), encoding='utf-8').read()
olds = {(m[2], m[1].split()[-1].lower().replace('ё', 'е')): m[0] for m in re.findall(r"\{id:'([a-z]+)',n:'([^']+)',c:'([a-z]+)',sk:", old)}
FIX = {'maunoury': 'Катрин Монури', 'spiller': 'А. Дж. Спиллер', 'roland': 'Доминик Ролан', 'summers': 'Джозеф «Матт» Саммерс'}
SK = {5: 0.93, 4: 0.88, 3: 0.82, 2: 0.76, 1: 0.72}
out, ext, fem, ids = [], {}, [], set()
for f in sorted(glob.glob(os.path.join(R, 'research/0.82/air/pilots-*.tsv'))):
    for r in csv.DictReader(open(f, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE):
        if not r.get('id'): continue
        n = FIX.get(r['id'], r['name_ru'].strip()); a, b = int(r['from']), int(r['to']); d = r['death'].strip()
        d = float(d) if d else None
        if d and d == int(d) and '.' not in r['death']: d += 0.5      # месяц не известен — середина года
        k = r['kind']; est = 0
        key = (r['c'], n.split()[-1].lower().replace('ё', 'е'))
        if key in olds: ext[olds[key]] = {**({'to': b}), **({'d': d} if d else {}), 'kd': k}; continue
        if b - a < 5:
            lo, hi = (3, 4) if k == 'test' else (2, 3); a, b, est = max(1930, a - lo), b + hi, 1
        if d and d < b: b = max(a, int(d))
        i = r['id'].strip().replace('_', '')
        i = i if i not in ids else i + r['c']; ids.add(i)
        h = int(hashlib.md5(i.encode()).hexdigest(), 16) % 5 - 2
        o = {'id': 'p82_' + i, 'n': n, 'c': r['c'], 'sk': round(SK[int(r['level'])] + h / 100, 2), 'from': a, 'to': b}
        if d: o['d'] = round(d, 2)
        o['kd'] = k
        if r['firm'].strip() and k == 'test': o['fm'] = r['firm'].strip()
        if est: o['est'] = 1
        o['note'] = r['note_ru'].strip().rstrip('.')
        if r['sex'] == 'f': fem.append(o['id'])
        out.append(o)
out.sort(key=lambda o: (o['c'], o['from'], o['id']))
J = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
s = '/* 0.82 · авиация (82.23): ЛЁТЧИКИ 1930–2000 — СГЕНЕРИРОВАНО tools/gen_airpil82.py из research/0.82/air/pilots-*.tsv (правила — там же).\n' \
    '   Настоящие лётчики; kd — испытатель, гонщик, рекордсмен, пилотаж; fm — фирма; est — годы на рынке шире источника (известен один датированный полёт). Источник каждой строки — в tsv. */\n'
s += 'const AIR_PIL82=[\n' + ',\n'.join(J(o) for o in out) + '];\n'
s += 'const AIR_PIL82_EXT=' + J(ext) + ';\nconst AIR_FEM82=' + J(fem) + ';\n'
open(os.path.join(R, 'game/src/js/03l6-airpil82-data.js'), 'w', encoding='utf-8').write(s)
import collections
print(len(out), 'лётчиков', collections.Counter(o['c'] for o in out), 'продлены:', ext)
