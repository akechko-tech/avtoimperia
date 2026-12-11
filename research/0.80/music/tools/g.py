#!/usr/bin/env python3
"""g.py lang "Статья" "регулярка" [ширина] [сколько]: куски загруженной статьи вокруг совпадений (для сверки фактов)."""
import sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mu
def g(lang, t, rx, w=160, n=3):
    tx = mu.page_cached(lang, t)
    if tx is None: return ['(не загружена)']
    tx = re.sub(r'^#REDIRECT[^\n]*\n', '', tx)
    tx = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', tx, flags=re.S)
    out = []
    for m in re.finditer(rx, tx):
        out.append(re.sub(r'\s+', ' ', tx[max(0, m.start() - w // 2):m.end() + w // 2]))
        if len(out) >= n: break
    return out or ['(нет совпадений)']
if __name__ == '__main__':
    a = sys.argv
    for x in g(a[1], a[2], a[3], int(a[4]) if len(a) > 4 else 160, int(a[5]) if len(a) > 5 else 3): print(' ·', x)
