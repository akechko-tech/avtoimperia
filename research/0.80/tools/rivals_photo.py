#!/usr/bin/env python3
"""0.80, блок 12 (ТЗ 8.46, п. 1): точный снимок эталона класса — файл Commons с годом в названии (год эталона ±2).
Список: research/0.80/looks/lists/rivals.tsv (имя, первый год, последний год, ряд). Результат: research/0.80/looks/rivals-photo.jsonl
({name, y, file, year, src}) и rivals-photo-not-found.tsv. Подбор — по названию файла; ракурс и машину на снимке автор смотрит по таблице."""
import json, os, re, sys, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wk
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
LOOKS = os.path.join(ROOT, 'research', '0.80', 'looks')
OUT, NF = os.path.join(LOOKS, 'rivals-photo.jsonl'), os.path.join(LOOKS, 'rivals-photo-not-found.tsv')
BAD = re.compile(r'logo|emblem|badge|interior|engine|motor\b|dashboard|\.svg$|plan|drawing|map|advert|brochure|interieur|innenraum', re.I)
def clean(n):
    n = re.sub(r'[«»"()]', '', n)
    n = re.sub(r'\s+\d{4}\s+года$|\s+года$', '', n)
    return n.strip()
def main():
    done = set()
    if os.path.exists(OUT):
        done = {json.loads(l)['name'] for l in open(OUT, encoding='utf-8') if l.strip()}
    rows = [l.rstrip('\n').split('\t') for l in open(os.path.join(LOOKS, 'lists', 'rivals.tsv'), encoding='utf-8')][1:]
    out, nf = open(OUT, 'a', encoding='utf-8'), open(NF, 'a', encoding='utf-8')
    for name, y0, y1, kind in rows:
        if name in done or re.search(r'[а-яё]', name, re.I) and not re.search(r'[a-z]{3}', name, re.I):
            if name not in done: nf.write(f'{name}\t{y0}\tимя по-русски — поиск Commons не делался\n')
            continue
        y = int(y0); q = clean(name); hit = None
        for qq in (f'{q} {y}', q):
            try: F = wk.files(qq, 12)
            except Exception: F = []
            for fn in F:
                if BAD.search(fn): continue
                ys = [int(v) for v in re.findall(r'(?<!\d)(18[89]\d|19\d\d)(?!\d)', fn)]
                words = [w for w in re.findall(r'[A-Za-z0-9]{3,}', q) if not re.fullmatch(r'\d{4}', w)]
                if ys and min(abs(v - y) for v in ys) <= 2 and sum(1 for w in words if w.lower() in fn.lower()) >= min(2, len(words)):
                    yy = min(ys, key=lambda v: abs(v - y)); f = fn if fn.startswith('File:') else 'File:' + fn
                    hit = {'name': name, 'y': y, 'file': f[5:], 'year': yy, 'src': 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(f.replace(' ', '_'))}; break
            if hit: break
        if hit: out.write(json.dumps(hit, ensure_ascii=False) + '\n'); out.flush(); print('ok', name, hit['file'])
        else: nf.write(f'{name}\t{y}\tнет файла Commons с годом ±2 и названием модели\n'); nf.flush(); print('--', name)
if __name__ == '__main__':
    main()
