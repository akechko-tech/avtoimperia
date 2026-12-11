#!/usr/bin/env python3
"""v2.py <sel-файл> [ширина описания]: совсем краткая печать (имя | сек | лицензии | дата | автор | описание)."""
import sys, json, os, re
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
have = {}
for l in open(D + '/fileinfo.jsonl', encoding='utf-8'):
    j = json.loads(l); have[j['file']] = j
w = int(sys.argv[2]) if len(sys.argv) > 2 else 80
c = lambda s, k: re.sub(r'\s+', ' ', re.sub(r'\{\{(?:en|ru|ja|ko|zh|de|fr|it|sv|cs)\|(?:1=)?', '', re.sub(r'\[https?://\S+\s*([^\]]*)\]', r'\1', s or '')))[:k]
for n in open(sys.argv[1], encoding='utf-8').read().split('\n'):
    n = n.strip()
    if not n: continue
    if not n.startswith('File:'): n = 'File:' + n
    r = have.get(n)
    if not r: print('??', n); continue
    print('%s|%s|%s%s|%s|%s|%s' % (n[5:62], r.get('dur'), ','.join(r['lic'])[:34], '!' + r['flag'] if r.get('flag') else '', c(r['date'], 12), c(r['author'], 36), c(r['desc'], w)))
