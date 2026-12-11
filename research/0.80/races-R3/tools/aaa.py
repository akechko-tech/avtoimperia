#!/usr/bin/env python3
"""Календари сезонов AAA (en, «YYYY AAA Championship Car season») -> строки гонок. Только кэш."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import indy, wt, wk

def season(y, title=None):
    t = indy.cached('en', title or '%d AAA Championship Car season' % y)
    out = []
    if not t: return out
    for tb in wt.tables(t):
        H = [h.lower() for h in tb['header']]
        if not any('track' in h for h in H) or not any('winn' in h for h in H): continue
        def ci(*names):
            for n in names:
                for i, h in enumerate(H):
                    if n in h: return i
        idx = {'rnd': ci('rnd'), 'date': ci('date'), 'name': ci('race name', 'race'), 'track': ci('track'), 'loc': ci('location'), 'type': ci('type'), 'notes': ci('notes'), 'pole': ci('pole'), 'win': ci('winn')}
        for r in tb['rows']:
            c = [wk.plain(x) for x in r]
            d = {k: (c[i] if i is not None and i < len(c) else None) for k, i in idx.items()}
            d['year'] = y; d['cols'] = len(c)
            m = re.search(r'\(([\d.]+)\)', d['name'] or '')
            d['miles'] = float(m.group(1)) if m else None
            out.append(d)
    return out

if __name__ == '__main__':
    pat = re.compile(sys.argv[3] if len(sys.argv) > 3 else '.', re.I)
    for y in range(int(sys.argv[1]), int(sys.argv[2]) + 1):
        rows = season(y)
        if not rows: print(y, '— нет таблицы'); continue
        for d in rows:
            s = ' | '.join(str(d[k] or '')[:(200 if k == 'notes' else 60)] for k in ('rnd', 'date', 'name', 'track', 'loc', 'type', 'notes', 'pole', 'win'))
            if pat.search(s): print(y, '|', s)
