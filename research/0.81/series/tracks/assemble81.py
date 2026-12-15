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
                if H.has_edge(u, v):   # параллельная ветка — отдельная вершина посередине
                    mid = ('mid', k); H.add_edge(u, mid, L=L / 2, path=path[:len(path) // 2 + 1]); H.add_edge(mid, v, L=L - L / 2, path=path[len(path) // 2:])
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
    if not C: return []
    if target: C.sort(key=lambda c: abs(c[0] - target))
    else: C.sort(key=lambda c: -c[0])
    res = []
    for L, pts in C[:3]:
        xz = [P[k] for k in pts]
        res.append({'L': round(L), 'xz': xz})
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
        lay = next((LAY[n] for n in names if n in LAY), [])
        tgt = None
        if lay: tgt = max(lay, key=lambda l: l[1] - l[0])[3] * 1000
        try: Ls = loops(J, tgt)
        except Exception as e: Ls = []; print('fail', J['id'], e, file=sys.stderr)
        if not Ls: res[J['id']] = {'q': names, 'll': J['ll'], 'err': 'круга нет', 'ways': len(J['ways'])}; continue
        best = Ls[0]
        xz = simplify(best['xz'], 1.5)
        res[J['id']] = {'q': names, 'll': J['ll'], 'L': best['L'], 'target': round(tgt) if tgt else None, 'layouts': lay,
                        'alt': [l['L'] for l in Ls[1:]], 'pts': to_ll(J, xz), 'xz': [[round(x, 1), round(z, 1)] for x, z in xz]}
    json.dump(res, open(os.path.join(out, 'loops81.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    ok = sum(1 for v in res.values() if 'L' in v)
    good = sum(1 for v in res.values() if 'L' in v and v['target'] and abs(v['L'] - v['target']) / v['target'] < 0.05)
    print(len(res), 'трасс; круг найден:', ok, '; в пределах 5 % длины по источнику:', good)
