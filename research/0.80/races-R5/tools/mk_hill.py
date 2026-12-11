#!/usr/bin/env python3
"""Факты для подъёмов на холм: shelsley, ventoux, turbie, klausen, semmering → facts/hill.json.
Таблицы победителей переписаны из статей (ссылки — в sources), Мон-Ванту разбирается скриптом."""
import re, json, os
import r5
wk = r5.wk
MONTH = {m: i + 1 for i, m in enumerate('January February March April May June July August September October November December'.split())}

def base(g):
    return {'sources': {}, 'src': {}, 'diff': [], 'held': None, 'name': None, 'date': None, 'venue': None, 'route': None, 'format': 'hillclimb',
            'start': {'type': None, 'first_time': None, 'interval': None},
            'schedule': {'days': None, 'stages': None, 'night': None, 'driver_changes': None, 'notes': None},
            'rules': {'winner_by': None, 'formula': None, 'classes': None, 'championship': None, 'points': None, 'team_scoring': None},
            'prizes': [], 'result': {'winner': None, 'car': None, 'time': None, 'avg_kmh': None, 'starters': None, 'classified': None, 'pole': None, 'fastest_lap': None},
            'weather': None, 'not_applicable': ['schedule.stages', 'rules.points', 'rules.team_scoring', 'rules.championship']}

def iso(y, s):
    m = re.match(r'(\d+)\s+(\w+)', s or '')
    if m and m.group(2) in MONTH:
        return '%d-%02d-%02d' % (y, MONTH[m.group(2)], int(m.group(1)))
    m = re.match(r'^(\w+)$', s or '')
    if m and m.group(1) in MONTH:
        return '%d-%02d' % (y, MONTH[m.group(1)])
    return None

# ---------------- Shelsley Walsh (en «Shelsley Walsh Speed Hill Climb», таблицы 1905–1929)
SH = {
 1905: ('12 August', [('formula', 'G.F. Heath', 'De Dion', None), ('fastest', 'E.M.C. Instone', 'Daimler 35 hp', 77.6)]),
 1906: ('16 June', [('formula', 'T.W. Husband', 'Alldays', None), ('fastest', 'F.A. Coleman', 'White', 80.6)]),
 1907: ('14 July', [('formula', 'T.W. Bowen', 'Talbot', None), ('fastest', 'J.E. Hutton', 'Berliet', 67.2)]),
 1908: (None, [('formula', 'P.C. Kidner', 'Vauxhall', None), ('fastest', 'S.F. Edge', 'Napier', 65.4)]),
 1909: (None, [('formula', 'P.C. Kidner', 'Vauxhall', None), ('fastest', 'H.C. Holder', 'Daimler', 68.4)]),
 1910: (None, [('formula', 'R. Lisle', 'Star', None), ('fastest', 'O.S. Thompson', 'Austin', 70.2)]),
 1911: ('10 June', [('formula', 'P.C. Kidner', 'Vauxhall', None), ('fastest', 'H.C. Holder', 'Daimler', 63.4)]),
 1912: ('22 June', [('formula', 'C. Bianchi', 'Crossley', None), ('fastest', 'J. Higginson', 'La Buire', 68.8)]),
 1913: ('7 June', [('Open, time', 'L. Hands', 'Talbot', 57.2), ('Open, formula', 'H.G. Day', 'Talbot', None), ('Cyclecar, time', 'W.D. South', 'Morgan', 91.4), ('Cyclecar, formula', 'G.W. Hands', 'Calthorpe', None)]),
 1920: ('3 July', [('Open, time', 'C.A. Bird', 'Sunbeam', 58.6), ('Open, formula', 'L.T. Kings', 'Austin', None), ('Closed, time', 'G.D. Pearce-Jones', 'Vauxhall', 60.2), ('Closed, formula', 'J.A. Barber-Lomax', 'Vauxhall', None), ('Light Car, time', 'A. Frazer-Nash', 'G.N.', 60.2), ('Light Car, formula', 'C.C. Ash', 'Hillman', None)]),
 1921: ('10 September', [('Open, time', 'C.A. Bird', 'Sunbeam', 52.2), ('Open, formula', 'A. Waite', 'Austin', None), ('Light Car, time', 'A. Frazer-Nash', 'G.N.', 54.8), ('Light Car, formula', 'W.F. Milward', 'Charron-Laycock', None), ('Closed, time', 'G.A. Vandervell', 'Talbot', 63.0), ('Closed, formula', 'J.A. Barber-Lomax', 'Vauxhall', None)]),
 1922: ('29 August', [('Open, time', 'M.C. Park', 'Vauxhall', 53.8), ('Open, formula', 'L. King', 'Austin', None), ('Closed, time', 'H.W. Cook', 'Vauxhall', 56.8), ('Closed, formula', 'H.W. Cook', 'Vauxhall', None), ('Light Car, time', 'H.K. Moir', 'Aston Martin', 57.2), ('Light Car, formula', 'L. Martin', 'Aston Martin', None)]),
 1923: ('8 September', [('Open, time', 'R. Mays', 'Bugatti', 52.4), ('Closed, time', 'R. Mays', 'Bugatti', 52.4)]),
 1924: ('19 July', [('Open, time', 'C. Paul', 'Beardmore', 50.5)]),
 1925: ('23 May', [('Open, time', 'H.O.D. Segrave', 'Sunbeam', 53.8)]),
 1926: ('4 September', [('Open, time', 'B.H. Davenport', 'Frazer Nash', 48.8), ('Closed (July), time', 'E.R. Hall', 'Vauxhall', 56.6)]),
 1927: ('24 September', [('Open, time', 'B.H. Davenport', 'Frazer Nash', 47.8), ('Closed (2 July), time', 'B.H. Davenport', 'Frazer Nash', 50.0)]),
 1928: ('28 July', [('Open, time', 'B.H. Davenport', 'Frazer Nash', 46.2), ('Closed (5 May), time', 'B.H. Davenport', 'Frazer Nash', 46.8)]),
 1929: ('14 September', [('Open, time', 'R. Mays', 'Vauxhall-Villiers', 45.6), ('Closed (May), time', 'B.H. Davenport', 'Frazer Nash', 46.2)]),
}
SH_NOTES = {
 1905: 'Первый заезд — суббота, 12 августа 1905 года; рекорд холма 77,6 с (42,08 км/ч). Время зрителям не объявляли.',
 1913: 'С 1913 года ограничения на машины сняты — допущены гоночные. Хиггинсон показал 55,2 с в третьей попытке, но в зачёт шла только первая.',
 1920: 'Первый заезд после войны — июль 1920 года.',
 1923: 'С 1923 года — много призов по классам (сперва по объёму двигателя). Мейс позже в тот же день показал 51,9 с — неофициально.',
 1926: 'С 1926 года два заезда в год: закрытый (для членов клуба) раньше, открытый позже. В июле из-за дождя гоночные машины без ограничения объёма время не показали — их заезд перенесён на сентябрь.',
}

def shelsley(facts):
    S = r5.src('en', 'Shelsley Walsh Speed Hill Climb')
    for g in r5.games():
        if g['id'] != 'shelsley': continue
        y = int(g['year']); f = base(g); f['sources']['S1'] = S
        length_m = 907 if y <= 1906 else 914
        f['venue'] = {'name': 'Shelsley Walsh', 'place': 'Shelsley Walsh, Worcestershire', 'country': 'GB', 'variant': '1905–1906 (992 yd)' if y <= 1906 else 'с 1907 (1000 yd)',
                      'length_km': length_m / 1000, 'climb_m': 100, 'avg_gradient_pct': 10.9, 'max_gradient_pct': 16, 'min_width_m': 3.66, 'lap_km': None, 'laps': None, 'dist_km': length_m / 1000}
        f['src']['venue'] = 'S1'
        f['name'] = {'orig': 'Shelsley Walsh Speed Hill Climb', 'ru': None, 'organiser': 'Midland Automobile Club'}
        d = SH.get(y)
        if not d:
            f['held'] = None
            f['diff'].append('в игре заезд %d года есть; в таблице победителей источника этого года нет (после 7 июня 1913 года заезды возобновились в июле 1920-го)' % y)
            f['searched'] = S['url']
            f['src']['held'] = 'S1'
            facts[g['key']] = f; continue
        f['held'] = True; f['src']['held'] = 'S1'
        dt = iso(y, d[0])
        f['date'] = {'from': dt, 'to': dt} if dt else None
        if dt: f['src']['date'] = 'S1'
        f['start'] = {'type': 'interval', 'first_time': None, 'interval': None, 'note': 'по одному'}
        f['start']['type'] = None  # в источнике порядок старта не описан
        f['schedule']['days'] = 1 if dt and len(dt) == 10 else None
        rows = d[1]
        fast = [r for r in rows if r[3] is not None]
        best = min(fast, key=lambda r: r[3]) if fast else None
        if y <= 1912:
            f['rules'].update(winner_by='index', formula='туристские машины с полной загрузкой пассажиров; машины от 20 л. с. — четырёхместные')
            f['rules']['winner_by_note'] = 'победитель «по формуле»: время в секундах × мощность (л. с.) ÷ полная масса с водителем, пассажирами и балластом; лучшее время отмечалось отдельно'
            w = [r for r in rows if r[0] == 'formula'][0]
            f['result'].update(winner=w[1], car=w[2], time=None)
            f['result']['fastest_time'] = {'driver': best[1], 'car': best[2], 'time_s': best[3]}
            f['prizes'].append({'name': 'Fastest time', 'to': best[1], 'car': best[2], 'time_s': best[3], 'by': None})
        else:
            f['rules'].update(winner_by='time', formula='ограничения на машины сняты с 1913 года (допущены гоночные)')
            f['rules']['winner_by_note'] = 'лучшее время дня; зачёт «по формуле» сохранялся до начала 1920-х' + ('; в зачёт шла только первая попытка' if y == 1913 else '')
            o = [r for r in rows if r[0].startswith('Open, time')][0]
            f['result'].update(winner=o[1], car=o[2], time='%.1f s' % o[3], avg_kmh=round(length_m / o[3] * 3.6, 2))
            f['result']['avg_kmh_note'] = 'посчитано: %d м за %.1f с' % (length_m, o[3])
            for r in rows:
                if r is o: continue
                f['prizes'].append({'name': r[0], 'to': r[1], 'car': r[2], 'time_s': r[3], 'by': None})
        f['rules']['classes'] = sorted({r[0].split(',')[0] for r in rows if ',' in r[0]}) or None
        f['src'].update(rules='S1', result='S1', prizes='S1')
        if SH_NOTES.get(y): f['notes'] = [SH_NOTES[y]]
        gm = int(g['game_month'])
        if dt and int(dt[5:7]) != gm:
            f['diff'].append('в игре месяц %d, в истории — %s %d' % (gm, d[0], y))
        if not dt: f.setdefault('missing_extra', []).append('date')
        f['diff'].append('в игре дистанция 1 км; в истории %d м (%s ярдов), перепад 100 м' % (length_m, '992' if y <= 1906 else '1000'))
        facts[g['key']] = f

# ---------------- Mont Ventoux (fr «Course de côte du Mont Ventoux», таблица 1902–1976)
def ventoux(facts):
    S = r5.src('fr', 'Course de côte du Mont Ventoux'); S2 = r5.src('en', 'Mont Ventoux Hill Climb')
    t = r5.get('fr', 'Course de côte du Mont Ventoux')
    p = r5.section(t, 'Palmarès entre 1902 et 1976')
    T = {}
    for blk in re.split(r'\n\|-[^\n]*', p):
        m = re.search(r"'''(\d{4})(?:-(\d{4}))?'''", blk)
        if not m: continue
        cells = [c for c in blk.strip().split('\n') if c.startswith('|')]
        if m.group(2) or 'non disputée' in blk or 'conflit' in blk:
            for yy in range(int(m.group(1)), int(m.group(2) or m.group(1)) + 1):
                T[yy] = {'not_held': wk.plain(re.sub(r'^\|[^|]*\|', '', cells[-1])).strip()}
            continue
        c = [x[1:] for x in cells][1:]
        if len(c) < 3 or int(m.group(1)) > 1936:
            if len(c) >= 1 and int(m.group(1)) <= 1936:
                T[int(m.group(1))] = {'not_held': wk.plain(re.sub(r'^[^|]*\|', '', c[-1])).strip()}
            continue
        tm = re.search(r'\{\{heure\|(\d*)\|(\d+)\|(\d+)(?:\|(\d+))?\}\}', c[2]) if len(c) > 2 else None
        sp = re.search(r'\{\{unité\|([\d.]+)\|km/h\}\}', c[3]) if len(c) > 3 else None
        T[int(m.group(1))] = {'driver': wk.plain(re.sub(r'\{\{[^{}]*-d\}\}', '', c[0])).strip(), 'car': wk.plain(re.sub(r'\{\{unité/2\|([\d.]+)\|l\}\}', r'\1 L', re.sub(r'\{\{II\}\}', 'II', c[1]))).strip(),
                              'time': ('%s:%s%s' % (tm.group(2), tm.group(3).zfill(2), '.' + tm.group(4) if tm.group(4) else '')) if tm else None,
                              'secs': (int(tm.group(2)) * 60 + int(tm.group(3)) + (int(tm.group(4)) / 10 if tm.group(4) else 0)) if tm else None,
                              'kmh': float(sp.group(1)) if sp else None}
    for g in r5.games():
        if g['id'] != 'ventoux': continue
        y = int(g['year']); f = base(g); f['sources']['S1'] = S
        r = T.get(y)
        if not r:
            f['searched'] = S['url']; facts[g['key']] = f; continue
        if r.get('not_held'):
            f['held'] = False; f['src']['held'] = 'S1'
            f['diff'].append('в игре заезд %d года есть, в истории гонка не проводилась (%s)' % (y, r['not_held']))
            facts[g['key']] = f; continue
        f['held'] = True; f['src']['held'] = 'S1'
        f['name'] = {'orig': 'Course de côte du Mont Ventoux', 'ru': None}
        f['venue'] = {'name': 'Mont Ventoux', 'place': 'Bédoin — observatoire du sommet, Vaucluse', 'country': 'FR', 'variant': '1902–1936 (старт в Бедуэне)', 'length_km': 21.56, 'climb_m': 1600,
                      'climb_note': 'перепад более 1600 м; дорога открыта в 1882 году, асфальт — только в 1934-м', 'lap_km': None, 'laps': None, 'dist_km': 21.56}
        f['rules'].update(winner_by='time')
        f['result'].update(winner=r['driver'], car=r['car'], time=r['time'], avg_kmh=r['kmh'])
        if not r['kmh'] and r['secs']:
            f['result']['avg_kmh'] = round(21.56 / r['secs'] * 3600, 2); f['result']['avg_kmh_note'] = 'посчитано: 21,56 км за %s' % r['time']
        f['src'].update(venue='S1', result='S1', rules='S1')
        if y == 1908: f['notes'] = ['В 1908 году, кроме скоростного заезда, прошла гонка «в линию» для туристских машин (суббота; скоростные — на следующий день), её выиграл Виктор Верморель на машине своей постройки.']
        if y == 1911: f['notes'] = ['В 1911 году свой класс выиграл Жюль Гу.']
        f['diff'].append('в игре 22 км; в истории 21,56 км от Бедуэна до обсерватории, перепад более 1600 м')
        f['missing_extra'] = ['date']
        facts[g['key']] = f

# ---------------- Nice — La Turbie (fr «Course de côte Nice - La Turbie», Palmarès)
TU = {1897: ('16,6', 'André Michelin', 'De Dion (паровой брек 15 hp, на пневматических шинах)', '31:50', '1897-01-31', '3-й этап гонки Марсель — Ницца — Ла-Тюрби; первая гонка в гору в мире'),
      1899: ('16,19', 'Albert Lemaître', 'Peugeot 17 hp', '24:23', None, None),
      1900: ('16,6', 'Alfred Levegh (Alfred Velghe)', 'Mors 28 hp', '19:02', None, 'категория «спорт»; в категории «туризм» (19,6 км) — E.T. Stead, Phoenix-Daimler, 32 мин. В 1900 году погиб Вильгельм Бауэр (Daimler)'),
      1901: ('15,5', 'Wilhelm Werner', 'Mercedes 35 hp', '18:06.8', None, 'второй — Эмиль Еллинек на такой же Mercedes 35 hp'),
      1902: ('15,5', 'E.T. Stead', 'Mercedes Simplex 40 hp', '16:37.6', None, None),
      1903: ('15,5', 'Otto Hieronimus', 'Spitz', '14:26.8', None, 'в гонке погиб граф Элиот Зборовски (Mercedes); после этого гонку не проводили до 1909 года'),
      1909: ('6,3', 'Otto Lindpaintner', 'Sizaire-Naudin', '6:00.4', None, 'с 1909 года трасса укорочена до 6,3 км: от въезда на Большой Карниз до Кондамина (Вильфранш-сюр-Мер)')}
TU_OFF = {**{y: '1904–1908: Non couru (после гибели Зборовски в 1903 году)' for y in range(1904, 1909)}, **{y: '1910–1919: Non couru' for y in range(1910, 1920)}}

def secs(t):
    m, s = t.split(':'); return int(m) * 60 + float(s)

def turbie(facts):
    S = r5.src('fr', 'Course de côte Nice - La Turbie')
    for g in r5.games():
        if g['id'] != 'turbie': continue
        y = int(g['year']); f = base(g); f['sources']['S1'] = S; f['src']['held'] = 'S1'
        if y in TU_OFF:
            f['held'] = False; f['diff'].append('в игре заезд %d года есть, в истории гонка не проводилась (%s)' % (y, TU_OFF[y]))
            facts[g['key']] = f; continue
        r = TU.get(y)
        if not r:
            f['held'] = None; f['searched'] = S['url']
            f['diff'].append('в игре заезд %d года есть; в списке победителей источника этого года нет' % y)
            facts[g['key']] = f; continue
        km = float(r[0].replace(',', '.'))
        f['held'] = True
        f['name'] = {'orig': 'Course de côte Nice - La Turbie', 'ru': None, 'organiser': 'Automobile Club de Nice'}
        f['date'] = {'from': r[4], 'to': r[4]} if r[4] else None
        f['venue'] = {'name': 'Nice — La Turbie', 'place': 'Nice — La Turbie (Grande Corniche), Alpes-Maritimes', 'country': 'FR',
                      'variant': '1897–1903: из центра Ниццы по Генуэзской дороге (Большой Карниз) мимо обсерватории Мон-Гро до въезда в Ла-Тюрби' if y <= 1903 else 'с 1909: 6,3 км',
                      'length_km': km, 'finish_alt_m': 450 if y <= 1903 else None, 'lap_km': None, 'laps': None, 'dist_km': km}
        f['start'] = {'type': 'interval', 'first_time': None, 'interval': None, 'note': 'старт с места (départ arrêté)'}
        f['rules'].update(winner_by='time')
        f['result'].update(winner=r[1], car=r[2], time=r[3], avg_kmh=round(km / secs(r[3]) * 3600, 2))
        f['result']['avg_kmh_note'] = 'посчитано: %s км за %s' % (r[0], r[3])
        if r[5]: f['notes'] = [r[5]]
        f['src'].update(venue='S1', result='S1', rules='S1', start='S1')
        gm = int(g['game_month'])
        if r[4] and int(r[4][5:7]) != gm: f['diff'].append('в игре месяц %d, в истории — %s' % (gm, r[4]))
        if abs(km - float(g['km'])) > 1: f['diff'].append('в игре 16 км, в истории %s км' % r[0])
        if not r[4]: f['missing_extra'] = ['date']
        facts[g['key']] = f

# ---------------- Semmering (fr «Course de côte du Semmering», Palmarès)
SE = {1899: ('Arnold Spitz', 'De Dion-Bouton tricycle 2¼ hp'), 1900: ('Jakob Dietrich', 'De Dion-Bouton tricycle 2¼ hp'), 1901: ('Richard von Stern', 'Mercedes 35 hp'), 1902: ('Wilhelm Werner', 'Mercedes 40 hp Simplex'),
      1903: ('Hermann Braun', 'Mercedes 60 hp'), 1904: ('Hermann Braun', 'Mercedes 90 hp'), 1905: ('Hermann Braun', 'Mercedes 100 hp'), 1906: ('Hermann Braun', 'Mercedes 120 hp'), 1907: ('Willy Pöge', 'Mercedes 120 hp'),
      1908: ('Otto Salzer', 'Mercedes Semmering'), 1909: ('Otto Salzer', 'Mercedes Semmering'), 1913: ('Vasile Sfetescu', 'Phänomobil 10 hp'), 1921: ('Ferdinand Lanner', 'Fiat 2.2 L'), 1922: ('Franz Hörner', 'Benz 200 hp'),
      1923: ('Hermann Rützler', 'Steyr'), 1924: ('Christian Werner', 'Mercedes'), 1926: ('Rudolf Caracciola', 'Mercedes-Benz K 4.5 L'), 1927: ('Adolf Rosenberger и Fritz von Zsolnay (ex æquo)', 'Gräf & Stift 5 L и Mercedes-Benz S'),
      1928: ('Rudolf Caracciola', 'Mercedes-Benz SSK'), 1929: ('Hans Stuck', 'Austro-Daimler ADM-R 3 L')}
SE_OFF = {1910: '1910–1912: Non disputée', 1911: '1910–1912: Non disputée', 1912: '1910–1912: Non disputée', 1914: '1914–1919: Suspendue', 1925: '1925: Non disputée'}

def semmering(facts):
    S = r5.src('fr', 'Course de côte du Semmering')
    for g in r5.games():
        if g['id'] != 'semmering': continue
        y = int(g['year']); f = base(g); f['sources']['S1'] = S; f['src']['held'] = 'S1'
        if y in SE_OFF:
            f['held'] = False; f['diff'].append('в игре заезд %d года есть, в истории гонка не проводилась (%s)' % (y, SE_OFF[y]))
            facts[g['key']] = f; continue
        w, car = SE[y]
        f['held'] = True
        f['name'] = {'orig': 'Semmering-Bergrennen (Course de côte du Semmering)', 'ru': None}
        f['date'] = {'from': '1906-09-23', 'to': '1906-09-23'} if y == 1906 else None
        f['venue'] = {'name': 'Semmering', 'place': 'перевал Земмеринг (935 м), между Нижней Австрией и Штирией', 'country': 'AT', 'variant': None, 'length_km': 10.0, 'summit_alt_m': 935,
                      'lap_km': None, 'laps': None, 'dist_km': 10.0, 'note': 'все заезды 1899–1933 годов — ровно 10 км; позже трассу и покрытие меняли (год в источнике не назван)'}
        f['rules'].update(winner_by='time')
        f['result'].update(winner=w, car=car)
        f['notes'] = ['Гонку проводили в сентябре (кроме первой, 1899 года).']
        if y == 1899: f['notes'] = ['Первая гонка названа «Bergwertungsfahrt»; месяц её проведения источник не называет (все последующие — в сентябре).']
        if y == 1906: f['notes'].append('10 июня 1906 года на Земмеринге прошёл ещё и горный этап второго конкурса Геркомера — его выиграл Вилли Пёге (Mercedes 60 hp).')
        if y == 1909: f['notes'].append('Довоенный рекорд подъёма — 7:07, Отто Зальцер (год рекорда в источнике не назван).')
        f['src'].update(venue='S1', result='S1', rules='S1', name='S1')
        if y == 1906: f['src']['date'] = 'S1'
        gm = int(g['game_month'])
        if gm != 9 and y != 1899: f['diff'].append('в игре месяц %d; в истории гонка шла в сентябре' % gm)
        f['missing_extra'] = (['date'] if y != 1906 else []) + ['result.time']
        facts[g['key']] = f

# ---------------- Klausen (fr «Course de côte du col du Klausen», de «Klausenrennen»)
KL = {1922: ('Josef Nieth', 'Hispano-Suiza', '1922-08-27', 'S2'), 1923: ('Hermann Rützler', 'Steyr VI', '1923-07-29', 'S1'), 1924: ('Otto Merz', 'Mercedes-Benz', None, None), 1925: ('Giulio Masetti', 'Sunbeam 2 L Grand Prix 135 HP', None, None),
      1926: ('Josef Kessler', 'Alfa Romeo P2', None, None), 1927: ('Louis Chiron', 'Bugatti T35B', '1927-08-14', 'S1'), 1929: ('Louis Chiron', 'Bugatti T35B', None, None)}

def klausen(facts):
    S1 = r5.src('fr', 'Course de côte du col du Klausen'); S2 = r5.src('de', 'Klausenrennen')
    for g in r5.games():
        if g['id'] != 'klausen': continue
        y = int(g['year']); f = base(g); f['sources'] = {'S1': S1, 'S2': S2}; f['src']['held'] = 'S1'
        if y == 1928:
            f['held'] = False; f['diff'].append('в игре заезд 1928 года есть, в истории гонка не проводилась (1928: Non disputée)')
            facts[g['key']] = f; continue
        w, car, dt, ds = KL[y]
        f['held'] = True
        f['name'] = {'orig': 'Internationales Klausenrennen (Grosser Bergpreis der Schweiz)', 'ru': None, 'organiser': 'Sektion Zürich des Automobil Club der Schweiz'}
        f['date'] = {'from': dt, 'to': dt} if dt else None
        if y == 1927: f['date'] = {'from': '1927-08-13', 'to': '1927-08-14', 'note': '13 августа — национальный заезд, 14 августа — международный'}
        f['venue'] = {'name': 'Klausenpass', 'place': 'Linthal (кантон Гларус) — перевал Клаузен (кантон Ури)', 'country': 'CH', 'variant': '1922–1934', 'length_km': 21.5, 'climb_m': 1237, 'corners': 136, 'hairpins': 57,
                      'surface': 'узкая грунтовая (щебёночная) дорога', 'lap_km': None, 'laps': None, 'dist_km': 21.5, 'landmarks': ['Linthal (старт)', 'Urnerboden (плато, скорости выше 200 км/ч)', 'Klausenpasshöhe (финиш)']}
        f['rules'].update(winner_by='time', classes=['автомобили', 'мотоциклы'])
        f['result'].update(winner=w, car=car)
        if y == 1927: f['prizes'].append({'name': 'национальный заезд 13 августа', 'to': 'Adolf Rosenberger', 'car': 'Mercedes-Benz', 'by': None})
        if y == 1929:
            f['result']['time'] = '16:42.4'; f['result']['avg_kmh'] = round(21.5 / (16 * 60 + 42.4) * 3600, 2); f['result']['avg_kmh_note'] = 'посчитано: 21,5 км за 16:42,4'
            f['notes'] = ['Рекорд трассы 1929 года — 16:42,4 (Широн), S2. Абсолютный рекорд — Караччиола, 1934: 15:22,2 (83,9 км/ч).']
        if y == 1922: f['notes'] = ['Первая гонка — 27 августа 1922 года (S2).']
        f['src'].update(venue='S1+S2', result='S1' + ('+S2' if y == 1929 else ''), rules='S1', name='S1+S2')
        if f['date']: f['src']['date'] = ds or 'S1'
        gm = int(g['game_month'])
        hm = int(dt[5:7]) if dt else 8
        if gm != hm: f['diff'].append('в игре месяц %d; в истории гонка шла в августе (кроме 1923 года — 29 июля)' % gm if not dt else 'в игре месяц %d, в истории — %s' % (gm, dt))
        f['diff'].append('в игре 21 км; в истории 21,5 км, перепад 1237 м, 136 поворотов')
        f['missing_extra'] = ([] if f['date'] else ['date']) + ([] if y == 1929 else ['result.time'])
        facts[g['key']] = f

def main():
    facts = {}
    shelsley(facts); ventoux(facts); turbie(facts)
    for extra in ('klausen', 'semmering'):
        fn = globals().get(extra)
        if fn: fn(facts)
    json.dump(facts, open(os.path.join(r5.HERE, 'facts', 'hill.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(facts), 'hill facts')
    for k, f in facts.items():
        print(k, f['held'], (f['date'] or {}).get('from'), '|', f['result']['winner'], '|', f['result']['car'], '|', f['result']['time'], f['result']['avg_kmh'])

if __name__ == '__main__':
    main()
