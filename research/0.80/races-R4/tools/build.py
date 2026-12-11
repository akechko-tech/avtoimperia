#!/usr/bin/env python3
"""Сборка паспортов R4: passports.jsonl, not-found.tsv, state.json.
Запуск: python3 build.py [id серии …]   (без аргументов — все серии; сеть не нужна: только кэш; новые страницы — fetch_queue.py)
Слои: 1) de.wikipedia, статья года (Renndaten, Klassensieger, Schlussklassement, вступление);
      2) en.wikipedia, статья года (дата, правила, призы, статистика);
      3) статьи серий и трасс (en, it); 4) ручные выписки из тех же статей — curated.py (каждая со ссылкой на статью)."""
import sys, os, re, json, time, collections
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import src, titles, parse_de as D, parse_en as E, curated as C
wk = E.wk
OUT = os.path.join(HERE, '..')
NET = False   # сборка только из кэша


def fnum(s):
    return D.num(s)


def rd_get(rd, *keys):
    for k in keys:
        if k in rd and rd[k] and rd[k].lower() not in ('unbekannt', 'keine', 'keiner', '-', '–'):
            return rd[k]
    return None


WX = [(r'am Samstagabend', 'вечером в субботу'), (r'zwischendurch immer wieder', 'то и дело'), (r'Samstagabend', 'вечером в субботу'), (r'am Samstag', 'в субботу'), (r'am Sonntag', 'в воскресенье'), (r'Samstag', 'суббота'), (r'Sonntag', 'воскресенье'),
      (r'in der Nacht', 'ночью'), (r'am Rennende', 'в конце гонки'), (r'am Ende des Rennens', 'в конце гонки'), (r'zum Ende', 'к концу'),
      (r'am Schluss', 'под конец'), (r'in der Schlussphase', 'в конце гонки'), (r'am Start', 'на старте'), (r'danach', 'затем'),
      (r'zwischendurch', 'временами'), (r'immer wieder', 'то и дело'), (r'zeitweise', 'временами'), (r'teilweise', 'местами'),
      (r'ab Mitte des Rennens', 'с середины гонки'), (r'zur Mitte des Rennens', 'к середине гонки'), (r'ab der 16 Runde', 'с 16-го круга'),
      (r'in der ersten Rennstunde', 'в первый час гонки'), (r'im Lauf des Rennens', 'по ходу гонки'), (r'in den Abendstunden', 'вечером'),
      (r'in den Bergen', 'в горах'), (r'auf den Apennin-Pässen', 'на апеннинских перевалах'), (r'an manchen Streckenabschnitten', 'на части трассы'),
      (r'[Zz]uerst|[Vv]orerst|[Ee]rst\b', 'сначала'), (r'später', 'позже'), (r'\bdann\b', 'потом'),
      (r'starker Regen', 'сильный дождь'), (r'heftiger Regen', 'ливень'), (r'leichter Regen', 'небольшой дождь'), (r'leichter Schneefall', 'небольшой снег'),
      (r'mit kurzen Regenschauern', 'с короткими ливнями'), (r'mit leichten Regenschauern', 'с небольшими дождями'), (r'ein paar leichte Schauer', 'несколько небольших дождей'),
      (r'Regenschauer', 'ливни'), (r'Regen', 'дождь'), (r'Gewitter', 'гроза'), (r'heftige Windböen', 'сильные порывы ветра'), (r'starker Wind', 'сильный ветер'),
      (r'nebelig', 'туманно'), (r'Nebel', 'туман'), (r'regnerisch', 'дождливо'), (r'bewölkt', 'облачно'), (r'wolkig', 'облачно'), (r'windig', 'ветрено'),
      (r'sonnig', 'солнечно'), (r'sehr heiß', 'очень жарко'), (r'heiß', 'жарко'), (r'warm', 'тепло'), (r'kalt', 'холодно'), (r'kühl', 'прохладно'),
      (r'trocken', 'сухо'), (r'klar', 'ясно'), (r'\bund\b', 'и'), (r'\baber\b', 'но'), (r'\bmit\b', 'с')]


def weather_ru(w):
    """Погода из немецкой строки Renndaten — по словам (оригинал остаётся в weather_orig)."""
    x = w
    for a, b in WX:
        x = re.sub(a, b, x)
    return x if not re.search(r'[A-Za-zäöüß]{3,}', x) else w


def overall_ru(s):
    if not s:
        return None
    if 'Gesamtsieg' in s:
        return 1
    m = re.search(r'Rang (\d+)', s)
    return int(m.group(1)) if m else s


CH = {'Sportwagen-Weltmeisterschaft': 'World Sportscar Championship', 'IMSA-GT-Serie': 'IMSA GT Championship', 'IMSA-GTP-Serie': 'IMSA GT Championship (GTP)',
      'Italienischen Sportwagen-Meisterschaft': 'Italian Sports Car Championship', 'Deutschen Rennsport-Meisterschaft': 'Deutsche Rennsport-Meisterschaft',
      'Deutschen Sportwagen-Meisterschaft': 'Deutsche Sportwagen-Meisterschaft', 'Deutschen Rundstrecken-Meisterschaft': 'Deutsche Rundstrecken-Meisterschaft',
      'FIA-GT-Cup': 'FIA GT Cup', 'Triennale-Cup': 'Rudge-Whitworth Triennial Cup'}


def champ(ser):
    m = re.match(r'^(\d+)\. Lauf (?:zur|zum|des|der) (.+?)(?: (\d{4}))?$', ser)
    if not m:
        return ser
    nm = CH.get(m.group(2), m.group(2))
    return '%s%s, round %s' % (nm, ' ' + m.group(3) if m.group(3) else '', m.group(1))


class P:
    """Паспорт с учётом источников."""
    def __init__(self, r):
        self.r = r
        self.sources = collections.OrderedDict()
        self._by_url = {}
        self.src = collections.OrderedDict()
        self.conflict = []
        self.diff = []
        self.notfound = []

    def S(self, s):
        if not s:
            return None
        u = s['url']
        if u in self._by_url:
            return self._by_url[u]
        k = 'S%d' % (len(self.sources) + 1)
        self.sources[k] = {'url': u, 'lang': s['lang'], 'revid': s.get('revid') or 0, 'fetched': s.get('fetched')}
        self._by_url[u] = k
        return k

    def mark(self, field, key):
        if not key:
            return
        cur = self.src.get(field)
        if not cur:
            self.src[field] = key
        elif key not in cur.split('+'):
            self.src[field] = cur + '+' + key


def de_layer(p, pp):
    r = p.r
    tt = titles.other_title('de', r)
    t, s = src.get('de', tt, net=NET) if tt else ('', None)
    if not t:
        return None
    k = p.S(s)
    ld = D.lead(t)
    d1, d2 = D.dates(ld, r['year'])
    nm = [x for x in D.names(ld) if x]
    orig = None
    if len(nm) > 1:
        orig = nm[1]
    pp['name']['orig'] = orig
    if orig:
        p.mark('name', k)
    if d1:
        pp['date'] = {'from': d1, 'to': d2}
        p.mark('date', k)
    rd = D.renndaten(t)
    h, rows = D.final(t)
    v = pp['venue']
    lap = fnum(rd_get(rd, 'Streckenlänge'))
    laps = fnum(rd_get(rd, 'Gesamtrunden des Siegerteams', 'Runden des Siegerteams'))
    dist = fnum(rd_get(rd, 'Gesamtdistanz des Siegerteams', 'Distanz des Siegerteams'))
    v['lap_km'] = lap
    v['laps'] = int(laps) if laps and laps == int(laps) else laps
    v['dist_km'] = dist
    p.mark('venue', k)
    res = pp['result']
    if rows:
        w = dict(zip(h, rows[0])) if len(h) == len(rows[0]) else {}
        drv = w.get('Fahrer') or w.get('Fahrer/Beifahrer') or next((x for k_, x in w.items() if k_.startswith('Fahrer')), None)
        if drv:
            res['winner'] = ' / '.join(D.split_drivers(drv))
        res['car'] = w.get('Fahrzeug') or w.get('Chassis')
        if w.get('Motor'):
            res['engine'] = w['Motor']
        res['team'] = w.get('Team') or None
        res['number'] = w.get('Nr.') or None
    tm = rd_get(rd, 'Fahrzeit des Siegerteams')
    if tm:
        res['time'] = re.sub(r'\s*Stunden', '', tm).strip()
    sv = rd_get(rd, 'Siegerschnitt')
    res['avg_kmh'] = fnum(sv)
    if sv and ',' not in sv.split('km')[0] and re.match(r'^\s*\d{2,3}\.\d{3}\b', sv):
        res['avg_kmh'] = float(re.match(r'^\s*(\d{2,3}\.\d{3})', sv).group(1))   # в статье десятичная точка вместо запятой
    for a, b in (('entries', 'Gemeldet'), ('starters', 'Gestartet'), ('classified', 'Gewertet')):
        x = fnum(rd_get(rd, b))
        res[a] = int(x) if x is not None else None
    res['pole'] = rd_get(rd, 'Pole Position', 'Pole-Position', 'Schnellste Trainingszeit')
    res['fastest_lap'] = rd_get(rd, 'Schnellste Rennrunde')
    sp = fnum(rd_get(rd, 'Zuschauer'))
    if sp:
        res['spectators'] = int(sp)
    hs = rd_get(rd, 'Ehrenstarter des Rennens')
    if hs:
        pp['start']['honorary_starter'] = hs
        p.mark('start', k)
    p.mark('result', k)
    cl = D.classes(t)
    if cl:
        CUP = r'(?i)index|cup|coupe|bienn|trienn|prix|pokal'
        pp['rules']['classes'] = [c['class'] for c in cl if not re.search(CUP, c['class'])] or None
        for c in cl:
            cup = re.search(CUP, c['class'])
            pp['prizes'].append({'name': c['class'] if cup else 'class ' + c['class'], 'to': ' / '.join(c['drivers']), 'car': c['car'],
                                 'by': "Automobile Club de l'Ouest" if (cup and r['id'] == 'lemans') else None,
                                 'overall': overall_ru(c['overall']), 'kind': 'cup' if cup else 'class'})
        p.mark('prizes', k)
    nc = fnum(rd_get(rd, 'Rennklassen'))
    if nc:
        pp['rules']['n_classes'] = int(nc)
    ser = rd_get(rd, 'Rennserie')
    if ser:
        if re.search(r'zählte zu keiner', ser):
            pp['rules']['championship'] = 'none'
        else:
            pp['rules']['championship'] = champ(ser)
    p.mark('rules', k)
    w = rd_get(rd, 'Wetter am Renntag', 'Wetter am Rennwochenende')
    if w:
        pp['weather'] = weather_ru(w)
        pp['weather_orig'] = w
        p.mark('weather', k)
    # маршрут (Die Route) — список мест
    m = re.search(r'^=+\s*Die Route\s*=+\s*$', t, re.M)
    if m:
        n = re.search(r'^=+[^=\n]+=+\s*$', t[m.end():], re.M)
        body = t[m.end():m.end() + (n.start() if n else 3000)]
        body = re.sub(r'\[\[Datei:[^\n]*', '', body)
        line = [l for l in wk.plain(body).split('\n') if l.count('–') >= 3]
        if line:
            pp['_de_route'] = [x.strip() for x in line[0].split('–') if x.strip()]
            pp['_de_route_src'] = k
    return {'text': t, 'key': k, 'rd': rd, 'rows': rows, 'head': h}


def en_layer(p, pp, de):
    r = p.r
    t, s = src.get('en', titles.en_title(r), net=NET)
    if not t or (s and s['title'] == titles.EN_MAIN.get(r['id'])):
        return None
    k = p.S(s)
    ld = E.lead(t)
    d1, d2 = E.dates_y(ld, r['year'])
    if d1 and d1[:4] != r['year']:
        d1 = d2 = None
    if d1:
        if pp['date'] and (pp['date']['from'], pp['date']['to']) != (d1, d2):
            # однодневная запись против двух дней у суточной гонки — не расхождение, берём полную
            a = pp['date']
            if a['from'] == a['to'] and (a['from'] in (d1, d2)) and d1 != d2:
                pp['date'] = {'from': d1, 'to': d2}
                p.mark('date', k)
            elif d1 == d2 and d1 in (a['from'], a['to']):
                pass
            else:
                p.conflict.append('date: de %s…%s / en %s…%s' % (a['from'], a['to'], d1, d2))
                pp['date']['alt'] = {'from': d1, 'to': d2}
                p.mark('date', k)
        elif not pp['date']:
            pp['date'] = {'from': d1, 'to': d2}
            p.mark('date', k)
    return {'text': t, 'key': k, 'lead': ld}


FR_MON = {'janvier': 1, 'février': 2, 'mars': 3, 'avril': 4, 'mai': 5, 'juin': 6, 'juillet': 7, 'août': 8, 'septembre': 9, 'octobre': 10,
          'novembre': 11, 'décembre': 12}


def fr_dates(r):
    tt = titles.other_title('fr', r)
    t, s = src.get('fr', tt, net=NET) if tt else ('', None)
    if not t:
        return None, None, None
    m = re.search(r'^==', t, re.M)
    head = t[:m.start()] if m else t[:3000]
    head = re.sub(r'\{\{(?:date|date-|Date)\|([^|}]*)\|([^|}]*)\|(\d{4})[^}]*\}\}', r'\1 \2 \3', head)
    head = re.sub(r'\{\{1er\}\}', '1', head)
    x = wk.plain(head).lower().replace('1er', '1')
    mre = '(' + '|'.join(FR_MON) + ')'
    y = r['year']
    m = re.search(r'(\d{1,2})\s*' + mre + r'(?:\s*\d{4})?\s*(?:et|au|-|–)\s*(?:le\s*)?(\d{1,2})\s*' + mre + r'\s*' + y, x)
    if m:
        return '%s-%02d-%02d' % (y, FR_MON[m.group(2)], int(m.group(1))), '%s-%02d-%02d' % (y, FR_MON[m.group(4)], int(m.group(3))), s
    m = re.search(r'(\d{1,2})\s*(?:et|au|-|–)\s*(?:le\s*)?(\d{1,2})\s*' + mre + r'\s*' + y, x)
    if m:
        return '%s-%02d-%02d' % (y, FR_MON[m.group(3)], int(m.group(1))), '%s-%02d-%02d' % (y, FR_MON[m.group(3)], int(m.group(2))), s
    m = re.search(r'(\d{1,2})\s*' + mre + r'\s*' + y, x)
    if m:
        d = '%s-%02d-%02d' % (y, FR_MON[m.group(2)], int(m.group(1)))
        return d, d, s
    return None, None, s


def settle_date(p, pp):
    """Расхождение дат de/en: третий источник (fr), иначе — день недели (суточные гонки идут в субботу — воскресенье)."""
    d = pp.get('date')
    if not d or not d.get('alt') or d['alt'].get('src'):
        return
    a = (d['from'], d['to']); b = (d['alt']['from'], d['alt']['to'])
    f1, f2, fs = fr_dates(p.r)
    pick = None; why = None
    if pp.get('_date_pick'):
        pick, why = b, pp['_date_pick']
        f1 = None
    if pick is None and f1 and ((f1, f2) == b or (f1 == f2 and f1 in b)) and (f1, f2) != a:
        pick, why = b, 'fr совпадает с en'
        p.mark('date', p.S(fs))
    elif pick is None and f1 and ((f1, f2) == a or (f1 == f2 and f1 in a)):
        pick, why = a, 'fr совпадает с de'
        p.mark('date', p.S(fs))
    elif pick is None and p.r['id'] in ('lemans', 'daytona24', 'spa24'):
        wa = time.strptime(a[0], '%Y-%m-%d').tm_wday; wb = time.strptime(b[0], '%Y-%m-%d').tm_wday
        if wb == 5 and wa != 5:
            pick, why = b, 'выбрана пара дат суббота — воскресенье (третьего источника нет)'
        elif wa == 5 and wb != 5:
            pick, why = a, 'выбрана пара дат суббота — воскресенье (третьего источника нет)'
    if pick == b:
        pp['date'] = {'from': b[0], 'to': b[1], 'alt': {'from': a[0], 'to': a[1], 'src': 'de'}, 'note': why}
    elif pick == a:
        d['alt']['src'] = 'en'; d['note'] = why
    else:
        d['alt']['src'] = 'en'; d['note'] = 'расхождение не разрешено: первым стоит de'


def en_lemans(p, pp, en):
    """Призы и статистика Ле-Мана из английской статьи года."""
    t, k = en['text'], en['key']
    st = E.stats(t)
    def pick(rx):
        for a, b in st.items():
            if re.search(rx, a, re.I):
                return b
        return None
    dist = pick(r'distance')
    if dist:
        x = E.re.search(r'[\d.,]+', dist.replace(',', ''))
        dv = float(x.group(0)) if x else None
        if dv and pp['venue'].get('dist_km') and abs(dv - pp['venue']['dist_km']) > 1.0:
            v = pp['venue']
            p.conflict.append('dist_km: de %.2f / en %.2f' % (v['dist_km'], dv))
            calc = v['laps'] * v['lap_km'] if v.get('laps') and v.get('lap_km') else None
            if calc and abs(dv - calc) < abs(v['dist_km'] - calc):
                v['dist_km_alt'] = v['dist_km']; v['dist_km'] = dv
                v['dist_note'] = 'взято значение en: оно ближе к «круги × длина круга» (%.1f км)' % calc
                p.mark('venue', k)
            else:
                v['dist_km_alt'] = dv
        elif dv and not pp['venue'].get('dist_km'):
            pp['venue']['dist_km'] = dv
            p.mark('venue', k)
    att = pick(r'attendance')
    if att and re.search(r'\d', att):
        pp['result']['attendance_en'] = att
    pole = pick(r'^pole')
    if not pole:
        for a, b in st.items():
            if re.match(r'(?i)pole position', a):
                pole = a + ' – ' + b
    if pole and not pp['result'].get('pole'):
        pp['result']['pole'] = pole
        p.mark('result', k)
    # призы
    for lvl, h, own, full in E.sections(t):
        hh = h.lower()
        kind = None
        if re.search(r'index of performance', hh):
            kind = 'Index of Performance'
        elif re.search(r'thermal efficiency', hh):
            kind = 'Index of Thermal Efficiency'
        elif re.search(r'energy efficiency', hh):
            kind = 'Index of Energy Efficiency'
        elif re.search(r'biennial cup|coupe biennale', hh) and 'interim' not in hh:
            kind = h
        elif re.search(r'coupe triennale', hh) and 'interim' not in hh:
            kind = h
        elif re.search(r'interim', hh):
            kind = h + ' (промежуточное положение)'
        elif re.search(r'trophy winners', hh):
            for l in own.split('\n'):
                m = re.match(r'\*\s*(.+?)\s*[–—:-]\s+(.*)$', wk.plain(l))
                if m:
                    pp['prizes'].append({'name': m.group(1).strip(), 'to': m.group(2).strip()[:160], 'car': None, 'by': None})
                    p.mark('prizes', k)
            continue
        if not kind:
            continue
        tb = E.tables(own)
        if not tb or not tb[0][1]:
            continue
        hd, body = tb[0]
        row = body[0]
        d = dict(zip(hd, row)) if len(hd) == len(row) else {}
        to = d.get('Drivers') or d.get('Driver')
        car = d.get('Chassis') or d.get('Car')
        if not to and len(row) >= 5:
            continue
        pz = {'name': kind, 'to': (to or '').replace('; ', ' / ') or None, 'car': car, 'by': 'Automobile Club de l\'Ouest',
              'team': d.get('Team'), 'score': d.get('Score') or d.get('Index') or None}
        pp['prizes'].append(pz)
        p.mark('prizes', k)


def en_results(p, pp, en):
    """Победитель и число строк из английской таблицы результатов (когда немецкой статьи нет)."""
    t, k = en['text'], en['key']
    body = E.sec(t, r'^(Race results|Official results|Results|Official Classification|Race)$')
    for hd, rows in E.tables(body or t):
        if not hd or 'Pos' not in hd[0]:
            continue
        rows = [x for x in rows if len(x) >= len(hd) - 1 and re.match(r'^\d+$|^DNF|^1$', x[0] or '')]
        if not rows:
            continue
        w = dict(zip(hd, rows[0]))
        res = pp['result']
        drv = w.get('Drivers') or w.get('Driver(s)') or w.get('Driver')
        if drv:
            res['winner'] = ' / '.join(x.strip() for x in drv.split(';') if x.strip())
        res['car'] = w.get('Chassis') or w.get('Car')
        res['team'] = w.get('Team') or w.get('Entrant')
        res['number'] = w.get('No') or w.get('No.')
        if w.get('Laps') and re.match(r'^\d+$', w['Laps']):
            pp['venue']['laps'] = int(w['Laps'])
            p.mark('venue', k)
        if w.get('Time'):
            res['time'] = w['Time']
        p.mark('result', k)
        return True
    return False


def dedupe_prizes(pp):
    """Индекс и кубки Ле-Мана есть и в de, и в en: оставляем английскую запись (с баллом), немецкое название — в alt_name."""
    def kind(n):
        n = n.lower()
        if 'thermal' in n: return 'thermal'
        if 'energy' in n: return 'energy'
        if 'index' in n and 'bienn' not in n: return 'index'
        if 'bienn' in n: return 'biennial'
        if 'trienn' in n: return 'triennial'
        return None
    en_k = {}
    for z in pp['prizes']:
        if z.get('kind') is None and kind(z['name']) and 'промежуточное' not in z['name']:
            en_k.setdefault(kind(z['name']), z)
    out = []
    for z in pp['prizes']:
        k = kind(z['name']) if z.get('kind') == 'cup' else None
        if k and k in en_k:
            en_k[k]['alt_name'] = z['name']
            if z.get('overall') is not None:
                en_k[k]['overall'] = z['overall']
            continue
        if z.get('kind') == 'cup' and 'bienn' in z['name'].lower() and 'index' in z['name'].lower() and 'index' in en_k:
            pass
        out.append(z)
    for z in out:
        z.pop('kind', None)
    pp['prizes'] = out


def en_laps(p, pp, en):
    """Круги победителя по английской таблице результатов — сверка с немецкой статьёй."""
    t, k = en['text'], en['key']
    v = pp['venue']
    for hd, rows in E.tables(t):
        if not hd or not re.match(r'Pos', hd[0]) or 'Laps' not in hd:
            continue
        rows = [x for x in rows if len(x) == len(hd) and x[0] == '1']
        if not rows:
            continue
        lp = dict(zip(hd, rows[0])).get('Laps', '')
        if not lp.isdigit():
            return
        lp = int(lp)
        if not v.get('laps'):
            v['laps'] = lp; p.mark('venue', k)
        elif v['laps'] != lp:
            p.conflict.append('laps: de %s / en %s' % (v['laps'], lp))
            calc = v['dist_km'] / v['lap_km'] if v.get('dist_km') and v.get('lap_km') else None
            if calc and abs(lp - calc) < abs(v['laps'] - calc):
                v['laps_alt'] = v['laps']; v['laps'] = lp
                v['laps_note'] = 'взято значение en: оно согласуется с дистанцией и длиной круга'
            else:
                v['laps_alt'] = lp
            p.mark('venue', k)
        return


def consistency(p, pp):
    v = pp['venue']
    if v and v.get('laps') and v.get('lap_km') and v.get('dist_km') and v['laps'] > 1:
        c = v['laps'] * v['lap_km']
        if abs(c - v['dist_km']) / v['dist_km'] > 0.012:
            p.conflict.append('внутри источника: круги × длина круга = %.1f км, а дистанция %.1f км' % (c, v['dist_km']))


def game_diff(p, pp):
    r = p.r
    g = {'month': int(r['game_month']) if r['game_month'] else None, 'km': float(r['km']) if r['km'] else None,
         'winner': r['winner_in_game'] or None, 'name': r['name'], 'type': r['type'], 'country': r['country']}
    if g['km'] and g['km'] == int(g['km']):
        g['km'] = int(g['km'])
    pp['game'] = g
    MRU = ['', 'январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
    if not pp['held']:
        return
    if pp['date'] and g['month']:
        y, m, d = (pp['date']['from'] or pp['date']['to']).split('-')
        y2, m2, d2 = pp['date']['to'].split('-')
        if int(m) != g['month'] and int(m2) != g['month']:
            p.diff.append('в игре месяц %s, в истории — %s' % (MRU[g['month']], (pp['date']['from'] or '?') + ('…' + pp['date']['to'] if pp['date']['to'] != pp['date']['from'] else '')))
    dk = pp['venue'].get('dist_km') if pp['venue'] else None
    da = pp['venue'].get('dist_km_alt') if pp['venue'] else None
    if dk and g['km']:
        if abs(dk - g['km']) / dk > 0.02 and not (da and abs(da - g['km']) / da <= 0.02):
            p.diff.append('в игре %s км, в истории %s км%s' % (g['km'], ('%.1f' % dk).rstrip('0').rstrip('.'),
                                                              (' (другой источник: %s км)' % ('%.1f' % da).rstrip('0').rstrip('.')) if da else ''))
    chk = C.GAME_WINNER.get(r['key'])
    if chk and pp['result'].get('winner'):
        w = pp['result']['winner'] + ' ' + (pp['result'].get('car') or '')
        bad = [x for x in chk if x.lower() not in w.lower()]
        if bad:
            p.diff.append('победитель в игре: «%s», в источнике: %s (%s)' % (g['winner'], pp['result']['winner'], pp['result'].get('car')))


def build_one(r):
    p = P(r)
    pp = collections.OrderedDict()
    pp['key'] = r['key']; pp['id'] = r['id']; pp['year'] = int(r['year'])
    pp['held'] = True
    pp['name'] = {'orig': None, 'ru': None}
    pp['date'] = None
    pp['venue'] = {'name': None, 'place': None, 'country': None, 'variant': None, 'lap_km': None, 'direction': None, 'laps': None, 'dist_km': None}
    pp['route'] = None
    pp['format'] = None
    pp['start'] = {'type': None, 'first_time': None, 'interval': None}
    pp['schedule'] = {'days': None, 'stages': None, 'night': None, 'driver_changes': None, 'notes': None}
    pp['rules'] = {'winner_by': None, 'formula': None, 'classes': None, 'championship': None, 'points': None, 'team_scoring': None}
    pp['prizes'] = []
    pp['result'] = {'winner': None, 'car': None, 'time': None, 'avg_kmh': None, 'starters': None, 'classified': None, 'pole': None, 'fastest_lap': None}
    pp['weather'] = None
    de = de_layer(p, pp)
    en = en_layer(p, pp, de)
    if en and r['id'] == 'lemans':
        en_lemans(p, pp, en)
    if en and not de:
        en_results(p, pp, en)
    if en and de and r['id'] in ('lemans', 'sebring', 'nurb1000', 'segp', 'daytona24'):
        en_laps(p, pp, en)
    # ручной слой и правила серии
    C.apply(p, pp, de, en)
    if pp['held']:
        settle_date(p, pp)
        dedupe_prizes(pp)
        consistency(p, pp)
    # дни
    if pp['date'] and pp['held'] and pp['date'].get('from'):
        a = time.strptime(pp['date']['from'], '%Y-%m-%d'); b = time.strptime(pp['date']['to'], '%Y-%m-%d')
        pp['schedule']['days'] = int((time.mktime(b) - time.mktime(a)) / 86400 + 0.5) + 1
    game_diff(p, pp)
    pp.pop('_de_route', None); pp.pop('_de_route_src', None); pp.pop('_date_pick', None)
    # чего нет
    miss = []
    if pp['held']:
        if not pp['name']['orig']: miss.append('name.orig')
        if not pp['name']['ru']: miss.append('name.ru')
        if not pp['date']: miss.append('date')
        v = pp['venue']
        for f in ('name', 'lap_km', 'direction', 'laps', 'dist_km'):
            if v.get(f) is None and not (f in ('laps', 'lap_km', 'direction') and pp['format'] in ('city-to-city', 'stage-marathon')):
                miss.append('venue.' + f)
        if pp['format'] in ('city-to-city', 'stage-marathon', 'road') and not pp['route']:
            miss.append('route')
        if pp['route'] and all(x.get('km') is None for x in pp['route'][1:-1]) and pp['format'] in ('city-to-city', 'stage-marathon'):
            miss.append('route.km')
        st = pp['start']
        if not st['type']: miss.append('start.type')
        if not st['first_time']: miss.append('start.first_time')
        if st['type'] == 'interval' and not st['interval']: miss.append('start.interval')
        sc = pp['schedule']
        if sc['night'] is None: miss.append('schedule.night')
        if not sc['driver_changes']: miss.append('schedule.driver_changes')
        ru = pp['rules']
        for f in ('winner_by', 'formula', 'classes', 'championship'):
            if not ru.get(f): miss.append('rules.' + f)
        if ru.get('championship') and ru['championship'] != 'none' and not ru.get('points'):
            miss.append('rules.points')
        if not [x for x in pp['prizes']]: miss.append('prizes')
        rs = pp['result']
        for f in ('winner', 'car', 'time', 'avg_kmh', 'starters', 'classified', 'pole', 'fastest_lap'):
            if rs.get(f) is None:
                if f == 'pole' and pp['start']['type'] in ('interval', 'le-mans-run', 'mass') and pp['year'] < 1963:
                    continue   # поула не было: старт не по квалификации
                if f == 'time' and ru.get('winner_by') == 'distance':
                    continue
                miss.append('result.' + f)
        if not pp['weather']: miss.append('weather')
    pp['diff'] = p.diff
    if p.conflict:
        pp['conflict'] = p.conflict
    pp['missing'] = miss
    pp['src'] = p.src
    pp['sources'] = p.sources
    return pp, p


def main():
    want = set(sys.argv[1:])
    rows = titles.rows()
    order = sorted(range(len(rows)), key=lambda i: (0 if rows[i]['major'] == '1' else 1, i))
    out, nf = [], []
    for i in order:
        r = rows[i]
        pp, p = build_one(r)
        out.append(pp)
        for f in pp['missing']:
            nf.append((r['key'], f, C.where(r, f)))
    # полный файл пересобирается целиком (сборка из кэша — секунды)
    with open(os.path.join(OUT, 'passports.jsonl'), 'w', encoding='utf-8') as f:
        for pp in out:
            f.write(json.dumps(pp, ensure_ascii=False) + '\n')
    with open(os.path.join(OUT, 'not-found.tsv'), 'w', encoding='utf-8') as f:
        f.write('key\tfield\twhere_searched\n')
        for a in nf:
            f.write('\t'.join(a) + '\n')
    cnt = collections.Counter(f for _, f, _ in nf)
    by = collections.OrderedDict()
    for pp in out:
        d = by.setdefault(pp['id'], {'n': 0, 'held': 0, 'full': 0, 'core_full': 0, 'with_diff': 0, 'conflict': 0})
        d['n'] += 1; d['held'] += 1 if pp['held'] else 0
        d['full'] += 1 if (pp['held'] and not pp['missing']) else 0
        CORE = ('date', 'venue.name', 'venue.dist_km', 'start.type', 'rules.winner_by', 'result.winner', 'result.car', 'result.starters', 'result.classified', 'weather')
        d['core_full'] += 1 if (pp['held'] and not [f for f in pp['missing'] if f in CORE]) else 0
        d['with_diff'] += 1 if pp['diff'] else 0
        d['conflict'] += 1 if pp.get('conflict') else 0
    stp = os.path.join(OUT, 'state.json')
    st = json.load(open(stp, encoding='utf-8')) if os.path.exists(stp) else {}
    st.update({'updated': time.strftime('%Y-%m-%dT%H:%M:%S'), 'passports': len(out), 'by_series': by,
               'missing_by_field': dict(cnt.most_common()), 'rebuild': 'python3 tools/build.py (из кэша, без сети)'})
    json.dump(st, open(stp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(out), 'passports;', sum(d['full'] for d in by.values()), 'full;', sum(d['core_full'] for d in by.values()), 'core-full (дата, трасса, дистанция, вид старта, победитель, машина, стартовало, финишировало, погода)')
    print(dict(cnt.most_common()))
    for k_, d in by.items():
        print(' ', k_, d)


if __name__ == '__main__':
    main()
