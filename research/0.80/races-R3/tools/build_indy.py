#!/usr/bin/env python3
"""Паспорта «Индианаполиса 500» из статей года (en) и списка победителей. Только кэш, сеть не трогает."""
import re, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import indy, wt, common as C
import wk

WIN_LIST = 'List of Indianapolis 500 winners'
PTS = 'List of American Championship car racing point scoring systems'
IMS = 'Indianapolis Motor Speedway'

def winners_list():
    t = indy.cached('en', WIN_LIST)
    out = {}
    if not t: return out
    for tb in wt.tables(t):
        if len(tb['rows']) > 80 and tb['header'] and tb['header'][0] == 'Year':
            for r in tb['rows']:
                c = [wk.plain(x) for x in r]
                m = re.match(r'(\d{4})', c[0])
                if not m or len(c) < 14: continue
                y = int(m.group(1))
                drv = re.findall(r'sortname\|([^|}]+)\|([^|}]+)', r[2] + ' ' + (r[3] if r[3] != r[2] else ''))
                names = []
                for d in drv:
                    n = ' '.join(d)
                    if n not in names: names.append(n)
                name = ' / '.join(names) if names else None
                c[1] = re.sub(r'\{\{(?:Date table sorting|dts)\|([^}]*)\}\}', r'\1', c[1])
                if y in out and name and name not in out[y]['driver']:
                    out[y]['driver'] = out[y]['driver'] + ' / ' + name; out[y]['co_winner_row'] = c[5:8]
                    continue
                out[y] = {'rain': '*' in c[0], 'date': c[1], 'driver': name, 'no': c[4], 'team': c[5], 'car': c[6], 'tire': re.sub(r'\{\{tire\|(.*?)\}\}', r'\1', c[7]),
                          'laps': c[8], 'mi': c[9], 'time': c[11], 'mph': c[12], 'kmh': c[13]}
    return out

def points(y):
    """Схема очков национального чемпионата для 500 миль (по статье о системах очков)."""
    if y < 1916 or 1917 <= y <= 1919: return None, 'очки национального чемпионата в этом году не начислялись (AAA вела зачёт по очкам в 1905, 1916 и с 1920 года)'
    if y == 1916: return '900-470-240-130-80-50-40-30-25-20 (шкала AAA 1916 года для гонки на 300 миль; очки только тем, кто на ходу к финишу)', None
    if y <= 1929: return '1000-520-270-140-90-60-50-40-35-30 (AAA 1920–1929, 500 миль: 2 очка за милю победителю; первым десяти, кто на ходу к финишу)', None
    if y <= 1936: return '600-450-400-350-300-250-200-150-100-50 (AAA 1930–1936, 500 миль: 1,2 очка за милю победителю)', None
    if y <= 1941: return '1000-825-675-550-450-375-325-275-225-175-125-75 (AAA 1937–1941, 500 миль; первым двенадцати, прошедшим не меньше половины дистанции)', None
    if y <= 1977: return '1000-800-700-600-500-400-300-250-200-150-100-50 (AAA 1946–1955 и USAC 1956–1977, 500 миль; очки делятся между сменщиками по доле дистанции)', None
    if y <= 1980: return '1000-800-700-600-500-400-300-250-200-150-100-50, далее 13–16-е места — 25, 17–20-е — 20, 21–24-е — 15, 25–28-е — 10, с 29-го — 5 (USAC/CART 1978–1980, 500 миль)', None
    if y <= 1995:
        s = 'USAC Gold Crown 1981–1995: 1000-800-700-600-500-400-300-250-200-150-100-50, 13–16-е — 25, 17–20-е — 20, 21–24-е — 15, 25–28-е — 10, с 29-го — 5'
        if y >= 1983: s += '; CART 1983–2003: 20-16-14-12-10-8-6-5-4-3-2-1, +1 за поул, +1 за наибольшее число кругов в лидерах'
        return s, None
    if y <= 1997: return 'IRL 1996–1997: 35-33-32-31-30-…, минус очко за место до 33-го (2 очка)' + ('; в 1996 году сумма очков умножалась на число гонок, в которых гонщик стартовал' if y == 1996 else '; в 1997 году 34-е и 35-е места — по 1 очку, +2 за поул, +1 за наибольшее число кругов в лидерах'), None
    return 'IRL 1998–2003: 50-40-35-32-30-28-26-24-22-20-19-18-17-16-15-14-13-12-11-10-9-8-7-6-5-4-3-2-1-1-1-1-1; +2 за наибольшее число кругов в лидерах, +3/2/1 за первые три места в квалификации', None

def clean_driver(s):
    s = re.sub(r'\{\{.*?\}\}', '', s or '')
    s = re.sub(r'^(USA|United States|GBR|FRA|ITA|BRA|NED|CAN|COL|SWE|AUS|GER|BEL|ARG|MEX|United Kingdom|France|Italy|Brazil|Netherlands|Canada|Colombia|Sweden|Australia)\s+', '', s.strip())
    return s.strip(' ;')

def hms_ok(s):
    return bool(re.match(r'^\d+:\d\d:\d\d(\.\d+)?$', s or ''))

def build(row, WL, extra):
    y = int(row['year']); p = C.base(row)
    title = '%d Indianapolis 500' % y
    t = indy.cached('en', title)
    S = p['sources']
    wl = WL.get(y)
    if wl: S['S2'] = C.src('en', WIN_LIST)
    S['S3'] = C.src('en', IMS)
    p['held'] = True
    p['format'] = 'oval'
    v = p['venue']
    v.update({'name': 'Indianapolis Motor Speedway', 'place': 'Speedway, Indiana', 'country': 'US', 'lap_km': 4.023, 'direction': 'counterclockwise'})
    v['variant'] = extra['variant'](y)
    p['src']['venue'] = 'S3' + ('+S1' if t else '+S2')
    a = None
    if t:
        a = indy.parse(y, t); S['S1'] = C.src('en', title)
        ib = a['ib']
        p['name']['orig'] = (a['bold'][0] if a['bold'] else None) or ib.get('race_name')
        p['name']['short'] = ib.get('race_name')
        p['date']['from'], p['date']['to'] = a['date']
        p['src']['date'] = 'S1'; p['src']['name'] = 'S1'
    elif wl:
        d = indy.dates(wl['date'], y); p['date']['from'], p['date']['to'] = d; p['src']['date'] = 'S2'
    # результат
    r = p['result']
    if wl:
        r['winner'] = wl['driver']; r['car'] = wl['car']; r['time'] = wl['time'] if hms_ok(wl['time']) else None
        try: r['avg_kmh'] = float(wl['kmh'])
        except Exception: pass
        r['avg_mph'] = float(wl['mph']) if re.match(r'^[\d.]+$', wl['mph']) else None
        r['entrant'] = wl['team']; r['number'] = wl['no']; r['tire'] = wl['tire']
        try:
            v['laps'] = int(wl['laps']); v['dist_km'] = round(int(wl['laps']) * 2.5 * C.MI, 1)
        except Exception: pass
        p['src']['result'] = 'S2' + ('+S1' if t else '')
    if a:
        ib = a['ib']
        if not r['winner']: r['winner'] = ib.get('winner')
        if ib.get('winner') and r['winner'] and wk.plain(ib['winner']).split()[-1] not in r['winner'] and not any(x in ib['winner'] for x in r['winner'].split()):
            p['diff'].append('conflict: победитель в статье года — %s, в списке победителей — %s' % (ib['winner'], r['winner']))
        if not r['time'] and ib.get('time'): r['time'] = ib['time']
        if ib.get('time') and r['time'] and wl:
            a_t = ib['time'].split('.')[0]; b_t = r['time'].split('.')[0]
            if a_t != b_t and re.match(r'^\d+:\d\d:\d\d', ib['time']): r['time_conflict'] = {'S1': ib['time'], 'S2': wl['time']}
        mph = indy.num(ib.get('mph', ''))
        if mph and not r.get('avg_mph'): r['avg_mph'] = mph; r['avg_kmh'] = round(mph * C.MI, 3)
        if mph and r.get('avg_mph') and abs(mph - r['avg_mph']) > 0.01: r['avg_conflict'] = {'S1_mph': mph, 'S2_mph': r['avg_mph']}
        pole = ib.get('pole'); r['pole'] = re.sub(r'\s*\(.*?\)', '', pole).strip() if pole else None
        ps = indy.num(ib.get('pole_speed', '')) if re.search(r'\d', ib.get('pole_speed', '')) else None
        if ps: r['pole_mph'] = ps
        elif ib.get('pole_speed'): r['pole_note'] = ib['pole_speed']
        for k_ib, k in (('leader', 'most_laps_led'), ('fastest_qualifier', 'fastest_qualifier'), ('fast_qual', 'fastest_qualifier'), ('fastest', 'fastest_qualifier'), ('rookie', 'rookie_of_year'), ('ridingmechanic', 'riding_mechanic'), ('chiefmechanic', 'chief_mechanic'), ('attendance', 'attendance')):
            if ib.get(k_ib): r[k] = ib[k_ib]
        b = a.get('box')
        if b:
            r['starters'] = b['n']; r['classified'] = b['running']
            if v['laps'] is None: v['laps'] = b['winner_laps']; v['dist_km'] = round(b['winner_laps'] * 2.5 * C.MI, 1)
            elif b['winner_laps'] and b['winner_laps'] != v['laps']: p['diff'].append('conflict: кругов победителя в таблице статьи года — %d, в списке победителей — %d' % (b['winner_laps'], v['laps']))
            w = a.get('w') or {}
            car1 = None
            if w.get('chassis') or w.get('engine'):
                car1 = ' / '.join(x for x in (w.get('chassis'), w.get('engine')) if x)
            elif w.get('constructor'): car1 = w['constructor']
            if car1: r['car_box'] = car1
            if not r['car'] and car1: r['car'] = car1
            relief = [x for x in b['rows'] if re.search(r'\(.*(Laps?|laps?|relieved|Relief)', x[1] or '') or ';' in (x[1] or '')]
            p['schedule']['driver_changes'] = ('сменщики разрешены; машин со сменными гонщиками в итоговой таблице: %d' % len(relief)) if relief else None
        # старт
        p['start'] = {'type': 'rolling', 'first_time': None, 'interval': None, 'pace_car': ib.get('pace_car'), 'pace_driver': ib.get('pace_driver'), 'starter': ib.get('starter')}
        p['src']['start'] = 'S1'
        # расписание
        d0, d1 = a['date']
        days = None
        if d0 and d1:
            days = int(d1[8:]) - int(d0[8:]) + 1
        tt = [h for h in a['heads'] if re.search(r'(Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday).*(time trials|qualif|Pole Day|Bump Day)', h, re.I)]
        p['schedule'].update({'days': days, 'stages': None, 'night': False})
        if tt: p['schedule']['notes'] = 'квалификация (по заголовкам статьи): ' + '; '.join(tt)
        p['src']['schedule'] = 'S1'
        # чемпионат
        ch = ib.get('sanction')
        p['rules']['championship'] = '; '.join(a['champ_lead']) if a['champ_lead'] else None
        p['rules']['sanction'] = ch
        p['src']['rules'] = 'S1'
    else:
        p['start'] = {'type': None, 'first_time': None, 'interval': None}
    p['rules']['winner_by'] = 'time'
    pts, note = points(y)
    if indy.cached('en', PTS):
        S['S4'] = C.src('en', PTS)
        p['rules']['points'] = pts if pts else None
        if note: p['rules']['points_note'] = note
        p['src']['rules.points'] = 'S4'
    extra['apply'](p, y, a, t)
    C.diff_month(p)
    C.diff_km(p, 0.01)
    gw = p['game']['winner']
    if gw and r['winner']:
        pass  # сверка победителя — в extra (имена в игре по-русски)
    return p

if __name__ == '__main__':
    WL = winners_list()
    print(len(WL), WL.get(1911), WL.get(1973), WL.get(1999))
