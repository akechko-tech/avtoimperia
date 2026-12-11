#!/usr/bin/env python3
"""v3.py <sel-файл> [ширина]: печать для шведских и прочих файлов: имя|сек|лиц|дата|исполнитель/автор|композитор|описание."""
import sys, json, os, re
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
have = {}
for l in open(D + '/fileinfo.jsonl', encoding='utf-8'):
    j = json.loads(l); have[j['file']] = j
w = int(sys.argv[2]) if len(sys.argv) > 2 else 70
c = lambda s, k: re.sub(r'\s+', ' ', re.sub(r"\{\{(?:en|ru|ja|ko|zh|de|fr|it|sv|cs)\|(?:1=)?|'''|\}\}|Medverkande:|\[\[|\]\]", '', re.sub(r'\[https?://\S+\s*([^\]]*)\]', r'\1', s or ''))).strip()[:k]
for n in open(sys.argv[1], encoding='utf-8').read().split('\n'):
    n = n.strip()
    if not n: continue
    if not n.startswith('File:'): n = 'File:' + n
    r = have.get(n)
    if not r or not r.get('raw_len'): print('??', n[:70]); continue
    print('%s|%s|%s|%s|A:%s|C:%s|%s' % (re.sub(r' - SMV - ', ' §', n[5:])[:50], r.get('dur'), ','.join(r['lic'])[:22], c(r['date'], 10), c(r.get('performer') or r['author'], 34), c(r.get('composer'), 22), c(r['desc'], w)))
