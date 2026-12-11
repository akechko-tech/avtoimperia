#!/usr/bin/env python3
"""0.80, блок 10: research/0.80/sky/ops/ops.jsonl (помощник sky-ops, у каждого поля — адрес) → game/src/js/49j4-sky80src.js (SKY80_SRC).
Поля игры: th — не берётся (театр — по таблице игры), base, tgt, line, time, wx, place, ll, foeAir, src.
Расхождения с таблицей 49j3-sky80ops.js — в выводе скрипта и в журнале claude/zhurnal-0.80-sky.md."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = {'airfield': 'field', 'carrier': 'carrier', 'island': 'island', 'seaplane': 'field'}
TGT = {'airfield': 'airbase', 'trenches': 'bunker', 'bomber_stream': None, 'none': None, 'balloon': None}
LINE = {'trenches': 'trenches', 'static_line': 'line', 'none': 'none'}
KEEP_TRENCH = {'i16', 'i17', 'i18a'}   # Изонцо и Пьяве — позиционная война в окопах (en: Italian front (World War I)); помощник записал «неподвижная линия»
out = {}
for l in open(os.path.join(ROOT, 'research/0.80/sky/ops/ops.jsonl'), encoding='utf-8'):
    d = json.loads(l); r = {}
    b = (d.get('base') or {}).get('kind')
    if b in BASE: r['base'] = BASE[b]
    if (d.get('base') or {}).get('name'): r['baseN'] = d['base']['name']
    t = (d.get('target') or {}).get('kind')
    if t: r['tgt'] = TGT.get(t, t)
    if (d.get('target') or {}).get('name'): r['tgtN'] = d['target']['name']
    fl = d.get('front_lines')
    if fl in LINE and d['id'] not in KEEP_TRENCH: r['line'] = LINE[fl]
    for k in ('time', 'weather', 'place'):
        if d.get(k): r[{'weather': 'wx'}.get(k, k)] = d[k]
    if d.get('lat') is not None: r['ll'] = [d['lat'], d['lon']]
    foe = d.get('foe') or {}
    if foe.get('air'): r['foeAir'] = foe['air']
    r['src'] = d.get('src') or {}
    out[d['id']] = r
js = ('/* 0.80, блок 10 (ТЗ 6.8): данные исторических операций по источникам — СГЕНЕРИРОВАНО tools/gen_sky80.py из research/0.80/sky/ops/ops.jsonl\n'
      '   (помощник sky-ops; адрес страницы — у каждого поля в src). Не править руками: правка — в ops.jsonl и снова скрипт. */\n'
      'const SKY80_SRC=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(os.path.join(ROOT, 'game/src/js/49j4-sky80src.js'), 'w', encoding='utf-8').write(js)
print(len(out), 'операций →', len(js), 'байт')
