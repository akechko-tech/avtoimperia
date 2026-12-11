#!/usr/bin/env python3
"""circuits.jsonl для R4: варианты трасс и маршрутов по годам. Из кэша: карточки статей о трассах (en), статьи серий,
итальянская статья о Милле Милье (маршруты по годам), паспорта (длина круга года). Запуск: python3 build_circuits.py"""
import sys, os, re, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import src, curated as C, parse_en as E
wk = E.wk
OUT = os.path.join(HERE, '..', 'circuits.jsonl')
PASS = [json.loads(l) for l in open(os.path.join(HERE, '..', 'passports.jsonl'), encoding='utf-8')]


def S(lang, title):
    t, s = C.ser(lang, title)
    return {'url': s['url'], 'lang': s['lang'], 'revid': s.get('revid') or 0, 'fetched': s.get('fetched')} if s else None


def coord(lang, title):
    t, s = C.ser(lang, title)
    m = re.search(r'\{\{[Cc]oord\|([^}]*)\}\}', t)
    if not m:
        return None, None
    a = [x.strip() for x in m.group(1).split('|')]
    try:
        if a[1] in 'NS' or (len(a) > 1 and re.match(r'^-?[\d.]+$', a[0]) and re.match(r'^-?[\d.]+$', a[1])):
            if a[1] in ('N', 'S'):
                lat = float(a[0]) * (1 if a[1] == 'N' else -1); lon = float(a[2]) * (1 if a[3] == 'E' else -1)
            else:
                lat, lon = float(a[0]), float(a[1])
            return round(lat, 4), round(lon, 4)
        i = next(k for k, x in enumerate(a) if x in ('N', 'S'))
        j = next(k for k, x in enumerate(a) if x in ('E', 'W'))
        def dms(v):
            v = [float(x) for x in v] + [0, 0]
            return v[0] + v[1] / 60 + v[2] / 3600
        lat = dms(a[:i]) * (1 if a[i] == 'N' else -1)
        lon = dms(a[i + 1:j]) * (1 if a[j] == 'E' else -1)
        return round(lat, 4), round(lon, 4)
    except Exception:
        return None, None


def files_log(q):
    lg = os.path.join(HERE, '..', 'fetch-log.tsv')
    for l in open(lg, encoding='utf-8'):
        a = l.rstrip('\n').split('\t')
        if a[0] == 'files' and a[2] == q:
            return json.loads(a[3])
    return []


def finfo(name):
    """Описание файла Commons, если оно уже в кэше (fetch_queue fileinfo)."""
    if src.cached('commons', name):
        d = wk.raw('commons', name)
        m = re.search(r'\|\s*[Dd]escription\s*=\s*(.*?)(?:\n\s*\||\n\}\})', d, re.S)
        return wk.plain(re.sub(r'\{\{(?:en|it|de|fr|es|sv)\|(?:1=)?', '', m.group(1)).replace('}}', ''))[:200] if m else ''
    return None


def M(name, what):
    d = {'commons': 'File:' + name, 'what': what}
    fi = finfo('File:' + name)
    if fi is not None:
        d['checked'] = True
        if fi:
            d['desc'] = fi
    return d


rows = []
# ---------------- Circuit de la Sarthe
ls, s = C.layouts('en', 'Circuit de la Sarthe')
lat, lon = coord('en', 'Circuit de la Sarthe')
SAR = {
    1923: ('треугольник дорог Ле-Ман — Мюльсан — Арнаж; от нынешних боксов трасса шла прямо в город до шпильки Понльё у моста через Юин; без твёрдого покрытия', 'Circuit de la Sarthe Le Mans 1921-1928.png',
           ['Pontlieue', 'Tertre Rouge', 'Ligne Droite des Hunaudières', 'Mulsanne', 'Arnage', 'Maison Blanche']),
    1929: ('объезд внутри города: шпилька Понльё убрана, круг короче', 'Circuit de la Sarthe Le Mans 1929-1931.png',
           ['Tertre Rouge', 'Ligne Droite des Hunaudières', 'Mulsanne', 'Arnage', 'Maison Blanche']),
    1932: ('город исключён совсем: новый участок от боксов через мост «Данлоп» и «эски» к Тертр-Руж; «классическая» схема 13,492 км', 'Circuit de La Sarthe Le Mans 1932-1967.png',
           ['Dunlop Curve', 'Esses', 'Tertre Rouge', 'Ligne Droite des Hunaudières', 'Mulsanne', 'Arnage', 'Maison Blanche']),
    1956: ('после катастрофы 1955 года расширена стартовая прямая у боксов', 'Circuit de La Sarthe Le Mans 1932-1967.png',
           ['Dunlop Curve', 'Esses', 'Tertre Rouge', 'Ligne Droite des Hunaudières', 'Mulsanne', 'Arnage', 'Maison Blanche']),
    1968: ('перед боксами добавлена шикана «Форд»; к гонке 1969 года поставлены отбойники, в 1971-м боксы отделены от трассы барьером', 'Circuit de la Sarthe Le Mans 1968-1971.png',
           ['Dunlop Curve', 'Esses', 'Tertre Rouge', 'Ligne Droite des Hunaudières', 'Mulsanne', 'Arnage', 'Maison Blanche', 'Ford Chicane']),
    1972: ('большая перестройка: новые боксы, первая и последняя прямые, быстрые «повороты Порше» в обход Мезон-Бланш; пост сигнальщиков перенесён на выход из поворота Мюльсан', 'Circuit de la Sarthe Le Mans 1972-1978.png',
           ['Dunlop Curve', 'Esses', 'Tertre Rouge', 'Ligne Droite des Hunaudières', 'Mulsanne', 'Arnage', 'Porsche Curves', 'Ford Chicane']),
    1979: ('из-за новой дороги изменён профиль Тертр-Руж (быстрый поворот с двумя апексами), убран второй мост «Данлоп»', 'Circuit de la Sarthe Le Mans 1979-1985.png',
           ['Dunlop Curve', 'Esses', 'Tertre Rouge', 'Ligne Droite des Hunaudières', 'Mulsanne', 'Arnage', 'Porsche Curves', 'Ford Chicane']),
    1986: ('новый отрезок с правым изломом перед поворотом Мюльсан — в обход построенной кольцевой развязки', 'Circuit de la Sarthe Le Mans 1986.png',
           ['Dunlop Curve', 'Esses', 'Tertre Rouge', 'Ligne Droite des Hunaudières', 'Mulsanne', 'Arnage', 'Porsche Curves', 'Ford Chicane']),
    1987: ('шикана в быстром повороте «Данлоп»', 'Circuit de la Sarthe Le Mans 1987-1989.png',
           ['Dunlop Chicane', 'Esses', 'Tertre Rouge', 'Ligne Droite des Hunaudières', 'Mulsanne', 'Arnage', 'Porsche Curves', 'Ford Chicane']),
    1990: ('две шиканы на прямой Юнодьер (требование ФИА: прямые не длиннее 2 км); в 1994 году шикану «Данлоп» сделали туже', 'Circuit de la Sarthe Le Mans 1990-2001.png',
           ['Dunlop Chicane', 'Esses', 'Tertre Rouge', 'Hunaudières chicane 1', 'Hunaudières chicane 2', 'Mulsanne', 'Arnage', 'Porsche Curves', 'Ford Chicane']),
    1997: (None, 'Circuit de la Sarthe Le Mans 1990-2001.png',
           ['Dunlop Chicane', 'Esses', 'Tertre Rouge', 'Hunaudières chicane 1', 'Hunaudières chicane 2', 'Mulsanne', 'Arnage', 'Porsche Curves', 'Ford Chicane']),
}
for l in sorted(ls, key=lambda x: x['y0'] or 0):
    if not l['y0'] or l['y0'] > 1999 or l['y0'] not in SAR:
        continue
    ch, mp, cor = SAR[l['y0']]
    yrs = [p['year'] for p in PASS if p['id'] == 'lemans' and l['y0'] <= p['year'] <= l['y1']]
    laps_de = sorted(set(p['venue']['lap_km'] for p in PASS if p['id'] == 'lemans' and l['y0'] <= p['year'] <= l['y1'] and p['venue'].get('lap_km')))
    rows.append({'circuit': 'Circuit de la Sarthe', 'place': 'Le Mans', 'country': 'FR', 'variant': C.variant_label(l), 'years': [l['y0'], l['y1']],
                 'lap_km': l['km'], 'lap_km_in_year_articles': laps_de, 'turns': l['turns'], 'direction': None, 'lat': lat, 'lon': lon, 'corners': cor, 'changes': ch,
                 'maps': [M(mp, 'схема варианта (подпись в статье о трассе)'), M('Le Mans Circuit comparison.png', 'сравнение схем разных лет')],
                 'terrain': 'public-roads', 'elev_m': {'min': None, 'max': None}, 'races': yrs, 'sources': [S('en', 'Circuit de la Sarthe')]})

# ---------------- Мадоние и другие трассы Тарги
lat, lon = coord('en', 'Circuito delle Madonie')
tg = [S('en', 'Circuito delle Madonie'), S('en', 'Targa Florio'), S('it', 'Targa Florio')]
MAD = [('Grande circuito delle Madonie', '1906–1911, 1931', [1906, 1931], 148.82, C.TG_ROUTE['Grande'], 'первый круг Тарги; самая длинная версия: на юг через Кальтавутуро, затем через Кастеллану, обе Петралии, высшую точку у Джерачи-Сикуло (1100 м), Кастельбуоно, Изнелло к Коллезано; по it старт был в урочище Пиставеккья (Кампофеличе-ди-Роччелла), по en — в Черде; в 1931 году (Средний круг размыло наводнением) круг сократили до 146 км (it, en; de даёт 148,8)', 1100),
       ('Medio circuito delle Madonie', '1919–1930', [1919, 1930], 108.0, C.TG_ROUTE['Medio'], 'укороченный круг: после Кальтавутуро срезка перед Кастелланой через Полицци-Дженероза к Коллезано', None),
       ('Piccolo circuito delle Madonie', '1932–1936, 1951–1977', [1932, 1977], 72.0, C.TG_ROUTE['Piccolo'], 'самый короткий круг: перед въездом в Кальтавутуро поворот на восток, горным участком прямо к Коллезано; затем спуск к морю и прямая Буонфорнелло вдоль берега', None)]
for nm, var, yrs, km, cor, ch, emax in MAD:
    rows.append({'circuit': nm, 'place': 'Cerda, Sicilia', 'country': 'IT', 'variant': var, 'years': yrs, 'lap_km': km, 'direction': 'counter-clockwise',
                 'lat': lat, 'lon': lon, 'corners': cor, 'changes': ch,
                 'maps': [M('Targa Florio all circuits.png', 'все три круга Мадоние: чёрный — Piccolo, синий — Medio, зелёный — Grande')],
                 'terrain': 'public-roads', 'elev_m': {'min': 0, 'max': emax},
                 'notes': 'старт и финиш в Черде; с высоты более 600 м (Кальтавутуро, Коллезано) спуск к уровню моря' + ('; высшая точка 1100 м у Джерачи-Сикуло' if emax else ''),
                 'races': [p['year'] for p in PASS if p['id'] == 'targa' and (p['venue'].get('name') or '').startswith(nm.split()[0])], 'sources': tg})
fav = [p for p in PASS if p['id'] == 'targa' and 1937 <= p['year'] <= 1940]
rows.append({'circuit': 'Circuito del Parco della Favorita', 'place': 'Palermo', 'country': 'IT', 'variant': '1937–1940', 'years': [1937, 1940],
             'lap_km': None, 'lap_km_by_year_it': C.FAV_IT, 'lap_km_in_year_articles': {p['year']: p['venue'].get('lap_km') for p in fav}, 'direction': None, 'lat': None, 'lon': None, 'corners': None,
             'changes': 'замкнутое кольцо по аллеям городского парка Палермо вместо дорог Мадоние (власти не дали перекрыть дороги); длина: 5,260 км в 1937-м, 5,720 в 1938-м, 5,700 в 1939–1940 (it); в 1938 году на одном узком участке запретили обгоны', 'maps': [],
             'terrain': 'city', 'elev_m': {'min': None, 'max': None}, 'races': [p['year'] for p in fav],
             'sources': [S('en', 'Targa Florio'), S('it', 'Targa Florio')] + ([fav[0]['sources']['S1']] if fav else [])})
for grp, var, ch in (((1912, 1913, 1914), '1912–1914', 'один круг вокруг Сицилии от Палермо по часовой стрелке; длина: it — около 1050 км, en — 975, de — 979; в 1913 и 1914 годах — в два этапа (Палермо — Джирдженти — Палермо и Палермо — Сиракузы — Палермо)'), ((1948, 1949, 1950), '1948–1950', 'один круг вокруг Сицилии против часовой стрелки, около 1080 км (it, en; de — 1077,6); в 1948 году — маршрут «Джиро» 1931 года в обратную сторону (de)')):
    ps = [p for p in PASS if p['id'] == 'targa' and p['year'] in grp]
    gi = C.GIRO_IT['old' if grp[0] < 1920 else 'new']
    rows.append({'circuit': 'Giro di Sicilia', 'place': 'Palermo', 'country': 'IT', 'variant': var, 'years': [grp[0], grp[-1]], 'lap_km': gi[2],
                 'lap_km_in_year_articles': {p['year']: p['venue'].get('lap_km') for p in ps}, 'direction': gi[1], 'lat': None, 'lon': None,
                 'corners': gi[0], 'route_by_year': {p['year']: [x['place'] for x in (p['route'] or [])] for p in ps}, 'changes': ch, 'maps': [],
                 'terrain': 'public-roads', 'elev_m': {'min': None, 'max': None}, 'races': list(grp),
                 'sources': [S('en', 'Targa Florio'), S('it', 'Targa Florio')] + [p['sources']['S1'] for p in ps]})

# ---------------- Милле Милья: маршруты по годам (it)
it, its = C.mm_it()
prev = None
for y in sorted(it):
    d = it[y]
    if y > 1957 or not d['route']:
        continue
    if prev and prev['corners'] == d['route']:
        prev['years'][1] = y; prev['variant'] = '%d–%d' % (prev['years'][0], y); prev['km_by_year'][y] = d['km']; prev['races'].append(y)
        continue
    pde = next((p for p in PASS if p['id'] == 'mille' and p['year'] == y), None)
    prev = {'circuit': 'Mille Miglia: Brescia – Roma – Brescia' if y != 1940 else 'Circuito Brescia – Cremona – Mantova (Gran Premio Brescia delle Mille Miglia)',
            'place': 'Brescia', 'country': 'IT', 'variant': str(y), 'years': [y, y], 'lap_km': d['km'] if y != 1940 else 165.0,
            'km_by_year': {y: d['km']}, 'lap_km_de': pde['venue'].get('lap_km') if pde else None,
            'direction': None, 'lat': None, 'lon': None, 'corners': d['route'], 'changes': None,
            'maps': [M('1936-04-05 Mille Miglia percorso.jpg', 'карта маршрута 1936 года (по названию файла)')] if y == 1936 else [],
            'terrain': 'public-roads', 'elev_m': {'min': None, 'max': None}, 'races': [y], 'sources': [{'url': its['url'], 'lang': 'it', 'revid': 0, 'fetched': its.get('fetched')}]}
    rows.append(prev)
MMCH = {1927: 'первый маршрут: Брешиа — Парма — Болонья — перевалы Ратикоза и Фута — Флоренция — Сиена — Рим — Терни — Перуджа — Анкона — Болонья — Падуя — Тревизо — Фельтре — Верона — Брешиа',
        1940: 'не маршрут через Рим, а 9 кругов по треугольнику Брешиа — Кремона — Куртатоне (Мантуя); круг 165 км, первый — 166 км',
        1947: 'направление обращено (сначала на восток), добавлены Турин и Милан; больше 1800 км',
        1938: 'после Флоренции — не через Сиену и Витербо (Кассия), а через Пизу, Ливорно и Гроссето (Аурелия); после Фолиньо — мимо Перуджи через перевалы Скеджа и Фурло к Фано',
        1936: 'убран заезд к Венеции/Местре, восстановлен прямой путь Падуя — Ноале — Тревизо',
        1954: 'новый участок в честь Тацио Нуволари: от Кремоны через его родную Мантую (последняя версия маршрута)'}
for r in rows:
    if r['circuit'].startswith(('Mille Miglia', 'Circuito Brescia')) and r['years'][0] in MMCH:
        r['changes'] = MMCH[r['years'][0]]
        if r['years'][0] == 1954:
            r['sources'].append(S('en', 'Mille Miglia'))

# ---------------- прочие кольца из карточек статей о трассах
def venue_rows(title, circuit, place, country, name_re, y_from, y_to, terrain, race_id, extra):
    ls, s = C.layouts('en', title)
    lat, lon = coord('en', title)
    for l in sorted(ls, key=lambda x: x['y0'] or 0):
        if not l['y0'] or not re.search(name_re, l['label']) or l['y1'] < y_from or l['y0'] > y_to:
            continue
        e = extra.get(l['y0'], {})
        ps = [p for p in PASS if p['id'] in race_id and p['held'] and l['y0'] <= p['year'] <= l['y1']]
        rows.append({'circuit': circuit, 'place': place, 'country': country, 'variant': C.variant_label(l), 'years': [l['y0'], l['y1'] if l['y1'] != 9999 else None],
                     'lap_km': l['km'], 'lap_km_in_year_articles': sorted(set(p['venue']['lap_km'] for p in ps if p['venue'].get('lap_km'))),
                     'turns': l['turns'], 'direction': e.get('direction'), 'lat': lat, 'lon': lon, 'corners': e.get('corners'), 'changes': e.get('changes'),
                     'maps': e.get('maps', []), 'terrain': terrain, 'elev_m': {'min': None, 'max': e.get('elev_max')}, 'races': [p['year'] for p in ps],
                     'sources': [S('en', title)] + e.get('sources', [])})


venue_rows('Daytona International Speedway', 'Daytona International Speedway — road course', 'Daytona Beach, Florida', 'US', r'Sports Car Course', 1966, 1999, 'oval', ('daytona24',), {
    1959: {'changes': 'дорожная трасса 3,81 мили (овал с петлёй во внутреннем поле) построена в 1959 году; в 1973 году в конце задней прямой, перед третьим поворотом овала, добавлена резкая шикана',
           'maps': [M('Daytona International Speedway - Road Course.svg', 'дорожная трасса (современная схема; исторической схемы 1959–1974 на Commons не найдено)')]},
    1975: {'changes': None},
    1984: {'changes': 'в 1984 и 1985 годах перепрофилированы первый и второй повороты, «Международная подкова» сдвинута ближе к ним; изменена шикана на задней прямой'},
    1985: {'changes': 'шикана на задней прямой удлинена до трёх колен («автобусная остановка»), вход в неё примерно на 400 футов раньше; итоговая длина 3,56 мили',
           'maps': [M('Daytona International Speedway - Road Course.svg', 'дорожная трасса 24 часов'), M('Daytona International Speedway Road Course 2024.svg', 'схема 2024 года')]}})
venue_rows('Sebring International Raceway', 'Sebring International Raceway', 'Sebring, Florida', 'US', r'1st variation', 1952, 1960, 'airfield', ('sebring',), {
    1952: {'changes': 'трасса на бетонных полосах бывшего военного аэродрома Хендрикс; покрытие неровное, перепада высот почти нет',
           'maps': [M('Sebring International Raceway - Historical (1952).svg', 'историческая схема 1952 года'), M('Sebring-52.gif', 'схема 1952 года')]}})
venue_rows('Nürburgring', 'Nürburgring Nordschleife', 'Nürburg', 'DE', r'^Nordschleife', 1953, 1974, 'permanent', ('nurb1000',), {
    1927: {'maps': [M('Circuit Nürburgring-1927-Nordschleife.svg', 'Северная петля, схема 1927 года')], 'changes': 'исходная Северная петля'},
    1967: {'maps': [M('Circuit Nürburgring-1967-Nordschleife.svg', 'Северная петля, схема 1967 года')], 'changes': 'перед стартовой прямой добавлена шикана «Хоэнрайн» — чтобы снизить скорость у въезда в боксы'},
    1971: {'maps': [M('Circuit Nürburgring-1967-Nordschleife.svg', 'Северная петля, схема 1967 года')], 'changes': 'по требованию пилотов Формулы-1 петлю перестроили: срезали часть бугров и трамплинов, сгладили резкие перепады'}})
venue_rows('Pescara Circuit', 'Circuito di Pescara', 'Pescara', 'IT', r'.', 1924, 1961, 'public-roads', ('acerbo', 'acerbo1924'), {
    1924: {'corners': ['Pescara', 'Villa Raspa', 'Spoltore', 'Cappelle sul Tavo', 'Montesilvano', 'Pescara'], 'elev_max': 185,
           'changes': 'треугольник дорог: от Пескары вглубь холмов через Спольторе к Каппелле-суль-Таво, оттуда прямая («летящий километр») к Монтесильвано и прямая вдоль моря обратно; высшая точка — у Спольторе, 185 м',
           'maps': [M('Circuit-pescara-1924-(openstreetmap).png', 'схема 1924 года на карте OpenStreetMap'), M('Circuito di Pescara.png', 'схема трассы'), M('Circuit Pescara.svg', 'схема трассы')],
           'sources': [S('it', 'Coppa Acerbo')]},
    1934: {'corners': ['Pescara', 'Villa Raspa', 'Spoltore', 'Cappelle sul Tavo', 'Montesilvano', 'Pescara'], 'elev_max': 185,
           'changes': 'на стартовой прямой перед боксами в 1934 году построена искусственная шикана',
           'maps': [M('Circuito di Pescara.png', 'схема трассы'), M('Circuit Pescara.svg', 'схема трассы'), M('Pescara track.jpg', 'схема трассы')], 'sources': [S('it', 'Coppa Acerbo')]}})
venue_rows('Brooklands', 'Brooklands', 'Weybridge, Surrey', 'GB', r'Outer Circuit', 1929, 1929, 'permanent', ('x79977',), {
    1907: {'changes': 'внешнее кольцо с профилированными виражами; какой именно вариант трассы шёл в «Двойной двенадцатке» 1929 года, в статье о гонке не сказано',
           'maps': [M('Brooklands Circuit Layout.svg', 'схема вариантов трассы Бруклендс')]}})
# Спа (карточка статьи en противоречива в годах старого кольца — берём длину круга из статей года)
lat, lon = coord('en', 'Circuit de Spa-Francorchamps')
ps = [p for p in PASS if p['id'] == 'spa24']
rows.append({'circuit': 'Circuit de Spa-Francorchamps', 'place': 'Francorchamps / Stavelot', 'country': 'BE', 'variant': 'старое кольцо (схема 1922–1938)',
             'years': [1924, 1929], 'lap_km': None, 'lap_km_in_year_articles': {p['year']: p['venue'].get('lap_km') for p in ps}, 'direction': None,
             'lat': lat, 'lon': lon, 'corners': None, 'changes': None,
             'maps': [M('Spa Francorchamps 1922-1938 circuit.png', 'схема 1922–1938 годов'), M('Spa-Francorchamps original layout (1922).jpg', 'исходная схема 1922 года')],
             'terrain': 'public-roads', 'elev_m': {'min': None, 'max': None}, 'races': [p['year'] for p in ps],
             'notes': 'в карточке en-статьи варианты «Original Grand Prix Circuit» и «Pre-war Grand Prix Circuit» оба помечены 1934–1938 годами (14,980 и 14,950 км) — годы исходного варианта там явно перепутаны',
             'sources': [S('en', 'Circuit de Spa-Francorchamps')]})
# Кристианстад
if src.cached('en', 'Råbelövsbanan'):
    lat, lon = coord('en', 'Råbelövsbanan')
    rows.append({'circuit': 'Råbelövsbanan', 'place': 'Kristianstad', 'country': 'SE', 'variant': 'Grand Prix Circuit (1952–1961)', 'years': [1952, 1961], 'lap_km': 6.537,
                 'turns': 10, 'direction': 'clockwise', 'lat': lat, 'lon': lon, 'corners': None,
                 'changes': 'треугольник общих дорог в 5 км к северу от Кристианстада, ширина 6–8 м; к 1955 году трассу обновили, к этапу чемпионата мира 1956 года расширили и заново покрыли',
                 'maps': [M('Kristianstad.png', 'схема трассы (найдена поиском по Commons)')], 'terrain': 'public-roads', 'elev_m': {'min': None, 'max': None},
                 'races': [1955, 1956, 1957], 'sources': [S('en', 'Råbelövsbanan'), S('en', 'Swedish Grand Prix')]})
lat, lon = coord('en', 'Rämen')
rows.append({'circuit': 'Rämen (ледовая трасса)', 'place': 'Lake Rämen, Dalarna', 'country': 'SE', 'variant': '1931', 'years': [1931, 1936], 'lap_km': 46.0, 'direction': None,
             'lat': lat, 'lon': lon, 'corners': None, 'changes': 'в 1931 году — круг около 46 км у озера Рэмен, время круга около 35 минут; длина круга 1932 и 1936 годов в источнике не названа',
             'maps': [M('Rämenloppet 1936.jpg', 'фотография гонки 1936 года (не схема)')], 'terrain': 'public-roads', 'elev_m': {'min': None, 'max': None},
             'races': [1931, 1932, 1936], 'sources': [S('en', 'Swedish Winter Grand Prix'), S('en', 'Rämen')]})
# Каррера Панамерикана
pp50 = next(p for p in PASS if p['key'] == 'panam-1950')
rows.append({'circuit': 'Carrera Panamericana', 'place': 'Ciudad Juárez → El Ocotal', 'country': 'MX', 'variant': '1950 (с севера на юг)', 'years': [1950, 1950],
             'lap_km': None, 'direction': 'north-to-south', 'lat': None, 'lon': None, 'corners': [x['place'] for x in pp50['route']],
             'stages': pp50['route'], 'changes': '9 этапов по мексиканскому участку Панамериканского шоссе', 'maps': [], 'terrain': 'public-roads',
             'elev_m': {'min': None, 'max': None}, 'races': [1950], 'sources': [S('en', 'Carrera Panamericana'), S('en', '1950 Carrera Panamericana')]})
rows.append({'circuit': 'Carrera Panamericana', 'place': 'Tuxtla Gutiérrez → Ciudad Juárez', 'country': 'MX', 'variant': '1951–1954 (с юга на север)', 'years': [1951, 1954],
             'lap_km': None, 'km_by_year': {1952: 3111.121, 1953: 3077, 1954: 3070}, 'direction': 'south-to-north', 'lat': None, 'lon': None,
             'corners': ['Tuxtla Gutiérrez', 'Oaxaca', 'Puebla', 'Ciudad Juárez'],
             'changes': 'направление обращено: старт на юге, финиш у границы США; 8 этапов; промежуточные города этапов по годам в прочитанных статьях не перечислены (Оахака и Пуэбла названы для второго этапа 1951 года)',
             'maps': [], 'terrain': 'public-roads', 'elev_m': {'min': None, 'max': None}, 'races': [1951, 1952, 1953, 1954],
             'sources': [S('en', 'Carrera Panamericana'), S('en', '1953 Carrera Panamericana'), S('en', '1954 Carrera Panamericana')]})

with open(OUT, 'w', encoding='utf-8') as f:
    for r in rows:
        r['sources'] = [x for x in r['sources'] if x]
        f.write(json.dumps(r, ensure_ascii=False) + '\n')
print(len(rows), 'circuit variants')
for r in rows:
    print(' ', r['circuit'], '|', r['variant'], '|', r['lap_km'], '|', len(r['maps']), 'maps |', r.get('races', [])[:3])
