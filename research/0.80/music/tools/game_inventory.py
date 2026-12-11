#!/usr/bin/env python3
"""Что уже есть в игре: docs/music/index.js + MUS_C + OWN_MUSIC -> страна x десятилетие. Пишет game-inventory.json."""
import json, re, collections, os
R = '/home/claude/avtoimperia'
s = open(R + '/docs/music/index.js', encoding='utf-8').read()
idx = json.loads(s[s.index('{'):s.rindex('}') + 1])
a = open(R + '/game/src/js/50-audio.js', encoding='utf-8').read()
musc = {}
m = re.search(r'const MUS_C=\(\(\)=>\{.*?\}\)\(\);', a, re.S)
if m:
    for c, ids in re.findall(r"put\('(\w+)','([^']*)'\)", m.group(0)):
        for k in ids.split():
            musc[k] = c
own = {}
for fn in ('50-audio.js', '50a-music2000.js'):
    t = open(R + '/game/src/js/' + fn, encoding='utf-8').read()
    for k, body in re.findall(r"(own_\w+)\s*:\s*\{([^}]*)\}", t):
        y = re.search(r"\by:(\d{4})", body); c = re.search(r"\bc:'(\w+)'", body); cap = re.search(r"cap:'([^']*)'", body)
        own[k] = {'y': int(y.group(1)) if y else None, 'c': c.group(1) if c else musc.get(k, ''), 'cap': cap.group(1) if cap else ''}
tab = collections.Counter(); files = []
for k, v in idx.items():
    c = v.get('c') or musc.get(k, '')
    y = v.get('y')
    d = (y // 10 * 10) if y else None
    tab[(c or '-', d)] += 1
    pg = v.get('page', '')
    files.append({'id': k, 'c': c, 'y': y, 'page': pg, 'cap': v.get('cap', '')})
for k, v in own.items():
    if k in idx: continue
    tab[(v['c'] or '-', (v['y'] // 10 * 10) if v['y'] else None)] += 1
out = {'n_index': len(idx), 'n_own': len(own), 'table': {('%s|%s' % k): n for k, n in sorted(tab.items(), key=lambda x: (x[0][0], x[0][1] or 0))}, 'files': files, 'own': own}
json.dump(out, open(R + '/research/0.80/music/game-inventory.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
cs = sorted({k[0] for k in tab}); ds = sorted({k[1] for k in tab if k[1]})
print('     ' + ' '.join('%5d' % d for d in ds))
for c in cs:
    print('%-4s ' % c + ' '.join('%5d' % tab.get((c, d), 0) for d in ds))
print(len(idx), len(own))
