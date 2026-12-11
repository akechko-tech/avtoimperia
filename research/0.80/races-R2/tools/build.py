#!/usr/bin/env python3
"""Сборка passports.jsonl, not-found.tsv, state.json из общего кэша wk (сеть не трогает).
Источники: статья года (en), строка таблицы статьи сезона (en), ручные правки из manual.py (прочитано в статьях, источник указан)."""
import re, json, sys, os, time, unicodedata, urllib.parse
from common import *
import cached, parse, seasons
from gamewin import WIN
from manual import MAN, YEAR_RULES
from venues import VENUES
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
    return None

def season_date(s, year):
    if not s: return (None, None)
    s = re.sub(r'\s*/.*', '', s)  # «21 Sep / 28 Sep» — берём первую, вторую покажем как расхождение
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
    cl = parse.classification(text) if text else {}
    if text:
        s1 = S(man['article'][0] if man.get('article') else 'en', title)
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
        c = g('course')
        if c and not re.search(r'^(road|street|permanent|temporary|converted|public|closed)', c, re.I): put('venue.name', c, s1)
        elif c: P['venue']['kind_in_source'] = c
        put('venue.lap_km', parse.num(B.get('course_km')) if not re.search(r'&', B.get('course_km') or '') else None, s1)
        if not P['venue']['lap_km'] and B.get('course_length') and re.search(r'mi', B['course_length']) and parse.num(B['course_length']):
            put('venue.lap_km', round(parse.num(B['course_length']) * 1.609344, 3), s1); P['venue']['lap_note'] = 'пересчёт из миль: ' + parse.clean(B['course_length'])
        if B.get('distance_length') and re.search(r'mi', B['distance_length']) and parse.num(B['distance_length']) and not B.get('distance_km'):
            put('venue.dist_km', round(parse.num(B['distance_length']) * 1.609344, 2), s1); P['venue']['dist_note'] = 'пересчёт из миль: ' + parse.clean(B['distance_length'])
        v = parse.num(B.get('distance_laps')) if not re.search(r'&', B.get('distance_laps') or '') else None; put('venue.laps', int(v) if v else None, s1)
        put('venue.dist_km', parse.num(B.get('distance_km')), s1)
        put('weather', g('weather'), s1)
        if g('pole_driver'):
            put('result.pole', g('pole_driver') + ((' (' + g('pole_team') + ')') if g('pole_team') else '') + ((', ' + g('pole_time')) if g('pole_time') else ''), s1)
        if g('fast_driver'):
            put('result.fastest_lap', g('fast_driver') + ((' (' + g('fast_team') + ')') if g('fast_team') else '') + ((', ' + g('fast_time')) if g('fast_time') else ''), s1)
        w = g('first_driver')
        if w: put('result.winner', w, s1)
        if g('first_team'): put('result.car', g('first_team'), s1)
        if (g('grid_from_ballot') or '').lower() == 'true':
            put('start.type', 'grid', s1); P['start']['grid_by'] = 'ballot'
        elif (g('grid_from_number') or '').lower() == 'true':
            put('start.type', 'grid', s1); P['start']['grid_by'] = 'car numbers'
        elif g('pole_time'):
            put('start.type', 'grid', s1); P['start']['grid_by'] = 'practice times'
        if not P['start']['type'] and (re.search(r'^==+\s*(Starting grid|Grid|Starting positions)[^=\n]*==+', text, re.M | re.I) or cl.get('grid')):
            put('start.type', 'grid', s1)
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
            if d.get('date') and '/' in d['date']: P['date']['note'] = 'в статье сезона две даты: ' + d['date']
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
                if a not in fold(wd): P['diff'].append('conflict: победитель в статье года «%s», в статье сезона «%s»' % (P['result']['winner'], wd))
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
            if dist and re.search(r'winner', dist) and tm and re.search(r'hour', tm):
                put('rules.winner_by', 'distance', s2); P['schedule']['notes'] = 'гонка на время: %s; путь победителя — %s' % (tm, dist.replace(';', ' '))
                P['src']['schedule.notes'] = s2

    # --- правила года (из раздела Regulations статьи сезона; записаны в manual.YEAR_RULES своими словами)
    yr = YEAR_RULES.get(year)
    if yr and P['held'] is not False and rid not in ('tt', 'eifel', 'x59677', 'x22765', 'ardennes', 'x24910', 'x69903', 'x44688', 'x95919', 'x13597', 'x2844'):
        s2 = S('en', '%d Grand Prix season' % year)
        P['rules']['year_formula'] = yr; P['src']['rules.year_formula'] = s2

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
            cands = [c for c in CIRCUITS if c['circuit'] == cname and c.get('years') and c['years'][0] <= year <= c['years'][1]]
            pick = None
            if cands and V['lap_km']:
                withlen = [c for c in cands if c.get('lap_km')]
                if withlen:
                    best = min(withlen, key=lambda c: abs(c['lap_km'] - V['lap_km']))
                    if abs(best['lap_km'] - V['lap_km']) / V['lap_km'] <= 0.03: pick = best
                    else:
                        P['diff'].append('conflict: длина круга в статье о гонке %s км, в статье о трассе для варианта «%s» — %s км' % (('%g' % V['lap_km']).replace('.', ','), best['variant'], ('%g' % best['lap_km']).replace('.', ',')))
                        if len(cands) == 1: pick = best
                elif len(cands) == 1: pick = cands[0]
            elif len(cands) == 1: pick = cands[0]
            if pick:
                cs = pick['sources'][0]; s = S(cs['lang'], cs['title'])
                V['variant'] = pick['variant']; P['src']['venue.variant'] = s
                if pick.get('country'): V['country'] = pick['country']
                if pick.get('direction'): V['direction'] = pick['direction']; P['src']['venue.direction'] = s
                if pick.get('direction_note'): V['direction_note'] = pick['direction_note']
                if not V['lap_km'] and pick.get('lap_km'):
                    V['lap_km'] = pick['lap_km']; P['src']['venue.lap_km'] = s; V['lap_note'] = 'длина круга — из статьи о трассе (вариант года), не из отчёта о гонке'
                if not V['place'] and pick.get('place'): V['place'] = pick['place']
            elif len(cands) > 1:
                V['variant_candidates'] = [c['variant'] for c in cands]
            if not V['country']:
                cc = [c for c in CIRCUITS if c['circuit'] == cname]
                if cc: V['country'] = cc[0]['country']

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
        if sec and dk: P['result']['avg_kmh_calc'] = round(dk / sec * 3600, 2)
        if P['format'] is None:
            if V['lap_km']:
                P['format'] = 'road' if V['lap_km'] >= 30 else 'circuit'; P['src']['format'] = 'derived: venue.lap_km (см. notes.md)'
        if P['rules']['winner_by'] is None and P['rules']['formula'] and re.search(r'handicap', P['rules']['formula'], re.I):
            P['rules']['winner_by'] = 'handicap'; P['src']['rules.winner_by'] = P['src'].get('rules.formula')
        if P['rules']['winner_by'] is None and V['laps'] and (V['dist_km'] or V['lap_km']) and P['result']['time']:
            P['rules']['winner_by'] = 'time'; P['src']['rules.winner_by'] = P['src'].get('venue.laps')

    # --- сверка с игрой
    G = P['game']
    if P['held']:
        if P['date']['from']:
            m1 = int(P['date']['from'][5:7]); d1 = int(P['date']['from'][8:10]); m2 = int(P['date']['to'][5:7]); d2 = int(P['date']['to'][8:10])
            if G['month'] not in (m1, m2):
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
        if not P['name']['ru']: P['missing'].append('name.ru')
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
