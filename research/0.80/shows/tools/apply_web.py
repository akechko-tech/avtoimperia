#!/usr/bin/env python3
"""Накладывает web/*.jsonl (правки по паспортам из Parallel Search) на passports.jsonl.
Запускать ПОСЛЕ build.py (он пересобирает паспорта из parts и затирает правки). Идемпотентно.
Правило: пустое поле заполняется; непустое не трогается, расхождение пишется в conflict.
Формат строки патча: key, url, label, accessed, и любые из: held, date{from,to,month}, venue{name,city,country},
organizer, visitors, exhibitors, debuts[], facts[str], stand_price{value,unit,note}, name_orig, diff[], more{}."""
import json, glob, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'passports.jsonl')
rows = [json.loads(l) for l in open(P, encoding='utf-8')]
by = {r['key']: r for r in rows}
patches = []
for f in sorted(glob.glob(os.path.join(ROOT, 'web', '*.jsonl'))):
    patches += [json.loads(l) for l in open(f, encoding='utf-8') if l.strip()]
filled = {}
def conf(r, field, curv, cursrc, newv, lab):
    r.setdefault('conflict', [])
    for c in r['conflict']:
        if c['field'] == field:
            if not any(v['src'] == lab for v in c['values']): c['values'].append({'value': newv, 'src': lab})
            return
    r['conflict'].append({'field': field, 'values': [{'value': curv, 'src': cursrc}, {'value': newv, 'src': lab}]})
def srcof(r, f): return (r.get('src', {}).get(f) or ['паспорт'])[0]
def note(r, field, lab, url, acc):
    r.setdefault('src', {}).setdefault(field, [])
    if lab not in r['src'][field]: r['src'][field].append(lab)
    r.setdefault('sources', {})[lab] = {'url': url, 'lang': 'web', 'fetched': acc}
for pt in patches:
    r = by.get(pt['key'])
    if not r: print('нет ключа', pt['key']); continue
    lab, url, acc = pt['label'], pt['url'], pt['accessed']
    def put(field, val, ok):
        if r.get(field) in (None, '', [], {}) or not ok(r.get(field)):
            r[field] = val; note(r, field, lab, url, acc); filled.setdefault(pt['key'], set()).add(field)
    ov = pt.get('override', [])
    if 'held' in pt:
        if r.get('held') is None: r['held'] = pt['held']; note(r, 'held', lab, url, acc)
        elif r['held'] != pt['held']:
            conf(r, 'held', r['held'], srcof(r, 'held'), pt['held'], lab)
            if 'held' in ov: r['held'] = pt['held']; note(r, 'held', lab, url, acc)
    if 'date' in pt:
        d = pt['date']; cur = r['date']
        for k in ('from', 'to'):
            if d.get(k):
                if not cur.get(k): cur[k] = d[k]; note(r, 'date', lab, url, acc); filled.setdefault(pt['key'], set()).add('date')
                elif cur[k] != d[k]:
                    conf(r, 'date.' + k, cur[k], srcof(r, 'date'), d[k], lab)
                    if 'date' in ov: cur[k] = d[k]
        if d.get('month') and not cur.get('from'): cur['month'] = d['month']; note(r, 'date', lab, url, acc)
    if 'venue' in pt:
        v = pt['venue']
        if not r['venue'].get('name'):
            r['venue'] = {**r['venue'], **{k: v[k] for k in v if v[k]}}; note(r, 'venue', lab, url, acc); filled.setdefault(pt['key'], set()).add('venue')
        elif v.get('name') and v['name'] != r['venue']['name']:
            conf(r, 'venue', r['venue']['name'], srcof(r, 'venue'), v['name'], lab)
            if 'venue' in ov: r['venue'] = {**r['venue'], **{k: v[k] for k in v if v[k]}}; note(r, 'venue', lab, url, acc)
    for fld in ('organizer', 'visitors', 'exhibitors'):
        if pt.get(fld) not in (None, ''):
            if r.get(fld) in (None, ''): r[fld] = pt[fld]; note(r, fld, lab, url, acc); filled.setdefault(pt['key'], set()).add(fld)
            elif str(r[fld]) != str(pt[fld]):
                conf(r, fld, r[fld], srcof(r, fld), pt[fld], lab)
                if fld in ov: r[fld] = pt[fld]; note(r, fld, lab, url, acc)
    if pt.get('name_orig') and not r['name'].get('orig'): r['name']['orig'] = pt['name_orig']
    if pt.get('stand_price') and not r['stand_price'].get('value') and not r['stand_price'].get('note'):
        r['stand_price'] = pt['stand_price']; note(r, 'stand_price', lab, url, acc); filled.setdefault(pt['key'], set()).add('stand_price')
    for d in pt.get('debuts', []):
        have = {x['car'].lower() for x in r['debuts']}
        if d['car'].lower() not in have:
            d = dict(d); d['src'] = lab; r['debuts'].append(d); note(r, 'debuts', lab, url, acc); filled.setdefault(pt['key'], set()).add('debuts')
    for t in pt.get('facts', []):
        if not any(f['text'] == t for f in r['facts']):
            r['facts'].append({'text': t, 'src': lab}); note(r, 'facts', lab, url, acc)
    for t in pt.get('diff', []):
        if t not in r['diff']: r['diff'].append(t)
    for k, v in pt.get('more', {}).items():
        r.setdefault('more', {})
        if k not in r['more']: r['more'][k] = v
for r in rows:
    m = []
    if not r['date'].get('from'): m.append('date')
    if not r['venue'].get('name'): m.append('venue')
    if not r.get('organizer'): m.append('organizer')
    if r.get('visitors') in (None, ''): m.append('visitors')
    if r.get('exhibitors') in (None, ''): m.append('exhibitors')
    if not r['debuts']: m.append('debuts')
    if not r['facts']: m.append('facts')
    if not r['stand_price'].get('value') and not r['stand_price'].get('note'): m.append('stand_price')
    if not r.get('image'): m.append('image')
    r['missing'] = m
with open(P + '.tmp', 'w', encoding='utf-8') as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False) + '\n')
os.replace(P + '.tmp', P)
# not-found: убрать заполненные пары, добавить месячные
NF = os.path.join(ROOT, 'not-found.tsv')
lines = open(NF, encoding='utf-8').read().split('\n')
out = []
for l in lines:
    c = l.split('\t')
    if len(c) >= 2 and c[0] in filled and c[1] in filled[c[0]]: continue
    out.append(l)
for pt in patches:
    d = pt.get('date', {})
    if d.get('month') and not d.get('from'):
        s = f"{pt['key']}\tdate\tв {pt['label']} только месяц: {d['month']}"
        if s not in out: out.append(s)
for k, v in json.load(open(os.path.join(ROOT, 'web', 'not_found_extra.json'), encoding='utf-8')).items() if os.path.exists(os.path.join(ROOT, 'web', 'not_found_extra.json')) else []:
    for fld, where in v.items():
        s = f"{k}\t{fld}\t{where}"
        if s not in out: out.append(s)
open(NF, 'w', encoding='utf-8').write('\n'.join(x for x in out if x != '' or False).rstrip('\n') + '\n')
cnt = lambda f: sum(1 for r in rows if f(r))
H = {}
for r in rows:
    h = H.setdefault(r['h'], {'всего': 0, 'дата': 0, 'место': 0, 'устроитель': 0, 'премьеры': 0, 'посетители': 0, 'участники': 0})
    h['всего'] += 1; h['дата'] += bool(r['date'].get('from')); h['место'] += bool(r['venue'].get('name'))
    h['устроитель'] += bool(r.get('organizer')); h['премьеры'] += bool(r['debuts'])
    h['посетители'] += r.get('visitors') not in (None, ''); h['участники'] += r.get('exhibitors') not in (None, '')
SP = os.path.join(ROOT, 'state.json'); st = json.load(open(SP, encoding='utf-8'))
st['web_pass'] = {'патчей': len(patches), 'по городам': H}
json.dump(st, open(SP, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(H, ensure_ascii=False))
print('итого дата', cnt(lambda r: r['date'].get('from')), 'место', cnt(lambda r: r['venue'].get('name')), 'устроитель', cnt(lambda r: r.get('organizer')), 'премьеры', cnt(lambda r: r['debuts']))
