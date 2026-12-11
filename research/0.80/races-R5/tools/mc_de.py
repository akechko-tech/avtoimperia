#!/usr/bin/env python3
"""Разбор немецких статей о ралли чемпионата мира («Rallye Monte Carlo ГГГГ», «Rallye Safari ГГГГ»): карточка, итог, спецучастки по дням."""
import re, sys, json
import r5
wk = r5.wk
MON = {'Jan.': 1, 'Januar': 1, 'Feb.': 2, 'Februar': 2, 'März': 3, 'Mär.': 3, 'April': 4, 'Apr.': 4, 'Dez.': 12, 'Dezember': 12}

def cl(v):
    v = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', v or '', flags=re.S)
    v = re.sub(r'\{\{[A-Z]{3}\|#\}\}\s*', '', v)
    v = re.sub(r'\{\{[A-Z]{3}\|([^{}|#]+)(?:\|([^{}]*))?\}\}', lambda m: m.group(2) or m.group(1), v)
    v = re.sub(r'<small>.*?</small>', '', v, flags=re.S)
    v = re.sub(r'(?i)\b(?:align|rowspan|colspan|style|class)\s*=\s*(?:"[^"]*"|[^\s|]+)\s*\|?', '', v)
    v = re.sub(r'\{\{[^{}]*\}\}', '', v)
    return re.sub(r'\s+', ' ', wk.plain(v).replace('\xa0', ' ')).strip(' ;|')

def num(s):
    s = (s or '').replace('.', '').replace(',', '.').replace('km', '').strip()
    try: return float(s)
    except ValueError: return None

def parse(title, year):
    t = r5.get('de', title)
    if not t: return None
    ib = wk.infobox(t, r'Infobox[^|}\n]*')
    if not ib:
        T = wk.templates(t, r'[^|{}\n]*Rallye[^|{}\n]*')
        ib = T[0][1] if T else {}
    o = {'title': title}
    g = lambda k: cl(ib.get(k, ''))
    o['datum'] = g('Datum'); o['start'] = g('Start'); o['stages'] = g('Prüfungen'); o['stage_km'] = num(g('Länge')); o['total_km'] = num(g('Distanz')); o['surface'] = g('Belag')
    m = re.match(r'(\d+)\.\s*(\w+\.?)?\s*[–-]\s*(\d+)\.\s*(\w+\.?)', o['datum'])
    if m:
        mo2 = MON.get(m.group(4)); mo1 = MON.get(m.group(2) or '', mo2)
        if mo2: o['dates'] = ('%d-%02d-%02d' % (year, mo1, int(m.group(1))), '%d-%02d-%02d' % (year, mo2, int(m.group(3))))
    o['pod'] = [(g('Sieger Fahrer'), g('Sieger Team')), (g('Zweiter Fahrer'), g('Zweites Team')), (g('Dritter Fahrer'), g('Drittes Team'))]
    # итог
    s = r5.section(t, 'Endergebnis')
    top = []
    for blk in re.split(r'\n\|-[^\n]*', s):
        lines = [l for l in blk.strip().split('\n') if l.startswith(('!', '|')) and not l.startswith(('|}', '{|'))]
        c = [cl(x[1:]) for x in lines]
        if len(c) >= 5 and re.match(r'^\d+\.?$', c[0]):
            top.append({'pos': int(c[0].rstrip('.')), 'driver': c[1], 'codriver': c[2], 'car': c[3], 'time': c[4]})
    o['top'] = top[:10]
    # спецучастки: столбцы берутся из заголовка таблицы
    s = r5.section(t, 'Wertungsprüfungen')
    st = []; day = None; hdr = None
    KEY = {'startzeit': 'start_time', 'start': 'start_time', 'name': 'name', 'länge': 'km', 'gewinner': 'winner', 'zeit': 'time', 'co-pilot': 'codriver', 'auto': 'car', 'leader': None}
    for blk in re.split(r'\n\|-[^\n]*', s):
        lines = [l for l in blk.strip().split('\n') if l.startswith(('!', '|')) and not l.startswith(('|}', '{|'))]
        if not lines: continue
        hv = [cl(re.sub(r'<br\s*/?>', ' ', h[1:])) for h in lines if h.startswith('!')]
        cells = [cl(l[1:]) for l in lines if l.startswith('|')]
        if hdr is None and any(h.startswith(('Tag', 'WP')) for h in hv) and len(hv) >= 5:
            hdr = [KEY.get(h.split()[0].lower(), None) for h in hv[2:]]
            continue
        no = None
        for h in hv:
            m = re.search(r'(\d+)\.\s*(\w+\.?)', h)
            if m and m.group(2).rstrip('.') in ('Jan', 'Januar', 'Feb', 'Februar', 'März', 'Mär', 'April', 'Apr', 'Dez'): day = '%s. %s' % (m.group(1), m.group(2).rstrip('.'))
            elif re.match(r'^(?:WP\s*)?\d+\w?$', h): no = re.sub(r'^WP\s*', '', h)
        if no is None and cells and re.match(r'^(?:WP\s*)?\d+\w?$', cells[0]):
            no = re.sub(r'^WP\s*', '', cells[0]); cells = cells[1:]      # номер спецучастка стоит обычной ячейкой
        if no is None or len(cells) < 3 or not hdr: continue
        e = {'day': day, 'ss': no}
        for k, v in zip(hdr, cells):
            if k == 'km': e['km'] = num(v)
            elif k: e[k] = v or None
        st.append(e)
    o['stage_list'] = st
    return o

if __name__ == '__main__':
    o = parse(sys.argv[1], int(sys.argv[2]))
    print(json.dumps({k: v for k, v in o.items() if k != 'stage_list'}, ensure_ascii=False)[:1500]); print(len(o['stage_list']), o['stage_list'][:2], o['stage_list'][-1:])
