#!/usr/bin/env python3
"""Русские названия статей о героях: межъязыковые ссылки со страницы статьи о человеке (общий wk.langlinks).
Пишет runames.json {id: {'ru': название | None, 'from': 'lang:Title', 'native': {...}}}. Запуск: python3 runames.py [секунд=400]."""
import sys, os, json, glob, time
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools'); import wk
H = '/home/claude/avtoimperia/research/0.80/heroes'
P = H + '/runames.json'
db = json.load(open(P, encoding='utf-8')) if os.path.exists(P) else {}
limit = float(sys.argv[1]) if len(sys.argv) > 1 else 400
t0 = time.time()
order = json.load(open(H + '/state.json', encoding='utf-8'))['done']
for k in order:
    if k in db: continue
    r = json.load(open(H + '/rec/%s.json' % k, encoding='utf-8'))
    if r.get('not_historical') or (r.get('name') or {}).get('ru'): continue
    pg = r.get('pg') or {}
    key = 'p' if 'p' in pg else ('k' if 'k' in pg else None)   # статья о человеке
    if not key or pg[key][0] == 'ru': continue
    if time.time() - t0 > limit: print('time limit'); break
    lang, title = pg[key]
    ll = wk.langlinks(lang, wk.target(lang, title))
    db[k] = {'ru': ll.get('ru'), 'from': '%s:%s' % (lang, title), 'native': {x: ll[x] for x in ('de', 'fr', 'it', 'ja', 'sv', 'cs', 'ko', 'zh', 'nl') if x in ll}}
    json.dump(db, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('runames', len(db))
