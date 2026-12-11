#!/usr/bin/env python3
"""Факты: гонки в России 1907, 1908, 1913 и «Тысяча миль» 1900 → facts/rus.json."""
import json, os
import r5
from mk_city import P, allsrc

def main():
    F = {}
    NA = ['rules.championship', 'rules.points', 'rules.team_scoring']
    # ---- Москва — Санкт-Петербург, 1907
    S1 = r5.src('ru', 'Международная автомобильная выставка в Санкт-Петербурге (1907)'); S2 = r5.src('en', 'Arthur Duray')
    F['x80901-1907'] = P(
        name={'orig': 'Автогонка Москва — Санкт-Петербург (при I Международной автомобильной выставке)', 'ru': 'Автогонка Москва — Санкт-Петербург 1907 года',
              'organiser': 'комитет выставки, Санкт-Петербургский автомобиль-клуб и Московский автомобильный клуб'},
        date=None, route={'total_km': None, 'points': [{'place': 'Москва'}, {'place': 'Санкт-Петербург'}]}, format='city-to-city',
        rules={'winner_by': 'time', 'formula': None, 'classes': None},
        prizes=[{'name': 'Императорский приз — 1500 рублей', 'to': 'Arthur Duray (А. Дюрэ)', 'car': 'Lorraine-Dietrich', 'by': 'император'}],
        result={'winner': 'Arthur Duray', 'car': 'Lorraine-Dietrich (S1); De Dietrich 60 hp (S2)', 'time': '10:02', 'avg_kmh': None, 'starters': None, 'classified': None, 'margin': 'второй пришёл более чем на 7 часов позже'},
        diff=['в игре месяц 4 (апрель); дата гонки в источнике не названа — гонку устроили при выставке, открытой 19 мая — 4 июня 1907 года (стиль дат в источнике не указан)',
              'в игре 700 км — длина пути в источнике на 1907 год не названа (в 1908 году обратный маршрут — 686,5 км)'],
        not_applicable=NA, missing_extra=['date', 'route.total_km', 'start.type', 'result.starters', 'result.classified'],
        src=allsrc(keys='held name route format rules prizes result'.split()), sources={'S1': S1, 'S2': S2}, searched=S1['url'])
    # ---- Санкт-Петербург — Москва, 1908
    S1 = r5.src('ru', 'Международная автомобильная выставка в Москве (1908)'); S2 = r5.src('en', 'Victor Hémery')
    F['x87575-1908'] = P(
        name={'orig': 'Автогонка Петербург — Москва (при II Международной автомобильной выставке в Москве)', 'ru': 'Автогонка Санкт-Петербург — Москва 1908 года'},
        date={'from': '1908-05-19', 'to': '1908-05-19', 'note': 'дата как в источнике (стиль не указан; выставка шла 3–20 мая 1908 года); награждение — 20 мая на Красной площади'},
        route={'total_km': 686.5, 'points': [{'place': 'Санкт-Петербург', 'km': 0}, {'place': 'Москва', 'km': 686.5}]}, format='city-to-city',
        schedule={'days': 1, 'stages': 1, 'night': None, 'driver_changes': None, 'notes': None},
        rules={'winner_by': 'time', 'formula': None, 'classes': None},
        result={'winner': 'Victor Hémery (Виктор Эмери)', 'car': 'Benz', 'time': '8:33:48', 'avg_kmh': 80.2, 'starters': 27, 'classified': 10},
        diff=['в игре месяц 4 (апрель), в истории — 19 мая 1908 года (по источнику)', 'в игре 700 км, в истории 686,5 км'],
        not_applicable=NA, missing_extra=['start.type', 'prizes', 'rules.formula'],
        src=allsrc(keys='held name date route format schedule rules result'.split()), sources={'S1': S1, 'S2': S2})
    # ---- Гран-при Санкт-Петербургского автоклуба, 1913
    S1 = r5.src('ru', 'Гран-при Санкт-Петербургского автоклуба 1913 года'); S2 = r5.src('en', 'Russian Grand Prix')
    F['x17567-1913'] = P(
        name={'orig': 'Гран-при Санкт-Петербургского автоклуба (СПАК) 1913 года', 'ru': 'Гран-при Санкт-Петербургского автоклуба 1913 года', 'en': 'Russian Grand Prix (1913)'},
        date={'from': '1913-06-07', 'to': '1913-06-07', 'note': 'дата как в источнике (стиль не указан)'},
        venue={'name': 'кольцо под Санкт-Петербургом', 'place': 'Красное Село — Лигово — станция Александрово', 'country': 'RU', 'variant': '1913', 'lap_km': 30.5, 'direction': None, 'laps': 7, 'dist_km': 213.5,
               'note': 'замкнутый четырёхугольник по дорогам общего пользования; длину не измеряли, заявлено 30,5 км; контролёры через каждые 1,5 версты; дистанция посчитана: 7 × 30,5 км'},
        format='road',
        start={'type': 'interval', 'first_time': '11:30', 'interval': '1 мин'},
        schedule={'days': 1, 'stages': None, 'night': False, 'driver_changes': None, 'notes': 'в Красном Селе — пункт десятиминутной нейтрализации на каждом круге'},
        rules={'winner_by': 'time', 'formula': None, 'classes': None},
        prizes=[{'name': 'зачёт по средней скорости на круге', 'to': 'Гребенщиков', 'car': 'Hupmobile', 'by': None, 'note': '2-й — Дюрей, 3-й — Риетти'},
                {'name': 'зачёт двигателей (масса машины, средняя скорость, число цилиндров, диаметр и ход поршня)', 'to': 'Дюрей (Arthur Duray)', 'car': 'Metallurgique 15/20', 'by': None, 'note': '2-й — Иванов, 3-й — Нотомб'}],
        result={'winner': 'Георгий Суворин', 'car': 'Benz 29/60 PS (№ 5)', 'time': '2:23:54.6', 'avg_kmh': round(213.5 / (2 + 23 / 60 + 54.6 / 3600), 2), 'avg_kmh_note': 'посчитано: 213,5 км за 2:23:54,6 (нейтрализация в это время, судя по описанию, не входит)',
                'starters': 18, 'classified': 8, 'entrants': 21,
                'top': [['1', '5', 'Суворин', 'Benz 29/60PS', '2:23:54.6'], ['2', '9', 'Иванов', 'Russo-Baltique C24/58', '+2:56.4'], ['3', '8', 'Нотомб (René Nothombe)', 'Metallurgique 27/80', '+5:24.4'], ['4', '18', 'Дюрай', 'Metallurgique 15/20', '+26:21.8'], ['5', '13', 'Эффрон', 'Vauxhall A', '+41:15.4']],
                'fastest_lap': 'Иванов (Russo-Baltique) — дважды лучшее время круга'},
        weather='со второго круга — сильный дождь (S1)',
        notes=['Русская статья помечена «нет источников» (2009); время и тройка призёров совпадают с английской статьёй (S2).'],
        diff=['в игре 700 км и тип «дорожная гонка между городами»; в истории — 7 кругов по кольцу 30,5 км под Петербургом, около 213,5 км'],
        not_applicable=NA + ['schedule.stages'], missing_extra=['rules.formula'],
        src=allsrc(keys='held name date venue format start schedule rules prizes result weather'.split()), sources={'S1': S1, 'S2': S2})
    # ---- Thousand Mile Trial, 1900
    S = r5.src('en', 'Rallying')
    F['thousand-1900'] = P(
        name={'orig': 'Thousand Mile Trial', 'ru': None, 'organiser': 'Automobile Club of Great Britain and Ireland'},
        date={'from': '1900-04', 'to': '1900-05', 'note': 'апрель — май 1900 года, 15 дней; точные дни в источнике не названы'},
        route={'total_km': None, 'points': None, 'note': 'кольцо через главные города Великобритании; 13 этапов (самый короткий — 43 мили); шесть подъёмов на холм или скоростных испытаний'},
        format='stage-marathon',
        schedule={'days': 15, 'stages': 13, 'night': None, 'driver_changes': None, 'notes': 'в дни отдыха и на обеденных остановках машины показывали публике в выставочных залах'},
        rules={'winner_by': None, 'formula': 'испытание на надёжность: средняя скорость на этапах — не выше законного предела 12 миль/ч', 'classes': None},
        result={'winner': None, 'car': None, 'starters': 70, 'starters_note': 'семьдесят машин, большей частью от торговых фирм'},
        diff=['в игре месяц 4 — совпадает (апрель — май 1900 года)', 'в игре 1600 км — в источнике длина названа только в названии (тысяча миль)'],
        not_applicable=NA + ['result.winner', 'result.car', 'result.time', 'result.avg_kmh', 'rules.winner_by', 'start.interval'],
        missing_extra=['date.from', 'route.points', 'route.total_km', 'prizes', 'start.type', 'result.classified'],
        src=allsrc(keys='held name date route format schedule rules result'.split()), sources={'S1': S}, searched=S['url'] + ' ; поиск en «Thousand Mile Trial 1900», «Thousand Miles Trial», «1000 Mile Trial» — отдельной статьи нет')
    # ---- Österreichische Alpenfahrt, 1910–1914
    SD = r5.src('de', 'Alpenfahrt'); SF = r5.src('fr', 'Rallye autrichien des Alpes'); SE = r5.src('en', 'Rallying'); SR = r5.src('en', 'James Radley')
    W = {1910: ('Fritz Roth', None, '«Sports Classe»'), 1911: ('Fritz Roth', None, 'в источнике в скобках стоит «BMW 328» — явная ошибка: такой машины в 1911 году не было'),
         1912: ('August Horch', 'Audi Type C «Alpensieger» 14/35', None), 1913: ('August Horch', 'Audi Type C «Alpensieger» 14/35', None), 1914: ('August Horch', 'Audi Type C «Alpensieger» 14/35', None)}
    passes = ['Katschberg', 'Kreuzberg', 'Turracher Höhe', 'Loiblpass', 'Wurzenpass', 'Pordoijoch', 'Rollepass', 'Broconpass', 'Falzaregopass', 'Mendelpass', 'Jaufenpass']
    for y in range(1910, 1915):
        w, car, note = W[y]
        late = y >= 1911
        f = P(
            name={'orig': 'Österreichische Alpenfahrt', 'ru': None, 'en': 'Austrian Alpine Trial', 'organiser': 'k. k. Österreichischer Automobil-Club'},
            date=None,
            route={'total_km': 3000 if late else None, 'total_km_note': 'около 3000 км примерно за 8 ходовых дней, около 400 км в день (общее описание 1911–1914 годов, S1)' if late else None,
                   'points': None, 'passes': passes if late else None, 'passes_note': 'перечень перевалов — общий для 1911–1914 годов, по годам не разделён' if late else None},
            format='rally-stages',
            schedule={'days': 8 if late else None, 'stages': None, 'night': False, 'driver_changes': None,
                      'notes': 'мотор нельзя глушить с утра до вечера — даже при смене шин и ободов; ночью машины стоят под открытым небом и утром должны завестись за одну минуту (S1, о 1911–1914 годах)' if late else None},
            rules={'winner_by': 'penalty-points', 'formula': 'туристские машины под строгим надзором', 'classes': None,
                   'winner_by_note': 'испытание на безотказность: штраф за остановки и опоздания; формула по годам в источниках не приведена'},
            result={'winner': w, 'car': car, 'winner_note': note},
            conflict=['год первой гонки: 1910 (S1 de, S2 fr) против 1909 (S3 en «Rallying»)'] + (['победитель 1914: S2 (fr) — August Horch (Audi); S4 (en «James Radley») — Джеймс Рэдли (Rolls-Royce) «won in 1914»; S3 — «звёздное выступление» Рэдли на Rolls-Royce Alpine Eagle'] if y == 1914 else []),
            diff=(['в игре 2500 км; по источнику — около 3000 км за восемь дней'] if late else ['в игре 2500 км — длина гонки 1910 года в источниках не названа']) + ['в игре месяц %d — дата в источниках не названа' % {1910: 6, 1911: 6, 1912: 6, 1913: 4, 1914: 6}[y]],
            not_applicable=NA + ['start.interval', 'start.first_time'],
            missing_extra=['date', 'route.points', 'prizes', 'result.starters', 'result.classified', 'start.type'] + ([] if car else ['result.car']) + ([] if late else ['route.total_km', 'schedule.days']),
            src={'held': 'S1+S2', 'name': 'S1', 'route': 'S1', 'format': 'S1', 'schedule': 'S1', 'rules': 'S1', 'result': 'S2'}, sources={'S1': SD, 'S2': SF, 'S3': SE, 'S4': SR}, searched=SD['url'] + ' ; ' + SF['url'])
        if y == 1914:
            f['prizes'] = [{'name': 'отмечен источником', 'to': 'James Radley / «Tubby» Ward (механик)', 'car': 'Rolls-Royce Silver Ghost «Alpine Eagle»', 'by': None, 'src': 'S3+S4'}]
            f['missing_extra'].remove('prizes')
        if y in (1912, 1913):
            f['notes'] = ['Джеймс Рэдли выступал на Rolls-Royce Silver Ghost в 1912 и 1913 годах (S4).']
        F['alpen-%d' % y] = f
    json.dump(F, open(os.path.join(r5.HERE, 'facts', 'rus.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(F), 'rus facts')

if __name__ == '__main__':
    main()
