#!/usr/bin/env python3
"""Факты для ралли Монте-Карло (x51007 1911–1912, mcrally 1930–1999) → facts/mcrally.json.
Источники: en «Monte Carlo Rally» (таблицы победителей), fr «Rallye Monte-Carlo ГГГГ» (1969–1987, 1999),
en «ГГГГ Monte Carlo Rally» (1949–1951, 1959, 1973, 1975, 1976, 1991–1999), fr «Rallye automobile Monte-Carlo»."""
import re, json, os
import r5, mc_fr, mc_de, mc_pl
wk = r5.wk
EN = r5.get('en', 'Monte Carlo Rally')
MONTHS = {m: i + 1 for i, m in enumerate('January February March April May June July August September October November December'.split())}

def cl(v):
    v = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', v or '', flags=re.S)
    v = re.sub(r'\{\{ill\|([^|}]*)[^}]*\}\}', r'\1', v)
    v = re.sub(r'\{\{center\|([^{}]*)\}\}', r'\1', v)
    v = re.sub(r"style=\"[^\"]*\"\s*\|", '', v)
    v = re.sub(r'\{\{flagicon[^}]*\}\}\s*', '', v)
    v = wk.plain(v).replace('\xa0', ' ')
    return re.sub(r'\s+', ' ', v).strip(' ;')

def early_table():
    """1911–1972: год → {winner, car, no, from, km, second:{}, third:{}}; у 1931–1932 два зачёта."""
    s = r5.section(EN, '1911–1972')
    out = {}
    blocks = re.split(r'\n\|-\s*\n', s)
    year = None
    for b in blocks:
        m = re.match(r'!\s*(?:rowspan="?2"?\s*\|)?\s*(\d{4})(?:[–-](\d+))?\s*([IVXL]+)?', b.strip())
        lines = [l for l in b.strip().split('\n')]
        if m:
            year = int(m.group(1)); ed = m.group(3)
            lines = lines[1:]
            if m.group(2):
                continue
        elif year is None:
            continue
        cells = [cl(l[1:]) for l in lines if l.startswith('|')]
        if not cells:
            continue
        if len(cells) < 4 or 'Not held' in cells[0] or 'Cancelled' in cells[0]:
            if m: out[year] = {'not_held': cells[0], 'edition': ed}
            continue
        def grp(c):
            c = c + [''] * 4
            km = re.search(r'\(([\d ]+)\s*km\)', c[3])
            return {'crew': c[0], 'car': c[1], 'no': c[2], 'from': re.sub(r'\s*\([\d ]+\s*km\)', '', c[3]).strip() or None,
                    'km': int(km.group(1).replace(' ', '')) if km else None}
        row = {'first': grp(cells[0:4]), 'second': grp(cells[4:8]), 'third': grp(cells[8:12])}
        if m:
            out[year] = {'edition': ed, 'rows': [row]}
        else:
            out[year]['rows'].append(row)
    return out

def wrc_table():
    """1973–1999: год → {name, dates, round, stages, stage_km, podium[(crew, team/car, time)]}"""
    out = {}
    for sec in ('1973–1985', '1986–1999'):
        s = r5.section(EN, sec)
        for b in re.split(r'\n\|-[^\n]*\n(?=\|rowspan=3)', s):
            m = re.search(r'\|rowspan=3\|\s*\[\[([^\]]+)\]\]<br\s*/?>\s*(\d+)(?:\s+(\w+))?\s+to\s+(\d+)\s+(\w+)\s+(\d{4})(?:<br\s*/?>\s*(.*))?', b)
            if not m:
                continue
            y = int(m.group(6)); mo2 = MONTHS[m.group(5)]; mo1 = MONTHS.get(m.group(3) or '', mo2)
            o = {'name': m.group(1).split('|')[-1], 'from': '%d-%02d-%02d' % (y, mo1, int(m.group(2))), 'to': '%d-%02d-%02d' % (y, mo2, int(m.group(4))),
                 'round': cl(m.group(7) or '')}
            st = re.search(r'\|rowspan=3 align=center\|\s*(\d+) stages<br\s*/?>\s*([\d.,]+)', b)
            if st:
                o['stages'] = int(st.group(1)); o['stage_km'] = float(st.group(2).replace(',', ''))
            pod = []
            for pm in re.finditer(r'\|align=center\|\s*(\d)\s*\n\|\s*(.*?)\s*\|\|\s*(.*?)\n\|align=center\|\s*([^\n]*)', b, re.S):
                crew = ' / '.join(cl(x) for x in re.split(r'<br\s*/?>', pm.group(2)) if cl(x))
                car = ' — '.join(cl(x) for x in re.split(r'<br\s*/?>', pm.group(3)) if cl(x))
                pod.append({'pos': int(pm.group(1)), 'crew': crew, 'car': car, 'time': cl(pm.group(4))})
            o['podium'] = pod
            out[y] = o
    return out

def en_year(y):
    t = r5.get('en', '%d Monte Carlo Rally' % y) if ('en', '%d Monte Carlo Rally' % y) in r5._oldidx() else ''
    if not t:
        return None
    ib = wk.infobox(t)
    o = {k: cl(v) for k, v in ib.items()}
    m = re.search(r'(\d+)\s+(\w+)\s+(\d{4})', o.get('enddate', ''))
    if m and o.get('startdate'):
        sd = re.match(r'(\d+)(?:\s+(\w+))?', o['startdate'])
        mo2 = MONTHS.get(m.group(2)); mo1 = MONTHS.get(sd.group(2) or '', mo2)
        o['_from'] = '%s-%02d-%02d' % (m.group(3), mo1, int(sd.group(1))); o['_to'] = '%s-%02d-%02d' % (m.group(3), mo2, int(m.group(1)))
    o['_text'] = t
    return o

FR_TIME = lambda s: re.sub(r'\s*h\s*', ':', re.sub(r'\s*min\s*', ':', re.sub(r'\s*s$', '', s))) if s else None

def main():
    E = early_table(); W = wrc_table()
    S_EN = r5.src('en', 'Monte Carlo Rally'); S_FRM = r5.src('fr', 'Rallye automobile Monte-Carlo')
    facts = {}
    for g in r5.games():
        if g['id'] not in ('mcrally', 'x51007'):
            continue
        y = int(g['year']); key = g['key']
        f = {'sources': {'S1': S_EN}, 'src': {}, 'diff': [], 'notes': []}
        e = E.get(y); w = W.get(y); fr = mc_fr.parse(y) if ('fr', 'Rallye Monte-Carlo %d' % y) in r5._oldidx() else None
        en = en_year(y)
        if fr: f['sources']['S2'] = r5.src('fr', 'Rallye Monte-Carlo %d' % y)
        if en: f['sources']['S3'] = r5.src('en', '%d Monte Carlo Rally' % y)
        if e and e.get('not_held'):
            f.update(held=False, diff=['в игре заезд %d года есть, в истории ралли не проводилось: %s' % (y, e['not_held'])])
            f['src']['held'] = 'S1'
            facts[key] = f; continue
        f['held'] = True; f['src']['held'] = 'S1'
        gm = int(g['game_month'])
        # --- имя
        orig = None
        if en and en.get('native_name'): orig = en['native_name']
        elif w: orig = w['name']
        elif e and e.get('edition'): orig = '%s Rallye Automobile de Monte-Carlo' % e['edition']
        f['name'] = {'orig': orig, 'ru': None, 'edition': (e or {}).get('edition') or (fr or {}).get('edition') or None}
        # --- даты
        d = None
        if w: d = {'from': w['from'], 'to': w['to']}; f['src']['date'] = 'S1'
        if fr and fr.get('dates'):
            d2 = {'from': fr['dates'][0], 'to': fr['dates'][1]}
            if d and d != d2:
                f.setdefault('conflict', []).append('date: S1 %s…%s, S2 %s…%s' % (d['from'], d['to'], d2['from'], d2['to']))
            else:
                d = d2; f['src']['date'] = 'S2'
        if not d and fr:
            mm = re.search(r'disputé du (\d+) au (\d+) janvier (\d{4})', mc_fr.clean(r5.get('fr', fr['title'])[:1500]))
            if mm: d = {'from': '%s-01-%02d' % (mm.group(3), int(mm.group(1))), 'to': '%s-01-%02d' % (mm.group(3), int(mm.group(2)))}; f['src']['date'] = 'S2'
        if en and en.get('_from'):
            d3 = {'from': en['_from'], 'to': en['_to']}
            if d and d != d3:
                f.setdefault('conflict', []).append('date: %s…%s против S3 %s…%s' % (d['from'], d['to'], d3['from'], d3['to']))
            elif not d:
                d = d3; f['src']['date'] = 'S3'
        f['date'] = d
        if d and int(d['from'][5:7]) != gm and int(d['to'][5:7]) != gm:
            f['diff'].append('в игре месяц %d, в истории %s — %s' % (gm, d['from'], d['to']))
        # --- формат, старт
        conc = y <= 1996
        f['format'] = 'rally-concentration' if y <= 1965 else 'rally-stages'
        f['venue'] = None
        route = {}
        if e:
            known = {}
            for r in e['rows']:
                for pos in ('first', 'second', 'third'):
                    c = r[pos]
                    if c.get('from'):
                        for city in re.split(r',\s*ex aequo\s*;?\s*', c['from']):
                            city = city.strip()
                            if city: known.setdefault(city, c.get('km') or known.get(city))
                            if c.get('km'): known[city] = c['km']
            if known:
                route['start_cities_of_top3'] = [{'place': k, 'km_to_monaco': v} for k, v in known.items()]
            route['start_cities_full_list'] = None
            route['finish'] = 'Monte Carlo'
        if fr and fr.get('legs'):
            route['summary'] = fr['parcours_head']
            for leg in fr['legs']:
                if leg.get('itineraries'):
                    route['start_cities'] = [{'place': i.get('from'), 'km': i.get('km'), 'via': i.get('via')} if 'from' in i else i for i in leg['itineraries']]
                    route['concentration_notes'] = leg['notes']
                else:
                    route.setdefault('legs', []).append({'name': leg['name'], 'notes': leg['notes']})
            f['src']['route'] = 'S2'
        elif e:
            f['src']['route'] = 'S1'
        f['route'] = route if route else None
        f['start'] = {'type': 'multi-city' if (e or (fr and route.get('start_cities'))) else None, 'first_time': None, 'interval': None}
        if f['start']['type']: f['src']['start'] = 'S2' if (fr and route.get('start_cities')) else 'S1'
        # --- расписание
        sch = {'days': None, 'stages': None, 'stage_km': None, 'night': None, 'driver_changes': None, 'notes': None}
        if d:
            from datetime import date
            a = date(*map(int, d['from'].split('-'))); b = date(*map(int, d['to'].split('-')))
            sch['days'] = (b - a).days + 1
        if w and w.get('stages'):
            sch['stages'] = w['stages']; sch['stage_km'] = w['stage_km']; f['src']['schedule'] = 'S1'
        if fr and fr.get('stages_txt'):
            mm = re.match(r'(\d+)', fr['stages_txt'])
            if mm:
                if sch['stages'] and sch['stages'] != int(mm.group(1)):
                    f.setdefault('conflict', []).append('число спецучастков: S1 %s (%s км), S2 %s (%s км)' % (sch['stages'], sch['stage_km'], fr['stages_txt'], fr['stage_km']))
                sch['stages'] = int(mm.group(1)); sch['stages_note'] = fr['stages_txt']
                v = mc_fr.num(fr['stage_km']) if fr.get('stage_km') else None
                if v and v > 1000:      # в карточке 1999 года «distance totale» — весь путь, а не спецучастки
                    route['total_km'] = v
                elif v:
                    sch['stage_km'] = v
                f['src']['schedule'] = 'S2'
        if en and en.get('stages') and not sch['stages']:
            try: sch['stages'] = int(en['stages']); f['src']['schedule'] = 'S3'
            except ValueError: pass
        if en:
            def fnum(x):
                try: return float((x or '').replace(',', ''))
                except ValueError: return None
            sk, ok = fnum(en.get('stagekm')), fnum(en.get('overallkm'))
            if sk and (not sch['stage_km'] or sch['stage_km'] > 1000): sch['stage_km'] = sk
            if ok and ok > 1200: route['total_km'] = ok; route['liaison_km'] = fnum(en.get('transportkm'))
            elif ok and not sk:
                if sch['stage_km'] and abs(sch['stage_km'] - ok) > 1: f.setdefault('conflict', []).append('длина спецучастков: %s км против S3 %s км (в карточке en — поле overallkm)' % (sch['stage_km'], ok))
                elif not sch['stage_km']: sch['stage_km'] = ok
            it = r5.section(en['_text'], 'Itinerary')
            if it:
                day = None; lst = []
                for blk in re.split(r'\n\|-[^\n]*', it):
                    m = re.search(r'!\s*(?:rowspan="?\d+"?\s*\|)?\s*(\d+ \w+)\s*\n', blk + '\n')
                    if m: day = m.group(1)
                    cells = [cl(re.sub(r'^\s*align="?center"?\s*\|', '', c[1:])) for c in blk.strip().split('\n') if c.startswith('|')]
                    if len(cells) >= 4 and re.match(r'^SS\d+', cells[0]):
                        km = re.match(r'([\d.]+)', cells[3])
                        lst.append({'day': day, 'ss': cells[0][2:], 'start_time': cells[1], 'name': cells[2], 'km': float(km.group(1)) if km else None})
                if lst:
                    route['stages'] = lst; f['src']['route'] = (f['src'].get('route', '') + '+S3').strip('+')
                    sch['first_stage'] = {'day': lst[0]['day'], 'start_time': lst[0]['start_time'], 'name': lst[0]['name']}
                    sch['stage_days'] = list(dict.fromkeys(x['day'] for x in lst))
            if route and not f.get('route'): f['route'] = route
        f['schedule'] = sch
        # --- правила
        rules = {'winner_by': None, 'formula': None, 'classes': None, 'championship': None, 'points': None, 'team_scoring': None}
        if y >= 1969 and (fr or w):
            rules['winner_by'] = 'time'; f['src']['rules'] = 'S2' if fr else 'S1'
            rules['winner_by_note'] = 'сумма времени на спецучастках (в таблице итогов — время)'
        if w and w.get('round'): rules['championship'] = w['round'] + (' %d' % y)
        if fr and fr.get('championship'): rules['championship'] = '%s, manche %s' % (fr['championship'], fr.get('round') or '?')
        if en and en.get('championship') and not rules['championship']:
            rules['championship'] = en['championship'] + (', round %s' % en['round'] if en.get('round') else '')
        if fr and fr.get('groups'):
            rules['classes'] = sorted(fr['groups'].keys())
        f['rules'] = rules
        # --- призы
        prizes = []
        if fr:
            for gname, r in (fr.get('groups') or {}).items():
                if len(r) >= 5:
                    prizes.append({'name': gname, 'to': '%s / %s' % (r[2], r[3]), 'car': r[4], 'by': None, 'src': 'S2'})
            for dm in fr.get('dames') or []:
                prizes.append({'name': 'Coupe des Dames', 'text': dm, 'src': 'S2'})
        if en:
            t = en['_text']
            for mm in re.finditer(r'\|\s*\d+\s*\n\|\s*(\d+)\s*\n\|align="left"\|\s*(.*?)\n\|align="left"\|\s*(.*?)\n\|\s*(#\d, Coupe des Dames)', t):
                prizes.append({'name': 'Coupe des Dames', 'place': mm.group(4).split(',')[0], 'to': cl(mm.group(2)), 'car': cl(mm.group(3)), 'no': mm.group(1), 'src': 'S3'})
            mm = re.search(r"([^.]*Comfort Competition[^.]*\.)", cl(t[:3000]))
            if mm: prizes.append({'name': "Concours de Confort — Grand Prix d'Honneur", 'text': mm.group(1).strip(), 'src': 'S3'})
        f['prizes'] = prizes
        # --- итог
        res = {'winner': None, 'car': None, 'time': None, 'avg_kmh': None, 'starters': None, 'classified': None, 'pole': None, 'fastest_lap': None}
        if e:
            r0 = e['rows'][0]['first']
            res.update(winner=r0['crew'], car=r0['car'], start_no=r0['no'], started_from=r0['from'])
            res['second'] = e['rows'][0]['second']; res['third'] = e['rows'][0]['third']
            if len(e['rows']) > 1:
                res['other_classifications'] = e['rows'][1:]
            f['src']['result'] = 'S1'
        if w and w.get('podium'):
            p0 = w['podium'][0]
            res.update(winner=p0['crew'], car=p0['car'], time=p0['time']); res['podium'] = w['podium']; f['src']['result'] = 'S1'
        if fr and fr.get('top'):
            t0 = fr['top'][0]
            wn = '%s / %s' % (t0[2], t0[3])
            if res['winner'] and t0[2].split()[-1] not in res['winner']:
                f.setdefault('conflict', []).append('победитель: S1 %s, S2 %s' % (res['winner'], wn))
            res['top10'] = [{'pos': int(r[0]), 'no': r[1], 'driver': r[2], 'codriver': r[3], 'car': r[4], 'time': r[5], 'group': r[-1]} for r in fr['top']]
            if not res['winner']: res.update(winner=wn, car=t0[4])
            if not res['time']: res['time'] = t0[5]
            if fr.get('starters'):
                try: res['starters'] = int(re.match(r'\d+', fr['starters']).group(0))
                except Exception: pass
            f['src']['result'] = 'S1+S2' if (e or w) else 'S2'
        if en:
            for k_en, k in (('teamsstart', 'starters'), ('teamsfinish', 'classified')):
                if en.get(k_en):
                    try:
                        v = int(en[k_en])
                        if res[k] and res[k] != v: f.setdefault('conflict', []).append('%s: %s против S3 %s' % (k, res[k], v))
                        elif not res[k]: res[k] = v
                    except ValueError: pass
            if en.get('time1') and not res['time']: res['time'] = en['time1']
        if fr:
            ib = wk.infobox(r5.get('fr', fr['title']))
            for k2, v2 in ib.items():
                if 'arrivée' in k2 and v2.strip():
                    res['classified_note'] = mc_fr.clean(v2)
                    mm = re.match(r'(\d+)', res['classified_note'])
                    if mm and not res['classified']: res['classified'] = int(mm.group(1))
        f['result'] = res
        f['weather'] = None
        if fr and fr.get('surface'): f['weather_hint'] = None
        # --- расхождения с игрой
        if g['winner_in_game'] and res['winner']:
            pass
        gk = float(g['km'])
        if fr:
            head = ' '.join(fr.get('parcours_head') or [])
            mm = re.search(r'distance\s*:\s*de\s*([\d\s,.]+?)\s*(?:km)?\s*à\s*([\d\s,.]+?)\s*km', head)
            if mm:
                lo, hi = mc_fr.num(mm.group(1)), mc_fr.num(mm.group(2))
                route['total_km'] = {'min': lo, 'max': hi}
                if lo and hi and not (lo * 0.9 <= gk <= hi * 1.1):
                    f['diff'].append('в игре %d км, в истории от %s до %s км (по городу старта), из них на спецучастках %s км' % (gk, lo, hi, sch.get('stage_km')))
        elif e and e['rows'][0]['first'].get('km'):
            km = e['rows'][0]['first']['km']
            if abs(km - gk) / gk > 0.1:
                f['diff'].append('в игре %d км, путь победителя до Монако — %d км (из %s)' % (gk, km, e['rows'][0]['first']['from']))
        if y >= 1997:
            f['notes'].append('По S4 (общий текст) путь сбора отменён в середине 1990-х; точный год в источниках не назван. По S1 выбор города старта был ещё в 1991 году.')
            f['sources']['S4'] = S_FRM
        if not f['diff'] and gk == 3500 and y >= 1987:
            pass
        facts[key] = f
    # частные факты из прочитанных статей
    def add(key, **kw):
        for k, v in kw.items():
            if k == 'diff': facts[key]['diff'] += v
            elif k == 'notes': facts[key]['notes'] += v
            else: facts[key][k] = v
    k = 'x51007-1911'
    facts[k]['schedule']['notes'] = '23 машины стартовали из 11 мест; итог — езда плюс оценка жюри (элегантность машины, удобство пассажиров, состояние по прибытии)'
    facts[k]['result']['starters'] = 23
    facts[k]['rules']['winner_by'] = 'points'
    facts[k]['rules']['winner_by_note'] = 'очки жюри: элегантность, комфорт пассажиров, состояние машины на финише (S1, раздел «1911 beginnings»)'
    facts[k]['src']['rules'] = 'S1'
    k = 'mcrally-1966'
    facts[k]['notes'].append('Первые четыре на финише (Мякинен, Аалтонен, Хопкирк на Mini Cooper и Р. Кларк на Ford Cortina) дисквалифицированы за лампы фар; всего дисквалифицировано 10 машин; победа перешла к Тойвонену (Citroën). Розмари Смит (Hillman Imp) лишена Кубка дам (S1)')
    k = 'mcrally-1996'
    facts[k]['notes'].append('В 1996 году ралли не входило в чемпионат мира: первый этап чемпионата мира для двухлитровых машин (S3)')
    apply_de(facts)
    apply_pl(facts)
    # --- чемпионаты по годам (общие статьи S1 en и S4 fr) и частные факты
    for key, f in facts.items():
        if not f.get('held'): continue
        y = int(key.split('-')[1]); ch = None
        if 1953 <= y <= 1956 or 1958 <= y <= 1960: ch = 'Championnat européen de Grand Tourisme (S4); по S1 — European Rally Championship с 1953 года'
        elif 1961 <= y <= 1967: ch = "Championnat d'Europe des rallyes (S4, S1)"
        elif y in (1968, 1969): ch = 'по S1 в 1968 и 1969 годах ралли не входило в чемпионат Европы' + ('; по S2 — первый этап чемпионата Европы для марок 1969 года, но итоги в зачёт не пошли (ФИА: параллельно шло «Ралли Средиземноморья» для групп 4–6)' if y == 1969 else '')
        elif 1970 <= y <= 1972: ch = 'Championnat international des marques (S4); по S1 — European Rally Championship до 1972 года'
        if ch and not (f['rules'].get('championship') and y >= 1970):
            f['rules']['championship'] = ch; f['sources']['S4'] = S_FRM; f['src']['rules'] = (f['src'].get('rules', '') + '+S4').strip('+')
        if y <= 1960 and not f['rules'].get('winner_by'):
            f['rules']['winner_by_note'] = 'общее описание (S4): до начала 1960-х зачёт строился на регулярности — выдержать заданную среднюю скорость на пути сбора; экипажи разводили дополнительные испытания (манёвренность, круги по трассе Гран-при Монако, позже горный круг). Правила именно этого года в источниках не найдены'
            f['sources']['S4'] = S_FRM
        if 1961 <= y <= 1964 and not f['rules'].get('winner_by'):
            f['rules']['winner_by_note'] = 'общее описание (S4): с начала 1960-х — скоростные спецучастки, но общий зачёт считали по «индексу» (коэффициент, уравнивающий слабые и мощные машины); зачёт по чистому времени — с середины 1960-х. Формула года в источниках не найдена'
            f['sources']['S4'] = S_FRM
    for k in ('mcrally-1931', 'mcrally-1932'):
        f = facts[k]; r = f['result']
        if r['winner'] and r['winner'].startswith('Large cars:'):
            r['winner'] = r['winner'].split(':', 1)[1].strip()
            oc = (r.get('other_classifications') or [{}])[0].get('first', {})
            m = re.match(r'(Small cars \([^)]*\)):?\s*(.*)', oc.get('crew', ''))
            f['rules']['classes'] = ['Large cars', m.group(1) if m else 'Small cars']
            f['rules']['winner_by_note'] = (f['rules'].get('winner_by_note') or '') + ' В %s году два зачёта: большие и малые машины (S1).' % k[-4:]
            if m: f['prizes'].append({'name': m.group(1), 'to': m.group(2), 'car': oc.get('car'), 'started_from': oc.get('from'), 'by': None, 'src': 'S1'})
    k = 'mcrally-1961'
    facts[k]['rules']['winner_by'] = 'index'; facts[k]['src']['rules'] = 'S4'
    facts[k]['notes'] = facts[k].get('notes', []) + ['1961: лучшее суммарное время показали Рене Траутман и Жан-Клод Ожье (Citroën ID19), но по индексу они только 19-е; первые три места — Panhard PL 17 (S4, S1).']
    k = 'mcrally-1949'
    facts[k]['prizes'].append({'name': 'командный приз (учреждён в 1949 году)', 'to': 'три Allard: Potter, Godsal(l), Imhof', 'car': 'Allard', 'by': None, 'src': 'S1'})
    facts[k]['rules']['team_scoring'] = 'с 1949 года — командный приз (S1)'
    for y, team in ((1950, None), (1951, None), (1952, None)):
        pass
    k = 'mcrally-1934'
    facts[k]['prizes'].append({'name': 'Coupe des Dames', 'to': 'Simone Louise des Forest', 'by': None, 'src': 'S4'}); facts[k]['sources']['S4'] = S_FRM
    k = 'mcrally-1966'
    facts[k]['prizes'].append({'name': 'Coupe des Dames', 'to': 'после дисквалификации Розмари Смит (Hillman Imp) — в источнике не назван', 'by': None, 'src': 'S1'})
    k = 'mcrally-1966'
    facts[k].setdefault('conflict', []).append('место Розмари Смит до дисквалификации: 6-е (S1) против 25-го (S4)')
    facts[k]['notes'] = facts[k].get('notes', []) + ['По S4 дисквалифицированы три Mini (Мякинен, Аалтонен, Хопкирк — 1–3-е места), две Ford Cortina Lotus (Кларк — 4-й, Сёдерстрём — 8-й) и Hillman Imp Розмари Смит: свет фар не отвечал новым правилам группы 1; Тойвонен на финише был пятым.']
    facts[k]['sources']['S4'] = S_FRM
    k = 'mcrally-1969'
    facts[k]['prizes'].append({'name': 'Rallye Méditerranée — отдельный зачёт для групп 4–6 на том же маршруте и в те же дни (13 экипажей)', 'to': 'Harry Källström / Gunnar Häggbom', 'car': 'Lancia Fulvia', 'note': '2-е место — Jean-Pierre Nicolas / Claude Roure (Alpine A110)', 'by': None, 'src': 'S4'})
    facts[k]['rules']['formula'] = 'чемпионат Европы 1969 года — только группы 1, 2 и 3; для групп 4, 5, 6 организаторы один раз устроили отдельное «Ралли Средиземноморья» (S4)'
    facts[k]['sources']['S4'] = S_FRM
    k = 'mcrally-1978'
    facts[k]['prizes'] = [p for p in facts[k]['prizes'] if p.get('name') != 'Coupe des Dames'] + [{'name': 'Coupe des Dames', 'to': 'Michèle Mouton / Françoise Conconi', 'car': 'Lancia Stratos HF', 'note': '7-е место в общем зачёте; третий Кубок дам Мутон', 'by': None, 'src': 'S2'}]
    for key, f in facts.items():
        ro = f.get('route') or {}
        tk = ro.get('total_km')
        if isinstance(tk, (int, float)) and f.get('held') and not any('в игре 3500 км' in x or 'в игре 3000 км' in x for x in f['diff']) and abs(tk - 3500) / 3500 > 0.1:
            f['diff'].append('в игре 3500 км, в истории весь путь %s км, из них спецучастки %s км' % (tk, f['schedule'].get('stage_km')))
    for key, f in facts.items():
        if not f.get('notes'): f.pop('notes', None)
    json.dump(facts, open(os.path.join(r5.HERE, 'facts', 'mcrally.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(facts), 'mcrally facts')

def apply_de(facts):
    """Немецкие статьи года (карточка, полный список спецучастков по дням) и таблица Кубка дам из de «Rallye Monte Carlo»."""
    for key, f in facts.items():
        if f.get('held') is False: continue
        y = int(key.split('-')[1]); title = 'Rallye Monte Carlo %d' % y
        if not r5.have('de', title): continue
        o = mc_de.parse(title, y)
        if not o: continue
        f['sources']['S5'] = r5.src('de', title)
        d = f.get('date')
        if o.get('dates'):
            d2 = {'from': o['dates'][0], 'to': o['dates'][1]}
            if d and (d['from'], d['to']) != (d2['from'], d2['to']):
                f.setdefault('conflict', []).append('date: %s…%s против S5 %s…%s' % (d['from'], d['to'], d2['from'], d2['to']))
            elif not d:
                f['date'] = d2; f['src']['date'] = 'S5'
        sch = f['schedule']; route = f.get('route') or {}
        if o.get('stages', '').isdigit():
            n = int(o['stages'])
            if sch.get('stages') and sch['stages'] != n:
                f.setdefault('conflict', []).append('число спецучастков: %s против S5 %s' % (sch['stages'], n))
            elif not sch.get('stages'):
                sch['stages'] = n
        if o.get('stage_km'):
            if sch.get('stage_km') and abs(sch['stage_km'] - o['stage_km']) > 1:
                f.setdefault('conflict', []).append('длина спецучастков: %s км против S5 %s км' % (sch['stage_km'], o['stage_km']))
            elif not sch.get('stage_km'):
                sch['stage_km'] = o['stage_km']
        if o.get('total_km'):
            route['total_km_de'] = o['total_km']
            tk = route.get('total_km')
            if not tk:
                route['total_km'] = o['total_km']
            elif isinstance(tk, dict) and tk.get('min') and not (tk['min'] * 0.9 <= o['total_km'] <= tk['max'] * 1.1):
                f.setdefault('conflict', []).append('весь путь: S2 от %s до %s км (с путём сбора, по городу старта) против S5 %s км (что входит — в источнике не сказано)' % (tk['min'], tk['max'], o['total_km']))
        if o.get('stage_list'):
            route['stages'] = o['stage_list']
            days = []
            for st in o['stage_list']:
                if st.get('day') and st['day'] not in days: days.append(st['day'])
            sch['stage_days'] = days
            first = o['stage_list'][0]
            sch['first_stage'] = {'day': first.get('day'), 'start_time': first.get('start_time'), 'name': first.get('name')}
            night = [st for st in o['stage_list'] if st.get('start_time') and (st['start_time'] >= '20:00' or st['start_time'] < '06:00')]
            sch['night'] = bool(night); sch['night_stages'] = len(night)
        if o.get('surface'): route['surface'] = o['surface']
        route.setdefault('finish', 'Monaco')
        f['route'] = route
        f['src']['route'] = (f['src'].get('route', '') + '+S5').strip('+')
        f['src']['schedule'] = (f['src'].get('schedule', '') + '+S5').strip('+')
        res = f['result']
        if o.get('top'):
            if res.get('winner') and not any(tok in res['winner'] for tok in o['top'][0]['driver'].replace(' senior', '').split()[-1:]):
                f.setdefault('conflict', []).append('победитель: %s против S5 %s' % (res['winner'], o['top'][0]['driver']))
            if not res.get('top10'): res['top10'] = o['top']
        gk = 3500.0
        if o.get('total_km') and not any('в игре 3500 км' in x for x in f['diff']) and abs(o['total_km'] - gk) / gk > 0.1:
            f['diff'].append('в игре 3500 км, в истории весь путь %s км, из них спецучастки %s км' % (o['total_km'], o.get('stage_km')))
    # Кубок дам (выборка) из общей немецкой статьи
    DAMES = {1937: ('Greta Molander', None, 'Plymouth'), 1952: ('Greta Molander', 'Helga Lundberg', 'Saab 92'), 1965: ('Pat Moss-Carlsson', 'Elisabeth Nyström', 'Saab 96'),
             1992: ('Isolde Holderied', 'Dagmar Lohmann', 'Mitsubishi Galant VR-4'), 1993: ('Isolde Holderied', 'Tina Thörner', 'Mitsubishi Galant VR-4'), 1994: ('Isolde Holderied', 'Tina Thörner', 'Mitsubishi Lancer RS'),
             1995: ('Isolde Holderied', 'Tina Thörner', 'Mitsubishi Lancer Evo II'), 1997: ('Isolde Holderied', 'Catherine François', 'Toyota Celica GT-Four'), 1999: ('Isolde Holderied', 'Catherine François', 'Toyota Corolla WRC')}
    S = r5.src('de', 'Rallye Monte Carlo')
    for y, (a, b, car) in DAMES.items():
        k = 'mcrally-%d' % y
        if k in facts and facts[k].get('held'):
            facts[k]['sources']['S6'] = S
            facts[k]['prizes'].append({'name': 'Coupe des Dames (Damenwertung)', 'to': a + (' / ' + b if b else ''), 'car': car, 'by': None, 'src': 'S6'})
    k = 'x51007-1911'
    facts[k]['sources']['S6'] = S
    facts[k].setdefault('conflict', []).append('1911: S1 — 23 машины из 11 мест; S6 — 20 участников стартовали 21 января 1911 года из Женевы, Парижа, Булони-сюр-Мер, Берлина, Вены и Брюсселя')
    facts[k]['route']['start_cities_s6'] = ['Genf', 'Paris', 'Boulogne-sur-Mer', 'Berlin', 'Wien', 'Brüssel']
    facts[k]['date'] = {'from': '1911-01-21', 'to': None, 'note': 'день старта по S6; день финиша в источниках не назван'}
    facts[k]['src']['date'] = 'S6'

def apply_pl(facts):
    """Польские статьи года «Rajd Monte Carlo ГГГГ»: дни, число экипажей на старте и финише, первая десятка, этап чемпионата Европы."""
    from datetime import date
    for key, f in facts.items():
        if f.get('held') is False: continue
        y = int(key.split('-')[1]); title = 'Rajd Monte Carlo %d' % y
        if not r5.have('pl', title): continue
        o = mc_pl.parse(y)
        if not o: continue
        f['sources']['S7'] = r5.src('pl', title)
        if o.get('dates'):
            d2 = {'from': o['dates'][0], 'to': o['dates'][1]}
            d = f.get('date')
            if d and d.get('from') and d.get('to') and (d['from'], d['to']) != (d2['from'], d2['to']):
                f.setdefault('conflict', []).append('date: %s…%s против S7 %s…%s' % (d['from'], d['to'], d2['from'], d2['to']))
            elif not d or not d.get('to'):
                if d and d.get('from') and d['from'] != d2['from']:
                    f.setdefault('conflict', []).append('день старта: %s против S7 %s' % (d['from'], d2['from']))
                f['date'] = d2; f['src']['date'] = 'S7'
                a = date(*map(int, d2['from'].split('-'))); b = date(*map(int, d2['to'].split('-')))
                f['schedule']['days'] = (b - a).days + 1
        res = f['result']
        for k_pl, k in (('starters', 'starters'), ('finishers', 'classified')):
            if o.get(k_pl, '').isdigit():
                v = int(o[k_pl])
                if res.get(k) and res[k] != v: f.setdefault('conflict', []).append('%s: %s против S7 %s' % (k, res[k], v))
                elif not res.get(k): res[k] = v; f['src']['result'] = (f['src'].get('result', '') + '+S7').strip('+')
        if o.get('top'):
            w = o['top'][0]
            if res.get('winner') and w.get('driver') and w['driver'].split()[-1] not in res['winner']:
                f.setdefault('conflict', []).append('победитель: %s против S7 %s' % (res['winner'], w['driver']))
            kind = o.get('result_kind')
            if not res.get('top10'):
                res['top10_pl'] = o['top']
                res['top10_pl_unit'] = {'points': 'очки (столбец «Punkty»; меньше — лучше)', 'time': 'время (столбец «Czas»; что именно суммировалось, источник не говорит)'}.get(kind)
            sure_time = kind == 'time' and y >= 1966       # с 1966 года в таблице — полное время (часы:минуты:секунды)
            if w.get('result'):
                if sure_time and not res.get('time'):
                    res['time'] = w['result']; res['time_note'] = 'по польской таблице (S7), столбец «Czas»'
                elif kind == 'time':
                    res['result_pl'] = w['result']
                    res['result_pl_note'] = 'итог победителя в польской таблице (S7), столбец «Czas»; на полное время в пути не похоже (вероятно, штраф или сумма испытаний) — единица в источнике не названа'
                elif kind == 'points':
                    res['points'] = w['result']
            if kind and not f['rules'].get('winner_by'):
                if kind == 'points' or sure_time:
                    f['rules']['winner_by'] = 'penalty-points' if kind == 'points' else 'time'
                    f['rules']['winner_by_src_note'] = 'по виду итоговой таблицы S7: ' + ('итог в очках, победитель — с наименьшим числом' if kind == 'points' else 'итог — время')
                    f['src']['rules'] = (f['src'].get('rules', '') + '+S7').strip('+')
                else:
                    f['rules']['winner_by_hint'] = 'в таблице S7 итог записан в столбце «Czas» (время), но величины малы (минуты) — способ зачёта года не установлен'
        if o.get('erc_round') and 1953 <= y <= 1972:
            ch = f['rules'].get('championship') or ''
            f['rules']['championship'] = (ch + '; ' if ch else '') + 'Rajdowe Mistrzostwa Europy %d, этап %s (S7)' % (y, o['erc_round'])
        if o.get('surface'): (f.get('route') or {}).setdefault('surface', o['surface'])
        for k_pl, k in (('stages', 'stages'), ('stage_km', 'stage_km')):
            v = o.get(k_pl, '').replace(',', '.')
            try: v = float(v)
            except ValueError: v = None
            if v and not f['schedule'].get(k): f['schedule'][k] = int(v) if k == 'stages' else v

if __name__ == '__main__':
    main()
