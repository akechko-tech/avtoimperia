#!/usr/bin/env python3
"""view.py <sel-файл> [ширина]: краткая печать разобранных страниц файлов из fileinfo.jsonl."""
import sys, json, os, re
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
have = {}
for l in open(D + '/fileinfo.jsonl', encoding='utf-8'):
    j = json.loads(l); have[j['file']] = j
w = int(sys.argv[2]) if len(sys.argv) > 2 else 150
for n in open(sys.argv[1], encoding='utf-8').read().split('\n'):
    n = n.strip()
    if not n: continue
    if not n.startswith('File:'): n = 'File:' + n
    r = have.get(n)
    if not r: print('?? ', n); continue
    c = lambda s, k: re.sub(r'\s+', ' ', re.sub(r'\[https?://\S+\s*([^\]]*)\]', r'\1', s or ''))[:k]
    print('%s [%s] %s%s | A:%s | D:%s | %s | S:%s | C:%s' % (n[5:70], r.get('dur'), ','.join(r['lic'])[:60], ' FLAG:' + r['flag'] if r.get('flag') else '', c(r["author"], 60), c(r["date"], 16), c(r["desc"], w), c(r["source"], 30), c("; ".join(r["cats"]), 60)))
