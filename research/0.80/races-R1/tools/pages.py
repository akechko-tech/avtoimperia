#!/usr/bin/env python3
"""Доступ к статьям для R1: сначала кэш первого запуска (cache-0.80/races-R1, с revid), затем общий wk (index.php).
Сеть — только через wk. api.php не используется."""
import hashlib, json, os, re, sys, time, urllib.parse
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk

OLD = '/home/claude/work/cache-0.80/races-R1'
ROOT = '/home/claude/avtoimperia/research/0.80/races-R1'
LIST = '/home/claude/avtoimperia/research/0.80/lists/races-R1.tsv'


def _old(lang, title):
    p = os.path.join(OLD, lang, hashlib.sha1(title.encode('utf-8')).hexdigest()[:20] + '.json')
    if os.path.exists(p):
        d = json.load(open(p, encoding='utf-8'))
        if not d.get('missing') and d.get('content'):
            return d
    return None


def cached(lang, title):
    """Есть ли страница на диске (без сети)."""
    if _old(lang, title):
        return True
    u = wk._url(lang, title, action='raw')
    k = os.path.join(wk.CACHE, hashlib.sha1(u.encode()).hexdigest())
    return os.path.exists(k + '.txt') or os.path.exists(k + '.404')


def get(lang, title):
    """(вики-текст, запись источника). Нет статьи — ('', None)."""
    d = _old(lang, title)
    if d:
        return d['content'], {'url': 'https://%s.wikipedia.org/wiki/%s' % (lang, urllib.parse.quote(d['title'].replace(' ', '_'))),
                              'lang': lang, 'title': d['title'], 'revid': d.get('revid') or 0, 'fetched': '2026-12-10'}
    t = wk.raw(lang, title)
    if not t:
        return '', None
    s = wk.source(lang, title)
    s['revid'] = 0
    # дата загрузки — по файлу кэша
    try:
        u = wk._url(lang, s['title'], action='raw')
        k = os.path.join(wk.CACHE, hashlib.sha1(u.encode()).hexdigest()) + '.txt'
        s['fetched'] = time.strftime('%Y-%m-%d', time.gmtime(os.path.getmtime(k)))
    except OSError:
        pass
    return t, s
