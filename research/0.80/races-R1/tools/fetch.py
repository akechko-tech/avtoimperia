#!/usr/bin/env python3
"""Загрузка статей R1 через общий wk (очередь 1 запрос/с на всех). Запуск порциями: fetch.py <этап> [секунд].
Этапы: races (en-статьи заездов), seasons (en-статьи сезонов и регламент), ru (ru-статьи заездов), extra (файл со списком)."""
import sys, time, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pages, titles

stage = sys.argv[1]
budget = float(sys.argv[2]) if len(sys.argv) > 2 else 420
t0 = time.time()
rs = titles.rows()
if stage == 'races':
    q = [('en', titles.title(r)) for r in sorted(rs, key=lambda r: (int(r['year']), r['id']))]
elif stage == 'seasons':
    q = [('en', t) for t in sorted({titles.season_title(r['year']) for r in rs})]
    q += [('en', t) for t in ['List of Formula One World Championship points scoring systems', 'History of Formula One regulations']]
elif stage == 'ru':
    q = [('ru', titles.title_ru(r)) for r in sorted(rs, key=lambda r: (int(r['year']), r['id']))]
elif stage == 'extra':
    q = [tuple(l.rstrip('\n').split('\t')[:2]) for l in open(sys.argv[3], encoding='utf-8') if l.strip()]
done = got = 0
for lang, t in q:
    if pages.cached(lang, t):
        done += 1
        continue
    if time.time() - t0 > budget:
        break
    x, s = pages.get(lang, t)
    done += 1
    got += 1
    if not x:
        print('НЕТ:', lang, t, flush=True)
print('этап %s: на диске %d из %d, скачано сейчас %d, %.0f с' % (stage, done, len(q), got, time.time() - t0))
