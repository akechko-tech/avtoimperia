"""Реальные трассы (ТЗ 0.18, раздел 2) — задание terrain в media CI.
Источники: рельеф Copernicus DEM GLO-30 (AWS Open Data), карта OpenStreetMap (Overpass API, ODbL),
цвет земли Sentinel-2 cloudless 2016 (EOX IT Services, CC BY 4.0).
Для каждой гонки из tools/media/terrain_races.json:
  маршрут по дорогам OSM через опорные точки (без автомагистралей) → точки через 8 м, высота дороги (сглажена, уклон ≤ 10%),
  типы участков (город, село, поле, лес, виноградник, мост, переезд, берег, серпантин) с отмоткой к году гонки,
  сетка рельефа вокруг (±2,4 км, 50 м) и дальнее кольцо (±9 км, 250 м), палитра региона, карта для заставки, приметы.
Результат: media/terrain/<id>.json и превью media/terrain/<id>.png."""
import json, os, math, time, heapq, base64, io, urllib.request, urllib.parse, urllib.error
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MEDIA = os.path.join(ROOT, 'media')
TOOLS = os.path.join(ROOT, 'tools', 'media')
UA = 'AvtoimperiaBuild/1.0 (https://github.com/akechko-tech/avtoimperia; historic race tracks from open data)'
OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']
STEP = 8.0
LOG = print

def http(url, data=None, tries=5, timeout=180, headers=None):
    h = {'User-Agent': UA}
    if headers: h.update(headers)
    for k in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers=h)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (400, 404) or k == tries - 1: raise
            time.sleep(20 * (k + 1) if e.code in (429, 504) else 3 * (k + 1))
        except Exception:
            if k == tries - 1: raise
            time.sleep(3 * (k + 1))

def geocode(q):
    try:
        u = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({'q': q, 'format': 'json', 'limit': 1})
        r = json.loads(http(u, timeout=60)); time.sleep(1.2)
        if r: return [float(r[0]['lat']), float(r[0]['lon'])]
    except Exception as e:
        LOG('geocode fail', q, repr(e))
    return None

def overpass(q):
    last = None
    for base in OVERPASS:
        try:
            raw = http(base, data=urllib.parse.urlencode({'data': q}).encode(), timeout=300, tries=3)
            return json.loads(raw)
        except Exception as e:
            last = e; LOG('overpass fail', base, repr(e)[:200]); time.sleep(5)
    raise last

# ---------- проекция: x — на восток, z — на север (как в игре: смотрим вдоль +z, +x справа) ----------
class Proj:
    def __init__(s, lat0, lon0):
        s.lat0, s.lon0 = lat0, lon0; s.kx = math.cos(math.radians(lat0)) * 111320.0; s.kz = 110540.0
    def xy(s, lat, lon): return ((lon - s.lon0) * s.kx, (lat - s.lat0) * s.kz)
    def ll(s, x, z): return (s.lat0 + z / s.kz, s.lon0 + x / s.kx)

# ---------- рельеф Copernicus GLO-30 (облачные COG на AWS) ----------
def dem_sampler(lat0, lat1, lon0, lon1):
    import rasterio
    from rasterio.windows import from_bounds
    tiles = {}
    env = rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', GDAL_HTTP_MAX_RETRY='4', GDAL_HTTP_RETRY_DELAY='2')
    with env:
        for a in range(math.floor(lat0), math.floor(lat1) + 1):
            for b in range(math.floor(lon0), math.floor(lon1) + 1):
                ns = 'N' if a >= 0 else 'S'; ew = 'E' if b >= 0 else 'W'
                name = 'Copernicus_DSM_COG_10_%s%02d_00_%s%03d_00_DEM' % (ns, abs(a), ew, abs(b))
                url = 'https://copernicus-dem-30m.s3.amazonaws.com/%s/%s.tif' % (name, name)
                try:
                    with rasterio.open('/vsicurl/' + url) as ds:
                        w = from_bounds(max(lon0, b) - 0.005, max(lat0, a) - 0.005, min(lon1, b + 1) + 0.005, min(lat1, a + 1) + 0.005, ds.transform)
                        w = w.round_offsets().round_lengths()
                        arr = ds.read(1, window=w, boundless=True, masked=True).astype('float32').filled(np.nan)
                        tiles[(a, b)] = (arr, ds.window_transform(w))
                        LOG('dem', name, arr.shape, 'min', float(arr.min()), 'max', float(arr.max()))
                except Exception as e:
                    LOG('dem tile missing', name, repr(e)[:160])
    def sample(lat, lon):
        lat = np.asarray(lat, 'float64'); lon = np.asarray(lon, 'float64'); out = np.zeros(lat.shape, 'float32')
        for (a, b), (arr, tr) in tiles.items():
            m = (lat >= a) & (lat < a + 1) & (lon >= b) & (lon < b + 1)
            if not m.any(): continue
            col = (lon[m] - tr.c) / tr.a - 0.5; row = (lat[m] - tr.f) / tr.e - 0.5
            c0 = np.clip(np.floor(col).astype(int), 0, arr.shape[1] - 2); r0 = np.clip(np.floor(row).astype(int), 0, arr.shape[0] - 2)
            fc = np.clip(col - c0, 0, 1); fr = np.clip(row - r0, 0, 1)
            V = np.stack([arr[r0, c0], arr[r0, c0 + 1], arr[r0 + 1, c0], arr[r0 + 1, c0 + 1]])
            Wt = np.stack([(1 - fc) * (1 - fr), fc * (1 - fr), (1 - fc) * fr, fc * fr])
            ok = ~np.isnan(V); Wt = Wt * ok; den = Wt.sum(0); num = (np.nan_to_num(V) * Wt).sum(0)
            out[m] = np.where(den > 1e-9, num / np.maximum(den, 1e-9), np.nan)
        # дыры (за краем данных) — ближайшим живым значением вдоль массива
        if np.isnan(out).any():
            bad = np.isnan(out); good = np.where(~bad.ravel())[0]
            if len(good):
                flat = out.ravel(); idx = np.searchsorted(good, np.where(bad.ravel())[0]).clip(0, len(good) - 1); flat[bad.ravel()] = flat[good[idx]]; out = flat.reshape(out.shape)
            else: out = np.zeros_like(out)
        return np.where(out < -50, 0, out)
    return sample, len(tiles)

# ---------- OSM ----------
ROAD_W = {'raceway': 0.9, 'trunk': 1.35, 'primary': 1.0, 'secondary': 1.0, 'tertiary': 1.2, 'unclassified': 1.5, 'road': 1.6, 'residential': 1.5,
          'living_street': 2.0, 'trunk_link': 2.5, 'primary_link': 2.0, 'secondary_link': 2.0, 'tertiary_link': 2.0, 'service': 3.5, 'track': 4.0}

def osm_parse(js):
    nodes, ways = {}, []
    for e in js.get('elements', []):
        if e['type'] == 'node': nodes[e['id']] = (e['lat'], e['lon'], e.get('tags') or {})
    for e in js.get('elements', []):
        if e['type'] == 'way' and e.get('nodes'): ways.append({'id': e['id'], 'nodes': e['nodes'], 'tags': e.get('tags') or {}})
        if e['type'] == 'relation': ways.append({'id': e['id'], 'rel': True, 'members': e.get('members') or [], 'tags': e.get('tags') or {}})
    return nodes, ways

def dijkstra(adj, a, b):
    dist = {a: 0.0}; prev = {}; pq = [(0.0, a)]
    while pq:
        d, u = heapq.heappop(pq)
        if u == b: break
        if d > dist.get(u, 1e18): continue
        for v, w, wid in adj.get(u, ()):
            nd = d + w
            if nd < dist.get(v, 1e18): dist[v] = nd; prev[v] = (u, wid); heapq.heappush(pq, (nd, v))
    if b not in dist: return None
    path, u = [b], b; wids = []
    while u != a: u, wid = prev[u]; path.append(u); wids.append(wid)
    return path[::-1], wids[::-1]

def resample(P, step):
    """P: [(x,z)] → равномерно через step метров; возвращает точки и индекс исходного отрезка для каждой."""
    out, seg = [P[0]], [0]; acc = 0.0; i = 0; px, pz = P[0]
    while i < len(P) - 1:
        x1, z1 = P[i + 1]; dx, dz = x1 - px, z1 - pz; L = math.hypot(dx, dz)
        if acc + L >= step and L > 1e-9:
            t = (step - acc) / L; px, pz = px + dx * t, pz + dz * t; out.append((px, pz)); seg.append(i); acc = 0.0
        else:
            acc += L; px, pz = x1, z1; i += 1
    return out, seg

def point_in_poly(x, z, poly):
    ins = False; n = len(poly); j = n - 1
    for i in range(n):
        xi, zi = poly[i]; xj, zj = poly[j]
        if ((zi > z) != (zj > z)) and (x < (xj - xi) * (z - zi) / ((zj - zi) or 1e-12) + xi): ins = not ins
        j = i
    return ins

def seg_inter(a, b, c, d):
    """пересечение отрезков ab и cd: (t вдоль ab) или None"""
    r = (b[0] - a[0], b[1] - a[1]); s = (d[0] - c[0], d[1] - c[1]); den = r[0] * s[1] - r[1] * s[0]
    if abs(den) < 1e-12: return None
    t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den; u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den
    return t if 0 <= t <= 1 and 0 <= u <= 1 else None

def dp_simplify(P, eps):
    if len(P) < 3: return P
    a, b = P[0], P[-1]; dx, dz = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dz) or 1e-9; imax, dmax = 0, -1
    for i in range(1, len(P) - 1):
        d = abs((P[i][0] - a[0]) * dz - (P[i][1] - a[1]) * dx) / L
        if d > dmax: imax, dmax = i, d
    if dmax <= eps: return [a, b]
    return dp_simplify(P[:imax + 1], eps)[:-1] + dp_simplify(P[imax:], eps)

RU = {}
HOST = 'fr'
def name_of(tags, river=False, rail=False):
    n = tags.get('name') or ''
    if RU.get(n): return RU[n]
    if rail:
        import terrain_names as TN_
        return tags.get('name:ru') or TN_.rail_label(n, HOST)
    import terrain_lm as LMm
    return LMm.ru_place_name(tags, HOST, river or bool(tags.get('waterway'))) or n

def year_of(tags):
    for k in ('start_date', 'opening_date', 'construction:start_date'):
        v = tags.get(k)
        if v:
            try: return int(str(v).strip()[:4])
            except Exception: pass
    return None

# ---------- палитра региона: Sentinel-2 cloudless 2016 (EOX) ----------
def s2_palette(lat0, lat1, lon0, lon1, samples_ll):
    from PIL import Image
    z = 12; n = 2 ** z
    def tile_xy(lat, lon):
        x = (lon + 180) / 360 * n; y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n
        return x, y
    cache = {}
    def px(lat, lon):
        x, y = tile_xy(lat, lon); tx, ty = int(x), int(y)
        if (tx, ty) not in cache:
            try:
                raw = http('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/%d/%d/%d.jpg' % (z, ty, tx), timeout=60, tries=3)
                cache[(tx, ty)] = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'))
            except Exception as e:
                LOG('s2 tile fail', z, tx, ty, repr(e)[:120]); cache[(tx, ty)] = None
        im = cache[(tx, ty)]
        if im is None: return None
        return im[min(255, int((y - ty) * 256)), min(255, int((x - tx) * 256))]
    cols = []
    for lat, lon in samples_ll:
        c = px(lat, lon)
        if c is None: continue
        r, g, b = [float(v) for v in c]
        if b > g * 1.05 and b > r: continue          # вода
        if r + g + b > 600 or r + g + b < 60: continue  # облака, тени
        cols.append((r, g, b))
    if len(cols) < 20: return None, len(cache)
    A = np.array(cols); rng = np.random.default_rng(1); C = A[rng.choice(len(A), 3, replace=False)]
    for _ in range(25):
        lab = np.argmin(((A[:, None, :] - C[None, :, :]) ** 2).sum(-1), 1)
        C = np.array([A[lab == k].mean(0) if (lab == k).any() else C[k] for k in range(3)])
    green = C[:, 1] / C.sum(1); order = np.argsort(-green)
    pal = {'meadow': [int(v) for v in C[order[0]]], 'dry': [int(v) for v in C[order[1]]], 'soil': [int(v) for v in C[order[2]]], 'n': len(cols)}
    return pal, len(cache)

# ---------- сетка высот: метры, по строкам — первое значение int16, дальше приращения int8 ----------
def pack_grid(H):
    H = np.round(H).astype(np.int32); nz, nx = H.shape; buf = bytearray()
    for j in range(nz):
        row = H[j]; buf += int(np.clip(row[0], -32000, 32000)).to_bytes(2, 'little', signed=True); prev = int(row[0])
        for k in range(1, nx):
            d = int(np.clip(row[k] - prev, -127, 127)); buf += d.to_bytes(1, 'little', signed=True); prev += d
    return base64.b64encode(bytes(buf)).decode('ascii')

def raceway_walk(R, ways, XY, pr, pts_ll):
    """Круг по гоночной дороге OSM: от ближайшей к опорной точке — всё время «прямо» (наименьший поворот на развилках),
    первая ветка — по направлению heading. Конец — когда вернулись к началу или прошли lapmax метров."""
    adj = {}
    for w in ways:
        t = w['tags']
        if w.get('rel') or t.get('highway') != 'raceway': continue
        if R.get('raceway_name') and R['raceway_name'].lower() not in (t.get('name') or '').lower(): continue
        for a, b in zip(w['nodes'], w['nodes'][1:]):
            if a in XY and b in XY: adj.setdefault(a, set()).add(b); adj.setdefault(b, set()).add(a)
    if not adj: return None
    p0 = pr.xy(*pts_ll[0]); start = min(adj, key=lambda n: math.dist(XY[n], p0))
    if math.dist(XY[start], p0) > 1500: return None
    hd = math.radians(R.get('heading', 0)); want = (math.sin(hd), math.cos(hd))
    def ang(a, b, c):
        v1 = (XY[b][0] - XY[a][0], XY[b][1] - XY[a][1]); v2 = (XY[c][0] - XY[b][0], XY[c][1] - XY[b][1])
        return abs(math.atan2(v1[0] * v2[1] - v1[1] * v2[0], v1[0] * v2[0] + v1[1] * v2[1]))
    nb = sorted(adj[start], key=lambda v: -((XY[v][0] - XY[start][0]) * want[0] + (XY[v][1] - XY[start][1]) * want[1]) / (math.dist(XY[v], XY[start]) or 1))
    path = [start, nb[0]]; L = math.dist(XY[start], XY[nb[0]]); seen = {(start, nb[0])}
    lapmax = R.get('lapmax', 6500)
    while L < lapmax:
        a, b = path[-2], path[-1]
        cands = [c for c in adj[b] if c != a]
        if not cands: break
        c = min(cands, key=lambda c_: ang(a, b, c_))
        if (b, c) in seen: break
        seen.add((b, c)); path.append(c); L += math.dist(XY[b], XY[c])
        if c == start or (L > 400 and math.dist(XY[c], XY[start]) < 15): break
    # не вернулись точно к началу (развилка у боксов, шикана) — замкнуть круг в ближайшем к старту месте после 1,5 км
    if path[-1] != start and math.dist(XY[path[-1]], XY[start]) > 15:
        acc = 0.0; best = None
        for q in range(1, len(path)):
            acc += math.dist(XY[path[q - 1]], XY[path[q]])
            if acc < 1500: continue
            dd = math.dist(XY[path[q]], XY[start])
            if dd < 150 and (best is None or dd < best[0]): best = (dd, q)
        if best: path = path[:best[1] + 1] + [start]; LOG('  raceway walk closed at', round(best[0]), 'm from start')
    P = [XY[n] for n in path]
    route, _ = resample(P, STEP)
    return route if len(route) > 20 else None

def beach_route(R, ways, XY, pr, pts_ll):
    """Пляж: линия берега OSM (вода справа по ходу линии), сдвинутая на off метров к суше, между опорными точками."""
    segs = [w for w in ways if not w.get('rel') and w['tags'].get('natural') == 'coastline' and len(w['nodes']) > 1]
    if not segs: raise RuntimeError('нет линии берега')
    nxt = {}
    for w in segs: nxt[w['nodes'][0]] = w
    # самая длинная цепочка, проходящая рядом с опорными точками
    best = None
    for w0 in segs:
        chain = [n for n in w0['nodes'] if n in XY]; cur = w0; guard = 0
        while cur['nodes'][-1] in nxt and guard < 400:
            cur = nxt[cur['nodes'][-1]]; guard += 1
            if cur is w0: break
            chain += [n for n in cur['nodes'][1:] if n in XY]
        P = [XY[n] for n in chain]
        if len(P) < 2: continue
        a = pr.xy(*pts_ll[0]); b = pr.xy(*pts_ll[-1])
        da = min(range(len(P)), key=lambda i: math.dist(P[i], a)); db = min(range(len(P)), key=lambda i: math.dist(P[i], b))
        sc = math.dist(P[da], a) + math.dist(P[db], b)
        if best is None or sc < best[0]: best = (sc, P, da, db)
    _, P, da, db = best
    off = R.get('off', 18.0)
    Q = []
    for i in range(len(P)):
        a_ = P[max(0, i - 1)]; b_ = P[min(len(P) - 1, i + 1)]; dx, dz = b_[0] - a_[0], b_[1] - a_[1]; L = math.hypot(dx, dz) or 1
        Q.append((P[i][0] - dz / L * off, P[i][1] + dx / L * off))  # левее по ходу — суша
    seg = Q[min(da, db):max(da, db) + 1]
    if da > db: seg = seg[::-1]
    for _ in range(3):  # сгладить изломы берега
        seg = [seg[0]] + [((seg[i - 1][0] + 2 * seg[i][0] + seg[i + 1][0]) / 4, (seg[i - 1][1] + 2 * seg[i][1] + seg[i + 1][1]) / 4) for i in range(1, len(seg) - 1)] + [seg[-1]]
    route, _ = resample(seg, STEP)
    return route

def build_race(R, out_dir):
    rid, year = R['id'], R['year']
    global RU, HOST; RU = R.get('ru') or {}; HOST = R.get('lang') or R.get('host', 'fr')
    import terrain_lm as LMm
    LMm.HTTP = http; LMm.LOG = LOG
    LOG('==== terrain', rid, R['name'], year)
    pts_ll = []
    for p in R['pts']:
        g = geocode(p['q']) if p.get('q') else None
        LOG('  point', p.get('q'), '->', g, 'fallback', p.get('ll'))
        if g and p.get('ll') and math.hypot((g[0] - p['ll'][0]) * 111, (g[1] - p['ll'][1]) * 111 * math.cos(math.radians(g[0]))) > p.get('tol', 3): g = None
        if not g and not p.get('ll'): LOG('  point skipped (не найдено)', p.get('q')); continue   # 0.81 · трассы: точка только по названию
        pts_ll.append(g or p['ll'])
    if not pts_ll or (len(pts_ll) < 2 and R['kind'] == 'road' and not R.get('walk')): raise RuntimeError('найдено меньше двух опорных точек')
    lat0 = sum(p[0] for p in pts_ll) / len(pts_ll); lon0 = sum(p[1] for p in pts_ll) / len(pts_ll)
    pr = Proj(lat0, lon0)
    m_lat = 2600 / 110540.0; m_lon = 2600 / pr.kx
    la0, la1 = min(p[0] for p in pts_ll) - m_lat, max(p[0] for p in pts_ll) + m_lat
    lo0, lo1 = min(p[1] for p in pts_ll) - m_lon, max(p[1] for p in pts_ll) + m_lon
    bb = '%.5f,%.5f,%.5f,%.5f' % (la0, lo0, la1, lo1)
    feats = overpass('[out:json][timeout:240];(' +
        ('way["highway"]["highway"!~"construction|proposed|footway|path|cycleway|bridleway|steps|pedestrian|platform|corridor|bus_stop"](%s);' % bb if R.get('motorway') else
         'way["highway"]["highway"!~"motorway|motorway_link|construction|proposed|footway|path|cycleway|bridleway|steps|pedestrian|platform|corridor|bus_stop"](%s);' % bb) +
        'way["natural"~"^(water|wood|scrub|coastline|beach|heath|grassland)$"](%s);' % bb +
        'way["waterway"~"^(river|stream|canal)$"](%s);' % bb +
        'way["landuse"~"^(forest|farmland|meadow|vineyard|orchard|residential|industrial|commercial|retail|reservoir|quarry|basin)$"](%s);' % bb +
        'relation["landuse"~"^(forest|residential|vineyard)$"](%s);relation["natural"~"^(water|wood)$"](%s);' % (bb, bb) +
        'node["place"~"^(city|town|village|hamlet)$"](%s);' % bb +
        'way["railway"~"^(rail|abandoned|disused|narrow_gauge)$"](%s);' % bb +
        'way["natural"="tree_row"](%s);way["aeroway"](%s);' % (bb, bb) +
        ');out body;>;out skel qt;')
    nodes, ways = osm_parse(feats)
    LMm.wd_fetch([n[2].get('wikidata') for n in nodes.values() if n[2].get('place') and n[2].get('wikidata') and not n[2].get('name:ru')] +
                 [w['tags'].get('wikidata') for w in ways if w['tags'].get('waterway') and w['tags'].get('wikidata') and not w['tags'].get('name:ru')])
    LOG('  osm nodes', len(nodes), 'ways', len(ways))
    XY = {nid: pr.xy(n[0], n[1]) for nid, n in nodes.items()}
    # опорные точки по дорогам: «cross» — перекрёсток дорог с такими именами/номерами, «on» — ближайшая точка дороги
    def road_match(t, pat):
        if not t.get('highway'): return False
        alts = [a.strip() for a in pat.split('|') if a.strip()]
        nm = (t.get('name') or '') + ' ' + (t.get('old_name') or '') + ' ' + (t.get('alt_name') or '')
        refs = [r.replace(' ', '').lower() for r in ((t.get('ref') or '') + ';' + (t.get('old_ref') or '')).split(';') if r]
        for a_ in alts:
            if a_.replace(' ', '').lower() in refs: return True
            if len(a_) > 3 and a_.lower() in nm.lower(): return True
        return False
    for i_, p in enumerate(R['pts']):
        tries = [x for x in (p.get('cross'), p.get('on')) if x]
        for pats in tries:
            if isinstance(pats, str): pats = [pats]
            sets = []
            for pat in pats:
                ss = set()
                for w in ways:
                    if not w.get('rel') and road_match(w['tags'], pat): ss.update(w['nodes'])
                sets.append(ss)
            cand = set.intersection(*sets) if sets else set()
            cand = [n_ for n_ in cand if n_ in XY]
            q = pr.xy(*pts_ll[i_]); tol = p.get('tol', 3) * 1000
            best = min(cand, key=lambda n_: math.dist(XY[n_], q), default=None)
            if best is not None and math.dist(XY[best], q) <= tol:
                LOG('  point', pats, '->', [round(v, 5) for v in pr.ll(*XY[best])], 'off', round(math.dist(XY[best], q)), 'm')
                pts_ll[i_] = list(pr.ll(*XY[best])); break
            LOG('  point', pats, 'not found:', len(cand), 'candidates, nearest', round(math.dist(XY[best], q)) if best is not None else None, 'm')
    wid_tags = {w['id']: w['tags'] for w in ways}
    # полигоны: замкнутые линии и внешние кольца отношений (кусками)
    def polys(pred):
        out = []
        for w in ways:
            t = w['tags']
            if not pred(t): continue
            if w.get('rel'):
                for m in w['members']:
                    if m.get('type') == 'way' and m.get('role', 'outer') in ('outer', ''):
                        ww = next((x for x in ways if x['id'] == m['ref'] and not x.get('rel')), None)
                        if ww and len(ww['nodes']) > 3 and ww['nodes'][0] == ww['nodes'][-1]: out.append([XY[n] for n in ww['nodes'] if n in XY])
            elif len(w['nodes']) > 3 and w['nodes'][0] == w['nodes'][-1]:
                out.append([XY[n] for n in w['nodes'] if n in XY])
        return [p for p in out if len(p) > 3]
    def lines(pred):
        return [(w['tags'], [XY[n] for n in w['nodes'] if n in XY]) for w in ways if not w.get('rel') and pred(w['tags'])]
    # ---------- маршрут ----------
    if R['kind'] == 'line':
        P = [pr.xy(*ll) for ll in pts_ll]; closed = bool(R.get('closed'))
        if closed: P = P + [P[0]]
        for _ in range(4):  # сгладить углы (Чайкин)
            Q = [P[0]] if not closed else []
            for a, b in zip(P, P[1:]): Q += [(a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25), (a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75)]
            if not closed: Q.append(P[-1])
            else: Q.append(Q[0])
            P = Q
        route, _ = resample(P, STEP)
        if closed and math.dist(route[-1], route[0]) < STEP * 1.5: route = route[:-1]
        route_wid = [None] * len(route)
    elif R['kind'] == 'oval' or (R.get('walk') and R.get('oval')):
        route = None
        if R.get('walk'):
            route = raceway_walk(R, ways, XY, pr, pts_ll)
            if route:
                o = R['oval']; want = 2 * o['straight'] + 2 * o['chute'] + 4 * o['turn']; got = len(route) * STEP
                ok = math.dist(route[0], route[-1]) < 40 and 0.6 * want < got < 1.5 * want
                LOG('  raceway walk', len(route), 'points,', round(got / 1000, 2), 'km', 'ok' if ok else 'rejected (want %.2f km)' % (want / 1000))
                if not ok: route = None
                elif math.dist(route[-1], route[0]) < STEP * 1.5: route = route[:-1]
        if route is None:
            o = R['oval']; c = pr.xy(*o['center']); Ls, Lc, Lt = o['straight'], o['chute'], o['turn']; rT = Lt / (math.pi / 2)
            # прямоугольник со скруглёнными углами; прямые — по направлению heading (0 — с севера на юг), едем против часовой
            hx, hz = Lc / 2, Ls / 2; P = []
            def arc(cx, cz, a0, a1):
                for k in range(0, 41): a = a0 + (a1 - a0) * k / 40; P.append((cx + rT * math.cos(a), cz + rT * math.sin(a)))
            P.append((c[0] - hx - rT, c[1] + hz))
            P.append((c[0] - hx - rT, c[1] - hz)); arc(c[0] - hx, c[1] - hz, math.pi, 1.5 * math.pi)
            P.append((c[0] + hx, c[1] - hz - rT)); arc(c[0] + hx, c[1] - hz, 1.5 * math.pi, 2 * math.pi)
            P.append((c[0] + hx + rT, c[1] + hz)); arc(c[0] + hx, c[1] + hz, 0, 0.5 * math.pi)
            P.append((c[0] - hx, c[1] + hz + rT)); arc(c[0] - hx, c[1] + hz, 0.5 * math.pi, math.pi)
            hd = math.radians(o.get('heading', 0)); ch, sh = math.cos(hd), math.sin(hd)
            P = [(c[0] + (x - c[0]) * ch + (z - c[1]) * sh, c[1] - (x - c[0]) * sh + (z - c[1]) * ch) for x, z in P]
            route, _ = resample(P, STEP)
            if math.dist(route[-1], route[0]) < STEP * 0.6: route = route[:-1]
        route_wid = [None] * len(route); closed = True
    elif R.get('walk'):
        route = raceway_walk(R, ways, XY, pr, pts_ll)
        if not route: raise RuntimeError('нет гоночной дороги у опорной точки')
        closed = math.dist(route[0], route[-1]) < 40 and len(route) * STEP < R.get('lapmax', 6500)
        if closed and math.dist(route[-1], route[0]) < STEP * 1.5: route = route[:-1]
        route_wid = [None] * len(route); path = []
        LOG('  raceway walk', len(route), 'points,', round(len(route) * STEP / 1000, 2), 'km', 'closed' if closed else 'open')
    elif R['kind'] == 'beach':
        route = beach_route(R, ways, XY, pr, pts_ll)
        route_wid = [None] * len(route); closed = False; path = []
        LOG('  beach', len(route), 'points,', round(len(route) * STEP / 1000, 2), 'km')
    else:
        adj = {}; roadnodes = set()
        for w in ways:
            t = w['tags']; hw = t.get('highway')
            if w.get('rel') or not hw: continue
            if hw not in ROAD_W and not (R.get('motorway') and hw in ('motorway', 'motorway_link')): continue
            if not (R.get('motorway') or R.get('motorroad')) and (t.get('motorroad') == 'yes' or t.get('expressway') == 'yes'): continue
            if t.get('access') in ('no', 'private') and hw != 'raceway' and not R.get('private'): continue
            k = ROAD_W.get(hw, 1.0) * (1.4 if (t.get('lanes') and t['lanes'].isdigit() and int(t['lanes']) >= 4) else 1.0) * (1.6 if 'rocade' in (t.get('name') or '').lower() or 'bypass' in (t.get('name') or '').lower() else 1.0)
            if R.get('prefer') and any(q.lower() in (t.get('name') or '').lower() or q == t.get('ref') for q in R['prefer']): k *= 0.6
            ow = t.get('oneway') in ('yes', '1', 'true') and not R.get('two_way')
            for a, b in zip(w['nodes'], w['nodes'][1:]):
                if a not in XY or b not in XY: continue
                L = math.dist(XY[a], XY[b]); adj.setdefault(a, []).append((b, L * k, w['id']))
                if not ow: adj.setdefault(b, []).append((a, L * k, w['id']))
                else: adj.setdefault(b, [])
                roadnodes.add(a); roadnodes.add(b)
        # компоненты связности (без учёта направления): опорные точки — только к той, где дороги нужного вида
        und = {}
        for a_, lst in adj.items():
            for b_, _, _ in lst: und.setdefault(a_, set()).add(b_); und.setdefault(b_, set()).add(a_)
        comp = {}; cid = 0
        for n0 in roadnodes:
            if n0 in comp: continue
            cid += 1; st = [n0]; comp[n0] = cid
            while st:
                u = st.pop()
                for v in und.get(u, ()):
                    if v not in comp: comp[v] = cid; st.append(v)
        good = [n for n in roadnodes if any(wid_tags.get(e[2], {}).get('highway') in ('primary', 'secondary', 'tertiary', 'trunk') for e in adj.get(n, []))]
        racen = [n for n in roadnodes if any(wid_tags.get(e[2], {}).get('highway') == 'raceway' for e in adj.get(n, []))]
        motn = [n for n in roadnodes if any(wid_tags.get(e[2], {}).get('highway') == 'motorway' for e in adj.get(n, []))]
        key = racen if (R.get('raceway') and racen) else (motn if (R.get('motorway') and motn) else (good or list(roadnodes)))
        cnt = {}
        for n in key: cnt[comp[n]] = cnt.get(comp[n], 0) + 1
        sizes = {}
        for n in roadnodes: sizes[comp[n]] = sizes.get(comp[n], 0) + 1
        main = max(cnt, key=lambda c_: (cnt[c_], sizes.get(c_, 0))) if cnt else None
        def snap(ll):
            p = pr.xy(*ll); best = None
            pools = ((racen,) if R.get('raceway') else ()) + ((motn,) if R.get('motorway') else ()) + (good, list(roadnodes))
            for pool in pools:
                for n in pool:
                    if main is not None and comp.get(n) != main: continue
                    d = math.dist(XY[n], p)
                    if best is None or d < best[0]: best = (d, n)
                if best and best[0] < 700: break
            return best[1]
        path, pwids = [], []
        snaps = [snap(ll) for ll in pts_ll]
        if R.get('loop'): snaps.append(snaps[0])
        for a, b in zip(snaps, snaps[1:]):
            r = dijkstra(adj, a, b)
            if not r:  # против одностороннего движения — лишь бы проехать
                adj2 = {}
                for u, lst in adj.items():
                    for v, wgt, wid in lst: adj2.setdefault(u, []).append((v, wgt, wid)); adj2.setdefault(v, []).append((u, wgt * 1.3, wid))
                r = dijkstra(adj2, a, b)
                if r: LOG('  leg against oneway')
            if not r: raise RuntimeError('нет дороги между опорными точками')
            p, wi = r
            if path: p = p[1:]
            path += p; pwids += wi
        P = [XY[n] for n in path]
        route, segidx = resample(P, STEP); route_wid = [pwids[min(len(pwids) - 1, s)] if pwids else None for s in segidx]; closed = bool(R.get('loop'))
        if closed and math.dist(route[-1], route[0]) < STEP * 1.5: route = route[:-1]; route_wid = route_wid[:-1]
        LOG('  route', len(path), 'nodes ->', len(route), 'points,', round(len(route) * STEP / 1000, 2), 'km')
    n = len(route); X = np.array([p[0] for p in route]); Z = np.array([p[1] for p in route])
    # ---------- рельеф ----------
    ring = 9500.0; RL = [pr.ll(x, z) for x, z in zip(X, Z)]
    la0 = min(p[0] for p in RL) - ring / 110540; la1 = max(p[0] for p in RL) + ring / 110540
    lo0 = min(p[1] for p in RL) - ring / pr.kx; lo1 = max(p[1] for p in RL) + ring / pr.kx
    dem, ntiles = dem_sampler(la0, la1, lo0, lo1)
    def demxz(x, z):
        x = np.asarray(x, 'float64'); z = np.asarray(z, 'float64'); return dem(pr.lat0 + z / pr.kz, pr.lon0 + x / pr.kx)
    Y = demxz(X, Z).astype('float64')
    # мосты по пути: высота — прямой между концами
    br = [bool(route_wid[i] and wid_tags.get(route_wid[i], {}).get('bridge') not in (None, 'no')) for i in range(n)]
    i = 0
    while i < n:
        if br[i]:
            j = i
            while j + 1 < n and br[j + 1]: j += 1
            a, b = max(0, i - 1), min(n - 1, j + 1)
            for k in range(a, b + 1): Y[k] = Y[a] + (Y[b] - Y[a]) * (k - a) / max(1, b - a)
            i = j + 1
        else: i += 1
    raw = Y.copy()
    for _ in range(3):  # сглаживание ±48 м
        Yp = np.pad(Y, 6, mode='wrap' if closed else 'edge'); Y = np.convolve(Yp, np.ones(13) / 13, mode='valid')
    g = 0.10 * STEP
    for _ in range(6):  # уклон под эпоху — не круче 10%
        for k in range(1, n): Y[k] = min(max(Y[k], Y[k - 1] - g), Y[k - 1] + g)
        for k in range(n - 2, -1, -1): Y[k] = min(max(Y[k], Y[k + 1] - g), Y[k + 1] + g)
    if R['kind'] == 'oval': Y[:] = float(np.median(raw))
    LOG('  elev', round(float(raw.min()), 1), '..', round(float(raw.max()), 1), 'smoothed', round(float(Y.min()), 1), '..', round(float(Y.max()), 1))
    # ---------- направление и кривизна ----------
    T = []; N = []
    for k in range(n):
        a = (k - 1) % n if closed else max(0, k - 1); b = (k + 1) % n if closed else min(n - 1, k + 1)
        tx, tz = X[b] - X[a], Z[b] - Z[a]; L = math.hypot(tx, tz) or 1; T.append((tx / L, tz / L)); N.append((-tz / L, tx / L))
    K = []
    for k in range(n):
        a = T[(k - 1) % n if closed else max(0, k - 1)]; b = T[(k + 1) % n if closed else min(n - 1, k + 1)]
        K.append(math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / (2 * STEP))
    # ---------- слои карты и отмотка к году ----------
    popk = R.get('pop', 0.5)
    places = []
    for nid, (la, lo, t) in nodes.items():
        pl = t.get('place')
        if pl not in ('city', 'town', 'village', 'hamlet'): continue
        try: pop = int(str(t.get('population', '')).replace(' ', '').replace(',', '').split(';')[0] or 0)
        except Exception: pop = 0
        if not pop: pop = {'city': 60000, 'town': 8000, 'village': 700, 'hamlet': 120}[pl]
        pe = min(pop, pop * popk + R.get('popmin', 0.4) * min(pop, 3000)); x, z = pr.xy(la, lo)
        r = min(1500, 90 + 8.5 * math.sqrt(pe)) if pl in ('city', 'town') else min(420, 50 + 7 * math.sqrt(pe))
        places.append({'x': x, 'z': z, 'pl': pl, 'pop': int(pe), 'r': r, 'name': name_of(t), 'name0': t.get('name', '')})
    forest = polys(lambda t: t.get('landuse') == 'forest' or t.get('natural') in ('wood',))
    vine = polys(lambda t: t.get('landuse') in ('vineyard', 'orchard'))
    water = polys(lambda t: (t.get('natural') == 'water' and t.get('water') not in ('reservoir', 'basin', 'wastewater', 'pond')) )
    removed = {'reservoir': len(polys(lambda t: t.get('landuse') in ('reservoir', 'basin') or t.get('water') in ('reservoir', 'basin'))),
               'aeroway': len([1 for w in ways if w['tags'].get('aeroway')]), 'industrial': len(polys(lambda t: t.get('landuse') in ('industrial', 'commercial', 'retail', 'quarry'))),
               'motorway': 0}
    rivers = lines(lambda t: t.get('waterway') in ('river', 'stream', 'canal'))
    coast = lines(lambda t: t.get('natural') == 'coastline')
    rails_all = lines(lambda t: t.get('railway') in ('rail', 'abandoned', 'disused', 'narrow_gauge'))
    rails = []; rails_cut = 0
    for t, L in rails_all:
        y = year_of(t)
        if y and y > year: rails_cut += 1; continue
        if t.get('usage') in ('industrial', 'military', 'tourism') or t.get('service') in ('yard', 'siding', 'spur'): continue
        if t.get('highspeed') == 'yes' or (t.get('maxspeed') and str(t['maxspeed']).isdigit() and int(t['maxspeed']) >= 220): rails_cut += 1; continue
        rails.append((t, L))
    removed['rail_after_year'] = rails_cut
    LOG('  places', len(places), 'forest', len(forest), 'vine', len(vine), 'water', len(water), 'rivers', len(rivers), 'coast', len(coast), 'rails', len(rails), 'removed', removed)
    # ---------- типы участков ----------
    TY = {'fields': 0, 'town': 1, 'village': 2, 'forest': 3, 'avenue': 4, 'bridge': 5, 'rail': 6, 'serp': 7, 'coast': 8, 'vine': 9}
    S = [0] * n; town_at = [None] * n
    for k in range(n):
        x, z = X[k], Z[k]
        best = None
        for p in places:
            d = math.hypot(x - p['x'], z - p['z'])
            if d <= p['r'] and (best is None or d / p['r'] < best[0]): best = (d / p['r'], p)
        if best:
            p = best[1]; S[k] = TY['town'] if (p['pop'] >= 2000 or (p['pl'] in ('city', 'town') and p['pop'] >= 1200)) else TY['village']; town_at[k] = p; continue
        nx, nz = N[k]
        def inside(polys_, off):
            for sd in (1, -1):
                px, pz = x + nx * off * sd, z + nz * off * sd
                for P_ in polys_:
                    if point_in_poly(px, pz, P_): return True
            return False
        if forest and inside(forest, 28): S[k] = TY['forest']
        elif vine and inside(vine, 40): S[k] = TY['vine']
    # серпантин: на 240 м — два крутых поворота и подъём (спуск) не меньше 3,5%
    for k in range(n):
        a, b = max(0, k - 15), min(n - 1, k + 15)
        sharp = sum(1 for q in range(a, b + 1) if abs(K[q]) > 1 / 45)
        if sharp >= 4 and abs(Y[b] - Y[a]) / max(1, (b - a) * STEP) > 0.035 and S[k] in (0, 3, 9): S[k] = TY['serp']
    # мосты над водой
    bridges = []; k = 0
    while k < n:
        if br[k]:
            j = k
            while j + 1 < n and br[j + 1]: j += 1
            a, b = (X[k], Z[k]), (X[j], Z[j]); nm = None
            if j - k >= 1:
                for t, L in rivers:
                    for c, d in zip(L, L[1:]):
                        if seg_inter((a[0] - (b[0] - a[0]) * 0.3, a[1] - (b[1] - a[1]) * 0.3), (b[0] + (b[0] - a[0]) * 0.3, b[1] + (b[1] - a[1]) * 0.3), c, d) is not None:
                            nm = name_of(t) or '—'; break
                    if nm: break
                if not nm:
                    for P_ in water:
                        if point_in_poly((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, P_): nm = '—'; break
            if nm:
                bridges.append({'i': (k + j) // 2, 'i0': k, 'i1': j, 'name': nm})
                for q in range(max(0, k - 1), min(n, j + 2)): S[q] = TY['bridge']
            k = j + 1
        else: k += 1
    # железнодорожные переезды (линии, построенные к году гонки; мост или тоннель — не переезд)
    xings = []
    norail = R['kind'] != 'road' or R.get('walk') or R.get('rails') is False
    for t, L in ([] if norail else rails):
        if t.get('bridge') not in (None, 'no') or t.get('tunnel') not in (None, 'no'): continue
        for c, d in zip(L, L[1:]):
            for k in range(n - 1):
                if abs(X[k] - c[0]) > 2000 and abs(X[k] - d[0]) > 2000: continue
                tt = seg_inter((X[k], Z[k]), (X[k + 1], Z[k + 1]), c, d)
                if tt is None or br[k] or br[k + 1]: continue
                rx, rz = d[0] - c[0], d[1] - c[1]; rl = math.hypot(rx, rz) or 1
                ang = math.asin(max(-1, min(1, (T[k][0] * rz - T[k][1] * rx) / rl)))
                if abs(ang) < 0.35: continue  # почти вдоль дороги — старое полотно рядом, не переезд
                xings.append({'i': k, 'ang': round(math.pi / 2 - abs(ang), 3) * (1 if ang >= 0 else -1), 'name': name_of(t, rail=True)})
    if not norail:
        railnode = {}
        for t, L in rails:
            pass
        rn = {}
        for w in ways:
            t = w['tags']
            if w.get('rel') or t.get('railway') not in ('rail', 'abandoned', 'disused', 'narrow_gauge'): continue
            y = year_of(t)
            if (y and y > year) or t.get('bridge') not in (None, 'no') or t.get('tunnel') not in (None, 'no'): continue
            if t.get('usage') in ('industrial', 'military', 'tourism') or t.get('service') in ('yard', 'siding', 'spur'): continue
            for q_, nd in enumerate(w['nodes']):
                a_ = w['nodes'][max(0, q_ - 1)]; b_ = w['nodes'][min(len(w['nodes']) - 1, q_ + 1)]
                if a_ in XY and b_ in XY and a_ != b_: rn[nd] = (t, (XY[b_][0] - XY[a_][0], XY[b_][1] - XY[a_][1]))
        for nd in path:
            if nd in rn and nd in XY:
                px, pz = XY[nd]; k = int(np.argmin((X - px) ** 2 + (Z - pz) ** 2))
                if br[k]: continue
                t, (rx, rz) = rn[nd]; rl = math.hypot(rx, rz) or 1
                ang = math.asin(max(-1, min(1, (T[k][0] * rz - T[k][1] * rx) / rl)))
                if abs(ang) < 0.35: continue
                xings.append({'i': k, 'ang': round(math.pi / 2 - abs(ang), 3) * (1 if ang >= 0 else -1), 'name': name_of(t, rail=True)})
    xs = []
    for x in sorted(xings, key=lambda q: q['i']):
        if not xs or x['i'] - xs[-1]['i'] > 12: xs.append(x)
    for x in xs:
        for q in range(max(0, x['i'] - 2), min(n, x['i'] + 3)): S[q] = TY['rail']
    # берег моря
    coast_runs = []
    if coast:
        cpts = []
        for t, L in coast:
            for c, d in zip(L, L[1:]):
                m = max(1, int(math.dist(c, d) / 40))
                for q in range(m): cpts.append((c[0] + (d[0] - c[0]) * q / m, c[1] + (d[1] - c[1]) * q / m))
        C = np.array(cpts) if cpts else None
        if C is not None and len(C):
            side = [0] * n
            for k in range(n):
                d2 = (C[:, 0] - X[k]) ** 2 + (C[:, 1] - Z[k]) ** 2; j = int(np.argmin(d2))
                if d2[j] < 380 ** 2 and S[k] in (0, 3, 4, 9):
                    s = (C[j, 0] - X[k]) * N[k][0] + (C[j, 1] - Z[k]) * N[k][1]; side[k] = 1 if s > 0 else -1
            k = 0
            while k < n:
                if side[k]:
                    j = k
                    while j + 1 < n and side[j + 1] == side[k]: j += 1
                    if j - k >= 20:
                        coast_runs.append({'i0': k, 'i1': j, 'side': side[k]})
                        for q in range(k, j + 1): S[q] = TY['coast']
                    k = j + 1
                else: k += 1
    # ---------- приметы (соборы, замки, мельницы…) и лучший кусок длинного маршрута ----------
    rb = [pr.ll(float(X.min()) - 2600, float(Z.min()) - 2600), pr.ll(float(X.max()) + 2600, float(Z.max()) + 2600)]
    rf = [pr.ll(float(X.min()) - 8000, float(Z.min()) - 8000), pr.ll(float(X.max()) + 8000, float(Z.max()) + 8000)]
    bbn = '%.5f,%.5f,%.5f,%.5f' % (rb[0][0], rb[0][1], rb[1][0], rb[1][1]); bbf = '%.5f,%.5f,%.5f,%.5f' % (rf[0][0], rf[0][1], rf[1][0], rf[1][1])
    try: LM = LMm.landmarks(pr, bbn, bbf, list(zip(X.tolist(), Z.tolist())), year, R.get('host', 'fr'), overpass, R.get('lang'))
    except Exception as e: LM = []; LOG('  landmarks fail', repr(e)[:200])
    maxn = int(R.get('maxkm', 12) * 1000 / STEP)
    if not closed and n > maxn:
        sc = np.zeros(n)
        for b in bridges: sc[b['i']] += 4
        for x in xs: sc[x['i']] += 2.5
        for c in coast_runs: sc[c['i0']:c['i1'] + 1] += 0.02
        for k in range(1, n):
            if S[k] == TY['town'] and S[k - 1] != TY['town']: sc[k] += 1.5
            if S[k] == TY['serp']: sc[k] += 0.03
        for o in LM:
            if not o.get('far'): sc[min(n - 1, o['i'])] += 0.6 * LMm.IMP.get(o['k'], 1) / max(1.0, o['d'] / 400.0)
        cs = np.concatenate([[0], np.cumsum(sc)]); best, a = -1, 0
        for st in range(0, n - maxn + 1, 10):
            v = cs[st + maxn - 8] - cs[st + 8] - st * 0.0002
            if v > best: best, a = v, st
        b = a + maxn
        LOG('  crop', n, '→', maxn, 'points from', a, 'score', round(float(best), 2))
        X, Z, Y = X[a:b], Z[a:b], Y[a:b]; raw = raw[a:b]; S = S[a:b]; town_at = town_at[a:b]; br = br[a:b]; route_wid = route_wid[a:b]; T = T[a:b]; N = N[a:b]; K = K[a:b]
        bridges = [dict(q, i=q['i'] - a, i0=q['i0'] - a, i1=q['i1'] - a) for q in bridges if a <= q['i'] < b]
        xs = [dict(q, i=q['i'] - a) for q in xs if a <= q['i'] < b]
        coast_runs = [dict(c, i0=max(0, c['i0'] - a), i1=min(b - a - 1, c['i1'] - a)) for c in coast_runs if c['i1'] >= a and c['i0'] < b]
        n = b - a
    if LM:
        RXc, RZc = X.tolist(), Z.tolist()
        for o in LM:
            d2 = [(RXc[i] - o['x']) ** 2 + (RZc[i] - o['z']) ** 2 for i in range(0, n, 2)]; j = int(np.argmin(d2)); o['i'] = j * 2; o['d'] = round(math.sqrt(d2[j]))
        LM = [o for o in LM if o.get('far') or o['d'] < 2500]
    # короткие куски — к соседям (кроме мостов и переездов)
    def runs(S):
        out = []; k = 0
        while k < n:
            j = k
            while j + 1 < n and S[j + 1] == S[k]: j += 1
            out.append([S[k], k, j]); k = j + 1
        return out
    for _ in range(3):
        rr = runs(S)
        for a in range(len(rr)):
            t, i0, i1 = rr[a]
            if i1 - i0 < 6 and t not in (TY['bridge'], TY['rail']):
                nb = rr[a - 1][0] if a > 0 else (rr[a + 1][0] if a + 1 < len(rr) else 0)
                for q in range(i0, i1 + 1): S[q] = nb
    segs = []
    for t, i0, i1 in runs(S):
        e = [t, i0, i1]
        if t in (TY['town'], TY['village']):
            ps = [town_at[q] for q in range(i0, i1 + 1) if town_at[q]]
            if ps: e.append(ps[len(ps) // 2]['name'])
        segs.append(e)
    # ---------- сетки высот ----------
    def grid(cell, pad):
        x0, x1 = float(X.min()) - pad, float(X.max()) + pad; z0, z1 = float(Z.min()) - pad, float(Z.max()) + pad
        nx = int(math.ceil((x1 - x0) / cell)) + 1; nz = int(math.ceil((z1 - z0) / cell)) + 1
        gx, gz = np.meshgrid(x0 + np.arange(nx) * cell, z0 + np.arange(nz) * cell)
        H = demxz(gx.ravel(), gz.ravel()).reshape(nz, nx)
        return {'x0': round(x0, 1), 'z0': round(z0, 1), 'S': cell, 'nx': nx, 'nz': nz, 'h': pack_grid(H)}, H
    near, Hn = grid(50.0, 2400.0); far, Hf = grid(250.0, 9500.0)
    # ---------- покров земли на той же сетке 50 м: 1 лес, 2 город (в границах года гонки), 3 вода, 4 виноградник ----------
    near['cover'] = cover_grid(near, forest, vine, water, rivers, places)
    # ---------- палитра ----------
    samp = []
    for k in range(0, n, 6):
        for off in (70, 150, 260, 380):
            for sd in (1, -1):
                samp.append(pr.ll(X[k] + N[k][0] * off * sd, Z[k] + N[k][1] * off * sd))
    try: pal, nt = s2_palette(la0, la1, lo0, lo1, samp)
    except Exception as e: pal, nt = None, 0; LOG('  palette fail', repr(e)[:200])
    LOG('  palette', pal)
    # ---------- карта для заставки ----------
    def lls(P, eps):
        Q = dp_simplify(P, eps); return [[round(a, 5), round(b, 5)] for a, b in (pr.ll(x, z) for x, z in Q)]
    bx0, bx1, bz0, bz1 = float(X.min()) - 1800, float(X.max()) + 1800, float(Z.min()) - 1800, float(Z.max()) + 1800
    inb = lambda P: any(bx0 <= x <= bx1 and bz0 <= z <= bz1 for x, z in P)
    mp = {'route': lls(list(zip(X, Z)), 12), 'bbox': [list(map(lambda v: round(v, 5), pr.ll(bx0, bz0))), list(map(lambda v: round(v, 5), pr.ll(bx1, bz1)))],
          'rivers': [{'n': name_of(t), 'p': lls(L, 25)} for t, L in rivers if len(L) > 1 and inb(L) and t.get('waterway') in ('river', 'canal')][:30],
          'rails': [lls(L, 30) for t, L in rails if len(L) > 1 and inb(L) and t.get('railway') == 'rail'][:30],
          'coast': [lls(L, 30) for t, L in coast if len(L) > 1 and inb(L)][:20],
          'towns': sorted([{'n': p['name'], 'll': [round(v, 5) for v in pr.ll(p['x'], p['z'])], 'pop': p['pop'], 'pl': p['pl']} for p in places if bx0 <= p['x'] <= bx1 and bz0 <= p['z'] <= bz1 and p['pl'] != 'hamlet'], key=lambda q: -q['pop'])[:24]}
    # ---------- приметы для заставки ----------
    notes = []
    for e in segs:
        if e[0] == TY['town'] and len(e) > 3: notes.append({'i': e[1], 't': 'town', 'n': e[3]})
    for b in bridges: notes.append({'i': b['i'], 't': 'bridge', 'n': b['name']})
    for x in xs: notes.append({'i': x['i'], 't': 'rail', 'n': x['name']})
    for c in coast_runs: notes.append({'i': c['i0'], 't': 'coast'})
    for o in sorted([o for o in LM if not o.get('far') and o.get('n') and o['d'] < 900], key=lambda o: -o['sc'])[:3]: notes.append({'i': o['i'], 't': 'lm', 'n': o['n'], 'k': o['k']})
    w = int(1000 / STEP)
    if n > w:
        rise = [(Y[k + w] - Y[k], k) for k in range(0, n - w, 10)]
        up = max(rise); dn = min(rise)
        if up[0] > 35: notes.append({'i': up[1], 't': 'climb', 'm': int(up[0])})
        if dn[0] < -35: notes.append({'i': dn[1], 't': 'descent', 'm': int(-dn[0])})
    notes.sort(key=lambda q: q['i'])
    # ---------- результат ----------
    y0 = float(Y[0])
    out = {'id': rid, 'name': R['name'], 'year': year, 'host': R['host'], 'kind': R['kind'], 'about': R.get('about', ''), 'closed': closed, 'step': STEP,
           'll0': [round(lat0, 6), round(lon0, 6)], 'y0': round(y0, 1),
           'pts': [[int(round(X[k] * 10)), int(round(Z[k] * 10)), int(round((Y[k] - y0) * 10))] for k in range(n)],
           'seg': segs, 'bridges': bridges, 'rails': xs, 'coast': coast_runs, 'lm': [{k: v for k, v in o.items() if k not in ('sc',)} for o in LM],
           'near': near, 'far': far, 'pal': pal, 'map': mp, 'notes': notes,
           'era': {'year': year, 'pop': popk, 'removed': removed, 'rails_kept': len(rails), 'rail_years': sorted({y for y in (year_of(t) for t, L in rails) if y})},
           'src': {'dem': 'Copernicus DEM GLO-30 (%d tiles)' % ntiles, 'osm': '© OpenStreetMap contributors (ODbL), Overpass API', 's2': 'Sentinel-2 cloudless 2016 by EOX IT Services GmbH (CC BY 4.0)' if pal else '',
                   'at': time.strftime('%Y-%m-%d')}}
    # 0.81 · трассы: «dump_osm81» — сырые гоночные дороги OSM рядом с трассой (имя, узлы, широта/долгота), чтобы собрать круг нужного года вручную
    if R.get('dump_osm81'):
        out['osm81'] = [{'name': w['tags'].get('name', ''), 'ref': w['tags'].get('ref', ''), 'old': w['tags'].get('old_name', '') or w['tags'].get('old_ref', ''), 'hw': w['tags'].get('highway'), 'nodes': w['nodes'],
                         'll': [[round(v, 6) for v in pr.ll(*XY[nd])] for nd in w['nodes'] if nd in XY]}
                        for w in ways if not w.get('rel') and (w['tags'].get('highway') == 'raceway' or (R['dump_osm81'] == 'all' and w['tags'].get('highway')))]
        # 81.Т21: аэродромные трассы шли по ВПП и рулёжкам, парковые — по дорожкам: их в общей выборке дорог нет
        if R['dump_osm81'] == 'all':
            for w in ways:
                a = w['tags'].get('aeroway')
                if a in ('runway', 'taxiway', 'apron') and not w.get('rel'):
                    out['osm81'].append({'name': w['tags'].get('name', ''), 'ref': w['tags'].get('ref', ''), 'old': '', 'hw': 'aeroway:' + a, 'nodes': w['nodes'],
                                         'll': [[round(v, 6) for v in pr.ll(*XY[nd])] for nd in w['nodes'] if nd in XY]})
        if R.get('paths81'):
            try:
                J = overpass('[out:json][timeout:180];way["highway"~"^(footway|path|pedestrian|cycleway|track|service|bridleway)$"](%s);out geom;' % bb)
                for e in J.get('elements', []):
                    if e.get('type') == 'way' and e.get('geometry'):
                        out['osm81'].append({'name': e.get('tags', {}).get('name', ''), 'ref': '', 'old': e.get('tags', {}).get('old_name', ''), 'hw': e.get('tags', {}).get('highway'),
                                             'nodes': e.get('nodes', []), 'll': [[round(g['lat'], 6), round(g['lon'], 6)] for g in e['geometry']]})
            except Exception as e: LOG('  paths81 fail', repr(e)[:200])
        LOG('  osm81 dump', len(out['osm81']), 'ways')
    js = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    os.makedirs(out_dir, exist_ok=True); open(os.path.join(out_dir, rid + '.json'), 'w', encoding='utf-8').write(js)
    LOG('  ->', rid + '.json', round(len(js) / 1024), 'KB,', n, 'points,', len(segs), 'segments, bridges', [b['name'] for b in bridges], 'rails', len(xs), 'coast', len(coast_runs))
    try: preview(out_dir, rid, X, Z, S, Hn, near, bridges, xs, places, rivers, TY,
                 roads=lines(lambda t: t.get('highway') in ('motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'raceway')), lm=LM)
    except Exception as e: LOG('  preview fail', repr(e)[:200])

def cover_grid(G, forest, vine, water, rivers, places):
    from PIL import Image, ImageDraw
    nx, nz, x0, z0, S0 = G['nx'], G['nz'], G['x0'], G['z0'], G['S']
    im = Image.new('L', (nx, nz), 0); d = ImageDraw.Draw(im)
    P = lambda p: ((p[0] - x0) / S0, (p[1] - z0) / S0)
    for poly in forest: d.polygon([P(p) for p in poly], fill=1)
    for poly in vine: d.polygon([P(p) for p in poly], fill=4)
    for p in places:
        r = p['r'] * 0.9 / S0; c = P((p['x'], p['z'])); d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=2)
    for poly in water: d.polygon([P(p) for p in poly], fill=3)
    for t, L in rivers:
        if len(L) < 2 or t.get('waterway') == 'stream': continue
        try: wd = float(str(t.get('width', '')).split()[0])
        except Exception: wd = 25.0 if t.get('waterway') == 'river' else 14.0
        d.line([P(p) for p in L], fill=3, width=max(1, int(round(wd / S0))))
    A = np.asarray(im, dtype=np.uint8); rows = []
    for j in range(nz):
        r = A[j]; out = []; k = 0
        while k < nx:
            v = int(r[k]); e = k
            while e + 1 < nx and r[e + 1] == v: e += 1
            out += [v, e - k + 1]; k = e + 1
        rows.append(out)
    frac = {c: round(float((A == c).mean()), 3) for c in (1, 2, 3, 4)}
    LOG('  cover', frac)
    return rows

def preview(out_dir, rid, X, Z, S, Hn, near, bridges, xs, places, rivers, TY, roads=(), lm=()):
    from PIL import Image, ImageDraw
    nz, nx = Hn.shape; lo, hi = float(np.percentile(Hn, 1)), float(np.percentile(Hn, 99)) + 1e-3
    g = np.clip((Hn - lo) / (hi - lo) * 200 + 40, 0, 255).astype(np.uint8)[::-1]
    im = Image.fromarray(g).convert('RGB'); sc = max(1, int(900 / max(nx, nz))); im = im.resize((nx * sc, nz * sc)); d = ImageDraw.Draw(im)
    x0, z0, S0 = near['x0'], near['z0'], near['S']
    P = lambda x, z: ((x - x0) / S0 * sc, (nz - 1 - (z - z0) / S0) * sc)
    for t, L in rivers:
        if len(L) > 1: d.line([P(*p) for p in L], fill=(60, 110, 200), width=2)
    labeled = set()
    for t, L in roads:  # дороги вокруг — тонко, с номером: видно, куда можно перенести опорные точки
        if len(L) < 2: continue
        hw = t.get('highway'); c = {'motorway': (200, 120, 255), 'trunk': (255, 140, 200), 'primary': (230, 230, 230), 'raceway': (255, 80, 255)}.get(hw, (150, 150, 150))
        d.line([P(*p) for p in L], fill=c, width=1)
        lab = t.get('ref') or ''
        if lab and lab not in labeled and len(L) > 3:
            labeled.add(lab); m = L[len(L) // 2]; q = P(*m); d.text((q[0] + 2, q[1] + 2), lab[:10], fill=c)
    col = {0: (220, 200, 90), 1: (220, 60, 60), 2: (240, 140, 90), 3: (30, 120, 40), 4: (120, 200, 120), 5: (60, 160, 255), 6: (255, 255, 255), 7: (200, 90, 200), 8: (40, 220, 220), 9: (150, 60, 160)}
    for k in range(len(X) - 1): d.line([P(X[k], Z[k]), P(X[k + 1], Z[k + 1])], fill=col.get(S[k], (255, 255, 0)), width=4)
    for p in places:
        q = P(p['x'], p['z']); d.ellipse([q[0] - 3, q[1] - 3, q[0] + 3, q[1] + 3], outline=(255, 255, 255)); d.text((q[0] + 4, q[1] - 6), (p['name0'] or '')[:18], fill=(255, 255, 255))
    for x in xs:
        q = P(X[x['i']], Z[x['i']]); d.rectangle([q[0] - 4, q[1] - 4, q[0] + 4, q[1] + 4], outline=(255, 255, 255), width=2)
    for o in lm or ():
        try:
            q = P(o['x'], o['z']); d.polygon([(q[0], q[1] - 5), (q[0] - 4, q[1] + 3), (q[0] + 4, q[1] + 3)], outline=(255, 220, 0))
        except Exception: pass
    if len(X): q = P(X[0], Z[0]); d.ellipse([q[0] - 6, q[1] - 6, q[0] + 6, q[1] + 6], outline=(0, 255, 0), width=3)
    im.save(os.path.join(out_dir, rid + '.png'))

def run(log=print):
    global LOG; LOG = log
    # 0.81 · трассы, 81.Т14: «terrain_pits81.txt» — только выгрузка боксов и пит-лейнов OSM у готовых мест (рельеф не строится)
    fp = os.path.join(TOOLS, 'terrain_pits81.txt')
    if os.path.exists(fp):
        ids = [l.strip() for l in open(fp, encoding='utf-8') if l.strip() and not l.startswith('#')]
        if ids: return pits81(ids, log)
    # 0.81 · трассы, развилка 16 (решение автора 14.12): «terrain_sf81.txt» — только поиск настоящей линии старта/финиша в OSM у готовых мест
    fs_ = os.path.join(TOOLS, 'terrain_sf81.txt')
    if os.path.exists(fs_):
        ids = [l.strip() for l in open(fs_, encoding='utf-8') if l.strip() and not l.startswith('#')]
        if ids: return sf81(ids, log)
    # 0.81 · трассы, 81.Т21 (слово автора 15.12 «я просил реальные трассы»): «terrain_find81.json» — поиск трассы в OSM по названию
    # и выгрузка гоночных дорог и треков вокруг (рельеф не строится); круг года собирается по выгрузке вне CI
    ff = os.path.join(TOOLS, 'terrain_find81.json')
    if os.path.exists(ff):
        L = json.load(open(ff, encoding='utf-8'))
        if L: return find81(L, log)
    cfg = json.load(open(os.path.join(TOOLS, 'terrain_races.json'), encoding='utf-8'))
    out_dir = os.environ.get('TERRAIN_OUT') or os.path.join(MEDIA, 'terrain'); only = os.environ.get('TERRAIN_ONLY', '')
    fo = os.path.join(TOOLS, 'terrain_only.txt')
    if not only and os.path.exists(fo): only = ','.join(l.strip() for l in open(fo, encoding='utf-8') if l.strip() and not l.startswith('#'))
    shard = os.environ.get('TERRAIN_SHARD', '')  # «k/N» — для параллельных заданий в CI
    k_, n_ = (int(shard.split('/')[0]), int(shard.split('/')[1])) if shard else (0, 1)
    sel = [R for R in cfg['races'] if not (only and only != 'all' and R['id'] not in only.split(','))]
    sel = sorted(sel, key=lambda R: R['id'])
    for idx, R in enumerate(sel):
        if idx % n_ != k_: continue
        try: build_race(R, out_dir)
        except Exception as e:
            import traceback; LOG('terrain fail', R['id'], repr(e)); LOG(traceback.format_exc()[-1500:])
        time.sleep(3)

def pits81(ids, log):
    """Боксы и пит-лейны OSM рядом с готовым местом: пит-лейн (service=pit_lane, raceway=pitlane, имя с Pit/Box/Stand),
    здания боксов и трибуны. Пишет <id>.pits81.json: ломаные в широте/долготе и в координатах карты (x — восток, z — север)."""
    out_dir = os.environ.get('TERRAIN_OUT') or os.path.join(MEDIA, 'terrain')
    shard = os.environ.get('TERRAIN_SHARD', ''); k_, n_ = (int(shard.split('/')[0]), int(shard.split('/')[1])) if shard else (0, 1)
    os.makedirs(out_dir, exist_ok=True)
    for idx, rid in enumerate(sorted(ids)):
        if idx % n_ != k_: continue
        try:
            f = os.path.join(MEDIA, 'terrain', rid + '.json')
            if not os.path.exists(f): log('pits81: нет места', rid); continue
            D = json.load(open(f, encoding='utf-8')); lat0, lon0 = D['ll0']; pr = Proj(lat0, lon0)
            xs = [p[0] / 10 for p in D['pts']]; zs = [p[1] / 10 for p in D['pts']]   # pts — дециметры: x, z, высота
            m = 400
            la0, lo0 = pr.ll(min(xs) - m, min(zs) - m); la1, lo1 = pr.ll(max(xs) + m, max(zs) + m)
            bb = '(%.6f,%.6f,%.6f,%.6f)' % (min(la0, la1), min(lo0, lo1), max(la0, la1), max(lo0, lo1))
            rx = '[Pp]it|[Bb]ox|[Ss]tand|[Tt]ribun|[Pp]addock|[Gg]arage|[Ss]tands|Boxen|Pitstraat'
            q = ('[out:json][timeout:180];(' + 'way["service"="pit_lane"]%s;way["raceway"~"pit"]%s;way["highway"]["name"~"%s"]%s;'
                 'way["building"]["name"~"%s"]%s;way["building"~"grandstand|pit"]%s;way["leisure"="stadium"]["name"~"%s"]%s;way["man_made"~"grandstand"]%s;'
                 ');out geom tags;') % (bb, bb, rx, bb, rx, bb, bb, rx, bb, bb)
            J = overpass(q); W = []
            for e in J.get('elements', []):
                g = e.get('geometry') or []
                if len(g) < 2: continue
                W.append({'id': e.get('id'), 'tags': {k: v for k, v in (e.get('tags') or {}).items() if k in ('name', 'highway', 'service', 'raceway', 'building', 'man_made', 'leisure', 'ref', 'oneway', 'start_date')},
                          'll': [[round(p['lat'], 6), round(p['lon'], 6)] for p in g],
                          'xz': [[round(v, 1) for v in pr.xy(p['lat'], p['lon'])] for p in g]})
            json.dump({'id': rid, 'll0': D['ll0'], 'n': len(W), 'ways': W, 'src': '© OpenStreetMap contributors (ODbL), Overpass API', 'at': time.strftime('%Y-%m-%d')},
                      open(os.path.join(out_dir, rid + '.pits81.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
            log('pits81', rid, len(W), 'ways')
        except Exception as e:
            import traceback; log('pits81 fail', rid, repr(e)); log(traceback.format_exc()[-800:])
        time.sleep(2)

def sf81(ids, log):
    """Линия старта и финиша OSM рядом с готовым местом: узлы и линии с тегами или именами старта/финиша/хронометража
    (raceway=*, sport=motor, name/description со Start, Finish, Ziel, Arrivée, Traguardo, Meta, Finish line, Timing).
    Пишет <id>.sf81.json: элементы в широте/долготе и в координатах карты (x — восток, z — север)."""
    out_dir = os.environ.get('TERRAIN_OUT') or os.path.join(MEDIA, 'terrain')
    os.makedirs(out_dir, exist_ok=True)
    shard = os.environ.get('TERRAIN_SHARD', ''); k_, n_ = (int(shard.split('/')[0]), int(shard.split('/')[1])) if shard else (0, 1)
    rx = '[Ff]inish|[Zz]iel|[Aa]rriv|[Tt]raguardo|[Ll]inea de meta|[Ss]tart|[Tt]iming|[Cc]ontrol [Ll]ine|[Ss]tart/[Ff]inish|[Ll]igne'
    for idx, rid in enumerate(sorted(ids)):
        if idx % n_ != k_: continue
        try:
            f = os.path.join(MEDIA, 'terrain', rid + '.json')
            if not os.path.exists(f): log('sf81: нет места', rid); continue
            D = json.load(open(f, encoding='utf-8')); lat0, lon0 = D['ll0']; pr = Proj(lat0, lon0)
            xs = [p[0] / 10 for p in D['pts']]; zs = [p[1] / 10 for p in D['pts']]
            m = 150
            la0, lo0 = pr.ll(min(xs) - m, min(zs) - m); la1, lo1 = pr.ll(max(xs) + m, max(zs) + m)
            bb = '(%.6f,%.6f,%.6f,%.6f)' % (min(la0, la1), min(lo0, lo1), max(la0, la1), max(lo0, lo1))
            q = ('[out:json][timeout:180];(' + 'nw["raceway"]%s;nw["name"~"%s"]%s;nw["description"~"%s"]%s;nw["note"~"%s"]%s;'
                 'nw["sport"="motor"]["name"]%s;nw["highway"="raceway"]["name"~"%s"]%s;nw["timing"]%s;'
                 ');out geom tags;') % (bb, rx, bb, rx, bb, rx, bb, bb, rx, bb, bb)
            J = overpass(q); W = []
            for e in J.get('elements', []):
                t = e.get('tags') or {}
                if t.get('building') or t.get('amenity') or t.get('shop'): continue
                g = e.get('geometry') or ([{'lat': e['lat'], 'lon': e['lon']}] if 'lat' in e else [])
                if not g: continue
                if e['type'] == 'way' and t.get('highway') == 'raceway' and len(g) > 40 and not any(k in t for k in ('raceway', 'timing')): continue   # весь круг — не линия
                W.append({'type': e['type'], 'id': e.get('id'), 'tags': {k: v for k, v in t.items() if k in ('name', 'highway', 'raceway', 'sport', 'description', 'note', 'timing', 'service', 'barrier', 'man_made')},
                          'll': [[round(p['lat'], 6), round(p['lon'], 6)] for p in g],
                          'xz': [[round(v, 1) for v in pr.xy(p['lat'], p['lon'])] for p in g]})
            json.dump({'id': rid, 'll0': D['ll0'], 'n': len(W), 'els': W, 'src': '© OpenStreetMap contributors (ODbL), Overpass API', 'at': time.strftime('%Y-%m-%d')},
                      open(os.path.join(out_dir, rid + '.sf81.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
            log('sf81', rid, len(W), 'els')
        except Exception as e:
            import traceback; log('sf81 fail', rid, repr(e)); log(traceback.format_exc()[-800:])
        time.sleep(2)

def find81(L, log):
    """Трасса по названию: точка — из справочника (ll) или Nominatim (q — варианты имени), вокруг — все highway=raceway,
    leisure=track, leisure=stadium/sports_centre со sport=motor… Пишет <id>.find81.json: точку, кандидатов геокодера и линии
    в широте/долготе и в метрах от точки (x — восток, z — север)."""
    out_dir = os.environ.get('TERRAIN_OUT') or os.path.join(MEDIA, 'terrain')
    os.makedirs(out_dir, exist_ok=True)
    shard = os.environ.get('TERRAIN_SHARD', ''); k_, n_ = (int(shard.split('/')[0]), int(shard.split('/')[1])) if shard else (0, 1)
    for idx, T in enumerate(sorted(L, key=lambda t: t['id'])):
        if idx % n_ != k_: continue
        rid = T['id']
        try:
            cand = []
            ll = T.get('ll')
            if not ll:
                for q in T.get('q') or []:
                    try:
                        u = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({'q': q, 'format': 'json', 'limit': 5, **({'countrycodes': T['cc']} if T.get('cc') else {})})
                        r = json.loads(http(u, timeout=60)); time.sleep(1.2)
                    except Exception as e:
                        log('find81 geocode fail', q, repr(e)); r = []
                    for c in r: cand.append({'q': q, 'll': [float(c['lat']), float(c['lon'])], 'cls': c.get('class'), 'type': c.get('type'), 'name': c.get('display_name', '')[:120]})
                    good = [c for c in cand if c['cls'] in ('highway', 'leisure', 'landuse', 'sport') or c['type'] in ('raceway', 'track', 'stadium', 'sports_centre')]
                    if good: ll = good[0]['ll']; break
                if not ll and cand: ll = cand[0]['ll']
            if not ll:
                json.dump({'id': rid, 'q': T.get('q'), 'll': None, 'cand': cand, 'n': 0, 'ways': []}, open(os.path.join(out_dir, rid + '.find81.json'), 'w', encoding='utf-8'), ensure_ascii=False)
                log('find81', rid, 'нет точки'); continue
            lat0, lon0 = ll; pr = Proj(lat0, lon0); R_ = int(T.get('r') or 3000)
            a = '(around:%d,%.6f,%.6f)' % (R_, lat0, lon0)
            q = ('[out:json][timeout:180];(way["highway"="raceway"]%s;way["leisure"="track"]%s;way["leisure"="stadium"]["sport"]%s;'
                 'way["sport"~"motor|racing|karting|motocross"]%s;relation["highway"="raceway"]%s;relation["leisure"="track"]%s;'
                 'way["leisure"="sports_centre"]["sport"~"motor"]%s;);out geom tags;') % (a, a, a, a, a, a, a)
            J = overpass(q); W = []
            for e in J.get('elements', []):
                t = e.get('tags') or {}
                gs = []
                if e['type'] == 'way' and e.get('geometry'): gs = [e['geometry']]
                elif e['type'] == 'relation':
                    gs = [m['geometry'] for m in e.get('members', []) if m.get('geometry')]
                for g in gs:
                    W.append({'id': e.get('id'), 'rel': e['type'] == 'relation', 'tags': {k: v for k, v in t.items() if k in ('name', 'highway', 'leisure', 'sport', 'surface', 'area', 'oneway', 'raceway', 'description', 'length', 'lanes', 'service', 'note', 'start_date', 'end_date', 'disused')},
                              'll': [[round(p['lat'], 6), round(p['lon'], 6)] for p in g],
                              'xz': [[round(v, 1) for v in pr.xy(p['lat'], p['lon'])] for p in g]})
            json.dump({'id': rid, 'q': T.get('q'), 'll': ll, 'cand': cand, 'r': R_, 'n': len(W), 'ways': W, 'src': '© OpenStreetMap contributors (ODbL), Overpass API, Nominatim', 'at': time.strftime('%Y-%m-%d')},
                      open(os.path.join(out_dir, rid + '.find81.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
            log('find81', rid, len(W), 'ways')
        except Exception as e:
            import traceback; log('find81 fail', rid, repr(e)); log(traceback.format_exc()[-800:])
        time.sleep(2)

if __name__ == '__main__':
    run()
