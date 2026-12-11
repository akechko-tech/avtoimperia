#!/usr/bin/env python3
"""Поиск схем трасс на Wikimedia Commons через общий wk (по одному запросу). Пишет tools/maps_raw.json: запрос -> [файлы].
python3 maps_search.py [секунд]"""
import json, os, sys, time
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools'); import wk
HERE = os.path.dirname(os.path.abspath(__file__))
Q = {'ims': ['Indianapolis Motor Speedway oval map', 'Indianapolis Motor Speedway 1909 map'],
     'vanderbilt': ['Vanderbilt Cup course map', 'Vanderbilt Cup 1904 course', 'Long Island Motor Parkway map'],
     'savannah': ['Savannah Grand Prize course map', 'Savannah 1908 Grand Prize race course'],
     'santamonica': ['Santa Monica road race course map'],
     'elgin': ['Elgin road race course map'],
     'milwaukee': ['Wauwatosa road race course 1912'],
     'sanfrancisco': ['Panama-Pacific Exposition race course 1915 Vanderbilt'],
     'pikes': ['Pikes Peak Hill Climb course map'],
     'chicago': ['Chicago Times-Herald race 1895 map'],
     'sheepshead': ['Sheepshead Bay Speedway'], 'beverly': ['Beverly Hills Speedway board track'], 'altoona': ['Altoona Speedway board track'],
     'uniontown': ['Uniontown Speedway board track'], 'atlantic': ['Atlantic City Speedway Amatol'], 'maywood': ['Speedway Park Maywood board track'],
     'culver': ['Culver City Speedway board track'], 'ormond': ['Ormond Daytona beach race 1905']}
out_f = os.path.join(HERE, 'maps_raw.json')
out = json.load(open(out_f, encoding='utf-8')) if os.path.exists(out_f) else {}
t0 = time.time(); lim = float(sys.argv[1]) if len(sys.argv) > 1 else 400
for k, qs in Q.items():
    for q in qs:
        if q in out.get(k, {}): continue
        if time.time() - t0 > lim: break
        out.setdefault(k, {})[q] = wk.files(q, 12)
        json.dump(out, open(out_f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print({k: sum(len(v) for v in d.values()) for k, d in out.items()})
