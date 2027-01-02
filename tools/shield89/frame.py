#!/usr/bin/env python3
"""0.89 (89.18): рамка щита из второго образца автора — без единой буквы, окно картины прозрачное, пять металлов.
   python3 tools/shield89/frame.py <образец.png> [папка вывода]   → docs/img/shield/fr-{bronze,red,blue,violet,plat}.webp
Что делает: снимает фон вокруг щита, вырезает окно картины, стирает надписи (лента, табличка, ярлык, число, строки) продолжением
материала, перекрашивает металл и ленту. Координаты — в точках образца 1199×1312; та же сетка у живого текста в 77h-shield89.js."""
import sys, os
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'docs', 'img', 'shield')
src = cv2.imread(SRC).astype(np.float32)[:, :, ::-1] / 255; H, W = src.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
rng = np.random.default_rng(5)
blur = lambda m, s: cv2.GaussianBlur(m, (0, 0), s)
def poly(P, f=.8, s=4):
    m = np.zeros((H * s, W * s), np.uint8); cv2.fillPoly(m, [np.round(np.array(P, np.float32) * s).astype(np.int32)], 255, cv2.LINE_AA)
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; return blur(m, f) if f else m
def sm(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def over(a, b, m): return a * (1 - m[..., None]) + b * m[..., None]
def noise(s): n = blur(rng.normal(size=(H, W)).astype(np.float32), s); return n / n.std()
R, G, B = src[:, :, 0], src[:, :, 1], src[:, :, 2]
warm = np.clip((R - B - .035) / .17, 0, 1)                      # золото и красное против синего фона

# ---------- внутренний край золота ----------
TOP = [(75, 177), (135, 131), (200, 115), (260, 103), (299, 97), (312, 121), (330, 112), (400, 97.5), (480, 87), (560, 81), (600, 80), (640, 81), (720, 87), (800, 98), (860, 110), (884, 120.5), (892, 115), (902, 97), (940, 106), (1000, 120.5), (1059, 135), (1120, 177)]
LOW = [(1120, 640), (1108, 690), (1096, 740), (1070, 800), (1030, 870), (985, 930), (940, 985), (900, 1020), (290, 1020), (255, 985), (210, 930), (165, 870), (126, 800), (100, 740), (88, 690), (75, 640)]
inner = poly(TOP + LOW, .7)
LEAF = [[(66, 540), (76, 530), (86, 521.5), (97, 513), (98.5, 528), (96, 545), (88, 564), (75, 584), (66, 590)], [(66, 614), (76, 604), (88, 592), (101, 582), (102.5, 600), (99, 618), (92, 642), (82, 660), (66, 676)],
        [(1130, 544), (1117, 531), (1106, 521), (1097, 513), (1095, 528), (1099, 547), (1107, 566), (1120, 584), (1130, 592)], [(1130, 614), (1118, 604), (1106, 592), (1094, 582), (1092, 600), (1096, 620), (1104, 645), (1114, 662), (1130, 676)]]
leaf = np.zeros((H, W), np.float32)
for P in LEAF: leaf = np.maximum(leaf, poly(P, .7))

# ---------- внутренность щита: ровный тёмно-синий + свои лавры (две линии со знаком рисует игра) ----------
n1 = noise(.7)
ry = np.clip((yy - 560) / 420, 0, 1); rx = np.abs(xx - 598) / 520
navy = np.stack([.016 + .014 * (1 - rx ** 2) + .004 * (1 - ry), .060 + .036 * (1 - rx ** 2) + .010 * (1 - ry), .098 + .052 * (1 - rx ** 2) + .018 * (1 - ry)], -1).astype(np.float32)
navy = np.clip(navy * (1 + n1[..., None] * .10) + n1[..., None] * .0035, 0, 1)
dist = cv2.distanceTransform((inner > .5).astype(np.uint8), cv2.DIST_L2, 5); navy *= (1 - .55 * np.exp(-dist / 16))[..., None]
base = src.copy()
mini = np.zeros((H, W), np.float32)
for x0, x1 in ((168, 300), (900, 1032)): mini[646:840, x0:x1] = 1
# правый лавр не цепляет цифру: граница — по наклонной
mini *= 1 - poly([(262, 640), (306, 640), (306, 806), (286, 806)], 0) ; mini *= 1 - poly([(938, 640), (894, 640), (894, 806), (914, 806)], 0)
L = src.mean(2); LIT = np.clip((L - .24) / .14, 0, 1)                         # белые блики золота: R≈B, но ярко
gold = np.maximum(np.clip((R - B - .05) / .16, 0, 1), LIT) * mini
inn = navy.copy()                                                             # 89.19: малые лавры — отдельной картинкой (lv-*.webp): при длинном числе их нет
g = np.clip((src - (1 - gold[..., None]) * navy) / np.maximum(gold[..., None], .05), 0, 1); laur = np.where(gold[..., None] > 0, g, 0).astype(np.float32)
# внутренний край: золото образца, заходящее внутрь (листья), остаётся
PLATE = poly([(246, 1008), (296, 965), (902, 965), (952, 1008), (952, 1076), (902, 1116), (296, 1116), (246, 1076)], .7)
keep = np.clip(np.maximum(np.clip((R - B - .24) / .14, 0, 1), np.clip((L - .34) / .12, 0, 1)) * (1 - blur(cv2.erode((inner > .5).astype(np.uint8), np.ones((3, 3)), iterations=14).astype(np.float32), 3)), 0, 1) * (yy > 640)
inside = np.clip(inner * (1 - leaf) * (1 - keep) * (1 - PLATE), 0, 1)

# ---------- стереть буквы на материале: низкие частоты вокруг + зерно материала ----------
def quilt(box, bad, size=26, seed=3):
    """Зерно материала: лоскуты без букв с того же места, внахлёст. Возвращает высокие частоты (множитель около 1)."""
    x0, y0, x1, y1 = box; r = np.random.default_rng(seed); hp = L / np.maximum(cv2.GaussianBlur(L, (0, 0), 7), .02); okp = []
    bi = cv2.integral(bad.astype(np.uint8)); S = size
    for y in range(y0, y1 - S, 2):
        for x in range(x0, x1 - S, 3):
            if bi[y + S, x + S] - bi[y, x + S] - bi[y + S, x] + bi[y, x] == 0: okp.append((x, y))
    num = np.zeros((H, W), np.float32); den = num + 1e-4; h1 = np.hanning(S + 2)[1:-1]; wn = np.outer(h1, h1).astype(np.float32) ** .6
    for y in range(y0 - S, y1 + S, S // 2):
        for x in range(x0 - S, x1 + S, S // 2):
            a, b = okp[r.integers(len(okp))]; q = hp[b:b + S, a:a + S]; q = q[:, ::-1] if r.random() < .5 else q
            if 0 <= y < H - S and 0 <= x < W - S: num[y:y + S, x:x + S] += q * wn; den[y:y + S, x:x + S] += wn
    q = num / den; return 1 + (q - q[y0:y1, x0:x1].mean()) * 1.35
# лента
zone = poly([(384, 34), (500, 17), (600, 13), (700, 17), (816, 34), (818, 74), (700, 62), (600, 59), (500, 62), (386, 78), (386, 84)], 2)
zone = np.clip(poly([(372, 24), (480, 10), (600, 6), (720, 10), (830, 24), (826, 88), (720, 74), (600, 70), (480, 74), (378, 90)], 2), 0, 1)
dark = ((L < .40) & (yy > 12)).astype(np.float32); letters = poly([(388, 28), (500, 15), (600, 11), (700, 15), (812, 28), (812, 82), (700, 68), (600, 64), (500, 68), (390, 86)], 1)
lm = np.clip(blur(cv2.dilate(dark * letters, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))), 1.2), 0, 1)
arc = 34 * ((xx - 600) / 300) ** 2 * .78; T1 = (yy - arc - 36) / 26; X1 = (xx - 600) / 215; bad = (cv2.dilate(((L < .42) | (L > .97)).astype(np.uint8), np.ones((7, 7))) > 0) | (zone < .9)
ok = ~bad; Q = np.stack([np.ones_like(X1), X1, X1 ** 2, T1, T1 ** 2, X1 * X1 * T1], -1); tx = quilt((372, 12, 830, 84), bad.astype(np.uint8), 12)
rib = np.stack([Q @ np.linalg.lstsq(Q[ok], src[:, :, c][ok], rcond=None)[0] for c in range(3)], -1); base = over(base, np.clip(rib * tx[..., None], 0, 1).astype(np.float32), np.clip(cv2.dilate(lm, np.ones((9, 9))) * zone, 0, 1))
# табличка: буквы, точка, красные чёрточки
zone = poly([(304, 982), (890, 982), (904, 1000), (904, 1078), (890, 1086), (304, 1086), (296, 1078), (296, 1000)], 2)
lm = poly([(306, 986), (890, 986), (892, 1083), (304, 1083)], 3); w0 = zone.copy()
bad = cv2.dilate(((L < .46) | (R - G > .22)).astype(np.uint8), np.ones((7, 7))); tx = quilt((296, 984, 904, 1088), bad)
ok = (bad == 0) & (yy > 986) & (yy < 1086) & (xx > 296) & (xx < 904); X1, Y1 = (xx - 600) / 300, (yy - 1036) / 50
Q = np.stack([np.ones_like(X1), X1 ** 2, Y1, Y1 ** 2, X1 ** 2 * Y1], -1)
plate = np.stack([Q @ np.linalg.lstsq(Q[ok], src[:, :, c][ok], rcond=None)[0] for c in range(3)], -1)
glow = np.exp(-((xx - 598) / 190) ** 2 - ((yy - 984) / 20) ** 2)[..., None]; plate = np.clip(plate * 1.03 * tx[..., None] + glow * np.array([.08, .07, .04], np.float32), 0, 1)
base = over(base, plate.astype(np.float32), lm)
# ярлык
zone = poly([(486, 1100), (712, 1100), (716, 1152), (482, 1152)], 1.5); lm = poly([(492, 1103), (706, 1103), (708, 1150), (490, 1150)], 2)
bad = cv2.dilate((G > .16).astype(np.uint8), np.ones((9, 9))); tx = quilt((484, 1102, 714, 1150), bad, 14); ok = (bad == 0) & (yy > 1103) & (yy < 1150) & (xx > 486) & (xx < 712)
X1, Y1 = (xx - 598) / 110, (yy - 1126) / 24; Q = np.stack([np.ones_like(X1), X1 ** 2, Y1, Y1 ** 2], -1)
tag = np.stack([Q @ np.linalg.lstsq(Q[ok], src[:, :, c][ok], rcond=None)[0] for c in range(3)], -1); base = over(base, np.clip(tag * tx[..., None], 0, 1).astype(np.float32), lm)
base = over(base, inn, inside)

# ---------- окно картины ----------
fade = 1 - sm(yy, 520, 584); win = np.clip(inner * (1 - leaf), 0, 1) * fade
# ---------- край щита снаружи ----------
outer = poly([(37, 160), (118, 99), (190, 82), (276, 66), (276, 40), (300, 34), (420, 12), (520, 3), (600, 0), (680, 3), (780, 12), (900, 34), (921, 48), (918, 64), (1000, 82), (1078, 101), (1160, 159), (1160, 640), (1130, 760), (1080, 870), (1010, 985), (955, 1000), (955, 1095), (600, 1311), (245, 1095), (245, 1000), (190, 985), (120, 870), (68, 760), (37, 640)], .5)
hot = np.maximum(warm, np.clip((L - .24) / .14, 0, 1))                        # белые блики — тоже золото
solid = (hot > .5).astype(np.uint8); solid = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
# складки ленты внизу — почти чёрные: заполнить дыры
z = np.zeros((H, W), np.uint8); z[958:1232] = solid[958:1232]; z = cv2.morphologyEx(z, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
cn, _ = cv2.findContours(z, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); z[:] = 0; cv2.drawContours(z, [c for c in cn if cv2.contourArea(c) > 800], -1, 1, -1)
lo = (L > -1) & ((R > B * 1.02) | (L < .035)); z = z * lo.astype(np.uint8); z = cv2.morphologyEx(z, cv2.MORPH_OPEN, np.ones((3, 3)))
cn, hi = cv2.findContours(z, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
for c, h in zip(cn, hi[0] if hi is not None else []):
    if h[3] >= 0 and cv2.contourArea(c) < 2500: cv2.drawContours(z, [c], -1, 1, -1)
nb, lab, st, _ = cv2.connectedComponentsWithStats(solid); big = np.isin(lab, [i for i in range(1, nb) if st[i, 4] > 300]).astype(np.uint8)
core = cv2.erode(outer, np.ones((3, 3)), iterations=3)
side = np.maximum(sm(yy, 452, 462), poly([(272, 30), (420, 6), (600, -4), (780, 6), (926, 30), (926, 70), (890, 124), (308, 124), (272, 70)], 1))   # выше лавра снаружи — только лента, без сияния углов
al = np.maximum.reduce([outer * (1 - side), core, side * hot * np.maximum(blur(cv2.dilate(big, np.ones((5, 5))).astype(np.float32), .7), 0), blur(z.astype(np.float32), .8)])
al = np.clip(al, 0, 1)
bg = np.array([.012, .045, .095], np.float32)
col = np.where((al[..., None] < .98), np.clip((base - (1 - al[..., None]) * bg) / np.maximum(al[..., None], .12), 0, 1), base)
# мягкая тень под щитом, чтобы он стоял и на светлой странице
shd = blur(np.roll(al, 9, 0), 11) * .55 * sm(H - yy, 0, 26)
A = al + shd * (1 - al); rgb = col * (al / np.maximum(A, 1e-3))[..., None]
A = A * (1 - win)
if os.environ.get('DBG'): cv2.imwrite('/tmp/shield/al.png', (al * 255).astype(np.uint8)); cv2.imwrite('/tmp/shield/base.png', (np.clip(base, 0, 1)[:, :, ::-1] * 255).astype(np.uint8))

# ---------- металл и лента ----------
hsv = cv2.cvtColor(np.clip(rgb, 0, 1).astype(np.float32), cv2.COLOR_RGB2HSV); Hh, Ss, V = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]
plz = poly([(262, 1012), (303, 979), (895, 979), (936, 1012), (936, 1070), (895, 1096), (303, 1096), (262, 1070)], 1)                       # табличка — серебро у всех
plz = plz * (1 - poly([(440, 1092), (758, 1092), (758, 1160), (440, 1160)], 1))
lum = (rgb @ np.array([.35, .5, .15], np.float32)).astype(np.float32)
rw = np.clip(1 - sm(Hh, 11, 19) + sm(Hh, 335, 345), 0, 1) * sm(Ss, .55, .72) * sm(V, .03, .10) * np.maximum(sm(yy, 955, 965), 0)
rw = rw * (1 - plz)
rw = np.maximum(rw, (1 - PLATE) * blur((z > 0).astype(np.float32), .8) * (1 - sm(G - B, .05, .12)) * (yy > 960))                                            # тёмные складки — тоже лента
gw = sm(Hh, 9, 18) * (1 - sm(Hh, 62, 80)) * sm(Ss, .12, .3) * sm(V, .05, .14) * (1 - plz) * (1 - rw)
def ramp(st, lum=lum): v = np.clip(lum, 0, 1); return np.stack([np.interp(v, [s[0] for s in st], [s[1][k] / 255 for s in st]) for k in range(3)], -1).astype(np.float32)
MET = dict(bronze=[(0, (16, 7, 4)), (.12, (62, 28, 15)), (.3, (118, 60, 30)), (.5, (172, 96, 52)), (.72, (216, 144, 92)), (.9, (246, 200, 158)), (1, (255, 238, 220))], plat=[(0, (10, 12, 18)), (.12, (66, 74, 92)), (.3, (138, 150, 172)), (.5, (196, 206, 222)), (.72, (236, 242, 250)), (1, (255, 255, 255))])
RIB = dict(bronze=(.10, .36, .20), blue=(.09, .22, .54), violet=(.31, .12, .47), plat=(.86, .09, .10))
os.makedirs(OUT, exist_ok=True)
# ---------- 89.19: щит выше (1199×1720): прямые борта тянутся вдвое, низ — в 1,2 раза, лента, табличка, ярлык и шестерня — как были ----------
H2 = 1720; KN = [(0, 0), (190, 190), (500, 816), (960, 1368), (1312, 1720)]; ys = np.interp(np.arange(H2), [k[1] for k in KN], [k[0] for k in KN]).astype(np.float32); ys = cv2.GaussianBlur(ys[:, None], (1, 41), 8)[:, 0]
def tall(pm): return np.clip(cv2.remap(pm, np.tile(np.arange(W, dtype=np.float32), (H2, 1)), np.tile(ys[:, None], (1, W)), cv2.INTER_CUBIC), 0, 1)
for kind in ('bronze', 'red', 'blue', 'violet', 'plat'):
    o = rgb.copy()
    if kind in MET: o = over(o, ramp(MET[kind]), gw)
    if kind in RIB:
        c = np.array(RIB[kind], np.float32); r = rgb[:, :, 0:1]; k = .66 if kind in ('blue', 'violet') else .62; cc = np.clip(c / max(c) * (r / .62) * max(c) * (1.15 if kind == 'plat' else 1.05) + np.clip(r - .55, 0, 1) * .8, 0, 1); o = over(o, cc.astype(np.float32), np.clip(rw, 0, 1))
    im = np.dstack([np.clip(o, 0, 1)[:, :, ::-1], np.clip(A, 0, 1)]); pm = im.copy(); pm[:, :, :3] *= im[:, :, 3:]; pm = tall(pm.astype(np.float32))
    w2 = 740; h2 = round(H2 * w2 / W); pm = cv2.resize(pm, (w2, h2), interpolation=cv2.INTER_AREA); a = pm[:, :, 3:]; c = np.clip(pm[:, :, :3] / np.maximum(a, 1e-3), 0, 1)
    s = blur(c, 1.0); c = np.clip(c + (c - s) * .45, 0, 1)
    from PIL import Image
    u = np.dstack([c[:, :, ::-1], a]); u[a[:, :, 0] < .004] = 0; im = Image.fromarray((u * 255 + .5).astype(np.uint8), 'RGBA'); p = os.path.join(OUT, f'fr-{kind}.webp')
    for q in range(86, 50, -4):
        im.save(p, 'WEBP', quality=q, alpha_quality=88, method=6)
        if os.path.getsize(p) <= 125 * 1024: break
    print(kind, im.size, q, round(os.path.getsize(p) / 1024), 'КБ')
    # малый лавр у числа: левый; правый — он же в зеркале
    b = np.s_[640:842, 164:306]; l = laur[b]; al = gold[b]; l = ramp(MET[kind], (l @ np.array([.35, .5, .15], np.float32)).astype(np.float32)) if kind in MET else l
    Image.fromarray((np.dstack([np.clip(l, 0, 1), np.clip(al, 0, 1)]) * 255 + .5).astype(np.uint8), 'RGBA').save(os.path.join(OUT, f'lv-{kind}.webp'), 'WEBP', quality=82, method=6)
