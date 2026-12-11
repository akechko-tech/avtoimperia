#!/usr/bin/env python3
"""Выписка фраз по ключевым словам из статей года (для ручного чтения): python3 evid.py <id> <lang> <regex> [maxlen] [years]"""
import sys, re
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/races-R4/tools')
import src, titles, parse_en as E
def run(sid, lang, kw, maxlen=300, y0=0, y1=9999, net=False):
    for r in titles.rows():
        if r['id'] != sid or not (y0 <= int(r['year']) <= y1):
            continue
        tt = titles.en_title(r) if lang == 'en' else titles.other_title(lang, r)
        t, s = src.get(lang, tt, net=net) if tt else ('', None)
        if not t:
            continue
        t = re.split(r'^==\s*(?:Ergebnisse|Official results|Results|Résultats|Classement)', t, flags=re.M)[0]
        p = E.wk.plain(re.sub(r'\{\|.*?\n\|\}', '', t, flags=re.S))
        p = re.sub(r'\{\{[^{}]*\}\}', '', p)
        p = re.sub(r'\[\[(?:Datei|File|Fichier|Image):[^\n]*', '', p)
        ss = [x.strip() for x in re.split(r'(?<=[.!?])\s+(?=[A-ZÄÖÜ“"„])', p.replace('\n', ' ')) if re.search(kw, x)]
        if ss:
            print('##', r['year'])
            for x in ss:
                print('  -', x[:maxlen])
if __name__ == '__main__':
    a = sys.argv
    run(a[1], a[2], a[3], int(a[4]) if len(a) > 4 else 300, int(a[5]) if len(a) > 5 else 0, int(a[6]) if len(a) > 6 else 9999)
