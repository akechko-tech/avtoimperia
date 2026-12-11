#!/usr/bin/env python3
"""Разбор статьи года (en): карточка «Infobox Grand Prix race report» и таблица Classification."""
import re, sys
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk

MONTHS = {m: i + 1 for i, m in enumerate(['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'])}
MON3 = {k[:3]: v for k, v in MONTHS.items()}

def clean(v):
    """Ячейка -> текст без флагов."""
    if v is None: return None
    v = re.sub(r'\{\{\s*(?:flagicon|flagdeco|flag icon|flagicon image)\s*\|[^{}]*\}\}', '', v, flags=re.I)
    v = re.sub(r'\[\[(?:File|Image):[^\]]*\]\]', '', v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:flag|flagcountry|flagu)\s*\|([^|{}]*)[^{}]*\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:sortname)\s*\|([^|{}]*)\|([^|{}]*)[^{}]*\}\}', r'\1 \2', v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:Tooltip|abbr)\s*\|([^|{}]*)\|[^{}]*\}\}', r'\1', v, flags=re.I)
    v = wk.plain(v)
    v = re.sub(r'\{\{[^{}]*\}\}', '', v)
    return re.sub(r'\s+', ' ', v).strip(' ;') or None

def num(s):
    if s is None: return None
    s = wk.plain(s).replace(',', '').replace(' ', ' ')
    m = re.search(r'-?\d+(?:\.\d+)?', s)
    return float(m.group(0)) if m else None

def parse_date(s, year):
    """'1 July' / '26–27 June' / 'July 1' / '30 June – 1 July' -> (from, to) ISO или (None, None)."""
    s = wk.plain(s or '').replace('–', '-').replace('—', '-').replace('&ndash;', '-')
    s = re.sub(r'\b(\d{4})\b', '', s)
    def mon(w):
        w = w.lower().strip('.')
        return MONTHS.get(w) or MON3.get(w[:3])
    m = re.search(r'(\d{1,2})\s+([A-Za-z]+)\s*-\s*(\d{1,2})\s+([A-Za-z]+)', s)
    if m and mon(m.group(2)) and mon(m.group(4)):
        return ('%s-%02d-%02d' % (year, mon(m.group(2)), int(m.group(1))), '%s-%02d-%02d' % (year, mon(m.group(4)), int(m.group(3))))
    m = re.search(r'(\d{1,2})\s*(?:-|and|&|/)\s*(\d{1,2})\s+([A-Za-z]+)', s)
    if m and mon(m.group(3)):
        return ('%s-%02d-%02d' % (year, mon(m.group(3)), int(m.group(1))), '%s-%02d-%02d' % (year, mon(m.group(3)), int(m.group(2))))
    m = re.search(r'(\d{1,2})\s+([A-Za-z]+)', s)
    if m and mon(m.group(2)):
        d = '%s-%02d-%02d' % (year, mon(m.group(2)), int(m.group(1))); return (d, d)
    m = re.search(r'([A-Za-z]+)\s+(\d{1,2})', s)
    if m and mon(m.group(1)):
        d = '%s-%02d-%02d' % (year, mon(m.group(1)), int(m.group(2))); return (d, d)
    return (None, None)

def tables(text):
    """Все вики-таблицы: [{'pos': смещение, 'head': [...], 'rows': [[ [вид, текст, атрибуты], ...]]}] (ячейки — сырой вики-текст).
    rowspan раскрывается: ячейка повторяется в следующих строках на своём месте."""
    out = []
    for m in re.finditer(r'\{\|(.*?)\n\|\}', text, re.S):
        body = m.group(1)
        rows = re.split(r'\n\|-[^\n]*', body)
        head, data = None, []
        pending = {}  # индекс столбца -> [осталось строк, ячейка]
        for r in rows:
            cells = []
            for line in r.split('\n'):
                if not line or line[0] not in '|!' or line.startswith('|+') or line.startswith('|}'):
                    if cells and line and line[0] not in '{': cells[-1][1] += '\n' + line
                    continue
                kind = line[0]
                for c in re.split(r'\|\||!!', line[1:]):
                    parts = wk._split_top(c)
                    att = ''
                    if len(parts) > 1 and re.match(r'^\s*(nowrap|(?:[\w-]+\s*=\s*("[^"]*"|\S+)\s*)+(?:nowrap)?)\s*$', parts[0]):
                        att = parts[0]; c = '|'.join(parts[1:])
                    cells.append([kind, c.strip(), att])
            if not cells: continue
            if head is None and all(c[0] == '!' for c in cells):
                head = [(clean(c[1]) or '') for c in cells]
                continue
            if head is None:
                data.append(cells); continue
            # раскрыть rowspan
            full = []; it = iter(cells); col = 0
            while True:
                if col in pending and pending[col][0] > 0:
                    pending[col][0] -= 1; full.append(list(pending[col][1])); col += 1; continue
                c = next(it, None)
                if c is None:
                    if any(k > col and v[0] > 0 for k, v in pending.items()):
                        # дальше ещё есть «висящие» столбцы, а своих ячеек нет
                        nxt = min(k for k, v in pending.items() if k > col and v[0] > 0)
                        while col < nxt: full.append(['|', '', '']); col += 1
                        continue
                    break
                ms = re.search(r'rowspan\s*=\s*"?(\d+)', c[2])
                mc = re.search(r'colspan\s*=\s*"?(\d+)', c[2])
                if ms and int(ms.group(1)) > 1: pending[col] = [int(ms.group(1)) - 1, c]
                full.append(c); col += 1
                if mc:
                    for _ in range(int(mc.group(1)) - 1): full.append(['|', '', '']); col += 1
            data.append(full)
        if head: out.append({'pos': m.start(), 'head': head, 'rows': data})
    return out

def _sec(text, pos):
    hs = re.findall(r'^==+\s*(.*?)\s*==+\s*$', text[:pos], re.M)
    return hs[-1].strip() if hs else ''

def _result_tables(text):
    """Таблицы результатов: [(раздел, таблица)] — первый столбец «Pos/Place», есть Driver и Time/Laps."""
    out = []
    for t in tables(text):
        h = [x.lower() for x in t['head']]
        if not h or not re.match(r'pos|place|rank|result|fin', h[0]): continue
        if not any('driver' in x for x in h): continue
        if not any(re.search(r'time|retire|gap|laps|status', x) for x in h): continue
        out.append((_sec(text, t['pos']), t))
    return out

def _read(t):
    h = [x.lower() for x in t['head']]
    def col(rx):
        for i, x in enumerate(h):
            if re.search(rx, x): return i
        return None
    ci = {'pos': 0, 'driver': col(r'driver'), 'car': col(r'^car|chassis|constructor|manufacturer|^make|vehicle'), 'entrant': col(r'entrant|team'),
          'laps': col(r'^laps'), 'time': col(r'time|retire|gap|status'), 'grid': col(r'^grid'), 'no': col(r'^(no\.?|#|number|car no\.?)$')}
    res = {'starters': 0, 'classified': 0, 'has_grid': ci['grid'] is not None}
    first = True; ncols = len(h); seen_s, seen_c = set(), set()
    for r in t['rows']:
        if len(r) < 3: continue
        pos = wk.plain(r[0][1]).strip(); pl = pos.lower()
        if len(r) < ncols - 1 and not re.match(r'^(\d+|ret|dns|dnq|dna|dsq|nc|dnf|wd|dnp|exc?)', pl): continue
        if re.match(r'^(dns|dna|dnq|wd|dnp|dnpq|dnc)', pl): continue
        if not pl: continue
        no = clean(r[ci['no']][1]) if ci['no'] is not None and ci['no'] < len(r) else None
        if no:
            if no not in seen_s: seen_s.add(no); res['starters'] += 1
            if re.match(r'^\d+', pl) and no not in seen_c: seen_c.add(no); res['classified'] += 1
        else:
            res['starters'] += 1
            if re.match(r'^\d+', pl): res['classified'] += 1
        if first and re.match(r'^1\b', pl):
            first = False
            def g(k):
                i = ci[k]
                return clean(r[i][1]) if i is not None and i < len(r) else None
            res['winner'] = g('driver'); res['car'] = g('car'); res['entrant'] = g('entrant'); res['laps'] = g('laps'); res['time'] = g('time'); res['grid'] = g('grid')
    return res

def _fold(x):
    import unicodedata
    x = unicodedata.normalize('NFKD', x or '')
    return ''.join(c for c in x if not unicodedata.combining(c)).lower()

def classification(text, hint=None, laps=None):
    """Итоговая таблица гонки: {'winner','car','time','laps','starters','classified','entrant','grid','has_grid','section'}.
    Если гонка шла заездами (Heat/Final) — берётся таблица раздела Final; если таблиц несколько (классы) —
    та, где победитель совпадает с победителем из карточки (hint) и/или число кругов — с карточкой (laps)."""
    import difflib
    best = None
    hs = [w for w in re.split(r'[^a-z]+', _fold(hint)) if len(w) > 3] if hint else []
    for sec, t in _result_tables(text):
        h = [x.lower() for x in t['head']]; sl = sec.lower()
        if re.search(r'qualif|practice|grid|entr', sl) and not any(re.match(r'laps', x) for x in h): continue
        if re.search(r'^heat|repechage|qualif', sl): continue
        sc = (2 if any(re.match(r'laps', x) for x in h) else 0) + (3 if re.match(r'final', sl) else 1 if re.search(r'classif|result|race', sl) else 0)
        r = _read(t)
        if hs and r.get('winner'):
            ww = re.split(r'[^a-z]+', _fold(r['winner']))
            if any(difflib.SequenceMatcher(None, a, b).ratio() >= 0.84 for a in hs for b in ww if len(b) > 3): sc += 5
        if laps and r.get('laps') and r['laps'].isdigit() and int(r['laps']) == laps: sc += 2
        if best is None or sc > best[0]: best = (sc, sec, r)
    if not best: return {}
    res = best[2]; res['section'] = best[1]
    return res

def heats(text):
    """Заезды и финал: [{'name','winner','car','laps','time','starters'}] — если в статье есть разделы Heat/Final."""
    out = []
    for sec, t in _result_tables(text):
        if re.match(r'(?i)heat|final|repechage|class\b|semi', sec):
            r = _read(t)
            if r.get('winner'): out.append({'name': sec, 'winner': r['winner'], 'car': r.get('car'), 'laps': r.get('laps'), 'time': r.get('time'), 'starters': r['starters']})
    return out if any(re.match(r'(?i)heat|class', x['name']) for x in out) else []

def infobox_race(text):
    return wk.infobox(text, r'Infobox (?:Grand Prix|motor|sports car|sportscar|WSC|Le Mans)[^|}\n]*')

if __name__ == '__main__':
    import cached
    t = cached.raw('en', sys.argv[1])
    b = infobox_race(t)
    print({k: wk.plain(v) for k, v in b.items()})
    print(classification(t))
