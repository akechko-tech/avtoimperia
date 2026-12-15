#!/usr/bin/env python3
"""0.81 · трассы, 81.Т21: круги из loops81.json → места «Рельефа» (kind line, closed) и таблица «трасса → карта».
Одинаковые круги (та же длина ±10 м, центр ±150 м) — одна карта. Пишет places81.json (места для terrain_races.json)
и trackmap81.json ({имя трассы из источника: [[длина круга, id карты], …]})."""
import json, sys, os, math, csv, re, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, '..')
L = json.load(open(sys.argv[1], encoding='utf-8'))
def rd(f): return list(csv.DictReader(open(os.path.join(S, f), encoding='utf-8'), delimiter='\t'))
import unicodedata
def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(.*?\)', '', s); s = re.sub(r'[^a-z0-9]+', '_', s).strip('_')
    return 'm81s_' + s[:40]
Y0 = {}; HOST = {}
for r in rd('tracks/tracks_todo.tsv'):
    k = slug(r['track']); Y0[k] = min(Y0.get(k, 9999), int(r['years'].split('-')[0])); HOST[k] = r['country']
CCM = {'BTCC': 'uk', 'ATCC': 'au', 'DRM': 'de', 'DTM': 'de'}
for f in ('cal/cal_btcc_atcc_drm_dtm.tsv', 'cal/cal_jp_eu.tsv', 'cal/cal_su_cs_sa_rally.tsv'):
    for r in rd(f):
        k = slug(r['circuit'] or '')
        try: Y0[k] = min(Y0.get(k, 9999), int(r['year']))
        except ValueError: pass
        if k not in HOST: HOST[k] = next((v for a, v in CCM.items() if r['series'].startswith(a)), 'jp' if 'Jap' in r['series'] or 'JTC' in r['series'] or 'Nippon' in r['series'] else '')
places = []; seen = []; tmap = collections.defaultdict(list)
for k, v in sorted(L.items()):
    for var in v.get('var', []):
        xs = [p[0] for p in var['xz']]; zs = [p[1] for p in var['xz']]
        c = (sum(p[0] for p in var['pts']) / len(var['pts']), sum(p[1] for p in var['pts']) / len(var['pts']))
        same = next((s for s in seen if abs(s[1] - var['L']) < 10 and abs(s[2][0] - c[0]) * 111000 < 150 and abs(s[2][1] - c[1]) * 111000 * math.cos(math.radians(c[0])) < 150), None)
        if same: pid = same[0]
        else:
            pid = k if not any(p['id'] == k for p in places) else '%s_%d' % (k, round(var['L'] / 10) * 10)
            seen.append((pid, var['L'], c))
            nm = (v.get('q') or [k])[0]
            places.append({'id': pid, 'name': nm, 'year': max(1900, min(Y0.get(k, 1960), 1999)), 'host': HOST.get(k, '') or 'us', 'kind': 'line', 'pop': 0.6, 'popmin': 0.4, 'maxkm': 10,
                           'pts': [{'ll': p} for p in var['pts']], 'closed': True, 'lap_km': round(var['L'] / 1000, 3),
                           'about': '%s — круг по гоночным дорогам OpenStreetMap (данные © участники OSM, ODbL), собран из выгрузки «Рельефа» по длине круга из источника (%.3f км) — 0.81 · трассы, 81.Т21' % (nm, var['target'] / 1000)})
        for nm in v.get('q') or []: tmap[nm].append([var['L'], pid])
        tmap[k].append([var['L'], pid])
json.dump(places, open(os.path.join(D, 'places81.json'), 'w', encoding='utf-8'), ensure_ascii=False)
json.dump({a: sorted({tuple(x) for x in b}) for a, b in tmap.items()}, open(os.path.join(D, 'trackmap81.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(len(places), 'мест (карт);', len(tmap), 'имён трасс')
