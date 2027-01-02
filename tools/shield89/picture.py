#!/usr/bin/env python3
"""0.89 (89.18): картина генератора → docs/img/shield/<ключ>.webp: 1060×596, лишнее срезается сверху, не тяжелее 95 КБ.
   python3 tools/shield89/picture.py <картина.png> <ключ>"""
import os, re, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W, H = 1060, 596
if len(sys.argv) < 3 or not re.fullmatch(r'[a-z0-9-]+', sys.argv[2]): sys.exit('picture.py <картина> <ключ>: ключ — маленькие латинские буквы, цифры, дефис')
im = Image.open(sys.argv[1]).convert('RGB'); k = max(W / im.width, H / im.height); im = im.resize((max(W, round(im.width * k)), max(H, round(im.height * k))), Image.LANCZOS)
x = (im.width - W) // 2; im = im.crop((x, im.height - H, x + W, im.height)); p = os.path.join(ROOT, 'docs', 'img', 'shield', sys.argv[2] + '.webp')
for q in range(88, 46, -4):
    im.save(p, 'WEBP', quality=q, method=6)
    if os.path.getsize(p) <= 95 * 1024: break
print(p, im.size, 'качество', q, round(os.path.getsize(p) / 1024), 'КБ')
