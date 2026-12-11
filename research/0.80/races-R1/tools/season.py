#!/usr/bin/env python3
"""Разбор статьи сезона («1974 Formula One season»): календарь, итоги Гран-при, шасси победителей."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parse, pages
from parse import clean, tables, col

GPNAMES = ['British', 'Italian', 'French', 'German', 'Monaco', 'Belgian', 'United States', 'Japanese', 'Brazilian', 'Dutch', 'Argentine', 'Swiss',
           'Portuguese', 'Spanish', 'Moroccan']


def _gp(cell):
    c = clean(cell)
    for g in GPNAMES:
        if re.search(r'\b%s Grand Prix\b' % g, c) and 'West' not in c and 'East' not in c:
            return g + ' Grand Prix'
    return None


def calendar(text, year):
    """{gp: {'round','circuit','circuit_link','place','date'}} из таблицы календаря."""
    out = {}
    for pos, rows in tables(text):
        if not rows:
            continue
        h = [clean(c.lstrip('!')).lower() for c in rows[0]]
        if not (any(x.startswith('round') or x in ('rnd', 'rd.') for x in h) and any('circuit' in x for x in h) and any(x.startswith('date') for x in h)):
            continue
        ir, ig, ic, idt = col(h, 'round', 'rnd', 'rd'), col(h, 'grand prix', 'race'), col(h, 'circuit'), col(h, 'date')
        if ig is None:
            continue
        for r in rows[1:]:
            if len(r) <= max(ir, ig, ic, idt):
                continue
            g = _gp(r[ig])
            if not g or g in out:
                continue
            links = re.findall(r'\[\[([^\]|#]+)(?:\|([^\]]*))?\]\]', r[ic])
            d = parse.parse_date({'Date': r[idt]}, year)
            out[g] = {'round': clean(r[ir].lstrip('!')), 'circuit': clean(r[ic]), 'circuit_link': links[0][0] if links else None,
                      'date': d[0], 'date_to': d[1]}
        if out:
            out['_n'] = sum(1 for r in rows[1:] if len(r) > idt and re.match(r'^\d+$', clean(r[ir].lstrip('!'))))
            break
    return out


def results(text):
    """{gp: {'pole','fastest','winner','constructor','tyre'}} из таблицы «Grands Prix»."""
    out = {}
    for pos, rows in tables(text):
        if not rows:
            continue
        h = [clean(c.lstrip('!')).lower() for c in rows[0]]
        if not (any('pole' in x for x in h) and any('winning driver' in x or x.startswith('winner') for x in h)):
            continue
        ig, ip, ifl, iw, ic, it = col(h, 'grand prix', 'race'), col(h, 'pole'), col(h, 'fastest'), col(h, 'winning driver', 'winner'), col(h, 'winning constructor', 'constructor'), col(h, 'tyre', 'tire')
        for r in rows[1:]:
            if len(r) <= max(x for x in (ig, ip, ifl, iw, ic) if x is not None):
                continue
            g = _gp(r[ig])
            if not g or g in out:
                continue
            ty = None
            if it is not None and it < len(r):
                m = re.findall(r'\{\{(?:tire|tyre)\|([^}|]+)', r[it], re.I)
                ty = '/'.join(m) or clean(r[it]) or None
            out[g] = {'pole': re.sub(r'\s*;\s*', ' / ', clean(r[ip])), 'fastest': re.sub(r'\s*;\s*', ' / ', clean(r[ifl])) if ifl is not None else None,
                      'winner': re.sub(r'\s*;\s*', ' / ', clean(r[iw])), 'constructor': clean(r[ic]) if ic is not None else None, 'tyre': ty}
        if out:
            break
    return out


def chassis(text, driver, constructor=None):
    """Шасси и мотор команды, за которую в сезоне выступал гонщик (блок таблицы «Teams and drivers»).
    Возвращает список блоков [{'constructor','chassis','engine'}] — их может быть несколько."""
    body = None
    for m in re.finditer(r'\{\|.*?\n\|\}', text, re.S):
        head = m.group(0)[:700].lower()
        if 'chassis' in head and 'constructor' in head and ('driver' in head):
            body = m.group(0)
            break
    if body is None:
        return []
    blocks, cur = [], None
    for chunk in re.split(r'\n\|-[^\n]*', body)[1:]:
        lines = [l for l in chunk.split('\n') if l.startswith('|') or l.startswith('!')]
        cells = []
        for l in lines:
            for p in re.split(r'\|\||!!', l[1:]):
                segs = parse.wk._split_top(p)
                if len(segs) > 1 and re.search(r'(style|align|colspan|rowspan|class|scope|width|bgcolor|nowrap)\s*=?', segs[0], re.I):
                    p = '|'.join(segs[1:])
                cells.append((l[0], p.strip()))
        hd = [k for k, (t, c) in enumerate(cells) if t == '!']
        if hd and len(cells) > hd[0] + 2 and not clean(cells[0][1]).lower().startswith(('entrant', 'team')):
            k = hd[0]
            cur = {'constructor': clean(cells[k][1]), 'chassis': re.sub(r'\s*;\s*', ' / ', clean(cells[k + 1][1])), 'engine': clean(cells[k + 2][1]), 'text': chunk}
            blocks.append(cur)
        elif cur:
            cur['text'] += '\n' + chunk
    last = driver.split(' / ')[0].strip()
    hits = [b for b in blocks if '[[' + last in b['text'] or last + ']]' in b['text'] or last in clean(b['text'])]
    if constructor:
        c0 = constructor.split('-')[0].strip().lower()
        h1 = [b for b in hits if b['constructor'].lower() == constructor.strip().lower()]
        h2 = [b for b in hits if b['constructor'].lower().startswith(c0)]
        hits = h1 or h2 or hits
    return [{k: b[k] for k in ('constructor', 'chassis', 'engine')} for b in hits]


if __name__ == '__main__':
    import json
    y = int(sys.argv[1])
    x, s = pages.get('en', '%d Formula One season' % y)
    print(json.dumps(calendar(x, y), ensure_ascii=False, indent=0))
    r = results(x)
    print(json.dumps(r, ensure_ascii=False, indent=0))
    for g, v in r.items():
        print(g, v['winner'], chassis(x, v['winner'], v['constructor']))
