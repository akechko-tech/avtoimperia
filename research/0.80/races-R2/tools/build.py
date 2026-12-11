#!/usr/bin/env python3
"""Сборка passports.jsonl, not-found.tsv, state.json из общего кэша wk (сеть не трогает).
Источники: статья года (en), строка таблицы статьи сезона (en), ручные правки из manual.py (прочитано в статьях, источник указан)."""
import re, json, sys, os, time, unicodedata, urllib.parse
from common import *
import cached, parse, seasons
from gamewin import WIN
from manual import MAN, YEAR_RULES
from venues import VENUES
try:
    from manual import DE_ART
except ImportError:
    DE_ART = {}
try:
    from manual import FR_ART
except ImportError:
    FR_ART = {}
FR_LINKS = json.load(open(BASE + '/tools/_fr_links_all.json')) if os.path.exists(BASE + '/tools/_fr_links_all.json') else {}
CIRCUITS = [json.loads(l) for l in open(BASE + '/circuits.jsonl', encoding='utf-8')] if os.path.exists(BASE + '/circuits.jsonl') else []

TODAY = time.strftime('%Y-%m-%d')
ALLROWS = {}
RU_MON = ['', 'январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
RU_MON_G = ['', 'января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']

def fold(s):
    s = unicodedata.normalize('NFKD', s or '')
    return ''.join(c for c in s if not unicodedata.combining(c)).lower()

def src_rec(lang, title):
    return {'url': 'https://%s.wikipedia.org/wiki/%s' % (lang, urllib.parse.quote(title.replace(' ', '_'))), 'lang': lang, 'title': title, 'fetched': TODAY}

def hms(s):
    """'4:09:11' / '5h08m34.6' / '3h 41m' / '1:07.45.2' -> секунды или None."""
    if not s: return None
    s = s.strip()
    m = re.match(r'^(\d+)\s*h\s*(\d+)\s*m(?:in)?\s*([\d.]+)?\s*s?$', s)
    if m: return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3) or 0)
    m = re.match(r'^(\d+)[:h](\d{1,2})[:.m\'](\d{1,2}(?:\.\d+)?)s?$', s)
    if m: return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    m = re.match(r"^(\d+)\s*(?:h|:|')\s*(\d{1,2})\s*(?:m|min|:|\.|')\s*(\d{1,2}(?:\.\d+)?)\s*s?$", s)
    if m: return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    m = re.match(r'^(\d{1,2}):(\d{2}(?:\.\d+)?)$', s)   # мм:сс
    if m and int(m.group(1)) >= 20: return int(m.group(1)) * 60 + float(m.group(2))
    return None

def season_date(s, year):
    if not s: return (None, None)
    s = re.sub(r'^\(?(\d+\s+[A-Za-z]+)\)?\s*/.*', r'\1', s)  # «21 Sep / 28 Sep» — берём первую, вторую покажем как расхождение; «10/11 Jun» не трогаем
    return parse.parse_date(s, year)

def setp(d, path, val):
    ks = path.split('.')
    for k in ks[:-1]:
        if d.get(k) is None: d[k] = {}
        d = d[k]
    d[ks[-1]] = val

def getp(d, path):
    for k in path.split('.'):
        if not isinstance(d, dict): return None
        d = d.get(k)
    return d

def build_one(r, match):
    key, rid, year = r['key'], r['id'], int(r['year'])
    P = {'key': key, 'id': rid, 'year': year, 'held': None,
         'name': {'orig': None, 'ru': None}, 'date': {'from': None, 'to': None},
         'venue': {'name': None, 'place': None, 'country': None, 'variant': None, 'lap_km': None, 'direction': None, 'laps': None, 'dist_km': None},
         'route': None, 'format': None,
         'start': {'type': None, 'first_time': None, 'interval': None},
         'schedule': {'days': None, 'stages': None, 'night': None, 'driver_changes': None, 'notes': None},
         'rules': {'winner_by': None, 'formula': None, 'classes': None, 'championship': None, 'points': None, 'team_scoring': None},
         'prizes': [],
         'result': {'winner': None, 'car': None, 'time': None, 'avg_kmh': None, 'starters': None, 'classified': None, 'pole': None, 'fastest_lap': None},
         'weather': None,
         'game': {'month': int(r['game_month']), 'km': float(r['km']) if r['km'] else None, 'winner': r['winner_in_game'] or None, 'name': r['name']},
         'diff': [], 'missing': [], 'src': {}, 'sources': {}}
    sid = {}
    def S(lang, title):
        k = (lang, title)
        if k not in sid:
            sid[k] = 'S%d' % (len(sid) + 1); P['sources'][sid[k]] = src_rec(lang, title)
        return sid[k]
    def put(path, val, s):
        if val is None or val == '': return
        setp(P, path, val); P['src'][path] = s

    # --- статья года
    title, text = '', ''
    for p in PAT[rid]:
        t = p.format(y=year)
        x = cached.raw('en', t)
        if x and re.search(r'%d' % year, x[:3000]): title, text = t, x; break
    man = MAN.get(key, {})
    if man.get('article'):
        lang, t = man['article']; x = cached.raw(lang, t)
        if x: title, text = t, x
    box = parse.infobox_race(text) if text else {}
    if text:
        _b = {k.lower(): v for k, v in box.items()}
        _hint = parse.clean(_b.get('first_driver')) if _b.get('first_driver') else None
        _laps = parse.num(_b.get('distance_laps')) if _b.get('distance_laps') and '&' not in _b['distance_laps'] else None
        cl = parse.classification(text, _hint, int(_laps) if _laps else None)
    else:
        cl = {}
    if text:
        s1 = S(man['article'][0] if man.get('article') else 'en', title)
        L = cached.ll('en', title) if not man.get('article') else None
        if L and L.get('ru'):
            P['name']['ru'] = L['ru']; P['src']['name.ru'] = s1; P['name']['ru_note'] = 'название русской статьи Википедии (межъязыковая ссылка)'
        elif L is not None: P['name']['ru_note'] = 'русской статьи у статьи года нет (межъязыковые ссылки проверены)'
        B = {k.lower(): v for k, v in box.items()}
        g = lambda k: parse.clean(B.get(k)) if B.get(k) else None
        put('name.orig', g('official name'), s1)
        ds = B.get('fulldate') or B.get('date')
        if ds:
            m = re.search(r'\{\{\s*start date\s*\|(\d+)\|(\d+)\|(\d+)', ds, re.I)
            if m: d1 = d2 = '%s-%02d-%02d' % (m.group(1), int(m.group(2)), int(m.group(3)))
            else: d1, d2 = parse.parse_date(ds, year)
            put('date.from', d1, s1); put('date.to', d2, s1)
        put('venue.place', g('location'), s1)
        CC = {'france': 'FR', 'italy': 'IT', 'germany': 'DE', 'belgium': 'BE', 'switzerland': 'CH', 'monaco': 'MC', 'united kingdom': 'GB', 'uk': 'GB', 'spain': 'ES', 'libya': 'LY', 'italian libya': 'LY',
              'czechoslovakia': 'CZ', 'netherlands': 'NL', 'sweden': 'SE', 'ireland': 'IE', 'isle of man': 'IM', 'tripolitania': 'LY', 'italian tripolitania': 'LY'}
        if g('country') and g('country').lower() in CC: put('venue.country', CC[g('country').lower()], s1)
        c = g('course')
        if c and not re.search(r'^(road|street|permanent|temporary|converted|public|closed)', c, re.I): put('venue.name', c, s1)
        elif c: P['venue']['kind_in_source'] = c
        put('venue.lap_km', parse.num(B.get('course_km')) if not re.search(r'&', B.get('course_km') or '') else None, s1)
        v = parse.num(B.get('distance_laps')) if not re.search(r'&', B.get('distance_laps') or '') else None; put('venue.laps', int(v) if v else None, s1)
        cl_ = parse.clean(B.get('course_length')) if B.get('course_length') else ''
        dl_ = parse.clean(B.get('distance_length')) if B.get('distance_length') else ''
        if not P['venue']['lap_km'] and cl_ and parse.num(cl_):
            if re.search(r'\bkm\b|kilomet', cl_): put('venue.lap_km', parse.num(cl_), s1)
            elif re.search(r'\bmi(les?)?\b', cl_):
                put('venue.lap_km', round(parse.num(cl_) * 1.609344, 3), s1); P['venue']['lap_note'] = 'пересчёт из миль: ' + cl_
        put('venue.dist_km', parse.num(B.get('distance_km')), s1)
        if not P['venue']['dist_km'] and dl_ and parse.num(dl_):
            if re.search(r'\bkm\b|kilomet', dl_): put('venue.dist_km', parse.num(dl_), s1)
            elif re.search(r'\bmi(les?)?\b', dl_):
                put('venue.dist_km', round(parse.num(dl_) * 1.609344, 2), s1); P['venue']['dist_note'] = 'пересчёт из миль: ' + dl_
        if P['venue']['lap_km'] and P['venue']['lap_km'] > 300:
            P['venue']['lap_km'] = P['venue']['lap_km'] / 1000.0; P['venue']['lap_note'] = 'в карточке статьи длина записана как «%s» — прочитано как километры с десятичной запятой' % parse.clean(B.get('course_km'))
            if P['venue']['dist_km'] and P['venue']['dist_km'] > 5000: P['venue']['dist_km'] = round(P['venue']['dist_km'] / 1000.0, 3)
        put('weather', g('weather'), s1)
        if g('pole_driver'):
            put('result.pole', g('pole_driver') + ((' (' + g('pole_team') + ')') if g('pole_team') else '') + ((', ' + g('pole_time')) if g('pole_time') and not re.search(r'drawn|ballot', g('pole_time'), re.I) else ''), s1)
        if g('fast_driver'):
            put('result.fastest_lap', g('fast_driver') + ((' (' + g('fast_team') + ')') if g('fast_team') else '') + ((', ' + g('fast_time')) if g('fast_time') else ''), s1)
        w = g('first_driver')
        if w: put('result.winner', w, s1)
        if g('first_team'): put('result.car', g('first_team'), s1)
        if (g('grid_from_ballot') or '').lower() == 'true':
            put('start.type', 'grid', s1); P['start']['grid_by'] = 'ballot'
        elif (g('grid_from_number') or '').lower() == 'true':
            put('start.type', 'grid', s1); P['start']['grid_by'] = 'car numbers'
        elif g('pole_time') and re.search(r'drawn|ballot', g('pole_time'), re.I):
            put('start.type', 'grid', s1); P['start']['grid_by'] = 'ballot'
        elif g('pole_time'):
            put('start.type', 'grid', s1); P['start']['grid_by'] = 'practice times'
        if not P['start']['type'] and (re.search(r'^==+\s*(Starting grid|Grid|Starting positions)[^=\n]*==+', text, re.M | re.I) or cl.get('grid') or cl.get('has_grid')):
            put('start.type', 'grid', s1)
        hh = parse.heats(text)
        if hh and not P['schedule']['stages']:
            P['schedule']['stages'] = hh; P['src']['schedule.stages'] = s1
        if cl.get('winner'):
            if not P['result']['winner']: put('result.winner', cl['winner'], s1)
            if cl.get('car'): put('result.car', cl['car'], s1)
            if cl.get('time') and re.search(r'km/h|mph', cl['time']):
                m = re.search(r'([\d.]+)\s*km/h', cl['time'])
                if m: put('result.avg_kmh', float(m.group(1)), s1)
                rest = re.sub(r'\(?[\d.]+\s*(km/h|mph)\)?', '', cl['time']).strip()
                if re.search(r'\d', rest): put('result.time', rest, s1)
            elif cl.get('time') and re.search(r'\d', cl['time']): put('result.time', cl['time'], s1)
            if not P['venue']['laps'] and cl.get('laps') and cl['laps'].isdigit(): put('venue.laps', int(cl['laps']), s1)
            elif P['venue']['laps'] and cl.get('laps') and cl['laps'].isdigit() and int(cl['laps']) != P['venue']['laps']:
                tl = int(cl['laps']); il = P['venue']['laps']; lk = P['venue']['lap_km']; sec_ = hms(cl.get('time') or '')
                ok_i = bool(sec_ and lk and 30 <= il * lk / sec_ * 3600 <= 235); ok_t = bool(sec_ and lk and 30 <= tl * lk / sec_ * 3600 <= 235)
                if ok_t and not ok_i:
                    P['diff'].append('conflict: в карточке статьи года %d кругов (%s км), в итоговой таблице у победителя %d кругов; со временем победителя сходится таблица — в паспорт взято %d кругов' % (il, ('%g' % (P['venue']['dist_km'] or 0)).replace('.', ','), tl, tl))
                    P['venue']['laps_infobox'] = il; P['venue']['dist_km_infobox'] = P['venue']['dist_km']
                    P['venue']['laps'] = tl; P['venue']['dist_km'] = round(tl * lk, 3); P['venue']['dist_note'] = 'пересчёт: круги победителя по таблице × длина круга'
                else:
                    P['venue']['laps_table'] = tl
                    P['diff'].append('conflict: в карточке статьи года %d кругов, в итоговой таблице у победителя — %d' % (il, tl))
        if cl.get('starters'):
            put('result.starters', cl['starters'], s1); put('result.classified', cl['classified'], s1)
            P['result']['count_note'] = 'подсчёт строк итоговой таблицы статьи'
        if not P['venue']['lap_km']:
            m = re.search(r'(\d+) laps of (?:a|the) ([\d.]+)\s*km\s*(?:circuit|course)[^.]*?total (?:race )?distance of ([\d.,]+)\s*km', wk.plain(text[:5000]))
            if m:
                put('venue.laps', int(m.group(1)), s1); put('venue.lap_km', float(m.group(2)), s1); put('venue.dist_km', float(m.group(3).replace(',', '')), s1)
        # чемпионат из вступления
        lead = wk.plain(text[:6000])
        m = re.search(r'(European (?:Drivers[\'’]? )?Championship|World (?:Manufacturers[\'’]? )?Championship|World Championship)', lead)
        if m: P['rules']['_champ_hint'] = m.group(1)

    # --- строка статьи сезона
    cand = match.get(key) or []
    if man.get('season_pick') is not None and cand:
        cand = [cand[man['season_pick']]] if man['season_pick'] < len(cand) else []
    if len(cand) > 1:
        P['_season_candidates'] = ['%s | %s | %s' % (d.get('date'), d.get('name'), d.get('circuit')) for d in cand]
        cand = cand[:1] if man.get('season_first') else []
    if cand:
        d = cand[0]; s2 = S('en', '%d Grand Prix season' % year)
        wd = d.get('winning driver') or d.get('winning drivers') or ''
        if re.search(r'cancel|not held|postponed', wd, re.I) or re.search(r'cancel', d.get('winning constructor') or '', re.I):
            if not text:
                P['held'] = False; P['src']['held'] = s2
                P['diff'].append('в истории гонка в этом году не проводилась (в статье сезона: «%s»)' % wd)
        else:
            if not P['name']['orig']: put('name.orig', d.get('name'), s2)
            f, t2 = season_date(d.get('date'), year)
            if d.get('date') and re.search(r'[A-Za-z]\)?\s*/', d['date']): P['date']['note'] = 'в статье сезона две даты: ' + d['date']
            if f and not P['date']['from']: put('date.from', f, s2); put('date.to', t2, s2)
            elif f and P['date']['from'] and not (P['date']['from'] <= f <= P['date']['to'] or P['date']['from'] <= t2 <= P['date']['to']):
                P['date']['conflict'] = {'%s' % P['src'].get('date.from'): [P['date']['from'], P['date']['to']], s2: [f, t2]}
                P['diff'].append('conflict: дата в статье года %s, в статье сезона %s' % (P['date']['from'], f))
            if d.get('circuit'):
                if not P['venue']['name']: put('venue.name', d['circuit'].replace(',;', ',').replace(';', ','), s2)
            reg = d.get('race regulations')
            if reg and reg != '?': put('rules.formula', reg.replace(';', ','), s2)
            w = d.get('weather')
            if w and w != '?' and not P['weather']: put('weather', w.replace(';', ' '), s2)
            dist = d.get('race distance')
            if dist and dist != '?':
                P['venue']['dist_round'] = dist.replace(';', ' '); P['src']['venue.dist_round'] = s2
            tm = d.get("winner's time")
            if tm and tm != '?':
                if not P['result']['time']: put('result.time', tm, s2); P['result']['time_note'] = 'округлено в источнике'
            if wd and not P['result']['winner']: put('result.winner', wd.replace(';', ' /'), s2)
            elif wd and P['result']['winner']:
                a = fold(P['result']['winner']).split()[-1]
                import difflib as _dl
                if a not in fold(wd) and not any(_dl.SequenceMatcher(None, a, w_).ratio() >= 0.84 for w_ in re.split(r'[^a-z]+', fold(wd))): P['diff'].append('conflict: победитель в статье года «%s», в статье сезона «%s»' % (P['result']['winner'], wd))
            wc = d.get('winning constructor')
            if wc and (not P['result']['car'] or len(wc) > len(P['result']['car']) and fold(P['result']['car']).split()[0] in fold(wc)):
                put('result.car', wc.replace(';', ' '), s2)
            fl = d.get('fastest lap')
            if fl and fl not in ('?',) and not P['result']['fastest_lap'] and not re.search(r'not recorded', fl): put('result.fastest_lap', fl.replace(';', ' '), s2)
            pp = d.get('pole position')
            if pp and pp != '?' and not P['result']['pole']: put('result.pole', pp.replace(';', ' '), s2)
            if d.get('bold'): P['rules']['_bold_in_season'] = True
            P['_season_section'] = d.get('section')
            sec = d.get('section') or ''
            inch = bool(d.get('bold') or d.get('rd'))
            cancelled = lambda q: re.search(r'cancel', (q.get('winning driver') or q.get('winning drivers') or '') + (q.get('winning constructor') or ''), re.I)
            if re.search(r'European Championship', sec) and inch:
                n = len([q for q in ALLROWS.get(str(year), []) if q.get('section') == sec and (q.get('bold') or q.get('rd')) and not cancelled(q)])
                rd = d.get('rd')
                put('rules.championship', 'AIACR European Championship %d%s (%d rounds held)' % (year, (', round ' + rd) if rd and re.match(r'^[\dA-C]+$', rd) and year >= 1935 or rd in ('A', 'B', 'C', '1', '2', '3') and year < 1935 and rd else '', n), s2)
            elif re.search(r'European Championship', sec):
                P['rules']['championship_note'] = 'в таблице этапов чемпионата Европы %d года, но без номера этапа — в зачёт не входил' % year; P['src']['rules.championship_note'] = s2
            elif re.search(r'Manufacturers', sec) and inch:
                put('rules.championship', "World Manufacturers' Championship %d (AIACR)" % year, s2)
            if (re.search(r'Grande?s? .preuves?', sec) or re.search(r'European Championship|Manufacturers', sec)) and (inch or year >= 1946):
                P['rules']['status'] = 'Grande Épreuve'; P['src']['rules.status'] = s2
            if dist and dist != '?' and not re.search(r'winner', dist) and not (tm and re.search(r'hour', tm)) and not (reg and re.search(r'handicap', reg, re.I)) and not P['rules']['winner_by']:
                P['rules']['winner_by'] = 'time'; P['src']['rules.winner_by'] = s2; P['rules']['winner_by_note'] = 'гонка на заданную дистанцию (в таблице статьи сезона — дистанция, а не время)'
            if dist and re.search(r'winner', dist) and tm and re.search(r'hour', tm):
                put('rules.winner_by', 'distance', s2); P['schedule']['notes'] = 'гонка на время: %s; путь победителя — %s' % (tm, dist.replace(';', ' '))
                P['src']['schedule.notes'] = s2

    # --- немецкая статья года: блок «Renndaten» (старт, финиш, погода, круг, время, средняя скорость, лучший круг)
    dt = man.get('de_article') or DE_ART.get(key)
    dx = cached.raw('de', dt) if dt else ''
    if dx and P['held'] is not False:
        sd = S('de', dt)
        RD = {}
        for m in re.finditer(r'^\*\s*([^:\n]{3,40}):\s*(.+)$', dx, re.M):
            RD[m.group(1).strip()] = parse.clean(m.group(2))
        def dnum(v):
            m = re.search(r'\d+(?:[.,]\d+)?', (v or '').replace('.', '').replace(',', '.') if re.search(r'\d,\d', v or '') else (v or ''))
            return float(m.group(0)) if m else None
        def fill(path, val, note=None):
            if val in (None, ''): return
            cur = getp(P, path)
            if cur in (None, '') or (path == 'result.time' and P['result'].get('time_note')) or (path == 'result.fastest_lap' and isinstance(cur, str) and not re.search(r'\d', cur) and re.search(r'\d', str(val))):
                setp(P, path, val); P['src'][path] = sd
                if path == 'result.time': P['result'].pop('time_note', None)
            elif isinstance(cur, (int, float)) and isinstance(val, (int, float)) and abs(cur - val) > max(0.5, 0.01 * abs(cur)):
                P.setdefault('alt_de', {})[path] = val
        if RD.get('Gestartet') and dnum(RD['Gestartet']): fill('result.starters', int(dnum(RD['Gestartet'])))
        if RD.get('Gewertet') and dnum(RD['Gewertet']): fill('result.classified', int(dnum(RD['Gewertet'])))
        if RD.get('Gemeldet') and dnum(RD['Gemeldet']): P['result']['entries'] = int(dnum(RD['Gemeldet'])); P['src']['result.entries'] = sd
        w = RD.get('Wetter am Renntag')
        if w and not re.search(r'unbekannt', w): fill('weather', w)
        if RD.get('Streckenlänge'): fill('venue.lap_km', dnum(RD['Streckenlänge']))
        for kk in RD:
            if kk.startswith('Fahrzeit') and RD[kk]: fill('result.time', re.sub(r'\s*h$', '', RD[kk]).replace(',', '.'))
            if kk.startswith('Gesamtrunden') and dnum(RD[kk]): fill('venue.laps', int(dnum(RD[kk])))
            if kk.startswith('Gesamtdistanz') and dnum(RD[kk]): fill('venue.dist_km', dnum(RD[kk]))
        if RD.get('Siegerschnitt') and dnum(RD['Siegerschnitt']): fill('result.avg_kmh', dnum(RD['Siegerschnitt']))
        fl = RD.get('Schnellste Rennrunde')
        if fl and not re.search(r'unbekannt|keine', fl): fill('result.fastest_lap', fl)
        pp = RD.get('Pole Position')
        if pp and re.search(r'keine', pp): P['start']['pole_note'] = 'по статье de: поул-позиции не было'; P['src']['start.pole_note'] = sd
        elif pp and not re.search(r'unbekannt', pp): fill('result.pole', pp)
        if RD.get('Rennklassen') and not P['rules']['classes']: P['rules']['classes'] = 'классов: ' + RD['Rennklassen']; P['src']['rules.classes'] = sd
        if RD.get('Zuschauer') and not re.search(r'unbekannt', RD['Zuschauer']): P['schedule']['spectators'] = RD['Zuschauer']; P['src']['schedule.spectators'] = sd
        if RD.get('Rennserie'): P['rules']['series_de'] = RD['Rennserie']
        if getp(P, 'result.starters') and P['src'].get('result.starters') == sd: P['result'].pop('count_note', None)

    # --- французская статья года: карточка (круги, круг, дистанция, победитель, время, поул, лучший круг), число стартовавших и дата из текста
    ft = FR_ART.get(key) or FR_LINKS.get(key)
    fx = cached.raw('fr', ft) if ft else ''
    FB = {k.lower(): v for k, v in wk.infobox(fx).items()} if fx else {}
    if fx and FB.get('pilote vainqueur') and P['result']['winner']:
        import difflib as _d2
        fw = fold(parse.clean(re.sub(r'\{\{[^{}]*\}\}', '', FB['pilote vainqueur'])) or '')
        a_ = fold(P['result']['winner']).replace('"', '').split('/')[0].split()
        a_ = a_[-1] if a_ else ''
        if fw and a_ and a_ not in fw and not any(_d2.SequenceMatcher(None, a_, w_).ratio() >= 0.8 for w_ in re.split(r'[^a-z]+', fw)):
            P['diff'].append('conflict: победитель по статье fr «%s» — %s; по другим источникам — %s (данные статьи fr в паспорт не взяты)' % (ft, parse.clean(re.sub(r'\{\{[^{}]*\}\}', '', FB['pilote vainqueur'])), P['result']['winner']))
            fx = ''
    if fx and P['held'] is not False:
        sf = S('fr', ft)
        def fclean(v):
            if not v: return None
            v = re.sub(r'\{\{\s*heure\s*\|([^{}]*)\}\}', lambda m: ':'.join(x.strip() or '0' for x in m.group(1).split('|')[:3]).replace('0:', '', 1) if m.group(1).split('|')[0].strip() == '' else ':'.join(x.strip() for x in m.group(1).split('|')[:3]) + (('.' + m.group(1).split('|')[3].strip()) if len(m.group(1).split('|')) > 3 and m.group(1).split('|')[3].strip() not in ('', '0') else ''), v)
            v = re.sub(r'\{\{\s*formatnum\s*:\s*([^{}]*)\}\}', r'\1', v)
            v = re.sub(r'\{\{\s*unité\s*\|([^|{}]*)\|?([^|{}]*)[^{}]*\}\}', r'\1 \2', v)
            v = re.sub(r'\{\{\s*[A-Z]{3}(-d)?\s*\}\}', '', v)
            return parse.clean(v)
        def fnum(v):
            v = fclean(v)
            m = re.search(r'\d+(?:[.,]\d+)?', (v or '').replace('\u00a0', '').replace(' ', ''))
            return float(m.group(0).replace(',', '.')) if m else None
        def ffill(path, val):
            if val in (None, ''): return
            cur = getp(P, path)
            if cur in (None, '') or (path == 'result.time' and P['result'].get('time_note')) or (path == 'result.fastest_lap' and isinstance(cur, str) and not re.search(r'\d', cur) and re.search(r'\d', str(val))):
                setp(P, path, val); P['src'][path] = sf
                if path == 'result.time': P['result'].pop('time_note', None)
            elif isinstance(cur, (int, float)) and isinstance(val, (int, float)) and abs(cur - val) > max(0.5, 0.01 * abs(cur)):
                P.setdefault('alt_fr', {})[path] = val
        def fk(*names):
            for n in names:
                if FB.get(n): return FB[n]
            return None
        ffill('venue.laps', int(fnum(fk('nombre de tours'))) if fnum(fk('nombre de tours')) else None)
        ffill('venue.lap_km', fnum(fk('longueur du circuit km', 'longueur km')))
        ffill('venue.dist_km', fnum(fk('distance de course km', 'distance km')))
        ffill('result.winner', fclean(fk('pilote vainqueur')))
        ffill('result.car', fclean(fk('écurie vainqueur', 'voiture vainqueur')))
        tv = fclean(fk('temps total vainqueur', 'temps vainqueur')) or ''
        mv = re.search(r'vitesse moyenne\s*:?\s*([\d.,]+)\s*km/h', tv)
        tv0 = re.split(r'[;(]', tv)[0].strip()
        if tv0 and re.search(r'\d', tv0): ffill('result.time', tv0)
        if mv: ffill('result.avg_kmh', float(mv.group(1).replace(',', '.')))
        if fnum(fk('vitesse moyenne vainqueur', 'moyenne vainqueur')): ffill('result.avg_kmh', fnum(fk('vitesse moyenne vainqueur', 'moyenne vainqueur')))
        pp = fclean(fk('pilote en pole', 'pilote pole'))
        if pp and not pp.startswith('?'):
            tp = fclean(fk('temps pole')) or ''
            ffill('result.pole', pp + ((' (' + fclean(fk('écurie pole')) + ')') if fk('écurie pole') and fclean(fk('écurie pole')) else '') + ((', ' + tp) if tp and not re.search(r'tirage|ballot|attribu', tp) else ''))
            if re.search(r'tirage au sort|ballot', tp) and not P['start']['type'] and year >= 1922:
                P['start']['type'] = 'grid'; P['start']['grid_by'] = 'ballot'; P['src']['start.type'] = sf
            elif re.search(r'tirage au sort|ballot', tp):
                P['start']['order_by'] = 'ballot (порядок старта — по жребию)'; P['src']['start.order_by'] = sf
        fl = fclean(fk('pilote record tour', 'pilote meilleur tour'))
        if fl and not fl.startswith('?'): ffill('result.fastest_lap', fl + ((' (' + fclean(fk('écurie record tour')) + ')') if fk('écurie record tour') and fclean(fk('écurie record tour')) else '') + ((', ' + re.sub(r';\s*\(vitesse moyenne\s*:?\s*', ' (', fclean(fk('temps record tour')))) if fk('temps record tour') and fclean(fk('temps record tour')) else ''))
        if fk('météo', 'meteo') and fclean(fk('météo', 'meteo')): ffill('weather', fclean(fk('météo', 'meteo')))
        ftxt = wk.plain(fx[:8000])
        m = re.search(r'(\d+)\s+partants', ftxt)
        if m: ffill('result.starters', int(m.group(1)))
        if not P['date']['from']:
            m = re.search(r'\{\{\s*date-?\s*\|\s*(\d{1,2})(?:er)?\s+([a-zéû]+)\s+(\d{4})', fx[:6000])
            FRM = {'janvier': 1, 'février': 2, 'mars': 3, 'avril': 4, 'mai': 5, 'juin': 6, 'juillet': 7, 'août': 8, 'septembre': 9, 'octobre': 10, 'novembre': 11, 'décembre': 12}
            if m and m.group(2) in FRM and int(m.group(3)) == year:
                dd = '%d-%02d-%02d' % (year, FRM[m.group(2)], int(m.group(1))); ffill('date.from', dd); ffill('date.to', dd)

    # --- правила года (из раздела Regulations статьи сезона; записаны в manual.YEAR_RULES своими словами)
    yr = YEAR_RULES.get(year)
    if yr and P['held'] is not False and rid not in ('tt', 'eifel', 'x59677', 'x22765', 'ardennes', 'x24910', 'x69903', 'x44688', 'x95919', 'x13597', 'x2844'):
        s2 = S('en', '%d Grand Prix season' % year)
        P['rules']['year_formula'] = yr; P['src']['rules.year_formula'] = s2

    # --- формула этапа чемпионата Европы, если в таблице сезона её нет: международная формула года
    if not P['rules']['formula'] and P['rules']['championship'] and 'European Championship' in P['rules']['championship'] and yr:
        s2 = S('en', '%d Grand Prix season' % year)
        P['rules']['formula'] = 'AIACR (этап чемпионата Европы: международная формула года, см. rules.year_formula)'; P['src']['rules.formula'] = s2
    # --- очки чемпионата Европы (статья о чемпионате)
    if P['rules']['championship'] and 'European Championship' in P['rules']['championship'] and cached.raw('en', 'European Championship (auto racing)'):
        s3 = S('en', 'European Championship (auto racing)')
        P['rules']['points'] = 'очки «на минимум»: 1-2-3 за первые три места; 4 — пройдено больше 75 % дистанции, 5 — 50–75 %, 6 — 25–50 %, 7 — меньше 25 %; 8 — неявка, нестарт или дисквалификация. Чемпион — у кого меньше очков'
        if year == 1931: P['rules']['points'] += '. В 1931 году очки получал и второй гонщик экипажа (если ехал свою смену на заявленной машине)'
        elif year >= 1932: P['rules']['points'] += '. С 1932 года при передаче машины очки получает только заявленный гонщик'
        if year == 1932: P['rules']['points'] += '. conflict: статья сезона 1932 года (по журналам того времени) даёт 7 очков за неявку и 6 — всем сошедшим'
        P['src']['rules.points'] = s3
    if P['rules']['championship'] and re.search(r'Manufacturers', P['rules']['championship']) and cached.raw('en', "World Manufacturers' Championship"):
        s3 = S('en', "World Manufacturers' Championship")
        P['rules']['points'] = 'зачёт марок, очки «на минимум»: 1-2-3 за первые три места, 4 — остальным финишировавшим, 5 — сошедшим, 6 — за нестарт; марке идёт результат её лучшей машины; чемпион — у кого меньше очков'
        P['rules']['points'] += ('. 1925: обязательны Гран-при Италии и Гран-при своей страны, один результат отбрасывается' if year == 1925 else '. 1926–1927: обязателен Гран-при Италии и ещё не меньше двух Гран-при, результаты не отбрасываются')
        P['rules']['team_scoring'] = 'зачёт марок (World Manufacturers\' Championship)'
        P['src']['rules.points'] = s3; P['src']['rules.team_scoring'] = s3
    # --- ручные правки
    for path, v in (man.get('set') or {}).items():
        val, (lang, t) = v
        s = S(lang, t); setp(P, path, val); P['src'][path] = s
    for x in man.get('diff') or []: P['diff'].append(x)
    if man.get('prize_main') and P['held'] is not False:
        nm, (lang, t) = man['prize_main']; s = S(lang, t)
        P['prizes'].append({'name': nm, 'to': P['result']['winner'], 'car': P['result']['car'], 'by': None, 'main': True, 'src': s})
    for pz in man.get('prizes') or []:
        d = dict(pz); lang, t = d.pop('source'); d['src'] = S(lang, t); P['prizes'].append(d)
    if man.get('held') is not None:
        P['held'] = man['held']
    if (man.get('set') or {}).get('result.time') and 'result.time_note' not in (man.get('set') or {}) and P['src'].get('result.time') != P['src'].get('result.time_note_src'):
        pass

    # --- трасса и вариант схемы года: tools/venues.py + circuits.jsonl
    if P['held'] is not False:
        cname = None
        for rx_id, y0, y1, cn in VENUES:
            if re.fullmatch(rx_id, rid) and y0 <= year <= y1: cname = cn; break
        if cname:
            V = P['venue']
            if V['name'] and fold(V['name']) != fold(cname): V['name_in_source'] = V['name']
            V['circuit'] = cname
            if not V['name']: V['name'] = cname; P['src']['venue.name'] = 'tools/venues.py (трасса по статьям сезона и года)'
            cands = [c for c in CIRCUITS if c['circuit'] == cname and c.get('years') and c['years'][0] <= year <= c['years'][1]]
            if man.get('variant_rx'): cands = [c for c in cands if re.search(man['variant_rx'], c['variant'])]
            pick = None
            if cands and V['lap_km']:
                withlen = [c for c in cands if c.get('lap_km')]
                if withlen:
                    best = min(withlen, key=lambda c: abs(c['lap_km'] - V['lap_km']))
                    if abs(best['lap_km'] - V['lap_km']) / V['lap_km'] <= 0.03: pick = best
                    else:
                        P['diff'].append('conflict: длина круга в статье о гонке %s км, в статье о трассе для варианта «%s» — %s км' % (('%g' % V['lap_km']).replace('.', ','), best['variant'], ('%g' % best['lap_km']).replace('.', ',')))
                        if len(cands) == 1 and abs(best['lap_km'] - V['lap_km']) / V['lap_km'] <= 0.10: pick = best
                        else: V['variant_note'] = 'вариант схемы не определён: длина круга гонки не совпадает ни с одним вариантом из статьи о трассе'
                elif len(cands) == 1: pick = cands[0]
            elif len(cands) == 1: pick = cands[0]
            if pick:
                cs = pick['sources'][0]; s = S(cs['lang'], cs['title'])
                V['variant'] = pick['variant']; P['src']['venue.variant'] = s
                if pick.get('country'): V['country'] = pick['country']
                if pick.get('direction') and not V.get('direction'):
                    ds = pick['sources'][-1] if len(pick['sources']) > 1 else cs
                    V['direction'] = pick['direction']; P['src']['venue.direction'] = S(ds['lang'], ds['title'])
                if pick.get('direction_note') and not V.get('direction_note'): V['direction_note'] = pick['direction_note']
                if not V['lap_km'] and pick.get('lap_km'):
                    V['lap_km'] = pick['lap_km']; P['src']['venue.lap_km'] = s; V['lap_note'] = 'длина круга — из статьи о трассе (вариант года), не из отчёта о гонке'
                if not V['place'] and pick.get('place'): V['place'] = pick['place']
            elif len(cands) > 1:
                V['variant_candidates'] = [c['variant'] for c in cands]
            if not V['country']:
                cc = [c for c in CIRCUITS if c['circuit'] == cname]
                if cc: V['country'] = cc[0]['country']
            if not V['country']:
                from circ_manual import COUNTRY
                if COUNTRY.get(cname): V['country'] = COUNTRY[cname]

    if P['held'] is None:
        P['held'] = True if (P['result']['winner'] or P['date']['from']) else None

    # --- вычисляемое
    if P['held']:
        if P['date']['from'] and P['date']['to']:
            a, b = P['date']['from'], P['date']['to']
            try:
                days = (time.mktime(time.strptime(b, '%Y-%m-%d')) - time.mktime(time.strptime(a, '%Y-%m-%d'))) / 86400
                if P['schedule']['days'] is None: P['schedule']['days'] = int(round(days)) + 1
            except Exception: pass
        V = P['venue']
        if V['lap_km'] and V['laps'] and not V['dist_km'] and not V.get('laps_note'):
            V['dist_km_calc'] = round(V['lap_km'] * V['laps'], 2)
        sec = hms(P['result']['time']) if not P['result'].get('time_note') else None
        dk = V['dist_km'] or V.get('dist_km_calc')
        if sec and dk:
            a = round(dk / sec * 3600, 2)
            if 30 <= a <= 235:
                P['result']['avg_kmh_calc'] = a
                b_ = P['result'].get('avg_kmh')
                if b_ and abs(a - b_) / b_ > 0.03:
                    P['diff'].append('conflict: средняя скорость в источнике %s км/ч, а пересчёт «дистанция / время» даёт %s км/ч — числа источников не сходятся%s' % (('%g' % b_).replace('.', ','), ('%g' % a).replace('.', ','), ' (гонка с гандикапом: дистанция победителя могла быть иной)' if P['rules'].get('winner_by') == 'handicap' or rid == 'tt' else ''))
            else:
                P['diff'].append('conflict: дистанция (%s км) и время победителя (%s) в источнике не сходятся — выходит %s км/ч; одно из чисел в статье ошибочно' % (('%g' % dk).replace('.', ','), P['result']['time'], ('%g' % a).replace('.', ',')))
                P['result']['avg_note'] = 'пересчёт не записан: числа источника не сходятся'
        if P['format'] is None:
            if V['lap_km']:
                P['format'] = 'road' if V['lap_km'] >= 30 else 'circuit'; P['src']['format'] = 'derived: venue.lap_km (см. notes.md)'
        if P['rules']['winner_by'] is None and P['rules']['formula'] and re.search(r'handicap', P['rules']['formula'], re.I):
            P['rules']['winner_by'] = 'handicap'; P['src']['rules.winner_by'] = P['src'].get('rules.formula')
        if P['rules']['winner_by'] is None and V['laps'] and (V['dist_km'] or V['lap_km']) and P['result']['time']:
            P['rules']['winner_by'] = 'time'; P['src']['rules.winner_by'] = P['src'].get('venue.laps')

    # --- расхождения с французской/немецкой статьёй года
    for lg, ak in (('fr', 'alt_fr'), ('de', 'alt_de')):
        for path, val in (P.get(ak) or {}).items():
            cur = getp(P, path)
            if isinstance(cur, (int, float)) and abs(cur - val) <= max(1.5, 0.004 * abs(cur)): continue
            P['diff'].append('conflict: %s — %s (основной источник) или %s (статья года %s)' % (path, ('%g' % cur).replace('.', ',') if isinstance(cur, (int, float)) else cur, ('%g' % val).replace('.', ','), lg))
    # --- сверка с игрой
    G = P['game']
    if P['held']:
        if P['date']['from']:
            m1 = int(P['date']['from'][5:7]); d1 = int(P['date']['from'][8:10]); m2 = int(P['date']['to'][5:7]); d2 = int(P['date']['to'][8:10])
            alt = set()
            for v in (P['date'].get('conflict') or {}).values():
                for dd in (v if isinstance(v, list) else [v]):
                    if isinstance(dd, str) and len(dd) >= 7: alt.add(int(dd[5:7]))
            if G['month'] not in (m1, m2) and G['month'] in alt:
                P['diff'].append('месяц игры (%s) совпадает с одной из двух дат источников — см. conflict' % RU_MON[G['month']])
            elif G['month'] not in (m1, m2):
                ds = ('%d %s' % (d1, RU_MON_G[m1])) if P['date']['from'] == P['date']['to'] else ('%d %s — %d %s' % (d1, RU_MON_G[m1], d2, RU_MON_G[m2])) if m1 != m2 else ('%d–%d %s' % (d1, d2, RU_MON_G[m1]))
                P['diff'].append('в игре месяц %s, в истории — %s %d года' % (RU_MON[G['month']], ds, year))
        dk = P['venue']['dist_km'] or P['venue'].get('dist_km_calc')
        if dk and G['km'] and abs(dk - G['km']) >= 1:
            P['diff'].append('в игре %s км, в истории %s км' % (('%g' % G['km']), ('%g' % round(dk, 1)).replace('.', ',')))
        elif not dk and P['venue'].get('dist_round') and G['km']:
            m = re.match(r'([\d.]+)\s*km', P['venue']['dist_round'])
            if m and abs(float(m.group(1)) - G['km']) >= 15:
                P['diff'].append('в игре %g км, в истории около %s км (округлено в статье сезона)' % (G['km'], m.group(1)))
        if key in WIN and P['result']['winner']:
            drv, make = WIN[key]; hw = fold(P['result']['winner']); hc = fold(P['result']['car'] or '')
            import difflib
            def near(x, hay):
                x = fold(x)
                return x in hay or any(difflib.SequenceMatcher(None, x, w).ratio() >= 0.84 for w in re.split(r'[^a-z]+', hay))
            if not all(near(x, hw) for x in drv):
                P['diff'].append('в игре победитель «%s», в истории — %s (%s)' % (G['winner'], P['result']['winner'], P['result']['car']))
            elif hc and fold(make) not in hc:
                P['diff'].append('в игре машина победителя «%s», в истории — %s' % (G['winner'], P['result']['car']))
        if rid == 'tt' or (P['venue']['lap_km'] and P['format'] == 'road' and r['type'] == 'circuit'):
            pass
    # --- чего нет
    if P['held']:
        need = ['name.orig', 'date.from', 'venue.name', 'venue.variant', 'venue.lap_km', 'venue.direction', 'venue.laps', 'venue.dist_km', 'format', 'start.type',
                'rules.winner_by', 'rules.formula', 'result.winner', 'result.car', 'result.time', 'result.avg_kmh', 'result.starters', 'result.classified', 'result.pole', 'result.fastest_lap', 'weather']
        P['missing'] = [p for p in need if getp(P, p) in (None, '')]
        if not P['prizes']: P['missing'].append('prizes')
        if not P['name']['ru']:
            if not text: P['name']['ru_note'] = 'статьи года в английской Википедии нет — русскую статью по межъязыковой ссылке искать негде'
            if not P['name'].get('ru_note'): P['missing'].append('name.ru')
    elif P['held'] is None:
        P['missing'] = ['all']
    for k in ('_champ_hint', '_bold_in_season'):
        P['rules'].pop(k, None) if not os.environ.get('DBG') else None
    if not os.environ.get('DBG'):
        P.pop('_season_section', None)
    return P

def main():
    global ALLROWS
    ALLROWS = json.load(open(BASE + '/tools/_season_rows.json')) if os.path.exists(BASE + '/tools/_season_rows.json') else {}
    match = json.load(open(BASE + '/tools/_season_match.json')) if os.path.exists(BASE + '/tools/_season_match.json') else {}
    R = rows(); out = []; nf = []
    for r in R:
        P = build_one(r, match); out.append(P)
        for f in P['missing']:
            nf.append((P['key'], f, ', '.join(s['title'] + ' (' + s['lang'] + ')' for s in P['sources'].values()) or 'статья года и статья сезона en — не загружены/не найдены'))
    with open(BASE + '/passports.jsonl', 'w', encoding='utf-8') as f:
        for P in out: f.write(json.dumps(P, ensure_ascii=False) + '\n')
    with open(BASE + '/not-found.tsv', 'w', encoding='utf-8') as f:
        f.write('key\tfield\tsearched\n')
        for x in nf: f.write('\t'.join(x) + '\n')
    core = ['date.from', 'venue.lap_km', 'venue.laps', 'venue.dist_km', 'result.winner', 'result.car', 'result.time', 'start.type', 'rules.formula', 'venue.direction']
    st = {'updated': time.strftime('%Y-%m-%d %H:%M:%S'), 'total': len(out),
          'with_data': sum(1 for P in out if P['held'] is not None),
          'held_false': [P['key'] for P in out if P['held'] is False],
          'no_data_yet': [P['key'] for P in out if P['held'] is None],
          'core_complete': sum(1 for P in out if P['held'] and not [c for c in core if c in P['missing']]),
          'missing_by_field': {}}
    for P in out:
        for f in P['missing']: st['missing_by_field'][f] = st['missing_by_field'].get(f, 0) + 1
    st['missing_by_field'] = dict(sorted(st['missing_by_field'].items(), key=lambda x: -x[1]))
    st['with_year_article'] = sum(1 for P in out if any(not s['title'].endswith('Grand Prix season') for s in P['sources'].values()))
    st['diff_count'] = sum(1 for P in out if P['diff'])
    prev = {}
    if os.path.exists(BASE + '/state.json'):
        try: prev = json.load(open(BASE + '/state.json'))
        except Exception: prev = {}
    st['log'] = prev.get('log', []); st['next'] = prev.get('next', '')
    json.dump(st, open(BASE + '/state.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print({k: v for k, v in st.items() if k not in ('log', 'no_data_yet')}); print('no data:', len(st['no_data_yet']))

if __name__ == '__main__':
    main()
