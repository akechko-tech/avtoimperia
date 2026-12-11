#!/usr/bin/env python3
"""Статьи энциклопедии (Википедия) для деталей 1960–2000 годов: research/0.80/refs/part-wiki.tsv → game/src/js/22b2-wiki80.js.
Названия проверены помощником через research/0.80/tools/wk.py (статья существует; перенаправления заменены целевыми названиями).
Запуск из корня репозитория: python3 tools/gen_partwiki80.py"""
import csv, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rows = []
for r in csv.reader(open(os.path.join(ROOT, 'research', '0.80', 'refs', 'part-wiki.tsv'), encoding='utf-8'), delimiter='\t'):
    if len(r) < 3 or not r[0] or r[0] == 'id' or not r[2].strip(): continue
    rows.append((r[0].strip(), r[1].strip(), r[2].strip()))
js = ['/* ================= 0.80, блок 13 (ТЗ 4.x): статьи энциклопедии для деталей 1960–2000 годов =================',
      '   Собрано tools/gen_partwiki80.py из research/0.80/refs/part-wiki.tsv. Руками не править. [русская статья, английская статья] */',
      'Object.assign(PART_WIKI,{']
js += ['  ' + (json.dumps(k, ensure_ascii=False) if not k.isidentifier() else k) + ':' + json.dumps([ru, en], ensure_ascii=False) + ',' for k, ru, en in rows]
js[-1] = js[-1].rstrip(',')
js += ['});', '']
open(os.path.join(ROOT, 'game', 'src', 'js', '22b2-wiki80.js'), 'w', encoding='utf-8').write('\n'.join(js))
print('статей:', len(rows))
