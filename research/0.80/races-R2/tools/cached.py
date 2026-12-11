#!/usr/bin/env python3
"""Есть ли страница в общем кэше wk (без сети). cached.has(lang,title) -> True/False/None(404)."""
import sys, os, hashlib
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk
def has(lang, title):
    key = os.path.join(wk.CACHE, hashlib.sha1(wk._url(lang, title, action='raw').encode()).hexdigest())
    if os.path.exists(key + '.txt'): return True
    if os.path.exists(key + '.404'): return None
    return False
def raw(lang, title, depth=0):
    """Вики-текст только из кэша (с раскрытием перенаправлений, если цель тоже в кэше); иначе ''."""
    import re
    if has(lang, title) is not True: return ''
    t = wk.raw(lang, title, 3)  # depth=3: без перехода по перенаправлению
    m = re.match(r'\s*#\s*\w+\s*:?\s*\[\[([^\]|#]+)', t)
    if m and depth < 3: return raw(lang, m.group(1).strip(), depth + 1)
    return t
def ll(lang, title):
    """Межъязыковые ссылки только из кэша: {} если страница не загружена."""
    import urllib.parse
    url = 'https://' + wk._host(lang) + '/wiki/' + urllib.parse.quote(title.replace(' ', '_'))
    key = os.path.join(wk.CACHE, hashlib.sha1(url.encode()).hexdigest())
    if not os.path.exists(key + '.txt'): return None
    return wk.langlinks(lang, title)

if __name__ == '__main__':
    for y in range(1902, 1951):
        print(y, has('en', '%d Grand Prix season' % y), end='; ')
