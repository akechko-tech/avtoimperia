#!/usr/bin/env python3
"""Русские названия выставок — из названий русских статей (межъязыковые ссылки; только из кэша)."""
import os, sys, hashlib, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk
M = {'paris': 'Paris Motor Show', 'london': 'British International Motor Show', 'berlin': 'International Motor Show Germany', 'frankfurt': 'International Motor Show Germany',
     'ny': 'New York International Auto Show', 'chicago': 'Chicago Auto Show', 'turin': 'Turin Auto Show', 'tokyo': 'Tokyo Motor Show',
     'air-paris': 'Paris Air Show', 'air-farnborough': 'Farnborough Airshow', 'air-ila': 'ILA Berlin Air Show'}
P = lib.Parts('18-names')
ru = {}
for h, t in M.items():
    u = 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(t.replace(' ', '_'))
    if not os.path.exists(os.path.join(wk.CACHE, hashlib.sha1(u.encode()).hexdigest()) + '.txt'):
        continue
    r = wk.langlinks('en', t).get('ru')
    if r:
        ru[h] = r
import json
air = {json.loads(l)['key'] for l in open(os.path.join(lib.ROOT, 'airshows.jsonl'), encoding='utf-8')} if os.path.exists(os.path.join(lib.ROOT, 'airshows.jsonl')) else set()
for g in lib.game_rows():
    if g['h'] in ru:
        P.sources['ru:' + ru[g['h']]] = {'url': 'https://ru.wikipedia.org/wiki/' + urllib.parse.quote(ru[g['h']].replace(' ', '_')), 'lang': 'ru', 'title': ru[g['h']], 'fetched': __import__('time').strftime('%Y-%m-%d'), 'via': 'межъязыковая ссылка со страницы en:' + M[g['h']]}
        clean = '(' not in ru[g['h']] and g['h'] not in ('berlin', 'frankfurt')      # «Международный автомобильный салон» без города — не имя выставки года
        P.add(g['h'], int(g['y']), 'ru:' + ru[g['h']], set={'ru_article': ru[g['h']], **({'name': {'orig': None, 'ru': '%s %s года' % (ru[g['h']], g['y'])}} if clean else {})})
for k in sorted(air):
    h, y = k.rsplit('-', 1)
    if h in ru:
        P.sources['ru:' + ru[h]] = {'url': 'https://ru.wikipedia.org/wiki/' + urllib.parse.quote(ru[h].replace(' ', '_')), 'lang': 'ru', 'title': ru[h], 'fetched': __import__('time').strftime('%Y-%m-%d'), 'via': 'межъязыковая ссылка со страницы en:' + M[h]}
        P.add(h, int(y), 'ru:' + ru[h], set={'ru_article': ru[h]}, kind='air-extra')
P.save()
print(ru)
