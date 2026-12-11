#!/usr/bin/env python3
"""Списки и таблицы из статей о выставках: Франкфурт (en), Турин/Милан/Рим (en, it), Нью-Йорк, Чикаго (en), Париж (de — таблица дат, en — число участников)."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk

SKIP = ('{{', '}}', '|', '[[File', '[[Image', '=')


def year_sections(text, level):
    """[(год, тело)] для заголовков вида ===1955=== нужного уровня (тело — до следующего заголовка того же или старшего уровня;
    подразделы младшего уровня остаются в теле)."""
    heads = []
    for m in re.finditer(r'^(=+)[ \t]*([^=\n](?:[^\n]*[^=\n])?)[ \t]*(=+)[ \t]*$', text, re.M):
        if len(m.group(1)) == len(m.group(3)):
            heads.append((m.start(), m.end(), len(m.group(1)), m.group(2).strip()))
    out = []
    for n, (st, en, lv, title) in enumerate(heads):
        if lv == level and re.fullmatch(r'\d{4}', title):
            nxt = next((h[0] for h in heads[n + 1:] if h[2] <= level), len(text))
            out.append((int(title), text[en:nxt]))
    return out


def debuts(body):
    """Строки списков из тела раздела; подзаголовок «concept» даёт пометку."""
    out, sect = [], ''
    for line in body.split('\n'):
        h = re.match(r"^=+\s*(.*?)\s*=+\s*$", line) or re.match(r"^'''(.*?)'''\s*$", line)
        if h:
            sect = h.group(1).lower()
            continue
        b = re.match(r'^\*+\s*(.+)$', line)
        if not b:
            continue
        L, t = lib.links(b.group(1))
        t = re.sub(r'\{\{[^{}]*\}\}', '', t).strip()
        if not t or t.startswith('auto show debut'):
            continue
        d = {'car': t, 'article': L[0][0] if L else None}
        if 'concept' in sect or 'prototype' in sect:
            d['kind'] = 'concept'
        elif 'north american' in sect:
            d['kind'] = 'na'
        elif 'race' in sect:
            d['kind'] = 'race'
        out.append(d)
    return out


def prose(body):
    return ' '.join(l.strip() for l in body.split('\n') if l.strip() and not l.lstrip().startswith(SKIP + ('*',)) and not re.match(r"^\s*(image|caption|direction|width|align|header)\d*\s*=", l.strip()))


# ---------- Франкфурт (IAA) ----------
P = lib.Parts('12-frankfurt-en')
S = P.src('en', 'International Motor Show Germany')
x = lib.strip_refs(wk.raw('en', 'International Motor Show Germany'))
for y, body in year_sections(x, 3):
    if y > 1999:
        continue
    st, pr = {}, prose(body)
    m = re.search(r'(?:ran |show )from (\d+) to (\d+) (\w+)', pr)
    if m:
        st['date'] = {'from': lib.iso(y, lib.MON[m.group(3).lower()], m.group(1)), 'to': lib.iso(y, lib.MON[m.group(3).lower()], m.group(2))}
    m = re.search(r'opened on (\d+) (\w+)', pr)
    if m:
        st['date'] = {'from': lib.iso(y, lib.MON[m.group(2).lower()], m.group(1)), 'to': None}
    st['held'] = True                       # раздел года со списком «introductions made at the … show»
    P.add('frankfurt', y, S, set=st, add={'debuts': debuts(body)})
for no, y, ex, vi in re.findall(r'\|\s*(\d+)\s*\|\|\s*(\d{4})\s*\|\|\s*([^|\n]*?)\s*\|\|\s*([\d,]+)\s*\n', x[x.find('==Attendance'):x.find("'''Commercial vehicles")]):
    if int(y) <= 1999:
        st = {'visitors_about': int(vi.replace(',', ''))}
        if ex.replace(',', '').isdigit():
            st['exhibitors_about'] = int(ex.replace(',', ''))
        P.add('berlin' if int(y) < 1950 else 'frankfurt', int(y), S, set=st)
P.save()

# ---------- Турин, Милан, Рим ----------
P = lib.Parts('13-italy')
S = P.src('en', 'Turin Auto Show')
x = lib.strip_refs(wk.raw('en', 'Turin Auto Show'))
for y, car in re.findall(r'^\*\s*(19\d\d)\s*—\s*(.+)$', x, re.M):
    L, t = lib.links(car)
    P.add('turin', int(y), S, add={'debuts': [{'car': t, 'article': L[0][0] if L else None}]})
for y, body in year_sections(x, 4):
    if y > 1999:
        continue
    st, pr = {}, prose(body)
    m = re.search(r'(\d+) from (\d+) countries(?:, including (\d+) car manufacturers)?', pr) or re.search(r'(\d+) exhibitors from (\d+) countries(?:, including (\d+) car manufacturers)?', pr)
    if m:
        st['exhibitors'] = int(m.group(1)); st['countries'] = int(m.group(2))
        if m.group(3):
            st['car_makers'] = int(m.group(3))
    m = re.search(r'\[\[(Luigi Einaudi|Giovanni Gronchi|Antonio Segni)\]\]', body)
    if m and 'inaugurated' in pr:
        st['opened_by'] = m.group(1)
    imgs = [{'commons': 'File:' + a.strip(), 'what': wk.plain(b)} for a, b in re.findall(r'image\d\s*=\s*([^\n|]+?)\s*\n\|\s*caption\d\s*=\s*([^\n]*)', body) if a.strip()]
    add = {'debuts': debuts(body)}
    if imgs:
        add['images'] = imgs
    if pr:
        st['_note_en'] = wk.plain(pr)[:500]
    P.add('turin', y, S, set=st, add=add)
SI = P.src('it', "Salone dell'automobile di Torino")
it = wk.raw('it', "Salone dell'automobile di Torino")
loc = {'loc1': ('Palazzo dello Sport', 'Milano'), 'loc2': ('Palazzo delle Esposizioni', 'Roma'), 'loc3': ('Torino Esposizioni (Palazzo Esposizioni)', 'Torino'),
       'loc4': ('Torino Esposizioni e Palazzo del Lavoro', 'Torino'), 'loc5': ('Lingotto', 'Torino')}
tab = it[it.find('== Edizioni, date'):it.find('== Principali auto')]
HOST = {'Torino': 'turin', 'Milano': 'milan', 'Roma': 'rome'}
for row in tab.split('\n|-')[1:]:
    c = row.strip().lstrip('|').split('||')
    if len(c) < 4 or not re.match(r'\d+ª', c[0].strip()):
        continue
    no = int(re.match(r'(\d+)', c[0].strip()).group(1))
    dates = [d for d in re.split(r'<br\s*/?>', c[1])]
    cities = [d for d in re.split(r'<br\s*/?>', c[2])]
    names = [d for d in re.split(r'<br\s*/?>', c[3])]
    y = int(re.match(r'\s*(\d{4})', dates[0]).group(1))
    for i, d in enumerate(dates):
        m = re.search(r'\((\d+)º?(?:\s+(\w+))?\s*-\s*(\d+)º?\s+(\w+)\)', d)
        city = wk.plain(re.sub(r'<ref.*', '', cities[i] if i < len(cities) else cities[0])).strip()
        lk = re.search(r'name="(loc\d)"', cities[i] if i < len(cities) else cities[0])
        st = {'held': True, 'number': no, 'name': {'orig': wk.plain(names[i] if i < len(names) else names[0]).strip(), 'ru': None}}
        if m:
            m2 = lib.MON[m.group(4).lower()]
            st['date'] = {'from': lib.iso(y, lib.MON.get((m.group(2) or '').lower(), m2), m.group(1)), 'to': lib.iso(y, m2, m.group(3))}
        st['venue'] = {'name': loc[lk.group(1)][0] if lk else None, 'city': city, 'country': 'IT'}
        P.add(HOST[city], y, SI, set=st)
for y, cars in re.findall(r'^\* \[\[(\d{4})\]\]: (.+)$', it[it.find('== Principali auto'):], re.M):
    deb = []
    for part in re.split(r',\s*(?=\[\[)|\.\s*(?=\[\[)', lib.strip_refs(cars)):
        L, t = lib.links(part)
        if t.strip():
            deb.append({'car': t.strip(), 'article_it': L[0][0] if L else None})
    P.add('italy', int(y), SI, add={'debuts': deb})     # площадка года (Турин/Милан) определяется при сборке
P.save()

# ---------- Нью-Йорк, Чикаго ----------
for name, h, title in (('14-ny-en', 'ny', 'New York International Auto Show'), ('15-chicago-en', 'chicago', 'Chicago Auto Show')):
    P = lib.Parts(name)
    S = P.src('en', title)
    x = lib.strip_refs(wk.raw('en', title))
    for y, body in year_sections(x, 2):
        if y > 1999:
            continue
        st, pr = {}, prose(body)
        if pr:
            st['_note_en'] = wk.plain(pr)[:900]
        P.add(h, y, S, set=st, add={'debuts': debuts(body)})
    P.save()

# ---------- Париж ----------
P = lib.Parts('16-paris')
SD = P.src('de', 'Mondial de l’Automobile')
de = wk.raw('de', 'Mondial de l’Automobile')
tab = de[de.find('== Übersicht vieler Salons'):]
tab = tab[:tab.find('\n|}')]
for row in tab.split('\n|-')[1:]:
    c = [v.strip() for v in lib.strip_refs(row).strip().lstrip('|').split('||')]
    if len(c) < 5:
        continue
    ym = re.search(r'(\d{4})', c[1])
    if not ym:
        continue
    y = int(ym.group(1))
    if y > 1999:
        continue
    note = re.sub(r'style="[^"]*"\s*\|', '', c[4]).strip()
    def dm(v):
        m = re.match(r'(\d\d)\.(\d\d)\.(\d{4})', v)
        return lib.iso(m.group(3), m.group(2), m.group(1)) if m else None
    st = {'date': {'from': dm(c[2]), 'to': dm(c[3])}}
    if c[0].isdigit():
        st['number_de'] = int(c[0])
    if note == 'Zweirad':                    # салон велосипедов и мотоциклов (1977, 1979): в счёт салонов входит, автомобильным не был
        P.add('paris', y, SD, set={'held': False, '_why': 'по таблице салонов (de) в этом году шёл салон двухколёсных машин (№ %s), а не автомобильный' % c[0], '_two_wheel': True})
        continue
    if note in ('Motorräder', 'Lastkraftwagen'):
        P.add('paris', y, SD, add={'side_shows': [{'what': {'Motorräder': 'мотоциклы', 'Lastkraftwagen': 'грузовики'}[note], 'date': st['date']}]})
        continue
    if 'Anfang' in c[1]:
        st['_slot'] = 'early'
    if note:
        st['_note_de'] = note
    if st['date']['from'] or st['date']['to'] or c[0].isdigit():
        st['held'] = True                    # строка таблицы салонов с номером
    P.add('paris', y, SD, set=st)
SE = P.src('en', 'Paris Motor Show')
en = lib.strip_refs(wk.raw('en', 'Paris Motor Show'))
ed = en[en.find('==Editions'):en.find('==References')]
cur = None
for line in ed.split('\n'):
    m = re.match(r'^\*\s*(\d{4})\s+(\d+)(?:st|nd|rd|th)\s*(.*)$', line)
    if m:
        cur = int(m.group(1))
        if cur <= 1999:
            P.add('paris', cur, SE, set={'held': True, 'number_en': int(m.group(2)), '_title_en': wk.plain(m.group(3))[:200]})
        continue
    m = re.match(r"^''There was (?:again )?no .*? in (\d{4})(.*)''", line)
    if m:
        P.add('paris', int(m.group(1)), SE, set={'held': False, '_why_en': wk.plain(m.group(2))[:200]})
        continue
    m = re.match(r'^\*\s*(?:\{\{anchor\|\d+\}\}\s*)?(\d{4})\s+(.*)$', line)
    if m:
        cur = int(m.group(1))
        n2 = re.match(r'(\d+)(?:st|nd|rd|th)', m.group(2))
        if cur <= 1999:
            P.add('paris', cur, SE, set={'held': True, **({'number_en': int(n2.group(1))} if n2 else {})})
        continue
    if line.startswith('::') and cur and cur <= 1999:
        L, t = lib.links(line.lstrip(':'))
        t = t.strip()
        if L and (line.startswith(':::') or 'premiere' in t or t.startswith('Introduction of')) and 'first year' not in t:
            car = re.sub(r'^Introduction of the ', '', t)
            d = {'car': re.sub(r'\s*world premiere$', '', car), 'article': L[0][0]}
            if 'world premiere' in t:
                d['note'] = 'мировая премьера'
            P.add('paris', cur, SE, add={'debuts': [d]})
            continue
        st = {}
        d = re.match(r'^(\d+)(?:\s*[–-]\s*(\d+))? (\w+) (\d{4})', t)
        if d and d.group(3).lower() in lib.MON:
            st['date'] = {'from': lib.iso(d.group(4), lib.MON[d.group(3).lower()], d.group(1)), 'to': lib.iso(d.group(4), lib.MON[d.group(3).lower()], d.group(2)) if d.group(2) else None}
        e = re.search(r'(\d+) exhibitors in total', t)
        if e:
            st['exhibitors'] = int(e.group(1))
        f = re.search(r'(\d+) French automobile makers', t)
        if f:
            st['french_car_makers'] = int(f.group(1))
        if not st:
            st['_note_en'] = t[:400]
        P.add('paris', cur, SE, set=st)
P.save()
