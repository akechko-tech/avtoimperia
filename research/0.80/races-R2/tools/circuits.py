#!/usr/bin/env python3
"""circuits.jsonl: варианты трасс R2 до 1950 года. Источники: статьи о трассах (карточка «Infobox motorsport venue»: layoutN, lengthN_km, turnsN),
ручные записи CIRC_MAN (трассы, описанные в статьях о гонках), файлы схем — из статей о трассах и карточек статей года. Только кэш."""
import re, json, sys, urllib.parse, time
from common import *
import cached, parse
TODAY = time.strftime('%Y-%m-%d')

def src(lang, title):
    return {'url': 'https://%s.wikipedia.org/wiki/%s' % (lang, urllib.parse.quote(title.replace(' ', '_'))), 'lang': lang, 'title': title, 'fetched': TODAY}

# (название записи, статья en, место, страна, местность, направление или None, источник направления)
CIRCS = [
 ('Circuit de Monaco', 'Circuit de Monaco', 'Monte Carlo / La Condamine', 'MC', 'city'),
 ('Autodromo Nazionale di Monza', 'Monza Circuit', 'Monza', 'IT', 'permanent'),
 ('Nürburgring', 'Nürburgring', 'Nürburg', 'DE', 'permanent'),
 ('Circuit de Spa-Francorchamps', 'Circuit de Spa-Francorchamps', 'Francorchamps — Malmedy — Stavelot', 'BE', 'public-roads'),
 ('Autodrome de Linas-Montlhéry', 'Autodrome de Linas-Montlhéry', 'Linas / Montlhéry', 'FR', 'permanent'),
 ('Circuit de Reims-Gueux', 'Reims-Gueux', 'Gueux (Reims)', 'FR', 'public-roads'),
 ('Circuit Bremgarten', 'Circuit Bremgarten', 'Bern', 'CH', 'public-roads'),
 ('Masaryk Circuit', 'Masaryk Circuit', 'Brno', 'CZ', 'public-roads'),
 ('Mellaha Lake', 'Mellaha Lake', 'Tripoli', 'LY', 'permanent'),
 ('Circuito Lasarte', 'Circuito Lasarte', 'Lasarte-Oria (San Sebastián)', 'ES', 'public-roads'),
 ('Silverstone Circuit', 'Silverstone Circuit', 'Silverstone', 'GB', 'airfield'),
 ('Circuit Zandvoort', 'Circuit Zandvoort', 'Zandvoort', 'NL', 'permanent'),
 ('Brooklands', 'Brooklands', 'Weybridge, Surrey', 'GB', 'oval'),
 ('Circuit de la Sarthe', 'Circuit de la Sarthe', 'Le Mans', 'FR', 'public-roads'),
 ('Donington Park', 'Donington Park', 'Castle Donington', 'GB', 'permanent'),
 ('Ards Circuit', 'Ards Circuit', 'Newtownards', 'GB', 'public-roads'),
 ('Phoenix Park', 'Phoenix Park Motor Races', 'Dublin', 'IE', 'city'),
 ('Montenero Circuit', 'Montenero Circuit', 'Livorno', 'IT', 'public-roads'),
 ('Parco del Valentino', 'Circuito del Valentino', 'Torino', 'IT', 'city'),
 ('Circuit de Dieppe', 'Circuit de Dieppe', 'Dieppe', 'FR', 'public-roads'),
 ('Autodrome de Miramas', 'Autodrome de Miramas', 'Miramas', 'FR', 'oval'),
 ('Circuit de Pau', 'Circuit de Pau-Ville', 'Pau', 'FR', 'city'),
 ('Autódromo de Sitges-Terramar', 'Autòdrom de Terramar', 'Sitges', 'ES', 'oval'),
]
try:
    from circ_manual import CIRC_MAN, DIRECTION, EXTRA_MAPS
except ImportError:
    CIRC_MAN, DIRECTION, EXTRA_MAPS = [], {}, {}

def coord(v):
    m = re.search(r'\{\{\s*coord\s*\|([^}]*)\}\}', v or '', re.I)
    if not m: return None, None
    p = [x.strip() for x in m.group(1).split('|')]
    nums = []; i = 0
    try:
        if len(p) > 3 and p[3] in ('N', 'S') or (len(p) > 2 and p[2] in ('N', 'S')) or (len(p) > 1 and p[1] in ('N', 'S')):
            def take(i):
                v = 0.0; k = 0
                while not re.match(r'^[NSEW]$', p[i]):
                    v += float(p[i]) / (60 ** k); k += 1; i += 1
                if p[i] in ('S', 'W'): v = -v
                return v, i + 1
            lat, i = take(0); lon, i = take(i)
            return round(lat, 5), round(lon, 5)
        return round(float(p[0]), 5), round(float(p[1]), 5)
    except Exception:
        return None, None

def years(name):
    """'Original Circuit (1929–1954)' -> [1929, 1954]; '(1934)' -> [1934, 1934]; несколько диапазонов — самый ранний и самый поздний."""
    ys = [int(y) for y in re.findall(r'(?<!\d)(1[89]\d\d|20\d\d)(?!\d)', name)]
    if not ys: return None
    a, b = min(ys), max(ys)
    if re.search(r'present', name): b = 9999
    return [a, b]

def from_article(name, title, place, country, terrain):
    x = cached.raw('en', title)
    if not x: return []
    b = {k.lower(): v for k, v in wk.infobox(x, r'Infobox (?:motorsport venue|motor racing venue|venue|racing circuit|stadium)[^|}\n]*').items()}
    if not b: b = {k.lower(): v for k, v in wk.infobox(x).items()}
    lat, lon = coord(b.get('coordinates') or b.get('coords') or b.get('coord') or '')
    out = []
    files = sorted(set(f.strip().replace('File:', '').replace('Image:', '') for f in re.findall(r'(?:File:|Image:)([^|\n\[\]{}=]*?\.(?:svg|png|jpg|jpeg|gif))', x, re.I)))
    gal = re.findall(r'\n\s*(?:File:|Image:)?([^|\n\[\]{}=]*?\.(?:svg|png|jpg|jpeg|gif))\s*\|([^\n]*)', x, re.I)
    for k, v in b.items():
        m = re.match(r'layout(\d*)$', k)
        if not m: continue
        n = m.group(1); lay = wk.plain(v); yr = years(lay)
        if not yr or yr[0] > 1949: continue
        L = parse.num(b.get('length%s_km' % n)); T = parse.num(b.get('turns%s' % n))
        rec = {'circuit': name, 'place': place, 'country': country, 'variant': lay, 'years': yr, 'lap_km': L, 'direction': DIRECTION.get((name, lay)) or DIRECTION.get(name),
               'lat': lat, 'lon': lon, 'corners': None, 'turns': int(T) if T else None, 'changes': (re.search(r'\)\s*\(([^)]*)\)\s*$', lay).group(1) if re.search(r'\)\s*\(([^)]*)\)\s*$', lay) else None),
               'surface': wk.plain(b.get('surface%s' % n, '')) or None, 'banking': wk.plain(b.get('banking%s' % n, '')) or None,
               'maps': [], 'terrain': terrain, 'elev_m': {'min': None, 'max': None}, 'sources': [src('en', title)]}
        # карты: файлы статьи, в имени или подписи которых есть год из диапазона варианта
        for f in files:
            fy = [int(y) for y in re.findall(r'(?<!\d)(19\d\d|20\d\d)(?!\d)', f)]
            if fy and re.search(r'circuit|layout|track|map|course|ring|schleife|autodrom|plan', f, re.I) and any(yr[0] <= y <= yr[1] for y in fy[:1]):
                rec['maps'].append({'commons': 'File:' + f, 'what': 'файл из статьи о трассе; год в названии файла: ' + ', '.join(map(str, fy))})
        for f, cap in gal:
            f = f.strip(); cap = wk.plain(cap)
            cy = years(cap)
            if cy and cy[0] <= yr[1] and cy[1] >= yr[0] and not any(mm['commons'] == 'File:' + f for mm in rec['maps']) and cy[0] <= 1949:
                rec['maps'].append({'commons': 'File:' + f, 'what': 'подпись в статье: ' + cap[:120]})
        for mm in EXTRA_MAPS.get((name, lay), []) + EXTRA_MAPS.get(name, []):
            if mm not in rec['maps']: rec['maps'].append(mm)
        out.append(rec)
    return out

def main():
    recs = []
    for c in CIRCS:
        recs += from_article(*c)
    for r in CIRC_MAN:
        r = dict(r); r['sources'] = [src(*s) for s in r['sources']]
        for k, dv in (('lat', None), ('lon', None), ('corners', None), ('changes', None), ('maps', []), ('elev_m', {'min': None, 'max': None}), ('direction', None)):
            r.setdefault(k, dv)
        recs.append(r)
    recs.sort(key=lambda r: (r['circuit'], r['years'][0] if r.get('years') else 0))
    with open(BASE + '/circuits.jsonl', 'w', encoding='utf-8') as f:
        for r in recs: f.write(json.dumps(r, ensure_ascii=False) + '\n')
    print(len(recs), 'circuit variants;', len(set(r['circuit'] for r in recs)), 'circuits; with maps:', sum(1 for r in recs if r['maps']), '; with direction:', sum(1 for r in recs if r['direction']))
    return recs

if __name__ == '__main__':
    for r in main():
        print(' ', r['circuit'], '|', r['variant'], '|', r['years'], '|', r['lap_km'], '|', r['direction'], '|', [m['commons'] for m in r['maps']][:4])
