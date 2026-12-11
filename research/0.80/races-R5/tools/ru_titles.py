#!/usr/bin/env python3
"""Русские названия статей о сериях (межъязыковые ссылки через wk.langlinks) → ru_titles.json. Тяжёлые запросы: по одному на серию."""
import json, os, time, sys
import r5
MAIN = {'mcrally': ('en', 'Monte Carlo Rally'), 'x51007': ('en', 'Monte Carlo Rally'), 'dakar': ('en', 'Dakar Rally'), 'safari': ('en', 'Safari Rally'), 'pbp': ('en', 'Paris–Bordeaux–Paris'),
        'pm1903': ('en', 'Paris–Madrid race'), 'peking': ('en', 'Peking to Paris'), 'nyparis': ('en', '1908 New York to Paris Race'), 'brooklands': ('en', 'Brooklands'),
        'shelsley': ('en', 'Shelsley Walsh Speed Hill Climb'), 'avus1926': ('en', '1926 German Grand Prix'), 'bgp1926': ('en', '1926 British Grand Prix'), 'gb1900': ('en', '1900 Gordon Bennett Cup'),
        'brighton': ('en', 'London to Brighton Veteran Car Run'), 'henry': ('de', 'Prinz-Heinrich-Fahrt'), 'klausen': ('de', 'Klausenrennen'), 'ventoux': ('en', 'Mont Ventoux Hill Climb'),
        'pmp': ('en', 'Paris–Marseille–Paris'), 'tdf': ('en', 'Tour de France Automobile'), 'herkomer': ('de', 'Herkomer-Konkurrenz'), 'pv1902': ('fr', 'Course automobile Paris-Vienne'),
        'pb1901': ('fr', 'Paris-Berlin'), 'semmering': ('fr', 'Course de côte du Semmering'), 'turbie': ('fr', 'Course de côte Nice - La Turbie'), 'alpen': ('de', 'Alpenfahrt'), 'jcc200': ('en', 'Junior Car Club 200'),
        'pap': ('en', '1898 Paris–Amsterdam–Paris'), 'tamagawa': ('ja', '多摩川スピードウェイ')}
fp = os.path.join(r5.HERE, 'ru_titles.json')
out = json.load(open(fp, encoding='utf-8')) if os.path.exists(fp) else {}
t0 = time.time(); lim = int(sys.argv[1]) if len(sys.argv) > 1 else 240
for sid, (lang, title) in MAIN.items():
    k = '%s:%s' % (lang, title)
    if k in out: continue
    if time.time() - t0 > lim: print('time limit'); break
    ll = r5.wk.langlinks(lang, title)
    out[k] = {'ru': ll.get('ru'), 'n_langs': len(ll), 'fetched': time.strftime('%Y-%m-%d')}
    json.dump(out, open(fp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(k, '->', ll.get('ru'), flush=True)
json.dump({'main': {k: list(v) for k, v in MAIN.items()}, 'titles': out} if False else out, open(fp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
