#!/usr/bin/env python3
"""Факты: Тур де Франс 1899, Париж — Берлин 1901, Париж — Вена 1902, «Сафари» 1973–1978, Тамагава 1936/1938 → facts/more.json."""
import json, os, re
import r5, mc_de
from mk_city import P, allsrc

def main():
    F = {}
    NA1 = ['rules.championship', 'rules.points', 'rules.team_scoring']
    # ---- Тур де Франс автомобилей, 1899
    S = r5.src('fr', 'Tour de France automobile')
    st = [(1, '1899-07-16', 'Paris (Champigny) — Nancy', 290, 'René de Knyff'), (2, '1899-07-17', 'Nancy — Aix-les-Bains (Ambérieu)', 366, 'René de Knyff'), (3, '1899-07-19', 'Aix-les-Bains — Vichy', 382, 'Fernand Charron'),
          (4, '1899-07-21', 'Vichy — Périgueux', 299, 'René de Knyff'), (5, '1899-07-22', 'Périgueux — Nantes', 339, 'Gaston de Chasseloup-Laubat'), (6, '1899-07-23', 'Nantes — Cabourg', 348, 'Alfred Levegh (Mors)'), (7, '1899-07-24', 'Cabourg — Paris (Saint-Germain)', 192, 'René de Knyff')]
    F['tdf-1899'] = P(
        name={'orig': 'Tour de France automobile (1899)', 'ru': None, 'later_called': 'IV Grand Prix de l\'A.C.F. (задним числом)', 'organiser': 'Automobile Club de France'},
        date={'from': '1899-07-16', 'to': '1899-07-24'},
        route={'total_km': 2216, 'total_km_note': 'по Э. Коэну — 2216 км; у других историков 2172,5 км или около 2500 км с нейтрализованными километрами; сумма семи этапов по списку — 2216 км',
               'stages': [{'stage': n, 'date': d, 'route': r, 'km': km, 'winner': w} for n, d, r, km, w in st]},
        format='stage-marathon',
        schedule={'days': 9, 'stages': 7, 'night': None, 'driver_changes': None, 'notes': 'семь этапов за девять дней (дни без этапа — 18 и 20 июля); взвешивание 19 машин — 15 июля; через города — нейтрализация'},
        rules={'winner_by': 'time', 'formula': None, 'classes': ['автомобили', 'вуатюретки', 'мотоциклы (отдельный зачёт)']},
        prizes=[{'name': 'мотоциклы', 'to': 'Georges Teste', 'car': 'De Dion-Bouton', 'by': None}, {'name': 'вуатюретки', 'to': 'Fernand Gabriel', 'car': 'Decauville', 'by': None}],
        result={'winner': 'René de Knyff', 'car': 'Panhard & Levassor', 'time': '44:43:39', 'avg_kmh': 49.5, 'starters': 19, 'classified': 9, 'starters_note': '19 автомобилей прошли взвешивание 15 июля; до финиша дошли девять',
                'top': [['1', 'René de Knyff', 'Panhard & Levassor', '44:43:39'], ['2', 'Léonce Girardot', 'Panhard & Levassor', '49:37:39'], ['3', 'Gaston de Chasseloup-Laubat', 'Panhard & Levassor', '49:44:18'], ['4', 'Arthur Pinson', 'Panhard & Levassor', '52:34:17'], ['5', 'Emmanuel Boileau de Castelnau', 'Amédée Bollée Fils', '53:29:07']]},
        conflict=['длина: 2216 км, 2172,5 км или около 2500 км — в одной статье названы три оценки', 'в списке этапов у де Книффа четыре победы, в тексте раздела «Course» — три'],
        diff=['в игре 2200 км, в истории 2216 км (есть и другие оценки)'], not_applicable=NA1, missing_extra=['start.type', 'rules.formula'],
        src=allsrc(), sources={'S1': S})
    # ---- Париж — Берлин, 1901
    S = r5.src('fr', 'Paris-Berlin')
    F['pb1901-1901'] = P(
        name={'orig': 'Paris-Berlin', 'ru': None, 'later_called': 'VI Grand Prix de l\'A.C.F. (задним числом)', 'organiser': 'Automobile Club de France и союз немецких автоклубов'},
        date={'from': '1901-06-27', 'to': '1901-06-29'},
        route={'total_km': 1105, 'stages': [{'stage': 1, 'day': 1, 'route': 'Paris (fort de Champigny) — Aix-la-Chapelle (через Валлонию и Люксембург)', 'km': 458.66, 'winner': 'Henri Fournier'},
                                           {'stage': 2, 'day': 2, 'route': 'Aix-la-Chapelle — Hanovre (через Кёльн и Дюссельдорф)', 'km': 447.40, 'winner': 'Antony'},
                                           {'stage': 3, 'day': 3, 'route': 'Hanovre — Berlin (через Потсдам; финиш на ипподроме под Берлином)', 'km': 300, 'winner': 'Fernand Charron'}],
               'note': 'сумма трёх этапов по списку — 1206,06 км; в преамбуле — 1105 км гоночной дистанции'},
        format='stage-marathon',
        start={'type': 'interval', 'first_time': '07:00', 'interval': '2 мин', 'note': 'в первый день — с семи часов; в следующие дни старты с пяти утра'},
        schedule={'days': 3, 'stages': 3, 'night': False, 'driver_changes': None, 'notes': 'три дня без дня отдыха; ночью машины под охраной: вечером у машины разрешено 15 минут, утром — час'},
        rules={'winner_by': 'time', 'formula': None, 'classes': ['voitures lourdes (41 на старте)', 'voitures légères (47)', 'voiturettes (10)', 'cycles à moteur (11)']},
        prizes=[{'name': 'Coupe de l\'Empereur (кубок императора)', 'to': 'Henri Fournier', 'car': 'Mors 60 hp', 'by': None}, {'name': 'приз великого герцога Люксембургского', 'to': 'Henri Fournier', 'by': None}, {'name': 'приз города Ганновера', 'to': 'Henri Fournier', 'by': None},
                {'name': 'voiturettes (лучший)', 'to': 'Louis Renault', 'car': 'Renault', 'time': '18:37:23', 'by': None}, {'name': 'cycles à moteur (лучший)', 'to': 'Georges Osmont', 'car': 'De Dion-Bouton', 'time': '18:50:10', 'by': None}],
        result={'winner': 'Henri Fournier', 'car': 'Mors 60 hp (№ 4)', 'time': '15:33:06', 'avg_kmh': round(1105 / (15 + 33 / 60 + 6 / 3600), 2), 'avg_kmh_note': 'посчитано: 1105 км за 15:33:06', 'starters': 109, 'classified': 47, 'entrants': 'более 170',
                'top': [['1', '4', 'Henri Fournier', 'Mors 60 hp', '15:33:06'], ['2', '6', 'Léonce Girardot', 'Panhard & Levassor 40 hp', '16:38:38'], ['3', '7', 'René de Knyff', 'Panhard & Levassor 40 hp', '16:40:02'], ['4', '163', 'Charles-Henri Brasier', 'Mors', '17:14:35'], ['5', '112', 'Henri Farman', 'Panhard & Levassor', '17:46:06']],
                'note': 'Фурнье 11 раз менял шины (9 проколов, 2 разрыва)'},
        conflict=['длина: 1105 км (преамбула) против 1206 км (сумма этапов) в одной статье'],
        diff=['в игре 1100 км, в истории 1105 км'], not_applicable=NA1, src=allsrc(), sources={'S1': S})
    # ---- Париж — Вена, 1902
    S = r5.src('fr', 'Course automobile Paris-Vienne'); S2 = r5.src('en', '1902 Gordon Bennett Cup')
    F['pv1902-1902'] = P(
        name={'orig': 'Paris-Vienne', 'ru': None, 'later_called': 'VII Grand Prix de l\'A.C.F. (задним числом)', 'organiser': 'Automobile Club de France и Österreichischer Automobil-Club'},
        date={'from': '1902-06-26', 'to': '1902-06-29'},
        route={'total_km': 1300, 'race_km': 1120, 'total_km_note': 'S1: 1300 км всего, 1120 км гоночных; S2: гонка рассчитана на 990 км и 312 км нейтрализации через Швейцарию',
               'stages': [{'stage': 1, 'day': 1, 'route': 'Paris (Champigny-sur-Marne) — Belfort (через Нанжи, Провен, Труа, Лангр)', 'km': 408, 'km_s2': 375, 'winner': 'René de Knyff'},
                          {'stage': 2, 'day': 2, 'route': 'Belfort — Bregenz (через Базель и Цюрих) — нейтрализован: в Швейцарии гонки запрещены, предел 15 миль/ч', 'km': 312, 'neutralised': True},
                          {'stage': 3, 'day': 3, 'route': 'Bregenz — Salzbourg (через перевал Арльберг, почти 5000 футов)', 'km': 369, 'winner': 'Maurice Farman (вуатюретки — Marcel Renault)'},
                          {'stage': 4, 'day': 4, 'route': 'Salzbourg — Vienne (финиш на ипподроме)', 'km': 343, 'winner': 'Auguste Bucquet (мотоцикл)'}]},
        format='stage-marathon',
        start={'type': 'interval', 'first_time': '03:00', 'interval': None, 'note': 'первыми — участники кубка Гордона Беннетта; Жирардо ушёл первым в три часа утра'},
        schedule={'days': 4, 'stages': 4, 'night': False, 'driver_changes': None, 'notes': 'без дня отдыха; одновременно на участке Париж — Инсбрук (565 км) разыгран кубок Гордона Беннетта (победил С. Ф. Эдж, Napier, 11:02:52,6)'},
        rules={'winner_by': 'time', 'formula': None, 'classes': ['voitures (тяжёлые)', 'voitures légères', 'voiturettes', 'мотоциклы']},
        prizes=[{'name': 'Coupe Gordon Bennett (на участке Париж — Инсбрук)', 'to': 'Selwyn F. Edge (Великобритания)', 'car': 'Napier', 'time': '11:02:52.6', 'by': 'James Gordon Bennett Jr.', 'src': 'S2'},
                {'name': 'voitures (лучший из тяжёлых)', 'to': 'Henri Farman', 'car': 'Panhard', 'time': '16:00:30.2', 'by': None}],
        result={'winner': 'Marcel Renault / René Vauthier (механик)', 'car': 'Renault Type K (№ 147), voiture légère', 'time': '15:47:43.8', 'avg_kmh': 62.5, 'starters': 110, 'classified': 80,
                'top': [['1', '147', 'Marcel Renault', 'Renault Type K', '15:47:43.8', 'légère'], ['2', '7', 'Henri Farman', 'Panhard', '16:00:30.2', 'voiture'], ['3', '38', 'Jacques Edmond', 'Darracq', '16:10:16.2', 'légère'], ['4', '26', 'Eliot Zborowski', 'Mercedes', '16:13:29.6', 'voiture'], ['5', '6', 'Maurice Farman', 'Panhard & Levassor', '16:19:29.4', 'voiture']]},
        conflict=['длина: S1 — 1300 км (1120 гоночных), S2 — 990 км гоночных; 1-й этап: 408 км (S1) против 375 км (S2)'],
        diff=['в игре 1300 км — это весь путь; гоночных километров 1120 (S1) или 990 (S2)'], not_applicable=NA1, missing_extra=['rules.formula'],
        src=allsrc(s='S1+S2'), sources={'S1': S, 'S2': S2})
    # ---- Сафари
    SM = r5.src('en', 'Safari Rally')
    def safari(y, **kw):
        base = dict(format='rally-stages', start={'type': 'interval', 'first_time': None, 'interval': None, 'place': 'Nairobi'},
                    rules={'winner_by': 'penalty-points', 'formula': None, 'classes': None, 'championship': None, 'points': None, 'team_scoring': 'очки чемпионата мира получали только марки'},
                    not_applicable=['schedule.stages'], missing_extra=['route.points', 'start.first_time', 'start.interval'])
        base.update(kw); return P(**base)
    S73 = r5.src('en', '1973 Safari Rally')
    F['safari-1973'] = safari(1973,
        name={'orig': '21st East African Safari Rally', 'ru': None}, date={'from': '1973-04-19', 'to': '1973-04-23'},
        route={'total_km': 5300, 'base': 'Nairobi, Kenya', 'points': None, 'note': 'около 5300 км гравийных дорог в центральной Кении; 56 пунктов контроля времени; отдельных спецучастков нет — зачётен весь путь'},
        schedule={'days': 5, 'stages': None, 'night': None, 'driver_changes': None, 'notes': 'зачёт — по сумме штрафного времени за опоздания на пункты контроля; классов и групп нет, только общий зачёт'},
        rules={'winner_by': 'penalty-points', 'formula': None, 'classes': None, 'championship': '1973 World Rally Championship, этап 4', 'points': 'победителю (марке) — 20, третьему — 12 (по таблице итогов)', 'team_scoring': 'очки чемпионата мира получали только марки'},
        result={'winner': 'Shekhar Mehta / Lofty Drews', 'car': 'Datsun 240Z (№ 1)', 'time': 'штраф «6 m : 46 s» (так в таблице источника)', 'avg_kmh': None, 'starters': 89, 'classified': 18,
                'time_note': 'единицы — как в источнике («m : s»); у второго места тот же штраф',
                'top': [['1', '1', 'Shekhar Mehta / Lofty Drews', 'Datsun 240Z', '6:46'], ['2', '9', 'Harry Källström / Claes Billstam', 'Datsun 1800 SSS', '6:46'], ['3', '7', 'Ove Andersson / Jean Todt', 'Peugeot 504', '8:47'], ['4', '19', 'Tony Fall / Mike Wood', 'Datsun 1800 SSS', '9:14'], ['5', '28', 'Peter Huth / John McConnell', 'Peugeot 504', '12:07']]},
        diff=['в игре 5000 км, в истории около 5300 км', 'в игре зачёт по времени; в истории — по штрафному времени на пунктах контроля, без спецучастков'],
        src=allsrc(), sources={'S1': S73, 'S2': SM})
    S74 = r5.src('en', '1974 Safari Rally')
    F['safari-1974'] = safari(1974,
        name={'orig': '22nd East African Safari Rally', 'ru': None}, date={'from': '1974-04-11', 'to': '1974-04-15'},
        route={'total_km': 5000, 'base': 'Nairobi, Kenya', 'points': None, 'note': 'около 5000 км, гравий; спецучастков нет — зачётен весь путь между пунктами контроля времени'},
        schedule={'days': 5, 'stages': None, 'night': None, 'driver_changes': None, 'notes': 'побеждает экипаж с наименьшей суммой штрафного времени'},
        rules={'winner_by': 'penalty-points', 'formula': None, 'classes': None, 'championship': '1974 World Rally Championship (сокращённый сезон), этап 2', 'points': '20-15-12-10 … (по таблице итогов)', 'team_scoring': 'чемпионат мира — для марок'},
        result={'winner': 'Joginder Singh / David Doig', 'car': 'Mitsubishi Lancer 1600 GSR (№ 46)', 'time': '11:18:00 (штрафное время)', 'avg_kmh': None, 'starters': 99, 'classified': 16,
                'top': [['1', '46', 'Joginder Singh / David Doig', 'Mitsubishi Lancer 1600 GSR', '11:18:00'], ['2', '19', 'Björn Waldegård / Hans Thorszelius', 'Porsche 911', '11:46:00'], ['3', '10', 'Sandro Munari / Lofty Drews', 'Lancia Fulvia 1.6 Coupé HF', '12:22:00'], ['4', '14', 'Harry Källström / Claes Billstam', 'Datsun 260Z', '13:01:00']]},
        diff=['в игре зачёт по времени; в истории — по штрафному времени на пунктах контроля, без спецучастков'],
        src=allsrc(), sources={'S1': S74, 'S2': SM})
    for y, en_w, en_car, en_dates in ((1975, 'Ove Andersson / Arne Hertz', 'Peugeot 504', ('1975-03-27', '1975-03-31')), (1978, 'Jean-Pierre Nicolas / Jean-Claude Lefèbvre', None, ('1978-03-23', '1978-03-27'))):
        title = 'Rallye Safari %d' % y
        o = mc_de.parse(title, y)
        SD = r5.src('de', title)
        top = [[str(x['pos']), x['driver'] + ' / ' + x['codriver'], x['car'], x['time']] for x in o['top'][:6]]
        f = safari(y,
            name={'orig': '%s Safari Rally' % ('23rd' if y == 1975 else '26th'), 'ru': None}, date={'from': en_dates[0], 'to': en_dates[1]},
            route={'total_km': o['total_km'], 'base': 'Nairobi', 'points': None, 'time_controls': int(o['stages']), 'surface': o['surface'], 'note': 'в немецкой карточке «Prüfungen» — %s (для «Сафари» это участки между пунктами контроля времени)' % o['stages']},
            schedule={'days': 5, 'stages': None, 'night': None, 'driver_changes': None, 'notes': None},
            rules={'winner_by': 'penalty-points', 'formula': None, 'classes': None, 'championship': 'Rallye-Weltmeisterschaft %d, этап 3' % y, 'points': None, 'team_scoring': None},
            result={'winner': en_w, 'car': en_car or o['top'][0]['car'], 'time': o['top'][0]['time'] + ' (ч:мин, штрафное время)', 'avg_kmh': None, 'starters': None, 'classified': None, 'top_de': top},
            diff=(['в игре 5000 км, в истории %s км' % int(o['total_km'])] if abs(o['total_km'] - 5000) > 250 else []) + ['в игре месяц 4 (апрель), в истории — %s — %s' % en_dates],
            src={'held': 'S1', 'name': 'S1', 'date': 'S1+S2', 'route': 'S2', 'format': 'S2', 'start': 'S2', 'schedule': 'S2', 'rules': 'S2', 'result': 'S1+S2'}, sources={'S1': SM, 'S2': SD})
        f['missing_extra'] += ['result.starters', 'result.classified', 'rules.points']
        f['rules']['winner_by_note'] = 'по S1 (общая статья) и статьям 1973–1974 годов зачёт «Сафари» в эти годы шёл по штрафному времени; для %d года правило отдельно не описано' % y
        if y == 1975:
            f['conflict'] = ['победитель 1975: S1 (en) — Ove Andersson / Arne Hertz, Peugeot 504; S2 (de) — в таблице и карточке Björn Waldegård / Hans Thorszelius стоит и на 1-м (Peugeot 504), и на 3-м месте (Lancia Stratos) — явная ошибка немецкой статьи']
        if y == 1978:
            f['weather'] = 'необычно сильные дожди (S2)'
            f['src']['weather'] = 'S2'
            f['notes'] = ['Заводские команды Ford и Fiat-Lancia не приехали. Две аварии с посторонними машинами: пять погибших прохожих и четверо зрителей (S2).']
        F['safari-%d' % y] = f
    # ---- Тамагава
    S = r5.src('ja', '多摩川スピードウェイ')
    ven = {'name': '多摩川スピードウェイ (Tamagawa Speedway, «Olympia Speedway»)', 'place': 'Кавасаки, район Накахара, пойма реки Тама', 'country': 'JP', 'variant': '1936 — 1950-е', 'lap_km': 1.2, 'direction': 'counter-clockwise', 'laps': None, 'dist_km': None,
           'surface': 'грунт (без покрытия до закрытия)', 'width_m': 20, 'capacity': 'около 30 000', 'opened': '1936-05-09', 'lat': 35.586700, 'lon': 139.663158}
    F['tamagawa-1936'] = P(
        name={'orig': '第1回全国自動車競走大会 (1-й Всеяпонский автомобильный гоночный турнир)', 'ru': None, 'organiser': '日本自動車競走倶楽部 (Японский автомобильный гоночный клуб)'},
        date={'from': '1936-06-07', 'to': '1936-06-07'}, venue=ven, format='oval',
        schedule={'days': 1, 'stages': None, 'night': False, 'driver_changes': None, 'notes': 'более 10 000 зрителей; на открытии — генералы армии'},
        rules={'winner_by': None, 'formula': None, 'classes': ['отечественные машины', 'иностранные и переделанные машины'], 'championship': None},
        prizes=[{'name': 'класс отечественных машин', 'to': 'Ohta (オオタ号, гоночная машина ручной сборки Ohta Jidosha)', 'by': None}],
        result={'winner': None, 'car': None, 'note': 'источник называет только победителя класса отечественных машин — Ohta; заводская команда Nissan проиграла; Соитиро Хонда на «Хамамацу» перевернулся после столкновения и был тяжело ранен'},
        notes=['В октябре 1936 года прошёл 2-й турнир: 10 категорий, приз Robert Bosch, 20–30 тысяч зрителей; победил Nissan.'],
        diff=['в игре 24 км — длина заездов в источнике не названа; круг 1,2 км, грунтовый овал против часовой стрелки', 'в игре месяц 6 — верно (7 июня 1936 года)'],
        not_applicable=['rules.championship', 'rules.points', 'rules.team_scoring', 'start.interval', 'schedule.stages'], missing_extra=['result.winner', 'rules.winner_by', 'venue.laps'],
        src=allsrc(keys='held name date venue format schedule rules prizes result'.split()), sources={'S1': S}, searched=S['url'])
    F['tamagawa-1938'] = P(
        name={'orig': '第4回全国自動車競走大会 (4-й Всеяпонский автомобильный гоночный турнир)', 'ru': None},
        date={'from': '1938-04-17', 'to': '1938-04-17'}, venue=ven, format='oval',
        schedule={'days': 1, 'stages': None, 'night': False, 'driver_changes': None, 'notes': 'одновременно — всеяпонский чемпионат мотоциклов; последняя автомобильная гонка на треке: из-за войны с Китаем бензин стали выдавать по карточкам'},
        rules={'winner_by': None, 'formula': None, 'classes': None, 'championship': None},
        result={'winner': None, 'car': None},
        notes=['3-й турнир прошёл 16 мая 1937 года (в списке игры 1937 года нет): победила заводская команда Ohta, Nissan не участвовал.'],
        diff=['в игре месяц 6, в истории — 17 апреля 1938 года', 'в игре 24 км — длина заездов в источнике не названа'],
        not_applicable=['rules.championship', 'rules.points', 'rules.team_scoring', 'start.interval', 'schedule.stages'], missing_extra=['result.winner', 'rules.winner_by', 'rules.classes', 'prizes'],
        src=allsrc(keys='held name date venue format schedule'.split()), sources={'S1': S}, searched=S['url'])
    json.dump(F, open(os.path.join(r5.HERE, 'facts', 'more.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(F), 'more facts')

if __name__ == '__main__':
    main()
