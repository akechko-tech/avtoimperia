#!/usr/bin/env python3
"""Доступ к вики-тексту для R4: сначала кэш первого запуска (Special:Export 10.12.2026, с revid),
потом общий инструмент wk (index.php?action=raw). В сеть ходит только wk."""
import json, os, sys, hashlib, time, urllib.parse
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk
OLD = '/home/claude/work/cache-0.80/races-R4/wiki'

_IDX = {}

def _index(lang):
    """Указатель кэша первого запуска: и запрошенное название, и название после перенаправления."""
    if lang in _IDX:
        return _IDX[lang]
    ix = {}
    d0 = os.path.join(OLD, lang)
    if os.path.isdir(d0):
        for f in os.listdir(d0):
            try:
                d = json.load(open(os.path.join(d0, f), encoding='utf-8'))
            except Exception:
                continue
            if d.get('text') and not d.get('missing'):
                ix[d['title']] = d
                ix.setdefault(d.get('requested') or d['title'], d)
    _IDX[lang] = ix
    return ix

def _old(lang, title):
    return _index(lang).get(title)

def get(lang, title, net=True):
    """(text, source) — source: {'url','lang','title','revid'|None,'fetched'}; нет статьи — ('', None)."""
    d = _old(lang, title)
    if d:
        return d['text'], {'url': 'https://%s.wikipedia.org/wiki/%s' % (lang, urllib.parse.quote(d['title'].replace(' ', '_'))),
                           'lang': lang, 'title': d['title'], 'revid': d.get('revid'), 'fetched': '2026-12-10'}
    if not net:
        return '', None
    t = wk.raw(lang, title)
    if not t:
        return '', None
    s = wk.source(lang, title)
    s['revid'] = None
    return t, s


def cached(lang, title):
    """Есть ли страница в кэше (первого запуска или общего wk) — чтобы сборка не ходила в сеть."""
    if _old(lang, title):
        return True
    u = wk._url(lang, title, action='raw')
    return os.path.exists(os.path.join(wk.CACHE, hashlib.sha1(u.encode()).hexdigest() + '.txt'))
