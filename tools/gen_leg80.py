#!/usr/bin/env python3
"""0.80, блок 9 (8.20): паспорта легендарных сценариев из research/0.80/scen/*.json → game/src/js/02i-leg80-data.js.
Паспорт: даты, марка, стартовые активы, события, соперники, цели и «как было» — с источниками. Месяцы в игре — с нуля."""
import json, glob, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'game/src/js/02i-leg80-data.js')

def val(x):
    if isinstance(x, dict):
        return {'v': x.get('v'), 'note': x.get('note'), 'src': x.get('src')}
    return x

P = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'research/0.80/scen/*.json'))):
    d = json.load(open(f))
    n = d['n']
    st = d.get('start') or {}
    start = {}
    for k, v in st.items():
        if k == 'src' or v is None:
            continue
        if isinstance(v, list):
            start[k] = [{'n': x.get('n'), 'note': x.get('note'), 'src': x.get('src')} if isinstance(x, dict) else x for x in v]
        else:
            start[k] = val(v)
    ev = []
    for e in d.get('events') or []:
        m = e.get('m')
        ev.append({'y': e['y'], 'm': (m - 1) if isinstance(m, int) else None, 't': e['t'], 'src': e.get('src')})
    goal = {}
    for k, g in (d.get('goal') or {}).items():
        if g:
            goal[k] = {'t': g.get('t'), 'by': g.get('by'), 'src': g.get('src'), 'note': g.get('note')}
    real = [{'t': r['t'], 'src': r.get('src')} if isinstance(r, dict) else {'t': r} for r in (d.get('real') or [])]
    riv = [{'n': r.get('n'), 'share': r.get('share'), 'y': r.get('y'), 'src': r.get('src')} for r in (d.get('rivals') or []) if isinstance(r, dict)]
    P[n] = {'title': d['title'], 'y': d['y'], 'm': (d['m'] - 1) if isinstance(d.get('m'), int) else 0, 'c': d['c'], 'brand': d['brand'],
            'start': start, 'events': ev, 'rivals': riv, 'goal': goal, 'real': real, 'notes': d.get('notes')}

js = json.dumps(P, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
open(OUT, 'w').write('/* 0.80, блок 9 (8.20): паспорта легендарных сценариев — tools/gen_leg80.py из research/0.80/scen/*.json; не править руками */\n'
                     'const LEGP80=' + js + ';\n')
print('паспортов:', len(P), '→', os.path.relpath(OUT, ROOT))
