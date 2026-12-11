#!/usr/bin/env python3
"""Сборка heroes.jsonl, not-found.tsv и state.json из записей rec/<id>.json (их пишет помощник по прочитанным статьям).
В записи: "pg": {"ключ": ["lang","Title"]} — страницы-источники; "src": {"поле": "ключ" | ["ключ",…]}; у пунктов списков — "s": "ключ".
Сборка раскрывает pg в sources (адрес, язык, дата загрузки), добавляет данные игры (game-data.json) и список пустых полей (missing)."""
import sys, os, json, glob, time
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/heroes/tools'); import hw
H = '/home/claude/avtoimperia/research/0.80/heroes'
ORDER = ['benz','maybach','peugeot','lanchester','frese','olds','ford','renault','agnelli','durant','rolls','bugatti','ryabush','dedion','bianchi','wanderer','meller',
 'packard','leland','dodge','nash','chrysler','opel','horch','austin','merosi','citroen','hendee','bettmann','harley','erikson','volvo','laurin','ledwinka','janecek',
 'hashimoto','toyoda','honda','tata','rao','lamborghini','chung',
 'ferrari','morris','bleriot','farman','voisin','wright','curtiss','fokker','junkers','sopwith','dehav','caproni','sikorsky','gakkel','grigorovich',
 'r_lancia','r_chevrolet','r_rickenbacker','r_maserati','custom','r_custom',
 'late_honda_cars','late_mazda','late_subaru','late_kia','late_maruti','late_proton']
game = json.load(open(H + '/game-data.json', encoding='utf-8'))
PORT = json.load(open(H + '/portraits.json', encoding='utf-8')) if os.path.exists(H + '/portraits.json') else {}
RUN = json.load(open(H + '/runames.json', encoding='utf-8')) if os.path.exists(H + '/runames.json') else {}
def port(x):
    p = x.get('portrait')
    if p and p.get('commons') and p['commons'] in PORT:
        d = PORT[p['commons']]
        if d.get('license'): p['license'] = '; '.join(d['license'])
        p['on_commons'] = d.get('on_commons'); p['page'] = d.get('page')
# гонщики-основатели лежат в 19-racer.js — их данные игры записаны в rec вручную (game_manual)
def g(d, path):
    for k in path.split('.'):
        if not isinstance(d, dict) or d.get(k) is None: return None
        d = d[k]
    return d
def missing(r, hero_start):
    m = []
    for f in ['born', 'died', 'company.founded', 'unique', 'path', 'racing.raced_himself', 'leaves.year', 'portrait.commons', 'portrait.license', 'name.ru']:
        if g(r, f) is None: m.append(f)
    if hero_start:
        for f in ['start.history', 'start.capital.value', 'start.plant.place', 'start.plant.workers', 'start.plant.output_first_year']:
            if g(r, f) is None: m.append(f)
        ms = g(r, 'start.models_first_3_years') or []
        if not ms: m.append('start.models_first_3_years')
        else:
            if not any(x.get('price') is not None for x in ms): m.append('start.models_first_3_years.price')
            if not any(x.get('units') is not None for x in ms): m.append('start.models_first_3_years.units')
        if not (g(r, 'start.partners') or []): m.append('start.partners')
    if len(r.get('strengths') or []) < 3: m.append('strengths(<3)')
    if len(r.get('weaknesses') or []) < 2: m.append('weaknesses(<2)')
    su = r.get('successors')
    if su is None: m.append('successors')
    else:
        for s in su:
            nm = (s.get('name') or {}).get('orig', '?')
            if not g(s, 'portrait.commons'): m.append('successors[%s].portrait' % nm)
    if len(r.get('history_check') or []) < 8: m.append('history_check(<8)')
    return m
def full_start(r):
    ms = g(r, 'start.models_first_3_years') or []
    return bool(g(r, 'start.history') and g(r, 'start.capital.value') is not None and (g(r, "start.plant.workers") is not None or g(r, "start.plant.output_first_year") is not None or g(r, "start.plant.output_note"))
                and any(x.get('price') is not None for x in ms) and any(x.get('units') is not None for x in ms))
out, nf, done, full, pending = [], [], [], [], []
have = {os.path.basename(p)[:-5] for p in glob.glob(H + '/rec/*.json')}
for k in ORDER + sorted(have - set(ORDER)):
    p = H + '/rec/%s.json' % k
    if not os.path.exists(p):
        pending.append(k); continue
    try:
        r = json.load(open(p, encoding='utf-8'))
    except Exception as e:
        print('ОШИБКА JSON', k, e); pending.append(k); continue
    gd = game.get(k)
    hs = bool(gd and gd.get('hero_start'))
    if gd and 'game' not in r:
        P = gd['pioneer']; S = gd['hero_start'] or {}
        r['game'] = {'name': P.get('name'), 'company': P.get('co'), 'country': P.get('c'), 'years': P.get('yrs') or None, 'role': P.get('role'),
                     'plus': P.get('plus'), 'minus': P.get('minus'), 'air_year': P.get('ay'),
                     'start': ({x: S.get(x) for x in ('y', 'm', 'cap', 'cash', 'kind', 'rep', 'est', 'lead', 'vol', 'run', 'moto') if S.get(x) is not None} or None),
                     'funds': [{x: f.get(x) for x in ('y', 'm', 'sum', 'who') if f.get(x) is not None} for f in S.get('funds', [])] or None}
    if k in RUN and isinstance(r.get('name'), dict) and not r['name'].get('ru') and RUN[k].get('ru'):
        r['name']['ru'] = RUN[k]['ru']; r['name']['ru_note'] = 'название русской статьи по межъязыковым ссылкам ' + RUN[k]['from']
        r['name']['other_wikis'] = RUN[k].get('native') or None
    port(r)
    for x in (r.get('successors') or []): port(x)
    r['hero_start_in_game'] = hs
    pg = r.pop('pg', {})
    r['sources'] = {key: hw.source(v[0], v[1]) for key, v in pg.items()}
    r['missing'] = missing(r, hs)
    r['full_start'] = full_start(r) if hs else None
    for f in r['missing']: nf.append((k, f, '; '.join(s['lang'] + ':' + s['title'] for s in r['sources'].values())))
    for x in r.pop('nf', []): nf.append((k, x[0], x[1]))
    out.append(r); done.append(k)
    if r['full_start']: full.append(k)
with open(H + '/heroes.jsonl', 'w', encoding='utf-8') as f:
    for r in out: f.write(json.dumps(r, ensure_ascii=False) + '\n')
with open(H + '/not-found.tsv', 'w', encoding='utf-8') as f:
    f.write('id\tfield\twhere_searched\n')
    for a in nf: f.write('\t'.join(a) + '\n')
st = {'updated': time.strftime('%Y-%m-%d %H:%M:%S'), 'done': done, 'done_count': len(done), 'full_start': full, 'pending': pending,
      'next': pending[:5], 'how': 'записи — rec/<id>.json; сборка — python3 tools/build.py; статьи — tools/pages.tsv + tools/fetch.py (общий wk); выжимка — tools/d.py'}
if len(sys.argv) > 1 and sys.argv[1] == 'state' or len(done) % 5 == 0 or not os.path.exists(H + '/state.json'):
    json.dump(st, open(H + '/state.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('записано', len(done), 'полный старт', len(full), 'осталось', len(pending))
