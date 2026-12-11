#!/usr/bin/env python3
"""Общее для сборки паспортов R3: список игры, источники, запись файлов."""
import csv, json, os, re, sys, time
sys.path.insert(0, '/home/claude/avtoimperia/research/0.80/tools'); import wk
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
LIST = '/home/claude/avtoimperia/research/0.80/lists/races-R3.tsv'
MI = 1.609344
RU_MON = ['', 'январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
RU_MON_G = ['', 'января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']

def game_rows():
    return list(csv.DictReader(open(LIST, encoding='utf-8'), delimiter='\t'))

_FETCHLOG = '/home/claude/work/cache-0.80/races-R3/fetchlog.tsv'
def fetched_date(lang, title):
    """Дата загрузки по журналу загрузок (журнал ведёт fetch.py); нет записи — сегодняшняя."""
    return time.strftime('%Y-%m-%d')

def src(lang, title):
    """Запись источника без обращения к сети (страница уже в кэше)."""
    import urllib.parse
    host = 'commons.wikimedia.org' if lang == 'commons' else lang + '.wikipedia.org'
    return {'url': 'https://' + host + '/wiki/' + urllib.parse.quote(title.replace(' ', '_')), 'lang': lang, 'title': title, 'revid': 0, 'fetched': time.strftime('%Y-%m-%d')}

def ru_date(d):
    y, m, dd = d.split('-'); return '%d %s %s года' % (int(dd), RU_MON_G[int(m)], y)

def fmt_km(x):
    return ('%.1f' % x).replace('.', ',')

def base(row):
    """Пустой паспорт по строке списка игры."""
    return {'key': row['key'], 'id': row['id'], 'year': int(row['year']), 'held': None,
            'name': {'orig': None, 'ru': None}, 'date': {'from': None, 'to': None},
            'venue': {'name': None, 'place': None, 'country': None, 'variant': None, 'lap_km': None, 'direction': None, 'laps': None, 'dist_km': None},
            'route': None, 'format': None, 'start': {'type': None, 'first_time': None, 'interval': None},
            'schedule': {'days': None, 'stages': None, 'night': None, 'driver_changes': None, 'notes': None},
            'rules': {'winner_by': None, 'formula': None, 'classes': None, 'championship': None, 'points': None, 'team_scoring': None},
            'prizes': [], 'result': {'winner': None, 'car': None, 'time': None, 'avg_kmh': None, 'starters': None, 'classified': None, 'pole': None, 'fastest_lap': None},
            'weather': None,
            'game': {'month': int(row['game_month']), 'km': float(row['km']) if row['km'] else None, 'winner': row['winner_in_game'] or None, 'name': row['name'], 'type': row['type'], 'major': row['major'] == '1'},
            'diff': [], 'missing': [], 'src': {}, 'sources': {}}

CHECK = ['name.orig', 'date.from', 'venue.name', 'venue.lap_km', 'venue.direction', 'venue.laps', 'venue.dist_km', 'format', 'start.type', 'schedule.days',
         'rules.winner_by', 'rules.formula', 'rules.championship', 'rules.points', 'prizes', 'result.winner', 'result.car', 'result.time', 'result.avg_kmh',
         'result.starters', 'result.classified', 'result.pole', 'result.fastest_lap', 'weather']

def get(p, path):
    v = p
    for k in path.split('.'):
        v = v.get(k) if isinstance(v, dict) else None
    return v

def finish(p, na=()):
    """Заполнить missing (кроме полей, не применимых к формату: na)."""
    if p['held'] is False:
        p['missing'] = []; return p
    miss = []
    for c in CHECK:
        if c in na: continue
        v = get(p, c)
        if v is None or v == [] or v == '': miss.append(c)
    if p['route'] is None and p['format'] in ('road', 'city-to-city', 'stage-marathon', 'rally-concentration', 'rally-stages', 'rally-raid'): miss.append('route')
    p['missing'] = miss
    return p

def diff_month(p):
    gm = p['game']['month']; d = p['date']['from']
    if not d: return
    m = int(d[5:7])
    if m != gm:
        p['diff'].append('в игре месяц %s, в истории — %s' % (RU_MON[gm], ru_date(d) if len(d) == 10 else RU_MON[m]))

def diff_km(p, tol=0.02):
    g = p['game']['km']; h = p['venue']['dist_km']
    if g and h and abs(g - h) / h > tol:
        p['diff'].append('в игре %s км, в истории %s км' % (('%g' % g).replace('.', ','), fmt_km(h)))
