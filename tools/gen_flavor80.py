#!/usr/bin/env python3
"""0.80, блок 8 (4.19): «Также в номере» 1961–1999 — по источникам, вместо заметок 0.74, записанных по памяти.
research/0.80/paper/flavor.jsonl ({y, m, t, cat, img, src}) → game/src/js/01f3-flavor80.js.
Файл убирает из FLAVOR заметки 1961–1999 годов из 01f2-flavor2000.js (кроме тех, что подтверждены в check-old.tsv: ok)
и кладёт новые; герой, чью марку касается заметка, её не получает (поле heroes)."""
import json, os, csv
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'research/0.80/paper')
rows = [json.loads(l) for l in open(os.path.join(D, 'flavor.jsonl')) if l.strip()]
keep = []   # старые заметки, подтверждённые помощником: [год, месяц, заголовок]
ck = os.path.join(D, 'check-old.tsv')
if os.path.exists(ck):
    for r in csv.DictReader(open(ck), delimiter='\t'):
        st = (r.get('верно/неверно') or r.get('status') or '').strip().lower()
        if st in ('ok', 'верно', 'да') and int(r.get('год') or 0) >= 1961:
            keep.append((r.get('текст') or r.get('title') or '').strip())
out = []
seen = set()
for r in rows:
    y, m, t = int(r['y']), int(r.get('m') or 0), r['t'].strip()
    if not (1961 <= y <= 1999) or (y, t) in seen:
        continue
    seen.add((y, t))
    item = [y, m, t, r.get('img') or '']
    if r.get('heroes'):
        item += [0, r['heroes']]
    out.append(item)
newt = {x[2] for x in out}
keep = [k for k in keep if k not in newt]
js = ('/* 0.80, блок 8 (4.19): «Также в номере» 1961–1999 — по источникам (tools/gen_flavor80.py ← research/0.80/paper/flavor.jsonl).\n'
      '   Заметки 0.74 этих лет (по памяти) убираются, кроме подтверждённых. Не править руками. */\n'
      '{const KEEP80=' + json.dumps(keep, ensure_ascii=False) + ';for(let i=FLAVOR.length-1;i>=0;i--){const x=FLAVOR[i];if(x[0]>=1961&&x[0]<=1999&&!x[3]&&!KEEP80.includes(x[2]))FLAVOR.splice(i,1);}}\n'
      'FLAVOR.push(' + ',\n  '.join(json.dumps(x, ensure_ascii=False) for x in out) + ');\n')
open(os.path.join(ROOT, 'game/src/js/01f3-flavor80.js'), 'w').write(js)
print('заметок:', len(out), 'подтверждённых старых:', len(keep))
