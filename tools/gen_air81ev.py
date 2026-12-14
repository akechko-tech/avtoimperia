#!/usr/bin/env python3
"""0.81 · авиация, П-2 4.16: конкурсы ведомств и авиасостязания других стран (кроме США) — research/0.81/air/trials-other.jsonl,
contests-other.jsonl (помощник Sonnet, Parallel Search и Википедия; адрес у каждой строки) и прежние строки research/0.80/sky/planes/
(Challenge International de Tourisme, Schlesinger 1936, трансатлантическая гонка «Дейли Мейл» 1969, NBMR-1) → game/src/js/03l5-air81ev.js.
Из источника: год, месяц решения, соперники, победитель, первый заказ (где есть), скорость и дистанция. Схема игры (в источнике нет):
месяц у гонок без даты, дистанция Challenge (5 000 км — оценка), число машин первого заказа, где его нет, — две опытные (как у конкурсов США).
NBMR-1 НАТО — конкурс для Италии, Франции и ФРГ; канадский CF-105 — нет такой страны в игре."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = lambda p: [json.loads(l) for l in open(os.path.join(ROOT, p), encoding='utf-8') if l.strip()]
T = R('research/0.81/air/trials-other.jsonl'); C = R('research/0.81/air/contests-other.jsonl')
OLD = R('research/0.80/sky/planes/contests.jsonl')
GAME_C = {'uk', 'fr', 'de', 'it', 'ru', 'jp', 'se'}
out = []
def ym(s):
    if not s: return None
    p = str(s).split('-'); return int(p[0]), (int(p[1]) - 1 if len(p) > 1 else 5)
for d in T:
    dd = ym(d.get('decided')) or ym(d.get('announced'))
    if not dd: continue
    y, m = dd; role = d.get('role') if d.get('role') in ('fight', 'bomb', 'recon', 'train', 'pax', 'sea') else None
    if not role: continue
    fo = d.get('first_order') or ''; mm = re.match(r'\D{0,40}?(\d{1,4})\s*(?:aircraft|самол|F-|машин|×|x )', fo); n = int(mm.group(1)) if mm else 2
    cs = ['it', 'fr', 'de'] if d['cty'] == 'nato' else [d['cty']]
    for c in cs:
        if c not in GAME_C: continue
        out.append({'key': 'trial81-%s%s' % (d['key'], '' if len(cs) == 1 else '-' + c), 'y': y, 'm': m, 'name': d['name_ru'] if d['name_ru'].startswith('Конкурс') else 'Конкурс: ' + d['name_ru'], 'place': 'meet', 'kind': 'trial', 'c': c, 'prize': 0,
                    'mil': {'n': n, 'role': role}, 'len': 300, 'h': [d.get('winner') or '', ', '.join(d.get('rivals') or [])[:200], 'победитель конкурса'], 'src': d['src']})
seen = set()
for d in C + [x for x in OLD if x['key'] in ('challenge_tourisme', 'schlesinger', 'daily_mail_transatlantic')]:
    k, y = d['key'], d['year']
    if (k, y) in seen: continue
    seen.add((k, y)); w = d.get('winner') or ''; a = d.get('aircraft') or ''; v = d.get('avg_kmh')
    res = ('%s км/ч' % format(round(v), ',').replace(',', ' ')) if v else ''
    if k == 'kingscup' and d.get('dist_km'):
        out.append({'key': 'kingscup81-%d' % y, 'y': y, 'm': 6, 'name': 'Королевский кубок: гонка по Британии', 'place': 'channel', 'kind': 'cross', 'c': 'uk', 'prize': 0, 'len': int(round(d['dist_km'])), 'h': [w, a, res], 'src': d.get('src', '')})
    elif k == 'challenge_tourisme':
        out.append({'key': 'challenge81-%d' % y, 'y': y, 'm': 7, 'name': 'Международный туристский Challenge (FAI): перелёт по Европе', 'place': 'atlantic', 'kind': 'cross', 'c': 'de', 'prize': 0, 'open': 1, 'len': 5000, 'h': [w, a, 'по очкам: перелёт и испытания'], 'src': d.get('src', '')})
    elif k == 'schlesinger':
        out.append({'key': 'schlesinger81-1936', 'y': 1936, 'm': 8, 'name': 'Гонка Шлезингера: Портсмут — Йоханнесбург', 'place': 'atlantic', 'kind': 'cross', 'c': 'uk', 'prize': 50000, 'open': 1, 'len': 9897, 'h': [w, a, '9 897 км'], 'src': d.get('src', '')})
    elif k == 'daily_mail_transatlantic':
        out.append({'key': 'dmtrans81-1969', 'y': 1969, 'm': 4, 'name': 'Трансатлантическая гонка «Дейли Мейл»: Лондон — Нью-Йорк', 'place': 'atlantic', 'kind': 'cross', 'c': 'uk', 'prize': 144000, 'open': 1, 'len': 5570, 'h': [w[:80], a, 'от центра до центра'], 'src': d.get('src', '')})
out.sort(key=lambda e: (e['y'], e['m']))
js = ('/* 0.81 · авиация, П-2 4.16: конкурсы ведомств и авиасостязания других стран — СГЕНЕРИРОВАНО tools/gen_air81ev.py из research/0.81/air/*.jsonl.\n'
      '   Год, месяц, соперники, победитель, скорость и дистанция — по источнику (src у строки); месяц гонок без даты и дистанция Challenge — схема игры. */\n'
      '{const E=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n E.forEach(e=>{if(!AIR_EV.find(x=>x.key===e.key))AIR_EV.push(e);});AIR_EV.sort((a,b)=>a.y-b.y||a.m-b.m);}\n')
open(os.path.join(ROOT, 'game/src/js/03l5-air81ev.js'), 'w', encoding='utf-8').write(js)
print(len(out), 'событий:', sum(1 for e in out if e['kind'] == 'trial'), 'конкурсов,', sum(1 for e in out if e['kind'] == 'cross'), 'перелётов')
for e in out: print(' ', e['y'], e['m'], e['c'], e['kind'], e['name'][:70], e.get('mil', ''))
