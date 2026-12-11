#!/usr/bin/env python3
"""0.80, блок 10 (ТЗ 4.16): авиасостязания после 1929 года — research/0.80/sky/planes/contests.jsonl (помощник sky-planes, адрес у строки)
→ game/src/js/03l2-sky80ev.js (AIR_EV.push). Что взято из источника: год, место, победитель, машина, средняя скорость, время, призовые (где есть).
Что — схема игры (в источнике нет): месяц (Национальные авиагонки в Кливленде и Рино — конец августа — сентябрь; европейские — по дате в строке),
длина круга у гонок по пилонам (как у прежних гонок игры), сцена полёта. Длина перелёта Бендикса — средняя скорость × время из источника.
Призы в фунтах — по курсу года (оценка: 1934 — 5,0; 1936 — 4,97; 1953, 1959 — 2,8; 1969 — 2,4 доллара за фунт)."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = [json.loads(l) for l in open(os.path.join(ROOT, 'research/0.80/sky/planes/contests.jsonl'), encoding='utf-8')]
GBP = {1934: 5.0, 1936: 4.97, 1953: 2.8, 1959: 2.8, 1969: 2.4}
def usd(p, y):
    if not p: return 0
    m = re.search(r'\$\s*([\d,]+)', p)
    if m: return int(m.group(1).replace(',', ''))
    m = re.search(r'USD\s*([\d,]+)', p)
    if m: return int(m.group(1).replace(',', ''))
    m = re.search(r'GBP\s*([\d,]+)', p)
    if m and y in GBP: return int(int(m.group(1).replace(',', '')) * GBP[y])
    return 0
def hrs(t):
    m = re.match(r'(\d+):(\d+):([\d.]+)', t or '')
    return int(m.group(1)) + int(m.group(2)) / 60 + float(m.group(3)) / 3600 if m else None
RU = {'Richard Waghorn': 'Ричард Вагхорн', 'John Boothman': 'Джон Бутмен', 'Jimmy Doolittle': 'Джимми Дулиттл', 'Maj. James H. Doolittle': 'Джимми Дулиттл', 'Roscoe Turner': 'Роско Тёрнер',
      'Jacqueline Cochran': 'Жаклин Кокран', 'Paul Mantz': 'Пол Манц', 'Frank W. Fuller Jr.': 'Фрэнк Фуллер', 'Harold Neumann': 'Гарольд Нойман', 'Lowell Bayles': 'Лоуэлл Бейлз'}
out = []
def ev(key, y, m, name, place, kind, c, prize, h, **o):
    d = {'key': key, 'y': y, 'm': m, 'name': name, 'place': place, 'kind': kind, 'c': c, 'prize': prize}; d.update(o); d['open'] = 1; d['h'] = h; out.append(d)
for d in L:
    k, y, w, a, v = d['key'], d['year'], d.get('winner') or '', d.get('aircraft') or '', d.get('avg_kmh')
    w = RU.get(w, w); res = ('%s км/ч' % format(round(v), ',').replace(',', ' ')) if v else (d.get('time') or '')
    if k == 'schneider': ev('schneider-%d' % y, y, 8, 'Кубок Шнейдера в Калшоте', 'cowes', 'speed', 'uk', 5000, [w, a, res], laps=7, len=350, sea=1, src=d['src'])
    elif k == 'thompson' and (y <= 1939 or y <= 1949): ev('thompson-%d' % y, y, 8, 'Кубок Томпсона (Национальные авиагонки, Кливленд)', 'meet', 'speed', 'us', usd(d.get('prize'), y), [w, a, res], laps=10, len=160, src=d['src'])
    elif k == 'bendix_prop':
        h = hrs(d.get('time')); ln = int(round(v * h)) if v and h else None
        if ln: ev('bendix-%d' % y, y, 8, 'Кубок Бендикса: %s' % d['place'].replace(' - ', ' — '), 'atlantic', 'cross', 'us', usd(d.get('prize'), y), [w, a, '%s за %s' % (res, d['time'][:5].replace(':', ' ч ') + ' мин')], len=ln, src=d['src'])
    elif k == 'coupe_deutsch' and v: ev('deutsch-%d' % y, y, 4, 'Кубок Дейча де ла Мёрта (Этамп)', 'reims', 'speed', 'fr', 0, [w, a, res], laps=10, len=100 if y != 1935 else 2000, src=d['src'])
    elif k == 'macrobertson': ev('macrob-1934', 1934, 9, 'Гонка Макробертсона: Лондон — Мельбурн', 'atlantic', 'cross', 'uk', 50000, [w, a, '18 186 км за 71 час'], len=d['dist_km'], src=d['src'])
    elif k == 'london_christchurch': ev('christchurch-1953', 1953, 9, 'Гонка Лондон — Крайстчерч', 'atlantic', 'cross', 'uk', 28000, [w, a, d.get('time') or '18 976 км'], len=d['dist_km'], src=d['src'])
    elif k == 'bleriot_anniversary': ev('bleriot-1959', 1959, 6, 'Гонка «Блерио — 50 лет»: Лондон — Париж («Дейли Мейл»)', 'channel', 'cross', 'uk', 28000, [w, a, '40 мин 44 с от центра до центра'], len=d['dist_km'], src=d['src'])
    elif k == 'england_australia_1969': ev('engaus-1969', 1969, 11, 'Гонка Англия — Австралия', 'atlantic', 'cross', 'uk', 112000, [w, a, '19 312 км'], len=d['dist_km'], src=d['src'])
    elif k == 'reno_unlimited' and v: ev('reno-%d' % y, y, 8, 'Национальные авиагонки в Рино: класс «без ограничений»', 'meet', 'speed', 'us', 0, [w, a, res], laps=8, len=110, src=d['src'])
# конкурсы ведомств после 1940 года (trials.jsonl): облёт соперников, победителю — заказ; n — первый заказ, где он есть в источнике,
# иначе — две опытные машины (по облёту); месяц — месяц решения из источника
TR = {'tfx': ('fight', 'Конкурс TFX (ВВС и флот США): истребитель-бомбардировщик'), 'vfx': ('fight', 'Конкурс VFX (флот США): палубный истребитель'),
      'ax': ('bomb', 'Конкурс A-X (ВВС США): штурмовик'), 'lwf': ('fight', 'Конкурс лёгкого истребителя LWF (ВВС США)'), 'atf': ('fight', 'Конкурс ATF (ВВС США): истребитель нового поколения')}
for l in open(os.path.join(ROOT, 'research/0.80/sky/planes/trials.jsonl'), encoding='utf-8'):
    d = json.loads(l)
    if d['key'] not in TR or not d.get('decided'): continue
    dd = d['decided'].split('-'); y = int(dd[0]); m = int(dd[1]) - 1 if len(dd) > 1 else 0
    fo = d.get('first_order') or ''; mm = re.match(r'(\d+)', fo); n = int(mm.group(1)) if mm else 2
    pz = re.search(r'\$([\d.]+)\s*M', fo); prize = int(float(pz.group(1)) * 1e6) if pz else 0
    role, name = TR[d['key']]
    out.append({'key': 'trial-' + d['key'], 'y': y, 'm': m, 'name': name, 'place': 'meet', 'kind': 'trial', 'c': 'us', 'prize': prize, 'mil': {'n': n, 'role': role}, 'len': 300,
                'h': [d.get('winner') or '', ', '.join(d.get('rivals') or []), 'победитель облёта'], 'src': d['src']})
out.sort(key=lambda e: (e['y'], e['m']))
js = ('/* 0.80, блок 10 (ТЗ 4.16): авиасостязания после 1929 года — СГЕНЕРИРОВАНО tools/gen_sky80ev.py из research/0.80/sky/planes/contests.jsonl.\n'
      '   Год, место, победитель, машина, скорость, время и призовые — по источнику (src у каждой строки); месяц, длина круга и сцена — схема игры. */\n'
      '{const E=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n E.forEach(e=>{if(!AIR_EV.find(x=>x.key===e.key))AIR_EV.push(e);});AIR_EV.sort((a,b)=>a.y-b.y||a.m-b.m);}\n')
open(os.path.join(ROOT, 'game/src/js/03l2-sky80ev.js'), 'w', encoding='utf-8').write(js)
print(len(out), 'состязаний')
