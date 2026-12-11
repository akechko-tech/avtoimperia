#!/usr/bin/env python3
"""Загрузка по очереди tools/queue.tsv (язык<TAB>название[<TAB>вид]) в общий кэш wk. Запуск порциями: fetchq.py [секунд] [файл очереди].
Вид: raw (по умолчанию), ll (межъязыковые ссылки), search (поиск), files (поиск файлов Commons). Загруженное пропускается (кэш wk)."""
import sys, time, os
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk, cached
BASE = '/home/claude/avtoimperia/research/0.80/races-R2'
T0 = time.time(); LIM = float(sys.argv[1]) if len(sys.argv) > 1 else 420
n = got = 0; rest = 0
QF = sys.argv[2] if len(sys.argv) > 2 else BASE + '/tools/queue.tsv'
for line in open(QF, encoding='utf-8'):
    p = line.rstrip('\n').split('\t')
    if len(p) < 2 or line.startswith('#'): continue
    lang, title, kind = p[0], p[1], (p[2] if len(p) > 2 else 'raw')
    if kind == 'raw' and cached.has(lang, title) is not False and (cached.has(lang, title) is None or cached.raw(lang, title)):
        continue
    if kind == 'll' and cached.ll(lang, title) is not None:
        continue
    if LIM - (time.time() - T0) < 45:
        rest += 1; continue
    if kind == 'raw': x = wk.raw(lang, title)
    elif kind == 'll': x = wk.langlinks(lang, title)
    elif kind == 'search': x = wk.search(lang, title, 10)
    elif kind == 'files': x = wk.files(title, 12)
    n += 1; got += 1 if x else 0
print('fetched', n, 'non-empty', got, 'left', rest)
