#!/usr/bin/env python3
# Пересобирает game/src/js/97-guard80.js: список всех функций-карточек (имя кончается на HTML или Card) для обёртки errGuard.
# Запускать после добавления новой карточки: python3 tools/gen_guard80.py (проверка v80.js сверяет список с кодом).
import glob, os, re
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'game', 'src', 'js')
names = []
for f in sorted(glob.glob(os.path.join(D, '*.js'))):
    if os.path.basename(f) in ('00-errlog80.js', '97-guard80.js'):
        continue
    names += re.findall(r'^function ([A-Za-z0-9_]*(?:HTML|Card))\(', open(f, encoding='utf-8').read(), flags=re.M)
names = sorted(set(names))
p = os.path.join(D, '97-guard80.js')
s = open(p, encoding='utf-8').read()
s = re.sub(r'const GUARD80=\[[^\]]*\];', 'const GUARD80=[' + ','.join("'%s'" % n for n in names) + '];', s)
open(p, 'w', encoding='utf-8').write(s)
print('карточек под защитой:', len(names))
