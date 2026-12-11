#!/usr/bin/env python3
# 0.80, блок 5 (ТЗ 8.39, п. 2): отделения марок героев за границей — данные для событий-возможностей.
# Источник — исследования помощников research/0.80/refs/hero-branches*.jsonl (поле src — ссылка на каждый факт).
# Берутся отделения (sales, subsidiary), сборка (assembly) и заводы (plant) в 12 странах игры; лицензии — нет (это чужой завод).
# Запуск: python3 tools/gen_branch80.py → game/src/js/11q2-branch80-data.js
import glob, json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANDS = {'us','uk','fr','de','it','ru','jp','se','cz','kr','cn','in'}
LV = {'sales':2,'subsidiary':2,'assembly':3,'plant':4}
rows = []
for f in sorted(glob.glob(os.path.join(R,'research/0.80/refs/hero-branches*.jsonl'))):
    for l in open(f, encoding='utf-8'):
        l = l.strip()
        if not l: continue
        try: r = json.loads(l)
        except Exception: continue
        c, k, op = r.get('country'), r.get('kind'), str(r.get('opened') or '')
        if c not in LANDS or k not in LV: continue
        if re.search(r'куплен|доля|покупк|acquir|stake', (r.get('name') or '')+' '+(r.get('what') or ''), re.I): continue   # покупка чужой марки — не отделение
        m = re.match(r'^(\d{4})(?:-(\d{1,2}))?', op)
        if not m: continue
        y = int(m.group(1)); mo = int(m.group(2))-1 if m.group(2) else 0
        if y < 1895 or y > 2000: continue
        txt = lambda v: re.sub(r'\s+',' ',str(v or '')).strip()
        rows.append({'h':r['hero'],'c':c,'lv':LV[k],'y':y,'m':mo,'n':txt(r.get('name'))[:120],'city':txt(r.get('city'))[:60],'w':txt(r.get('what'))[:260],'b':txt(r.get('brand'))[:40]})
# одно событие на героя, страну и уровень — самое раннее
seen = {}; out = []
for r in sorted(rows, key=lambda r:(r['h'],r['c'],r['lv'],r['y'],r['m'])):
    k = (r['h'],r['c'],r['lv'])
    if k in seen: continue
    seen[k] = 1; out.append(r)
out.sort(key=lambda r:(r['y'],r['m'],r['h'],r['c']))
p = os.path.join(R,'game/src/js/11q2-branch80-data.js')
with open(p,'w',encoding='utf-8') as f:
    f.write('/* 0.80, блок 5 (ТЗ 8.39, п. 2): отделения, сборка и заводы марок героев за границей — по исследованиям помощников\n   (research/0.80/refs/hero-branches*.jsonl, у каждой строки там — источник). Сгенерировано tools/gen_branch80.py — не править руками. */\n')
    f.write('const BRANCH80=' + json.dumps(out, ensure_ascii=False, separators=(',',':')) + ';\n')
print('событий:', len(out), 'из строк:', len(rows))
