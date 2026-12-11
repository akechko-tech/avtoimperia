#!/usr/bin/env python3
"""Очередь загрузок R4 через общий wk (по одной, без параллели). Строки файла: вид<TAB>язык<TAB>название/запрос.
Виды: raw, langlinks, search, files, fileinfo. Итог каждой — в fetch-log.tsv (в кэше wk страница остаётся)."""
import sys, time, json, os
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk
HERE = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(HERE, '..', 'fetch-log.tsv')
OUT = os.path.join(HERE, '..', 'fetched')
os.makedirs(OUT, exist_ok=True)
qf = sys.argv[1]
budget = float(sys.argv[2]) if len(sys.argv) > 2 else 450
t0 = time.time()
done = set()
if os.path.exists(LOG):
    for l in open(LOG, encoding='utf-8'):
        p = l.rstrip('\n').split('\t')
        if len(p) >= 3:
            done.add(tuple(p[:3]))
for l in open(qf, encoding='utf-8'):
    p = l.rstrip('\n').split('\t')
    if len(p) < 3 or tuple(p[:3]) in done:
        continue
    if time.time() - t0 > budget:
        print('budget out'); break
    kind, lang, q = p[:3]
    if kind == 'raw':
        r = wk.raw(lang, q); res = str(len(r))
    elif kind == 'langlinks':
        r = wk.langlinks(lang, q); res = json.dumps(r, ensure_ascii=False)
    elif kind == 'search':
        r = wk.search(lang, q, 10); res = json.dumps(r, ensure_ascii=False)
    elif kind == 'files':
        r = wk.files(q, 12); res = json.dumps(r, ensure_ascii=False)
    elif kind == 'fileinfo':
        r = wk.file_info(q); res = str(len(r.get('desc') or ''))
    with open(LOG, 'a', encoding='utf-8') as f:
        f.write('\t'.join([kind, lang, q, res, time.strftime('%Y-%m-%dT%H:%M:%S')]) + '\n')
    print(kind, lang, q, res[:80], round(time.time() - t0), flush=True)
