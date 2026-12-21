#!/usr/bin/env python3
"""0.82 · календарь и серии: данные игры из research/0.82/series → game/src/js/02l-series82-data.js.
   Нужен список пилотов игры: node tools/dump_drivers82.js > research/0.82/series/drivers-game.json (id, имя, латиница, годы).
   ROST82   — участники серий: [серия, с, по, id пилота, марка, ступень]
   F1L82    — составы «Формулы-1»: год → [марка, id, основной (1) / разовый (0)]
   F1S82    — сила команд: год → [марка, место в кубке, победы]
   F1T82    — техника года: год → [наименьший вес, мощность без наддува, с наддувом, вес лучшей машины]
   CAR82    — карьеры: id → [первый год, последний, год гибели, дисциплина, {прочие: [[с, по]]}]
   RU82     — русские имена пилотам, что были в игре латиницей
   NEW82    — пилоты, которых в игре не было: [id, имя, страна, с, по, мастерство, латиница]"""
import csv, json, os, re, sys, unicodedata
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(ROOT, 'research/0.82/series')
def rd(p):
    p = os.path.join(R, p)
    return list(csv.DictReader(open(p, encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE)) if os.path.exists(p) else []
def norm(s):
    s = unicodedata.normalize('NFKD', (s or '').replace('ø', 'o').replace('ł', 'l').replace('ß', 'ss').replace('đ', 'd').replace('æ','ae')).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r"\b(jr|sr|ii|iii)\b\.?", '', s)
    return re.sub(r'[^a-z ]', '', s.replace('-', ' ')).split()
def nru(s): return re.sub(r'[^а-я ]', '', (s or '').lower().replace('ё', 'е').replace('-', ' ')).split()
D = json.load(open(os.path.join(R, 'drivers-game.json'), encoding='utf-8'))
NICK = {'bobby': 'robert', 'bob': 'robert', 'bill': 'william', 'al': 'alfred', 'jim': 'james', 'jimmy': 'james', 'dave': 'david', 'dick': 'richard', 'mike': 'michael', 'tom': 'thomas', 'joe': 'joseph', 'johnny': 'john', 'jack': 'john'}
bylat, byru, bysur = {}, {}, {}
def idx(d):
    L = norm(d.get('lat') or (d['n'] if re.search('[a-z]', d['n'], re.I) else ''))
    if L: bylat.setdefault(' '.join(L), []).append(d); bysur.setdefault(L[-1], []).append((L, d))
    W = nru(d['n'])
    if W: byru.setdefault(' '.join(W), []).append(d)
for d in D: idx(d)
def ov(d, y0, y1): return d['from'] <= y1 + 12 and d['to'] >= y0 - 12
NEW, newid, log = [], {}, []
ALIAS = {'richie panch': 'p80_1160', 'pietro bordino': 'bordino', 'bob tullius': 'p80_1360', 'tom kendall': 'p80_1478', 'hans joachim stuck': 'p80_1502', 'reg parnell': 'p80_544', 'franco comotti': 'p80_277', 'nino vaccarella': 'p80_921', 'paul hawkins': 'p80_924'}
RUFIX = {}
try: RUFIX = dict(l.rstrip('\n').split('\t')[:2] for l in open(os.path.join(R, 'names-fix.tsv'), encoding='utf-8') if '\t' in l)
except OSError: pass
NAT = {'US': 'США', 'GB': 'Великобритания', 'UK': 'Великобритания', 'IT': 'Италия', 'FR': 'Франция', 'DE': 'Германия', 'BR': 'Бразилия', 'AR': 'Аргентина', 'AU': 'Австралия', 'NZ': 'Новая Зеландия', 'CA': 'Канада', 'JP': 'Япония', 'SE': 'Швеция', 'FI': 'Финляндия', 'BE': 'Бельгия', 'NL': 'Нидерланды', 'CH': 'Швейцария', 'AT': 'Австрия', 'ES': 'Испания', 'MX': 'Мексика', 'ZA': 'ЮАР', 'SU': 'СССР', 'RU': 'СССР', 'CO': 'Колумбия', 'VE': 'Венесуэла', 'PT': 'Португалия', 'IE': 'Ирландия', 'DK': 'Дания', 'NO': 'Норвегия', 'MC': 'Монако', 'CZ': 'Чехословакия', 'PL': 'Польша', 'KE': 'Кения', 'LI': 'Лихтенштейн', 'UY': 'Уругвай', 'CL': 'Чили', 'TH': 'Таиланд', 'ZW': 'Родезия', 'HU': 'Венгрия', 'PR': 'Пуэрто-Рико','EE':'СССР','LV':'СССР','LT':'СССР','UA':'СССР','GE':'СССР','MA':'Марокко','IN':'Индия','HK':'Гонконг','MY':'Малайзия','CU':'Куба','GT':'Гватемала','EC':'Эквадор','PE':'Перу','SV':'Сальвадор'}
def find(en, ru, y0, y1, nat, sk, src):
    k = ' '.join(norm(en)); kr = ' '.join(nru(ru))
    if k in ALIAS: return ALIAS[k]
    for tab, key in ((bylat, k), (byru, kr)):
        if not key: continue
        c = [d for d in tab.get(key, []) if ov(d, y0, y1)]
        if c: return max(c, key=lambda d: d['sk'])['id']
    L = norm(en)
    if L:
        for W, d in bysur.get(L[-1], []):
            if not ov(d, y0, y1) or not W: continue
            a, b = W[0], L[0]
            if len(W) >= 2 and len(L) >= 2 and (NICK.get(a, a) == NICK.get(b, b) or (len(a) == 1 or len(b) == 1) and a[0] == b[0] or (len(a) > 3 and len(b) > 3 and (a.startswith(b[:4]) or b.startswith(a[:4])))): return d['id']
    if (k, ) in newid:
        i = newid[(k, )]; n = NEW[i]; n[3] = min(n[3], y0); n[4] = max(n[4], y1); n[5] = max(n[5], sk); return n[0]
    nid = 'd82_' + '_'.join(L or ['x' + str(len(NEW))])
    if any(n[0] == nid for n in NEW): nid += '_' + str(len(NEW))
    newid[(k, )] = len(NEW); NEW.append([nid, RUFIX.get(en.strip(), (ru or en).strip()), NAT.get((nat or '').upper().strip(), ''), y0, y1, sk, en.strip()]); return nid
SKR = {1: 0.79, 2: 0.71, 3: 0.62}
def yr(x, d): 
    m = re.search(r'\d{4}', x or ''); return int(m.group()) if m else d
ROST, seen = [], set()
MK = {'Chevy': 'Chevrolet', 'Olds': 'Oldsmobile'}
for f in ('us/rosters.tsv', 'world/rosters.tsv'):
    for r in rd(f):
        y0, y1 = yr(r['y0'], 0), yr(r['y1'], 0)
        if not y0 or len(r['driver_en'].split()) < 2 or '?' in r['driver_en']: continue
        rk = int(re.sub(r'\D', '', r['rank'] or '3') or 3)
        i = find(r['driver_en'], r['driver_ru'], y0, y1, r['nat'], SKR[min(3, max(1, rk))], f)
        mk = (r['make'] or '').strip(); mk = MK.get(mk, mk); t = (r['series'], y0, y1, i)
        if t in seen: continue
        seen.add(t); ROST.append([r['series'], y0, y1, i, mk, rk])
RU = {}   # латинские имена пилотов из протоколов → принятое русское написание (русская Википедия — составы «Формулы-1», карьеры)
DN = {d['id']: d['n'] for d in D}
def ru_of(i, en, ru):
    if i in DN and re.search('[A-Za-z]', DN[i]) and ru and not re.search('[A-Za-z]', ru): RU.setdefault(i, RUFIX.get(en.strip(), ru.strip()))
F1L = {}
for r in rd('f1/lineups.tsv'):
    y = int(r['year']); i = find(r['driver_en'], r['driver_ru'], y, y, r['nat'], 0.74 if r['regular'] == '1' else 0.66, 'f1')
    ru_of(i, r['driver_en'], r['driver_ru'])
    F1L.setdefault(y, []).append([r['team_make'], i, int(r['regular'] or 0)])
F1S = {}
for r in rd('f1/strength.tsv'):
    y = int(r['year']); L = F1S.setdefault(y, {}); m = r['team_make']; p = yr0 = int(re.sub(r'\D', '', r['wcc_pos'] or '') or 0) or 20; w = int(float(r['wins'] or 0))
    a = L.setdefault(m, [p, 0, 0.0]); a[0] = min(a[0], p); a[1] += w
    try: a[2] += float(r['wcc_points'] or 0)
    except ValueError: pass
F1T = {int(r['year']): [int(float(r['min_weight_kg'] or 0)), int(float(r['best_na_hp'] or 0)), int(float(r['best_turbo_hp'] or 0)), int(float(r['typical_weight_kg'] or 0))] for r in rd('f1/tech.tsv')}
CAR = {}
for r in rd('drivers/careers.tsv'):
    y0, y1 = yr(r['first_season'], 1950), yr(r['last_season'], 1999)
    i = find(r['driver_en'], r['driver_ru'], y0, y1, '', 0.85, 'careers'); o = {}; ru_of(i, r['driver_en'], r['driver_ru'])
    for p in (r['other_discs'] or '').split(';'):
        m = re.match(r'\s*([a-z0-9_]+)\s*:?\s*(.*)', p)
        if not m: continue
        rg = [[int(a), int(b or a)] for a, b in re.findall(r'(\d{4})(?:\s*[-–]\s*(\d{4}))?', re.sub(r'\(.*?\)', '', m.group(2)))]
        o.setdefault(m.group(1), []).extend(rg)
    CAR[i] = [y0, y1, yr(r['death_year'], 0), r['main_disc'].strip(), o]
J = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
out = os.path.join(ROOT, 'game/src/js/02l-series82-data.js')
with open(out, 'w', encoding='utf-8') as f:
    f.write('/* 0.82 · календарь и серии — данные (tools/gen_series82.py из research/0.82/series: помощники по Racing-Reference, champcarstats, Википедии,\n   racingsportscars, ussr-autosport.ru; у каждой строки источник — в tsv). Поля — в начале генератора. */\n')
    f.write('const NEW82=' + J(NEW) + ';\nconst ROST82=' + J(ROST) + ';\nconst F1L82=' + J(F1L) + ';\nconst F1S82=' + J(F1S) + ';\nconst F1T82=' + J(F1T) + ';\nconst CAR82=' + J(CAR) + ';\nconst RU82=' + J(RU) + ';\n')
print('новых пилотов', len(NEW), 'участников', len(ROST), 'лет Ф-1', len(F1L), 'карьер', len(CAR), os.path.getsize(out))
print('новые среди карьер:', [n[1] for n in NEW if n[0] in CAR])
print('новые Ф-1 основные:', len({x[1] for L in F1L.values() for x in L if x[2] and x[1].startswith('d82_')}))
print([n[1] + '/' + n[6] for n in NEW][:60])
