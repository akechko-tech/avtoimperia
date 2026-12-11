#!/usr/bin/env python3
"""Статьи сезонов fr-вики («Grands Prix automobiles de la saison <год>»): таблицы со ссылками на статьи о результатах.
Подбирает французскую статью года каждому заезду R2 -> tools/_fr_links.json {ключ: название}. Только кэш."""
import re, json, sys
from common import *
import cached, parse
FR_RX = {
 'gpacf': r"Grand Prix de l'ACF|Grand Prix automobile de France", 'x38020': r"Automobile Club de l'Ouest|Grand Prix de France|ACO", 'itgp': r"d'Italie", 'degp': r"d'Allemagne", 'monaco': r'Monaco',
 'begp': r'Belgique', 'swissgp': r'Suisse', 'czgp': r'Masaryk|Tchécoslovaquie', 'tripoli': r'Tripoli', 'tt': r'Tourist Trophy', 'eifel': r'Eifel', 'x24910': r'Coupe Florio|Coppa Florio',
 'x87929': r"d'Espagne|RACE", 'x79680': r'Saint-Sébastien|San Sebasti', 'x81442': r"Saint-Sébastien|d'Europe", 'x42022': r'Rome', 'bgp': r'Grande-Bretagne|RAC', 'x18018': r'Marne',
 'x6663': r'Monza', 'x22765': r'Irlande', 'segp': r'Suède', 'nlgp': r'Zandvoort', 'kaiser': r'Kaiser', 'ardennes': r'Ardennes', 'x13597': r'Coupe de la Sarthe|Grand Prix de France', 'x2844': r'Russie',
 'x44688': r'Mugello', 'x15626': r'[Vv]oiturettes|Vetturette', 'x59677': r'200|Junior', 'x95919': r'Savio', 'x69903': r'Vitesse|Velocit', 'gb1903': r'Gordon Bennett'}
ALIAS = {'dieppe': 'gpacf', 'lyon1914': 'gpacf', 'lm1921': 'gpacf', 'europe1924': 'gpacf', 'brescia': 'itgp', 'monza1922': 'itgp', 'nurb1927': 'degp',
         'x80394': 'begp', 'x38768': 'tripoli', 'x30443': 'bgp', 'gb1904': 'gb1903', 'gb1905': 'gb1903'}
FRM = {'janvier': 1, 'février': 2, 'mars': 3, 'avril': 4, 'mai': 5, 'juin': 6, 'juillet': 7, 'août': 8, 'septembre': 9, 'octobre': 10, 'novembre': 11, 'décembre': 12}

def season(year):
    x = cached.raw('fr', 'Grands Prix automobiles de la saison %d' % year)
    out = []
    for t in parse.tables(x) if x else []:
        h = [c.lower() for c in t['head']]
        if not any('grand prix' in c or 'course' in c or 'épreuve' in c for c in h): continue
        for r in t['rows']:
            cells = [c[1] for c in r]
            if len(cells) < 4: continue
            name = parse.clean(re.sub(r'\{\{[^{}]*\}\}', '', cells[0])) or ''
            link = None
            for c in cells[::-1]:
                m = re.search(r'\[\[([^\]|]+)\|\s*Résultats', c)
                if m: link = m.group(1); break
            dm = None
            for c in cells:
                m = re.search(r'(\d{1,2})(?:er)?(?:\s*-\s*\d{1,2})?\s+(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)', c)
                if m: dm = (FRM[m.group(2)], int(m.group(1))); break
            out.append({'name': name, 'link': link, 'md': dm, 'raw0': cells[0][:120]})
    return out

if __name__ == '__main__':
    P = {json.loads(l)['key']: json.loads(l) for l in open(BASE + '/passports.jsonl', encoding='utf-8')}
    res = {}
    for r in rows():
        y = int(r['year']); rx = FR_RX.get(ALIAS.get(r['id'], r['id']))
        S = season(y)
        if not S or not rx: continue
        d = P[r['key']]['date']['from']
        md = (int(d[5:7]), int(d[8:10])) if d else None
        c = [s for s in S if re.search(rx, s['name'] + ' ' + s['raw0'], re.I) and s['link']]
        if md:
            c2 = [s for s in c if s['md'] and abs((s['md'][0] - md[0]) * 31 + s['md'][1] - md[1]) <= 3]
            if c2: c = c2
            elif c and all(s['md'] for s in c): c = [] if len(c) > 1 else c
        c = [s for s in c if str(y) in s['link']]
        if c and len(set(s['link'] for s in c)) == 1: res[r['key']] = c[0]['link']
        elif c: print('AMBIG', r['key'], [(s['name'], s['md'], s['link']) for s in c][:4])
    json.dump(res, open(BASE + '/tools/_fr_links.json', 'w'), ensure_ascii=False, indent=0)
    print(len(res), 'matched')
    for k, v in res.items(): print(k, '->', v)
