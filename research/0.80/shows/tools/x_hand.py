#!/usr/bin/env python3
"""Ручные выписки из статей (проза): hand/*.json → parts/2x-hand-*.jsonl.
Файл: {"sources": {"ид": ["язык", "название статьи"]}, "rows": [{"h","year","src","set","add"}]}; факты — своими словами, по-русски."""
import json, os, sys, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
for f in sorted(glob.glob(os.path.join(lib.ROOT, 'hand', '*.json'))):
    d = json.load(open(f, encoding='utf-8'))
    P = lib.Parts('20-hand-' + os.path.basename(f)[:-5])
    ids = {k: P.src(v[0], v[1]) for k, v in d['sources'].items()}
    for r in d['rows']:
        ys = range(r['years'][0], r['years'][1] + 1, r.get('step', 1)) if 'years' in r else [r['year']]     # «years»: [с, по] — правило на эпоху
        for y in ys:
            st = dict(r.get('set') or {})
            if 'years' in r:
                st['_era'] = True              # правило на эпоху, а не сведения о выставке года
            if r.get('slot'):
                st['_slot'] = r['slot']          # какая из двух выставок года: a — первая, b — вторая
            P.add(r['h'], y, ids[r['src']], set=st, add=r.get('add'), kind='air' if r['h'].startswith('air-') else 'show')
    P.save()
