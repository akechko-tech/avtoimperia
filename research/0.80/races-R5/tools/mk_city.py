#!/usr/bin/env python3
"""Факты для гонок «город — город» и марафонов (прочитаны и переписаны вручную из статей) → facts/city.json."""
import json, os
import r5

def P(**kw):
    d = {'held': True, 'name': None, 'date': None, 'venue': None, 'route': None, 'format': None,
         'start': {'type': None, 'first_time': None, 'interval': None},
         'schedule': {'days': None, 'stages': None, 'night': None, 'driver_changes': None, 'notes': None},
         'rules': {'winner_by': None, 'formula': None, 'classes': None, 'championship': None, 'points': None, 'team_scoring': None},
         'prizes': [], 'result': {'winner': None, 'car': None, 'time': None, 'avg_kmh': None, 'starters': None, 'classified': None, 'pole': None, 'fastest_lap': None},
         'weather': None, 'diff': [], 'src': {}, 'sources': {}}
    for k, v in kw.items():
        if isinstance(v, dict) and isinstance(d.get(k), dict):
            d[k].update(v)
        else:
            d[k] = v
    return d

def allsrc(keys='held name date route format start schedule rules prizes result'.split(), s='S1'):
    return {k: s for k in keys}

def main():
    F = {}
    NA1 = ['rules.championship', 'rules.points', 'rules.team_scoring']
    # ---- Париж — Бордо — Париж, 1895
    F['pbp-1895'] = P(
        name={'orig': 'Paris–Bordeaux–Paris', 'ru': None, 'later_called': 'I Grand Prix de l\'A.C.F. (название задним числом, с 1920-х)'},
        date={'from': '1895-06-11', 'to': None, 'note': 'старт 11 июня 1895 года; Левассор был в пути 48 ч 48 мин'},
        route={'total_km': 1178, 'points': [{'place': 'Paris', 'km': 0}, {'place': 'Bordeaux', 'km': None}, {'place': 'Paris', 'km': 1178}], 'note': 'дорога Париж — Бордо и обратно'},
        format='city-to-city',
        schedule={'days': None, 'stages': 1, 'night': True, 'driver_changes': 'смена водителя была предусмотрена в Бордо; Левассор приехал раньше срока, сменщика не нашли, и он поехал обратно сам (выехал из Бордо в 2:30 ночи)', 'notes': 'без остановки на ночь: Левассор провёл за рулём двое суток'},
        rules={'winner_by': 'time', 'formula': 'главный приз — только четырёхместным машинам; двухместные (Левассор, Ригуло) в зачёт главного приза не шли', 'classes': None},
        prizes=[{'name': 'Главный приз (официальный победитель)', 'to': 'Paul Koechlin', 'car': 'Peugeot (№ 16), четырёхместный', 'time': '59:48:00', 'by': None}],
        result={'winner': 'Émile Levassor (первый на финише; на главный приз не имел права — двухместная машина)', 'car': 'Panhard & Levassor, 1205 cc (№ 5)', 'time': '48:48:00', 'avg_kmh': 24.54,
                'starters': 21, 'classified': 9, 'entrants': 30, 'official_winner': 'Paul Koechlin (Peugeot), 59:48:00, третий на финише',
                'top': [['1', '5', 'Émile Levassor', 'Panhard & Levassor', '48:48:00'], ['2', '15', 'Louis Rigoulot', 'Peugeot', '54:35:00'], ['3', '16', 'Paul Koechlin', 'Peugeot', '59:48:00'], ['4', '8', 'Auguste Doriot', 'Peugeot', '59:49:00'], ['5', '12', 'Hans Thum', 'Benz / Roger', '64:30:00'], ['6', '7', 'Émile Mayade', 'Panhard & Levassor', '72:14:00'], ['7', '28', 'René de Knyff', 'Panhard & Levassor', '78:07:00'], ['8', '13', 'Émile Roger', 'Roger', '82:48:00'], ['9', '24', 'Amédée Bollée', 'Bollée', '90:03:00']]},
        diff=['в игре победитель — Левассор; в истории он первым приехал (48:48), но главный приз и звание победителя получил Поль Кёшлен (Peugeot, 59:48): приз был только для четырёхместных машин'],
        not_applicable=NA1 + ['start.interval'], missing_extra=['date.to', 'start.type'],
        src=allsrc(), sources={'S1': r5.src('en', 'Paris–Bordeaux–Paris')})
    # ---- Париж — Марсель — Париж, 1896
    st = [(1, '1896-09-24', 178, 'Paris, Versailles, Corbeil, Melun, Montereau, Sens, Joigny, Auxerre'), (2, '1896-09-25', 151, 'Auxerre, Vermenton, Avallon, Vitteaux, Dijon'),
          (3, '1896-09-26', 198, 'Dijon, Beaune, Chagny, Chalon-sur-Saône, Tournus, Mâcon, Villefranche-sur-Saône, Lyon'), (4, '1896-09-27', 219, 'Lyon, Vienne, Saint-Vallier, Valence, Montélimar, Orange, Avignon'),
          (5, '1896-09-28', 101, 'Avignon, Orgon, Sénas, Salon-de-Provence, Aix-en-Provence, Marseille'), (6, '1896-09-29', 101, 'Marseille, Aix-en-Provence, Salon-de-Provence, Sénas, Orgon, Avignon'),
          (7, '1896-09-30', 219, 'Avignon, Orange, Montélimar, Valence, Saint-Vallier, Vienne, Lyon'), (8, '1896-10-01', 198, 'Lyon, Villefranche-sur-Saône, Mâcon, Tournus, Chalon-sur-Saône, Chagny, Beaune, Dijon'),
          (9, '1896-10-02', 209, 'Dijon, Vitteaux, Avallon, Vermenton, Auxerre, Joigny, Sens'), (10, '1896-10-03', 137, 'Sens, Montereau, Melun, Corbeil, Paris (boulevard Maillot)')]
    F['pmp-1896'] = P(
        name={'orig': 'Paris–Marseille–Paris', 'ru': None, 'later_called': 'II Grand Prix de l\'A.C.F. (задним числом)', 'organiser': 'Automobile Club de France'},
        date={'from': '1896-09-24', 'to': '1896-10-03'},
        route={'total_km': 1710, 'stages': [{'stage': n, 'day': n, 'date': d, 'km': km, 'places': pl.split(', ')} for n, d, km, pl in st],
               'start_place': 'Paris, place de l\'Étoile', 'finish_place': 'Paris, boulevard Maillot', 'note': 'сумма длин этапов в таблице источника — 1711 км'},
        format='stage-marathon',
        schedule={'days': 10, 'stages': 10, 'night': False, 'driver_changes': 'Левассор после аварии на 4-м этапе передал руль механику д\'Остингу в Авиньоне', 'notes': '10 дневных этапов без дней отдыха; за неделю до старта, 20 сентября, — отборочный пробег Париж — Мант — Париж для мотоциклов и трициклов легче 150 кг'},
        rules={'winner_by': 'time', 'formula': 'первая гонка АКФ, где победителем считался показавший лучшее время (без оценок жюри)', 'classes': ['A1', 'A2', 'B', 'C']},
        prizes=[{'name': 'Класс B (трициклы)', 'to': 'Paul Viet', 'car': 'De Dion-Bouton tricycle', 'time': '71:01:05', 'by': None},
                {'name': 'Класс A2', 'to': 'Marius Berliet (в тексте статьи — Berlet)', 'car': 'Peugeot (№ 46)', 'time': '75:26:24', 'by': None}],
        result={'winner': 'Émile Mayade', 'car': 'Panhard et Levassor 8 hp, четырёхцилиндровый, четырёхместный (№ 6)', 'time': '67:42:58', 'avg_kmh': None, 'starters': 32, 'classified': 14,
                'starters_note': 'в тексте — 32 участника на старте, в сводке итогов — 31 заявка; финишировали 14',
                'top': [['1', '6', 'Émile Mayade', 'Panhard et Levassor', '67:42:58', 'A1'], ['2', '8', 'Merkel', 'Panhard et Levassor', '68:11:05', 'A1'], ['3', '13', 'Paul Viet', 'De Dion-Bouton tricycle', '71:01:05', 'B'], ['4', '5', 'Émile Levassor / Charles d\'Hostingue', 'Panhard et Levassor', '71:23:22', 'A1'], ['5', '51', 'Collomb', 'De Dion-Bouton tricycle', '71:30:12', 'B'], ['6', '46', 'Marius Berliet', 'Peugeot', '75:26:24', 'A2']],
                'stage1_winner': 'Lejane (Léon Bollée), 31,9 км/ч'},
        conflict=['число стартовавших: 32 (текст) и 31 (сводка итогов) в одной статье'],
        not_applicable=NA1, missing_extra=['start.type'],
        src=allsrc(), sources={'S1': r5.src('en', 'Paris–Marseille–Paris')})
    # ---- Париж — Амстердам — Париж, 1898
    st = [(1, 'Champigny — Château d\'Ardenne', 294.90, 'Fernand Charron', 'Panhard & Levassor', '6:56:07', 42.52), (2, 'Château d\'Ardenne — Nijmegen', 251.35, 'Gilles Hourgières', 'Panhard & Levassor', '6:00:23', 41.84),
          (3, 'Nijmegen — Amsterdam', 112.00, 'Léonce Girardot', 'Panhard & Levassor', '2:20:40', 47.77), (4, 'Amsterdam — Liège', 269.55, 'Fernand Charron', 'Panhard & Levassor', '5:30:43', 48.90),
          (5, 'Liège — Verdun', 259.90, '«Gaudry» (Étienne Giraud)', 'Amédée Bollée', '5:57:09', 43.66), (6, 'Verdun — Paris', 243.30, 'Fernand Charron', 'Panhard & Levassor', '5:34:08', 43.69)]
    F['pap-1898'] = P(
        name={'orig': 'Paris–Amsterdam–Paris', 'ru': None, 'later_called': 'III Grand Prix de l\'A.C.F. (задним числом)', 'organiser': 'Automobile Club de France'},
        date={'from': '1898-07-07', 'to': '1898-07-13'},
        route={'total_km': 1431, 'stages': [{'stage': n, 'route': r, 'km': km, 'winner': w, 'car': c, 'time': t, 'kmh': v} for n, r, km, w, c, t, v in st], 'note': 'сумма шести этапов по таблице — 1431,0 км'},
        format='stage-marathon',
        schedule={'days': 7, 'stages': 6, 'night': None, 'driver_changes': None, 'notes': '7 дней, 6 этапов'},
        rules={'winner_by': 'time', 'formula': 'Catégorie Vitesse (скоростная)', 'classes': ['A — 2–3 места', 'B — 4 места', 'C — общий']},
        prizes=[],
        result={'winner': 'Fernand Charron', 'car': 'Panhard & Levassor', 'time': '33:04:34', 'avg_kmh': 43.26, 'starters': 25, 'classified': 15,
                'starters_note': 'посчитано по таблицам статьи: 15 финишировавших и 10 сошедших (класс A скоростной категории)',
                'top': [['1', 'Fernand Charron', 'Panhard & Levassor', '33:04:34'], ['2', 'Léonce Girardot', 'Panhard & Levassor', '33:25:18'], ['3', '«Gaudry» (Étienne Giraud)', 'Amédée Bollée', '34:08:58'], ['4', 'René de Knyff', 'Panhard & Levassor', '34:58:50'], ['5', 'René Loysel', 'Amédée Bollée', '35:19:09']]},
        diff=['в игре 1430 км, в истории 1431 км'], not_applicable=NA1, missing_extra=['start.type', 'prizes'],
        src=allsrc(), sources={'S1': r5.src('en', '1898 Paris–Amsterdam–Paris')})
    # ---- Кубок Гордона Беннетта 1900: Париж — Лион
    F['gb1900-1900'] = P(
        name={'orig': 'I Coupe Internationale (Gordon Bennett Cup)', 'ru': None, 'organiser': 'Automobile Club de France'},
        date={'from': '1900-06-14', 'to': '1900-06-14'},
        route={'total_km': 568.66, 'points': [{'place': x} for x in ['Ville-d\'Avray (Paris)', 'Versailles', 'Limours', 'Chartres', 'Bonneval', 'Châteaudun', 'Orléans', 'Gien', 'Briare', 'Nevers', 'Moulins', 'Roanne', 'L\'Arbresle', 'Lyon']],
               'note': '353,35 мили; прямой путь оказался короче разрешённого правилами, поэтому добавили крюк через Шартр и Шатодён'},
        format='city-to-city',
        start={'type': 'mass', 'first_time': '03:14', 'interval': None, 'note': 'все пять машин стартовали вместе по флагу из Виль-д\'Авре'},
        schedule={'days': 1, 'stages': 1, 'night': False, 'driver_changes': None, 'notes': 'разрешение на гонку получено только днём 12 июня; маршрут местами не был размечен, карт участникам не дали'},
        rules={'winner_by': 'time', 'formula': 'кубок национальных клубов: не более трёх машин от страны; машина целиком построена в своей стране; длина гонки 550–650 км; гонка — между 15 мая и 15 августа; следующую гонку проводит клуб победителя',
               'classes': None, 'team_scoring': 'зачёт стран (клубов)'},
        prizes=[{'name': 'Coupe Internationale (кубок Гордона Беннетта)', 'to': 'Automobile Club de France (Франция) — Fernand Charron', 'car': 'Panhard', 'by': 'James Gordon Bennett Jr.'}],
        result={'winner': 'Fernand Charron', 'car': 'Panhard', 'time': '9:09:00', 'avg_kmh': round(568.66 / 9.15, 2), 'avg_kmh_note': 'посчитано: 568,66 км за 9:09:00', 'starters': 5, 'classified': 2,
                'top': [['1', 'Fernand Charron (FRA)', 'Panhard', '9:09:00'], ['2', 'Léonce Girardot (FRA)', 'Panhard', '10:36:23']],
                'retired': ['Camille Jenatzy (BEL), Snoeck-Bolide — авария', 'René de Knyff (FRA), Panhard — трансмиссия', 'Alexander Winton (USA), Winton — колесо']},
        diff=['в игре 566 км, в истории 568,66 км', 'в игре старт «по одному» (тип road); в истории все пять машин ушли вместе в 3:14'],
        not_applicable=['rules.championship', 'rules.points', 'start.interval'],
        src=allsrc(), sources={'S1': r5.src('en', '1900 Gordon Bennett Cup')})
    # ---- Париж — Мадрид, 1903
    F['pm1903-1903'] = P(
        name={'orig': 'Course Paris–Madrid', 'ru': None, 'organiser': 'Automobile Club de France и Real Automóvil Club de España'},
        date={'from': '1903-05-24', 'to': '1903-05-24', 'note': 'гонка рассчитана на 24–27 мая; остановлена в Бордо после первого этапа'},
        route={'total_km_planned': 1307, 'km_run': 552,
               'legs': [{'leg': 1, 'from': 'Versailles', 'to': 'Bordeaux', 'km': 552, 'run': True, 'via': ['Saint-Cyr', 'Trappes', 'Coignières', 'Le Perray', 'Rambouillet', 'Chartres', 'Tours', 'Poitiers', 'Ruffec', 'Angoulême', 'Chevanceaux', 'Guîtres', 'Libourne'], 'controls': ['Rambouillet', 'Chartres', 'Poitiers']},
                        {'leg': 2, 'from': 'Bordeaux', 'to': 'Vitoria', 'km': 335, 'run': False}, {'leg': 3, 'from': 'Vitoria', 'to': 'Madrid', 'km': 420, 'run': False}],
               'start_place': 'Versailles, у Pièce d\'eau des Suisses'},
        format='city-to-city',
        start={'type': 'interval', 'first_time': '03:45', 'interval': '1 мин (в другом разделе той же статьи — 2 мин)', 'note': 'по расписанию 3:30, из-за плохой видимости — 3:45; старт длился до 6:45; порядок — по жребию среди записавшихся в первые 30 дней, далее по очереди записи; первым ушёл Чарльз Джарротт (De Dietrich)'},
        schedule={'days': 1, 'stages': 1, 'night': False, 'driver_changes': None, 'notes': 'закрытый парк после этапа: ремонт и заправка только в зачётное время; через города — колонной за комиссаром на велосипеде, это время вычиталось'},
        rules={'winner_by': 'time', 'formula': 'четыре весовые категории (сухая масса): до 250 кг, 250–400, 400–650, 650–1000 кг; в двух тяжёлых — водитель и механик (не легче 60 кг)', 'classes': ['Heavy cars (650–1000 кг)', 'Light cars (400–650 кг)', 'Voiturettes (250–400 кг)', 'до 250 кг']},
        prizes=[{'name': 'Light cars', 'to': 'Louis Renault', 'car': 'Renault', 'by': None}, {'name': 'Voiturettes', 'to': 'Masson', 'car': 'Clément', 'by': None}],
        result={'winner': 'Fernand Gabriel', 'car': 'Mors («Dauphin»)', 'time': '5:14', 'avg_kmh': 105, 'avg_kmh_note': 'в источнике — 65 миль/ч', 'starters': None, 'classified': None,
                'starters_note': 'по разным источникам стартовало от 220 до 275 машин', 'started_as': 168,
                'heavy': ['Fernand Gabriel (Mors)', 'Joseph Salleron (Mors)', 'Charles Jarrott (De Dietrich)'], 'light': ['Louis Renault (Renault)', 'Paul Baras (Darracq)', 'Page (Decauville)'], 'voiturettes': ['Masson (Clément)', 'Jules Barillier (Richard-Brasier)', 'Louis Wagner (Darracq)'],
                'deaths': 'от 6 до 8 погибших (гонщики и зрители), в их числе Марсель Рено'},
        weather='сухо: две недели без дождя, густая пыль на дорогах; на старте плохая видимость (S1)',
        conflict=['интервал старта: 1 минута (раздел Race) и 2 минуты (раздел The setup) в одной статье'],
        diff=['в игре 552 км — это только первый этап Версаль — Бордо; вся гонка была рассчитана на 1307 км в три этапа и остановлена в Бордо'],
        not_applicable=NA1, missing_extra=['result.starters', 'result.classified'],
        src=allsrc(keys='held name date route format start schedule rules prizes result weather'.split()), sources={'S1': r5.src('en', 'Paris–Madrid race')})
    # ---- Пекин — Париж, 1907
    F['peking-1907'] = P(
        name={'orig': 'Peking to Paris (Pékin–Paris, raid du journal Le Matin)', 'ru': None, 'organiser': 'газета Le Matin (вызов опубликован 31 января 1907 года)'},
        date={'from': '1907-06-10', 'to': '1907-08-10', 'note': 'старт от французского посольства в Пекине 10 июня; Боргезе прибыл в Париж 10 августа'},
        route={'total_km': 14994, 'points': [{'place': 'Peking (посольство Франции)'}, {'place': 'пустыня Гоби'}, {'place': 'озеро Байкал'}, {'place': 'Moscow'}, {'place': 'Paris'}], 'note': 'маршрут шёл вдоль телеграфной линии; топливо заранее развезли караваны верблюдов; Боргезе сделал крюк Москва — Санкт-Петербург — Москва ради обеда в честь экипажа'},
        format='stage-marathon',
        start={'type': 'mass', 'first_time': None, 'interval': None},
        schedule={'days': 62, 'stages': None, 'night': None, 'driver_changes': 'у Боргезе большую часть пути вёл шофёр Этторе Гвиццарди', 'notes': 'без помощи в пути; в каждой машине ехал журналист и слал телеграммы'},
        rules={'winner_by': 'time', 'formula': 'правил не было: приз получает первый, кто приедет в Париж', 'classes': None},
        prizes=[{'name': 'главный приз — магнум шампанского Mumm', 'to': 'Scipione Borghese', 'car': 'Itala 35/45 HP', 'by': None}],
        result={'winner': 'Prince Scipione Borghese / Ettore Guizzardi (журналист — Luigi Barzini)', 'car': 'Itala 35/45 HP, 7433 cc', 'time': None, 'avg_kmh': None, 'starters': 5, 'classified': 4, 'entrants': 40,
                'top': [['1', 'Scipione Borghese / Ettore Guizzardi', 'Itala'], ['2', 'Charles Godard / Jean du Taillis', 'Spyker'], ['3', 'Georges Cormier', 'De Dion-Bouton'], ['4', 'Victor Collignon', 'De Dion-Bouton']],
                'retired': ['Auguste Pons, Contal (трёхколёсный) — застрял в Гоби']},
        diff=['в игре 16 000 км, в истории 14 994 км', 'в игре тип «ралли»; в истории — пробег-гонка без правил: побеждает первый в Париже', 'в игре месяц 6 — совпадает со стартом (10 июня); финиш — 10 августа'],
        not_applicable=NA1 + ['start.interval', 'schedule.stages'], missing_extra=['result.time', 'start.first_time'],
        src=allsrc(), sources={'S1': r5.src('en', 'Peking to Paris')})
    # ---- Нью-Йорк — Париж, 1908
    F['nyparis-1908'] = P(
        name={'orig': '1908 New York to Paris Race', 'ru': None, 'organiser': 'газеты The New York Times и Le Matin'},
        date={'from': '1908-02-12', 'to': '1908-07-30', 'note': 'старт на Таймс-сквер 12 февраля в 11:15; Thomas Flyer прибыл в Париж 30 июля; итальянцы — в сентябре'},
        route={'total_km': 16700, 'total_km_note': 'около 16 700 км пройдено машиной-победителем',
               'points': [{'place': 'New York, Times Square'}, {'place': 'San Francisco', 'note': 'Thomas — за 41 сут 8 ч 15 мин'}, {'place': 'Valdez, Alaska', 'note': 'морем; путь через Аляску и Берингов пролив отменён'}, {'place': 'Япония', 'note': 'пароходом через Тихий океан'}, {'place': 'Vladivostok', 'note': 'морем'}, {'place': 'Сибирь и Маньчжурия'}, {'place': 'Paris'}]},
        format='stage-marathon',
        start={'type': 'mass', 'first_time': '11:15', 'interval': None, 'note': 'по выстрелу, шесть машин'},
        schedule={'days': 169, 'stages': None, 'night': None, 'driver_changes': None, 'notes': '169 дней'},
        rules={'winner_by': 'time', 'formula': 'время в пути со штрафами: Protos пришёл в Париж на четыре дня раньше, но получил 30 суток штрафа (не ехал через Японию и часть пути вёз машину по железной дороге)', 'classes': None, 'team_scoring': 'машины представляли страны: США, Германию, Италию, Францию (три)'},
        prizes=[{'name': 'кубок победителя (хранится с машиной в National Automobile Museum, Рино)', 'to': 'команда Thomas (США)', 'car': 'Thomas Flyer 1907', 'by': None}],
        result={'winner': 'George Schuster (команда США)', 'car': 'Thomas Flyer (1907)', 'time': '169 дней', 'avg_kmh': None, 'starters': 6, 'classified': 3,
                'top': [['1', 'George Schuster (USA)', 'Thomas Flyer'], ['2', 'Hans Koeppen (GER)', 'Protos'], ['3', '(ITA)', 'Züst']],
                'retired': ['De Dion-Bouton (FRA)', 'Motobloc (FRA)', 'Sizaire-Naudin (FRA)'], 'margin': '26 суток'},
        diff=['в игре 35 000 км; в истории машина-победитель прошла своим ходом около 16 700 км', 'в игре тип «ралли»; в истории — марафон со штрафными сутками', 'в игре месяц 2 — совпадает со стартом (12 февраля); финиш — 30 июля'],
        not_applicable=NA1[:2] + ['start.interval', 'schedule.stages'],
        src=allsrc(), sources={'S1': r5.src('en', '1908 New York to Paris Race')})
    json.dump(F, open(os.path.join(r5.HERE, 'facts', 'city.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(F), 'city facts')

if __name__ == '__main__':
    main()
