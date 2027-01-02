#!/usr/bin/env python3
"""0.89 (89.18, 89.19): картина генератора → docs/img/shield/<ключ>.webp: 1060×850, не тяжелее 95 КБ. Картина шире — срезаются бока (не больше 11 %),
   остальное сверху дорисовывается небом; выше — лишнее срезается сверху.
   python3 tools/shield89/picture.py <картина.png> <ключ> [сдвиг по ширине −1…1]"""
import os, re, sys
import cv2, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W, H = 1060, 850
def fit(im, dx=0.0, cut=1.12, sky=None):
    """PIL RGB → 1060×850: низ картины — на месте, небо сверху — продолжением верхних строк"""
    k = max(W / im.width, min(H / im.height, W * cut / im.width)); im = im.resize((max(W, round(im.width * k)), round(im.height * k)), Image.LANCZOS)
    x = round((im.width - W) * (.5 + .5 * dx)); im = im.crop((x, max(0, im.height - H), x + W, im.height))
    if im.height >= H: return im
    a = np.asarray(im).astype(np.float32); add = H - im.height; 
    if sky is not None: n = round(im.height * .2); top = sky(W, add + n); o = np.zeros((H, W, 3), np.float32); o[add:] = a; t = np.clip(np.arange(n) / (n - 1), 0, 1)[:, None, None]; t = t * t * (3 - 2 * t); o[:add] = top[:add]; o[add:add + n] = top[add:] * (1 - t) + a[:n] * t; return Image.fromarray(np.clip(o + .5, 0, 255).astype(np.uint8))
    n = max(24, round(im.height * .10)); top = cv2.resize(a[:n], (W, add + n), interpolation=cv2.INTER_CUBIC); top = cv2.GaussianBlur(top, (0, 0), sigmaX=9, sigmaY=5)
    top *= np.linspace(.62, 1, add + n, dtype=np.float32)[:, None, None]; o = np.zeros((H, W, 3), np.float32); o[add:] = a; t = np.clip(np.arange(n) / (n - 1), 0, 1)[:, None, None]; o[:add] = top[:add]; o[add:add + n] = top[add:] * (1 - t) + a[:n] * t
    return Image.fromarray(np.clip(o + .5, 0, 255).astype(np.uint8))
def put(im, p):
    for q in range(88, 46, -4):
        im.save(p, 'WEBP', quality=q, method=6)
        if os.path.getsize(p) <= 95 * 1024: break
    print(p, im.size, 'качество', q, round(os.path.getsize(p) / 1024), 'КБ')
if __name__ == '__main__':
    if len(sys.argv) < 3 or not re.fullmatch(r'[a-z0-9-]+', sys.argv[2]): sys.exit('picture.py <картина> <ключ>: ключ — маленькие латинские буквы, цифры, дефис')
    put(fit(Image.open(sys.argv[1]).convert('RGB'), float(sys.argv[3]) if len(sys.argv) > 3 else 0), os.path.join(ROOT, 'docs', 'img', 'shield', sys.argv[2] + '.webp'))
