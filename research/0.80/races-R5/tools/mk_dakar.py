#!/usr/bin/env python3
"""Факты для ралли Париж — Дакар 1979–1999 → facts/dakar.json.
Источники: fr «Rallye Dakar ГГГГ» (этапы, зачёт автомобилей), en «1979 Paris–Dakar Rally», en «Dakar Rally» (список победителей)."""
import re, json, os, sys
from datetime import date
import r5, mc_fr
wk = r5.wk
MON = mc_fr.MON

def cl(v):
    v = re.sub(r'<ref[^>]*/>|<ref[^>]*>.*?</ref>', '', v or '', flags=re.S)
    v = re.sub(r'\{\{[Dd]ate-?\|([^{}]*)\}\}', lambda m: ' '.join(x for x in m.group(1).split('|') if x and 'en sport' not in x and '=' not in x), v)
    v = re.sub(r'\{\{ill\|([^|}]*)[^}]*\}\}', r'\1', v)
    v = re.sub(r'\{\{(?:lien|Lien)\|(?:[a-z]+=[^|}]*\|)*([^|}=]+)(?:\|[^}]*)?\}\}', r'\1', v)
    v = re.sub(r'\{\{(?:Nombre|nombre|unité|Unité|nobr)\|([^{}|]*)\|?([^{}|]*)[^{}]*\}\}', r'\1 \2', v)
    v = re.sub(r'\{\{(\d+)(?:re|er|e|ème)(?:\|([^{}]*))?\}\}', lambda m: m.group(1) + 'e' + (' ' + m.group(2) if m.group(2) else ''), v)
    v = re.sub(r'\{\{(?:drapeau|flagicon|Bandiera|pays)\|[^{}]*\}\}', '', v, flags=re.I)
    v = re.sub(r'\{\{[A-Z]{3}(?:[ -][^{}|]*)?\}\}', '', v)
    v = re.sub(r'\{\{flagathlete\|((?:\[\[[^\]]*\]\]|[^{}|])*)\|[^{}]*\}\}', r'\1', v)
    v = re.sub(r'\{\{abréviation discrète\|([^{}|]*)\|[^{}]*\}\}', r'\1', v)
    v = re.sub(r'\{\{nowrap\|([^{}]*)\}\}', r'\1', v)
    v = re.sub(r'\{\{[^{}]*\}\}', '', v)
    v = re.sub(r'</?center>', '', v)
    v = re.sub(r"(?i)\b(?:align|colspan|rowspan|style|bgcolor|width|scope|class)\s*=\s*(?:\"[^\"]*\"|[^\s|]+)\s*\|?", '', v)
    return re.sub(r'\s+', ' ', wk.plain(v).replace('\xa0', ' ')).strip(' ;|')

def fr_dates(s):
    s = cl(s)
    m = re.search(r'(\d+)(?:er)?\s+(\w+)\s+(\d{4})\D+?(\d+)(?:er)?\s+(\w+)\s+(\d{4})', s)
    if m and MON.get(m.group(2).lower()) and MON.get(m.group(5).lower()):
        return ('%s-%02d-%02d' % (m.group(3), MON[m.group(2).lower()], int(m.group(1))), '%s-%02d-%02d' % (m.group(6), MON[m.group(5).lower()], int(m.group(4))))
    return None

def rows(tbl):
    out = []
    for blk in re.split(r'\n\|-[^\n]*', tbl):
        cells = []
        for line in blk.strip().split('\n'):
            if line.startswith('|}') or line.startswith('{|') or line.startswith('|+'):
                continue
            if line.startswith('!') or line.startswith('|'):
                for c in re.split(r'\|\||!!', line[1:]):
                    cells.append(c)
            elif cells:
                cells[-1] += ' ' + line
        if cells:
            out.append(cells)
    return out

def stages(t):
    s = r5.section(t, 'Étapes|Parcours|Les étapes')
    i = s.find('{|')
    if i < 0:
        return []
    j = s.find('\n|}', i)
    out = []
    last_no = None
    for r in rows(s[i:j]):
        c = [cl(x) for x in r]
        if not c or c[0].lower().startswith(('étape', 'n°', 'date')) or 'scope=' in ' '.join(c) or c[0] in ('Motos', 'Autos'):
            continue
        raw = ' '.join(c)
        if re.search(r'[Tt]ransport|[Rr]epos|[Tt]raversée|[Tt]ransfert', raw) and len([x for x in c if x]) <= 3:
            out.append({'rest_or_transfer': raw}); continue
        # строка может начинаться с номера этапа или (при rowspan) сразу с даты
        if re.match(r'^\d+\w?$', c[0]) or c[0] == '' or c[0].lower() in ('prologue', 'p'):
            no = c[0] or None; rest = c[1:]
        else:
            no = last_no; rest = c
        if len(rest) < 3:
            continue
        last_no = no or last_no
        km = rest[3] if len(rest) > 3 else ''
        extra = rest[4:] if len(rest) > 4 else []
        out.append({'stage': no, 'date': rest[0], 'from': rest[1], 'to': rest[2], 'km': km or None, **({'more': [e for e in extra if e]} if any(extra) else {})})
    return out

def autos(t):
    for nm in ('Autos', 'Auto', 'Voitures', 'Autos/Camions', 'Classement autos', 'Classement Auto'):
        s = r5.section(t, nm)
        if s:
            break
    else:
        return None, []
    head = cl(s.split('{|')[0])
    i = s.find('{|'); j = s.find('\n|}', i)
    top = []; col = None
    HK = (('n°', 'no'), ('numéro', 'no'), ('copilote', 'codriver'), ('co-pilote', 'codriver'), ('pilote', 'driver'), ('équipage', 'driver'), ('equipage', 'driver'), ('marque', 'car'), ('constructeur', 'car'),
          ('véhicule', 'car'), ('vehicule', 'car'), ('voiture', 'car'), ('auto', 'car'), ('équipe', 'team'), ('temps', 'time'), ('écart', 'gap'), ('ecart', 'gap'), ('pays', None), ('pos', 'pos'), ('place', 'pos'), ('rang', 'pos'), ('no.', 'pos'))
    for r in rows(s[i:j] if i >= 0 else ''):
        c = [cl(re.sub(r'<br\s*/?>', ' / ', x)) for x in r]
        low = [x.lower() for x in c]
        if col is None and len(c) >= 3 and any(x.startswith(('pilote', 'équipage', 'equipage')) for x in low):
            col = []
            for x in low:
                k = '?'
                for pref, key in HK:
                    if x.startswith(pref): k = key; break
                col.append(k)
            if 'pos' not in col: col[0] = 'pos'
            continue
        if not c or not re.match(r"^'*\d+'*\.?$", c[0]) or len(c) < 3:
            continue
        cc = col or ['pos', 'driver', 'car']
        e = {}
        for k, v in zip(cc, c):
            if k and k != '?' and v: e[k] = v.strip("'")
        if 'driver' not in e: continue
        crew = re.sub(r'(\s*/\s*)+', ' / ', e['driver']).strip(' /')
        if e.get('codriver'): crew += ' / ' + e['codriver']
        o = {'pos': int(re.sub(r'\D', '', e.get('pos', c[0]))), 'crew': crew, 'car': e.get('car')}
        for k in ('no', 'team', 'time', 'gap'):
            if e.get(k): o[k] = e[k]
        top.append(o)
    return head, top

def en_winners():
    t = r5.get('en', 'Dakar Rally')
    s = r5.section(t, 'Cars, bikes and trucks')
    out = {}
    for blk in re.split(r'\n\|-[^\n]*', s):
        m = re.match(r"\s*!\s*\[\[[^\]|]*\|(\d{4})\]\]", blk)
        if not m:
            continue
        cells = [x for x in blk.strip().split('\n')[1:]]
        cells = [cl(re.sub(r'<br\s*/?>', ' / ', c[1:])) for c in cells if c.startswith('|')]
        if len(cells) >= 3:
            out[int(m.group(1))] = {'route': cells[0], 'crew': cells[1], 'car': cells[2], 'bike': cells[3:5], 'truck': cells[5:7]}
    return out

def main():
    EW = en_winners()
    S_EN = r5.src('en', 'Dakar Rally')
    facts = {}
    for g in r5.games():
        if g['id'] != 'dakar':
            continue
        y = int(g['year']); key = g['key']
        title = 'Rallye Dakar %d' % y
        t = r5.get('fr', title) if (('fr', title) in r5._oldidx() or os.environ.get('NET') or y <= int(os.environ.get('MAXY', '1999'))) else ''
        f = {'sources': {'S1': S_EN}, 'src': {}, 'diff': [], 'notes': []}
        ew = EW.get(y)
        if not t and not ew:
            continue
        f['held'] = True; f['src']['held'] = 'S1'
        res = {'winner': None, 'car': None, 'time': None, 'avg_kmh': None, 'starters': None, 'classified': None, 'pole': None, 'fastest_lap': None}
        if ew:
            res['winner'] = ew['crew']; res['car'] = ew['car']; res['route_en'] = ew['route']; f['src']['result'] = 'S1'
        route = None; d = None; name = {'orig': None, 'ru': None}
        sch = {'days': None, 'stages': None, 'night': None, 'driver_changes': None, 'notes': None}
        if t:
            f['sources']['S2'] = r5.src('fr', title)
            ib = wk.infobox(t)
            name['orig'] = cl(ib.get('titre', '')) or None
            name['edition'] = cl(ib.get('édition', '')) or None
            dd = fr_dates(ib.get('date', ''))
            if dd: d = {'from': dd[0], 'to': dd[1]}; f['src']['date'] = 'S2'
            st = stages(t)
            if st:
                real = [s for s in st if 'from' in s]
                total = 0
                for s in real:
                    m = re.match(r'^([\d\s.]+)', (s.get('km') or '').replace(' ', ' '))
                    if m and m.group(1).strip():
                        try: total += int(re.sub(r'[\s.]', '', m.group(1)))
                        except ValueError: pass
                route = {'stages': st, 'start': real[0]['from'] if real else None, 'finish': real[-1]['to'] if real else None,
                         'sum_of_listed_stage_km': total or None, 'total_km': None}
                sch['stages'] = len(real); f['src']['route'] = 'S2'; f['src']['schedule'] = 'S2'
            for k in ('distance', "nombre d'épreuves", "nombre d'étapes", 'participants'):
                if ib.get(k, '').strip():
                    v = cl(ib[k])
                    if k == 'distance':
                        route = route or {}; route['total_km_text'] = v
                        m = re.match(r'([\d\s]+)\s*km', v)
                        if m: route['total_km'] = int(m.group(1).replace(' ', ''))
                    elif k == 'participants': res['participants_text'] = v
                    else: sch['notes'] = v
            head, top = autos(t)
            if top:
                if res['winner'] and top[0]['crew'].split(' / ')[0].split()[-1].lower() not in res['winner'].lower():
                    f.setdefault('conflict', []).append('победитель (авто): S1 %s, S2 %s' % (res['winner'], top[0]['crew']))
                if not res['winner']: res['winner'] = top[0]['crew']; res['car'] = top[0]['car']
                res['time'] = top[0].get('time'); res['top_cars'] = top[:10]
                f['src']['result'] = 'S1+S2' if ew else 'S2'
            if head:
                res['cars_note'] = head
                m = re.search(r'(\d+) des (\d+) (?:voitures|autos)', head) or re.search(r"(\d+) autos? à l'arrivée sur (\d+)", head)
                if m: res['classified'] = int(m.group(1)); res['starters'] = int(m.group(2)); res['starters_note'] = 'только автомобили'
            intro = cl(t[t.find("'''"):t.find('\n==')])[:1500]
            f['intro_fr'] = None
            m = re.search(r'[Ll]a (?:première|1re) (?:féminine|femme)|Coupe des dames', t)
            lad = [cl(x.group(0))[:250] for x in re.finditer(r'[^.\n|]*(?:Coupe des dames|féminine\))[^.\n|]*', t)]
            f['prizes'] = [{'name': 'Coupe des dames / первая женщина', 'text': x, 'src': 'S2'} for x in lad[:2]]
            img = cl(ib.get('image', ''))
            if 'route' in img.lower() or 'parcours' in img.lower() or 'map' in img.lower():
                f['map'] = 'File:' + ib['image'].strip()
        if not d and route and route.get('stages'):
            real = [x for x in route['stages'] if 'from' in x]
            def sd(txt):
                m = re.search(r'(\d+)(?:er)?\s+(\w+)', txt or '')
                if not m or m.group(2).lower() not in MON: return None
                mo = MON[m.group(2).lower()]
                return '%d-%02d-%02d' % (y - 1 if mo >= 11 else y, mo, int(m.group(1)))
            a0, b0 = sd(real[0]['date']), sd(real[-1]['date'])
            if a0 and b0:
                d = {'from': a0, 'to': b0}; f['src']['date'] = 'S2'; d['note'] = 'по датам первого и последнего этапов в таблице'
        if d:
            a = date(*map(int, d['from'].split('-'))); b = date(*map(int, d['to'].split('-')))
            sch['days'] = (b - a).days + 1
        f['name'] = name; f['date'] = d; f['venue'] = None; f['route'] = route
        f['format'] = 'rally-raid'
        f['start'] = {'type': None, 'first_time': None, 'interval': None}
        f['schedule'] = sch
        f['rules'] = {'winner_by': None, 'formula': None, 'classes': None, 'championship': None, 'points': None, 'team_scoring': None}
        f.setdefault('prizes', [])
        if ew and y >= 1980:
            if len(ew.get('bike', [])) == 2 and ew['bike'][0]: f['prizes'].append({'name': 'зачёт мотоциклов', 'to': ew['bike'][0], 'car': ew['bike'][1], 'by': None, 'src': 'S1'})
            if len(ew.get('truck', [])) == 2 and ew['truck'][0]: f['prizes'].append({'name': 'зачёт грузовиков', 'to': ew['truck'][0], 'car': ew['truck'][1], 'by': None, 'src': 'S1'})
            f['rules']['classes'] = ['автомобили', 'мотоциклы', 'грузовики']
            f['rules']['winner_by_note'] = 'раздельные зачёты автомобилей, мотоциклов и грузовиков (S1); паспорт — по зачёту автомобилей'
            f['src']['rules'] = 'S1'
        if res.get('top_cars') and any(x.get('time') for x in res['top_cars']):
            f['rules']['winner_by'] = 'time'; f['src']['rules'] = 'S2'
        elif y >= 1980:
            f['rules']['winner_by'] = 'time'
            f['rules']['winner_by_note'] = (f['rules'].get('winner_by_note') or '') + '; способ зачёта — по общему описанию (S1: зачётные участки — хронометрируемые спецучастки); в таблице итогов этого года времени нет'
        f['result'] = res; f['weather'] = None
        gm = int(g['game_month']); gk = float(g['km'])
        if d and int(d['from'][5:7]) != gm and int(d['to'][5:7]) != gm:
            f['diff'].append('в игре месяц %d, в истории %s — %s' % (gm, d['from'], d['to']))
        if d and d['from'][:4] != str(y):
            f['diff'].append('старт дан в предыдущем году: %s' % d['from'])
        if route and route.get('total_km') and abs(route['total_km'] - gk) / gk > 0.1:
            f['diff'].append('в игре %d км, в истории %s' % (gk, route.get('total_km_text')))
        if route and route.get('start') and 'Paris' not in route['start']:
            f['diff'].append('в игре «Париж — Дакар», в %d году старт — %s, финиш — %s' % (y, route['start'], route['finish']))
        elif route and route.get('finish') and 'Dakar' not in route['finish']:
            f['diff'].append('в игре «Париж — Дакар», в %d году финиш — %s' % (y, route['finish']))
        if g['winner_in_game'] and res['winner']:
            pass
        facts[key] = f
    # --- 1979: прочитано в en и fr
    k = 'dakar-1979'
    if k in facts:
        f = facts[k]
        f['sources']['S3'] = r5.src('en', '1979 Paris–Dakar Rally')
        f['rules'].update(winner_by='time', classes=None)
        f['rules']['winner_by_note'] = 'один общий зачёт для мотоциклов, автомобилей и грузовиков; раздельные зачёты — со следующих гонок (S3, S2)'
        f['src']['rules'] = 'S3'
        f['result'].update(starters=182, classified=74)
        f['result']['starters_note'] = '182 экипажа: 80 автомобилей, 90 мотоциклов, 12 грузовиков; на финише 74 (S2, S3)'
        f['result']['overall_winner'] = 'Cyril Neveu (Yamaha XT500, мотоцикл)'
        f['result']['best_car_overall_pos'] = 4
        f['diff'].append('в игре победитель — Ален Женестье (Range Rover); в истории общий зачёт выиграл мотоциклист Сирил Невё (Yamaha), экипаж Женестье — лучший из автомобилей, 4-е место в общем зачёте')
        f['prizes'].append({'name': 'Coupe des dames', 'to': 'Martine de Cortanze (мотоцикл), 19-е место в общем зачёте', 'src': 'S2'})
        f['start'] = {'type': None, 'first_time': None, 'interval': None, 'place': 'Place du Trocadéro, Paris'}
        f['src']['start'] = 'S3'
    for key, f in facts.items():
        f.pop('intro_fr', None)
        if not f.get('notes'): f.pop('notes', None)
    json.dump(facts, open(os.path.join(r5.HERE, 'facts', 'dakar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(facts), 'dakar facts')
    for k, f in facts.items():
        r = f['result']; ro = f.get('route') or {}
        print(k, f['date'], '|', r['winner'], '|', r['car'], '|', r.get('starters'), r.get('classified'), '| st', f['schedule']['stages'], ro.get('start'), '→', ro.get('finish'), ro.get('sum_of_listed_stage_km'), ro.get('total_km'), '|', len(f['diff']))

if __name__ == '__main__':
    main()
