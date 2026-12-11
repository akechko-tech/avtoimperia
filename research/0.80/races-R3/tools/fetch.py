#!/usr/bin/env python3
"""Загрузка статей через общий wk (по одной, без параллели). Список — titles.tsv (lang<TAB>title).
Запуск: python3 fetch.py [секунд, по умолчанию 440]. Уже скачанное берётся из общего кэша.
Журнал: /home/claude/work/cache-0.80/races-R3/fetchlog.tsv (lang, title, длина текста; 0 — статьи нет)."""
import sys, time, os
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools'); import wk
HERE = os.path.dirname(os.path.abspath(__file__))
LOG = '/home/claude/work/cache-0.80/races-R3/fetchlog.tsv'
lim = float(sys.argv[1]) if len(sys.argv) > 1 else 440
done = {}
if os.path.exists(LOG):
    for l in open(LOG, encoding='utf-8'):
        p = l.rstrip('\n').split('\t')
        if len(p) == 3: done[(p[0], p[1])] = int(p[2])
t0 = time.time(); n = 0; left = 0
with open(LOG, 'a', encoding='utf-8') as lg:
    for l in open(os.path.join(HERE, "titles.tsv"), encoding="utf-8").read().split("\n"):
        l = l.rstrip('\n')
        if not l or l.startswith('#'): continue
        lang, title = l.split('\t')[:2]
        if (lang, title) in done: continue
        if time.time() - t0 > lim: left += 1; continue
        t = wk.raw(lang, title)
        lg.write('%s\t%s\t%d\n' % (lang, title, len(t))); lg.flush(); n += 1
print('fetched', n, 'left', left, 'sec', int(time.time() - t0))
