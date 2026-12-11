#!/usr/bin/env python3
"""Ручные паспорта R3 (всё, кроме «Индианаполиса 500»): факты выписаны из статей, источник — на группу полей.
DATA[key] = {'S': {'S1': (lang, title), …}, 'gp': заголовок статьи с карточкой Grand Prix (необязательно),
             'na': [поля, не применимые к формату], 'set': {вложенные поля паспорта}, 'diff': [...], 'src': {...}}"""
import os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C, gp, indy

DATA = {}

def merge(a, b):
    for k, v in b.items():
        if isinstance(v, dict) and isinstance(a.get(k), dict): merge(a[k], v)
        else: a[k] = v

def make(row):
    d = DATA[row['key']]; p = C.base(row)
    for sid, (lang, title) in d.get('S', {}).items():
        p['sources'][sid] = C.src(lang, title)
    if d.get('gp'):
        g = gp.parse(d['gp'])
        if g:
            sid = d.get('gp_sid', 'S1')
            p['held'] = True
            p['name']['orig'] = g.get('name')
            p['date']['from'], p['date']['to'] = g['date']
            v = p['venue']; v['lap_km'] = g.get('lap_km'); v['laps'] = g.get('laps'); v['dist_km'] = g.get('dist_km')
            r = p['result']
            for k in ('winner', 'car', 'time', 'starters', 'classified', 'pole'): r[k] = g.get(k)
            if g.get('avg_kmh'): r['avg_kmh'] = g['avg_kmh']; r['avg_mph'] = g['avg_mph']
            f = g.get('fast')
            if f and f[0]: r['fastest_lap'] = f[0] + (' (%s)' % f[1] if f[1] else '') + (', ' + f[2] if f[2] else '') + (', круг %s' % f[3] if f[3] else '')
            for k in ('date', 'venue', 'result', 'name'): p['src'][k] = sid
    merge(p, d.get('set', {}))
    p['src'].update(d.get('src', {}))
    if p['held'] is not False:
        C.diff_month(p)
        if not d.get('no_km_diff'): C.diff_km(p)
    p['diff'] += d.get('diff', [])
    if d.get('searched'): p['searched'] = d['searched']
    C.finish(p, na=tuple(d.get('na', ())))
    if p['held'] is False:
        for k in ('name', 'date', 'venue', 'start', 'schedule', 'rules', 'result'):
            if not d.get('keep_' + k): p[k] = None if k not in d.get('set', {}) else p[k]
        p['format'] = d.get('set', {}).get('format')
    return p

def E(key, **kw):
    DATA[key] = kw

NA_ROAD = ['result.pole', 'rules.points']   # старт по одному — поула нет; вне чемпионата с очками

# ───────────── Большой приз Америки (American Grand Prize), 1908–1916 ─────────────
GP_S = lambda y: {'S1': ('en', '%d American Grand Prize' % y), 'S2': ('en', '%d Grand Prix season' % y), 'S3': ('en', 'United States Grand Prix')}

E('savannah-1908', S=GP_S(1908), gp='1908 American Grand Prize', na=NA_ROAD, set={
    'name': {'ru': None},
    'venue': {'name': 'дороги общего пользования под Саванной', 'place': 'Savannah, Georgia', 'country': 'US', 'variant': '1908 (круг 25,13 мили)'},
    'format': 'road',
    'start': {'type': 'interval', 'first_time': None, 'interval': None, 'note': 'раздельный старт: Эмери пересёк финиш первым, но Вагнер победил по времени'},
    'schedule': {'days': 1, 'night': False, 'notes': 'гонка в День благодарения, через месяц после кубка Вандербильта; трассу охраняли вооружённые полицейские и солдаты'},
    'rules': {'winner_by': 'time', 'formula': 'по правилам AIACR (международная формула Гран-при 1908 года)', 'championship': 'вне чемпионатов; первая гонка «Большого приза» Автомобильного клуба Америки (ACA), устроенная в противовес кубку Вандербильта AAA', 'classes': None},
    'result': {'avg_note': 'средняя 65,111 мили/ч; лучший круг — 69,80 мили/ч'}},
  src={'rules': 'S2', 'start': 'S2', 'schedule': 'S2'},
  diff=['в игре победитель «Луи Вагнер (Fiat)» — совпадает', 'в игре тип «circuit», в истории — круг по дорогам общего пользования (формат road)'])

E('x30184-1910', S=GP_S(1910), gp='1910 American Grand Prize', na=NA_ROAD, set={
    'venue': {'name': 'дороги общего пользования под Саванной', 'place': 'Savannah, Georgia', 'country': 'US', 'variant': '1910 (укороченный круг 17,3 мили, размечен за месяц)'},
    'format': 'road',
    'start': {'type': 'interval', 'first_time': '09:00', 'interval': '30 с'},
    'schedule': {'days': 1, 'night': False, 'notes': 'гонку перенесли с Лонг-Айленда после жертв на кубке Вандербильта 1910 года; Саванна получила месяц на подготовку'},
    'rules': {'winner_by': 'time', 'formula': 'свободная формула (Formula Libre)', 'championship': 'вне чемпионатов; организатор — ACA, проводил Автомобильный клуб Саванны'},
    'result': {'gap': 'Брюс-Браун опередил Эмери на 1,42 с по времени', 'avg_kmh': 113.5, 'avg_note': 'вычислено из дистанции 668,1 км и времени 5:53:05,35'}},
  src={'rules': 'S2', 'start': 'S1', 'schedule': 'S1'},
  diff=['в игре победитель «Дэвид Брюс-Браун (Benz)» — совпадает', 'в игре тип «circuit» — в истории круг по дорогам общего пользования'])

E('x30184-1911', S=GP_S(1911), gp='1911 American Grand Prize', na=NA_ROAD, set={
    'venue': {'name': 'Savannah-Effingham Raceway (дороги общего пользования)', 'place': 'Savannah, Georgia', 'country': 'US', 'variant': '1911 (круг 17,1 мили)'},
    'format': 'road',
    'start': {'type': None},
    'schedule': {'days': 1, 'night': False, 'notes': 'через три дня после кубка Вандербильта на той же трассе; покрытие — большей частью макадам'},
    'rules': {'winner_by': 'time', 'formula': 'свободная формула (Formula Libre)', 'championship': 'вне чемпионатов; организатор — ACA'}},
  src={'rules': 'S2', 'schedule': 'S1'},
  diff=['в игре «Дэвид Брюс-Браун (Fiat S74)» — совпадает (S2: команда из трёх 14-литровых FIAT S74)'])

E('x30184-1912', S=GP_S(1912), gp='1912 American Grand Prize', na=NA_ROAD, set={
    'venue': {'name': 'Wauwatosa Road Race Course', 'place': 'Wauwatosa (Milwaukee), Wisconsin', 'country': 'US', 'variant': '1912 (круг 7,88 мили)'},
    'format': 'road',
    'start': {'type': None},
    'schedule': {'days': 1, 'night': False, 'notes': 'через три дня после кубка Вандербильта (2 октября) на той же трассе; на тренировке погибли Дэвид Брюс-Браун и его механик'},
    'rules': {'winner_by': 'time', 'formula': 'свободная формула (Formula Libre)', 'championship': 'вне чемпионатов; организатор — ACA; седьмая и последняя гонка сезона Гран-при 1912 года'},
    'result': {'car': 'Fiat S74'}},
  src={'rules': 'S2', 'schedule': 'S2'},
  diff=['в игре «Калеб Брэгг (Fiat)» — совпадает', 'в игре трасса «Милуоки» — точнее Уоватоса под Милуоки'])

E('x30184-1914', S=GP_S(1914), gp='1914 American Grand Prize', na=NA_ROAD, set={
    'venue': {'name': 'Santa Monica Road Race Course', 'place': 'Santa Monica, California', 'country': 'US', 'variant': '1914 (круг 8,417 мили)'},
    'format': 'road',
    'start': {'type': None},
    'schedule': {'days': 1, 'night': False, 'notes': 'через два дня после кубка Вандербильта (26 февраля) на той же трассе; около 250 тысяч зрителей'},
    'rules': {'winner_by': 'time', 'formula': 'свободная формула (у кубка Вандербильта в том же году — 301–600 куб. дюймов, у Индианаполиса — до 450)', 'championship': 'вне чемпионатов с очками; третья гонка сезона Гран-при 1914 года'},
    'result': {'car': 'Mercer 35-R', 'avg_kmh': 124.4, 'avg_note': 'вычислено из дистанции 650,2 км и времени 5:13:30'}},
  src={'rules': 'S2', 'schedule': 'S2'},
  diff=['в игре «Эдди Пуллен (Mercer)» — совпадает; первая победа американской машины в «Большом призе»'])

E('x30184-1915', S=GP_S(1915), gp='1915 American Grand Prize', na=['rules.points'], set={
    'name': {'orig': 'VI American Grand Prize'},
    'venue': {'name': 'временная трасса на территории Панамо-Тихоокеанской выставки', 'place': 'San Francisco, California', 'country': 'US', 'variant': '1915 (бо́льшая часть покрытия — деревянный настил)', 'laps': 104, 'dist_km': 643.7, 'lap_km': 6.19, 'lap_note': 'длина круга вычислена: 400 миль / 104 круга; в источниках круг не назван'},
    'format': 'road',
    'start': {'type': None},
    'schedule': {'days': 1, 'night': False, 'notes': 'заявлено 39 машин, приехали 35, стартовали 30; кубок Вандербильта из-за непогоды перенесён на неделю (6 марта)'},
    'rules': {'winner_by': 'time', 'formula': 'объём двигателя до 450 куб. дюймов (как в правилах Индианаполиса 1914 года)', 'championship': 'первая гонка сезона Гран-при 1915 года; гонка календаря AAA (очки в 1915 году не начислялись)'},
    'result': {'car': 'Peugeot EX-3', 'pole': 'Earl Cooper', 'pole_note': 'первое место на старте по таблице статьи года; по статье о сезоне быстрейшим в квалификации был Barney Oldfield', 'classified': 5, 'classified_note': 'полную дистанцию прошли пять машин (S2: «ещё только две»), остальные отстали на круги или сошли'},
    'weather': 'в середине гонки начался сильный дождь, деревянный настил стал скользким; 11 машин съехали с трассы и снялись; победитель из-за дождя показал всего 56,13 мили/ч'},
  src={'rules': 'S2', 'schedule': 'S1', 'weather': 'S1+S2'},
  diff=['в игре «Дарио Реста (Peugeot)» — совпадает'])

E('x30184-1916', S=dict(GP_S(1916), S4=('en', 'List of American Championship car racing point scoring systems')), gp='1916 American Grand Prize', na=['result.pole'], set={
    'venue': {'name': 'Santa Monica Road Race Course', 'place': 'Santa Monica, California', 'country': 'US', 'variant': '1916 (круг 8,402 мили)'},
    'format': 'road',
    'start': {'type': None},
    'schedule': {'days': 1, 'night': False, 'driver_changes': 'смена разрешена: Эйткен на 20-м круге сел в машину Уилкокса и довёл её до победы; пересадить его раньше судьи AAA не дали', 'notes': 'через два дня после кубка Вандербильта (16 ноября) на той же трассе; на 13-м круге Marmon Льюиса Джексона пробил ограждение — погибли гонщик и трое зрителей'},
    'rules': {'winner_by': 'time', 'formula': 'объём двигателя до 450 куб. дюймов (7,38 л)', 'championship': 'этап национального чемпионата AAA 1916 года (National Championship Trail); санкция гоночного комитета AAA',
              'points': '1000-520-270-140-90-60-50-40-30-25 (шкала AAA 1916 года для гонок от 350 миль); Уилкокс получил 438 очков за свою долю дистанции, Эйткен как сменщик, уже стартовавший в гонке, — ничего'},
    'result': {'avg_kmh': 137.7, 'avg_note': 'вычислено из дистанции 648,9 км и времени 4:42:47', 'time_conflict': 'в таблице статьи о сезоне 1916 года стоит «7h 08m» — это время гонки 1915 года, ошибка источника; в статье о гонке — 4:42:47'}},
  src={'rules': 'S1+S2', 'rules.points': 'S4+S1', 'schedule': 'S1'},
  diff=['в игре «Хауди Уилкокс / Джонни Эйткен (Peugeot)» — совпадает'])
