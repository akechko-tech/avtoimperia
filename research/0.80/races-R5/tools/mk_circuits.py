#!/usr/bin/env python3
"""circuits.jsonl: варианты трасс подъёмов и треков, маршруты гонок «город — город», ралли и ралли-рейдов по годам.
Маршруты по годам берутся из уже собранных passports.jsonl; постоянные трассы описаны здесь (источник — в sources)."""
import json, os, re
import r5

def main():
    P = [json.loads(l) for l in open(os.path.join(r5.OUT, 'passports.jsonl'), encoding='utf-8')]
    by = {p['key']: p for p in P}
    out = []
    def add(**kw):
        d = {'circuit': None, 'place': None, 'country': None, 'variant': None, 'years': None, 'lap_km': None, 'length_km': None, 'direction': None, 'lat': None, 'lon': None,
             'corners': None, 'changes': None, 'maps': [], 'terrain': None, 'elev_m': {'min': None, 'max': None}, 'climb_m': None, 'used_by': [], 'sources': []}
        d.update(kw); out.append(d)
    S = lambda lang, t: r5.src(lang, t)
    # ---- подъёмы
    s = [S('en', 'Shelsley Walsh Speed Hill Climb')]
    ph = [{'commons': 'File:Shelsley Walsh Hill Climb - geograph.org.uk - 5796076.jpg', 'what': 'фото трассы (современное), не схема'}, {'commons': 'File:Looking towards the start point of the Shelsley Walsh Hill Climb, Shelsley Walsh (geograph 2936122).jpg', 'what': 'фото: вид на старт (современное)'}]
    add(circuit='Shelsley Walsh', place='Shelsley Walsh, Worcestershire', country='GB', variant='1905–1906', years=[1905, 1906], length_km=0.907, terrain='hill', climb_m=100, changes='первая трасса: 992 ярда (907 м)', maps=ph, used_by=['shelsley'], sources=s,
        notes='перепад 328 футов (100 м), средний уклон 10,9 %, самый крутой участок 16 %, местами не шире 3,66 м; схемы на Commons не найдено')
    add(circuit='Shelsley Walsh', place='Shelsley Walsh, Worcestershire', country='GB', variant='с 1907', years=[1907, 1999], length_km=0.914, terrain='hill', climb_m=100, changes='с 1907 года длина приведена к 1000 ярдам (914 м) и больше не менялась', maps=ph, used_by=['shelsley'], sources=s)
    s = [S('fr', 'Course de côte du Mont Ventoux')]
    add(circuit='Mont Ventoux', place='Bédoin — observatoire du sommet, Vaucluse', country='FR', variant='1902–1936 (старт в Бедуэне)', years=[1902, 1936], length_km=21.56, terrain='hill', climb_m=1600, used_by=['ventoux'], sources=s,
        changes='первая трасса; дорога открыта в 1882 году, асфальт — в 1934-м; с 1988 года — другая, 10-километровая трасса от виража Сент-Эстев до шале Рейнар',
        maps=[{'commons': 'File:Mont Ventoux course automobile 1904.jpg', 'what': 'фото гонки 1904 года, не схема'}, {'commons': 'File:Sommet de la côte du Ventoux (spectateurs de la course automobile, septembre1905) - btv1b6912553m.jpg', 'what': 'фото: вершина, зрители, сентябрь 1905 года'},
              {'commons': 'File:Course de côte du Mont Ventoux 1912, Ettore Bugatti sur une Bugatti à chaînes.jpg', 'what': 'фото 1912 года'}, {'commons': 'File:9-8-25, Mont Ventoux (course de côte), Benoist sur Delage (voiture de course) - btv1b53152090f.jpg', 'what': 'фото 9 августа 1925 года'}],
        notes='перепад «более 1600 м»; по названиям файлов Commons гонка 1905 года шла в сентябре, 1922 года — 6 августа, 1925 года — 9 августа (в паспорта не внесено: это подписи к фото, а не статья)')
    s = [S('fr', 'Course de côte Nice - La Turbie')]
    tph = [{'commons': 'File:Nice - course de côte de la Turbie - Rougier sur Voisin - btv1b9055178j.jpg', 'what': 'фото гонки (1920-е), не схема'}]
    for var, yrs, km, ch in (('1897', [1897, 1897], 16.6, 'из центра Ниццы по Генуэзской дороге (Большой Карниз) мимо обсерватории Мон-Гро до въезда в Ла-Тюрби (450 м над морем)'), ('1899', [1899, 1899], 16.19, None), ('1900', [1900, 1900], 16.6, 'категория «туризм» — 19,6 км'),
                             ('1901–1903', [1901, 1903], 15.5, None), ('с 1909', [1909, 1939], 6.3, 'укорочена ради безопасности: от въезда на Большой Карниз (бульвар Бишофсхайм, Ницца) до Кондамина (Вильфранш-сюр-Мер); в 1935 году поставлены два столба — старт и финиш')):
        add(circuit='Nice — La Turbie', place='Nice — La Turbie (Grande Corniche), Alpes-Maritimes', country='FR', variant=var, years=yrs, length_km=km, terrain='hill', changes=ch, maps=tph, used_by=['turbie'], sources=s, elev_m={'min': None, 'max': 450 if km > 10 else None})
    s = [S('fr', 'Course de côte du Semmering')]
    add(circuit='Semmering', place='перевал Земмеринг, Нижняя Австрия / Штирия', country='AT', variant='1899–1933', years=[1899, 1933], length_km=10.0, terrain='hill', elev_m={'min': None, 'max': 935}, used_by=['semmering'], sources=s,
        changes='все 19 гонок — ровно 10 км; позже (год не назван) трассу и покрытие меняли', maps=[{'commons': 'File:Rosenberger & Wilhelm Sebastian 1927 Semmering Rennen, Mercedes Benz SS.jpg', 'what': 'фото 1927 года, не схема'}, {'commons': 'File:Friedl Haerlin Semmering 1929 by Zapletal.jpg', 'what': 'фото 1929 года'}])
    s = [S('fr', 'Course de côte du col du Klausen'), S('de', 'Klausenrennen')]
    add(circuit='Klausenpass', place='Linthal (Glarus) — Klausenpasshöhe (Uri)', country='CH', variant='1922–1934', years=[1922, 1934], length_km=21.5, terrain='hill', climb_m=1237, elev_m={'min': None, 'max': 2000}, used_by=['klausen'], sources=s,
        corners=['Linthal (старт)', 'Urnerboden (плато)', 'Klausenpasshöhe (финиш)'], changes='136 поворотов, из них 57 «шпилек»; узкая грунтовая дорога; с 1993 года — «мемориалы» по асфальту',
        maps=[{'commons': 'File:1927 Klausenrennen.jpg', 'what': 'фото 1927 года, не схема'}, {'commons': 'File:Klausenrennen 1923 Steiger-Sport.jpg', 'what': 'фото 1923 года'}, {'commons': 'File:Anton Trieb Klausenrennen 1923.png', 'what': 'рисунок 1923 года'}],
        notes='высота перевала в источнике — «около 2000 м»')
    # ---- треки
    s = [S('en', 'Brooklands'), S('en', '1926 British Grand Prix'), S('en', 'Junior Car Club 200')]
    bm = [{'commons': 'File:Brooklands Circuit Layout.svg', 'what': 'схема трека (варианты трасс)'}]
    add(circuit='Brooklands', place='Weybridge, Surrey', country='GB', variant='Outer Circuit (1907–1939)', years=[1907, 1939], lap_km=4.453, lat=51.3489, lon=-0.4725, terrain='oval', maps=bm, used_by=['brooklands', 'jcc200 1921–1924'], sources=s,
        corners=['Members\' Banking', 'Railway Straight', 'Byfleet Banking', 'The Fork', 'Finishing Straight'], changes='бетонный овал шириной 100 футов, виражи до 30 футов высотой; открыт 17 июня 1907 года; с финишной прямой — 3,369 мили')
    add(circuit='Brooklands', place='Weybridge, Surrey', country='GB', variant='JCC 200, первая «искусственная» трасса (1925)', years=[1925, 1925], lap_km=None, terrain='oval', maps=bm, used_by=['jcc200 1925'], sources=s,
        changes='после виража Байфлит у развилки — влево, шпилька, обратно ко второй шпильке у развилки и на вираж Members; длина круга в источнике не названа')
    add(circuit='Brooklands', place='Weybridge, Surrey', country='GB', variant='Grand Prix circuit (1926)', years=[1926, 1927], lap_km=4.21, lat=51.3489, lon=-0.4725, terrain='oval', maps=bm, used_by=['bgp1926'], sources=s,
        corners=['Byfleet Banking', 'The Fork', 'Finishing Straight (две песчаные шиканы, пешеходный мост)', 'Railway Straight'], changes='от развилки прямо по финишной прямой с двумя песчаными шиканами; участок за холмом Members исключён')
    add(circuit='Brooklands', place='Weybridge, Surrey', country='GB', variant='JCC 200, вторая «искусственная» трасса (1926–1928)', years=[1926, 1928], lap_km=None, terrain='oval', maps=bm, used_by=['jcc200 1926–1928'], sources=s,
        changes='шпилька на подходе к виражу Members, возврат к развилке, вторая шпилька на финишную прямую с двумя шиканами; длина круга в источнике не названа')
    add(circuit='AVUS', place='Berlin', country='DE', variant='1926 (19,573 км)', years=[1926, 1926], lap_km=19.573, terrain='permanent', used_by=['avus1926'], sources=[S('en', '1926 German Grand Prix')], changes='вариант года Гран-при; годы действия схемы в источнике не названы')
    add(circuit='多摩川スピードウェイ (Tamagawa Speedway)', place='Кавасаки, пойма реки Тама', country='JP', variant='1936 — 1950-е', years=[1936, 1952], lap_km=1.2, direction='counter-clockwise', lat=35.5867, lon=139.663158, terrain='oval', used_by=['tamagawa'], sources=[S('ja', '多摩川スピードウェイ')],
        changes='грунтовый овал шириной 20 м, открыт 9 мая 1936 года; трибуна на дамбе; в 1952 году перестроен в бейсбольное поле', maps=[{'commons': 'File:Toyoko-Mekama map 1938.png', 'what': 'схема линий железной дороги Токио — Иокогама 1938 года (трек у моста через Таму), не схема трека'}, {'commons': 'File:Tamagawa speedway site03.JPG', 'what': 'фото остатков трибуны'}])
    add(circuit='Кольцо Гран-при Санкт-Петербургского автоклуба', place='Красное Село — Лигово — станция Александрово', country='RU', variant='1913', years=[1913, 1914], lap_km=30.5, terrain='public-roads', used_by=['x17567'], sources=[S('ru', 'Гран-при Санкт-Петербургского автоклуба 1913 года')],
        corners=['Красное Село (нейтрализация 10 минут)', 'Лигово', 'Александрово'], changes='замкнутый четырёхугольник; длину не измеряли — заявлено 30,5 км')
    add(circuit='Col de Turini (спецучасток ралли Монте-Карло)', place='La Bollène-Vésubie — Sospel (D70), Alpes-Maritimes', country='FR', variant='классический спецучасток (в обе стороны)', years=None, length_km=31, terrain='public-roads', elev_m={'min': 479, 'max': 1603}, used_by=['mcrally'], sources=[S('en', 'Monte Carlo Rally')],
        changes='Соспель — 479 м, высшая точка дороги D70 — 1603 м, средний уклон 6,7 %; обычно лёд и снег; «ночь Турини» («ночь длинных ножей»)', notes='в ТЗ высота Коль-де-Турини — 1607 м, в источнике — 1603 м')
    # ---- маршруты по годам из паспортов
    MAPS = {'gb1900-1900': [{'commons': 'File:1900GordonBennettRoute.svg', 'what': 'карта маршрута Париж — Лион 1900 года'}],
            'nyparis-1908': [{'commons': 'File:Great Race 1908 map.png', 'what': 'карта маршрута Нью-Йорк — Париж 1908 года'}],
            'pb1901-1901': [{'commons': 'File:Paris-Berlin 1901, carte de bienvenue aux concurrents.jpg', 'what': 'приветственная открытка участникам Париж — Берлин 1901 (не карта маршрута)'}],
            'pm1903-1903': [{'commons': 'File:Le départ de Paris-Madrid 1903 à Versailles (à partir de 4 heures du matin).jpg', 'what': 'фото старта в Версале, не карта'}],
            'dakar-1992': [{'commons': 'File:Paris-Sirte-Cape Town 1992 Official Route Map.jpg', 'what': 'официальная карта маршрута Париж — Сирт — Кейптаун 1992 года'}]}
    for y in range(1979, 1985):
        MAPS['dakar-%d' % y] = [{'commons': 'File:Paris - Dakar route (%d) ru.svg' % y, 'what': 'карта маршрута Париж — Дакар %d года (подписи по-русски)' % y}]
    for p in P:
        ro = p.get('route')
        if not ro or p.get('held') is False: continue
        srcs = [v for k, v in sorted(p['sources'].items())]
        name = (p.get('name') or {}).get('orig') or p['game']['name']
        d = {'circuit': name, 'key': p['key'], 'place': None, 'country': None, 'variant': str(p['year']), 'years': [p['year'], p['year']], 'lap_km': None,
             'length_km': ro.get('total_km') if isinstance(ro.get('total_km'), (int, float)) else None, 'direction': None, 'lat': None, 'lon': None, 'corners': None, 'changes': None,
             'maps': MAPS.get(p['key'], []), 'terrain': 'public-roads', 'elev_m': {'min': None, 'max': None}, 'climb_m': None, 'used_by': [p['id']], 'sources': srcs, 'route': ro}
        if isinstance(ro.get('total_km'), dict): d['length_km_range'] = ro['total_km']
        out.append(d)
    with open(os.path.join(r5.OUT, 'circuits.jsonl'), 'w', encoding='utf-8') as fo:
        for d in out:
            fo.write(json.dumps(d, ensure_ascii=False) + '\n')
    print(len(out), 'circuits/routes;', sum(1 for d in out if d['maps']), 'with Commons files;', sum(1 for d in out if any('карта' in m['what'] or 'схема трека' in m['what'] for m in d['maps'])), 'with real maps')

if __name__ == '__main__':
    main()
