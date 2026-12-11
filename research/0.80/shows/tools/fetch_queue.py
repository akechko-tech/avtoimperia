#!/usr/bin/env python3
"""Единая очередь загрузок через общий wk (кэш общий; готовое пропускается без запроса).
Строки tools/queue.txt:  raw<TAB>язык<TAB>статья | file<TAB>File:имя | search<TAB>площадка<TAB>год | q<TAB>язык<TAB>запрос | ll<TAB>язык<TAB>статья (межъязыковые ссылки)
Запуск: timeout 475 python3 tools/fetch_queue.py 450"""
import sys, time, os, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk
import fetch_search as fs


def cached(url):
    k = os.path.join(wk.CACHE, hashlib.sha1(url.encode()).hexdigest())
    return os.path.exists(k + '.txt') or os.path.exists(k + '.404')


limit = float(sys.argv[1]) if len(sys.argv) > 1 else 450
t0, done, left = time.time(), 0, 0
for line in open(os.path.join(lib.HERE, 'queue.txt'), encoding='utf-8'):
    a = line.rstrip('\n').split('\t')
    if len(a) < 2 or a[0].startswith('#'):
        continue
    if a[0] == 'raw':
        url = wk._url(a[1], a[2], action='raw')
    elif a[0] == 'file':
        url = wk._url('commons', a[1], action='raw')
    elif a[0] == 'search':
        url = lib.search_url('en', fs.query(a[1], a[2]), fs.N)
    elif a[0] == 'q':
        url = lib.search_url(a[1], a[2], fs.N)
    elif a[0] == 'll':
        import urllib.parse
        url = 'https://' + wk._host(a[1]) + '/wiki/' + urllib.parse.quote(a[2].replace(' ', '_'))
    else:
        continue
    if cached(url):
        continue
    if time.time() - t0 > limit:
        left += 1
        continue
    if a[0] == 'raw':
        r = len(wk.raw(a[1], a[2]))
    elif a[0] == 'file':
        r = len(wk.file_info(a[1])['desc'])
    elif a[0] == 'll':
        r = wk.langlinks(a[1], a[2]).get('ru')
    elif a[0] == 'search':
        r = lib.search_hits('en', fs.query(a[1], a[2]), fs.N); r = None if r is None else len(r)
    else:
        r = lib.search_hits(a[1], a[2], fs.N); r = None if r is None else len(r)
    done += 1
    print(a, r, flush=True)
print('скачано', done, 'осталось в очереди', left)
