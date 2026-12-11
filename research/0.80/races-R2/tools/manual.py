"""Ручные данные R2: прочитано в статьях (источник указан), записано своими словами.
YEAR_RULES — правила года из раздела Regulations статьи сезона en '<год> Grand Prix season'.
MAN — правки отдельных заездов: {'set': {путь: (значение, (язык, статья))}, 'diff': [...], 'article': (язык, статья), 'season_pick': n}.
VENUE_MAP — (id-шаблон, год с, год по, трасса, место, страна, вариант, направление, (язык, статья-источник))."""

YEAR_RULES = {
 1908: 'Формула AIACR (Остенде, конец 1907 года): диаметр цилиндра не больше 155 мм у четырёхцилиндровых и 127 мм у шестицилиндровых двигателей; масса не меньше 1100 кг без шин, инструмента и жидкостей.',
 1914: 'Правила ACF: рабочий объём не больше 4,5 л, масса 800–1100 кг без жидкостей и инструмента; не больше пяти машин от марки.',
 1946: 'Первый послевоенный сезон; чемпионата нет. Будущая «Формула-1» вступает в силу с 1 января 1947 года (первая гонка по ней — Гран-при Турина 1946 года).',
 1947: 'Первый полный сезон «Формулы-1» ФИА (часть Гран-при шла по другим формулам). Чемпионата нет; самые значимые гонки признаны Grandes Épreuves.',
 1948: 'Второй сезон «Формулы-1» ФИА (часть Гран-при шла по другим формулам). Чемпионата нет; самые значимые гонки признаны Grandes Épreuves.',
 1949: 'Третий сезон «Формулы-1» ФИА: 1,5 л с наддувом или 4,5 л без наддува (в статье помечено «нужен источник»). Чемпионата нет; самые значимые гонки признаны Grandes Épreuves. Последний год перед чемпионатом мира.',
 1921: 'Формула AIACR: двигатель до 3,0 л, масса не меньше 800 кг (та же, что в Европе и США).',
 1922: 'Новая формула AIACR: двигатель до 2,0 л (вместо 3,0), масса не меньше 650 кг (вместо 800); машины двухместные, гонщик и механик вместе — не меньше 120 кг.',
 1923: 'Формула AIACR 1922 года без изменений: до 2,0 л, не меньше 650 кг, двухместные машины, экипаж не меньше 120 кг. Наддув не запрещён.',
 1924: 'Третий год двухлитровой формулы AIACR, без изменений.',
 1925: 'Двухлитровая формула AIACR без изменений; механик на борту больше не обязателен (вместо него — зеркало заднего вида), но машины по-прежнему двухместные. Первый чемпионат мира среди марок.',
 1926: 'Новая формула AIACR: двигатель до 1,5 л (с наддувом или без), масса не меньше 600 кг (вместо 650); ширина кузова не меньше 80 см, два места, на борту один гонщик. Второй чемпионат мира среди марок: Гран-при Европы отдан Испании (Сан-Себастьян); устроители добавили через неделю вторую гонку по свободной формуле — свой Гран-при Испании.',
 1927: 'Формула 1,5 л сохранена; сухая масса не меньше 700 кг (вместо 600); допущен одноместный кузов (сиденье не уже 80 см). Чемпионат мира среди марок: зачёт — не меньше трёх гонок, Гран-при Италии (Гран-при Европы) обязателен. Гонки должны быть не короче 600 км, но итальянский и британский Гран-при были короче.',
 1928: 'Новая формула AIACR по массе: от 500 до 750 кг; Гран-при — не короче 600 км; для зачёта чемпионата — не меньше трёх гонок, обязателен Гран-при Европы. Французский и германский клубы вместо Гран-при провели гонки спортивных машин.',
 1929: 'Формула AIACR: двигатель не меньше 1,1 л, масса не меньше 900 кг, Гран-при не короче 600 км, расход не больше 14,5 кг бензина на 100 км, наружный бак с указателем; на пит-стопе гонщику могут помогать два механика. Чемпионат мира отменён: правилам AIACR отвечали только Гран-при Франции и Испании.',
 1930: 'Формула AIACR 1929 года на расход: 14 кг топлива и масла на 100 км (в смеси допущено до 30 % бензола), наружный бак с указателем, двигатель не меньше 1100 см³, Гран-при — не короче 600 км. Почти все организаторы шли по свободной формуле (Formula Libre); по правилам AIACR номинально шли только Гран-при Франции и Бельгии, французский перенесён и открыт для свободной формулы. Чемпионат отменён.',
 1931: 'Машины — свободная формула. Чемпионат Европы AIACR (первый): Гран-при по 10 часов, два гонщика на машину, пара одна и та же во всех трёх гонках (Италия, Франция, Бельгия); при равенстве очков — по сумме пройденного пути. Приз победителю чемпионата — 150 000 франков.',
 1932: 'Машины — свободная формула. Гонки чемпионата Европы — от 5 до 10 часов (все организаторы взяли 5 часов); три этапа (Италия, Франция, Германия). Возвращён чемпионат марок. Очки (по журналам того времени): 7 — за неявку, 6 — всем сошедшим.',
 1933: 'Последний год свободной формулы. Наименьшая дистанция Гран-при — 500 км (вместо 5 часов). Чемпионат Европы не проводился. Гран-при Монако получил статус Grande Épreuve и первым расставил решётку по времени тренировок (до этого — жребий или порядок заявок).',
 1934: 'Введена «формула 750 кг»: масса машины не больше 750 кг без гонщика, жидкостей и шин; ширина кузова у сиденья не меньше 850 мм; топливо свободное. Grandes Épreuves — не короче 500 км. Признан класс вуатюреток до 1,5 л.',
 1935: 'Второй год формулы 750 кг. Чемпионат Европы возвращён: семь национальных Гран-при, дистанция не меньше 500 км. Гран-при Швейцарии получил статус Grande Épreuve.',
 1936: 'Третий год формулы 750 кг, правила без изменений. Чемпионат Европы — четыре гонки (Гран-при Бельгии и Испании отменены). ACF провёл Гран-при Франции по формуле спортивных машин: двухместные, без наддува.',
 1937: 'Четвёртый (последний) год формулы 750 кг. Пятый чемпионат Европы AIACR — пять этапов (Бельгия, Германия, Монако, Швейцария, Италия). Очки «на минимум»: 1–3 за первые три места, 4 — прошедшим больше 75 % дистанции, 8 — за неявку.',
 1938: 'Новая формула: двигатель с наддувом — до 3 л (решение AIACR октября 1936 года: «4,5 л / 3 л»), машины тяжелее примерно на 100 кг. Шестой чемпионат Европы AIACR — четыре этапа (Франция, Германия, Швейцария, Италия).',
 1939: 'Седьмой чемпионат Европы AIACR — четыре этапа (Бельгия, Франция, Германия, Швейцария); Гран-при Италии отменён из-за стройки. Чемпион официально не объявлен: началась война; система очков не была решена (старая «на минимум» или французская «на максимум»).',
}
MAN = {
 'x15626-1921': {'season_pick': 0},
 'x79680-1923': {'season_pick': 0},
 'x87929-1923': {'season_pick': 0},
 'ardennes-1907': {'season_pick': 1, 'set': {'schedule.notes': ('в 1907 году Арденнский круг — две гонки: 25 июля по формуле Кайзерпрайса (победил John Moore-Brabazon, Minerva) и 27 июля по формуле Гран-при (Pierre de Caters, Mercedes); в паспорте — гонка 27 июля', ('en', '1907 Grand Prix season'))}},
}
VENUE_MAP = []


def add(key, src, fields, diff=None):
    """Дописать правки заезда: fields = {путь: значение}, src = (язык, статья)."""
    m = MAN.setdefault(key, {})
    st = m.setdefault('set', {})
    for k, v in fields.items(): st[k] = (v, src)
    if diff: m.setdefault('diff', []).extend(diff)

# --- Кайзерпрайс 1907: одна статья на гонку
MAN.setdefault('kaiser-1907', {})['article'] = ('en', 'Kaiserpreis')
add('kaiser-1907', ('en', 'Kaiserpreis'), {
 'name.orig': 'Kaiserpreis', 'date.from': '1907-06-13', 'date.to': '1907-06-14',
 'venue.name': 'Taunus (Oberursel — Weilburg и обратно; та же трасса, что у Кубка Гордона Беннетта 1904 года)', 'venue.lap_km': 117.0, 'venue.laps': 3,
 'format': 'road',
 'rules.formula': 'touring cars, engines under 8 litres', 'rules.winner_by': 'time',
 'schedule.stages': [{'name': 'Heat 1', 'laps': 2, 'winner': 'Vincenzo Lancia (Fiat 130 HP), 2h56m17'}, {'name': 'Heat 2', 'laps': 2, 'winner': 'Felice Nazzaro (Fiat 130 HP), 2h50m11'}, {'name': 'Final', 'laps': 3, 'winner': 'Felice Nazzaro (Fiat 130 HP), 5h34m28.2'}],
 'schedule.notes': 'два отборочных заезда по 2 круга и финал на 3 круга; длина круга 117 км — по тексту статьи',
 'result.winner': 'Felice Nazzaro', 'result.car': 'Fiat 130 HP', 'result.time': '5h34m28.2',
 'result.starters': 39, 'result.classified': 21, 'result.count_note': 'финал: подсчёт строк таблицы Final статьи',
 'venue.laps_note': 'conflict: в таблице финала статьи Kaiserpreis — 3 круга; статья сезона 1907 года даёт дистанцию 290 миль (около 467 км, то есть 4 круга по 117 км)',
}, diff=['conflict: финал Кайзерпрайса — 3 круга (таблица статьи) или 290 миль ≈ 467 км (статья сезона); в игре 470 км'])

# --- Кубок Флорио: таблица победителей статьи en 'Coppa Florio'
CF = ('en', 'Coppa Florio')
add('x24910-1907', CF, {'name.orig': 'II Coppa Florio', 'date.from': '1907-09-01', 'date.to': '1907-09-01', 'venue.name': 'Circuito di Brescia (Brescia — Cremona — Mantova — Brescia)', 'venue.laps': 8, 'venue.lap_km': 60.0, 'venue.dist_km': 485.7,
     'result.winner': 'Ferdinando Minoia', 'result.car': 'Isotta Fraschini', 'result.time': '4h39m', 'result.time_note': 'округлено в источнике; в таблице «8*60 km=485.7 km» (8 × 60 = 480 — числа источника не сходятся)',
     'rules.team_scoring': 'кубок — марке, первой набравшей больше всех побед в первых семи гонках (с 1905 года); приз Винченцо Флорио — 50 000 лир и кубок работы Polak (Париж)'})
add('x24910-1908', CF, {'name.orig': 'III Coppa Florio', 'date.from': '1908-09-06', 'date.to': '1908-09-06', 'venue.name': 'Circuito di Bologna (Bologna — Castelfranco Emilia — Sant\'Agata Bolognese — San Giovanni in Persiceto — Bologna)', 'venue.laps': 10, 'venue.lap_km': 52.0, 'venue.dist_km': 528.1,
     'result.winner': 'Felice Nazzaro', 'result.car': 'Fiat', 'result.time': '4h25m', 'result.time_note': 'округлено в источнике; в таблице «10*52 km=528.1 km»'})
add('x24910-1914', CF, {'name.orig': 'IV Coppa Florio', 'venue.name': 'Circuito delle Madonie', 'venue.laps': 3, 'venue.lap_km': 148.0, 'venue.dist_km': 446.5, 'format': 'road',
     'result.winner': 'Felice Nazzaro', 'result.car': 'Nazzaro', 'result.time': '8h11m', 'result.time_note': 'округлено в источнике',
     'date.conflict': {'en Coppa Florio': '1914-05-31', 'en 1914 Grand Prix season': '1914-04-14'}},
    diff=['conflict: дата Кубка Флорио 1914 года — 31 мая (таблица статьи Coppa Florio) или 14 апреля (статья сезона 1914 года)'])
add('x24910-1922', CF, {'name.orig': 'VI Coppa Florio', 'venue.name': 'Circuito delle Madonie (вместе с Тарга Флорио)', 'venue.dist_km': 432.0, 'format': 'road',
     'result.winner': 'André Boillot', 'result.car': 'Peugeot', 'result.time': '7h09m', 'result.time_note': 'округлено в источнике'})
add('x24910-1927', CF, {'name.orig': 'X Coppa Florio', 'date.from': '1927-07-17', 'date.to': '1927-07-17', 'venue.name': 'Saint-Brieuc', 'venue.country': 'FR',
     'result.winner': 'Robert Laly', 'result.car': 'Ariès',
     'schedule.notes': 'единственный раз гонка прошла во Франции, в Сен-Бриё — в честь второй победы Peugeot (1925), принёсшей марке кубок'})
MAN.setdefault('x24910-1927', {})['held'] = True

# --- Айфельреннен 1927–1929: таблица победителей (автомобили, Нюрбургринг) статьи en 'Eifelrennen'
EF = ('en', 'Eifelrennen')
add('eifel-1927', EF, {'result.winner': 'Rudolf Caracciola', 'result.car': 'Mercedes-Benz', 'rules.classes': 'Sports car (класс победителя в таблице)'})
add('eifel-1928', EF, {'result.winner': 'Otto Spandel', 'result.car': 'Steyr', 'rules.classes': 'Sports car (класс победителя в таблице)'})
add('eifel-1929', EF, {'result.winner': 'W. Bartsch', 'result.car': 'Amilcar', 'rules.classes': 'Sports car (класс победителя в таблице)'})

# --- Турист Трофи: таблица победителей статьи en 'RAC Tourist Trophy' (читается из кэша при сборке)
def _tt():
    import cached, parse
    x = cached.raw('en', 'RAC Tourist Trophy')
    if not x: return
    TT = ('en', 'RAC Tourist Trophy')
    for t in parse.tables(x):
        if len(t['rows']) < 20 or 'Circuit' not in t['head']: continue
        for r in t['rows']:
            c = [parse.clean(q[1]) or '' for q in r]
            if not c[0].isdigit() or not (1905 <= int(c[0]) <= 1938): continue
            y = int(c[0]); key = 'tt-%d' % y
            cc = 'IM' if y <= 1922 else 'GB'
            f = {'result.winner': c[2], 'result.car': c[3], 'venue.name': c[6], 'venue.country': cc, 'rules.classes': 'тип машин по таблице: ' + c[4]}
            if y >= 1928: f['venue.place'] = 'Northern Ireland (дороги общего пользования)' if y <= 1936 else 'Donington Park'
            else: f['venue.place'] = 'Isle of Man'
            add(key, TT, f)
            MAN[key].setdefault('prize_main', ('RAC Tourist Trophy — золотой (18 карат) приз по скульптуре Гермеса работы Джамболоньи', TT))
        break
_tt()

# --- Кубок Гордона Беннетта: статья серии en 'Gordon Bennett Cup (auto racing)' (разделы по годам и Rules)
GB = ('en', 'Gordon Bennett Cup (auto racing)')
GB_RULES = {
 'rules.winner_by': 'time',
 'rules.formula': 'машины целиком построены в стране своего клуба; два места рядом — гонщик и механик (каждый не легче 60 кг); по статье — масса пустой машины не меньше 400 кг',
 'rules.team_scoring': 'состязание национальных автоклубов, а не гонщиков: до трёх машин от клуба, гонщики — члены клуба; взнос клуба 3000 франков; гонку проводят между 15 мая и 15 августа',
}
GB_PRIZE = ('Coupe Internationale (Кубок Гордона Беннетта): скульптура — гоночный Panhard, которым правит Гений прогресса, пассажир — богиня Победы', GB)
for k in ('gb1903-1903', 'gb1904-1904', 'gb1905-1905'):
    add(k, GB, GB_RULES); MAN[k]['prize_main'] = GB_PRIZE
add('gb1903-1903', GB, {'date.from': '1903-07-02', 'date.to': '1903-07-02', 'venue.name': "County Kildare & Queen's County (закрытая трасса по дорогам)", 'venue.country': 'IE', 'format': 'road',
    'result.winner': 'Camille Jenatzy', 'result.car': 'Mercedes',
    'schedule.notes': 'четверг; первая международная гонка в Ирландии; трассу охраняли 7000 полицейских, войска и распорядители клуба; закон Light Locomotives (Ireland) Bill принят 27 марта 1903 года'})
add('gb1904-1904', GB, {'date.from': '1904-06-17', 'date.to': '1904-06-17', 'venue.name': 'Taunus (круг у Бад-Хомбурга)', 'venue.country': 'DE', 'venue.laps': 4, 'format': 'road',
    'venue.dist_note': '342 мили (около 550 км) по The Times, как передаёт статья',
    'route': [{'place': 'Saalburg', 'note': 'старт'}, {'place': 'Usingen', 'note': 'контроль (нейтрализация в посёлке)'}, {'place': 'Grävenwiesbach'}, {'place': 'Weilburg', 'note': 'контроль'}, {'place': 'Allendorf'}, {'place': 'Obertiefenbach'}, {'place': 'Limburg', 'note': 'контроль'}, {'place': 'Kirberg'}, {'place': 'Neuhof', 'note': 'очень плохой поворот'}, {'place': 'Idstein', 'note': 'контроль'}, {'place': 'Glashütten'}, {'place': 'Königstein', 'note': 'контроль'}, {'place': 'Friedrichshof'}, {'place': 'Oberursel', 'note': 'контроль'}, {'place': 'Homburg', 'note': 'контроль'}, {'place': 'Saalburg', 'note': 'финиш круга'}],
    'start.type': 'interval', 'start.first_time': '07:00',
    'result.winner': 'Léon Théry', 'result.car': 'Richard-Brasier', 'result.time': '5:50:03', 'result.avg_kmh': 94.34, 'result.avg_note': 'в источнике 58.62 mph', 'result.starters': 18,
    'schedule.notes': 'в населённых пунктах — контроли: машины идут медленно под надзором; хронометры — Stauffer Son & Co.; стартёр — барон фон Молитор (AvD)'})
add('gb1905-1905', GB, {'date.from': '1905-07-05', 'date.to': '1905-07-05', 'venue.name': "Circuit d'Auvergne (у Клермон-Феррана)", 'venue.country': 'FR', 'venue.lap_km': 137.0, 'venue.laps': 4, 'venue.dist_km': 548.0, 'format': 'road',
    'result.winner': 'Léon Théry', 'result.car': 'Richard-Brasier (96 hp)', 'result.time': '7:02:42', 'result.avg_kmh': 77.78,
    'schedule.notes': 'последний, шестой Кубок Гордона Беннетта; горная трасса; второе место — Nazzaro (FIAT), 7:19:09; хронометры — Stauffer Son & Co.'})

# --- Летний Гран-при Швеции 1933 года (статья года без карточки; прочитано в тексте)
SV33 = ('en', '1933 Swedish Summer Grand Prix')
add('segp-1933', SV33, {'name.orig': 'Sveriges sommar-Grand Prix för automobiler', 'date.from': '1933-08-06', 'date.to': '1933-08-06',
    'venue.name': 'Vram (Norra Vram — Södra Vram — Kågeröd — Stenestad — Norra Vram)', 'venue.place': 'Norra Vram, Skåne (рядом с нынешним Ring Knutstorp)', 'venue.country': 'SE',
    'venue.lap_km': 29.7, 'venue.laps': 12, 'venue.dist_km': 356.4, 'venue.direction': 'counterclockwise',
    'venue.direction_note': 'выведено из описания круга: от Норра-Врам на юг, затем два крутых левых поворота (Кагерёд, Стенестад)',
    'venue.surface': 'асфальт до Кагерёда, дальше в гору — гравий',
    'schedule.notes': 'организатор — Королевский автоклуб (KAK); секретарь гонки — Астрид Линдгрен; 160 полицейских и 60 маршалов; на первом круге завал из семи машин (погиб механик Эрик Лафренц, сгорел дом у трассы), гонку не останавливали'})
MAN['segp-1933'].setdefault('prizes', []).append({'name': 'приз победителю — 10 000 крон (самый большой в Скандинавии на то время)', 'to': 'Antonio Brivio', 'car': 'Alfa Romeo', 'by': 'KAK', 'main': True, 'source': SV33})
add('gpacf-1936', ('en', '1936 French Grand Prix'), {'start.type': 'le-mans-run', 'rules.formula': 'sports cars; правила близки к «24 часам Ле-Мана»',
    'rules.classes': 'три группы по рабочему объёму: I — 0,75–2,0 л, II — 2,0–4,0 л, III — свыше 4,0 л', 'schedule.driver_changes': 'по два гонщика на машину (все 37 машин)',
    'format': 'endurance'})
add('begp-1934', ('en', '1934 Belgian Grand Prix'), {'venue.lap_km': 14.90, 'venue.laps': 40, 'venue.dist_km': 596.05,
    'schedule.notes': 'за 48 часов до старта Auto Union и Mercedes-Benz сняли заявки: бельгийская таможня потребовала 180 000 франков пошлины за спиртовое топливо'},
    diff=['conflict: дистанция Гран-при Бельгии 1934 года — 596,05 км (статья года: 40 кругов по 14,90 км) или 360 км (таблица статьи сезона)'])

# --- Гран-при Ирландии 1929 года: статья серии en 'Irish Grand Prix'
IR = ('en', 'Irish Grand Prix')
add('x22765-1929', IR, {'name.orig': 'Irish International Grand Prix', 'date.from': '1929-07-12', 'date.to': '1929-07-13',
    'date.note': 'в статье названа дата Éireann Cup — 13 июля 1929 года (суббота); Saorstát Cup — накануне, в пятницу',
    'venue.name': 'Phoenix Park', 'venue.place': 'Dublin', 'venue.country': 'IE', 'venue.lap_km': 6.9, 'venue.laps': 70, 'venue.dist_km': 482.8,
    'venue.lap_note': '4,25 мили; 300 миль',
    'rules.winner_by': 'handicap', 'rules.formula': 'две гонки с гандикапом под одной вывеской',
    'rules.classes': 'пятница — Saorstát Cup (до 1500 см³); суббота — Éireann Cup (свыше 1500 см³)',
    'schedule.stages': [{'day': 1, 'name': 'Saorstát Cup', 'class': 'до 1500 см³', 'winner': 'Boris Ivanowski (Alfa Romeo 6C 1500 SS), 3:41:30; второй — Sammy Davis (Lea-Francis), больше минуты позади'},
                        {'day': 2, 'name': 'Éireann Cup', 'class': 'свыше 1500 см³', 'winner': 'Boris Ivanowski (Alfa Romeo 6C), 3:40:54; второй — Glen Kidston (Bentley), +14 с; третий — Henry Birkin (Bentley)'}],
    'schedule.notes': 'победитель Гран-при — тот, кто быстрее прошёл 300 миль в любой из двух гонок за два дня',
    'result.winner': 'Boris Ivanowski', 'result.car': 'Alfa Romeo 6C', 'result.time': '3:40:54', 'start.type': None})
MAN['x22765-1929']['prizes'] = [
 {'name': 'Phoenix Trophy (главный приз; по образцу Phoenix Monument в парке)', 'to': 'Boris Ivanowski', 'car': 'Alfa Romeo 6C', 'by': None, 'main': True, 'source': IR},
 {'name': 'Saorstát Cup (гонка машин до 1500 см³)', 'to': 'Boris Ivanowski', 'car': 'Alfa Romeo 6C 1500 SS', 'by': None, 'source': IR},
 {'name': 'Éireann Cup (гонка машин свыше 1500 см³)', 'to': 'Boris Ivanowski', 'car': 'Alfa Romeo 6C', 'by': None, 'source': IR}]

# --- Арденнский круг: статья серии en 'Circuit des Ardennes (motor racing)'
AR = ('en', 'Circuit des Ardennes (motor racing)')
for y in (1902, 1903, 1904, 1905, 1906, 1907):
    add('ardennes-%d' % y, AR, {'venue.name': 'Circuit de Bastogne', 'venue.place': 'Bastogne', 'venue.country': 'BE', 'rules.winner_by': 'time'})
add('ardennes-1902', AR, {'venue.laps': 6, 'result.winner': 'Charles Jarrott', 'result.car': 'Panhard 70',
    'rules.classes': 'три класса в одном заезде: тяжёлые машины, лёгкие машины, вуатюретки',
    'schedule.notes': 'организатор — барон Пьер де Кроэз (Pierre de Crawhez); первая большая гонка по замкнутому кругу, а не из города в город'})
MAN['ardennes-1902']['prizes'] = [{'name': 'класс лёгких машин', 'to': 'Louis Rigolly', 'car': 'Gobron-Brillié', 'by': None, 'source': AR},
                                  {'name': 'класс вуатюреток', 'to': 'Jean-Marie Corre', 'car': 'Corre', 'by': None, 'source': AR}]
add('ardennes-1903', AR, {'date.from': '1903-06-22', 'date.to': '1903-06-23', 'result.winner': 'Pierre de Crawhez', 'result.car': 'Panhard 70',
    'rules.classes': 'три отдельные гонки: тяжёлые машины (утро 22 июня), лёгкие (после полудня), вуатюретки (на следующий день, на отдельном круге у Арлона)'})
MAN['ardennes-1903']['prizes'] = [{'name': 'гонка лёгких машин', 'to': 'Paul Baras', 'car': 'Darracq 24hp', 'by': None, 'source': AR},
                                  {'name': 'гонка вуатюреток (круг у Арлона)', 'to': 'Louis Wagner', 'car': 'Darracq', 'by': None, 'source': AR}]
add('ardennes-1904', AR, {'result.winner': 'George Heath', 'result.car': 'Panhard 70', 'rules.classes': 'тяжёлые и лёгкие машины вместе; вуатюретки — накануне на том же круге'})
MAN['ardennes-1904']['prizes'] = [{'name': 'гонка вуатюреток (накануне)', 'to': 'Albert Clément', 'car': 'Clément', 'by': None, 'source': AR}]
add('ardennes-1905', AR, {'result.winner': 'Victor Hémery', 'result.car': 'Darracq', 'rules.classes': 'тяжёлые машины (в классе лёгких — одна заявка); вуатюретки — накануне, стартовали три машины'})
MAN['ardennes-1905']['prizes'] = [{'name': 'гонка вуатюреток (накануне)', 'to': 'Louis Wagner', 'car': 'Darracq 20hp', 'by': None, 'source': AR}]
add('ardennes-1906', AR, {'rules.formula': 'Grand Prix cars'})
add('ardennes-1907', AR, {'rules.formula': 'Grand Prix cars (вторая гонка года; первая, за два дня до неё, — по правилам Кайзерпрайса)'})
MAN['ardennes-1907']['prizes'] = [{'name': 'гонка по правилам Кайзерпрайса (25 июля)', 'to': 'John Moore-Brabazon', 'car': 'Minerva', 'by': None, 'source': AR}]

# --- Гран-при Триполи: статья серии en 'Tripoli Grand Prix'
TR = ('en', 'Tripoli Grand Prix')
for y in range(1933, 1941):
    f = {'venue.name': 'Mellaha Lake (Autodromo della Mellaha)', 'venue.place': 'Tripoli (между Триполи, Сук-эль-Джума и Таджурой, вокруг аэродрома Меллаха)', 'venue.country': 'LY',
         'venue.circuit_lap_km': 13.14, 'start.signal': 'стартовые огни (новинка трассы Меллаха)'}
    if y <= 1938: f['rules.formula'] = 'Formula Libre (без ограничений массы и рабочего объёма; по статье о гонке — так в 1933–1938 годах)'
    else: f['rules.formula'] = 'voiturettes: до 1500 см³ с наддувом'
    add('tripoli-%d' % y, TR, f)
add('tripoli-1933', TR, {'schedule.notes': 'гонка совмещена с государственной лотереей Ливии: билеты по 12 лир продавали с октября 1932 года по 16 апреля 1933 года; за восемь дней до гонки вытянули 30 билетов и приписали каждому участника'})
MAN['tripoli-1933']['prizes'] = [{'name': 'лотерея Триполи: владельцу билета победителя — 3 млн лир, второго места — 2 млн, третьего — 1 млн', 'to': 'владельцы билетов', 'car': None, 'by': 'правительство колонии', 'source': TR}]
add('tripoli-1939', TR, {'result.winner': 'Hermann Lang', 'result.car': 'Mercedes-Benz W165', 'schedule.notes': 'итальянцы перевели гонку на вуатюретки 1,5 л; Mercedes-Benz построил под неё W165 и выставил две машины; третья победа Ланга подряд'})
add('tripoli-1940', TR, {'date.from': '1940-05-12', 'date.to': '1940-05-12', 'result.winner': 'Giuseppe Farina', 'result.car': 'Alfa Romeo 158', 'result.starters_note': 'в гонке 23 машины (все итальянские)', 'result.pole': 'Giuseppe Farina (лучшее время тренировок)',
    'schedule.notes': 'последний Гран-при Триполи; Италия ещё нейтральна'})

# --- Гран-при Масарика: статья серии en 'Czechoslovakian Grand Prix'
CZ = ('en', 'Czechoslovakian Grand Prix')
for y in (1930, 1931, 1932, 1933, 1934, 1935, 1937, 1949):
    add('czgp-%d' % y, CZ, {'venue.name': 'Masaryk Circuit (Masarykův okruh)', 'venue.place': 'Brno', 'venue.country': 'CZ'})
add('czgp-1930', CZ, {'date.from': '1930-09-28', 'date.to': '1930-09-28', 'date.note': 'первая гонка на круге Масарика — 28 сентября 1930 года (статья о гонке); в статье сезона две даты: 21 и 28 сентября'})
add('czgp-1937', CZ, {'result.car': 'Mercedes-Benz W125', 'schedule.notes': 'Герман Ланг вылетел с трассы; погибли и пострадали зрители, стоявшие в запретной зоне'})
add('czgp-1949', CZ, {'name.orig': 'Velká cena Československa', 'venue.lap_km': 17.8, 'venue.variant': '1949 (укороченный круг 17,8 км)', 'venue.direction_note': 'в 1949 году ехали в обратную сторону по сравнению с довоенными гонками',
    'result.winner': 'Peter Whitehead', 'result.car': 'Ferrari 125 F1',
    'schedule.notes': 'больше 400 000 зрителей; погибли два гонщика и два зрителя'})
# --- Гран-при Испании: статья серии en 'Spanish Grand Prix'; Швеции: en 'Swedish Grand Prix'
SP = ('en', 'Spanish Grand Prix')
add('x87929-1913', SP, {'name.orig': 'Gran Premio del RACE (RACE Grand Prix)', 'venue.name': 'Guadarrama (дорожный круг у Мадрида, на дороге в Вальядолид)', 'venue.country': 'ES', 'format': 'road',
    'rules.formula': 'touring cars (не по формуле Гран-при)', 'result.winner': 'Carlos de Salamanca', 'result.car': 'Rolls-Royce', 'venue.dist_note': 'по статье — дорожный круг 300 км'})
add('x87929-1923', SP, {'venue.name': 'Autódromo de Sitges-Terramar', 'venue.place': 'Sitges', 'venue.country': 'ES'})
add('x87929-1929', SP, {'venue.name': 'Circuito Lasarte', 'venue.country': 'ES'},
    diff=['в игре «Гран-при Испании 1929 — Луи Широн (Bugatti T35B)»: по источникам Широн на Bugatti выиграл VII Гран-при Сан-Себастьяна 1929 года, а Гран-при Испании 1929 года (12 часов, спортивные машины, Ласарте) выиграл Louis Rigal (Alfa Romeo)'])
add('segp-1949', ('en', 'Swedish Grand Prix'), {'result.winner': 'B. Bira', 'result.car': 'Maserati', 'venue.name': 'Skarpnäck', 'venue.country': 'SE'})

# --- Кубок Гордона Беннетта: уточнения по статьям года
G3, G4, G5 = ('en', '1903 Gordon Bennett Cup'), ('en', '1904 Gordon Bennett Cup'), ('en', '1905 Gordon Bennett Cup')
add('gb1903-1903', G3, {'venue.name': 'Athy Circuit (закрытые дороги в Ленстере)', 'venue.place': "County Carlow, County Kildare, Queen's County", 'venue.laps': 7, 'venue.lap_km': None, 'venue.dist_km': 527.0,
    'venue.lap_note': 'два круга по очереди: короткий западнее Эти — 64 км (40 миль), три раза; длинный восточнее — 83,5 км (51,88 мили), четыре раза; последний круг — длинный',
    'result.time': '6:39:00', 'result.avg_kmh': 79.2, 'rules.winner_by': 'time',
    'schedule.notes': 'по три машины от Великобритании, Франции, Германии и США; первая гонка на замкнутой трассе; второе и третье места — René de Knyff и Henri Farman (Panhard), примерно на десять минут позже'})
add('gb1904-1904', G4, {'venue.name': 'Homburg Circuit (Taunus)', 'venue.place': 'Taunus, у Бад-Хомбурга', 'venue.lap_km': 128.0, 'venue.dist_km': 512.0,
    'venue.dist_note': 'conflict: карточка статьи года — 4 × 128 = 512 км; вступление той же статьи — 527 км (327,46 мили); The Times (по статье) — 342 мили',
    'result.time': '5:50:01', 'result.time_note': 'conflict: в таблице статьи года 5:50:01, в тексте — 5 ч 50 мин 3 с',
    'schedule.notes': 'место предложил кайзер Вильгельм II; 18 стартовавших из восьми стран (в тексте статьи года; во вступлении — пять стран по три машины); в населённых пунктах — контроли; хронометры — Stauffer, Son & Co.; стартёр — барон фон Молитор (AvD), хронометрист — Тампье (ACF)'},
    diff=['conflict: дистанция Кубка Гордона Беннетта 1904 года — 512 км (карточка), 527 км (вступление) или 342 мили ≈ 550 км (The Times по статье); в игре 510 км'])
add('gb1905-1905', G5, {'venue.name': "Circuit d'Auvergne", 'venue.place': 'Auvergne; старт и финиш у Laschamps (Saint-Genès-Champanelle), рядом с Клермон-Ферраном', 'venue.lap_km': 137.354, 'venue.dist_km': 549.415,
    'result.time': '7:02:43', 'result.time_note': 'conflict: в таблице статьи года 7:02:43, в тексте — 7:02:42', 'result.avg_kmh': 77.98, 'result.avg_note': 'conflict: статья года — 77,98 км/ч; статья серии — 77,78 км/ч',
    'schedule.notes': '18 машин от шести стран (Франция, Германия, Великобритания, Австрия, Италия, США) — самое большое поле кубка; после гонки ACF объявил, что кубок больше проводить не будет и устроит Гран-при'})

# --- Турист Трофи 1905 года: статья года
T5 = ('en', '1905 International Tourist Trophy')
add('tt-1905', T5, {'name.orig': 'International Tourist Trophy', 'date.from': '1905-09-14', 'date.to': '1905-09-14',
    'date.conflict': {'вступление статьи': '1905-09-14', 'карточка статьи': '1905-09-15'},
    'venue.name': 'Highroads Course (Highlands)', 'venue.place': 'Isle of Man; старт у Quarterbridge, Douglas', 'venue.laps': 4, 'venue.lap_km': 83.89, 'venue.dist_km': 335.5,
    'venue.lap_note': 'conflict: в тексте статьи круг 52,125 мили (83,89 км), в карточке — 51,125 мили (82,28 км); дистанция 208,5 мили (335,5 км) = 4 × 52,125',
    'venue.direction': 'clockwise', 'venue.direction_note': 'выведено из описания круга: Дуглас — на юг к Каслтауну — на север к Баллоу — Рамси — Горной дорогой обратно в Дуглас',
    'route': [{'place': 'Quarterbridge (Douglas)', 'note': 'старт'}, {'place': 'Castletown', 'note': 'по A5'}, {'place': 'Ballaugh', 'note': 'по A3'}, {'place': 'поворот на A13 (к Jurby по A10)'}, {'place': 'Ramsey'}, {'place': 'Brandywell', 'note': 'высшая точка, 1384 фута (около 422 м); Mountain Road, A18'}, {'place': 'Douglas'}],
    'format': 'road', 'start.type': 'interval', 'start.first_time': '09:00', 'start.interval': '1 min',
    'rules.winner_by': 'time',
    'rules.formula': 'туристские машины: шасси не легче 1300 фунтов, база не меньше 7,5 фута, нагрузка 950 фунтов (гонщик, по желанию пассажир, балласт), четыре места, модель в продаже не меньше месяца после гонки; топливо — 1 имперский галлон на 22,5 мили (сначала хотели на 25 миль)',
    'result.winner': 'John Napier', 'result.car': 'Arrol-Johnston', 'result.starters': 42,
    'result.time_text': 'больше шести часов; первые трое — в пределах пяти с небольшим минут',
    'schedule.notes': '58 заявок, 42 на старте; из-за лимита топлива к старту машины тянули лошади; первым ушёл Чарльз Роллс (Rolls-Royce) и сошёл на первом круге; больше 420 поворотов на круге; организатор — Automobile Club of Great Britain and Ireland; до финиша дошло меньше половины'},
    diff=['conflict: дата Турист Трофи 1905 года — 14 сентября (вступление статьи) или 15 сентября (карточка)'])
MAN['tt-1905'].setdefault('prizes', []).extend([
 {'name': '2-е место', 'to': 'Percy Northey', 'car': 'Rolls-Royce', 'by': None, 'source': T5},
 {'name': '3-е место', 'to': 'Norman Littlejohn', 'car': 'Vinot-Deguingand', 'by': None, 'source': T5}])
