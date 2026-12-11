#!/usr/bin/env python3
"""Разбор вики-таблиц: tables(text) -> [{'caption','pos','header':[...],'rows':[[...]]}] с учётом rowspan/colspan."""
import re, sys
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools'); import wk

def _find_tables(text):
    out, stack = [], []
    for m in re.finditer(r'\{\||\|\}', text):
        if m.group(0) == '{|': stack.append(m.start())
        elif stack:
            s = stack.pop()
            if not stack: out.append((s, m.end()))
    return out

def _cells(line):
    """Строка, начинающаяся с | или ! -> [(is_header, attrs, text)]"""
    hdr = line[0] == '!'
    body = line[1:]
    parts = re.split(r'\|\||!!', body) if hdr else re.split(r'\|\|', body)
    res = []
    for p in parts:
        attrs = ''
        # атрибуты отделены одиночной | вне [[ ]] и {{ }}
        sp = wk._split_top(p, '|')
        if len(sp) > 1 and re.search(r'(colspan|rowspan|align|style|class|bgcolor|scope|width|nowrap|data-sort)', sp[0], re.I) and '[[' not in sp[0]:
            attrs, p = sp[0], '|'.join(sp[1:])
        res.append((hdr, attrs, p.strip()))
    return res

def parse(tt):
    lines = tt.split('\n')
    rows, cur, caption = [], None, ''
    for ln in lines[1:]:
        s = ln.strip()
        if s.startswith('|}'): break
        if s.startswith('|+'): caption = wk.plain(s[2:]); continue
        if s.startswith('|-'):
            if cur: rows.append(cur)
            cur = []; continue
        if s[:1] in ('|', '!'):
            if cur is None: cur = []
            cur.extend(_cells(s))
        elif cur:
            h, a, t = cur[-1]; cur[-1] = (h, a, t + '\n' + ln)
    if cur: rows.append(cur)
    # раскладка по сетке
    grid, pend = [], {}
    for r in rows:
        line, c = [], 0
        it = iter(r)
        cells = list(r); k = 0
        while k < len(cells) or c in pend:
            if c in pend:
                v, left, h = pend[c]
                line.append((h, v)); left -= 1
                if left: pend[c] = (v, left, h)
                else: del pend[c]
                c += 1; continue
            h, a, t = cells[k]; k += 1
            cs = int((re.search(r'colspan\s*=\s*"?(\d+)', a, re.I) or [0, 1])[1])
            rs = int((re.search(r'rowspan\s*=\s*"?(\d+)', a, re.I) or [0, 1])[1])
            for j in range(cs):
                line.append((h, t))
                if rs > 1: pend[c] = (t, rs - 1, h)
                c += 1
        grid.append(line)
    hdr_rows = []
    while grid and grid[0] and all(h for h, _ in grid[0]):
        hdr_rows.append([wk.plain(t) for _, t in grid.pop(0)])
    header = []
    if hdr_rows:
        w = max(len(x) for x in hdr_rows)
        for i in range(w):
            names = []
            for hr in hdr_rows:
                if i < len(hr) and hr[i] and hr[i] not in names: names.append(hr[i])
            header.append(' / '.join(names))
    return {'caption': caption, 'header': header, 'rows': [[t for _, t in g] for g in grid]}

def tables(text):
    out = []
    for s, e in _find_tables(text):
        try:
            t = parse(text[s:e]); t['pos'] = s; out.append(t)
        except Exception as ex:
            out.append({'caption': 'ERR ' + str(ex), 'header': [], 'rows': [], 'pos': s})
    return out

def section_of(text, pos):
    """Заголовки разделов, в которых лежит позиция."""
    hs = [(m.start(), len(m.group(1)), m.group(2).strip()) for m in re.finditer(r'^(=+)\s*(.*?)\s*=+\s*$', text, re.M)]
    path = []
    for p, lvl, name in hs:
        if p > pos: break
        path = [x for x in path if x[0] < lvl] + [(lvl, name)]
    return [n for _, n in path]

if __name__ == '__main__':
    t = wk.raw(sys.argv[1], sys.argv[2])
    for tb in tables(t):
        print(section_of(t, tb['pos']), tb['caption'], tb['header'], len(tb['rows']))
        for r in tb['rows'][:int(sys.argv[3]) if len(sys.argv) > 3 else 2]: print('   ', [wk.plain(c) for c in r])
