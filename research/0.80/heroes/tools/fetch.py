#!/usr/bin/env python3
"""Загрузка статей по списку tools/pages.tsv через общий wk (кэш общий). Запуск: python3 fetch.py [секунд=450] [файл списка].
Пишет fetch-log.tsv: id, lang, title, длина текста (0 — статьи нет; тогда — варианты из поиска)."""
import sys, time, os
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools'); import wk
H = '/home/claude/avtoimperia/research/0.80/heroes'
limit = float(sys.argv[1]) if len(sys.argv) > 1 else 450
lst = sys.argv[2] if len(sys.argv) > 2 else H + '/tools/pages.tsv'
done = {}
lp = H + '/fetch-log.tsv'
if os.path.exists(lp):
    for l in open(lp, encoding='utf-8'):
        a = l.rstrip('\n').split('\t')
        if len(a) >= 4: done[(a[1], a[2])] = a[3]
t0 = time.time(); n = 0
for l in open(lst, encoding='utf-8'):
    a = l.rstrip('\n').split('\t')
    if len(a) < 3 or (a[1], a[2]) in done: continue
    if time.time() - t0 > limit: print('time limit, left some'); break
    t = wk.raw(a[1], a[2])
    alt = ''
    if not t:
        alt = ' ; '.join(wk.search(a[1], a[2], 5))
    open(lp, 'a', encoding='utf-8').write('\t'.join([a[0], a[1], a[2], str(len(t)), alt]) + '\n')
    done[(a[1], a[2])] = str(len(t)); n += 1
print('fetched', n, 'in', round(time.time() - t0), 's')
