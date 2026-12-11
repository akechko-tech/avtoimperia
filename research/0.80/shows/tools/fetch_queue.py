#!/usr/bin/env python3
"""Единая очередь загрузок через общий wk (кэш общий; готовое пропускается без запроса).
Строки tools/queue.txt:  raw<TAB>язык<TAB>статья | file<TAB>File:имя | search<TAB>площадка<TAB>год | q<TAB>язык<TAB>запрос | ll<TAB>язык<TAB>статья (межъязыковые ссылки) | lsearch<TAB>язык<TAB>площадка<TAB>год | cfiles<TAB>площадка<TAB>год (поиск файлов Commons)
Запуск: timeout 475 python3 tools/fetch_queue.py 450 [файл очереди]"""
import sys, time, os, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk
import fetch_search as fs


def cached(url):
    k = os.path.join(wk.CACHE, hashlib.sha1(url.encode()).hexdigest())
    return os.path.exists(k + '.txt') or os.path.exists(k + '.404')


def main():
    limit = float(sys.argv[1]) if len(sys.argv) > 1 else 450
    t0, done, left = time.time(), 0, 0
    QUEUE = sys.argv[2] if len(sys.argv) > 2 else os.path.join(lib.HERE, 'queue.txt')
    for line in open(QUEUE, encoding='utf-8').read().split('\n'):      # файл читается целиком: его можно переписывать во время работы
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
        elif a[0] == 'lsearch':
            url = lib.search_url(a[1], fs.lquery(a[1], a[2], a[3]), fs.N)
        elif a[0] == 'cfiles':
            url = lib.search_url('commons', fs.QC[a[1]].format(y=a[2]), 30, ns=6)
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
        elif a[0] == 'lsearch':
            r = lib.search_hits(a[1], fs.lquery(a[1], a[2], a[3]), fs.N); r = None if r is None else len(r)
        elif a[0] == 'cfiles':
            r = lib.search_hits('commons', fs.QC[a[1]].format(y=a[2]), 30, ns=6); r = None if r is None else len(r)
        elif a[0] == 'll':
            r = wk.langlinks(a[1], a[2]).get('ru')
        elif a[0] == 'search':
            r = lib.search_hits('en', fs.query(a[1], a[2]), fs.N); r = None if r is None else len(r)
        else:
            r = lib.search_hits(a[1], a[2], fs.N); r = None if r is None else len(r)
        done += 1
        print(a, r, flush=True)
    print('скачано', done, 'осталось в очереди', left)



if __name__ == '__main__':
    main()
