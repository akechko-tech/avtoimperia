#!/usr/bin/env python3
"""Лондон/Бирмингем 1948–1998: таблицы статьи en «British International Motor Show» (даты, зал, посетители, новинки, снимки)."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk

P = lib.Parts('11-london')
S = P.src('en', 'British International Motor Show')
x = lib.strip_refs(wk.raw('en', 'British International Motor Show'))
x = x[x.find('==Locations'):x.find('===ExCeL')]
marks = list(re.finditer(r'\n\|\s*(\d{4})\s*\n\|', x))
def cells_top(row):
    """Ячейки строки таблицы: деление по «\\n|» вне шаблонов и ссылок."""
    out, cur, d, i = [], [], 0, 0
    while i < len(row):
        two = row[i:i + 2]
        if two in ('{{', '[['):
            d += 1; cur.append(two); i += 2; continue
        if two in ('}}', ']]'):
            d -= 1; cur.append(two); i += 2; continue
        if two == '\n|' and d == 0:
            out.append(''.join(cur)); cur = []; i += 2; continue
        cur.append(row[i]); i += 1
    out.append(''.join(cur))
    return out


DR = re.compile(r'(\d{1,2})(?:\s+([A-Z][a-z]+))?(?:\s+\d{4})?\s*(?:–|-|−|to)\s*(\d{1,2})\s+([A-Z][a-z]+)')
for n, m in enumerate(marks):
    y = int(m.group(1))
    row = x[m.end():marks[n + 1].start() if n + 1 < len(marks) else len(x)]
    row = re.split(r'\n\|\}', row)[0]
    st = {'held': True}
    cells = cells_top(row)
    show = cells[0] if cells else ''
    debc = cells[1] if len(cells) > 1 else ''
    txt = re.sub(r'\{\{[^{}]*\}\}', '', wk.plain(show.replace('{{ubl', '').replace('}}', '')))
    d = DR.search(txt)
    if d and d.group(4).lower() in lib.MON:
        m2 = lib.MON[d.group(4).lower()]
        m1 = lib.MON.get((d.group(2) or '').lower(), m2)
        st['date'] = {'from': lib.iso(y, m1, d.group(1)), 'to': lib.iso(y, m2, d.group(3))}
    else:
        mo = re.search(r'\b(September|October|November|May)\b', txt)
        if mo:
            st['date'] = {'from': None, 'to': None, 'month': lib.MON[mo.group(1).lower()]}
    if 'NEC' in txt or 'National Exhibition Centre' in txt:
        st['venue'] = {'name': 'National Exhibition Centre', 'city': 'Birmingham', 'country': 'GB'}
    elif 'Earls Court' in txt:
        st['venue'] = {'name': 'Earls Court Exhibition Centre', 'city': 'London', 'country': 'GB'}
    a = re.search(r'(?:Attendance:?\s*(?:\n?:?paid\s*)?|record crowds of |total of |had (?:a large attendance of )?)([\d,]{6,})', txt)
    if a:
        st['visitors'] = int(a.group(1).replace(',', ''))
    nm = re.search(r'(\d+)(?:st|nd|rd|th) International Motor (?:Show|Exhibition)', txt)
    if nm:
        st['name'] = {'orig': nm.group(0), 'ru': None}
        st['number'] = int(nm.group(1))
    add = {}
    items = []
    T = wk.templates(debc, 'ubl')
    if T:
        items = [v for v in T[0][1].values()]
    elif debc.strip():
        items = [i for i in re.split(r'<br\s*/?>|\n:|\n\*|\n', debc) if i.strip()]
    deb, sect = [], None
    for v in items:
        L, t = lib.links(v)
        t = t.strip(' .:')
        if not t:
            continue
        if t in ('Home', 'Imported', 'Announced during the year', 'Concept Cars') or (v.strip().startswith("''") and not L):
            sect = t
            continue
        if not L and len(t) > 60:
            st['_debuts_note_en'] = t[:300]
            continue
        d = {'car': t, 'article': L[0][0] if L else None}
        if sect == 'Announced during the year':
            d['note'] = 'объявлена в течение года, до выставки'
        elif sect == 'Concept Cars':
            d['note'] = 'концепт'
        elif sect == 'Imported':
            d['note'] = 'импортная'
        deb.append(d)
    if deb:
        add['debuts'] = deb
    imgs = []
    for fm in re.finditer(r'\[\[File:', row):
        i, d = fm.end(), 1
        while i < len(row) and d > 0:
            if row[i:i + 2] == '[[':
                d += 1; i += 2
            elif row[i:i + 2] == ']]':
                d -= 1; i += 2
            else:
                i += 1
        body = row[fm.end():i - 2]
        name, _, rest = body.partition('|')
        cap = re.sub(r'^(?:thumb|right|left|upright[^|]*|\d+px)\|', '', rest)
        while re.match(r'^(?:thumb|right|left|upright[^|]*|\d+px)\|', cap):
            cap = re.sub(r'^(?:thumb|right|left|upright[^|]*|\d+px)\|', '', cap)
        imgs.append({'commons': 'File:' + name.strip(), 'what': wk.plain(cap)})
    if imgs:
        add['images'] = imgs
    st['_note_en'] = re.sub(r'\s+', ' ', txt).strip()[:600]
    P.add('london', y, S, set=st, add=add)
P.save()
