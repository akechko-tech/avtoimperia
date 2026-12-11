#!/usr/bin/env python3
"""Проход 1: статьи года (en), статьи сезонов, статьи серий — в общий кэш wk. Запуск порциями: fetch1.py [секунд].
Повторный запуск продолжает: загруженное берётся из кэша. Итог — tools/_titles.json (ключ заезда -> статья года или '')."""
import sys, time, json, os
from common import *
T0 = time.time(); LIM = float(sys.argv[1]) if len(sys.argv) > 1 else 420
P = BASE + '/tools/_titles.json'
out = json.load(open(P)) if os.path.exists(P) else {}
R = rows()
R.sort(key=lambda r: (r['major'] != '1', r['id'], int(r['year'])))
def left(): return LIM - (time.time() - T0)
def save(): json.dump(out, open(P, 'w'), ensure_ascii=False, indent=0)
done = True
for r in R:
    if left() < 40: done = False; break
    if r['key'] in out and out[r['key']]: continue
    t, x = year_article(r)
    out[r['key']] = t; save()
if done:
    for y in range(1906, 1950):
        if left() < 40: done = False; break
        wk.raw('en', '%d Grand Prix season' % y)
if done:
    for s in sorted(set(SERIES.values())):
        if left() < 40: done = False; break
        wk.raw('en', s)
save()
miss = [k for k, v in out.items() if not v]
print('DONE' if done else 'TIME', len(out), 'checked; missing year articles:', len(miss)); print(' '.join(miss))
