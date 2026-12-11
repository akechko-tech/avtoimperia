#!/usr/bin/env python3
"""Сборка passports.jsonl, not-found.tsv и state.json для R1 из того, что уже лежит в кэше (сети не касается).
Запуск: python3 build.py. Пересобирает файлы целиком — данные берутся из кэша, поэтому перезапуск безопасен."""
import collections, csv, json, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pages, parse, season, titles, frparse, tables_hand as H

ROOT = pages.ROOT
MON = ['', 'январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
MON_GEN = ['', 'января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']


def secs(t):
    """'2:58:09.8' / '1:34:20.6' / '2h 13m 23.6s' → секунды."""
    if not t:
        return None
    t = t.strip().replace("'", ':').replace('"', '')
    m = re.match(r'^(\d+):(\d{1,2}):(\d{1,2}(?:[.,]\d+)?)$', t)
    if m:
        return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3).replace(',', '.'))
    m = re.match(r'^(\d+):(\d{1,2})[:.](\d{1,2})\.(\d+)$', t)
    if m:
        return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3) + '.' + m.group(4))
    return None


def fmt_date(d):
    y, m, dd = d.split('-')
    return '%d %s %s года' % (int(dd), MON_GEN[int(m)], y)


SEASON_CACHE = {}
RU_CACHE = {}


def _ru_links(x, t, d):
    pat = re.escape(t).replace('\\ ', r'[\s_]+') + r'[\s_]+(\d{4})[\s_]+года'
    for m in re.finditer(r'\[\[(' + pat + r')\s*[|\]]', x):
        d.setdefault(int(m.group(2)), re.sub(r'[\s_]+', ' ', m.group(1)))


def _ru_tpl(x, t, d):
    # {{отчет о ГП|1950|Швейцарии}} — шаблон статьи сезона, который даёт ссылку на «Гран-при Швейцарии 1950 года»
    gen = t.split(' ', 1)[1]
    for m in re.finditer(r'\{\{отч[её]т о ГП\|\s*(\d{4})\s*\|\s*' + re.escape(gen) + r'\s*\}\}', x, re.I):
        d.setdefault(int(m.group(1)), '%s %s года' % (t, m.group(1)))


def ru_name(r):
    """Русское название статьи о заезде — ссылка вида «Гран-при Монако 1955 года» в русском разделе:
    в обзорной статье о Гран-при («Гран-при Монако») или в статье сезона («Формула-1 в сезоне 1955»)."""
    t = titles.GP_RU[r['id']]
    y = int(r['year'])
    if t not in RU_CACHE:
        RU_CACHE[t] = ({}, None)
        if pages.cached('ru', t):
            x, s = pages.get('ru', t)
            if x:
                d = {}
                _ru_links(x, t, d)
                RU_CACHE[t] = (d, s)
    d, s = RU_CACHE[t]
    if y in d:
        return d[y], s
    ts = 'Формула-1 в сезоне %d' % y
    if ('S', ts) not in RU_CACHE:
        RU_CACHE[('S', ts)] = ('', None)
        if pages.cached('ru', ts):
            RU_CACHE[('S', ts)] = pages.get('ru', ts)
    x, s = RU_CACHE[('S', ts)]
    if x:
        d2 = {}
        _ru_links(x, t, d2)
        _ru_tpl(x, t, d2)
        if y in d2:
            return d2[y], s
    return None, None


def season_data(year):
    if year not in SEASON_CACHE:
        t = titles.season_title(year)
        if pages.cached('en', t):
            x, s = pages.get('en', t)
            SEASON_CACHE[year] = {'text': x, 'src': s, 'cal': season.calendar(x, year), 'res': season.results(x)} if x else None
        else:
            SEASON_CACHE[year] = None
    return SEASON_CACHE[year]


def build(r, circ):
    year = int(r['year'])
    key = r['key']
    gp = titles.GP[r['id']]
    t = titles.title(r)
    P = {'key': key, 'id': r['id'], 'year': year, 'held': None, 'name': {'orig': None, 'en': None, 'ru': None}, 'date': None,
         'venue': None, 'route': None, 'format': 'circuit', 'start': None, 'schedule': None, 'rules': None, 'prizes': [], 'result': None, 'weather': None,
         'game': {'month': int(r['game_month']) if r['game_month'] else None, 'km': float(r['km']) if r['km'] else None, 'track': r['track'] or None,
                  'winner': r['winner_in_game'] or None},
         'diff': [], 'notes': [], 'missing': [], 'src': {}, 'sources': {}}
    S = P['sources']

    def addsrc(code, s):
        if s and code not in S:
            S[code] = {k: s[k] for k in ('url', 'lang', 'revid', 'fetched') if k in s}
        return code

    art = None
    if pages.cached('en', t):
        x, s = pages.get('en', t)
        if x:
            art = parse.parse_article(x, year)
            addsrc('S1', s)
            P['name']['en'] = s['title']
    sd = season_data(year)
    cal = (sd or {}).get('cal', {}).get(gp) if sd else None
    sres = (sd or {}).get('res', {}).get(gp) if sd else None
    if sd and (cal or sres):
        addsrc('S2', sd['src'])
    if not art and not cal and not sres:
        P['missing'] = ['all']
        P['notes'].append('статья о заезде и статья сезона ещё не загружены (очередь сети)')
        return P

    P['held'] = True
    # --- дата
    if art and art.get('date') and art['date'][0]:
        P['date'] = {'from': art['date'][0], 'to': art['date'][1]}
        P['src']['date'] = 'S1'
        if cal and cal.get('date') and cal['date'] != art['date'][0]:
            P['notes'].append('conflict: дата в статье сезона — %s, в статье гонки — %s' % (cal['date'], art['date'][0]))
            P['date']['conflict'] = cal['date']
    elif cal and cal.get('date'):
        P['date'] = {'from': cal['date'], 'to': cal['date_to']}
        P['src']['date'] = 'S2'
    # --- название
    if art:
        P['name']['orig'] = art.get('official')
        P['src']['name'] = 'S1'
    # --- трасса
    v = {'name': None, 'place': None, 'country': None, 'variant': None, 'lap_km': None, 'direction': None, 'laps': None, 'dist_km': None, 'type': None, 'map': None}
    link = None
    if art:
        loc = art.get('location') or []
        link = (art.get('location_links') or [None])[0]
        v['name'] = loc[0] if loc else None
        v['place'] = loc[1] if len(loc) > 1 else None
        v['lap_km'], v['laps'], v['dist_km'] = art.get('lap_km'), art.get('laps'), art.get('dist_km')
        v['type'] = art.get('course')
        if art.get('image'):
            v['map'] = 'File:' + re.sub(r'^(?:File:|Image:)', '', art['image']).replace('_', ' ').replace('%C3%BC', 'ü')
            if pages.cached('commons', v['map']):
                v['map_on_commons'] = bool(pages.get('commons', v['map'])[0])
        P['src']['venue'] = 'S1'
    if cal and not v['name']:
        v['name'] = cal['circuit'].split(',')[0].strip()
        v['place'] = ', '.join(x.strip() for x in cal['circuit'].split(',')[1:]) or None
        link = cal.get('circuit_link')
        P['src']['venue'] = 'S2'
    elif cal and cal.get('circuit_link'):
        link = link if H.CIRCUIT_KEY.get(link) else cal['circuit_link']
    ck = H.CIRCUIT_KEY.get(link) or H.CIRCUIT_KEY.get(v['name'])
    if ck and v['name'] in ('Monte Carlo', 'Monaco', 'São Paulo', 'Buenos Aires', 'Reims', 'Rouen', 'Zandvoort', 'Bremgarten', 'Clermont-Ferrand'):
        # в карточке вместо трассы назван город — имя трассы берём по ссылке, город оставляем местом
        if not v['place'] or v['place'] == v['name']:
            v['place'] = v['name'] if not v['place'] else v['place']
        elif v['name'] not in v['place']:
            v['place'] = v['name'] + ', ' + v['place']
        v['name'] = ck
    v['circuit'] = ck
    if ck and ck in circ:
        c = circ[ck]
        v['country'] = c.get('country_code')
        if not v['place']:
            v['place'] = c.get('place')
        if c.get('direction'):
            v['direction'] = H.direction(ck, year, c['direction'])
            P['src']['venue.direction'] = addsrc('S4', c['list_src'])
        lay = H.layout_for(c, year, v['lap_km'], key)
        if lay and not lay['derived']:
            v['variant'] = lay['variant']
            P['src']['venue.variant'] = addsrc('S5', c['src'])
            if lay.get('lap_km') and v['lap_km'] and abs(lay['lap_km'] - v['lap_km']) > 0.005:
                P['notes'].append('длина круга: в статье о гонке %s км, в карточке статьи о трассе для варианта «%s» — %s км' % (v['lap_km'], lay['variant'], lay['lap_km']))
    P['venue'] = v
    # --- старт, распорядок
    res = art.get('res') if art else None
    if art and v['laps'] is None and res and str(res.get('laps') or '').isdigit():
        v['laps'] = int(res['laps'])
        P['notes'].append('число кругов взято из таблицы гонки (в карточке статьи его нет)')
    if v['dist_km'] is None and v['laps'] and v['lap_km']:
        v['dist_km_calc'] = round(v['laps'] * v['lap_km'], 3)
        P['notes'].append('дистанции в карточке статьи нет; dist_km_calc = круги × длина круга')
    P['start'] = {'type': 'grid' if (res and res.get('grid')) or (sres and sres.get('pole')) else None, 'first_time': None, 'interval': None}
    if P['start']['type']:
        P['src']['start'] = 'S1' if res and res.get('grid') else 'S2'
    days = None
    if P['date']:
        days = (time.mktime(time.strptime(P['date']['to'], '%Y-%m-%d')) - time.mktime(time.strptime(P['date']['from'], '%Y-%m-%d'))) / 86400 + 1
    P['schedule'] = {'days': int(days) if days else None, 'stages': None, 'night': None, 'driver_changes': None, 'notes': None}
    if art and art.get('heats'):
        P['schedule']['stages'] = art['heats'][0]
        P['schedule']['notes'] = 'гонка из %d заездов по %d кругов (в карточке статьи: %dx%d); итог — по сумме' % (art['heats'] + art['heats'])
        P['src']['schedule'] = 'S1'
    # --- правила
    typ = (art or {}).get('type')
    lead = (art or {}).get('lead') or ''
    champ = None
    rnd = None
    wc = None  # входит ли в чемпионат мира
    nm = H.champ_name(year, lead, '')
    if cal:
        wc = True
        rnd = (int(cal['round']) if cal['round'].isdigit() else None, sd['cal'].get('_n'))
    elif art and (typ in ('NC', 'CUST', 'F2') or re.search(r'non-championship', lead, re.I)) and not nm:
        wc = False
    elif art and (nm or (typ == 'F1' and re.search(r'World Championship', lead) and not re.search(r'non-championship', lead, re.I))):
        wc = True
        rnd = (art['round'][0], art['round'][1])
    elif sd and sd.get('cal') and art:
        wc = False
    rules = {'winner_by': 'time', 'formula': None, 'classes': None, 'championship': None, 'points': None, 'best_results': None, 'team_scoring': None}
    f = H.formula(key, year, lead)
    if f is None and wc:
        # статьи о гонке ещё нет, но гонка стоит в календаре чемпионата мира Формулы-1 (статья сезона)
        f = H.formula(key, year, 'was a Formula One')
        if f:
            f['src'] = f['src'].replace('S1', 'S2')
    if f:
        rules['formula'] = f['text']
        if 'S6' in f['src']:
            addsrc('S6', f.get('source'))
        P['src']['rules.formula'] = f['src']
    if wc:
        nm = nm or H.champ_name(year, '', sd['text'] if sd else '') or ('%d Formula One season, World Championship' % year)
        rules['championship'] = '%s, round %s of %s' % (nm, rnd[0] if rnd and rnd[0] else '?', rnd[1] if rnd and rnd[1] else '?')
        pts = H.points(year)
        rules['points'] = pts['points']
        rules['best_results'] = pts['best']
        rules['team_scoring'] = pts['team']
        if pts.get('notes'):
            rules['points_notes'] = pts['notes']
        P['src']['rules.championship'] = 'S2' if cal else 'S1'
        P['src']['rules.points'] = addsrc('S3', H.points_src())
    elif wc is False:
        rules['championship'] = 'non-championship'
        P['src']['rules.championship'] = 'S1'
        P['notes'].append('гонка не входила в зачёт чемпионата мира')
    P['rules'] = rules
    # --- итог
    R = {'winner': None, 'car': None, 'car_model': None, 'engine': None, 'time': None, 'avg_kmh': None, 'avg_kmh_calc': None, 'starters': None, 'classified': None,
         'pole': None, 'pole_time': None, 'fastest_lap': None, 'fastest_lap_time': None, 'second': None, 'third': None}
    if art:
        R['winner'] = (res or {}).get('winner') or art.get('first')
        if art.get('first') and R['winner'] and R['winner'].split(' / ')[0] in art['first'] and len(art['first']) > len(R['winner']):
            R['winner'] = art['first']  # общая машина: в карточке названы оба гонщика, в таблице второй стоит отдельной строкой
        R['car'] = (res or {}).get('constructor') or art.get('first_team')
        R['time'] = (res or {}).get('time')
        if res:
            R['starters'], R['classified'] = res['starters'] or None, res['classified'] or None
        if res and res.get('odd'):
            P['notes'].append('в таблице гонки есть строки с позицией %s — в число стартовавших не включены' % ', '.join('«%s»' % o for o in res['odd']))
        if res and res.get('not_started'):
            R['not_started'] = res['not_started']
        R['pole'], R['pole_time'] = art.get('pole'), art.get('pole_time')
        R['fastest_lap'], R['fastest_lap_time'] = art.get('fast'), art.get('fast_time')
        R['second'], R['third'] = art.get('second'), art.get('third')
        if art.get('car'):
            R['car_model'] = art['car']
            R['engine'] = art.get('engine')
            P['src']['result.car_model'] = 'S1'
        P['src']['result'] = 'S1'
        if sres and sres.get('winner') and R['winner'] and sres['winner'].split(' / ')[0].split()[-1] not in R['winner']:
            P['notes'].append('conflict: победитель в статье сезона — %s, в статье гонки — %s' % (sres['winner'], R['winner']))
        s = secs(R['time'])
        consistent = True
        if v['dist_km'] and v['laps'] and v['lap_km'] and abs(v['laps'] * v['lap_km'] - v['dist_km']) / v['dist_km'] > 0.01:
            consistent = False
            P['notes'].append('conflict: в карточке статьи круги × длина круга = %.3f км, а дистанция названа %s км — сверить' % (v['laps'] * v['lap_km'], v['dist_km']))
        if res and str(res.get('laps') or '').isdigit() and v['laps'] and int(res['laps']) != v['laps']:
            P['notes'].append('conflict: в карточке статьи %s кругов, в таблице гонки у победителя %s' % (v['laps'], res['laps']))
        if s and v['dist_km'] and v['laps'] and str((res or {}).get('laps')) == str(v['laps']) and consistent:
            R['avg_kmh_calc'] = round(v['dist_km'] / s * 3600, 2)
    elif sres:
        R['winner'], R['car'], R['pole'], R['fastest_lap'] = sres['winner'], sres['constructor'], sres['pole'], sres['fastest']
        P['src']['result'] = 'S2'
    if sd and cal and R['winner'] and not R['car_model']:
        ch = season.chassis(sd['text'], R['winner'], R['car'], rnd[0] if (rnd and cal) else None)
        if len(ch) == 1 and ' / ' not in ch[0]['chassis'] and ch[0]['chassis']:
            R['car_model'] = '%s %s' % (ch[0]['constructor'].split('-')[0], ch[0]['chassis'])
            R['engine'] = ch[0]['engine'] or None
            P['src']['result.car_model'] = 'S2'
        elif ch:
            R['car_model_options'] = ['%s %s' % (c['constructor'].split('-')[0], c['chassis']) for c in ch]
            P['notes'].append('модель машины победителя: в статье сезона у команды несколько шасси — %s' % '; '.join(R['car_model_options']))
    P['result'] = R
    if art and art.get('weather'):
        P['weather'] = art['weather']
        P['src']['weather'] = 'S1'
    if art and art.get('attendance'):
        P['attendance'] = art['attendance']
    if art and art.get('description'):
        P['notes'].append('в карточке статьи: ' + art['description'])
    # --- русское название
    rn, rs_ = ru_name(r)
    if rn:
        P['name']['ru'] = rn
        P['src']['name.ru'] = addsrc('S7', rs_)
    # --- французская статья: средняя скорость, погода, модель и шасси, час старта
    tf = titles.title_fr(r)
    if pages.cached('fr', tf):
        xf, sf = pages.get('fr', tf)
        fr = frparse.parse_fr(xf, R['winner']) if xf else {}
        if fr:
            addsrc('S8', sf)
            P['name']['fr'] = sf['title']
            if fr.get('avg_kmh'):
                R['avg_kmh'] = fr['avg_kmh']
                P['src']['result.avg_kmh'] = 'S8'
            if fr.get('time'):
                R['time_fr'] = fr['time']
                s1 = secs(R['time'])
                if s1 and fr.get('secs') and abs(s1 - fr['secs']) >= 0.05:
                    P['notes'].append('conflict: время победителя — en %s, fr %s' % (R['time'], fr['time']))
                if not R['time']:
                    R['time'] = fr['time']
                    P['src']['result.time'] = 'S8'
            for k, nm in (('laps', 'кругов'), ('lap_km', 'длина круга, км'), ('dist_km', 'дистанция, км')):
                a, c2 = v.get(k), fr.get(k)
                if a is not None and c2 is not None and abs(a - c2) > (0.5 if k == 'laps' else 0.011 if k == 'lap_km' else 0.6):
                    P['notes'].append('conflict: %s — en %s, fr %s' % (nm, a, ('%g' % c2)))
                if a is None and c2 is not None:
                    v[k] = int(c2) if k == 'laps' else c2
                    P['src']['venue.' + k] = 'S8'
                    P['notes'].append('%s взято из fr-статьи (в en-карточке нет)' % nm)
            if fr.get('meteo') or fr.get('meteo_text'):
                wf = fr.get('meteo') or ('по тексту: «%s»' % fr['meteo_text'])
                if not P['weather']:
                    P['weather'] = wf
                    P['src']['weather'] = 'S8'
                else:
                    P['weather_fr'] = wf
            e = fr.get('entry')
            if e and e.get('model'):
                if not R['car_model']:
                    R['car_model'] = e['model']
                    P['src']['result.car_model'] = 'S8'
                elif not (set(re.findall(r'[A-Za-z/\-]*\d[\w/\-]*', R['car_model'])) & set(re.findall(r'[A-Za-z/\-]*\d[\w/\-]*', e['model']))):
                    P['notes'].append('conflict: модель машины победителя — %s (en), %s (fr, таблица заявок)' % (R['car_model'], e['model']))
                    R['car_model_fr'] = e['model']
                R['chassis_no'] = e.get('chassis_no') or None
                R['tyres'] = e.get('tyres') or None
                if not R['engine'] and e.get('engine'):
                    R['engine'] = e['engine']
            if fr.get('start_time') and not P['start']['first_time']:
                P['start']['first_time'] = fr['start_time']
                P['start']['first_time_quote'] = fr['start_quote']
                P['src']['start.first_time'] = 'S8'
    # --- ручные дополнения (prizes, старт и пр.)
    H.patch(P, addsrc)
    # время суток: только там, где источник называет час старта
    mt = re.match(r'^(\d{1,2}):(\d{2})', P['start'].get('first_time') or '')
    if mt and 8 <= int(mt.group(1)) <= 17:
        P['schedule']['night'] = False
        P['src']['schedule.night'] = P['src'].get('start.first_time')
    # --- сверка с игрой
    G = P['game']
    if P['date']:
        mo = int(P['date']['from'][5:7])
        if G['month'] and mo != G['month']:
            P['diff'].append('в игре месяц %d (%s), в истории — %s' % (G['month'], MON[G['month']], fmt_date(P['date']['from'])))
    if v['dist_km'] and G['km'] and abs(v['dist_km'] - G['km']) >= 1:
        P['diff'].append('в игре %g км, в истории %s км (%s кругов по %s км)' % (G['km'], ('%.3f' % v['dist_km']).rstrip('0').rstrip('.'), v['laps'], v['lap_km']))
    gt = H.GAME_TRACK.get(G['track'] or '')
    if gt and ck and gt != ck:
        P['diff'].append('в игре трасса «%s», в истории гонка прошла на %s' % (G['track'], v['name']))
    if G['winner'] and R['winner']:
        gw = H.GAME_WINNERS.get(key)
        if gw and gw != R['winner']:
            P['diff'].append('в игре победитель «%s», в истории — %s (%s)' % (G['winner'], R['winner'], R['car']))
    if wc is False:
        P['diff'].append('в истории гонка этого года не входила в чемпионат мира (%s)' % (rules['formula'] or typ or 'см. notes'))
    # расхождения источников — отдельным списком
    P['conflict'] = [n[len('conflict: '):] for n in P['notes'] if n.startswith('conflict: ')]
    P['notes'] = [n for n in P['notes'] if not n.startswith('conflict: ')]
    # --- чего нет
    miss = []
    if not P['name']['orig']: miss.append('name.orig')
    if not P['name']['ru']: miss.append('name.ru')
    if not P['date']: miss.append('date')
    for k in ('name', 'variant', 'lap_km', 'direction', 'laps', 'dist_km', 'country'):
        if v[k] is None: miss.append('venue.' + k)
    if not P['start']['type']: miss.append('start.type')
    if not P['start']['first_time']: miss.append('start.first_time')
    if P['schedule']['night'] is None: miss.append('schedule.night')
    for k in ('formula', 'championship'):
        if not rules[k]: miss.append('rules.' + k)
    if wc and not rules['points']: miss.append('rules.points')
    if not P['prizes']: miss.append('prizes')
    for k in ('winner', 'car', 'car_model', 'time', 'avg_kmh', 'starters', 'classified', 'pole', 'fastest_lap'):
        if not R[k]: miss.append('result.' + k)
    if not P['weather']: miss.append('weather')
    P['missing'] = miss
    return P


def main():
    rs = titles.rows()
    circ = H.load_circuits()
    out, nf = [], []
    for r in rs:
        P = build(r, circ)
        out.append(P)
        for m in P['missing']:
            nf.append((P['key'], m, H.where(m, P)))
    with open(os.path.join(ROOT, 'passports.jsonl.tmp'), 'w', encoding='utf-8') as f:
        for P in out:
            f.write(json.dumps(P, ensure_ascii=False) + '\n')
    os.replace(os.path.join(ROOT, 'passports.jsonl.tmp'), os.path.join(ROOT, 'passports.jsonl'))
    with open(os.path.join(ROOT, 'not-found.tsv'), 'w', encoding='utf-8') as f:
        f.write('key\tfield\twhere_searched\n')
        for x in nf:
            f.write('\t'.join(x) + '\n')
    c = collections.Counter()
    for P in out:
        for m in P['missing']:
            c[m] += 1
    core = ['date', 'venue.name', 'venue.lap_km', 'venue.laps', 'venue.dist_km', 'result.winner', 'result.car', 'result.time', 'result.starters', 'result.classified',
            'rules.championship', 'rules.formula']
    st = {'updated': time.strftime('%Y-%m-%d %H:%M:%S UTC', time.gmtime()), 'total': len(out),
          'with_race_article': sum(1 for P in out if 'S1' in P['sources']),
          'season_only': sum(1 for P in out if 'S1' not in P['sources'] and 'S2' in P['sources']),
          'empty': sum(1 for P in out if P['missing'] == ['all']),
          'core_complete': sum(1 for P in out if not any(m in core or m == 'all' for m in P['missing'])),
          'fully_complete': sum(1 for P in out if not P['missing']),
          'with_diff': sum(1 for P in out if P['diff']),
          'with_conflict': sum(1 for P in out if P.get('conflict')),
          'with_fr_article': sum(1 for P in out if 'S8' in P['sources']),
          'missing_by_field': dict(c.most_common()),
          'pending_race_articles': [titles.title(r) for r in rs if not pages.cached('en', titles.title(r))],
          'pending_seasons': sorted({titles.season_title(r['year']) for r in rs if not pages.cached('en', titles.season_title(r['year']))}),
          'next': H.NEXT}
    json.dump(st, open(os.path.join(ROOT, 'state.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps({k: v for k, v in st.items() if not k.startswith('pending')}, ensure_ascii=False, indent=1))
    print('pending race articles:', len(st['pending_race_articles']), 'pending seasons:', len(st['pending_seasons']))


if __name__ == '__main__':
    main()
