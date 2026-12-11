#!/usr/bin/env python3
"""Разбор статьи о Гран-при (en): карточка «Infobox Grand Prix race report», таблица гонки, заявки, вводная фраза."""
import re, sys, os
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools')
import wk

MONTHS = {m: i + 1 for i, m in enumerate(['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'])}


def clean(v):
    v = v or ''
    v = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', v, flags=re.S)
    v = re.sub(r'\{\{(?:efn|sfn|refn|ref|note|#tag:ref)[^{}]*(?:\{\{[^{}]*\}\}[^{}]*)*\}\}', '', v, flags=re.I | re.S)
    v = re.sub(r'\{\{abbr\|([^|}]*)\|[^}]*\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{(?:tooltip|H:title)\|([^|}]*)\|[^}]*\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{(?:flagicon|flagicon image|flag icon)\|[^}]*\}\}', '', v, flags=re.I)
    v = re.sub(r'\{\{(?:nowrap|small|nobr)\|((?:[^{}]|\{\{[^{}]*\}\})*)\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{sup\|[^}]*\}\}|<sup>.*?</sup>', '', v, flags=re.I | re.S)
    v = re.sub(r'\{\{(?:dagger|ref label|double-dagger|ddagger|ref)[^}]*\}\}', '', v, flags=re.I)
    v = wk.plain(v)
    v = v.replace(' ', ' ').replace('&nbsp;', ' ')
    return re.sub(r'\s+', ' ', v).strip(" ;,")


def num(v):
    v = clean(v).replace(',', '')
    m = re.search(r'-?\d+(?:\.\d+)?', v)
    return float(m.group(0)) if m else None


def conv(v, unit='km'):
    """Число километров из поля вида {{convert|4.649|km|mi}} или '4.649 km'."""
    if not v:
        return None
    m = re.search(r'\{\{(?:convert|cvt)\|([\d.,]+)\|(km|mi|m)\b', v, re.I)
    if m:
        x = float(m.group(1).replace(',', ''))
        u = m.group(2).lower()
        return round(x * 1.609344, 3) if u == 'mi' else (x / 1000 if u == 'm' else x)
    m = re.search(r'([\d.,]+)\s*km', clean(v))
    if m:
        return float(m.group(1).replace(',', ''))
    return None


def parse_date(box, year):
    """(from, to) ISO. Поля Date ('22 May'), Fulldate/Full_date."""
    for k in ('Fulldate', 'Full_date', 'fulldate'):
        v = box.get(k, '')
        m = re.search(r'\{\{Start date\|(\d{4})\|(\d{1,2})\|(\d{1,2})', v, re.I)
        if m:
            d = '%04d-%02d-%02d' % tuple(int(x) for x in m.groups())
            return d, d
        m = re.search(r'([A-Z][a-z]+) (\d{1,2}), (\d{4})', v) or None
        if m and m.group(1).lower() in MONTHS:
            d = '%04d-%02d-%02d' % (int(m.group(3)), MONTHS[m.group(1).lower()], int(m.group(2)))
            return d, d
        m = re.search(r'(\d{1,2}) ([A-Z][a-z]+) (\d{4})', v)
        if m and m.group(2).lower() in MONTHS:
            d = '%04d-%02d-%02d' % (int(m.group(3)), MONTHS[m.group(2).lower()], int(m.group(1)))
            return d, d
    v = clean(box.get('Date') or box.get('date') or '')
    m = re.search(r'(\d{1,2})(?:\s*[–\-/]\s*(\d{1,2}))?\s+([A-Za-z]+)', v)
    if m and m.group(3).lower() in MONTHS:
        mo = MONTHS[m.group(3).lower()]
        a = '%04d-%02d-%02d' % (year, mo, int(m.group(1)))
        b = '%04d-%02d-%02d' % (year, mo, int(m.group(2) or m.group(1)))
        return a, b
    m = re.search(r'([A-Za-z]+)\s+(\d{1,2})', v)
    if m and m.group(1).lower() in MONTHS:
        d = '%04d-%02d-%02d' % (year, MONTHS[m.group(1).lower()], int(m.group(2)))
        return d, d
    return None, None


def tables(text):
    """Все вики-таблицы: [(позиция, [строки], заголовки)], строка — список ячеек (чистый текст)."""
    out = []
    for m in re.finditer(r'\{\|.*?\n\|\}', text, re.S):
        body = m.group(0)
        rows = []
        for chunk in re.split(r'\n\|-[^\n]*', body):
            cells = []
            for line in chunk.split('\n'):
                if line.startswith('{|') or line.startswith('|}') or line.startswith('|+'):
                    continue
                if line.startswith('!') or line.startswith('|'):
                    head = line.startswith('!')
                    parts = re.split(r'\|\||!!', line[1:])
                    for p in parts:
                        # атрибуты ячейки: "align=center| 3"
                        segs = wk._split_top(p)
                        if len(segs) > 1 and re.search(r'(style|align|colspan|rowspan|class|scope|width|bgcolor|data-sort-value|nowrap)\s*=?', segs[0], re.I):
                            p = '|'.join(segs[1:])
                        cells.append(('!' if head else '') + p.strip())
                elif cells:
                    cells[-1] += '\n' + line
            if cells:
                rows.append(cells)
        out.append((m.start(), rows))
    return out


def race_table(text):
    """Таблица результатов гонки: строки после заголовка с 'Laps' и 'Time/Retired'."""
    best = None
    for pos, rows in tables(text):
        for i, r in enumerate(rows[:3]):
            h = [clean(c.lstrip('!')).lower() for c in r]
            if 'laps' in h and any('time' in x or 'retired' in x for x in h) and any(x.startswith('driver') for x in h):
                best = (h, rows[i + 1:])
                break
    return best


def col(h, *names):
    for n in names:
        for i, x in enumerate(h):
            if x.startswith(n):
                return i
    return None


def race_result(text):
    """Из таблицы гонки: победитель, конструктор, время, стартовало, классифицировано."""
    rt = race_table(text)
    if not rt:
        return None
    h, rows = rt
    ip, idr, ic, il, it, ig = col(h, 'pos'), col(h, 'driver'), col(h, 'constructor', 'car', 'entrant'), col(h, 'laps'), col(h, 'time'), col(h, 'grid')
    res = {'starters': 0, 'classified': 0, 'not_started': 0, 'rows': 0}
    first = None
    for r in rows:
        c = [clean(x.lstrip('!')) for x in r]
        if len(c) < max(x for x in (ip, idr, il, it) if x is not None) + 1:
            continue
        p = c[ip] if ip is not None else ''
        pl = p.lower()
        res['rows'] += 1
        if re.match(r'^\d+', p):
            res['classified'] += 1
            res['starters'] += 1
            if first is None:
                first = c
        elif pl.startswith(('ret', 'nc', 'dsq', 'dq', 'ex', 'acc', 'dnf', 'disq')):
            res['starters'] += 1
        elif pl.startswith(('dns', 'dnq', 'dna', 'dnp', 'dnpq', 'wd', 'exc', 'ep', 'dnpr', 'pq')):
            res['not_started'] += 1
        else:
            res.setdefault('odd', []).append(p)
    if first:
        res['winner'] = re.sub(r'\s*;\s*', ' / ', first[idr])
        res['constructor'] = first[ic] if ic is not None else None
        res['time'] = first[it] if it is not None else None
        res['laps'] = first[il] if il is not None else None
        res['grid'] = first[ig] if ig is not None and ig < len(first) else None
    return res


def entry_car(text, winner):
    """Модель машины победителя из таблицы заявок (столбец Chassis/Car), если такая таблица есть."""
    if not winner:
        return None, None
    w = winner.split(' / ')[0].strip()
    last = w.split()[-1]
    for pos, rows in tables(text):
        hdr = None
        for i, r in enumerate(rows[:2]):
            h = [clean(c.lstrip('!')).lower() for c in r]
            if any(x.startswith('chassis') or x == 'car' for x in h) and any(x.startswith('driver') for x in h):
                hdr = (h, i)
                break
        if not hdr:
            continue
        h, i = hdr
        ich = col(h, 'chassis', 'car')
        ien = col(h, 'engine')
        idr = col(h, 'driver')
        n = len(h)
        prev = [None] * n
        for r in rows[i + 1:]:
            c = [clean(x.lstrip('!')) for x in r]
            # строки с rowspan короче — выравниваем справа налево нельзя надёжно; берём только полные строки
            if len(c) == n:
                prev = c
                if last in c[idr]:
                    return c[ich], (c[ien] if ien is not None else None)
    return None, None


def strip_template(text, name_re):
    """Текст без первого шаблона с именем name_re (по балансу скобок)."""
    m = re.search(r'\{\{\s*(?:' + name_re + r')', text, re.I)
    if not m:
        return text
    i, d = m.end(), 1
    while i < len(text) and d > 0:
        two = text[i:i + 2]
        if two == '{{':
            d += 1; i += 2
        elif two == '}}':
            d -= 1; i += 2
        else:
            i += 1
    return text[:m.start()] + text[i:]


def lead_text(text):
    """Вводная часть статьи без карточки, картинок и служебных шаблонов (чистый текст)."""
    lead = strip_template(text, r'Infobox[^|}\n]*').split('\n==', 1)[0]
    lead = re.sub(r'\[\[(?:File|Image):(?:[^\[\]]|\[\[[^\]]*\]\])*\]\]', '', lead)
    lead = re.sub(r'\{\{(?:short description|Use [^}]*|Coord|As of|about|for|redirect|distinguish|F1 race report)[^{}]*\}\}', '', lead, flags=re.I)
    return clean(lead)


def lead_round(text):
    """Этап чемпионата из вводной части: (round, of, фраза)."""
    lead = lead_text(text)
    ORD = {'first': 1, 'second': 2, 'third': 3, 'fourth': 4, 'fifth': 5, 'sixth': 6, 'seventh': 7, 'eighth': 8, 'ninth': 9, 'tenth': 10, 'eleventh': 11,
           'twelfth': 12, 'thirteenth': 13, 'fourteenth': 14, 'fifteenth': 15, 'sixteenth': 16, 'seventeenth': 17, 'opening': 1}
    CARD = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'eleven': 11, 'twelve': 12,
            'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17}

    def n(w):
        w = (w or '').lower()
        if w.isdigit():
            return int(w)
        w = re.sub(r'(st|nd|rd|th)$', '', w) if re.match(r'^\d+(st|nd|rd|th)$', w) else w
        if w.isdigit():
            return int(w)
        return ORD.get(w) or CARD.get(w)
    for m in re.finditer(r'(?:race|round) (\w+) of (\w+)', lead):
        if n(m.group(1)) and n(m.group(2)):
            return n(m.group(1)), n(m.group(2)), m.group(0)
    m = re.search(r'the (\w+)(?: and (?:final|last))? of (\w+) (?:races|rounds)', lead)
    if m and (n(m.group(1)) or m.group(1) in ('last', 'final')) and n(m.group(2)):
        return (n(m.group(1)) or n(m.group(2))), n(m.group(2)), m.group(0)
    m = re.search(r'the (\w+)(?: and (?:final|last|penultimate))? (?:race|round|Grand Prix) (?:of|in) (?:both )?the', lead)
    if m and n(m.group(1)):
        return n(m.group(1)), None, m.group(0)
    return None, None, None


def parse_article(text, year):
    box = wk.infobox(text, r'Infobox Grand Prix race report')
    o = {'box': bool(box)}
    if not box:
        return o
    o['type'] = clean(box.get('Type'))
    o['official'] = clean(box.get('Official name')) or None
    o['date'] = parse_date(box, year)
    loc = box.get('Location', '')
    parts = [clean(p) for p in re.split(r'<br\s*/?>', loc) if clean(p)]
    if len(parts) == 1 and ',' in parts[0]:
        a, b = parts[0].split(',', 1)
        parts = [a.strip(), b.strip()]
    o['location'] = parts
    lk = re.findall(r'\[\[([^\]|#]+)', loc)
    o['location_links'] = lk
    o['course'] = clean(box.get('Course')) or None
    o['lap_km'] = num(box.get('Course_km')) if box.get('Course_km', '').strip() else conv(box.get('Course_length'))
    o['laps'] = int(num(box['Distance_laps'])) if num(box.get('Distance_laps')) is not None else None
    o['heats'] = None
    mh = re.match(r'^\s*(\d+)\s*[x×]\s*(\d+)', clean(box.get('Distance_laps')))
    if mh:
        o['heats'] = (int(mh.group(1)), int(mh.group(2)))
        o['laps'] = int(mh.group(1)) * int(mh.group(2))
    o['dist_km'] = num(box.get('Distance_km')) if box.get('Distance_km', '').strip() else conv(box.get('Distance_length'))
    o['weather'] = clean(box.get('Weather')) or None
    o['attendance'] = clean(box.get('Attendance')) or None
    o['image'] = clean(box.get('Image')) or None
    o['caption'] = clean(box.get('Caption')) or None
    o['description'] = clean(box.get('Description')) or None
    for k in ('Pole', 'Fast', 'First', 'Second', 'Third'):
        ds = [clean(box.get(k + '_Driver' + s)) for s in ('', '2', '3', '4', '5', '6', '7') if clean(box.get(k + '_Driver' + s))]
        o[k.lower()] = ' / '.join(ds) or None
        o[k.lower() + '_team'] = clean(box.get(k + '_Team')) or None
    o['pole_time'] = clean(box.get('Pole_Time')) or None
    o['fast_time'] = clean(box.get('Fast_Time')) or None
    o['fast_lap'] = clean(box.get('Fast_Lap')) or None
    o['race_no'] = clean(box.get('Race_No')) or None
    o['season_no'] = clean(box.get('Season_No')) or None
    o['prev'] = clean(box.get('Previous_round')) or None
    o['next'] = clean(box.get('Next_round')) or None
    o['res'] = race_result(text)
    o['round'] = lead_round(text)
    w = (o['res'] or {}).get('winner') or o['first']
    o['car'], o['engine'] = entry_car(text, w)
    lead = lead_text(text)
    o['lead'] = lead[:900]
    return o


if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import pages, titles, json
    for t in sys.argv[1:]:
        x, s = pages.get('en', t)
        print(json.dumps(parse_article(x, int(t[:4])), ensure_ascii=False, indent=1))
