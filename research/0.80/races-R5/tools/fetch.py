#!/usr/bin/env python3
"""Загрузка списка статей (lang<TAB>title в аргументах или из файла) через общий wk. Печатает размер."""
import sys, time
import r5
t0 = time.time()
for a in sys.argv[1:]:
    lang, title = a.split(':', 1)
    t = r5.get(lang, title)
    print('%6d  %s:%s  [%.0fs]' % (len(t), lang, title, time.time() - t0), flush=True)
