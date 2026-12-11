#!/usr/bin/env python3
"""fi.py <страна> <файл со списком имён | - > : разбор страниц файлов Commons (mu.info) -> fileinfo.jsonl (без повторов), краткая печать."""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mu
D = mu.D
def load():
    d = {}
    p = D + '/fileinfo.jsonl'
    if os.path.exists(p):
        for l in open(p, encoding='utf-8'):
            j = json.loads(l); d[j['file']] = j
    return d
def durs():
    d = {}
    p = D + '/candidates.jsonl'
    if os.path.exists(p):
        for l in open(p, encoding='utf-8'):
            j = json.loads(l); d[j['file']] = j.get('dur')
    return d
def run(country, names, quiet=False):
    have = load(); du = durs()
    names = [('File:' + n.strip() if not n.strip().startswith('File:') else n.strip()) for n in names if n.strip()]
    mu.pages('commons', [n for n in names if n not in have])   # пакетная загрузка вики-текста страниц файлов
    with open(D + '/fileinfo.jsonl', 'a', encoding='utf-8') as o:
        for n in names:
            n = n.strip()
            if not n: continue
            if not n.startswith('File:'): n = 'File:' + n
            if n in have:
                r = have[n]
            else:
                r = mu.info(n); r['country'] = country; r['dur'] = du.get(n)
                o.write(json.dumps(r, ensure_ascii=False) + '\n'); o.flush(); have[n] = r
            if not quiet:
                print('== %s [%ss] free=%s flag=%s lic=%s\n   author=%s | perf=%s | comp=%s | date=%s\n   desc=%s | src=%s | cats=%s' % (
                    n, r.get('dur'), r['free'], r.get('flag'), r['lic'], (r['author'] or '')[:120].replace('\n',' '), (r.get('performer') or '')[:80], (r.get('composer') or '')[:80], (r['date'] or '')[:60],
                    (r['desc'] or '')[:220].replace('\n',' '), (r['source'] or '')[:90].replace('\n',' '), '; '.join(r['cats'])[:160]))
if __name__ == '__main__':
    src = sys.stdin if sys.argv[2] == '-' else open(sys.argv[2], encoding='utf-8')
    run(sys.argv[1], src.read().split('\n'))
