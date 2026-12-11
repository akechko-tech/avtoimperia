#!/usr/bin/env python3
"""0.80, блок 8 (ТЗ 8.14, Р3): паспорта выставок и авиасалонов → game/src/js/18y-shows80-data.js.

research/0.80/shows/passports.jsonl (478 автовыставок; правки web/*.jsonl уже наложены apply_web.py) и airshows.jsonl (105 авиасалонов).
SHOWP80[id игры] = {h0 (0 — не проводилась), d, d2, v (зал), city, org, vis, exh, deb: [[машина, марка, премьера?]], f: [факты года],
                    img: {f: файл Commons, w: что, a: автор, l: лицензия}, src}
AIRSHOWS80 = [{k, h, y, m, d, d2, n (название), v, city, c (страна), deb: [[аппарат, фирма]], f: [факты], img, src}]
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'research/0.80/shows')
OUT = os.path.join(ROOT, 'game/src/js/18y-shows80-data.js')


def short(s, n):
    s = re.sub(r'\s+', ' ', str(s or '')).strip()
    return s if len(s) <= n else s[:n - 1].rstrip() + '…'


def num(x):
    try:
        return int(float(str(x).replace(' ', '').replace(' ', '')))
    except (TypeError, ValueError):
        return None


def conv(p, air=False):
    r = {}
    if p.get('held') is False: r['h0'] = 0
    d = p.get('date') or {}
    if d.get('from'): r['d'] = d['from'][:10]
    if d.get('to') and d.get('to') != d.get('from'): r['d2'] = d['to'][:10]
    v = p.get('venue') or {}
    if v.get('name'): r['v'] = short(v['name'], 60)
    if v.get('city'): r['city'] = short(v['city'], 40)
    if air and v.get('country'): r['c'] = v['country'].lower()
    if p.get('organizer'): r['org'] = short(p['organizer'], 70)
    for a, b in (('visitors', 'vis'), ('exhibitors', 'exh')):
        x = p.get(a)
        if isinstance(x, dict): x = x.get('value')
        n = num(x)
        if n: r[b] = n
    deb = []
    for q in (p.get('debuts') or [])[:8]:
        if isinstance(q, dict) and q.get('car'):
            deb.append([short(q['car'], 40), short(q.get('maker') or '', 30), 1 if re.search('премьер', str(q.get('note') or '')) else 0])
    if deb: r['deb'] = deb
    f = [short(x.get('text') if isinstance(x, dict) else x, 220) for x in (p.get('facts') or []) if (x.get('text') if isinstance(x, dict) else x)]
    if f: r['f'] = f[:4]
    im = p.get('image')
    if isinstance(im, dict) and im.get('commons'):
        r['img'] = {'f': im['commons'].replace('File:', ''), 'w': short(im.get('what'), 80), 'a': short(im.get('author'), 50), 'l': short(im.get('license'), 30)}
    S = p.get('sources') or {}
    u = next((s.get('url') for s in S.values() if isinstance(s, dict) and s.get('url')), None)
    if u: r['src'] = u
    return r


def main():
    P = [json.loads(l) for l in open(os.path.join(SRC, 'passports.jsonl'), encoding='utf-8') if l.strip()]
    out = {p['key']: conv(p) for p in P}
    A = []
    for l in open(os.path.join(SRC, 'airshows.jsonl'), encoding='utf-8'):
        if not l.strip(): continue
        p = json.loads(l)
        if p.get('held') is False: continue
        r = conv(p, True); d = r.get('d')
        r.update({'k': p['key'], 'h': p.get('h') or p['key'].rsplit('-', 1)[0], 'y': p.get('year'), 'm': int(d[5:7]) - 1 if d else 5,
                  'n': short((p.get('name') or {}).get('ru') or (p.get('name') or {}).get('orig') or p['key'], 70)})
        if not d: r['e'] = 1
        A.append(r)
    A.sort(key=lambda r: (r['y'] or 0, r['m']))
    # ярмарки и выставки Индии, Кореи, Китая, Швеции, Чехословакии, России, Японии (national.jsonl)
    N = []
    for l in open(os.path.join(SRC, 'national.jsonl'), encoding='utf-8'):
        if not l.strip(): continue
        p = json.loads(l)
        if p.get('held') is False: continue
        r = conv(p); d = r.get('d'); c = (p.get('country') or '').lower()
        nm = (p.get('name') or {}).get('ru') or (p.get('name') or {}).get('orig') or p['key']
        base = re.sub(r'\s*\d{4}\s*(года)?', ' ', nm); base = re.sub(r'^(Перв(ый|ая|ое)|Втор(ой|ая)|\d+-(й|я))\s+', '', base); base = re.sub(r',\s*\)', ')', base); base = re.sub(r'\(\s*\)', '', base); base = re.sub(r'\s+', ' ', base).strip(' ,'); base = base[:1].upper() + base[1:]
        slug = re.sub(r'[^a-z]+', '', ((p.get('name') or {}).get('orig') or nm).lower())[:12] or 'fair'
        r.update({'k': p['key'], 'c': c, 'y': p.get('year'), 'm': int(d[5:7]) - 1 if d else 9, 'hn': short(base, 60), 'hk': 'n_' + c + '_' + slug})
        if not d: r['e'] = 1
        N.append(r)
    js = ('/* 0.80, блок 8 (ТЗ 8.14, Р3): паспорта выставок и авиасалонов — сгенерировано tools/gen_shows80.py из research/0.80/shows. Не править руками. */\n'
          'const SHOWP80=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'const AIRSHOWS80=' + json.dumps(A, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'const NATSHOWS80=' + json.dumps(N, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(OUT, 'w', encoding='utf-8').write(js)
    print(f'выставок {len(out)} (с датой {sum(1 for r in out.values() if r.get("d"))}, с фактами {sum(1 for r in out.values() if r.get("f"))}, '
          f'с премьерами {sum(1 for r in out.values() if r.get("deb"))}, с картинкой {sum(1 for r in out.values() if r.get("img"))}); авиасалонов {len(A)}; {len(js)//1024} КБ')


if __name__ == '__main__':
    main()
