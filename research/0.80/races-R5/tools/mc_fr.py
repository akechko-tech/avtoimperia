#!/usr/bin/env python3
"""Разбор французских статей «Rallye Monte-Carlo ГГГГ» (1969–1987, 1999): карточка, раздел «Le parcours», общий зачёт."""
import re, json, sys
import r5
wk = r5.wk
MON = {'janvier': 1, 'février': 2, 'mars': 3, 'avril': 4, 'mai': 5, 'juin': 6, 'juillet': 7, 'août': 8, 'septembre': 9, 'octobre': 10, 'novembre': 11, 'décembre': 12}

def clean(v):
    v = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', v or '', flags=re.S)
    v = re.sub(r'\{\{(?:date-?|date sport)\|([^{}]*)\}\}', lambda m: m.group(1).replace('|', ' '), v)
    v = re.sub(r'\{\{(?:unité|nobr|nombre)\|([^{}|]*)\|?([^{}|]*)[^{}]*\}\}', r'\1 \2', v)
    v = re.sub(r'\{\{formatnum:([^{}]*)\}\}', r'\1', v)
    v = re.sub(r'\{\{(\d+)(?:re|er|e|ème)\}\}', r'\1e', v)
    v = re.sub(r'\{\{[A-Z]{3}(?: \([^)]*\))?-d\}\}\s*', '', v)
    v = re.sub(r'\{\{(?:numéro|n°)\|?([^{}]*)\}\}', r'№\1', v)
    v = re.sub(r'\{\{[^{}]*\}\}', '', v)
    return wk.plain(v).strip()

def num(s):
    s = s.replace('\xa0', '').replace(' ', '').replace(',', '.')
    try:
        return float(s) if '.' in s else int(s)
    except ValueError:
        return None

def dates(s, year):
    """«du 21 au 28 janvier 1978» → ('1978-01-21','1978-01-28')"""
    s = clean(s)
    m = re.search(r'(\d+)(?:er)?\s*(\w+)?\s*(?:au|-|–)\s*(\d+)(?:er)?\s+(\w+)\s+(\d{4})', s)
    if m:
        d1, m1, d2, m2, y = m.groups()
        mo2 = MON.get(m2.lower())
        mo1 = MON.get((m1 or m2).lower(), mo2)
        if mo2:
            return ('%s-%02d-%02d' % (y, mo1, int(d1)), '%s-%02d-%02d' % (y, mo2, int(d2)))
    return None

def table_rows(s):
    rows = []
    for blk in re.split(r'\n\|-+[^\n]*', s):
        cells = []
        for line in blk.split('\n'):
            if line.startswith('!') or line.startswith('|') and not line.startswith('|}') and not line.startswith('|+'):
                line = line[1:]
                for c in re.split(r'\|\||!!', line):
                    if '|' in c and not re.search(r'\[\[[^\]]*\|', c.split('|')[0] + '|') and re.match(r'^[^\[\{]*=', c):
                        c = c.split('|', 1)[1]
                    cells.append(c.strip())
        if cells:
            rows.append(cells)
    return rows

def parse(year):
    title = 'Rallye Monte-Carlo %d' % year
    t = r5.get('fr', title)
    if not t:
        return None
    ib = wk.infobox(t)
    o = {'title': title, 'year': year}
    o['edition'] = clean(ib.get('édition', ''))
    o['championship'] = clean(ib.get('championnat', '')); o['round'] = clean(ib.get('manche', ''))
    o['date_txt'] = clean(ib.get('date', '')); o['dates'] = dates(ib.get('date', ''), year)
    o['stages_txt'] = clean(ib.get('spéciales', '')); o['stage_km'] = clean(ib.get('distance totale', ''))
    o['surface'] = clean(ib.get('surface', ''))
    o['starters'] = clean(ib.get('équipes au départ', '')); o['finishers'] = clean(ib.get('équipes à l\'arrivée', ''))
    o['pod'] = [(clean(ib.get('pilote%d' % i, '')), clean(ib.get('équipe%d' % i, ''))) for i in (1, 2, 3)]
    p = r5.section(t, 'Le parcours')
    o['parcours_head'] = [clean(l[1:]) for l in p.split('\n===')[0].split('\n') if l.startswith('*')]
    legs = []
    for m in re.finditer(r'^===\s*(.*?)\s*===\s*$(.*?)(?=^===|\Z)', p, re.M | re.S):
        name, body = m.group(1), m.group(2)
        leg = {'name': name, 'notes': [clean(l[1:]) for l in body.split('\n') if l.startswith('*')]}
        its = []
        for l in body.split('\n'):
            if l.startswith('#'):
                l2 = clean(l[1:])
                mm = re.match(r"Itinéraire (?:de |d'|du |des )?(.+?)\s*(?:\(([\d\s,.]+)\s*km\))?\s*:\s*(.*)", l2)
                if mm:
                    places = [x.strip() for x in re.split(r'\s+-\s+', mm.group(3)) if x.strip()]
                    its.append({'from': mm.group(1).strip(), 'km': num(mm.group(2)) if mm.group(2) else None, 'via': places})
                else:
                    its.append({'raw': l2})
        if its:
            leg['itineraries'] = its
        legs.append(leg)
    o['legs'] = legs
    # общий зачёт
    cg = r5.section(t, 'Classement général')
    rows = table_rows(cg)
    top = []
    for r in rows:
        r = [clean(c) for c in r]
        if r and re.match(r'^\d+$', r[0]) and len(r) >= 6:
            top.append(r)
    o['top'] = top[:10]
    o['top_head'] = [clean(c) for c in rows[0]] if rows else []
    # победители групп
    grp = {}
    cgp = r5.section(t, 'Classements? par groupes?')
    for m in re.finditer(r'^====\s*(.*?)\s*====\s*$(.*?)(?=^====|\Z)', cgp, re.M | re.S):
        rr = [[clean(c) for c in r] for r in table_rows(m.group(2))]
        rr = [r for r in rr if r and re.match(r'^\d+$', r[0])]
        if rr:
            grp[m.group(1)] = rr[0]
    o['groups'] = grp
    # Кубок дам
    dames = []
    for m in re.finditer(r'[^.\n]*Coupe des Dames[^.\n]*\.?', t):
        dames.append(clean(m.group(0))[:300])
    o['dames'] = dames[:4]
    return o

if __name__ == '__main__':
    for y in [int(a) for a in sys.argv[1:]]:
        o = parse(y)
        print(json.dumps(o, ensure_ascii=False, indent=1)[:6000] if o else (y, None))
