#!/usr/bin/env python3
"""notes.md = tools/notes_head.md (пишется руками) + списки из passports.jsonl (расхождения с игрой, conflict, чего нет)."""
import json, collections
BASE = '/home/claude/avtoimperia/research/0.80/races-R2'
P = [json.loads(l) for l in open(BASE + '/passports.jsonl', encoding='utf-8')]
out = [open(BASE + '/tools/notes_head.md', encoding='utf-8').read().rstrip(), '', '---', '', '# Списки из паспортов (собираются скриптом tools/mknotes.py)', '']
out += ['## Гонки, которых в этом году не было (held=false)', '']
for p in P:
    if p['held'] is False: out.append('- `%s` — %s' % (p['key'], '; '.join(p['diff'])))
out += ['', '## Расхождения источников (conflict)', '']
for p in P:
    for d in p['diff']:
        if d.startswith('conflict'): out.append('- `%s` — %s' % (p['key'], d[len('conflict: '):]))
out += ['', '## Расхождения с данными игры', '', '### Победитель или машина', '']
for p in P:
    for d in p['diff']:
        if not d.startswith('conflict') and ('победител' in d or 'машина победителя' in d or d.startswith('в игре «')): out.append('- `%s` — %s' % (p['key'], d))
out += ['', '### Месяц (в игре гонка стоит не в своём месяце)', '']
for p in P:
    for d in p['diff']:
        if d.startswith('в игре месяц'): out.append('- `%s` — %s' % (p['key'], d))
out += ['', '### Дистанция', '']
for p in P:
    for d in p['diff']:
        if d.startswith('в игре') and ' км' in d and 'месяц' not in d and 'победител' not in d: out.append('- `%s` — %s' % (p['key'], d))
out += ['', '### Прочее', '']
for p in P:
    for d in p['diff']:
        if not (d.startswith('conflict') or 'победител' in d or 'машина победителя' in d or d.startswith('в игре месяц') or (d.startswith('в игре') and ' км' in d) or d.startswith('в игре «') or 'не проводилась' in d): out.append('- `%s` — %s' % (p['key'], d))
c = collections.Counter(f for p in P for f in p['missing'])
out += ['', '## Чего нет (число заездов из %d)' % len(P), '']
for k, v in c.most_common(): out.append('- `%s` — %d' % (k, v))
open(BASE + '/notes.md', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('notes.md:', len(out), 'строк')
