#!/usr/bin/env python3
"""wp.py <список.tsv> [секунд]: пакетная загрузка статей Википедии (страна, язык, название) через mu.pages (Special:Export, общий wk)."""
import sys, os, time, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mu
budget = int(sys.argv[2]) if len(sys.argv) > 2 else 400
t0 = time.time()
by = collections.defaultdict(list)
for l in open(sys.argv[1], encoding='utf-8'):
    l = l.rstrip('\n')
    if not l or l.startswith('#'): continue
    c, lang, t = l.split('\t')
    by[lang].append(t)
for lang, ts in by.items():
    need = [t for t in ts if mu.page_cached(lang, t) is None]
    for i in range(0, len(need), 18):
        if time.time() - t0 > budget:
            print('BUDGET'); sys.exit()
        r = mu.pages(lang, need[i:i + 18], chunk=18)
        print(lang, i, len(need), sum(1 for v in r.values() if v), 'ok', round(time.time() - t0), flush=True)
print('END')
