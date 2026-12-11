#!/usr/bin/env python3
"""Таблицы «Grandes Épreuves» и «Major Races» статей сезонов (en, '<год> Grand Prix season') -> tools/_season_rows.json
и подбор строки для каждого заезда R2 (tools/_season_match.json). Работает только по кэшу."""
import re, json, sys
from common import *
import cached, parse

NAME_RX = {
 'gpacf': r"Grand Prix de l['’]A\.?\s?C\.?\s?F|French Grand Prix|Automobile[- ]Club de France", 'x38020': r"Grand Prix de France",
 'itgp': r"Gran Premio d['’]Italia|Italian Grand Prix", 'degp': r"Gro(ß|ss)er Preis von Deutschland|German Grand Prix",
 'monaco': r'Monaco', 'begp': r'Belgi', 'swissgp': r'Preis der Schweiz|Swiss Grand Prix', 'czgp': r'Masaryk', 'tripoli': r'Tripoli',
 'tt': r'^(?!.*Australian).*(Tourist Trophy|Four-Inch)', 'eifel': r'Eifelrennen', 'x24910': r'Coppa Florio', 'x87929': r'Espa[ñn]a(?! para)|Spanish|RACE Grand Prix',
 'x79680': r'San Sebasti', 'x81442': r'Europ', 'x42022': r'Roma|Rome', 'bgp': r'British Grand Prix|R\.?A\.?C\.? (International )?Grand Prix',
 'x18018': r'Marne', 'x6663': r'Monza', 'x22765': r'Irish|Ireland', 'segp': r'Sommar|Summer', 'nlgp': r'Zandvoort', 'kaiser': r'Kaiser ?[Pp]reis',
 'ardennes': r'Ardennes', 'x13597': r'Sarthe', 'x2844': r'Russ', 'x44688': r'Mugello', 'x15626': r'Vetturette|Voiturette', 'x59677': r'200',
 'x95919': r'Savio', 'x69903': r'Velocit', 'gb1903': r'Gordon Bennett', }
ALIAS = {'dieppe': 'gpacf', 'lyon1914': 'gpacf', 'lm1921': 'gpacf', 'europe1924': 'gpacf', 'brescia': 'itgp', 'monza1922': 'itgp', 'nurb1927': 'degp',
         'x80394': 'begp', 'x38768': 'tripoli', 'x30443': 'bgp', 'gb1904': 'gb1903', 'gb1905': 'gb1903'}

def season_rows(year):
    x = cached.raw('en', '%d Grand Prix season' % year)
    out = []
    if not x: return out
    for t in parse.tables(x):
        h = [re.sub(r'\s+', ' ', c.lower().replace(';', ' ')).strip() for c in t['head']]
        if not any('name' in c for c in h) or not any('winning driver' in c or 'winner' in c or 'driver' in c for c in h): continue
        sec = re.findall(r'^==+\s*(.*?)\s*==+\s*$', x[:t['pos']], re.M)
        sec = sec[-1] if sec else ''
        for r in t['rows']:
            cells = [c[1] for c in r]
            if len(cells) < len(h) - 2: continue
            d = {'year': year, 'section': sec}
            for i, c in enumerate(h):
                if i < len(cells):
                    raw_c = cells[i]
                    key = ('rd' if i == 0 and not c.strip() else c)
                    d[key] = parse.clean(raw_c)
                    if 'report' in c:
                        m = re.search(r'\[\[([^\]|]+)\|', raw_c); d['report_link'] = m.group(1) if m else None
                    if 'name' in c:
                        d['bold'] = "'''" in raw_c
            wk_ = 'winning driver' if 'winning driver' in d else 'winning drivers'
            if out and out[-1].get('date') == d.get('date') and out[-1].get('name') == d.get('name') and out[-1].get('circuit') == d.get('circuit') and out[-1]['section'] == sec:
                a, b = out[-1].get(wk_) or '', d.get(wk_) or ''
                if b and b not in a: out[-1][wk_] = (a + '; ' + b).strip('; ')
                continue
            out.append(d)
    return out

if __name__ == '__main__':
    allr = {}
    for y in range(1902, 1951):
        rr = season_rows(y)
        if rr: allr[y] = rr
    json.dump(allr, open(BASE + '/tools/_season_rows.json', 'w'), ensure_ascii=False, indent=1)
    match = {}
    for r in rows():
        y = int(r['year']); rx = NAME_RX.get(ALIAS.get(r['id'], r['id']))
        c = [d for d in allr.get(y, []) if rx and re.search(rx, d.get('name') or '', re.I)]
        match[r['key']] = c
    json.dump(match, open(BASE + '/tools/_season_match.json', 'w'), ensure_ascii=False, indent=1)
    have = sorted(allr)
    print('seasons parsed:', have)
    for r in rows():
        if int(r['year']) in allr:
            c = match[r['key']]
            print(r['key'], len(c), ' || '.join('%s | %s | %s | %s | %s | %s | %s' % (d.get('date'), d.get('name'), d.get('circuit'), d.get('race distance'), d.get("winner's time"), d.get('winning driver') or d.get('winning drivers'), d.get('winning constructor')) for d in c)[:400])
