#!/usr/bin/env python3
"""Разбор английских статей о гонках (вступление, разделы, таблицы, раздел Statistics)."""
import re, sys
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk
MON = {'january': 1, 'february': 2, 'march': 3, 'april': 4, 'may': 5, 'june': 6, 'july': 7, 'august': 8, 'september': 9, 'october': 10,
       'november': 11, 'december': 12}
MRE = '(' + '|'.join(MON) + ')'

def sections(t):
    """[(уровень, заголовок, текст до следующего заголовка любого уровня, полный текст раздела с подразделами)]"""
    hs = list(re.finditer(r'^(=+)\s*(.*?)\s*=+\s*$', t, re.M))
    out = []
    for i, m in enumerate(hs):
        lvl = len(m.group(1))
        end_own = hs[i + 1].start() if i + 1 < len(hs) else len(t)
        end_full = len(t)
        for n in hs[i + 1:]:
            if len(n.group(1)) <= lvl:
                end_full = n.start(); break
        out.append((lvl, wk.plain(m.group(2)), t[m.end():end_own], t[m.end():end_full]))
    return out

def sec(t, name_re, full=True):
    for lvl, h, own, fl in sections(t):
        if re.search(name_re, h, re.I):
            return fl if full else own
    return ''

def lead(t):
    m = re.search(r'^==', t, re.M)
    head = t[:m.start()] if m else t[:4000]
    lines = [l for l in head.split('\n') if "'''" in l and not l.lstrip().startswith(('[[File', '[[Image', '|', '{{', '!'))]
    return ' '.join(lines) if lines else head

def iso(y, mo, d):
    return '%04d-%02d-%02d' % (int(y), mo, int(d))

def dates(s):
    s = wk.plain(s).lower().replace('&nbsp;', ' ').replace('\xa0', ' ')
    s = re.sub(r'(\d)(st|nd|rd|th)\b', r'\1', s)
    pats = [
        (r'(\d{1,2})\s*' + MRE + r'\s*(?:to|and|–|-|until)\s*(\d{1,2})\s*' + MRE + r',?\s*(\d{4})', lambda m: (iso(m.group(5), MON[m.group(2)], m.group(1)), iso(m.group(5), MON[m.group(4)], m.group(3)))),
        (MRE + r'\s*(\d{1,2})\s*(?:to|and|–|-|until)\s*' + MRE + r'\s*(\d{1,2}),?\s*(\d{4})', lambda m: (iso(m.group(5), MON[m.group(1)], m.group(2)), iso(m.group(5), MON[m.group(3)], m.group(4)))),
        (r'(\d{1,2})\s*(?:to|and|–|-|/|&)\s*(?:the\s*)?(\d{1,2})\s*(?:of\s*)?' + MRE + r',?\s*(\d{4})', lambda m: (iso(m.group(4), MON[m.group(3)], m.group(1)), iso(m.group(4), MON[m.group(3)], m.group(2)))),
        (MRE + r'\s*(\d{1,2})\s*(?:to|and|–|-|/|&)\s*(\d{1,2}),?\s*(\d{4})', lambda m: (iso(m.group(4), MON[m.group(1)], m.group(2)), iso(m.group(4), MON[m.group(1)], m.group(3)))),
        (r'(\d{1,2})\s*(?:of\s*)?' + MRE + r',?\s*(\d{4})', lambda m: (iso(m.group(3), MON[m.group(2)], m.group(1)),) * 2),
        (MRE + r'\s*(\d{1,2}),?\s*(\d{4})', lambda m: (iso(m.group(3), MON[m.group(1)], m.group(2)),) * 2),
    ]
    best = None
    for p, f in pats:
        m = re.search(p, s)
        if m and (best is None or m.start() < best[0]):
            best = (m.start(), f(m))
    return best[1] if best else (None, None)


def dates_y(s, year):
    """То же, но год во фразе может быть опущен («took place from 19–23 November»): подставляется год статьи."""
    a, b = dates(s)
    if a:
        return a, b
    x = wk.plain(s).lower().replace('\xa0', ' ')
    x = re.sub(r'(\d)(st|nd|rd|th)\b', r'\1', x)
    m = re.search(r'(\d{1,2})\s*(?:to|and|–|-)\s*(\d{1,2})\s*' + MRE, x)
    if m:
        return iso(year, MON[m.group(3)], m.group(1)), iso(year, MON[m.group(3)], m.group(2))
    m = re.search(MRE + r'\s*(\d{1,2})\s*(?:to|and|–|-)\s*(\d{1,2})\b', x)
    if m:
        return iso(year, MON[m.group(1)], m.group(2)), iso(year, MON[m.group(1)], m.group(3))
    m = re.search(r'(?:took place|held|run) on (\d{1,2})\s*' + MRE, x)
    if m:
        return (iso(year, MON[m.group(2)], m.group(1)),) * 2
    return None, None

def _cell(c):
    c = re.sub(r'\{\{flag(?:icon|country|u)?\|[^}]*\}\}', '', c, flags=re.I)
    c = re.sub(r'\{\{sortname\|([^|}]*)\|([^|}]*)[^}]*\}\}', r'\1 \2', c, flags=re.I)
    c = re.sub(r'\{\{(?:tooltip|abbr)\|([^|}]*)\|[^}]*\}\}', r'\1', c, flags=re.I)
    c = re.sub(r'\{\{Tyres\|(\w+)\}\}', r'\1', c)
    c = re.sub(r'\{\{(?:convert|cvt)\|([\d.,]+)\|([a-zA-Z/]+)[^}]*\}\}', r'\1 \2', c)
    c = re.sub(r'\{\{[^{}]*\}\}', '', c)
    return re.sub(r'\s+', ' ', wk.plain(c)).strip(' ;')

def tables(s):
    """Все вики-таблицы фрагмента: [(заголовки, [строки])]. rowspan/colspan не раскрываются."""
    out = []
    for m in re.finditer(r'\{\|.*?\n\|\}', s, re.S):
        rows = re.split(r'\n\|-[^\n]*', m.group(0))
        head, body = [], []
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
                c0 = c.split('|')[0]
                if '|' in c and not re.search(r'\[\[|\{\{', c0) and re.search(r'=|^\s*$|scope|align|style|span', c0):
                    c = c.split('|', 1)[1]
                vals.append(_cell(c))
            if all(k == 'h' for k, _ in cells) and not head:
                head = vals
            else:
                body.append(vals)
        out.append((head, body))
    return out

def stats(t):
    """Раздел Statistics (списком): {'подпись': 'значение'}"""
    out = {}
    for l in sec(t, r'^Statistics').split('\n'):
        l = l.replace('&nbsp;', ' ')
        m = re.match(r'\*\s*(.+?)\s*[–—-]\s+(.*)$', wk.plain(l))
        if m:
            out[m.group(1).strip()] = m.group(2).strip()
    return out

def sentences(text, kw_re, maxlen=320):
    p = wk.plain(re.sub(r'\{\|.*?\n\|\}', '', text, flags=re.S))
    p = re.sub(r'\{\{[^{}]*\}\}', '', p)
    out = []
    for s in re.split(r'(?<=[.!?])\s+(?=[A-Z“"])', p.replace('\n', ' ')):
        if re.search(kw_re, s, re.I):
            out.append(s.strip()[:maxlen])
    return out
