#!/usr/bin/env python3
"""Парижский авиасалон: таблицы «Liste des salons» статьи fr (даты, название, номер); место — по тексту статьи."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk
P = lib.Parts('17-air-paris')
title = "Salon international de l'aéronautique et de l'espace de Paris-Le Bourget"
S = P.src('fr', title)
x = lib.strip_refs(wk.raw('fr', title))
tab = x[x.find('== Liste des salons'):x.find('== Salons depuis 2001')]
FM = {'janvier': 1, 'février': 2, 'mars': 3, 'avril': 4, 'mai': 5, 'juin': 6, 'juillet': 7, 'août': 8, 'septembre': 9, 'octobre': 10, 'novembre': 11, 'décembre': 12}
for row in re.split(r'\n\|-+[^\n]*', tab):
    row = row.strip()
    if not row.startswith('| du'):
        continue
    cells = re.split(r'\|\|', row[1:].replace('\n|', '||'))
    d = re.sub(r'\{\{date\|([^}]*)\}\}', lambda m: m.group(1).replace('|', ' '), cells[0])
    d = re.sub(r'\{\{1er\}\}', '1', d)
    d = re.sub(r'<br\s*/?>', ' ', d)
    m = re.search(r'du (\d+)(?: (\w+))?(?: (\d{4}))? au (\d+) (\w+) (\d{4})', d)
    if not m:
        print('?', d); continue
    y2, m2 = int(m.group(6)), FM[m.group(5)]
    m1 = FM.get(m.group(2) or '', m2)
    y1 = int(m.group(3)) if m.group(3) else (y2 - 1 if m1 > m2 else y2)
    name = wk.plain(re.sub(r'\{\{(\d+)(?:e|re|er)\}\}', r'\1e', re.split(r'<br\s*/?>', cells[1])[0])).strip()
    full = wk.plain(re.sub(r'\{\{(\d+)(?:e|re|er)\}\}', r'\1e', re.sub(r'<br\s*/?>', '; ', cells[1]))).strip()
    no = re.search(r'(\d+)e (?:Salon|Exposition)[^;]*(?:Aér|Aviation|Locomotion Aérienne)', full)
    st = {'held': True, 'date': {'from': lib.iso(y1, m1, m.group(1)), 'to': lib.iso(y2, m2, m.group(4))}, 'name': {'orig': full, 'ru': None}}
    if no:
        st['number'] = int(no.group(1))
    if y1 <= 1951:
        st['venue'] = {'name': 'Grand Palais', 'city': 'Paris', 'country': 'FR'}
    else:
        st['venue'] = {'name': 'Aéroport du Bourget', 'city': 'Le Bourget', 'country': 'FR'}
    P.add('air-paris', y1, S, set=st, kind='air')
P.save()
