#!/usr/bin/env python3
"""runq.py [секунд]: выполняет очередные запросы из tools/queries.tsv (страна, метка, запрос) -> candidates.jsonl; сделанное — в state.json (queries_done)."""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mu
D = mu.D
budget = int(sys.argv[1]) if len(sys.argv) > 1 else 420
t0 = time.time()
sp = D + '/state.json'
st = json.load(open(sp)) if os.path.exists(sp) else {}
done = st.setdefault('queries_done', {})
for l in open(D + '/tools/queries.tsv', encoding='utf-8'):
    l = l.rstrip('\n')
    if not l or l.startswith('#'): continue
    c, tag, q = l.split('\t')
    key = c + '|' + tag
    if key in done: continue
    if time.time() - t0 > budget: break
    res, new = mu.cand(c, q, 500, tag)
    done[key] = {'q': q, 'found': len(res), 'new': new, 'at': time.strftime('%Y-%m-%d %H:%M')}
    json.dump(st, open(sp, 'w'), ensure_ascii=False, indent=1)
    print(key, len(res), new, round(time.time() - t0), flush=True)
print('END', flush=True)
