#!/usr/bin/env python3
"""notes.md = tools/notes_head.md (вручную) + списки из passports.jsonl."""
import json, os, collections
HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(HERE, '..')
P = [json.loads(l) for l in open(os.path.join(R, 'passports.jsonl'), encoding='utf-8')]
out = [open(os.path.join(HERE, 'notes_head.md'), encoding='utf-8').read().rstrip(), '']
held = [p for p in P if p['held']]
out.append('## Счётчики (собрано автоматически)\n')
nf = sum(1 for l in open(os.path.join(R, 'fetch-log.tsv'), encoding='utf-8')) if os.path.exists(os.path.join(R, 'fetch-log.tsv')) else 0
out.append('- паспортов: %d, из них гонка проводилась: %d; с расхождением с игрой (`diff`): %d; с расхождением источников (`conflict`): %d; строк в журнале обращений к сети: %d.' % (
    len(P), len(held), sum(1 for p in P if p['diff']), sum(1 for p in P if p.get('conflict')), nf))
c = collections.Counter(f for p in P for f in p['missing'])
out.append('- пустые поля (сколько паспортов из %d): ' % len(held) + ', '.join('`%s` — %d' % kv for kv in c.most_common()) + '.')
out.append('\n## Все расхождения с игрой (`diff`)\n')
for p in P:
    if p['diff']:
        out.append('- `%s`: %s' % (p['key'], '; '.join(p['diff'])))
out.append('\n## Все расхождения между источниками (`conflict`)\n')
for p in P:
    if p.get('conflict'):
        out.append('- `%s`: %s' % (p['key'], '; '.join(p['conflict'])))
out.append('\n## Вид старта по сериям (сколько лет с каким типом)\n')
st = collections.Counter((p['id'], (p.get('start') or {}).get('type') or 'null') for p in held)
by = collections.defaultdict(list)
for (i, t), n in sorted(st.items()):
    by[i].append('%s — %d' % (t, n))
for i, v in by.items():
    out.append('- `%s`: %s' % (i, ', '.join(v)))
open(os.path.join(R, 'notes.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('notes.md', len(out), 'lines')
