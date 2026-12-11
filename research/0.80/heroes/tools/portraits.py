#!/usr/bin/env python3
"""Лицензии портретов: берёт имена файлов из rec/*.json (герой и преемники), качает страницу описания на Commons через общий wk
и пишет portraits.json {файл: {license:[шаблоны], page, on_commons}}. Запуск: python3 portraits.py [секунд=400]."""
import sys, os, re, json, glob, time
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools'); import wk
H = '/home/claude/avtoimperia/research/0.80/heroes'
P = H + '/portraits.json'
db = json.load(open(P, encoding='utf-8')) if os.path.exists(P) else {}
limit = float(sys.argv[1]) if len(sys.argv) > 1 else 400
names = []
for f in sorted(glob.glob(H + '/rec/*.json')):
    r = json.load(open(f, encoding='utf-8'))
    for x in [r] + (r.get('successors') or []):
        n = ((x.get('portrait') or {}).get('commons'))
        if n and n not in names: names.append(n)
t0 = time.time()
LIC = re.compile(r'\{\{\s*((?:PD|CC|Cc|cc|GFDL|FAL|Attribution|Copyrighted free use|Bild-PD|KOGL|GODL|OGL|No known|Flickr-no known|Anonymous-EU|Self)[^|}\n]*)', re.I)
for n in names:
    if n in db: continue
    if time.time() - t0 > limit: print('time limit'); break
    i = wk.file_info(n)
    d = i['desc'] or ''
    lic = []
    for m in LIC.finditer(d):
        v = m.group(1).strip()
        if v.lower() == 'self':
            mm = re.search(r'\{\{\s*self\s*\|([^}]*)\}\}', d, re.I)
            v = 'self|' + (mm.group(1) if mm else '')
        if v not in lic: lic.append(v)
    db[n] = {'license': lic or None, 'on_commons': bool(d), 'page': i['page'], 'fetched': time.strftime('%Y-%m-%d')}
    json.dump(db, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('portraits', len(db), 'of', len(names))
