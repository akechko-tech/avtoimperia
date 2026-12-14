#!/usr/bin/env python3
# 0.81 · 3D (81.6): research/0.81/looks81/looks.tsv → game/src/js/46l3-legend-traits81.js (данные LEGEND_TRAITS81)
import csv, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'research/0.81/looks81/looks.tsv')
OUT = os.path.join(ROOT, 'game/src/js/46l3-legend-traits81.js')
K = [('body','b'),('doors','d'),('engine','e'),('drive','dr'),('fenders','f'),('grille','g'),('lamps','l'),('fins','fi'),('roof','r'),
     ('chrome','c'),('twotone','t2'),('tail','tl'),('trim','tr'),('bumpers','bu'),('wheels','w')]
D = {}
for r in csv.DictReader(open(SRC, encoding='utf-8'), delimiter='\t'):
    o = {k: v for c, k in K for v in [(r.get(c) or '').strip()] if v and v != '?'}
    o['ok'] = 1 if (r.get('chk') or '').strip() == '1' else 0
    D[r['id']] = o
old = open(OUT, encoding='utf-8').read()
head = old[:old.index('LEGEND_TRAITS81=')]
tail = old[old.index('\nfunction legendTraits'):]
open(OUT, 'w', encoding='utf-8').write(head + 'LEGEND_TRAITS81=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';' + tail)
print(len(D), 'легенд,', sum(o['ok'] for o in D.values()), 'сверено')
