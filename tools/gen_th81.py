#!/usr/bin/env python3
"""0.81 · авиация, П-2 4.14: рельеф театров из ветки media (media/th81/th81_<место>.json, задание «Рельеф театров», tools/th81/ в media)
→ docs/th81/th81_<место>.js (window.TH81_DEM[...]; игра подгружает перед вылетом и на брифе — 49j6-th81.js).
Отдельно от трасс (docs/terrain, window.REAL_TRACKS): проверки трасс перебирают все файлы docs/terrain."""
import json, os, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
git = lambda *a: subprocess.run(['git', '-C', ROOT] + list(a), capture_output=True, text=True).stdout
D = os.path.join(ROOT, 'docs', 'th81'); os.makedirs(D, exist_ok=True); n = 0; tot = 0
for f in git('ls-tree', '--name-only', 'origin/media', 'media/th81/').split():
    b = os.path.basename(f)
    if not (b.startswith('th81_') and b.endswith('.json')): continue
    rid = b[:-5]; data = json.loads(git('show', 'origin/media:' + f))
    js = ('/* Рельеф театра боевых вылетов (0.81, П-2 4.14): Copernicus DEM GLO-30 — © DLR e.V. 2010–2014 и © Airbus Defence and Space GmbH 2014–2018, '
          'предоставлено в рамках COPERNICUS Европейским союзом и ЕКА */\nwindow.TH81_DEM=window.TH81_DEM||{};window.TH81_DEM[' + json.dumps(rid) + ']=' +
          json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(os.path.join(D, rid + '.js'), 'w', encoding='utf-8').write(js); n += 1; tot += len(js.encode())
print(n, 'мест,', round(tot / 1024), 'КБ')
