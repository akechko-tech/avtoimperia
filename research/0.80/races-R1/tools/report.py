#!/usr/bin/env python3
"""Сводка по passports.jsonl и circuits.jsonl (для notes.md и отчёта). Сети не касается."""
import collections, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pages

P = [json.loads(l) for l in open(os.path.join(pages.ROOT, 'passports.jsonl'), encoding='utf-8')]
C = [json.loads(l) for l in open(os.path.join(pages.ROOT, 'circuits.jsonl'), encoding='utf-8')]
print('паспортов:', len(P), '| held:', sum(1 for p in P if p['held']), '| без пропусков:', sum(1 for p in P if not p['missing']))
soft = {'prizes', 'schedule.night', 'start.first_time'}
print('полных, если не считать призы, время суток и час старта:', sum(1 for p in P if not (set(p['missing']) - soft)))
soft2 = soft | {'weather', 'result.avg_kmh', 'result.car_model', 'name.orig', 'name.ru'}
print('с полным ядром (дата, трасса, круг, круги, дистанция, победитель, машина, время, старт/финиш, чемпионат, формула, очки):', sum(1 for p in P if not (set(p['missing']) - soft2)))
c = collections.Counter(m for p in P for m in p['missing'])
print('пропуски по полям:', dict(c.most_common()))
d = collections.Counter()
for p in P:
    for x in p['diff']:
        d['месяц' if 'месяц' in x else 'дистанция' if 'кругов по' in x else 'трасса' if 'трасса' in x else 'победитель' if 'победитель' in x else 'не чемпионат мира' if 'чемпионат' in x else 'прочее'] += 1
print('расхождения с игрой:', dict(d))
print('паспортов с расхождением источников (conflict):', sum(1 for p in P if p.get('conflict')))
km = [(p['venue']['dist_km'] - p['game']['km'], p['key']) for p in P if p['venue'].get('dist_km') and p['game']['km']]
print('дистанция: расхождение ≥ 20 км — %d заездов, ≥ 50 км — %d, ≥ 100 км — %d' % (sum(1 for a, k in km if abs(a) >= 20), sum(1 for a, k in km if abs(a) >= 50), sum(1 for a, k in km if abs(a) >= 100)))
mm = collections.Counter(int(p['date']['from'][5:7]) - p['game']['month'] for p in P if p['date'] and p['game']['month'])
print('месяц (история минус игра):', sorted(mm.items()))
print('трасс:', len({r['key'] for r in C}), '| строк вариантов:', len(C), '| вариантов с заездами R1:', sum(1 for r in C if r['f1']),
      '| из них без варианта в статье о трассе:', sum(1 for r in C if r.get('derived')))
f = [r for r in C if r['f1']]
print('у вариантов с заездами: с координатами %d, со схемой %d, с поворотами %d, с перепадом высот %d' % (
    sum(1 for r in f if r['lat'] is not None), sum(1 for r in f if r['maps']), sum(1 for r in f if r['corners']), sum(1 for r in f if r['elev_m']['min'] is not None)))
st = collections.Counter(m['on_commons'] for r in f for m in r['maps'])
print('файлы схем на Commons (есть / нет / не проверено):', st.get(True, 0), st.get(False, 0), st.get(None, 0))
