#!/usr/bin/env python3
# 0.82 (82.17 п. 10): имена гонщиков по-русски — game/src/js/02m-names82-data.js ← research/0.82/scen/names-ru-*.tsv
# (латиница как в протоколах → принятое русское написание). Строки «-» (не человек) и обрезанные «…» пропускаются.
import glob, json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = {}
for f in sorted(glob.glob(os.path.join(R, 'research/0.82/scen/names-ru-*.tsv'))):
    for l in open(f, encoding='utf-8'):
        p = l.rstrip('\n').split('\t')
        if len(p) < 2 or p[1] in ('', '-') or '…' in p[0]:
            continue
        M[p[0]] = p[1]
s = '// Собран tools/gen_names82.py: имена гонщиков из протоколов — по-русски (%d).\nconst NAMES82=%s;\n' % (len(M), json.dumps(M, ensure_ascii=False, separators=(',', ':'), sort_keys=True))
open(os.path.join(R, 'game/src/js/02m-names82-data.js'), 'w', encoding='utf-8').write(s)
print(len(M), 'имён', len(s.encode()) // 1024, 'КБ')
