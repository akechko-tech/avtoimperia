#!/usr/bin/env python3
"""Общие функции помощника R5 (ралли, подъёмы, «город — город»).
Сеть — только через общий wk.py. Тексты, которые первый запуск 10 декабря успел положить
в /home/claude/work/cache-0.80/races-R5/ (с номером версии revid), читаются с диска без сети.
"""
import sys, os, json, glob, re, hashlib, urllib.parse
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
OLD = '/home/claude/work/cache-0.80/races-R5'
LIST = '/home/claude/avtoimperia/research/0.80/lists/races-R5.tsv'

_old = None
def _oldidx():
    global _old
    if _old is None:
        _old = {}
        for f in glob.glob(OLD + '/*/*.json'):
            try:
                d = json.load(open(f, encoding='utf-8'))
            except Exception:
                continue
            lang = os.path.basename(os.path.dirname(f))
            if d.get('text') and d.get('asked') == d.get('title'):
                _old[(lang, d['title'])] = d
    return _old

def get(lang, title):
    """Вики-текст: сперва диск первого запуска, потом wk.raw."""
    d = _oldidx().get((lang, title))
    if d:
        return d['text']
    return wk.raw(lang, title)

def src(lang, title):
    d = _oldidx().get((lang, title))
    if d:
        return {'url': 'https://%s.wikipedia.org/wiki/%s' % (lang, urllib.parse.quote(title.replace(' ', '_'))),
                'lang': lang, 'title': title, 'revid': d.get('revid'), 'fetched': '2026-12-10'}
    s = wk.source(lang, title)
    s['revid'] = 0
    return s

def games():
    rows = []
    with open(LIST, encoding='utf-8') as f:
        hdr = f.readline().rstrip('\n').split('\t')
        for line in f:
            v = line.rstrip('\n').split('\t')
            v += [''] * (len(hdr) - len(v))
            rows.append(dict(zip(hdr, v)))
    return rows

def section(text, name_re):
    """Текст раздела по заголовку (любой уровень) до следующего заголовка того же или старшего уровня."""
    m = re.search(r'^(=+)\s*(?:' + name_re + r')\s*=+\s*$', text, re.M | re.I)
    if not m:
        return ''
    lvl = len(m.group(1))
    n = re.search(r'^={1,%d}[^=].*=+\s*$' % lvl, text[m.end():], re.M)
    return text[m.end(): m.end() + n.start()] if n else text[m.end():]

def heads(text):
    return re.findall(r'^(=+\s*.*?\s*=+)\s*$', text, re.M)

def have(lang, title):
    """Статья уже скачана (первым запуском или очередью fetchq) — чтобы сборка не ходила в сеть."""
    if (lang, title) in _oldidx():
        return True
    fp = os.path.join(HERE, 'fetched.tsv')
    if os.path.exists(fp):
        for l in open(fp, encoding='utf-8'):
            a = l.rstrip('\n').split('\t')
            if a[0] == '%s:%s' % (lang, title) and a[1].isdigit() and int(a[1]) > 0:
                return True
    return False
