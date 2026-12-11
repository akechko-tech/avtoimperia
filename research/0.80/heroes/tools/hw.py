#!/usr/bin/env python3
"""Обёртка над общим wk: сначала — страницы, скачанные первым запуском 10 декабря (кэш /home/claude/work/cache-0.80/heroes/, с revid),
иначе — wk.raw (общий кэш и очередь). В сеть сама не ходит."""
import sys, os, json, glob
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools'); import wk
OLD = '/home/claude/work/cache-0.80/heroes'
_old = {}
for f in glob.glob(OLD + '/*/*.json'):
    try:
        d = json.load(open(f, encoding='utf-8'))
    except Exception:
        continue
    if d.get('text'):
        for k in (d.get('asked'), d.get('title')):
            if k: _old[(d['lang'], k)] = d

def raw(lang, title):
    d = _old.get((lang, title))
    if d: return d['text']
    return wk.raw(lang, title)

def source(lang, title):
    d = _old.get((lang, title))
    if d:
        return {'url': d['url'], 'lang': lang, 'title': d['title'], 'revid': d.get('revid'), 'fetched': (d.get('ts') or '2026-12-10')[:10] if False else '2026-12-10'}
    return wk.source(lang, title)
