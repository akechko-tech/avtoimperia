#!/usr/bin/env python3
import sys, json
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/races-R4/tools')
import wiki, titles
rs = titles.rows()
langs = sys.argv[1:] or ['en']
for lang in langs:
    tl = {}
    for r in rs:
        t = titles.en_title(r) if lang == 'en' else titles.other_title(lang, r)
        if t: tl[r['key']] = t
    res = wiki.fetch(lang, sorted(set(tl.values())))
    miss = [k for k, t in tl.items() if res[t]['missing']]
    red = [(k, res[t]['title']) for k, t in tl.items() if not res[t]['missing'] and res[t]['title'] != t]
    print(lang, 'всего', len(tl), 'нет', len(miss)); print(' нет:', ' '.join(miss)); print(' перенаправления:', red[:40])
    tot = sum(len(res[t]['text'] or '') for t in set(tl.values()))
    print(' символов', tot)
