"""Проверка «не копия» для своих пьес 0.80 (ТЗ 8.15, п. 3): ни одной фразы из 8 нот (7 интервалов подряд, без учёта
тональности и ритма), совпадающей:
  1) с другой своей пьесой 0.80 (пьесы не повторяют друг друга);
  2) с мелодиями игры прежних версий (own_tunes.json — свои пьесы, гимны);
  3) с началом известных песен из списка REF ниже — это начальные фразы, записанные интервалами (в полутонах); список
     короткий (только мелодии, которые я помню наверняка), поэтому проверка неполная, и каждую пьесу автор слушает сам.
Повторы внутри одной пьесы (куплет, реприза) — не совпадение.
python3 tools/media/music80/check80.py tunes80.json [own_tunes.json] — печатает совпадения; код 1, если есть."""
import json, os, re, sys

NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
N = 7   # интервалов подряд (8 нот)

def pitches(mel):
    out = []
    for t in mel.replace('|', ' ').split():
        m = re.match(r'^([A-G])(#|b)?(\d)$', t)
        if m: out.append(NOTE[m.group(1)] + {'#': 1, 'b': -1, None: 0}[m.group(2)] + (int(m.group(3)) + 1) * 12)
    return out

def grams(ps):
    iv = [b - a for a, b in zip(ps, ps[1:])]
    G = set()
    for i in range(len(iv) - N + 1):
        g = tuple(iv[i:i + N])
        if all(x == 0 for x in g): continue          # одна нота подряд — не фраза
        if len(set(g)) == 1 and abs(g[0]) <= 2: continue   # гамма вверх или вниз — общая собственность
        G.add(g)
    return G

# начальные фразы известных песен — интервалы в полутонах (не меньше 7)
REF = {
    'Over the Rainbow (1939)': [12, -1, -4, 2, 2, 1, -5],
    'White Christmas (1942)': [1, -1, -1, 1, 1, 1, 1],
    'Yesterday (1965)': [-2, 0, 4, 2, 2, 1, 2],
    'Катюша (1938)': [2, 1, -3, 3, 0, -1, -2],
    'Ода к радости': [0, 1, 2, 0, -2, -1, -2],
    'Happy Birthday': [0, 2, -2, 5, -1, -7, 0],
    'К Элизе': [-1, 1, -1, 1, -5, 3, -2],
    'Jingle Bells': [0, 0, 0, 0, 0, 0, 3],
    'Сакура-сакура': [0, 2, -2, 0, 2, -2, 2],
    'Twinkle, Twinkle': [0, 7, 0, 2, 0, -2, -2],
}

def check(tunes, old=None):
    bad = []
    G = {k: grams(pitches(v['mel'])) for k, v in tunes.items()}
    keys = sorted(G)
    for i, a in enumerate(keys):
        for b in keys[i + 1:]:
            x = G[a] & G[b]
            if x: bad.append((a, b, len(x)))
        for name, iv in REF.items():
            if tuple(iv[:N]) in G[a]: bad.append((a, name, 1))
        for k, v in (old or {}).items():
            if 'mel' in v and G[a] & grams(pitches(v['mel'])): bad.append((a, 'own:' + k, 1))
    return bad

if __name__ == '__main__':
    T = json.load(open(sys.argv[1], encoding='utf-8'))
    O = json.load(open(sys.argv[2], encoding='utf-8')) if len(sys.argv) > 2 else {}
    B = check(T, O)
    for b in B: print('совпадение', *b)
    print('пьес', len(T), 'совпадений', len(B))
    sys.exit(1 if B else 0)
