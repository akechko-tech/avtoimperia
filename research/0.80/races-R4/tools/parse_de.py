#!/usr/bin/env python3
"""Разбор статьи de.wikipedia о спортивной гонке (однотипные: вступление, Renndaten, Klassensieger, Schlussklassement)."""
import re, sys
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk
MON = {'januar': 1, 'februar': 2, 'märz': 3, 'april': 4, 'mai': 5, 'juni': 6, 'juli': 7, 'august': 8, 'september': 9, 'oktober': 10,
       'november': 11, 'dezember': 12}
MRE = '(' + '|'.join(MON) + ')'

def sec(t, name):
    m = re.search(r'^(=+)\s*' + name + r'[^=\n]*=+\s*$', t, re.M | re.I)
    if not m:
        return ''
    lvl = len(m.group(1))
    n = re.search(r'^={2,%d}[^=]' % lvl, t[m.end():], re.M)
    return t[m.end(): m.end() + (n.start() if n else len(t))]

def lead(t):
    """Вступление: от первой жирной строки до первого заголовка."""
    m = re.search(r'^==', t, re.M)
    head = t[:m.start()] if m else t[:3000]
    lines = [l for l in head.split('\n') if "'''" in l and not l.lstrip().startswith(('[[Datei', '[[File', '|', '{{'))]
    return ' '.join(lines) if lines else head

def iso(y, mo, d):
    return '%04d-%02d-%02d' % (int(y), mo, int(d))

def dates(ld, year=None):
    """(from, to) из немецкого вступления."""
    s = wk.plain(ld).lower()
    # vom 30. April bis 1. Mai 1955 / vom 22. bis 23. Juni 1957 / am 11. und 12. Juni 1955 / am 4. Mai 1930
    m = re.search(r'(\d{1,2})\.\s*' + MRE + r'(?:\s*(\d{4}))?\s*(?:bis|und|/|–|-)\s*(?:zum\s*)?(\d{1,2})\.\s*' + MRE + r'\s*(\d{4})', s)
    if m:
        y2 = m.group(6); y1 = m.group(3) or y2
        return iso(y1, MON[m.group(2)], m.group(1)), iso(y2, MON[m.group(5)], m.group(4))
    m = re.search(r'(\d{1,2})\.\s*(?:bis|und|/|–|-)\s*(?:zum\s*)?(\d{1,2})\.\s*' + MRE + r'\s*(\d{4})', s)
    if m:
        return iso(m.group(4), MON[m.group(3)], m.group(1)), iso(m.group(4), MON[m.group(3)], m.group(2))
    m = re.search(r'(\d{1,2})\.\s*' + MRE + r'\s*(\d{4})', s)
    if m:
        return iso(m.group(3), MON[m.group(2)], m.group(1)), iso(m.group(3), MON[m.group(2)], m.group(1))
    if year:
        m = re.search(r'fand am (\d{1,2})\.\s*' + MRE + r'\b', s)
        if m:
            return (iso(year, MON[m.group(2)], m.group(1)),) * 2
    return None, None

def names(ld):
    b = re.findall(r"'''(.+?)'''", ld)
    return [wk.plain(x) for x in b]

def num(s):
    """'4135,380 km' → 4135.38 ; '250.000' → 250000"""
    if s is None:
        return None
    m = re.search(r'\d[\d.]*(?:,\d+)?', s)
    if not m:
        return None
    v = m.group(0).replace('.', '').replace(',', '.')
    try:
        return float(v)
    except ValueError:
        return None

def renndaten(t):
    out = {}
    for l in sec(t, 'Renndaten').split('\n'):
        m = re.match(r'\*\s*([^:]+):\s*(.*)$', l)
        if m:
            out[m.group(1).strip()] = wk.plain(m.group(2)).strip()
    return out

def _cell(c):
    c = re.sub(r'\{\{[A-Za-zÄÖÜäöü0-9\- ]+\|#\}\}', '', c)
    c = re.sub(r'\{\{[A-Za-zÄÖÜäöü0-9\- ]+\|Ziel=([^}|]+)\}\}', r'\1', c)
    c = re.sub(r'\{\{[A-Za-zÄÖÜäöü0-9\- ]+\|[^}|]+\|([^}|]+)\}\}', r'\1', c)
    c = re.sub(r'\{\{[A-Za-zÄÖÜäöü0-9\- ]+\|([^}|#]+)\}\}', r'\1', c)
    return re.sub(r'\s+', ' ', wk.plain(c)).strip(' ;')

def table(s):
    """Первая вики-таблица раздела: (заголовки, [строки-списки ячеек])."""
    m = re.search(r'\{\|.*?\n\|\}', s, re.S)
    if not m:
        return [], []
    rows = re.split(r'\n\|-[^\n]*', m.group(0))
    head, out = [], []
    for r in rows:
        cells = []
        for l in r.split('\n'):
            if l.startswith('{|') or l.startswith('|}') or l.startswith('|+'):
                continue
            if l.startswith('!'):
                cells += [('h', x) for x in re.split(r'\s*!!\s*', l[1:])]
            elif l.startswith('|'):
                cells += [('d', x) for x in re.split(r'\s*\|\|\s*', l[1:])]
            elif cells:
                cells[-1] = (cells[-1][0], cells[-1][1] + ' ' + l)
        if not cells:
            continue
        vals = []
        for k, c in cells:
            if '|' in c and not re.search(r'\[\[|\{\{', c.split('|')[0]):
                c = c.split('|', 1)[1]
            vals.append(_cell(c))
        if not head and (all(k == 'h' for k, _ in cells) or 'Klasse' in vals or 'Pos.' in vals):
            head = [x for i, x in enumerate(vals) if not (i == 0 and x == '')]
        else:
            out.append(vals)
    return head, out

def classes(t):
    h, rows = table(sec(t, 'Klassensieger'))
    out = []
    for r in rows:
        d = dict(zip(h, r)) if len(h) == len(r) else None
        if not d:
            continue
        drivers = [v for k, v in zip(h, r) if k.startswith('Fahrer') and v]
        out.append({'class': r[0], 'drivers': drivers, 'car': d.get('Fahrzeug'), 'overall': d.get('Platzierung im Gesamtklassement')})
    return out

def final(t):
    h, rows = table(sec(t, 'Schlussklassement'))
    return h, rows

def split_drivers(s):
    return [x.strip() for x in re.split(r'\s*;\s*|\s*/\s*', s) if x.strip()]
