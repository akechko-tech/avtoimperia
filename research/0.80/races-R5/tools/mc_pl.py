#!/usr/bin/env python3
"""Разбор польских статей «Rajd Monte Carlo ГГГГ»: карточка (дни, число экипажей) и первая десятка."""
import re, sys, json
import r5
wk = r5.wk
MON = {'stycznia': 1, 'lutego': 2, 'marca': 3, 'grudnia': 12}

def cl(v):
    v = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', v or '', flags=re.S)
    v = re.sub(r'\{\{[Ff]laga\|[^{}]*\}\}\s*', '', v)
    v = re.sub(r'(?i)\b(?:align|rowspan|colspan|style|class)\s*=\s*(?:"[^"]*"|[^\s|]+)\s*\|?', '', v)
    v = re.sub(r'\{\{[^{}]*\}\}', '', v)
    return re.sub(r'\s+', ' ', wk.plain(v).replace('\xa0', ' ')).strip(' ;|')

def parse(year):
    title = 'Rajd Monte Carlo %d' % year
    t = r5.get('pl', title)
    if not t: return None
    ib = wk.infobox(t, r'Rajd runda infobox')
    g = lambda k: cl(ib.get(k, ''))
    o = {'title': title, 'name': g('nazwa'), 'base': g('baza'), 'surface': g('nawierzchnia'), 'erc_round': g('rundaERC'), 'wrc_round': g('rundaWRC'),
         'total_km': g('długość'), 'stage_km': g('długość os'), 'stages': g('liczba os'), 'starters': g('załóg-start'), 'finishers': g('załóg-meta'), 'winner': g('zwycięzca'), 'car': g('zwycięzca-samochód')}
    def d(s):
        m = re.match(r'(\d+)\s+(\w+)', s)
        return '%d-%02d-%02d' % (year, MON[m.group(2)], int(m.group(1))) if m and m.group(2) in MON else None
    a, b = d(g('dzień rozpoczęcia')), d(g('dzień zakończenia'))
    o['dates'] = (a, b) if a and b else None
    top = []; hdr = None
    KEY = {'kierowca': 'driver', 'pilot': 'codriver', 'samochód': 'car', 'czas': 'result', 'punkty': 'result', 'strata': 'gap', 'numer': 'no', 'nr': 'no'}
    for blk in re.split(r'\n\|-[^\n]*', t):
        lines = [l for l in blk.strip().split('\n') if l.startswith(('!', '|')) and not l.startswith(('|}', '{|'))]
        c = [cl(x[1:]) for x in lines]
        if hdr is None and any(x.startswith('Kierowca') for x in c): hdr = c; continue
        if hdr and len(c) >= 4 and re.match(r'^\d+\.?$', c[0]):
            e = {'pos': int(c[0].rstrip('.'))}
            for h, v in zip(hdr[1:], c[1:]):
                k = KEY.get(h.lower())
                if k and v and v != '-': e[k] = v
            if re.match(r'^\d+$', e.get('driver', '')) and e.get('no') and not re.match(r'^\d+$', e['no']):
                e['driver'], e['no'] = e['no'], e['driver']      # в статьях 1949 и 1950 годов заголовки «Kierowca» и «Numer» переставлены
            top.append(e)
    o['top'] = top[:10]; o['top_head'] = hdr
    has = any(x.get('result') for x in top)
    o['result_kind'] = ('points' if hdr and 'Punkty' in hdr else ('time' if hdr and 'Czas' in hdr else None)) if has else None
    intro = cl(t[t.find("'''"):t.find('\n==')])
    o['intro'] = intro[:600]
    return o

if __name__ == '__main__':
    for y in sys.argv[1:]:
        o = parse(int(y)); print(json.dumps(o, ensure_ascii=False)[:1500] if o else (y, None))
