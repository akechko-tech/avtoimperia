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


def grid(body):
    """Вики-таблица → прямоугольная сетка ячеек (сырой вики-текст) с раскрытыми rowspan/colspan."""
    rows = []
    for chunk in re.split(r'\n\|-[^\n]*', body):
        cells = []
        for line in chunk.split('\n'):
            if line.startswith('{|') or line.startswith('|}') or line.startswith('|+'):
                continue
            if line.startswith('!') or line.startswith('|'):
                for p in re.split(r'\|\||!!', line[1:]):
                    segs = parse.wk._split_top(p)
                    rs = cs = 1
                    if len(segs) > 1 and re.search(r'(style|align|colspan|rowspan|class|scope|width|bgcolor|nowrap)\s*=?', segs[0], re.I):
                        m = re.search(r'rowspan\s*=\s*"?(\d+)', segs[0], re.I)
                        rs = int(m.group(1)) if m else 1
                        m = re.search(r'colspan\s*=\s*"?(\d+)', segs[0], re.I)
                        cs = int(m.group(1)) if m else 1
                        p = '|'.join(segs[1:])
                    cells.append([p.strip(), rs, cs])
            elif cells:
                cells[-1][0] += '\n' + line
        if cells:
            rows.append(cells)
    out, pending = [], {}
    for cells in rows:
        row, c, it = [], 0, iter(cells)
        cur = next(it, None)
        while cur is not None or c in pending:
            if c in pending:
                txt, left = pending[c]
                row.append(txt)
                if left > 1:
                    pending[c] = (txt, left - 1)
                else:
                    del pending[c]
                c += 1
                continue
            txt, rs, cs = cur
            for k in range(cs):
                row.append(txt)
                if rs > 1:
                    pending[c] = (txt, rs - 1)
                c += 1
            cur = next(it, None)
        out.append(row)
    return out


def _rounds(v):
    """'All' → None (все этапы); '1–3, 5' → {1,2,3,5}."""
    v = clean(v)
    if not v or re.match(r'^all\b', v, re.I):
        return None
    s = set()
    for a, b in re.findall(r'(\d+)(?:\s*[–\-—]\s*(\d+))?', v):
        for k in range(int(a), int(b or a) + 1):
            s.add(k)
    return s or None


def chassis(text, driver, constructor=None, rnd=None):
    """Шасси и мотор победителя по таблице «Teams and drivers» статьи сезона: строки гонщика, у которых столбец Rounds включает этап rnd.
    Возвращает список [{'constructor','chassis','engine'}] — разных вариантов может быть несколько."""
    body = None
    for m in re.finditer(r'\{\|.*?\n\|\}', text, re.S):
        head = m.group(0)[:700].lower()
        if 'chassis' in head and 'constructor' in head and ('driver' in head):
            body = m.group(0)
            break
    if body is None:
        return []
    g = grid(body)
    if not g:
        return []
    h0 = 0
    for k in range(min(3, len(g))):
        hh = [clean(c.lstrip('!')).lower() for c in g[k]]
        if any(x.startswith('chassis') for x in hh):
            h0 = k
            break
    h = [clean(c.lstrip('!')).lower() for c in g[h0]]
    ic, ich, ie, idr, ir = col(h, 'constructor'), col(h, 'chassis'), col(h, 'engine'), col(h, 'driver'), col(h, 'rounds', 'round', 'rnd')
    if None in (ic, ich, idr):
        return []
    name = driver.split(' / ')[0].strip()
    if not any(name in clean(row[idr]) for row in g[h0 + 1:] if len(row) > idr):
        name = name.split()[-1]  # «Nino Farina» в таблице гонки — «Giuseppe Farina» в таблице сезона
    out = []
    for row in g[h0 + 1:]:
        if len(row) <= max(x for x in (ic, ich, idr, ie or 0, ir or 0)):
            continue
        if name not in clean(row[idr]):
            continue
        if ir is not None and rnd:
            rr = _rounds(row[ir])
            if rr is not None and rnd not in rr:
                continue
        d = {'constructor': clean(row[ic].lstrip('!')), 'chassis': re.sub(r'\s*;\s*', ' / ', clean(row[ich])), 'engine': clean(row[ie]) if ie is not None else None}
        if d not in out:
            out.append(d)
    if constructor and len(out) > 1:
        c0 = constructor.split('-')[0].strip().lower()
        h1 = [b for b in out if b['constructor'].lower() == constructor.strip().lower()]
        h2 = [b for b in out if b['constructor'].lower().startswith(c0)]
        out = h1 or h2 or out
    return out


if __name__ == '__main__':
    import json
    y = int(sys.argv[1])
    x, s = pages.get('en', '%d Formula One season' % y)
    print(json.dumps(calendar(x, y), ensure_ascii=False, indent=0))
    r = results(x)
    print(json.dumps(r, ensure_ascii=False, indent=0))
    for g, v in r.items():
        print(g, v['winner'], chassis(x, v['winner'], v['constructor'], int(calendar(x, y)[g]['round']) if g in calendar(x, y) else None))
