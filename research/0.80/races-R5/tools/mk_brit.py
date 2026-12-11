#!/usr/bin/env python3
"""Факты: Brooklands (общая запись игры), JCC 200, Гран-при Великобритании и Германии 1926, пробег Лондон — Брайтон 1896 → facts/brit.json."""
import json, os
import r5
from mk_city import P, allsrc

def main():
    F = {}
    SB = r5.src('en', 'Brooklands'); SJ = r5.src('en', 'Junior Car Club 200')
    outer = {'name': 'Brooklands', 'place': 'Weybridge, Surrey', 'country': 'GB', 'variant': 'Outer Circuit (1907–1939)', 'lap_km': 4.453, 'lap_mi': 2.767, 'direction': None, 'laps': None, 'dist_km': None,
             'surface': 'бетон', 'banking_deg': 30, 'width_ft': 100, 'note': 'с финишной прямой — 3,369 мили, из них 1,25 мили на виражах'}
    # ---- Brooklands: в игре — запись «Бруклендс» без названия гонки
    YEAR = {1907: ('Трек открыт 17 июня 1907 года (завтрак и парад 43 машин). 28–29 июня — первый в мире 24-часовой заезд: С. Ф. Эдж на Napier прошёл 1581,74 мили (65,91 мили/ч); трек освещали более 300 красных железнодорожных фонарей. Первый гоночный день — 6 июля 1907 года, более 10 000 зрителей.', {'from': '1907-07-06', 'to': '1907-07-06'}),
            1913: ('15 февраля 1913 года Перси Ламберт на Talbot 4,5 л первым прошёл более 100 миль за час (103 мили 1470 ярдов — 167,1 км).', None),
            1920: ('Гонки возобновились в 1920 году после большого ремонта трека.', None),
            1926: ('7 августа 1926 года на Бруклендсе прошёл первый Гран-при Великобритании (у игры — отдельная запись bgp1926). С 1926 года — «искусственные» трассы с шиканами.', None),
            1927: ('В 1927 году на Бруклендсе прошёл второй Гран-при Великобритании.', None)}
    for g in r5.games():
        if g['id'] != 'brooklands': continue
        y = int(g['year'])
        note, d = YEAR.get(y, (None, None))
        held = True if y != 1914 else None
        f = P(held=held, name={'orig': 'Brooklands (race meetings)', 'ru': None}, date=d, venue=dict(outer), format='oval',
              notes=['В игре запись «Бруклендс» не называет гонку года (450 км, овал). В источнике — только общая история трека: гонку года, дату, победителя по этой статье установить нельзя.'] + ([note] if note else []),
              diff=['в игре — безымянная гонка 450 км; в источнике нет гонки такой длины за %d год — нужен выбор настоящей гонки (например, дни BARC; JCC 200 миль с 1921 года; 500 миль BRDC — с 1929 года, по источнику не проверено)' % y],
              src={'held': 'S1', 'venue': 'S1', 'name': 'S1'}, sources={'S1': SB}, searched=SB['url'])
        if y == 1914:
            f['diff'].append('1914: источник говорит лишь, что в Первую мировую трек закрыт для гонок; были ли гонки до августа 1914 года — не сказано')
        if d: f['src']['date'] = 'S1'
        if y == 1907:
            f['result'].update(winner=None)
            f['prizes'] = [{'name': 'мировой рекорд за 24 часа (28–29 июня 1907)', 'to': 'Selwyn F. Edge', 'car': 'Napier', 'distance_mi': 1581.74, 'avg_mph': 65.91, 'by': None}]
        F[g['key']] = f
    # ---- JCC 200
    J = {1921: ('Outer Circuit', 'Henry Segrave', 'Talbot-Darracq', {'1.5L': 'Henry Segrave (Talbot-Darracq)', '1100cc': 'Archibald Frazer-Nash (GN)'}, None),
         1922: ('Outer Circuit', None, None, {'1.5L': 'Kenelm Lee Guinness (Talbot-Darracq)', '1100cc': 'Robert Benoist (Salmson)'}, 'классы ехали отдельными гонками, общего победителя нет'),
         1923: ('Outer Circuit', None, None, {'1.5L': 'Maurice Harvey (Alvis 12/50)', '1100cc': 'R. Bueno (Salmson)'}, 'классы ехали отдельными гонками, общего победителя нет; приезжала заводская команда FIAT'),
         1924: ('Outer Circuit', 'Kenelm Lee Guinness', 'Darracq', {'1.5L': 'Kenelm Lee Guinness (Darracq)', '1100cc': 'O. Wilson-Jones (Salmson)', '750cc': 'G. England (Austin)'}, 'с 1924 года добавлен класс 750 см³'),
         1925: ('First artificial circuit', 'Henry Segrave', 'Darracq', {'1.5L': 'Henry Segrave (Darracq)', '1100cc': 'J. Goutte (Salmson)', '750cc': 'G. England (Austin)'}, 'первая «искусственная» трасса: после виража Байфлит у развилки — влево, шпилька, обратно ко второй шпильке у развилки и на вираж Members'),
         1926: ('Second artificial circuit', 'Henry Segrave', 'Talbot', {'1.5L': 'Henry Segrave (Talbot)', '1100cc': 'Charles Martin (Amilcar)', '750cc': 'G. England (Austin)'}, 'шпилька на подходе к виражу Members, возврат к развилке, вторая шпилька на финишную прямую с двумя шиканами; Talbot заняли 1-е и 2-е места'),
         1927: ('Second artificial circuit', 'Malcolm Campbell', 'Bugatti', {'1.5L': 'Malcolm Campbell (Bugatti)', '1100cc': 'André Morel (Amilcar)', '750cc': 'C. Chase (Austin)'}, 'заводские команды не приехали; Кэмпбелл едва опередил три Amilcar 1100 см³'),
         1928: ('Second artificial circuit', 'Malcolm Campbell', 'Delage', {'1.5L': 'Malcolm Campbell (Delage)', '1100cc': 'Vernon Balls (Amilcar)', '750cc': 'H. Spero (Austin)'}, 'мало участников и зрителей; с 1929 года гонку заменили на Double Twelve')}
    for g in r5.games():
        if g['id'] != 'jcc200': continue
        y = int(g['year']); c, w, car, cls, note = J[y]
        v = dict(outer) if c == 'Outer Circuit' else {'name': 'Brooklands', 'place': 'Weybridge, Surrey', 'country': 'GB', 'variant': c + (' (1925)' if y == 1925 else ' (1926–1928)'), 'lap_km': None, 'direction': None, 'laps': None, 'dist_km': None}
        v['dist_km'] = 321.87; v['dist_note'] = '200 миль по названию гонки; число кругов в источнике не дано'
        f = P(name={'orig': 'Junior Car Club 200 Mile Race', 'ru': None, 'organiser': 'Junior Car Club'}, venue=v, format='oval' if c == 'Outer Circuit' else 'circuit',
              rules={'winner_by': 'time', 'formula': 'лёгкие гоночные машины (вуатюретки): до 1,5 л и до 1100 см³' + ('; с 1924 года — и до 750 см³' if y >= 1924 else ''), 'classes': sorted(cls.keys())},
              prizes=[{'name': 'класс ' + k, 'to': v2, 'by': None} for k, v2 in cls.items()],
              result={'winner': w, 'car': car}, notes=[note] if note else [],
              diff=['в игре 322 км — совпадает с 200 милями (321,9 км)'] + (['в игре овал; в истории с %d года — «искусственная» трасса с шпильками и шиканами' % 1925] if y >= 1925 else []) + (['в %d году общего победителя не было: классы ехали отдельно' % y] if not w else []),
              not_applicable=['rules.championship', 'rules.points', 'rules.team_scoring', 'start.interval', 'schedule.stages'] + (['result.winner', 'result.car', 'result.time', 'result.avg_kmh'] if not w else []),
              missing_extra=['date'], src={'held': 'S1', 'name': 'S1', 'venue': 'S1+S2', 'rules': 'S1', 'prizes': 'S1', 'result': 'S1'}, sources={'S1': SJ, 'S2': SB})
        F[g['key']] = f
    # ---- Гран-при Великобритании 1926
    S = r5.src('en', '1926 British Grand Prix')
    F['bgp1926-1926'] = P(
        name={'orig': 'Grand Prix of the Royal Automobile Club', 'ru': None, 'organiser': 'Royal Automobile Club'}, date={'from': '1926-08-07', 'to': '1926-08-07'},
        venue={'name': 'Brooklands', 'place': 'Weybridge, Surrey', 'country': 'GB', 'variant': 'Grand Prix circuit 1926: от развилки (The Fork) прямо по финишной прямой с двумя песчаными шиканами, без участка за холмом Members', 'lap_km': 4.21, 'lap_mi': 2.61, 'direction': None, 'laps': 110, 'dist_km': 463.10,
               'dist_note': 'в тексте статьи — 462 км: старт был в верхней части финишной прямой, первый круг неполный и с одной шиканой; в карточке — 463,10 км'},
        format='circuit', start={'type': 'grid', 'first_time': None, 'interval': None, 'note': 'на старт вышли девять машин'},
        schedule={'days': 1, 'stages': None, 'night': False, 'driver_changes': 'победившую Delage вели Сенешаль и Вагнер; третью — Бенуа и Дюбонне', 'notes': None},
        rules={'winner_by': 'time', 'formula': 'международная формула 1926 года: 1,5 л', 'classes': None, 'championship': 'World Manufacturers\' Championship 1926, этап 4 из 5 (гонка короче положенных 600 км, но в зачёт вошла)', 'points': None, 'team_scoring': 'чемпионат марок'},
        result={'winner': 'Robert Sénéchal / Louis Wagner', 'car': 'Delage 15 S 8 (№ 14)', 'time': '4:00:56.6', 'avg_kmh': round(463.10 / (4 + 56.6 / 3600 + 0 / 60), 2), 'avg_kmh_note': 'посчитано: 463,10 км за 4:00:56,6', 'starters': 9, 'classified': 3, 'pole': None,
                'fastest_lap': 'Henry Segrave (Talbot), 1:49.5', 'top': [['1', '14', 'Robert Sénéchal / Louis Wagner', 'Delage 15 S 8', '4:00:56.6'], ['2', '7', 'Malcolm Campbell', 'Bugatti 39A', '4:10:44.2'], ['3', '2', 'Robert Benoist / André Dubonnet', 'Delage 15 S 8', '4:13:08.4']]},
        diff=['в игре 462 км и овал; в истории — трасса с шиканами по финишной прямой, 110 кругов по 4,21 км (463,10 км по карточке, 462 км по тексту)'],
        conflict=['дистанция: 463,10 км (карточка) и 462 км (текст) в одной статье'], not_applicable=['start.interval', 'schedule.stages'], missing_extra=['rules.points'],
        src=allsrc(keys='held name date venue format start schedule rules result'.split()), sources={'S1': S})
    # ---- Гран-при Германии 1926, АФУС
    S = r5.src('en', '1926 German Grand Prix')
    F['avus1926-1926'] = P(
        name={'orig': 'I Großer Preis von Deutschland', 'ru': None}, date={'from': '1926-07-11', 'to': '1926-07-11'},
        venue={'name': 'AVUS', 'place': 'Berlin', 'country': 'DE', 'variant': '1921–1936 (19,573 км)', 'lap_km': 19.573, 'lap_mi': 12.162, 'direction': None, 'laps': 20, 'dist_km': 392.29},
        format='circuit', start={'type': 'interval', 'first_time': None, 'interval': '2 мин между классами', 'note': 'старт по классам: сначала D, затем E, затем F'},
        schedule={'days': 1, 'stages': None, 'night': False, 'driver_changes': None, 'notes': None},
        rules={'winner_by': 'time', 'formula': 'не формула Гран-при: допущены «спортивные машины» трёх классов', 'classes': ['D: 2–3 л', 'E: 1,5–2 л', 'F: 1,1–1,5 л'], 'championship': None},
        result={'winner': 'Rudolf Caracciola', 'car': 'Mercedes «Monza» (№ 14, класс E)', 'time': '2:54:12.8', 'avg_kmh': round(392.29 / (2 + 54 / 60 + 12.8 / 3600), 2), 'avg_kmh_note': 'посчитано: 392,29 км за 2:54:12,8',
                'starters': None, 'classified': None, 'fastest_lap': 'Ferdinando Minoia (OM 665), 7:17.6',
                'top': [['1', '14', 'E', 'Rudolf Caracciola', 'Mercedes', '2:54:12.8'], ['2', '5', 'D', 'Christian Riecken', 'NAG', '2:57:33.2'], ['3', '7', 'D', 'Willy Cleer', 'Alfa Romeo RLSS', '3:00:16.8'], ['4', '20', 'E', 'Pierre Clause', 'Bignan', '3:02:07.4'], ['5', '32', 'F', 'Georg Klöbe', 'NSU', '3:07:27.0']]},
        prizes=[{'name': 'класс D', 'to': 'Christian Riecken', 'car': 'NAG', 'by': None}, {'name': 'класс F', 'to': 'Georg Klöbe', 'car': 'NSU', 'by': None}],
        weather='сильный дождь (S1)',
        notes=['Авария Адольфа Розенбергера: машина врезалась в будку судей, трое погибших.'],
        diff=['в игре месяц 3 (март), в истории — 11 июля 1926 года', 'в игре тип «овал»; АФУС — две прямые с двумя поворотами, круг 19,573 км'],
        not_applicable=['rules.championship', 'rules.points', 'rules.team_scoring', 'schedule.stages'], missing_extra=['result.starters', 'result.classified'],
        src=allsrc(keys='held name date venue format start schedule rules prizes result weather'.split()), sources={'S1': S})
    # ---- Лондон — Брайтон, 1896
    S = r5.src('en', 'London to Brighton Veteran Car Run')
    F['brighton-1896'] = P(
        name={'orig': 'The Emancipation Run', 'ru': None, 'organiser': 'Harry J. Lawson, Motor Car Club'}, date={'from': '1896-11-14', 'to': '1896-11-14'},
        route={'total_km': None, 'points': [{'place': 'London, Metropole Hotel (завтрак — Charing Cross Hotel)'}, {'place': 'Brighton'}]},
        format='city-to-city', start={'type': 'mass', 'first_time': '10:30', 'interval': None, 'note': 'первая машина ушла в 10:30; перед стартом лорд Уинчилси символически разорвал красный флаг'},
        schedule={'days': 1, 'stages': 1, 'night': False, 'driver_changes': None, 'notes': 'праздничный пробег в честь закона Locomotives on Highways Act 1896 (предел скорости поднят до 14 миль/ч)'},
        rules={'winner_by': None, 'formula': 'пробег, а не гонка', 'classes': None},
        result={'winner': None, 'car': None, 'time': None, 'starters': 33, 'classified': 17, 'first_to_arrive': 'Duryea Motor Wagon — на полчаса раньше Леона Болле на гоночном трицикле'},
        weather='дождливая суббота (S1)',
        diff=['в игре месяц 11 — верно (14 ноября 1896 года)', 'в игре 87 км — длина пути в источнике не названа'],
        not_applicable=['rules.championship', 'rules.points', 'rules.team_scoring', 'rules.winner_by', 'rules.classes', 'result.winner', 'result.car', 'result.time', 'result.avg_kmh', 'start.interval', 'prizes'],
        missing_extra=['route.total_km'], src=allsrc(keys='held name date route format start schedule rules result weather'.split()), sources={'S1': S})
    json.dump(F, open(os.path.join(r5.HERE, 'facts', 'brit.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(F), 'brit facts')

if __name__ == '__main__':
    main()
