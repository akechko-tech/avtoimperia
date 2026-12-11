#!/usr/bin/env python3
"""wc-calendar.tsv: все этапы чемпионата мира Формулы-1 1950–1999 по календарям статей сезонов (en) с отметкой, есть ли заезд в календаре игры.
Нужен основному чату для ТЗ 1.3.4 («все гонки чемпионата мира проводятся»). Сети не касается."""
import csv, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pages, parse, season, titles
from parse import clean

ALL = '/home/claude/avtoimperia/research/0.80/lists/races.tsv'
NAME2ID = {v: k for k, v in titles.GP.items()}
NAME2ID.update({'Indianapolis 500': 'indy', 'Pescara Grand Prix': 'acerbo', 'Swedish Grand Prix': 'segp'})


def main():
    game = {(r['id'], int(r['year'])): r for r in csv.DictReader(open(ALL, encoding='utf-8'), delimiter='\t')}
    out = []
    for y in range(1950, 2000):
        t = '%d Formula One season' % y
        if not pages.cached('en', t):
            continue
        x, s = pages.get('en', t)
        for pos, rows in parse.tables(x):
            if not rows:
                continue
            h = [clean(c.lstrip('!')).lower() for c in rows[0]]
            if not (any(z.startswith('round') or z in ('rnd', 'rd.') for z in h) and any('circuit' in z for z in h) and any(z.startswith('date') for z in h)):
                continue
            ir, ig, ic, idt = parse.col(h, 'round', 'rnd', 'rd'), parse.col(h, 'grand prix', 'race'), parse.col(h, 'circuit'), parse.col(h, 'date')
            for r in rows[1:]:
                if len(r) <= max(ir, ig, ic, idt):
                    continue
                nm = clean(r[ig])
                d = parse.parse_date({'Date': r[idt]}, y)
                gid = NAME2ID.get(nm)
                g = game.get((gid, y)) if gid else None
                out.append((str(y), clean(r[ir].lstrip('!')), nm, clean(r[ic]), d[0] or clean(r[idt]), g['key'] if g else '', s['url']))
            break
    p = os.path.join(pages.ROOT, 'wc-calendar.tsv')
    with open(p, 'w', encoding='utf-8') as f:
        f.write('year\tround\tgrand_prix\tcircuit\tdate\tgame_key\tsource\n')
        for o in out:
            f.write('\t'.join(o) + '\n')
    n = len(out)
    ng = sum(1 for o in out if not o[5])
    print('этапов чемпионата мира 1950–1999: %d; из них нет в календаре игры: %d' % (n, ng))
    return out


if __name__ == '__main__':
    main()
