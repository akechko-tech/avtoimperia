#!/usr/bin/env python3
"""circuits.jsonl: варианты трасс R2 до 1950 года. Только кэш wk.
1) статьи о трассах (карточка «Motorsport venue»: layoutN, lengthN_km, turnsN);
2) ручные записи circ_manual.CIRC_MAN (трассы, описанные в статьях о гонках);
3) трассы без своей статьи — по карточкам статей года (длина круга и файл схемы), помечены «по статье о гонке»;
4) файлы схем: галереи статей о трассах и поле Image карточек статей года."""
import re, json, sys, urllib.parse, time
from common import *
import cached, parse
from venues import VENUES
TODAY = time.strftime('%Y-%m-%d')

def src(lang, title):
    return {'url': 'https://%s.wikipedia.org/wiki/%s' % (lang, urllib.parse.quote(title.replace(' ', '_'))), 'lang': lang, 'title': title, 'fetched': TODAY}

# (название записи, статья en, место, страна, местность)
CIRCS = [
 ('Circuit de Monaco', 'Circuit de Monaco', 'Monte Carlo / La Condamine', 'MC', 'city'),
 ('Autodromo Nazionale di Monza', 'Monza Circuit', 'Monza', 'IT', 'permanent'),
 ('Nürburgring', 'Nürburgring', 'Nürburg', 'DE', 'permanent'),
 ('Circuit de Spa-Francorchamps', 'Circuit de Spa-Francorchamps', 'Francorchamps — Malmedy — Stavelot', 'BE', 'public-roads'),
 ('Autodrome de Linas-Montlhéry', 'Autodrome de Linas-Montlhéry', 'Montlhéry', 'FR', 'permanent'),
 ('Circuit de Reims-Gueux', 'Reims-Gueux', 'Gueux (Reims)', 'FR', 'public-roads'),
 ('Circuit Bremgarten', 'Circuit Bremgarten', 'Bern', 'CH', 'public-roads'),
 ('Masaryk Circuit', 'Masaryk Circuit', 'Brno', 'CZ', 'public-roads'),
 ('Circuito Lasarte', 'Circuito Lasarte', 'Lasarte-Oria (San Sebastián)', 'ES', 'public-roads'),
 ('Silverstone Circuit', 'Silverstone Circuit', 'Silverstone', 'GB', 'airfield'),
 ('Circuit Zandvoort', 'Circuit Zandvoort', 'Zandvoort', 'NL', 'permanent'),
 ('Brooklands', 'Brooklands', 'Weybridge, Surrey', 'GB', 'oval'),
 ('Circuit de la Sarthe', 'Circuit de la Sarthe', 'Le Mans', 'FR', 'public-roads'),
 ('Donington Park', 'Donington Park', 'Castle Donington', 'GB', 'permanent'),
 ('Ards Circuit', 'Ards Circuit', 'Newtownards', 'GB', 'public-roads'),
 ('Montenero Circuit', 'Montenero Circuit', 'Livorno', 'IT', 'public-roads'),
 ('Circuit de Dieppe', 'Circuit de Dieppe', 'Dieppe', 'FR', 'public-roads'),
 ('Autodrome de Miramas', 'Autodrome de Miramas', 'Miramas', 'FR', 'oval'),
 ('Circuit de Pau', 'Circuit de Pau-Ville', 'Pau', 'FR', 'city'),
 ('Autódromo de Sitges-Terramar', 'Autòdrom de Terramar', 'Sitges', 'ES', 'oval'),
 ('Isle of Man Mountain Circuit', 'Snaefell Mountain Course', 'Isle of Man', 'IM', 'public-roads'),
 ('Circuito del Mugello', 'Mugello Circuit', 'Scarperia', 'IT', 'public-roads'),
 ('Parco del Valentino', 'Parco del Valentino', 'Torino', 'IT', 'city'),
]
try:
    from circ_manual import CIRC_MAN, DIRECTION, EXTRA_MAPS, CORNERS, TERRAIN, DIR_SRC, COUNTRY
except ImportError:
    CIRC_MAN, DIRECTION, EXTRA_MAPS, CORNERS, TERRAIN, DIR_SRC, COUNTRY = [], {}, {}, {}, {}, {}, {}

def coord(v):
    m = re.search(r'\{\{\s*coord\s*\|([^}]*)\}\}', v or '', re.I)
    if not m: return None, None
    p = [x.strip() for x in m.group(1).split('|')]
    try:
        if any(q in ('N', 'S') for q in p[:4]):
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
    ys = [int(y) for y in re.findall(r'(?<!\d)(1[89]\d\d|20\d\d)(?!\d)', name)]
    if not ys: return None
    a, b = min(ys), max(ys)
    if re.search(r'present', name): b = 9999
    return [a, b]

def race_article(r):
    for p in PAT[r['id']]:
        t = p.format(y=r['year']); x = cached.raw('en', t)
        if x and r['year'] in x[:3000]: return t, x
    return '', ''

def race_facts():
    """По каждому заезду: трасса (venues.py), длина круга и картинка из карточки статьи года."""
    out = []
    for r in rows():
        y = int(r['year']); cname = None
        for rx_id, y0, y1, cn in VENUES:
            if re.fullmatch(rx_id, r['id']) and y0 <= y <= y1: cname = cn; break
        t, x = race_article(r)
        b = {k.lower(): v for k, v in parse.infobox_race(x).items()} if x else {}
        lap = parse.num(b.get('course_km')) if b.get('course_km') and '&' not in b['course_km'] else None
        img = re.sub(r'^(File|Image):', '', wk.plain(b.get('image', '')).strip())
        img = urllib.parse.unquote(img).replace('_', ' ')
        ismap = bool(img) and not re.search(r'bauche', img) and (re.search(r'\.(svg|png)$', img, re.I) or re.search(r'layout|track|circuit|map', img, re.I)) and not re.search(r'poster|premio|coureurs|winner|vainqueur', img, re.I)
        out.append({'key': r['key'], 'year': y, 'circuit': cname, 'lap': lap, 'img': img if ismap else None, 'title': t, 'loc': parse.clean(b.get('location')) if b.get('location') else None})
    return out

def from_article(name, title, place, country, terrain, facts):
    x = cached.raw('en', title)
    if not x: return []
    T = wk.templates(x, r'(?:Infobox )?[Mm]otorsport venue|Infobox (?:motor racing venue|venue|racing circuit)[^|}\n]*')
    b = {k.lower(): v for k, v in (T[0][1] if T else wk.infobox(x)).items()}
    lat, lon = coord(b.get('coordinates') or b.get('coords') or b.get('coord') or '')
    opened = years(wk.plain(b.get('opened', '')) or '') or [None]
    out = []
    gal = [(urllib.parse.unquote(f.strip()).replace('_', ' '), wk.plain(cap)) for f, cap in re.findall(r'(?:File:|Image:|\n)\s*([^|\n\[\]{}=:]*?\.(?:svg|png|jpg|jpeg|gif))\s*\|([^\n]*)', x, re.I)]
    names = sorted(set(urllib.parse.unquote(f.strip()).replace('_', ' ') for f in re.findall(r'(?:File:|Image:)\s*([^|\n\[\]{}=]*?\.(?:svg|png|jpg|jpeg|gif))', x, re.I)))
    mine = [f for f in facts if f['circuit'] == name]
    lays = []
    for k, v in b.items():
        m = re.match(r'layout(\d*)$', k)
        if m: lays.append((m.group(1), wk.plain(v)))
    for n, lay in lays:
        yr = years(lay); L = parse.num(b.get('length%s_km' % n)); T_ = parse.num(b.get('turns%s' % n)); note = None
        if not yr:
            # вариант без годов в карточке: берём, только если на нём шли наши гонки (длина круга совпадает в пределах 3 %)
            ys = sorted(f['year'] for f in mine if f['lap'] and L and abs(f['lap'] - L) / L <= 0.03)
            if not ys: continue
            yr = [ys[0], ys[-1]]; note = 'годы — по гонкам списка R2 с такой длиной круга (в карточке статьи о трассе годов нет)'
        if yr[0] > 1949: continue
        words = [w for w in re.findall(r'[A-Za-zÀ-ÿ]+', lay.split('(')[0]) if len(w) > 4]
        rec = {'circuit': name, 'place': place, 'country': country, 'variant': lay, 'years': yr, 'years_note': note, 'lap_km': L,
               'direction': DIRECTION.get((name, lay)) or DIRECTION.get(name), 'direction_note': (DIRECTION.get((name, lay, 'note')) or DIRECTION.get((name, 'note'))),
               'lat': lat, 'lon': lon, 'corners': CORNERS.get((name, lay)) or CORNERS.get(name), 'turns': int(T_) if T_ else None,
               'changes': (re.search(r'\)\s*\(([^)]*)\)\s*$', lay).group(1) if re.search(r'\)\s*\(([^)]*)\)\s*$', lay) else None),
               'surface': wk.plain(b.get('surface%s' % n, '')) or None, 'banking': wk.plain(b.get('banking%s' % n, '')) or None,
               'maps': [], 'terrain': TERRAIN.get((name, lay)) or terrain, 'elev_m': {'min': None, 'max': None}, 'sources': [src('en', title)]}
        same_start = [l for _, l in lays if (years(l) or [0])[0] == yr[0]]
        for f, cap in gal:
            if not re.search(r'circuit|layout|map|track|config|course|schleife|variation|original|strecke|okruh|openstreetmap', f + ' ' + cap, re.I): continue
            cy = years(cap) or years(f)
            if not cy or cy[0] > 1949: continue
            ok = cy[0] == yr[0] or (cy[0] <= yr[0] and cy[1] >= yr[1])
            if ok and len(same_start) > 1 and words and not any(w.lower() in (f + ' ' + cap).lower() for w in words): ok = False
            if ok and not any(mm['commons'] == 'File:' + f for mm in rec['maps']):
                rec['maps'].append({'commons': 'File:' + f, 'what': 'из статьи о трассе; подпись: ' + (cap[:110] or '—')})
        for f in names:
            fy = years(f)
            if fy and fy[0] <= 1949 and re.search(r'circuit|layout|track|map|course|ring|schleife', f, re.I) and fy[0] <= yr[1] and fy[1] >= yr[0] and len(same_start) == 1:
                if not any(mm['commons'] == 'File:' + f for mm in rec['maps']):
                    rec['maps'].append({'commons': 'File:' + f, 'what': 'из статьи о трассе; годы в названии файла: ' + '–'.join(map(str, sorted(set(fy))))})
        out.append(rec)
    return out

def main():
    facts = race_facts()
    recs = []
    for c in CIRCS:
        recs += from_article(*c, facts)
    for r in CIRC_MAN:
        r = dict(r); r['sources'] = [src(*s) for s in r['sources']]
        for k, dv in (('lat', None), ('lon', None), ('corners', None), ('changes', None), ('maps', []), ('elev_m', {'min': None, 'max': None}), ('direction', None), ('turns', None)):
            r.setdefault(k, dv)
        recs.append(r)
    # трассы без записи — по карточкам статей года
    auto = {}
    for f in facts:
        if not f['circuit'] or not f['lap']: continue
        cov = [c for c in recs if c['circuit'] == f['circuit'] and c['years'][0] <= f['year'] <= c['years'][1]]
        if cov: continue
        auto.setdefault((f['circuit'], f['lap']), []).append(f)
    for (cn, lap), fs in auto.items():
        ys = sorted(f['year'] for f in fs)
        vname = 'по статьям о гонках %s: круг %s км' % ('–'.join(map(str, sorted(set([ys[0], ys[-1]])))), ('%g' % lap).replace('.', ','))
        rec = {'circuit': cn, 'place': fs[0]['loc'], 'country': None, 'variant': vname,
               'years': [ys[0], ys[-1]], 'years_note': 'годы — по гонкам списка R2; своей статьи о трассе не загружено', 'lap_km': lap, 'direction': DIRECTION.get((cn, vname)) or DIRECTION.get(cn), 'direction_note': DIRECTION.get((cn, vname, 'note')) or DIRECTION.get((cn, 'note')),
               'lat': None, 'lon': None, 'corners': CORNERS.get((cn, vname)) or CORNERS.get(cn), 'turns': None, 'changes': None, 'maps': [], 'terrain': TERRAIN.get(cn), 'elev_m': {'min': None, 'max': None},
               'sources': [src('en', t) for t in sorted(set(f['title'] for f in fs))]}
        recs.append(rec)
    # картинки из карточек статей года — к варианту этого года
    for f in facts:
        if not f['img'] or not f['circuit']: continue
        cov = [c for c in recs if c['circuit'] == f['circuit'] and c['years'][0] <= f['year'] <= c['years'][1]]
        if not cov: continue
        c = min(cov, key=lambda c: abs((c.get('lap_km') or 0) - f['lap'])) if f['lap'] else (cov[0] if len(cov) == 1 else None)
        if c is None: continue
        iy = years(f['img'])
        if iy and (iy[0] > c['years'][1] or (iy[1] < c['years'][0] and iy[0] != iy[1])):
            c.setdefault('maps_rejected', [])
            if 'File:' + f['img'] not in [x['file'] for x in c['maps_rejected']]: c['maps_rejected'].append({'file': 'File:' + f['img'], 'why': 'стоит в карточке статьи «%s», но годы в названии файла не относятся к этому варианту' % f['title']})
            continue
        mm = [m for m in c['maps'] if m['commons'] == 'File:' + f['img']]
        if mm:
            if 'в карточке статьи' not in mm[0]['what']: mm[0]['what'] += '; также в карточке статьи «%s»' % f['title']
        else: c['maps'].append({'commons': 'File:' + f['img'], 'what': 'в карточке статьи «%s»' % f['title']})
    for c in recs:
        for mm in EXTRA_MAPS.get((c['circuit'], c['variant']), []) + EXTRA_MAPS.get(c['circuit'], []):
            if not any(m['commons'] == mm['commons'] for m in c['maps']): c['maps'].append(mm)
    for c in recs:
        if not c.get('country') and COUNTRY.get(c['circuit']): c['country'] = COUNTRY[c['circuit']]; c['country_note'] = 'страна — по карточке статьи о гонке (поле Country) или по месту'
        ds = DIR_SRC.get((c['circuit'], c['variant'])) or DIR_SRC.get(c['circuit'])
        if ds and c.get('direction') and not any(x['title'] == ds[1] and x['lang'] == ds[0] for x in c['sources']): c['sources'].append(src(*ds))
        if c.get('direction') and not c.get('direction_note'):
            c['direction_note'] = DIRECTION.get((c['circuit'], c['variant'], 'note')) or DIRECTION.get((c['circuit'], 'note'))
    recs.sort(key=lambda r: (r['circuit'], r['years'][0], r['lap_km'] or 0))
    with open(BASE + '/circuits.jsonl', 'w', encoding='utf-8') as fo:
        for r in recs: fo.write(json.dumps(r, ensure_ascii=False) + '\n')
    sys.stderr.write('%d circuit variants; %d circuits; with maps: %d; with direction: %d\n' % (len(recs), len(set(r['circuit'] for r in recs)), sum(1 for r in recs if r['maps']), sum(1 for r in recs if r['direction'])))
    return recs

if __name__ == '__main__':
    R_ = main()
    if len(sys.argv) > 1:
        for r in R_:
            print(' ', r['circuit'], '|', r['variant'][:60], '|', r['years'], '|', r['lap_km'], '|', r['direction'], '|', [m['commons'][5:] for m in r['maps']][:5])
