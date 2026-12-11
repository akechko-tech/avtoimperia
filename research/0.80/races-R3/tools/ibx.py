#!/usr/bin/env python3
"""Карточка и краткие факты статьи о трассе: python3 ibx.py lang "Title" [regex для предложений]"""
import sys, re, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import indy, wk, wt
lang, title = sys.argv[1], sys.argv[2]
t = indy.cached(lang, title)
if not t: print('##', title, '— нет'); sys.exit()
print('##', title, len(t))
ib = wk.infobox(t)
print('  IB:', {k: wk.plain(v)[:90] for k, v in ib.items() if wk.plain(v) and k not in ('image', 'image_caption', 'logo', 'pushpin_map', 'caption', 'image_size')})
kw = sys.argv[3] if len(sys.argv) > 3 else r'opened|closed|first race|last race|final race|inaugural|bank|degrees|lumber|board feet|demolish|torn down|fire|mile'
p = wk.plain(re.sub(r'\{\|.*?\|\}', ' ', re.sub(r'\{\{Infobox.*?\n\}\}', '', t, flags=re.S), flags=re.S))
n = 0
for m in re.finditer(r'[^.\n]*(?:' + kw + r')[^.\n]*(?:\.\d[^.\n]*)*\.', p):
    s = m.group(0).strip()
    if len(s) > 30: print('  -', s[:380]); n += 1
    if n >= int(sys.argv[4]) if len(sys.argv) > 4 else n >= 14: break
for tb in wt.tables(t):
    if tb['rows'] and len(tb['rows']) < 60:
        print('  T', tb['header'])
        for r in tb['rows'][:40]: print('     ', [wk.plain(c)[:40] for c in r])
