#!/usr/bin/env python3
"""0.81 · трассы, 81.Т21: круг трассы из выгрузки OSM «Рельефа» (<id>.find81.json, ветка media).
Гоночные дороги (highway=raceway) и треки (leisure=track) — граф; круги графа перебираются, берётся круг, длина которого ближе всего
к длине круга по источнику (справочник gaz_*.tsv, поле layouts); без длины — самый длинный круг из гоночных дорог.
Пит-лейны и подъезды не берутся. Пишет loops81.json (круги в широте/долготе) и contact81.png (листы для сверки).
Запуск: python3 -I assemble81.py <папка с *.find81.json> [выход]"""
import json, math, os, re, sys, glob, csv
import networkx as nx

D = os.path.dirname(os.path.abspath(__file__))
src = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else D

def rd(f): return list(csv.DictReader(open(f, encoding='utf-8'), delimiter='\t'))
LAY = {}   # имя трассы → [(y0, y1, имя варианта, км)]
for p in ('gaz_part1.tsv', 'gaz_part2.tsv', 'gaz_part3.tsv'):
    f = os.path.join(D, p)
    if not os.path.exists(f): continue
    for r in rd(f):
        L = []
        for part in (r.get('layouts') or '').split('|'):
            m = re.match(r'\s*(\d{4})?\s*-?\s*(\d{4})?\s*:(.*):\s*([\d.]+)\s*$', part)
            if m:
                try: L.append((int(m.group(1) or 0), int(m.group(2) or 9999), m.group(3).strip(), float(m.group(4))))
                except ValueError: pass
        if L: LAY[r['track']] = L; LAY[r.get('canonical') or r['track']] = L

import unicodedata
def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(.*?\)', '', s); s = re.sub(r'[^a-z0-9]+', '_', s).strip('_')
    return 'm81s_' + s[:40]
TGT = {}   # id → длины круга, м, по источникам (NASCAR, чемпионат США, дистанции этапов, Trans-Am/Can-Am/IMSA)
def tg(name, km):
    try: km = float(km)
    except (TypeError, ValueError): return
    if 0.15 < km < 30: TGT.setdefault(slug(name), []).append(km * 1000)
S_ = os.path.join(D, '..')
for r in rd(os.path.join(S_, 'nascar.tsv')): tg(r['track'], float(r['track_length_miles'] or 0) * 1.609344 if r.get('track_length_miles') else None)
for r in rd(os.path.join(S_, 'champcar.tsv')): tg(r['track'], float(r['length_miles']) * 1.609344 if r.get('length_miles') else None)
for f in ('cal/dist_btcc.tsv', 'cal/dist_nat.tsv', 'cal/cal_btcc_atcc_drm_dtm.tsv', 'cal/cal_jp_eu.tsv', 'cal/cal_su_cs_sa_rally.tsv'):
    if os.path.exists(os.path.join(S_, f)):
        for r in rd(os.path.join(S_, f)): tg(r.get('circuit', ''), r.get('lap_km'))
for r in rd(os.path.join(S_, 'cal/distances_us_etrc_rally.tsv')): tg(r['track'], r.get('lap_km'))
# второй проход: справочник по id (second_out*.tsv: layouts по Википедии)
LAYID = {}
for p in sorted(__import__('glob').glob(os.path.join(D, 'second_out*.tsv'))):
    for r in rd(p):
        for part in (r.get('layouts') or '').split('|'):
            m = re.search(r':\s*([\d.]+)\s*$', part.strip())
            if m:
                try: LAYID.setdefault(r['id'], []).append(float(m.group(1)) * 1000)
                except ValueError: pass
PIT = re.compile(r'pit|box|paddock|access|service|drag|kart|karting|motocross|skid|test|rallycross|oval infield|parking', re.I)

def usable(w):
    t = w['tags']
    if t.get('service') in ('pit_lane',) or t.get('raceway') in ('pitlane', 'pit_lane', 'pit'): return False
    if PIT.search(t.get('name', '') or ''): return False
    if t.get('sport') and re.search(r'kart|motocross|bmx|cycling|running|athletics|dog', t['sport']): return False
    if t.get('highway') == 'raceway': return True
    if t.get('leisure') == 'track': return True
    return False

def loops(J, target):
    ws = [w for w in J['ways'] if usable(w)]
    G = nx.Graph(); P = {}
    def key(p): return (round(p[0], 1), round(p[1], 1))
    for wi, w in enumerate(ws):
        xs = w['xz']
        for a, b in zip(xs, xs[1:]):
            ka, kb = key(a), key(b)
            if ka == kb: continue
            P[ka] = a; P[kb] = b
            d = math.dist(a, b)
            if G.has_edge(ka, kb): continue
            G.add_edge(ka, kb, w=d, way=wi)
    if not G.number_of_edges(): return []
    # разрывы в разметке OSM: тупик гоночной дороги в пределах 30 м от другой — соединить (общая правка, третий проход)
    import itertools
    deg1 = [n for n in G if G.degree(n) == 1]
    for a in deg1:
        wa = next(iter(G[a].values()))['way']
        best = None
        for b in G:
            if b == a or any(G[b][x]['way'] == wa for x in G[b]): continue
            d = math.dist(P[a], P[b])
            if d <= 30 and (best is None or d < best[0]): best = (d, b)
        if best and not G.has_edge(a, best[1]): G.add_edge(a, best[1], w=best[0], way=-1)
    CL = []   # замкнутые гоночные линии целиком — сами по себе кандидаты круга
    for w in ws:
        xs = w['xz']
        if len(xs) > 3 and key(xs[0]) == key(xs[-1]):
            L = sum(math.dist(a, b) for a, b in zip(xs, xs[1:]))
            if L > 300: CL.append((L, [key(p) for p in xs]))
    # сжать вершины степени 2 — короче перебор кругов
    H = nx.Graph()
    for comp in nx.connected_components(G):
        S = G.subgraph(comp)
        junc = [n for n in S if S.degree(n) != 2] or [next(iter(S))]
        seen = set()
        for j in junc:
            for nb in S[j]:
                if (j, nb) in seen: continue
                path = [j, nb]; prev, cur = j, nb
                while S.degree(cur) == 2 and cur not in junc:
                    nxt = [x for x in S[cur] if x != prev][0]; prev, cur = cur, nxt; path.append(cur)
                    if cur == j: break
                for a, b in zip(path, path[1:]): seen.add((a, b)); seen.add((b, a))
                L = sum(S[a][b]['w'] for a, b in zip(path, path[1:]))
                u, v = path[0], path[-1]
                if u == v:   # замкнутая линия без развилок
                    H.add_node(('loop', u, len(path)), path=path, L=L); continue
                k = tuple(sorted([u, v])) + (round(L, 1),)
                if H.has_edge(u, v) and abs(H[u][v]['L'] - L) < 1: continue
                if H.has_edge(u, v) or len(path) < 3 and False:   # параллельная ветка — вершина в её средней точке (настоящая точка)
                    h = len(path) // 2
                    if h == 0 or h == len(path) - 1: continue
                    mid = path[h]
                    La = sum(S[a][b]['w'] for a, b in zip(path[:h + 1], path[1:h + 1]))
                    H.add_edge(u, mid, L=La, path=path[:h + 1]); H.add_edge(mid, v, L=L - La, path=path[h:])
                else: H.add_edge(u, v, L=L, path=path)
    C = []
    for n, a in H.nodes(data=True):
        if 'path' in a: C.append((a['L'], a['path']))
    try:
        for i, cyc in enumerate(nx.simple_cycles(H, length_bound=40)):
            if i > 20000: break
            L = 0; pts = []
            ok = True
            for a, b in zip(cyc, cyc[1:] + cyc[:1]):
                e = H[a][b]; p = e['path']
                if p[0] != a: p = p[::-1]
                pts += p[:-1]; L += e['L']
            if L > 600: C.append((L, pts + pts[:1]))
    except Exception as e:
        print('cycles fail', J['id'], e, file=sys.stderr)
    C += CL
    if not C: return []
    def sharp(pts):
        '''резкие изломы (больше 100°) — признак круга через подъезды и служебные дорожки'''
        xs = [P[k] for k in pts]; R = [xs[0]]; acc = 0
        for a, b in zip(xs, xs[1:]):
            acc += math.dist(a, b)
            if acc >= 12: R.append(b); acc = 0
        n = 0
        for a, b, c in zip(R, R[1:], R[2:]):
            v1 = (b[0] - a[0], b[1] - a[1]); v2 = (c[0] - b[0], c[1] - b[1])
            n1, n2 = math.hypot(*v1), math.hypot(*v2)
            if n1 and n2 and (v1[0] * v2[0] + v1[1] * v2[1]) / n1 / n2 < -0.17: n += 1
        return n
    res = []
    for tg in sorted(set(target or [])):
        near = [c for c in C if abs(c[0] - tg) / tg <= 0.08]
        if not near: continue
        best = min(near, key=lambda c: abs(c[0] - tg) / tg + 0.03 * sharp(c[1]))
        if abs(best[0] - tg) / tg <= 0.08 and not any(abs(r['L'] - best[0]) < 5 for r in res):
            res.append({'L': round(best[0]), 'target': round(tg), 'xz': [P[k] for k in best[1]]})
    return res

def to_ll(J, xz):
    lat0, lon0 = J['ll']; kz = 111320.0; kx = 111320.0 * math.cos(math.radians(lat0))
    return [[round(lat0 + z / kz, 6), round(lon0 + x / kx, 6)] for x, z in xz]

def simplify(P, eps=2.0):
    if len(P) < 3: return P
    a, b = P[0], P[-1]; dmax, idx = 0, 0
    for i in range(1, len(P) - 1):
        x0, y0 = P[i]; x1, y1 = a; x2, y2 = b
        den = math.hypot(x2 - x1, y2 - y1) or 1e-9
        d = abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1) / den
        if d > dmax: dmax, idx = d, i
    if dmax > eps: return simplify(P[:idx + 1], eps)[:-1] + simplify(P[idx:], eps)
    return [a, b]

if __name__ == '__main__':
    res = {}
    for f in sorted(glob.glob(os.path.join(src, '*.find81.json'))):
        J = json.load(open(f, encoding='utf-8'))
        if not J.get('ll'): res[J['id']] = {'q': J.get('q'), 'err': 'нет точки'}; continue
        names = J.get('q') or []
        tg = TGT.get(J['id'], [])
        lay = next((LAY[n] for n in names if n in LAY), [])
        tg = sorted(set([round(t) for t in tg] + [round(l[3] * 1000) for l in lay] + [round(t) for t in LAYID.get(J['id'], [])]))
        if not tg: res[J['id']] = {'q': names, 'll': J['ll'], 'err': 'длина круга по источнику не найдена', 'ways': len(J['ways'])}; continue
        try: Ls = loops(J, tg)
        except Exception as e: Ls = []; print('fail', J['id'], e, file=sys.stderr)
        if not Ls: res[J['id']] = {'q': names, 'll': J['ll'], 'err': 'круга нужной длины нет', 'targets': tg, 'ways': len(J['ways'])}; continue
        V = []
        for best in Ls:
            B = best['xz'][:-1] if best['xz'][0] == best['xz'][-1] else best['xz']
            h = len(B) // 2
            xz = simplify(B[:h + 1], 1.5)[:-1] + simplify(B[h:] + B[:1], 1.5)   # замкнутый круг — две половины, иначе вырождается
            V.append({'L': best['L'], 'target': best['target'], 'pts': to_ll(J, xz), 'xz': [[round(x, 1), round(z, 1)] for x, z in xz]})
        res[J['id']] = {'q': names, 'll': J['ll'], 'targets': tg, 'var': V, 'L': V[0]['L'], 'target': V[0]['target'], 'xz': V[0]['xz'], 'pts': V[0]['pts']}
    json.dump(res, open(os.path.join(out, 'loops81.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    import collections
    print(len(res), 'трасс; круг найден (в пределах 8 % длины по источнику):', sum(1 for v in res.values() if 'L' in v), '; вариантов', sum(len(v.get('var', [])) for v in res.values()))
    print(collections.Counter(v.get('err', 'ok') for v in res.values()))
