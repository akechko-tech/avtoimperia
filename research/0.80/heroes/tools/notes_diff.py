#!/usr/bin/env python3
"""Дописывает в notes.md полный список расхождений (поле diff) и сводку пустых полей из heroes.jsonl."""
import json, collections
H = '/home/claude/avtoimperia/research/0.80/heroes'
rows = [json.loads(l) for l in open(H + '/heroes.jsonl', encoding='utf-8')]
out = ['', '## Все расхождения по героям (поле `diff`, собрано скриптом `tools/notes_diff.py`)', '']
for r in rows:
    if r.get('diff'):
        out.append('**%s**' % r['id'])
        out += ['- ' + x for x in r['diff']]
        out.append('')
c = collections.Counter()
for r in rows:
    if r.get('not_historical'): continue
    for m in r['missing']:
        c['successors[].portrait' if m.startswith('successors[') else m] += 1
out += ['## Пустые поля по видам (все записи, кроме двух неисторических)', '']
out += ['- `%s` — %d' % (k, v) for k, v in c.most_common()]
s = open(H + '/notes.md', encoding='utf-8').read()
i = s.find('\n## Все расхождения по героям')
if i >= 0: s = s[:i]
open(H + '/notes.md', 'w', encoding='utf-8').write(s.rstrip('\n') + '\n' + '\n'.join(out) + '\n')
print('notes updated')
