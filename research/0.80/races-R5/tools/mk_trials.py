#!/usr/bin/env python3
"""Факты: приз Геркомера 1905–1907, приз принца Генриха 1908–1910 (и далее — другие пробеги) → facts/trials.json."""
import json, os
import r5
from mk_city import P, allsrc

def main():
    F = {}
    NA = ['rules.championship', 'rules.points', 'start.interval', 'start.first_time']
    SH = r5.src('de', 'Herkomer-Konkurrenz')
    rules_h = {'winner_by': 'points', 'formula': 'туристские машины: не меньше четырёх удобных мест со спинками, капот, крылья, освещение, защита от дождя, инструмент, место для багажа; в каждой машине едет контролёр', 'classes': None,
               'winner_by_note': 'очки ставила комиссия; нарушения и даже проколы шин — штрафные очки', 'team_scoring': None}
    prize_h = {'name': 'Herkomer-Trophäe — серебряный кубок 40 кг работы Губерта фон Геркомера и портрет победителя его кисти', 'by': 'Hubert von Herkomer'}
    F['herkomer-1905'] = P(
        name={'orig': 'Herkomer-Konkurrenz (1905)', 'ru': None, 'organiser': 'Bayerischer Automobil-Club'},
        date=None, route={'total_km': 937.1, 'points': None}, format='rally-stages',
        schedule={'days': None, 'stages': None, 'night': None, 'driver_changes': None, 'notes': None},
        rules=rules_h, prizes=[dict(prize_h, to=None)],
        result={'winner': None, 'car': None, 'starters': 91, 'winner_note': 'по рекламному объявлению, I приз получил 45-сильный Metallurgique Виклера с кузовом Kruck; общим победителем трёх конкурсов (1905–1907) назван Эдгар Ладенбург'},
        diff=['в игре победитель 1905 года — Эдгар Ладенбург (Mercedes); источник называет Ладенбурга общим победителем всех трёх конкурсов, а про 1905 год приводит объявление о I призе машине Metallurgique — победителя 1905 года источник прямо не называет',
              'в игре 1500 км, в истории 937,1 км', 'в игре месяц 6; по заголовкам газет в ссылках статьи итог был в августе 1905 года (точные дни в статье не названы)'],
        conflict=['победитель 1905: I приз — Metallurgique (объявление), общий победитель трёх лет — Ладенбург'],
        not_applicable=NA, missing_extra=['date', 'route.points', 'result.winner'], src=allsrc(keys='held name route format rules prizes result'.split()), sources={'S1': SH}, searched=SH['url'])
    F['herkomer-1906'] = P(
        name={'orig': 'Herkomer-Konkurrenz (1906)', 'ru': None, 'organiser': 'Bayerischer Automobil-Club'},
        date={'from': '1906-06-06', 'to': '1906-06-12'},
        route={'total_km': 1700, 'points': [{'place': x} for x in ['Frankfurt', 'München', 'Linz', 'Wien', 'Klagenfurt', 'Innsbruck', 'München (Forstenrieder Park)']]}, format='rally-stages',
        schedule={'days': 7, 'stages': 6, 'night': None, 'driver_changes': None, 'notes': 'шесть этапов'},
        rules=rules_h, prizes=[dict(prize_h, to='Rudolf Stöss', car='Horch 18/20')],
        result={'winner': 'Dr. Rudolf Stöss', 'car': 'Horch 18/20', 'starters': 159},
        diff=['в игре 1500 км, в истории 1700 км'], not_applicable=NA, src=allsrc(keys='held name date route format schedule rules prizes result'.split()), sources={'S1': SH})
    F['herkomer-1907'] = P(
        name={'orig': 'Herkomer-Konkurrenz (1907)', 'ru': None, 'organiser': 'Bayerischer Automobil-Club'},
        date=None, route={'total_km': 1818.7, 'points': None}, format='rally-stages',
        schedule={'days': None, 'stages': None, 'night': None, 'driver_changes': None, 'notes': 'добавлены зрелищные испытания: на километр, в гору и на скорость'},
        rules=rules_h, prizes=[dict(prize_h, to='Edgar Ladenburg (общий победитель трёх конкурсов)'), {'name': 'золотая плакетка 1907', 'to': 'Prinzessin von Isenburg', 'by': None}],
        result={'winner': None, 'car': None, 'starters': 161, 'winner_note': 'общий победитель трёх конкурсов — Эдгар Ладенбург (Мюнхен); победителя именно 1907 года источник отдельно не называет'},
        diff=['в игре 1500 км, в истории 1818,7 км', 'в игре месяц 2 (февраль) — даты 1907 года в источнике нет; в 1906 году конкурс шёл 6–12 июня'],
        not_applicable=NA, missing_extra=['date', 'route.points', 'result.winner'], src=allsrc(keys='held name route format schedule rules prizes result'.split()), sources={'S1': SH}, searched=SH['url'])
    # ---- Prinz-Heinrich-Fahrt
    SP = r5.src('de', 'Prinz-Heinrich-Fahrt')
    rules_p = {'winner_by': 'points', 'formula': 'только четырёхместные туристские машины с тремя людьми на борту; гоночные не допускались; в каждой машине — контролёр', 'classes': None,
               'winner_by_note': 'длинные перегоны и скоростные испытания на закрытой дороге (старт по одному); в источнике формула подсчёта не приведена', 'team_scoring': None}
    prize_p = {'name': 'приз принца Генриха — серебряная модель туристской машины, 13,5 кг', 'by': 'Prinz Heinrich von Preußen'}
    F['henry-1908'] = P(
        name={'orig': '1. Prinz-Heinrich-Fahrt', 'ru': None, 'organiser': 'Kaiserlicher Automobil-Club'}, date={'from': '1908-06-09', 'to': '1908-06-18'},
        route={'total_km': 2200, 'points': [{'place': x} for x in ['Berlin', 'Stettin', 'Kiel', 'Hamburg', 'Hannover', 'Köln', 'Trier', 'Frankfurt a. M.']],
               'tests': [{'type': 'Flachrennen', 'place': 'Itzehoe', 'km': 9, 'winner': 'Fritz Erle'}, {'type': 'Bergrennen', 'place': 'Bacharach am Rhein', 'km': 6, 'winner': 'Fritz Erle', 'time': '4:27'}]},
        format='rally-stages', start={'type': 'interval', 'note': 'на скоростных испытаниях машины стартовали по одной'},
        schedule={'days': 10, 'stages': None, 'night': None, 'driver_changes': None, 'notes': 'два скоростных испытания: 9 км по равнине у Итцехо и 6 км в гору у Бахараха'},
        rules=rules_p, prizes=[dict(prize_p, to='Fritz Erle', car='Benz')],
        result={'winner': 'Fritz Erle', 'car': 'Benz', 'starters': 129, 'second': 'Pöge (Mercedes) — имя в источнике не названо'},
        not_applicable=NA, src=allsrc(), sources={'S1': SP})
    F['henry-1909'] = P(
        name={'orig': '2. Prinz-Heinrich-Fahrt', 'ru': None, 'organiser': 'Kaiserlicher Automobil-Club'}, date={'from': '1909-06-10', 'to': '1909-06-18'},
        route={'total_km': 1857, 'points': [{'place': 'Berlin', 'day': 1}, {'place': 'Breslau', 'day': 1}, {'place': 'Tatranská Lomnica (Tatrafüred)', 'day': 2}, {'place': 'Budapest', 'day': 3, 'note': 'воскресенье — день отдыха и выставка'}, {'place': 'Wien', 'day': 5, 'note': 'на следующий день — выставка машин'}, {'place': 'Salzburg', 'day': 7}, {'place': 'München', 'day': 8}],
               'tests': [{'type': 'Flachrennen', 'place': 'Guben — Krossen', 'km': 6, 'winner': 'Wilhelm Opel', 'time': '3:39'}, {'type': 'Flachrennen', 'place': 'Forstenrieder Park, München', 'km': 5.5}]},
        format='rally-stages', start={'type': 'interval', 'note': 'на скоростных испытаниях — по одной машине'},
        schedule={'days': 9, 'stages': 6, 'night': None, 'driver_changes': None, 'notes': 'шесть ходовых дней, день отдыха в Будапеште и выставка в Вене'},
        rules=rules_p, prizes=[dict(prize_p, to='Wilhelm Opel', car='Opel')],
        result={'winner': 'Wilhelm Opel', 'car': 'Opel', 'starters': 108, 'second': 'Pöge (Mercedes) — имя в источнике не названо'},
        diff=['в игре 2200 км, в истории 1857 км'], not_applicable=NA, src=allsrc(), sources={'S1': SP})
    days = [('1910-06-02', 'Berlin — Braunschweig', 247.8, 'первое скоростное испытание у Гентина: прямая 6 км, 500 м разгона, зачётные 5,5 км с ходу'), ('1910-06-03', 'Braunschweig — Kassel', 322.1, None), ('1910-06-04', 'Kassel — Nürnberg', 334.0, None),
            ('1910-06-05', 'Nürnberg — день отдыха', 0, None), ('1910-06-06', 'Nürnberg — Straßburg', 356, None), ('1910-06-07', 'Straßburg — Metz', 334.8, 'второе скоростное испытание у Хайлигкройца (Эльзас): прямая 6 км, зачётные 5,5 км с ходу'), ('1910-06-08', 'Metz — Homburg v. d. H.', 349.8, None)]
    F['henry-1910'] = P(
        name={'orig': '3. Prinz-Heinrich-Fahrt', 'ru': None, 'organiser': 'Kaiserlicher Automobil-Club'}, date={'from': '1910-06-02', 'to': '1910-06-08', 'note': '9 июня — банкет и вручение призов в Хомбурге'},
        route={'total_km': 1944.6, 'stages': [{'day': i + 1, 'date': d, 'route': r, 'km': km, **({'note': n} if n else {})} for i, (d, r, km, n) in enumerate(days)]},
        format='rally-stages', start={'type': 'interval', 'note': 'на скоростных испытаниях — по одной машине: старт с места, 500 м разгона, затем 5,5 км с ходу'},
        schedule={'days': 7, 'stages': 6, 'night': None, 'driver_changes': None, 'notes': 'шесть ходовых дней и день отдыха в Нюрнберге'},
        rules=dict(rules_p, formula=rules_p['formula'] + '; правила 1910 года выгодны длинноходным высокооборотным моторам больших машин'),
        prizes=[dict(prize_p, to='Ferdinand Porsche — и за 1910 год, и по жребию за все три года (у каждого из трёх победителей по одной победе)', car='Austro-Daimler')],
        result={'winner': 'Ferdinand Porsche', 'car': 'Austro-Daimler', 'starters': None, 'note': 'первые три места — Austro-Daimler'},
        diff=['в игре 2200 км, в истории 1944,6 км'], not_applicable=NA, missing_extra=['result.starters'], src=allsrc(), sources={'S1': SP})
    for fn in ('alpen', 'thousand', 'russia', 'tamagawa', 'safari', 'early2'):
        if fn in globals(): globals()[fn](F)
    json.dump(F, open(os.path.join(r5.HERE, 'facts', 'trials.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(F), 'trials facts')

if __name__ == '__main__':
    main()
