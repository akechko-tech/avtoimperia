#!/usr/bin/env python3
"""Сводка расхождений с игрой и счётчики: diff-report.md (сеть не нужна). Запуск после build.py."""
import json, os, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
R = lib.ROOT
P = [json.loads(l) for l in open(os.path.join(R, 'passports.jsonl'), encoding='utf-8')]
A = [json.loads(l) for l in open(os.path.join(R, 'airshows.jsonl'), encoding='utf-8')]
g = collections.defaultdict(list)
for p in P:
    for d in p['diff']:
        k = 'не проводилась' if d.startswith('в игре выставка есть') else 'месяц' if d.startswith('месяц') else 'место' if d.startswith(('место', 'город')) else 'факты и прочее'
        g[k].append((p['key'], d))
out = ['# Расхождения паспортов с данными игры', '', 'Собрано `tools/report.py` из `passports.jsonl` (поле `diff`). Месяц игры — календарный.', '']
for k in ('не проводилась', 'месяц', 'место', 'факты и прочее'):
    out += ['## ' + k.capitalize() + ' — %d' % len(g[k]), '']
    out += ['- `%s` — %s' % x for x in g[k]] + ['']
out += ['## Расхождения между источниками — %d записей' % sum(1 for p in P if p.get('conflict')), '']
for p in P:
    for c in p.get('conflict', []):
        out.append('- `%s` — %s: %s' % (p['key'], c['field'], '; '.join('%s (%s)' % (v['value'], v['src']) for v in c['values'])))
out += ['', '## В источниках есть, в календаре игры нет', '', 'Полный список — `extra-in-sources.tsv`.', '']
ex = collections.defaultdict(list)
for l in list(open(os.path.join(R, 'extra-in-sources.tsv'), encoding='utf-8'))[1:]:
    a = l.rstrip('\n').split('\t')
    ex[a[0]].append(a[1])
for h, ys in sorted(ex.items()):
    out.append('- %s: %s' % (h, ', '.join(sorted(set(ys)))))
st = collections.Counter()
for p in P:
    for k in p['missing']:
        st[k] += 1
out += ['', '## Пустые поля (из 478)', ''] + ['- %s — %d' % x for x in st.most_common()]
out += ['', '## Авиасалоны — %d записей' % len(A), ''] + ['- %s — %d' % x for x in sorted(collections.Counter(a['h'] for a in A).items())]
open(os.path.join(R, 'diff-report.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('diff-report.md:', {k: len(v) for k, v in g.items()})
