#!/usr/bin/env python3
"""Разбор статей вида «1910 American Grand Prize» (карточка Infobox Grand Prix race report + таблица Classification)."""
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import indy, wt, common as C, wk

def parse(title, lang='en'):
    t = indy.cached(lang, title)
    if not t: return None
    ib = {k: wk.plain(v) for k, v in wk.infobox(t).items()}
    r = {'ib': ib, 'text': t}
    y = int(re.search(r'\d{4}', title).group(0))
    lead = wk.plain(re.sub(r'\{\{Infobox.*?\n\}\}', '', t, flags=re.S))[:3000]
    if ib.get('Date'): r['date'] = indy.dates(ib['Date'], y)
    else:
        m = re.search(r'(?:held|took place)[^.]*?((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2})', lead)
        r['date'] = indy.dates(m.group(1), y) if m else (None, None)
    r['name'] = ib.get('Official name')
    for k_ib, k in (('Course_km', 'lap_km'), ('Distance_km', 'dist_km')):
        r[k] = indy.num(ib.get(k_ib, '')) if ib.get(k_ib) else None
    r['laps'] = int(indy.num(ib['Distance_laps'])) if ib.get('Distance_laps') else None
    r['course'] = ib.get('Course'); r['location'] = ib.get('Location')
    r['fast'] = (ib.get('Fast_Driver'), ib.get('Fast_Team'), ib.get('Fast_Time'), ib.get('Fast_Lap'))
    r['pole'] = ib.get('Pole_Driver')
    m = re.search(r'average speed (?:for the race )?was ([\d.]+)\s*(?:mph|mi/h)(?:\s*\(([\d.]+)\s*km/h\))?', lead)
    if m: r['avg_mph'] = float(m.group(1)); r['avg_kmh'] = float(m.group(2)) if m.group(2) else round(float(m.group(1)) * C.MI, 3)
    for tb in wt.tables(t):
        H = [h.lower() for h in tb['header']]
        if 'driver' in H and any('time' in h or 'retired' in h for h in H):
            rows = [[wk.plain(c) for c in row] for row in tb['rows']]
            rows = [x for x in rows if len(x) >= 5 and not x[0].lower().startswith('source')]
            r['rows'] = rows; r['header'] = tb['header']
            st = [x for x in rows if not re.match(r'^(DNS|DNP|DNA|DNQ|WD)', x[0], re.I)]
            r['starters'] = len(st)
            ti0 = [i for i, h in enumerate(H) if 'time' in h or 'retired' in h][0]
            r['classified'] = len([x for x in rows if re.match(r'^\d+$', x[0]) and re.search(r'^\s*\+|\d:\d\d|\dh\d|Flagged|[Ll]aps?', x[ti0])])
            if rows:
                w = rows[0]; hi = {h: i for i, h in enumerate(H)}
                r['winner'] = re.sub(r'^(USA|GBR|FRA|ITA|BEL|GER|United States|France|Italy)\s+', '', w[hi['driver']]).replace('; USA ', ' / ').replace('; GBR ', ' / ')
                r['car'] = w[hi.get('car', hi.get('constructor', 3))]
                ti = [i for i, h in enumerate(H) if 'time' in h or 'retired' in h][0]
                r['time'] = w[ti]
                if r['laps'] is None and 'laps' in hi: r['laps'] = int(indy.num(w[hi['laps']]) or 0) or None
            break
    return r

if __name__ == '__main__':
    r = parse(sys.argv[1]); r.pop('text'); rows = r.pop('rows', [])
    print(r); print(len(rows))
