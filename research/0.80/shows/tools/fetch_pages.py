#!/usr/bin/env python3
"""Загрузка статей-источников в общий кэш (через общий wk). Запуск: python3 fetch_pages.py <секунд> [файл списка]
Список — tools/pages.txt: строки «язык<TAB>название» (или «search<TAB>язык<TAB>запрос», «files<TAB>запрос», «ll<TAB>язык<TAB>название»)."""
import sys, time, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk
limit = float(sys.argv[1]) if len(sys.argv) > 1 else 420
path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(lib.HERE, 'pages.txt')
t0 = time.time()
for line in open(path, encoding='utf-8'):
    a = line.rstrip('\n').split('\t')
    if not a or not a[0] or a[0].startswith('#'):
        continue
    if time.time() - t0 > limit:
        print('время вышло на', a); break
    if a[0] == 'search':
        r = wk.search(a[1], a[2], 20); print('search', a[1], a[2], '→', r[:12], flush=True)
    elif a[0] == 'files':
        r = wk.files(a[1], 20); print('files', a[1], '→', r, flush=True)
    elif a[0] == 'll':
        r = wk.langlinks(a[1], a[2]); print('ll', a[1], a[2], '→', {k: r[k] for k in r if k in ('en', 'fr', 'de', 'it', 'ja', 'ru', 'es')}, flush=True)
    else:
        t = wk.raw(a[0], a[1]); print(a[0], a[1], len(t), flush=True)
