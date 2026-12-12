#!/usr/bin/env python3
"""0.81 · 3D (81.2, путь 1): готовая 3D-модель легенды (GLB/glTF с допустимой лицензией) → файл игры docs/models81/<id>.js.

  python3 tools/models81/glb81.py <файл.glb> <id легенды> --len 4360 [--fwd +z|-z|+x|-x] [--up +y|+z] [--hi 40000] [--lo 6000]
                                 --author "…" --license "CC BY 4.0" --url "…"

Что делает: облегчает модель (gltfpack, два уровня — подробный для карточки и простой для гонки), ставит носом вперёд (+z),
колёсами на землю (y = 0), по длине из паспорта легенды; цвет — по вершинам (база материала или среднее по текстуре),
материал — по имени и свойствам (стекло, хром, шина, фара, фонарь, краска); пишет треугольники в компактном виде.
Автор, лицензия и адрес идут в файл — из них игра собирает список в «Об игре».
"""
import sys, os, json, base64, argparse, subprocess, tempfile
import numpy as np, trimesh

def kind_of(name, mat):
    n = (name or '').lower()
    pbr = getattr(mat, 'baseColorFactor', None)
    alpha = (pbr[3] / 255.0 if pbr is not None and max(pbr) > 1 else (pbr[3] if pbr is not None else 1.0))
    metal = getattr(mat, 'metallicFactor', 0) or 0; rough = getattr(mat, 'roughnessFactor', 1)
    if any(k in n for k in ('glass', 'window', 'windshield', 'стекл')) or alpha < 0.9: return 'glass'
    if any(k in n for k in ('tyre', 'tire', 'rubber', 'шин')): return 'tyre'
    if any(k in n for k in ('headlight', 'head_light', 'headlamp')): return 'lens2'
    if any(k in n for k in ('taillight', 'tail_light', 'brake', 'rearlight')): return 'lens1'
    if any(k in n for k in ('chrome', 'chrom', 'mirror')) or (metal > 0.7 and (rough if rough is not None else 1) < 0.35): return 'chrome'
    if any(k in n for k in ('interior', 'seat', 'leather')): return 'leather'
    return 'paint'
MID = {'paint': 1, 'glass': 3, 'leather': 9, 'tyre': 14, 'chrome': 16, 'lens1': 17, 'lens2': 17}
LAMP = {'lens1': 1, 'lens2': 2}

def vcolor(g):
    v = g.visual
    try:
        if hasattr(v, 'to_color'): c = v.to_color().vertex_colors
        else: c = v.vertex_colors
        c = np.asarray(c)[:, :3]
        if len(c) == len(g.vertices): return c.astype(np.uint8)
    except Exception: pass
    m = getattr(v, 'material', None); f = getattr(m, 'baseColorFactor', None)
    col = np.array(f[:3] if f is not None else [180, 180, 180], dtype=float)
    if col.max() <= 1.0: col *= 255
    return np.tile(col.astype(np.uint8), (len(g.vertices), 1))

def load(path):
    sc = trimesh.load(path, force='scene')
    P, N, C, M, L, I = [], [], [], [], [], []
    base = 0
    for node in sc.graph.nodes_geometry:
        T, gname = sc.graph[node]; g = sc.geometry[gname].copy(); g.apply_transform(T); name = str(node) + ' ' + str(gname)
        if not isinstance(g, trimesh.Trimesh) or len(g.faces) == 0: continue
        mat = getattr(g.visual, 'material', None); k = kind_of(name + ' ' + (getattr(mat, 'name', '') or ''), mat)
        P.append(g.vertices); N.append(g.vertex_normals); C.append(vcolor(g)); M.append(np.full(len(g.vertices), MID[k])); L.append(np.full(len(g.vertices), LAMP.get(k, 0)))
        I.append(g.faces + base); base += len(g.vertices)
    return [np.concatenate(a) for a in (P, N, C, M, L, I)]

def orient(P, N, fwd, up):
    R = np.eye(3)
    if up == '+z': R = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]]) @ R
    ax = {'+z': 0, '-z': 180, '+x': -90, '-x': 90}[fwd]; a = np.radians(ax)
    R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]) @ R
    return P @ R.T, N @ R.T

def pack(P, N, C, M, L, I, length):
    lo, hi = P.min(0), P.max(0); s = (length / 1000.0) / (hi[2] - lo[2])
    P = (P - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) * s
    q = np.round(P / 0.001).astype(np.int16)                      # миллиметры
    n = np.round(np.clip(N, -1, 1) * 127).astype(np.int8)
    cm = np.concatenate([C.astype(np.uint8), M.reshape(-1, 1).astype(np.uint8), L.reshape(-1, 1).astype(np.uint8)], 1)
    idx = I.astype(np.uint32 if len(P) > 65535 else np.uint16)
    b = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
    return {'v': int(len(P)), 't': int(len(I)), 'p': b(q), 'n': b(n), 'c': b(cm), 'i': b(idx), 'i32': int(len(P) > 65535)}

def simplify(src, ratio, out):
    subprocess.run([os.environ.get('GLTFPACK', 'gltfpack'), '-i', src, '-o', out, '-si', str(ratio), '-noq', '-kn'], check=True, stdout=subprocess.DEVNULL)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('id'); ap.add_argument('--len', type=float, required=True)
    ap.add_argument('--fwd', default='+z'); ap.add_argument('--up', default='+y'); ap.add_argument('--hi', type=int, default=40000); ap.add_argument('--lo', type=int, default=6000)
    ap.add_argument('--author', required=True); ap.add_argument('--license', required=True); ap.add_argument('--url', required=True); ap.add_argument('--title', default='')
    ap.add_argument('--out', default='docs/models81')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    tot = sum(len(g.faces) for g in trimesh.load(a.src, force='scene').dump(concatenate=False) if isinstance(g, trimesh.Trimesh))
    lods = []
    with tempfile.TemporaryDirectory() as td:
        for tgt in (a.hi, a.lo):
            f = os.path.join(td, f'l{tgt}.glb'); simplify(a.src, min(1.0, tgt / max(1, tot)), f)
            P, N, C, M, L, I = load(f); P, N = orient(P, N, a.fwd, a.up); lods.append(pack(P, N, C, M, L, I, a.len))
    meta = {'id': a.id, 'author': a.author, 'license': a.license, 'url': a.url, 'title': a.title, 'tris_src': int(tot)}
    js = f"M81_ADD({json.dumps(meta, ensure_ascii=False)},{json.dumps(lods)});\n"
    open(os.path.join(a.out, f'{a.id}.js'), 'w').write(js)
    print(a.id, 'треугольников', tot, '→', [l['t'] for l in lods], 'байт', len(js))

if __name__ == '__main__': main()
