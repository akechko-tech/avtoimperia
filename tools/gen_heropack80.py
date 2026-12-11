#!/usr/bin/env python3
# 0.80, блок 5 (ТЗ 8.19, 8.39 п. 4): модели героев по истории и паспорта героев — данные для игры.
# Источники: research/0.80/refs/hero-models*.jsonl (модели героев, у каждой — ссылки) и research/0.80/heroes/rec/<id>.json (паспорта).
# Запуск: python3 tools/gen_heropack80.py → game/src/js/01f2-heropack80-data.js
import glob, json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = lambda v, n=200: re.sub(r'\s+', ' ', str(v or '')).strip()[:n]
models = []; seen = set()
for f in sorted(glob.glob(os.path.join(R, 'research/0.80/refs/hero-models*.jsonl'))):
    for l in open(f, encoding='utf-8'):
        l = l.strip()
        if not l: continue
        try: r = json.loads(l)
        except Exception: continue
        m = re.match(r'^(\d{4})(?:-(\d{1,2}))?', str(r.get('launched') or ''))
        if not m or not r.get('hero') or not r.get('model'): continue
        y = int(m.group(1)); mo = int(m.group(2)) - 1 if m.group(2) else None
        k = (r['hero'], T(r['model'], 80).lower())
        if k in seen: continue
        seen.add(k)
        e = r.get('engine') or {}; p = r.get('price') or {}
        row = {'h': r['hero'], 'n': T(r['model'], 80), 'cls': T(r.get('class'), 20) or 'people', 'y': y}
        if mo is not None: row['m'] = mo
        for a, b in (('hp', e.get('hp')), ('cc', e.get('cc')), ('kg', r.get('kg')), ('kmh', r.get('top_kmh')), ('tot', r.get('made_total'))):
            try:
                if b is not None and float(b) > 0: row[a] = round(float(b), 1)
            except Exception: pass
        if p.get('value'): row['P'] = [p.get('value'), T(p.get('cur'), 4), p.get('year')]
        if r.get('firsts'): row['f'] = T(r.get('firsts'), 220)
        if r.get('failure'): row['fail'] = 1
        models.append(row)
models.sort(key=lambda r: (r['h'], r['y'], r.get('m', 0)))
pas = {}
for f in sorted(glob.glob(os.path.join(R, 'research/0.80/heroes/rec/*.json'))):
    try: d = json.load(open(f, encoding='utf-8'))
    except Exception: continue
    st = d.get('start') or {}
    P = {'u': T(d.get('unique'), 260), 'path': T(d.get('path'), 400),
         'str': [[T(x.get('what'), 60), T(x.get('years'), 20), T(x.get('fact'), 160)] for x in (d.get('strengths') or [])][:6],
         'weak': [[T(x.get('what'), 60), T(x.get('years'), 20), T(x.get('fact'), 160), T(x.get('closed_by'), 100)] for x in (d.get('weaknesses') or [])][:4],
         'part': [[T(x.get('name'), 60), T(x.get('what'), 140)] for x in (st.get('partners') or [])][:5],
         'succ': [[T((x.get('name') or {}).get('ru') or (x.get('name') or {}).get('orig'), 50), x.get('from'), x.get('to'), T(x.get('role'), 120)] for x in (d.get('successors') or [])][:5]}
    pd = st.get('patron_design_office') or {}
    if pd.get('name'): P['patron'] = [T(pd.get('name'), 60), T(pd.get('what'), 140)]
    lv = d.get('leaves') or {}
    if lv.get('year'): P['leaves'] = [lv.get('year'), T(lv.get('how'), 200)]
    pas[d.get('id') or os.path.basename(f)[:-5]] = P
p = os.path.join(R, 'game/src/js/01f2-heropack80-data.js')
with open(p, 'w', encoding='utf-8') as f:
    f.write('/* 0.80, блок 5 (ТЗ 8.19, 8.39 п. 4): модели героев по истории (research/0.80/refs/hero-models*.jsonl) и паспорта героев\n   (research/0.80/heroes/rec/*.json) — источники там же. Сгенерировано tools/gen_heropack80.py — не править руками. */\n')
    f.write('const HERO_MODELS80=' + json.dumps(models, ensure_ascii=False, separators=(',', ':')) + ';\n')
    f.write('const HERO_PASS80=' + json.dumps(pas, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('моделей:', len(models), 'паспортов:', len(pas))
