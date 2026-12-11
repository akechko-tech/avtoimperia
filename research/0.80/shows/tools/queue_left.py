#!/usr/bin/env python3
"""Сколько строк очереди tools/queue.txt ещё не в кэше — в state.json (сеть не трогает)."""
import sys, os, json, hashlib, collections, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import wk
import fetch_search as fs


def cached(url):
    k = os.path.join(wk.CACHE, hashlib.sha1(url.encode()).hexdigest())
    return os.path.exists(k + '.txt') or os.path.exists(k + '.404')


left, done = collections.Counter(), collections.Counter()
for line in open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(lib.HERE, 'queue.txt'), encoding='utf-8').read().split('\n'):
    a = line.rstrip('\n').split('\t')
    if len(a) < 2:
        continue
    if a[0] == 'raw':
        url, k = wk._url(a[1], a[2], action='raw'), 'статьи'
    elif a[0] == 'file':
        url, k = wk._url('commons', a[1], action='raw'), 'страницы файлов Commons'
    elif a[0] == 'search':
        url, k = lib.search_url('en', fs.query(a[1], a[2]), fs.N), 'поиск премьер: ' + a[1]
    elif a[0] == 'q':
        url, k = lib.search_url(a[1], a[2], fs.N), 'поиск'
    elif a[0] == 'll':
        url, k = 'https://' + wk._host(a[1]) + '/wiki/' + urllib.parse.quote(a[2].replace(' ', '_')), 'межъязыковые ссылки'
    else:
        continue
    (done if cached(url) else left)[k] += 1
sp = os.path.join(lib.ROOT, 'state.json')
st = json.load(open(sp, encoding='utf-8'))
st['queue_done'], st['queue_left'] = dict(done), dict(left)
json.dump(st, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('сделано', sum(done.values()), 'осталось', sum(left.values()), dict(left))
