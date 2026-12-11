#!/usr/bin/env python3
"""Сборка circuits.jsonl: варианты схем трасс R1 из статей о трассах (карточка «Infobox motorsport venue», таблица «Layout history»),
списка «List of Formula One circuits» и карточек статей о гонках (файл схемы года). Сети не касается (берёт кэш)."""
import collections, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pages, parse, titles, tables_hand as H
from parse import clean
import wk

TERRAIN = {'Street circuit': 'city', 'Race circuit': 'permanent', 'Road circuit': 'public-roads'}


def years_of(s):
    """Все диапазоны лет из строки: [(a, b)], b=None — «по сей день»."""
    out = []
    for m in re.finditer(r'(\d{4})\s*(?:[–\-—]|to)\s*(?:[A-Z][a-z]+ )?(\d{4}|present|Present)|(?<![\d.])(\d{4})(?![\d.])', s):
        if m.group(1):
            out.append((int(m.group(1)), None if m.group(2).lower() == 'present' else int(m.group(2))))
        elif 1890 < int(m.group(3)) < 2030:
            out.append((int(m.group(3)), int(m.group(3))))
    return out


def coords(box, text):
    v = box.get('coordinates') or box.get('coords') or ''
    m = re.search(r'\{\{coord\|([^}]*)\}\}', v or text[:3000], re.I)
    if not m:
        return None, None
    p = [x.strip() for x in m.group(1).split('|')]
    try:
        if len(p) >= 8 and p[3] in 'NS' and p[7] in 'EW':
            lat = float(p[0]) + float(p[1]) / 60 + float(p[2]) / 3600
            lon = float(p[4]) + float(p[5]) / 60 + float(p[6]) / 3600
            return round(lat * (-1 if p[3] == 'S' else 1), 5), round(lon * (-1 if p[7] == 'W' else 1), 5)
        if len(p) >= 6 and p[2] in 'NS' and p[5] in 'EW':
            lat = float(p[0]) + float(p[1]) / 60
            lon = float(p[3]) + float(p[4]) / 60
            return round(lat * (-1 if p[2] == 'S' else 1), 5), round(lon * (-1 if p[5] == 'W' else 1), 5)
        if len(p) >= 4 and p[1] in 'NS' and p[3] in 'EW':
            return round(float(p[0]) * (-1 if p[1] == 'S' else 1), 5), round(float(p[2]) * (-1 if p[3] == 'W' else 1), 5)
        return round(float(p[0]), 5), round(float(p[1]), 5)
    except (ValueError, IndexError):
        return None, None


def layouts(box):
    out = []
    for n in [''] + [str(i) for i in range(2, 30)]:
        name = box.get('layout' + n)
        if not name or not clean(name):
            continue
        km = box.get('length%s_km' % n) or box.get('length_km' if not n else '')
        nm = clean(name)
        yrs = years_of(nm)
        par = re.findall(r'\(([^()]*)\)', nm)
        changes = '; '.join(p for p in par if not re.match(r'^[\d\s,–\-—&;]*(present)?( & )?[\d\s,–\-—&;]*$', p, re.I)) or None
        out.append({'name': nm, 'years': yrs, 'lap_km': parse.num(km) if km and clean(km) else None, 'turns': clean(box.get('turns' + n)) or None, 'changes': changes})
    return out


def history_maps(text):
    """Из таблицы «Layout history»: [(текст конфигурации, файл схемы)]."""
    out = []
    i = text.find('ayout history')
    if i < 0:
        i = text.find('ap records')
    if i < 0:
        return out
    seg = text[i:]
    for m in re.finditer(r'!\s*(?:rowspan\s*=\s*"?\d+"?\s*\|)?\s*([^\n]*?(?:\d{4})[^\n]*)\n!\s*(?:rowspan\s*=\s*"?\d+"?\s*\|)?\s*\[\[(?:File|Image):([^|\]]+)', seg):
        out.append((clean(m.group(1)), m.group(2).strip().replace('_', ' ')))
    return out


def gallery_maps(text):
    """Подписанные схемы из галерей статьи о трассе (<gallery> и {{Gallery}}): [(подпись, файл)]."""
    out = []
    for m in re.finditer(r'<gallery[^>]*>(.*?)</gallery>', text, re.S | re.I):
        for line in m.group(1).split('\n'):
            mm = re.match(r'\s*(?:File|Image):([^|\n]+)\|(.*)', line)
            if mm and re.search(r'\d{4}', mm.group(2)):
                out.append((clean(mm.group(2)), mm.group(1).strip().replace('_', ' ')))
    for m in re.finditer(r'\{\{Gallery(.*?)\n\}\}', text, re.S | re.I):
        for mm in re.finditer(r'\|\s*(?:File|Image):([^|\n]+)\n?\s*\|\s*([^\n|]*)', m.group(1)):
            if re.search(r'\d{4}', mm.group(2)):
                out.append((clean(mm.group(2)), mm.group(1).strip().replace('_', ' ')))
    return out


def corners(text):
    """Названия поворотов из раздела с описанием круга (курсив и ссылки рядом со словами corner/curve/…). (раздел, [названия])."""
    m = re.search(r'\n(=+)\s*((?:A lap|Lap|The circuit|Circuit|Layout|Track|Corners|Description|Course)[^=\n]*)\1\s*\n', text)
    best = None
    for m in re.finditer(r'\n(=+)\s*([^=\n]*)\1\s*\n', text):
        hd = m.group(2).strip()
        if re.search(r'\b(lap of|a lap|corners?|layout$|circuit layout|track layout|description|the track|the circuit$|configuration)', hd, re.I) and not re.search(r'record|history', hd, re.I):
            j = text.find('\n' + m.group(1) + ' ', m.end())
            nxt = re.search(r'\n={2,%d}[^=]' % len(m.group(1)), text[m.end():])
            body = text[m.end(): m.end() + nxt.start()] if nxt else text[m.end(): m.end() + 12000]
            body = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', body, flags=re.S)
            names = []
            for it in re.finditer(r"''+([^'\n]{3,40}?)''+", body):
                nme = clean(it.group(1))
                if nme and nme not in names and not re.search(r'\d{4}|Grand Prix', nme):
                    names.append(nme)
            if len(names) >= 4 and (best is None or len(names) > len(best[1])):
                best = (hd, names)
    return best or (None, None)


def commons_state(name):
    """True — страница файла на Commons есть; False — нет (файл может лежать только в en-разделе); None — не проверялось."""
    if not pages.cached('commons', name):
        return None
    return bool(pages.get('commons', name)[0])


def main():
    circ = H.load_circuits()
    # заезды по трассам: длина круга и файл схемы года из карточек статей о гонках
    P = []
    pp = os.path.join(pages.ROOT, 'passports.jsonl')
    if os.path.exists(pp):
        P = [json.loads(l) for l in open(pp, encoding='utf-8')]
    by = collections.defaultdict(list)
    for p in P:
        if p.get('venue') and p['venue'].get('circuit'):
            by[p['venue']['circuit']].append(p)
    rows, nf = [], []
    for ck in sorted(by):
        c = circ.get(ck) or {'key': ck, 'direction': None, 'place': None, 'country_code': None, 'type': None, 'list_src': None}
        art_title = 'Bugatti Circuit' if ck == 'Bugatti Circuit' else ck
        x, s = pages.get('en', art_title) if pages.cached('en', art_title) else ('', None)
        box = wk.infobox(x, r'(?:Infobox )?motorsport venue') if x else {}
        if ck == 'Bugatti Circuit' and x:
            # статья «Circuit de la Sarthe»: у кольца Бугатти своя карточка в разделе «Bugatti Circuit»
            for nm, f in wk.templates(x, r'(?:Infobox )?motorsport venue'):
                if 'Bugatti' in f.get('name', ''):
                    box = f
        lat, lon = coords(box, x) if x else (None, None)
        lays = layouts(box) if box else []
        hmaps = history_maps(x) if x else []
        gmaps = gallery_maps(x) if x else []
        chd, cnames = corners(x) if x else (None, None)
        lead = clean(x.split('\n==', 1)[0])[-3000:] if x else ''
        terrain = TERRAIN.get(c.get('type'))
        if re.search(r'\b(airfield|aerodrome|air base|airbase|air force base|RAF |airport)\b', lead, re.I) or \
                len(re.findall(r'\b(airfield|aerodrome|air base|airbase|RAF [A-Z]\w+|Air Force Base|bomber)\b', x)) >= 3:
            terrain = 'airfield'
        if cnames:
            bad = {'and', 'Gran Turismo 4', 'Nordschleife', 'Südschleife', 'Nürburgring', 'Karrusell', 'Start und Ziel', 'Lesmos', 'Ascari', 'Parabolica', 'Rascasse'}
            cnames = [n for n in cnames if n not in bad]
        srcs = [dict(s, what='статья о трассе')] if s else []
        if c.get('list_src'):
            srcs.append(dict(c['list_src'], what='List of Formula One circuits: направление, тип, страна'))
        races = sorted(by[ck], key=lambda p: p['year'])
        used = set()
        # каждый заезд — к одному варианту: год в диапазоне, длина круга ближе всего (не дальше 1,2 %)
        assign = collections.defaultdict(list)
        for p in races:
            km = p['venue'].get('lap_km')
            if not km:
                continue
            best = None
            for i, L in enumerate(lays):
                if not L['lap_km'] or not any(a <= p['year'] <= (b or 9999) for a, b in L['years']):
                    continue
                d = abs(km - L['lap_km']) / L['lap_km']
                if d <= 0.02 and (best is None or d < best[0]):
                    best = (d, i)
            if best:
                assign[best[1]].append(p)
                used.add(p['key'])
        for i, L in enumerate(lays):
            yr = L['years']
            y0 = min(a for a, b in yr) if yr else None
            y1 = None if (yr and any(b is None for a, b in yr)) else (max(b for a, b in yr) if yr else None)
            mine = assign.get(i, [])
            maps = []
            for cfg, f in hmaps:
                if (L['lap_km'] and ('%.3f' % L['lap_km']) in cfg) and (not yr or not years_of(cfg) or years_of(cfg)[0][0] == yr[0][0]):
                    if not any(mm['commons'] == 'File:' + f for mm in maps):
                        maps.append({'commons': 'File:' + f, 'what': 'схема варианта из таблицы «Layout history» статьи о трассе: ' + cfg[:80]})
            for cap, f in gmaps:
                cy = years_of(cap)
                w = ' '.join(L['name'].lower().split()[:2])
                if yr and cy and cy[0] == tuple(yr[0]) and (w in cap.lower() or not re.search(r'[a-z]{4}', cap.lower().replace('present', ''))):
                    if not any(mm['commons'] == 'File:' + f for mm in maps):
                        maps.append({'commons': 'File:' + f, 'what': 'схема из галереи статьи о трассе: ' + cap[:80]})
            for p in mine:
                f = p['venue'].get('map')
                if f and not any(mm['commons'] == f for mm in maps):
                    maps.append({'commons': f, 'what': 'схема из карточки статьи о гонке %d года' % p['year']})
            lens = sorted({p['venue']['lap_km'] for p in mine})
            rows.append({'key': ck, 'circuit': clean(box.get('name')) or ck, 'place': clean(box.get('location')) or c.get('place'), 'country': c.get('country_code'),
                         'variant': L['name'], 'years': [y0, y1], 'year_ranges': [[a, b] for a, b in yr], 'lap_km': L['lap_km'],
                         'lap_km_in_race_articles': lens or None, 'turns': L['turns'],
                         'direction': H.direction(ck, y0 or 0, c['direction']) if c.get('direction') else None, 'lat': lat, 'lon': lon,
                         'corners': cnames or None,
                         'corners_from': ('раздел «%s» статьи о трассе; это описание одного (обычно нынешнего) варианта — для этого варианта сверять с полем changes' % chd) if cnames else None,
                         'changes': L['changes'], 'maps': maps, 'terrain': terrain, 'elev_m': {'min': None, 'max': None},
                         'races': [p['key'] for p in mine], 'f1': bool(mine), 'sources': srcs})
        # заезды, не попавшие ни в один вариант карточки: строки по данным статей о гонках
        rest = [p for p in races if p['key'] not in used and p['venue'].get('lap_km')]
        g = collections.OrderedDict()
        for p in rest:
            g.setdefault(p['venue']['lap_km'], []).append(p)
        for km, ps in g.items():
            maps = []
            for p in ps:
                f = p['venue'].get('map')
                if f and not any(mm['commons'] == f for mm in maps):
                    maps.append({'commons': f, 'what': 'схема из карточки статьи о гонке %d года' % p['year']})
            ys = [p['year'] for p in ps]
            rows.append({'key': ck, 'circuit': clean(box.get('name')) or ck, 'place': clean(box.get('location')) or c.get('place'), 'country': c.get('country_code'),
                         'variant': 'по статьям о гонках: круг %s км, годы %s' % (km, ', '.join(str(y) for y in ys)), 'years': [min(ys), max(ys)], 'year_ranges': None,
                         'lap_km': km, 'turns': None, 'direction': H.direction(ck, min(ys), c['direction']) if c.get('direction') else None, 'lat': lat, 'lon': lon,
                         'corners': None, 'corners_from': None, 'changes': None, 'maps': maps, 'terrain': terrain, 'elev_m': {'min': None, 'max': None},
                         'races': [p['key'] for p in ps], 'f1': True, 'derived': 'в карточке статьи о трассе варианта с такой длиной и годами нет' if x else 'статья о трассе ещё не загружена',
                         'sources': [dict(ps[0]['sources']['S1'], what='карточка статьи о гонке')] + srcs})
        if not x:
            nf.append((ck, 'статья о трассе', 'en «%s» — не загружена (очередь сети)' % art_title))
    ELEV = {'Circuit de Monaco': 'площадь Казино на 44 м выше самой низкой точки круга (описание нынешнего круга)',
            'Circuit Zandvoort': 'перепад высот 8,9 м (нынешняя схема)'}
    for r in rows:
        if r['key'] in ELEV:
            r['elev_m']['note'] = ELEV[r['key']]
    # проверка файлов схем на Commons (страница файла: есть / нет / ещё не проверялась)
    for r in rows:
        for mm in r['maps']:
            mm['on_commons'] = commons_state(mm['commons'])
    with open(os.path.join(pages.ROOT, 'circuits.jsonl.tmp'), 'w', encoding='utf-8') as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + '\n')
    os.replace(os.path.join(pages.ROOT, 'circuits.jsonl.tmp'), os.path.join(pages.ROOT, 'circuits.jsonl'))
    json.dump(nf, open(os.path.join(pages.ROOT, 'circuits-not-found.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('circuits.jsonl: %d строк, трасс %d, со статьёй %d' % (len(rows), len(by), len(by) - len(nf)))
    for r in rows:
        if r['f1'] and '-v' in sys.argv:
            print('  %-32.32s %-58.58s %s км, заездов %d, схем %d, поворотов %s' % (r['key'], r['variant'], r['lap_km'], len(r['races']), len(r['maps']), len(r['corners']) if r['corners'] else '-'))


if __name__ == '__main__':
    main()
