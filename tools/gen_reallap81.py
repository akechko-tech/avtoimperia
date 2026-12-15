#!/usr/bin/env python3
"""0.81 · трассы, 81.Т21: длина круга каждой замкнутой настоящей карты (docs/terrain/*.js) → game/src/js/02j2-reallap81-data.js.
Нужна этапам серий, у которых в источнике есть число кругов, но нет дистанции: км = круги × круг карты."""
import json, glob, os
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..')
L = {}
for f in sorted(glob.glob(os.path.join(R, 'docs/terrain/*.js'))):
    s = open(f, encoding='utf-8').read()
    try:
        i = s.index('REAL_TRACKS['); d = json.loads(s[s.index('=', i) + 1:].rstrip().rstrip(';'))
    except Exception: continue
    if d.get('closed'): L[d['id']] = round(len(d['pts']) * float(d.get('step') or 8))
open(os.path.join(R, 'game/src/js/02j2-reallap81-data.js'), 'w', encoding='utf-8').write(
    '/* 0.81 · трассы, 81.Т21: круг замкнутых настоящих карт, м (tools/gen_reallap81.py из docs/terrain). Не править руками. */\nconst REAL_LAP81=' + json.dumps(L, separators=(',', ':')) + ';\n')
print(len(L), 'замкнутых карт')
