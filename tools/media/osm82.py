#!/usr/bin/env python3
"""0.82 · живой заезд, 82.28 п. 2: что стоит у автодрома по OpenStreetMap — отбойники, стены, шинные барьеры, сетки, гравий и асфальт
зон вылета, трибуны, здания боксов, башни, вертолётная площадка. Тот же порядок, что у пит-лейнов (81.Т23): Overpass из GitHub Actions
(.github/workflows/osm82.yml), место — из готовой карты docs/terrain/<карта>.js.
Вход: research/0.82/osm/places.txt. Выход: research/0.82/osm/<карта>.json — {id, ll0, at, src, w:[{id, t:{теги}, xz:[[x,z],…]}]}
(x — восток, z — север, метры от ll0; © участники OpenStreetMap, ODbL). python3 tools/media/osm82.py [K/N]"""
import json, math, os, re, sys, time, urllib.parse, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'research', '0.82', 'osm')
BASES = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
KEEP = ('name', 'barrier', 'building', 'man_made', 'leisure', 'surface', 'natural', 'area', 'landuse', 'material', 'height', 'start_date', 'end_date', 'raceway',
        'golf', 'sport', 'aeroway', 'fence_type', 'wall', 'traffic_barrier', 'description', 'tower:type', 'layer', 'highway', 'service', 'emergency', 'amenity', 'advertising', 'area:highway')

def overpass(q):
    last = None
    for tr in range(2):
        for base in BASES:
            try:
                rq = urllib.request.Request(base, data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'avtoimperia-game/0.82 (github.com/akechko-tech/avtoimperia)'})
                with urllib.request.urlopen(rq, timeout=100) as r: return json.loads(r.read())
            except Exception as e:
                last = e; print('  overpass', base, repr(e)[:160], flush=True); time.sleep(6 + 10 * tr)
    raise last

def main():
    k, n = (int(v) for v in (sys.argv[1] if len(sys.argv) > 1 else '0/1').split('/'))
    ids = [l.strip() for l in open(os.path.join(OUT, 'places.txt'), encoding='utf-8') if l.strip()]
    bad = 0; t0 = time.time(); lim = float(os.environ.get('OSM_MIN', '30')) * 60   # дольше не ждём: что успели — сохраняется, остальное — следующим запуском
    for q_, rid in enumerate(ids):
        if q_ % n != k: continue
        f = os.path.join(OUT, rid + '.json')
        if os.path.exists(f): continue
        if time.time() - t0 > lim: print('время вышло на', rid, flush=True); break
        try:
            s = open(os.path.join(ROOT, 'docs', 'terrain', rid + '.js'), encoding='utf-8').read()
            m = re.search(r'REAL_TRACKS\["[^"]+"\]=', s); D, _ = json.JSONDecoder().raw_decode(s[m.end():])
            la0, lo0 = D['ll0']; kx = 111320 * math.cos(math.radians(la0)); kz = 110540.0
            P = [(p[0] / 10, p[1] / 10) for p in D['pts']]
            step = max(1, len(P) // 150); L = P[::step] + [P[-1], P[0]] if D.get('closed') else P[::step] + [P[-1]]
            if len(P) * D.get('step', 8) > 30000: print(rid, 'длиннее 30 км — пропуск', flush=True); continue
            ln = ','.join('%.5f,%.5f' % (la0 + z / kz, lo0 + x / kx) for x, z in L)
            a, b = '(around:75,%s)' % ln, '(around:130,%s)' % ln
            q = ('[out:json][timeout:90];(way["barrier"]%s;way["traffic_barrier"]%s;way["natural"~"^(sand|shingle|scree|bare_rock)$"]%s;way["surface"~"gravel|sand|asphalt|concrete|grass"]["highway"!~"."]%s;'
                 'way["area:highway"]%s;way["landuse"~"^(grass|gravel)$"]%s;way["building"]%s;way["leisure"~"bleachers|grandstand|stadium"]%s;way["man_made"~"tower|grandstand|bridge"]%s;way["aeroway"="helipad"]%s;'
                 'way["highway"="raceway"]%s;way["raceway"]%s;way["bridge"]%s;node["aeroway"="helipad"]%s;node["man_made"="tower"]%s;node["emergency"]%s;node["advertising"]%s;node["highway"="traffic_signals"]%s;);out geom tags;') % (a, a, a, a, a, a, b, b, b, b, a, a, a, b, b, a, a, a)
            J = overpass(q); W = []
            for e in J.get('elements', []):
                g = e.get('geometry') or ([{'lat': e['lat'], 'lon': e['lon']}] if 'lat' in e else [])
                if not g: continue
                W.append({'id': e['id'], 't': {x: v for x, v in (e.get('tags') or {}).items() if x in KEEP}, 'xz': [[round((p['lon'] - lo0) * kx, 1), round((p['lat'] - la0) * kz, 1)] for p in g if p]})
            json.dump({'id': rid, 'll0': D['ll0'], 'at': time.strftime('%Y-%m-%d'), 'src': '© OpenStreetMap contributors (ODbL), Overpass API', 'w': W}, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
            print(rid, len(W), flush=True)
        except Exception as e:
            bad += 1; print('ОШИБКА', rid, repr(e)[:200], flush=True)
        time.sleep(2)
    print('ошибок', bad)
main()
