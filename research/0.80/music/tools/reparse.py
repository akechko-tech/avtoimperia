#!/usr/bin/env python3
"""reparse.py: заново разобрать все страницы файлов из fileinfo.jsonl (страницы уже в кэше)."""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mu
D = mu.D; rows = [json.loads(l) for l in open(D + '/fileinfo.jsonl', encoding='utf-8')]
out, seen = [], set()
for r in rows:
    if r['file'] in seen: continue
    seen.add(r['file'])
    if mu.page_cached('commons', r['file']) is None and not r.get('raw_len'): out.append(r); continue
    n = mu.info(r['file']); n['country'] = r.get('country'); n['dur'] = r.get('dur'); out.append(n)
open(D + '/fileinfo.jsonl', 'w', encoding='utf-8').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in out))
print(len(out), 'файлов; без лицензии:', sum(1 for x in out if not x['lic']))
