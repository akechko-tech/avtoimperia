#!/usr/bin/env python3
"""0.89 (89.18): картина «Crosley CC 1948» — сцена второго образца автора без надписей: название марки, заголовок, рамка и лавр убраны,
   небо под названием и мокрый асфальт под заголовком восстановлены. Остаются вывеска завода, башня и номер машины — это часть сцены.
   python3 tools/shield89/scene_crosley.py <образец.png> [куда.webp]   → docs/img/shield/crosley-cc-1948.webp (1060×850 точек)"""
import sys, os
import cv2, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'docs', 'img', 'shield', 'crosley-cc-1948.webp')
X0, Y0, X1, Y1 = 68, 76, 1128, 672                                # место картины в сетке щита 1199×1312 — то же, что в 77h-shield89.js
S = cv2.imread(sys.argv[1]).astype(np.float32)[:, :, ::-1] / 255; H, W = S.shape[:2]; L = S.mean(2); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
blur = lambda m, s: cv2.GaussianBlur(m, (0, 0), s)
rng = np.random.default_rng(4); ns = lambda s: (lambda n: n / n.std())(blur(rng.normal(size=(H, W)).astype(np.float32), s))
def poly(P, f=1.0): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(P)], 255, cv2.LINE_AA); return blur(m.astype(np.float32) / 255, f) if f else m.astype(np.float32) / 255
def fill(im, m, ok, sig):
    """продолжить цвет соседей: чем ближе годная точка, тем она важнее"""
    num = np.zeros_like(im); den = np.zeros((H, W), np.float32)
    for k, s in enumerate(sig):
        w = ok * .02 ** k; num += np.stack([cv2.GaussianBlur(im[:, :, c] * w, (0, 0), sigmaX=s[0], sigmaY=s[1]) for c in range(3)], -1); den += cv2.GaussianBlur(w, (0, 0), sigmaX=s[0], sigmaY=s[1])
    return im * (1 - m[..., None]) + (num / np.maximum(den, 1e-7)[..., None]) * m[..., None]
win = poly([(77, 179), (136, 133), (200, 117), (260, 105), (300, 99), (313, 123), (330, 114), (400, 99.5), (480, 89), (560, 83), (600, 82), (640, 83), (720, 89), (800, 100), (860, 112), (886, 122), (892, 117), (903, 100), (940, 109), (1000, 123), (1058, 137), (1118, 179), (1118, 470), (1095, 510), (1092, 672), (101, 672), (97, 510), (77, 470)], 0)
frame = (cv2.dilate((win < .5).astype(np.uint8), np.ones((5, 5))) > 0).astype(np.float32)
# 1. название марки, черта под ним, две строки с чёрточками — в небе над крышей машины
zone = poly([(360, 80), (830, 80), (830, 200), (812, 262), (768, 276), (700, 276), (640, 290), (600, 300), (520, 300), (400, 274), (366, 226)], 0) > .5
hp = L - blur(L, 14)
mk = zone & ((L > .36) | ((S[:, :, 0] - S[:, :, 2]) > .06) | (hp > .05)); mk = cv2.dilate(mk.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))) > 0; mk &= cv2.dilate(zone.astype(np.uint8), np.ones((5, 5))) > 0
car = poly([(600, 360), (622, 318), (652, 296), (700, 282), (760, 276), (840, 277), (905, 290), (945, 330), (965, 420), (1000, 540), (560, 600)], 0) > .5
bld = poly([(75, 180), (245, 226), (300, 224), (300, 238), (520, 318), (620, 345), (620, 700), (75, 700)], 0) > .5; bld |= (yy > 330)
mk &= ~car; sky = (~zone | ~mk) & ~car & ~bld & (frame < .5)
im = S.copy(); m1 = blur(mk.astype(np.float32), 2.2) * (1 - blur(car.astype(np.float32), .8)); g = fill(im, np.ones((H, W), np.float32), sky.astype(np.float32), [(13, 9), (40, 22), (110, 50), (300, 120)])
g = blur(g, 5); cl = (ns(26) * .5 + ns(12) * .35 + ns(6) * .2); g = np.clip(g * (1 + .035 * cl[..., None]) + ns(.8)[..., None] * .006, 0, 1); im = im * (1 - m1[..., None]) + g * m1[..., None]
# 2. заголовок на мокром асфальте
zb = poly([(292, 584), (916, 584), (916, 664), (292, 664)], 0) > .5; tire = poly([(480, 500), (580, 500), (580, 590), (560, 598), (500, 592), (470, 560)], 0) + poly([(690, 470), (970, 470), (972, 580), (930, 590), (905, 582), (790, 586), (764, 601), (725, 600), (694, 575)], 0) > .5
mb = cv2.dilate((zb & (L > .22)).astype(np.uint8), np.ones((13, 13))) > 0; mb &= ~tire; ok = (~mb & (yy > 560) & (yy < 690) & ~tire & (frame < .5)).astype(np.float32)
low = fill(im, np.ones((H, W), np.float32), ok, [(16, 3), (50, 7), (160, 16)]); st = cv2.GaussianBlur(rng.normal(size=(H, W)).astype(np.float32), (0, 0), sigmaX=16, sigmaY=1.1); st /= st.std()
low = np.clip(low * (1 + .16 * st[..., None]), 0, 1); mm = blur(mb.astype(np.float32), 1.6) * (1 - blur(tire.astype(np.float32), .8)); im = im * (1 - mm[..., None]) + low * mm[..., None]
# 3. рамка и лавр по краям — продолжением сцены (под живой рамкой их не видно)
b = (np.clip(im, 0, 1) * 255).astype(np.uint8); b = cv2.inpaint(b, (frame > .5).astype(np.uint8), 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
ks = blur(b, 4); f = blur(frame, 1)[..., None]; im = im * (1 - f) + ks * f
# низ — в тёмно-синий
t = np.clip((yy - 598) / 62, 0, 1)[..., None]; im = im * (1 - t) + np.array([.028, .085, .14], np.float32) * t
c = (np.clip(im[Y0:Y1, X0:X1], 0, 1) * 255 + .5).astype(np.uint8)
from picture import fit, put
def sky(w, h):
    """вечернее небо с облаками — в цвет сцены"""
    r = np.random.default_rng(8); f = np.zeros((h, w), np.float32); a = 1
    for i in range(5): f += a * cv2.resize(r.random((3 * 2 ** i + 2, 4 * 2 ** i + 2)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC); a *= .55
    f = (f - f.mean()) / f.std(); y = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]; b = np.array([20, 44, 82], np.float32) * (1 - y) + np.array([44, 78, 122], np.float32) * y
    c = np.clip((f - .35) / 1.3, 0, 1)[..., None] * .5; lit = np.array([150, 128, 138], np.float32) * (.75 + .35 * y); return b * (1 - c) + lit * c
put(fit(Image.fromarray(c), .55, 1.07, sky), OUT)                             # 89.19: картина выше — небо сверху продолжено
