#!/usr/bin/env python3
# 0.81 (81.10): карточка соперника в вызове — две строки по истории марки. Из research/0.81/scen/brands/bios1.json и bios2.json
# (помощники на Sonnet, 14 декабря 2026 года; у каждой строки — источник) собирает game/src/js/60t6-bio81-data.js.
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(R, 'research', '0.81', 'scen', 'brands')
d = {}
for f in ('bios1.json', 'bios2.json'):
    d.update(json.load(open(os.path.join(B, f), encoding='utf-8')))
out = {k: [v['t'], v.get('src', '')] for k, v in d.items() if v.get('t') and v['t'] not in ('не найдено', 'не марка') and v.get('src')}
js = ('/* 0.81 (81.10): две строки по истории марки-соперника — для карточки соперника в вызове. Собрано tools/gen_bio81.py из\n'
      '   research/0.81/scen/brands/bios*.json (у каждой строки — источник); руками не править. Чего нет — research/0.81/scen/not-found.tsv. */\n'
      'const BIO81=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(os.path.join(R, 'game', 'src', 'js', '60t6-bio81-data.js'), 'w', encoding='utf-8').write(js)
nf = [k for k, v in d.items() if k not in out and v.get('t') != 'не марка']
with open(os.path.join(R, 'research', '0.81', 'scen', 'not-found.tsv'), 'a', encoding='utf-8') as f:
    for k in nf:
        f.write(f'марка {k}\tдве строки по истории марки для карточки соперника (81.10)\tпомощник Sonnet, 14.12.2026\n')
print('марок с историей:', len(out), 'не найдено:', len(nf))
