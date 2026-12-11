#!/usr/bin/env python3
"""0.80, блок 12: размеры, компоновка и снимок легенды — из карточки статьи английской Википедии и поиска Commons.

Для каждой легенды из research/0.80/looks/lists/legends.tsv (без h80_), у которой нет строки в файлах помощников
(legends-part*.jsonl): статья (поле wiki) → карточка поколения, чьи годы выпуска покрывают год легенды → длина, ширина,
высота, база (мм), компоновка, кузов. Снимок: поиск Commons «<модель> <год>», файл с годом в имени в пределах ±2.
Источник каждого поля — адрес статьи или страницы файла. Чего нет — null и строка в looks-auto-not-found.tsv.
Запуск: python3 research/0.80/tools/looks_auto.py [--limit N]
"""
import json, os, re, sys, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wk

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
LOOKS = os.path.join(ROOT, 'research', '0.80', 'looks')
OUT = os.path.join(LOOKS, 'looks-auto.jsonl')
NF = os.path.join(LOOKS, 'looks-auto-not-found.tsv')

def done_ids():
    s = set()
    for fn in os.listdir(LOOKS):
        if fn.endswith('.jsonl') and fn != 'looks-auto.jsonl' and fn.startswith('legends'):
            for ln in open(os.path.join(LOOKS, fn), encoding='utf-8'):
                try:
                    r = json.loads(ln)
                    for i in r.get('ids') or []:
                        if r.get('dims') and any((r['dims'] or {}).get(k) for k in ('len', 'wb')):
                            s.add(i)
                except Exception:
                    pass
    if os.path.exists(OUT):
        for ln in open(OUT, encoding='utf-8'):
            try:
                s.update(json.loads(ln)['ids'])
            except Exception:
                pass
    return s

def mm(v):
    """'{{convert|4285|mm|in|abbr=on}}', '4,285 mm', '168.7 in' → мм (первое число)."""
    if not v:
        return None
    v = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', v, flags=re.S)
    m = re.search(r'\{\{\s*(?:convert|cvt)\s*\|\s*([\d.,]+)\s*\|\s*(mm|cm|m|in|ft)\b', v, re.I)
    if not m:
        m = re.search(r'([\d][\d.,]*)\s*(mm|cm|m|in|ft|″|")\b', wk.plain(v))
    if not m:
        return None
    x = float(m.group(1).replace(',', ''))
    u = m.group(2).lower()
    k = {'mm': 1, 'cm': 10, 'm': 1000, 'in': 25.4, 'ft': 304.8, '″': 25.4, '"': 25.4}.get(u, 1)
    r = round(x * k)
    return r if 500 < r < 15000 else None

def years(v):
    ys = [int(y) for y in re.findall(r'\b(18[89]\d|19\d\d|20\d\d)\b', wk.plain(v or ''))]
    return (min(ys), max(ys)) if ys else None

def pick_box(text, y):
    T = [f for n, f in wk.templates(text, r'Infobox automobile[^|}\n]*|Infobox[^|}\n]*')]
    if not T:
        return None
    best = None
    for f in T:
        yr = years(f.get('production') or f.get('model_years') or f.get('aka_production') or '')
        if yr and yr[0] - 1 <= y <= yr[1] + 1:
            if not best or (yr[1] - yr[0]) < best[0]:
                best = (yr[1] - yr[0], f)
    return best[1] if best else T[0]

def layout_of(f):
    t = wk.plain(f.get('layout') or '').lower()
    eng = 'rear' if 'rear-engine' in t or 'rr layout' in t else 'mid' if 'mid-engine' in t or 'mr layout' in t else 'front' if t else None
    drv = 'front' if 'front-wheel' in t or 'ff layout' in t else '4wd' if 'four-wheel' in t or 'all-wheel' in t or '4wd' in t else 'rear' if t else None
    return {'engine': eng, 'drive': drv, 'body': wk.plain(f.get('body_style') or '')[:80] or None}

def photo(name, y):
    q = re.sub(r'[«»()]', '', name)
    for qq in (f'{q} {y}', q):
        try:
            F = wk.files(qq, 12)
        except Exception:
            F = []
        for fn in F:
            if re.search(r'logo|emblem|badge|interior|engine|dashboard|\.svg$|plan|drawing|map', fn, re.I):
                continue
            ys = [int(v) for v in re.findall(r'(?<!\d)(18[89]\d|19\d\d)(?!\d)', fn)]
            words = [w for w in re.findall(r'[A-Za-z0-9]{3,}', q) if not re.fullmatch(r'\d{4}', w)]
            if words and sum(1 for w in words if w.lower() in fn.lower()) < min(2, len(words)):
                continue
            if ys and min(abs(v - y) for v in ys) <= 2:
                yy = min(ys, key=lambda v: abs(v - y))
                view = 'side' if re.search(r'side|profile|seitenansicht', fn, re.I) else 'front34' if re.search(r'front|vorne|3-4|three-quarter', fn, re.I) else 'rear34' if re.search(r'rear|back|heck', fn, re.I) else None
                return {'file': fn if fn.startswith('File:') else 'File:' + fn, 'year': yy, 'view': view,
                        'src': 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote((fn if fn.startswith('File:') else 'File:' + fn).replace(' ', '_')), 'auto': True}
    return None

def main():
    lim = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 999
    rows = [ln.rstrip('\n').split('\t') for ln in open(os.path.join(LOOKS, 'lists', 'legends.tsv'), encoding='utf-8')][1:]
    have = done_ids()
    skip = set()
    for a in sys.argv:
        if a.startswith('--skip='):
            skip |= {ln.split('\t')[0] for ln in open(a[7:], encoding='utf-8')}
    todo = [r for r in rows if not r[0].startswith('h80_') and r[0] not in have and r[0] not in skip]
    print('легенд без размеров:', len(todo))
    out = open(OUT, 'a', encoding='utf-8')
    nf = open(NF, 'a', encoding='utf-8')
    for r in todo[:lim]:
        lid, hero, src, name, y, kind, body, title = r[:8]
        y = int(y)
        rec = {'ids': [lid], 'model': name, 'y': y, 'dims': None, 'layout': None, 'photo': None, 'src': {}, 'auto': True}
        if title:
            text = wk.raw('en', title)
            if text:
                f = pick_box(text, y)
                url = 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_'))
                if f:
                    d = {k: mm(f.get(a)) for k, a in (('len', 'length'), ('wid', 'width'), ('hgt', 'height'), ('wb', 'wheelbase'))}
                    rec['dims'] = d
                    rec['layout'] = layout_of(f)
                    rec['gen'] = wk.plain(f.get('production') or '')[:60] or None
                    rec['src'] = {'dims': url, 'layout': url}
                    miss = [k for k, v in d.items() if not v]
                    if miss:
                        nf.write(f'{lid}\t{name}\t{",".join(miss)}\tнет в карточке статьи {url}\n')
                else:
                    nf.write(f'{lid}\t{name}\tdims\tв статье {url} нет карточки\n')
            else:
                nf.write(f'{lid}\t{name}\tdims\tстатьи «{title}» нет\n')
        else:
            nf.write(f'{lid}\t{name}\tdims\tу легенды нет статьи (wiki)\n')
        ph = photo(title or name, y)
        rec['photo'] = ph
        if not ph:
            nf.write(f'{lid}\t{name}\tphoto\tна Commons нет файла с годом {y}±2 в названии\n')
        out.write(json.dumps(rec, ensure_ascii=False) + '\n'); out.flush(); nf.flush()
        print(lid, (rec['dims'] or {}).get('len'), (ph or {}).get('file'))

if __name__ == '__main__':
    main()
