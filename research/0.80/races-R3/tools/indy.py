#!/usr/bin/env python3
"""Разбор статьи «YYYY Indianapolis 500» (en) -> словарь сырых полей. Сеть не трогает: только кэш wk."""
import re, sys, os, hashlib, json
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools'); import wk
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import wt

MON = {m: i + 1 for i, m in enumerate('January February March April May June July August September October November December'.split())}

def cached(lang, title):
    """Вики-текст только из кэша (None — ещё не скачано)."""
    u = wk._url(lang, title, action='raw')
    k = os.path.join(wk.CACHE, hashlib.sha1(u.encode()).hexdigest())
    if os.path.exists(k + '.txt') or os.path.exists(k + '.404'):
        return wk.raw(lang, title) if _redir_ok(lang, title) else None
    return None

def _redir_ok(lang, title, d=0):
    u = wk._url(lang, title, action='raw')
    k = os.path.join(wk.CACHE, hashlib.sha1(u.encode()).hexdigest())
    if os.path.exists(k + '.404'): return True
    if not os.path.exists(k + '.txt'): return False
    t = open(k + '.txt', encoding='utf-8').read()
    m = re.match(r'\s*#\s*\w+\s*:?\s*\[\[([^\]|#]+)', t)
    if m and d < 3: return _redir_ok(lang, m.group(1).strip(), d + 1)
    return True

def dates(s, year):
    """'May 30–31, 1967' / 'May 30, 1955' / 'May 28, 29 & 30, 1973' -> (from,to)"""
    s = wk.plain(s).replace('–', '-').replace('&ndash;', '-')
    out = []
    for m in re.finditer(r'(January|February|March|April|May|June|July|August|September|October|November|December)\s+([\d ,&\-and]+?)(?=,?\s*(?:\d{4}|$|[A-Z(]))', s):
        for d in re.findall(r'\d{1,2}', m.group(2)):
            out.append('%04d-%02d-%02d' % (year, MON[m.group(1)], int(d)))
    m = re.findall(r'(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)', s)
    for d, mo in m: out.append('%04d-%02d-%02d' % (year, MON[mo], int(d)))
    out = sorted(set(out))
    return (out[0], out[-1]) if out else (None, None)

def num(s):
    m = re.search(r'[\d,]+\.?\d*', s or '')
    return float(m.group(0).replace(',', '')) if m else None

def parse(year, text):
    r = {'year': year}
    T = wk.templates(text, r'Infobox[^|}\n]*')
    ib = {k: wk.plain(v) for k, v in (T[0][1] if T else {}).items()}
    r['infobox_name'] = T[0][0] if T else None
    r['ib'] = ib
    r['date'] = dates(ib.get('date', ''), year)
    lead = text[:text.find('\n==')] if '\n==' in text else text[:4000]
    lead_p = wk.plain(re.sub(r'\{\{Infobox.*?\n\}\}', '', lead, flags=re.S))
    m = re.search(r"'''(.*?)'''", lead.split('}}\n')[-1] if "'''" not in lead[:0] else lead)
    bolds = [wk.plain(b) for b in re.findall(r"'''(.*?)'''", lead) if 6 < len(wk.plain(b)) < 90]
    r['bold'] = bolds[:3]
    # чемпионат из вступления
    ch = []
    for m in re.finditer(r'([^.]*?\b(?:race|round|event)\s+(?:No\.\s*)?(\d+)\s+of\s+(\d+)[^.]*\.)', lead_p): ch.append(m.group(1).strip())
    r['champ_lead'] = ch
    r['lead'] = lead_p[-1500:] if len(lead_p) > 1500 else lead_p
    # box score
    tabs = wt.tables(text)
    box = None
    for tb in tabs:
        sec = ' / '.join(wt.section_of(text, tb['pos'])).lower()
        H = [h.lower() for h in tb['header']]
        if ('box score' in sec or 'race results' in sec or 'results' in sec or 'classification' in sec) and any('laps' in h for h in H) and any('driver' in h or h=='name' for h in H) and len(tb['rows']) >= 20:
            box = tb; break
    if box is None:
        for tb in tabs:
            H = [h.lower() for h in tb['header']]
            if any(h.endswith('laps') or h == 'laps' for h in H) and any('driver' in h or h=='name' for h in H) and any('status' in h or 'time/retired' in h or 'retired' in h for h in H) and len(tb['rows']) >= 20:
                box = tb; break
    r['box'] = None
    if box:
        H = box['header']; Hl = [h.lower() for h in H]
        def col(*names, excl=()):
            for n in names:
                for i, h in enumerate(Hl):
                    if n in h and not any(e in h for e in excl): return i
            return None
        ci = {'pos': 0, 'driver': col('driver','name'), 'laps': col('laps', excl=('led', 'lead')), 'status': col('status', 'time/retired', 'retired', 'reason'),
              'chassis': col('chassis'), 'engine': col('engine'), 'constructor': col('constructor', 'car'), 'entrant': col('entrant', 'team'),
              'grid': col('grid', 'start', excl=('status',)), 'tire': col('tire', 'tyre'), 'usac': col('usac', 'points', 'pts'), 'wdc': col('wdc'), 'winnings': col('winnings', 'prize', 'purse')}
        rows = [[wk.plain(c) for c in row] for row in box['rows']]
        rows = [x for x in rows if x and re.match(r'^\d+$', re.sub(r'\D', '', x[0]) or 'x') and len(x) >= 5]
        r['box'] = {'header': H, 'n': len(rows)}
        def g(row, k):
            i = ci.get(k); return row[i] if i is not None and i < len(row) else None
        if rows:
            w = rows[0]
            r['w'] = {k: g(w, k) for k in ci}
            laps = [int(num(g(x, 'laps')) or 0) for x in rows]
            r['box']['winner_laps'] = laps[0]
            st = [(g(x, 'status') or '') for x in rows]
            run = 0
            for x, s, l in zip(rows, st, laps):
                s2 = s.lower()
                if re.search(r'running|flagged|mph|^\+|^\d+:\d+|^-\d+ lap|^\d+ laps?$', s2) or (l == laps[0] and not re.search(r'crash|accident|engine|[a-z]{4,}', s2)): run += 1
            r['box']['running'] = run
            r['box']['statuses'] = st
            r['box']['laps'] = laps
            # новички
            r['box']['rows'] = [(x[0], g(x, 'driver'), g(x, 'laps'), g(x, 'status')) for x in rows]
    r['heads'] = [h.strip() for h in re.findall(r'^==+\s*(.*?)\s*==+\s*$', text, re.M)]
    return r

if __name__ == '__main__':
    y = int(sys.argv[1]); t = cached('en', '%d Indianapolis 500' % y)
    p = parse(y, t); 
    if p.get('box'): p['box'].pop('rows', None); p['box'].pop('statuses', None); p['box'].pop('laps', None)
    p.pop('lead', None)
    print(json.dumps(p, ensure_ascii=False, indent=1))
