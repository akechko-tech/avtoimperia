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

# --- Старт и правила ранних Гран-при: статьи года en (прочитано в тексте)
def _y(t): return ('en', t)
add('gb1903-1903', G3, {'start.type': 'interval', 'start.interval': '7 min', 'start.place': 'перекрёсток Ballyshannon',
    'schedule.neutralisation': 'в каждом городе — «контрольная зона»: машины идут за велосипедистом'})
add('gpacf-1906', _y('1906 French Grand Prix'), {'start.type': 'interval', 'start.interval': '90 s', 'start.first_time': '06:00',
    'start.day2': 'на второй день — в порядке и с отставанием первого дня: время первого дня задаёт час старта (Сиз, 5 ч 45 мин — старт в 5:45; Клеман — 6:11; Надзаро — 6:26)',
    'schedule.stages': [{'day': 1, 'laps': 6}, {'day': 2, 'laps': 6}], 'rules.winner_by': 'time',
    'rules.team_scoring': 'без ограничения числа машин от страны (в отличие от Кубка Гордона Беннетта)',
    'venue.name': 'Circuit de la Sarthe (треугольник у Ле-Мана; старт у деревни Montfort)', 'venue.surface': 'грунтовые дороги, пропитанные гудроном; город Saint-Calais обойдён временной дорогой из досок',
    'schedule.notes': 'организатор — ACF; жара плавила гудрон; Michelin дал съёмные ободья с шиной; лучший круг — Paul Baras (Brasier) на первом круге'})
add('gpacf-1907', _y('1907 French Grand Prix'), {'start.type': 'interval', 'start.interval': '1 min', 'rules.formula': 'расход топлива не больше 30 л на 100 км', 'rules.winner_by': 'time',
    'venue.name': 'Circuit de Dieppe (треугольник)', 'result.starters_text': '38 машин'})
add('gpacf-1908', _y('1908 French Grand Prix'), {'rules.formula': 'формула Остенде 1907 года: масса не меньше 1100 кг, диаметр цилиндра не больше 155 мм; расход топлива не ограничен', 'rules.winner_by': 'time',
    'venue.name': 'Circuit de Dieppe'})
add('dieppe-1912', _y('1912 French Grand Prix'), {'start.type': 'interval', 'start.interval': '30 s', 'venue.name': 'Circuit de Dieppe',
    'schedule.stages': [{'day': 1, 'laps': 10}, {'day': 2, 'laps': 10}], 'rules.winner_by': 'time', 'schedule.notes': 'два дня по 10 кругов, время складывается; первым стартовал Victor Rigal (Sunbeam); 47 машин; Bruce-Brown (Fiat) снят на 15-м круге за дозаправку вне боксов',
    'rules.classes': 'вместе с машинами Гран-при шли машины Coupe de l\'Auto (до 3 л)'})
MAN['dieppe-1912'].setdefault('prizes', []).append({'name': "Coupe de l'Auto (машины до 3 л, в той же гонке)", 'to': 'Victor Rigal', 'car': 'Sunbeam', 'by': "L'Auto", 'source': _y('1912 French Grand Prix'), 'note': 'второе место — Resta, третье — Medinger (оба Sunbeam)'})
add('gpacf-1913', _y('1913 French Grand Prix'), {'rules.formula': 'масса 800–1100 кг; расход топлива — не меньше 14 миль на имперский галлон (около 20 л на 100 км)', 'rules.winner_by': 'time',
    'venue.name': 'Amiens (дороги общего пользования)', 'schedule.notes': 'на круге — прямая 13 км (ныне D934); после этой гонки трассу не использовали'})
add('lyon1914-1914', _y('1914 French Grand Prix'), {'start.type': 'interval', 'start.interval': '30 s', 'start.notes': 'впервые — парами, по порядку номеров',
    'rules.formula': 'рабочий объём не больше 4,5 л; масса 800–1100 кг без жидкостей и инструмента; не больше пяти машин от марки; частные заявки не допущены', 'rules.winner_by': 'time',
    'venue.direction': 'clockwise', 'venue.direction_note': 'en «1914 French Grand Prix»: дорожный круг южнее города, по часовой стрелке'})
add('lm1921-1921', _y('1921 French Grand Prix'), {'start.type': 'interval', 'start.interval': '1 min', 'start.first_time': '09:00', 'start.notes': 'парами (не общий старт); первая пара — Émile Mathis и Ralph DePalma (Ballot); интервал 30 с в последнюю минуту заменили на минуту',
    'rules.winner_by': 'time', 'schedule.notes': 'гонка в понедельник (накануне — мотоциклетная)'})
add('gpacf-1922', _y('1922 French Grand Prix'), {'start.type': 'rolling', 'start.notes': 'первый Гран-при с общим стартом; старт с ходу', 'rules.winner_by': 'time'})
add('gpacf-1923', _y('1923 French Grand Prix'), {'start.type': 'rolling', 'start.grid_by': 'ballot', 'start.notes': 'старт с ходу; в первом ряду — René Thomas (Delage) и Kenelm Lee Guinness (Sunbeam)', 'rules.winner_by': 'time'})
add('europe1924-1924', _y('1924 French Grand Prix'), {'start.type': 'rolling', 'start.notes': 'старт с ходу; в первом ряду — Segrave (Sunbeam) и Divo (Delage)', 'rules.winner_by': 'time'})
add('gpacf-1925', _y('1925 French Grand Prix'), {'start.type': 'rolling', 'start.grid_by': 'ballot', 'start.notes': 'старт с ходу за двумя машинами-лидерами (они ехали слишком медленно, старт вышел скомканным); 14 машин', 'rules.winner_by': 'time'})
add('gpacf-1927', _y('1927 French Grand Prix'), {'start.grid_by': 'car numbers (жребий)'})

add('gpacf-1906', _y('1906 French Grand Prix'), {'route': [{'place': 'Montfort', 'note': 'старт; первая сторона треугольника — на юго-запад к Ле-Ману'}, {'place': 'Fourche', 'note': 'шпилька, крутой левый, около 50 км/ч'}, {'place': 'Bouloire'}, {'place': 'Saint-Calais', 'note': 'город обойдён временной дощатой дорогой; дальше на север'}, {'place': 'Vibraye', 'note': 'дощатая дорога через лес в обход города'}, {'place': 'La Ferté-Bernard', 'note': 'окраина; серия левых поворотов, дальше на юго-запад'}, {'place': 'Connerré', 'note': 'извилистый участок на последней прямой'}, {'place': 'Montfort', 'note': 'конец круга, 103,18 км'}],
    'schedule.neutralisation': 'нейтрализаций в городах нет: вместо них — дощатые объезды Сен-Кале и Вибре; вдоль трассы 65 км частокола'})

add('lm1921-1921', _y('1921 French Grand Prix'), {'rules.formula': 'двигатель до 3 л — как в «500 милях Индианаполиса» (первый большой Гран-при после войны)'})
add('itgp-1923', _y('1923 Italian Grand Prix'), {'rules.formula': 'двигатель до 2 л, масса не меньше 650 кг, дистанция 800 км'})
add('gpacf-1925', _y('1925 French Grand Prix'), {'schedule.notes': 'правила чемпионата мира требовали не меньше 800 км; ACF назначил 1000 км'})
add('itgp-1925', _y('1925 Italian Grand Prix'), {'rules.classes': 'вместе с машинами Гран-при — вуатюретки, со своим призом', 'schedule.notes': 'последняя гонка чемпионата мира среди марок 1925 года'})
add('x87929-1926', _y('1926 Spanish Grand Prix'), {'rules.formula': 'Formula Libre (заводские Bugatti и Delage выставили двухлитровые машины 1925 года)'})
add('itgp-1926', _y('1926 Italian Grand Prix'), {'rules.classes': 'два класса в одном заезде на разную дистанцию; длинная гонка (машины 1,5 л) — последняя в чемпионате мира среди марок 1926 года'})
add('x30443-1927', _y('1927 British Grand Prix'), {'schedule.notes': 'пятая, последняя гонка чемпионата мира среди марок 1927 года'})
add('nurb1927-1927', _y('1927 German Grand Prix'), {'venue.variant_note': 'по статье — объединённый круг Нордшляйфе + Зюдшляйфе',
    'rules.classes': 'три класса: свыше 3000 см³; 1500–3000 см³; до 1500 см³', 'rules.formula': 'sports cars, три класса по рабочему объёму',
    'schedule.notes': 'первый Гран-при Германии на только что открытом Нюрбургринге; в классе свыше 3 л первенствовали Mercedes; свои классы выиграли Junek (Bugatti) и Urban-Emmerich (Talbot)'})
add('gpacf-1928', _y('1928 French Grand Prix'), {'rules.formula': 'sports cars (из-за нехватки заявок в 1926 и 1927 годах)', 'rules.winner_by': 'handicap', 'start.type': 'interval',
    'start.notes': 'финал с гандикапом: группы уходят по очереди; победитель Уильямс стартовал последним, через 32 мин 8 с после первой группы',
    'schedule.stages': [{'name': 'четыре отборочных заезда', 'laps': 10}, {'name': 'финал с гандикапом (гандикапы — по итогам заездов)', 'laps': 10}],
    'venue.name': 'Saint-Gaudens (трасса Гран-при Комменжа)'})

# --- Айфельреннен 1927–1929: статья de 'Eifelrennen'
DE = ('de', 'Eifelrennen')
add('eifel-1927', DE, {'name.orig': 'ADAC-Eifelrennen (Eröffnungsrennen)', 'date.from': '1927-06-18', 'date.to': '1927-06-19',
    'venue.name': 'Nürburgring, Gesamtkurs', 'venue.laps': 12, 'venue.dist_km': 340.8, 'venue.country': 'DE',
    'start.first_time': '10:00', 'rules.formula': 'Sportwagen über 5000 cm³ (главный заезд автомобилей)', 'rules.winner_by': 'time',
    'rules.classes': 'суббота, 14:30 — мотоциклы (до 350 см³; до 1000 см³ вместе с колясками); воскресенье, 10:00 — спортивные автомобили свыше 5000 см³',
    'result.winner': 'Rudolf Caracciola', 'result.car': 'Mercedes-Benz Typ S (с компрессором)', 'result.time': '3:33:21.0', 'result.avg_kmh': 96.5,
    'schedule.notes': 'гонка открытия Нюрбургринга («Gebirgs- und Prüfstrecke»); автомобили — в воскресенье, 19 июня'})
add('eifel-1928', DE, {'venue.name': 'Nürburgring, Südschleife', 'venue.country': 'DE', 'rules.formula': 'Sportwagen über 3000 cm³ (класс победителя)',
    'venue.variant_note': 'по статье, в 1928–1931 годах Айфельреннен шёл на Зюдшляйфе', 'result.winner': 'Otto Spandel', 'result.car': 'Steyr'})
add('eifel-1929', DE, {'venue.name': 'Nürburgring, Südschleife', 'venue.country': 'DE', 'rules.formula': 'Sportwagen bis 3000 cm³ (класс победителя по статье de)',
    'venue.variant_note': 'по статье, в 1928–1931 годах Айфельреннен шёл на Зюдшляйфе',
    'result.winner_conflict': {'de Eifelrennen': 'H. Metz (Imperia), Sportwagen bis 3000 cm³', 'en Eifelrennen': 'W. Bartsch (Amilcar), Sports car'}},
    diff=['conflict: победитель Айфельреннен 1929 года — W. Bartsch на Amilcar (en) или H. Metz на Imperia (de); статьи называют победителей разных классов'])
MAN['eifel-1927']['variant_rx'] = 'Gesamtstrecke'; MAN['eifel-1928']['variant_rx'] = 'Südschleife'; MAN['eifel-1929']['variant_rx'] = 'Südschleife'; MAN['nurb1927-1927']['variant_rx'] = 'Gesamtstrecke'

# --- формула гонки по тексту статей года 1937–1949
add('gpacf-1937', _y('1937 French Grand Prix'), {'rules.formula': 'sports cars (как и в 1936 году)'})
add('tripoli-1939', _y('1939 Tripoli Grand Prix'), {'rules.formula': 'voiturettes, 1,5 л с наддувом (прежние Гран-при Триполи шли по формуле Гран-при: с 1938 года — 3 л с наддувом или 4,5 л без)'})
add('monaco-1948', _y('1948 Monaco Grand Prix'), {'rules.formula': 'новая формула: 1,5 л с наддувом или 4,5 л без наддува (первая гонка по ней)'})
add('nlgp-1948', _y('1948 Zandvoort Grand Prix'), {'rules.formula': 'Formula One (вне чемпионата)'})
add('nlgp-1949', _y('1949 Zandvoort Grand Prix'), {'rules.formula': 'Formula One (вне чемпионата)'})
add('bgp-1948', _y('1948 British Grand Prix'), {'rules.formula': 'Formula One (новые правила, сменившие довоенную формулу Гран-при)',
    'venue.direction': 'clockwise', 'venue.direction_note': 'выведено из описания круга: со старта на север, правые повороты Woodcote и Copse',
    'schedule.notes': 'RAC взял аэродром Силверстоун в аренду на год; трасса — по двум длинным полосам и рулёжной дороге, сужения из тюков соломы; больше 100 000 зрителей; в программе — гонка 500 см³'})
MAN['bgp-1948'].setdefault('prizes', []).append({'name': 'RAC Silverstone Plaque — памятная плакетка всем, кто закончил Гран-при или гонку 500 см³', 'to': 'все финишировавшие', 'car': None, 'by': 'Royal Automobile Club', 'source': _y('1948 British Grand Prix')})
add('itgp-1949', _y('1949 Italian Grand Prix'), {'rules.formula': 'Formula One', 'schedule.notes': 'последняя Grande Épreuve перед первым этапом чемпионата мира (Гран-при Великобритании 1950 года)'})

# --- призы и особенности по статьям года
M29 = _y('1929 Monaco Grand Prix')
add('monaco-1929', M29, {'start.type': 'grid', 'start.grid_by': 'ballot', 'result.pole': 'Philippe Étancelin (по жребию)',
    'schedule.notes': 'гонку устроил Антони Ногес (Automobile Club de Monaco) при поддержке князя Луи II; приглашены 20 гонщиков, стартовали 16; Широн уехал в Индианаполис; победитель записан в протоколе как «W. Williams»'})
MAN['monaco-1929'].setdefault('prizes', []).append({'name': 'приз победителю — 100 000 французских франков', 'to': 'William Grover-Williams', 'car': 'Bugatti T35B', 'by': None, 'main': True, 'source': M29})
D31 = _y('1931 German Grand Prix')
add('degp-1931', D31, {'rules.classes': 'две гонки одновременно: класс I — машины Гран-при свыше 1100 см³, 22 круга; класс II — машины и циклкары 500–1100 см³, 18 кругов (дистанции подобраны под равное время)',
    'rules.prize_note': 'призов за общие места нет — только по классам'})
F33 = _y('1933 French Grand Prix')
add('gpacf-1933', F33, {'schedule.notes': 'чтобы собрать заявки, ACF снизил взнос с 2000–3000 до 100 франков и поднял призовые'})
MAN['gpacf-1933'].setdefault('prizes', []).extend([
 {'name': 'призовые за первые три места: 100 000, 50 000 и 20 000 франков', 'to': 'первые трое', 'car': None, 'by': 'Automobile Club de France', 'main': True, 'source': F33},
 {'name': 'премии гонщикам, прошедшим 10, 20 и 30 кругов', 'to': None, 'car': None, 'by': 'Automobile Club de France', 'source': F33}])
B46 = _y('1946 Belgian Grand Prix')
add('begp-1946', B46, {'venue.name': 'Bois de la Cambre', 'venue.place': 'Brussels (городской парк)', 'venue.country': 'BE', 'rules.formula': 'sports cars (гонка вне чемпионата)',
    'result.fastest_lap': None, 'result.fastest_lap_note': 'в карточке статьи лучший круг приписан Leslie Johnson (1:58.6); сноска той же статьи говорит, что это круг из гонки Seaman Cup, а не Гран-при',
    'schedule.notes': 'в программе две гонки поддержки: до 2000 см³ (1000 см³ с наддувом) — Seaman Cup; до 1100 см³'},
    diff=['в игре «Гран-при Бельгии 1946» — 500 км на условной трассе; в истории это гонка спортивных машин в брюссельском парке Буа-де-ла-Камбр, 33 круга по 3,7 км'])
MAN['begp-1946'].setdefault('prizes', []).extend([
 {'name': 'Seaman Cup (гонка поддержки, до 2000 см³ / 1000 см³ с наддувом)', 'to': 'St John Horsfall', 'car': 'Aston Martin', 'by': None, 'source': B46},
 {'name': 'Winston Churchill Cup — за лучший круг в гонке Seaman Cup', 'to': 'Leslie Johnson', 'car': 'Frazer Nash', 'by': None, 'source': B46},
 {'name': 'гонка поддержки до 1100 см³', 'to': 'Franco Bertani', 'car': 'Stanguellini', 'by': None, 'source': B46}])

add('ardennes-1906', _y('1906 Ardennes Circuit'), {'name.orig': 'Circuit des Ardennes', 'venue.lap_km': 86.1, 'venue.lap_note': 'в статье — круг 53,5 мили', 'venue.laps': 7, 'format': 'road'})

# --- JCC 200 (1921): статья en 'Junior Car Club 200'
JC = ('en', 'Junior Car Club 200')
add('x59677-1921', JC, {'name.orig': 'Junior Car Club 200 Mile race', 'venue.name': 'Brooklands, Outer Circuit', 'venue.country': 'GB', 'venue.dist_km': 321.87, 'venue.dist_note': '200 миль',
    'rules.formula': 'малолитражные гоночные машины (voiturettes)', 'rules.classes': 'два класса: до 1,5 л и до 1100 см³',
    'date.conflict': {'en Junior Car Club 200 (подпись к снимку)': '1921-10-22', 'en 1921 Grand Prix season': '1921-11-22'}},
    diff=['conflict: дата JCC 200 1921 года — 22 октября (статья о гонке) или 22 ноября (таблица статьи сезона); в игре — октябрь'])
MAN['x59677-1921']['variant_rx'] = 'Outer'
MAN['x59677-1921']['prizes'] = [{'name': 'класс до 1,5 л', 'to': 'Henry Segrave', 'car': 'Talbot-Darracq', 'by': None, 'source': JC}, {'name': 'класс до 1100 см³', 'to': 'Archibald Frazer-Nash', 'car': 'GN', 'by': None, 'source': JC}]
# --- Турист Трофи в Ардсе (1928–1936): статья en 'Ards Circuit'
AC = ('en', 'Ards Circuit')
for y in (1928, 1929, 1930, 1932):
    add('tt-%d' % y, AC, {'name.orig': 'RAC Tourist Trophy', 'venue.name': 'Ards Circuit', 'venue.place': 'County Down: Dundonald — Newtownards — Comber', 'venue.country': 'GB',
        'venue.lap_km': 21.7, 'venue.laps': 30, 'venue.dist_km': 652.0, 'venue.dist_note': 'по статье о трассе: сначала гонки шли 30 кругов — 652 км (с 1933 года — 35 кругов, 760 км)',
        'venue.direction': 'clockwise', 'start.first_time': '11:00', 'start.type': 'interval', 'start.notes': 'гандикап: малые машины уходят раньше (в 1934 году малые были на третьем круге, когда стартовали большие)',
        'rules.winner_by': 'handicap', 'rules.formula': 'sports cars, гандикап по размеру и возможностям машин',
        'schedule.notes': 'главное спортивное событие Северной Ирландии, зрителей больше 250 000; гонку помог устроить Гарри Фергюсон'})
add('x2844-1914', ('en', 'Russian Grand Prix'), {'venue.name': 'Saint Petersburg (кольцо у города)', 'venue.country': 'RU', 'result.winner': 'Willy Scholl', 'result.car': 'Benz',
    'schedule.notes': 'Гран-при России проводили дважды — в 1913 году (победил Георгий Суворин, Benz) и в 1914-м'})

# --- Арденнский круг 1902–1903: статья fr 'Circuit automobile des Ardennes'
FA = ('fr', 'Circuit automobile des Ardennes')
add('ardennes-1902', FA, {'name.orig': 'Circuit des Ardennes', 'date.from': '1902-07-31', 'date.to': '1902-07-31', 'venue.lap_km': 85.4, 'venue.laps': 6, 'venue.dist_km': 512.4, 'format': 'road',
    'route': [{'place': 'Bastogne', 'note': 'старт'}, {'place': 'Longlier'}, {'place': 'Hamipré'}, {'place': 'Habay-la-Neuve'}, {'place': 'Bastogne', 'note': 'конец круга, 85,4 км'}],
    'start.type': 'interval', 'start.interval': '1 min', 'start.notes': 'первым ушёл барон де Кроэз, за ним ещё 55 участников по одному каждую минуту',
    'rules.classes': 'пять категорий: тяжёлые машины, лёгкие машины, вуатюретки, мотоциклы трёхколёсные и двухколёсные; машины — 6 кругов, мотоциклы — 2',
    'rules.formula': 'тяжёлые машины (voitures lourdes) — главный зачёт',
    'result.car': 'Panhard & Levassor', 'result.time': '5:53:39', 'result.avg_kmh': 86.7, 'result.starters': 56, 'result.classified': 33,
    'schedule.notes': 'четверг; организатор — Автомобильный клуб Бельгии (президент — барон Пьер де Кроэз); первая гонка по закрытому дорожному кругу; аварий мало (на первом круге лопнула шина у Женатци)'})
add('ardennes-1903', FA, {'name.orig': 'Circuit des Ardennes', 'venue.lap_km': 85.4, 'format': 'road', 'venue.lap_note': 'по статье fr, маршрут тот же, что в 1902 году (85,4 км)',
    'schedule.notes': 'понедельник, 22 июня 1903 года; через месяц после остановленной гонки Париж — Мадрид'})

# --- Гран-при Рима и Гран-при Монцы: статьи серий en
RG, MG = ('en', 'Rome Grand Prix'), ('en', 'Monza Grand Prix')
add('x42022-1927', RG, {'venue.name': 'Parioli', 'venue.place': 'Roma', 'venue.country': 'IT', 'rules.classes': 'класс по таблице статьи: Formula Libre', 'name.note': 'в 1925–1932 годах гонка называлась Premio Reale di Roma'})
add('x42022-1928', RG, {'venue.name': 'Tre Fontane', 'venue.place': 'Roma', 'venue.country': 'IT', 'rules.classes': 'класс по таблице статьи: Grand Prix', 'name.note': 'в 1925–1932 годах гонка называлась Premio Reale di Roma'})
add('x42022-1929', RG, {'venue.name': 'Tre Fontane', 'venue.place': 'Roma', 'venue.country': 'IT', 'rules.classes': 'класс по таблице статьи: Grand Prix', 'name.note': 'в 1925–1932 годах гонка называлась Premio Reale di Roma'})
add('x6663-1929', MG, {'venue.country': 'IT', 'rules.winner_by': 'time',
    'schedule.stages': [{'name': 'три коротких заезда (около 30 минут) по рабочему объёму'}, {'name': 'утешительный заезд'}, {'name': 'финал (длиннее)'}],
    'schedule.notes': 'Гран-при Монцы заменял Гран-при Италии, отменённый в 1929 и 1930 годах после аварии 1928 года (погибли Эмилио Матерасси и 27 зрителей); формат серии — заезды, утешительный заезд и финал'})
add('itgp-1929', MG, {}, diff=['Гран-при Италии 1929 года отменён после аварии на Гран-при 1928 года (погибли Эмилио Матерасси и 27 зрителей); вместо него на автодроме провели Гран-при Монцы (в игре он есть: x6663-1929)'])

# --- Гран-при Марны 1927 (en 'Grand Prix de la Marne'), Круг Савио 1923 (it 'Circuito del Savio')
GM = ('en', 'Grand Prix de la Marne')
add('x18018-1927', GM, {'name.orig': '3° Grand Prix de la Marne', 'date.from': '1927-07-10', 'date.to': '1927-07-10', 'venue.lap_km': 7.816, 'venue.laps': 50, 'venue.dist_km': 390.8,
    'venue.dist_note': 'пересчёт: 50 кругов по 7,816 км (числа таблицы статьи о гонке)', 'rules.formula': 'Formula Libre', 'rules.winner_by': 'time',
    'result.winner': 'Philippe Étancelin', 'result.car': 'Bugatti T35B', 'result.time': '3:26:20.2', 'result.avg_kmh': 116.32,
    'schedule.notes': 'организатор — Automobile Club de Champagne; дороги общего пользования в 7,5 км западнее Реймса'})
SV = ('it', 'Circuito del Savio')
add('x95919-1923', SV, {'name.orig': 'Circuito del Savio', 'date.from': '1923-06-17', 'date.to': '1923-06-17', 'venue.name': 'Circuito del Savio', 'venue.place': 'Ravenna; старт и финиш перед базиликой Sant\'Apollinare in Classe', 'venue.country': 'IT',
    'venue.lap_km': 44.6, 'venue.laps': 6, 'venue.dist_km': 267.6, 'format': 'road', 'rules.winner_by': 'time',
    'result.winner': 'Enzo Ferrari', 'result.car': 'Alfa Romeo RL',
    'schedule.notes': 'первая из пяти гонок (1923–1927); название — от двойного переезда реки Савио; с 1924 года круг 14,385 км, 25 кругов; по статье, после награждения родители лётчика Франческо Баракки подарили Феррари герб с гарцующим конём'})

# --- Гран-при Испании 1929: в игре победитель — от другой гонки той же недели
add('x87929-1929', ('en', '1929 Grand Prix season'), {'alt_event': {'name': "VII Gran Premio de San Sebastián (Nation's Cup)", 'date': '1929-07-25', 'circuit': 'Lasarte', 'formula': 'AIACR', 'weather': 'rain & sun',
    'dist_round': '690 km', 'time_round': '5h 57m', 'winner': 'Louis Chiron', 'car': 'Bugatti Type 35B', 'fastest_lap': 'Louis Chiron (Bugatti)', 'status': 'в таблице Grandes Épreuves статьи сезона',
    'note': 'этой гонке соответствует победитель, записанный в игре у «Гран-при Испании 1929»'},
    'rules.formula': 'Sports (12 часов)', 'rules.winner_by': 'distance', 'format': 'endurance'})

# --- немецкие статьи года (блок Renndaten) — ключ заезда -> статья de
DE_ART = {'degp-%d' % y: 'Großer Preis von Deutschland %d' % y for y in (1928, 1929, 1931, 1932, 1934, 1935, 1936, 1937, 1938, 1939)}
DE_ART['nurb1927-1927'] = 'Großer Preis von Deutschland 1927'
D28 = ('de', 'Großer Preis von Deutschland 1928')
add('degp-1928', D28, {'rules.formula': 'Sportwagen (гонка спортивных машин), три класса', 'rules.winner_by': 'time', 'venue.variant_note': 'по статье — Нордшляйфе и Зюдшляйфе вместе, круг 28,3 км',
    'schedule.driver_changes': 'смены гонщиков были: получившего тепловой удар Караччолу сменил Вернер (его самого до того подменял Вальб)',
    'schedule.notes': 'патрон гонки — обер-бургомистр Кёльна Конрад Аденауэр; первые смертельные аварии на Нюрбургринге (Ченек Юнек, участок Bergwerk; Эрнст фон Галле, Kesselchen); у Мерца на последнем круге у Брайдшайда лопнула шина, он второй с отставанием 1:38'})
MAN['degp-1928']['variant_rx'] = 'Gesamtstrecke'; MAN.setdefault('degp-1929', {})['variant_rx'] = 'Gesamtstrecke'

# --- Турист Трофи 1922 года: раздел статьи en 'Grand Prix Sunbeams 1921, 1922 TT'
T22 = ('en', 'Grand Prix Sunbeams 1921, 1922 TT')
add('tt-1922', T22, {'name.orig': 'R.A.C. Tourist Trophy', 'date.from': '1922-06-22', 'date.to': '1922-06-22', 'venue.name': 'Isle of Man Mountain Course', 'venue.lap_km': 60.75, 'venue.lap_note': '37,75 мили',
    'venue.laps': 8, 'venue.dist_km': 486.0, 'venue.dist_note': '302 мили (8 кругов по 37,75 мили)', 'venue.surface': 'часть — макадам, часть — гудрон, часть — камень; против пыли — хлористый кальций (в дождь — грязь)',
    'format': 'road', 'start.type': 'interval', 'start.interval': '1 min', 'start.first_time': '09:30',
    'rules.winner_by': 'time', 'rules.formula': 'как формула Гран-при и Индианаполиса 1921 года: до 3 л, масса не меньше 1600 фунтов',
    'rules.classes': 'в одном заезде — «International 1,500 Trophy» для вуатюреток до 1500 см³ (не легче 1000 фунтов с нагрузкой), 6 кругов — 226,5 мили',
    'result.winner': 'Jean Chassagne', 'result.car': 'Sunbeam (TT, 3 л; № 7; механик Robert Laly)', 'result.time': '5:24:50', 'result.avg_kmh': 89.77, 'result.avg_note': 'в источнике 55.78 mph',
    'result.starters': 8, 'result.classified': 5, 'result.fastest_lap': 'H. O. D. Segrave (Sunbeam), 57.3 mph', 'result.count_note': 'по тексту: девять заявок в главной гонке, одна не стартовала, финишировали пять',
    'weather': 'ветер, сильный дождь, туман (видимость меньше 20 ярдов)',
    'schedule.notes': 'первый Турист Трофи за восемь лет и последний автомобильный на острове Мэн; две недели тренировок на закрытых дорогах с 4:30 до 7:00'})
MAN['tt-1922']['prizes'] = [
 {'name': 'Team Award (командный приз главной гонки)', 'to': 'Bentley', 'car': 'Bentley 3 Litre', 'by': None, 'source': T22, 'note': 'единственная команда, финишировавшая полным составом'},
 {'name': 'International 1,500 Trophy (вуатюретки, 6 кругов)', 'to': 'Sir Algernon Guinness', 'car': 'Talbot-Darracq', 'by': None, 'source': T22, 'note': '4:14:45.4, 53.3 mph; второй — Divo (Talbot-Darracq)'},
 {'name': 'командный приз вуатюреток', 'to': 'Crossley-Bugatti', 'car': 'Bugatti', 'by': None, 'source': T22}]
add('x24910-1922', T22, {'date.from': '1922-11-19', 'date.to': '1922-11-19', 'start.type': 'interval', 'start.interval': '5 min', 'rules.winner_by': 'time',
    'venue.laps': 4, 'venue.laps_note': 'вычислено: 432 км при круге 108 км (обе цифры — статья Coppa Florio); в статье о Sunbeam — 268,43 мили, круг 69 миль',
    'result.starters': 9, 'result.classified': 4, 'result.count_note': 'по тексту: девять стартовавших (2 Sunbeam, 2 Peugeot, 3 Diatto, 2 O.M.), финишировали четыре',
    'venue.surface': 'неровная горная дорога, больше 1600 поворотов на круге',
    'schedule.notes': 'старт на глазах бывшего короля Греции Константина; второе место — Segrave (Sunbeam), 8:15:07; первая смертельная авария на сицилийском круге (механик Мерегалли, Diatto)'})
add('nlgp-1948', _y('1948 Zandvoort Grand Prix'), {'start.type': 'grid', 'start.grid_by': 'practice times', 'start.notes': 'квалификация определила решётку каждого заезда; два заезда и финал'})
add('swissgp-1947', _y('1947 Swiss Grand Prix'), {'start.type': 'grid', 'start.notes': 'два заезда и финал; в статье названы поул-позиции заездов (Trossi — 2:42, Wimille — 2:47)'})
SM = ('en', 'Snaefell Mountain Course')
add('tt-1908', SM, {'venue.name': 'Four Inch Course', 'venue.lap_km': 60.35, 'venue.lap_note': '37,50 мили (круг сокращён: без петель Peel и Sandygate)', 'format': 'road',
    'rules.formula': '«четырёхдюймовая» гонка: диаметр цилиндра не больше 4 дюймов (правила Royal Automobile Club 1908 года)'})
add('x44688-1920', ('it', 'Circuito stradale del Mugello'), {'venue.country': 'IT', 'schedule.notes': 'организатор — Automobile Club di Firenze; гонка 1920 года — первая под названием «Circuito del Mugello» (предшественница 1914 года была гонкой на регулярность); Кампари на Alfa Romeo выиграл и в 1920-м, и в 1921 году'})
add('itgp-1948', ('en', 'Parco del Valentino'), {'venue.name': 'Parco del Valentino (дороги парка)', 'venue.place': 'Torino', 'schedule.notes': 'гонки в парке в 1935–1955 годах обычно назывались Gran Premio del Valentino'})
add('lyon1914-1914', _y('1914 French Grand Prix'), {'venue.name': 'Lyon (дорожный круг южнее города: Les Sept Chemins — Givors — Châteauneuf)', 'venue.surface': 'перед гонкой шпильки забетонированы, полотно уложено гранитной крошкой и полито хлористым кальцием от пыли',
    'route': [{'place': 'старт и финиш', 'note': 'на RN 86 (ныне D386), в 800 м южнее шпильки Les Sept Chemins'}, {'place': 'Givors', 'note': 'между вокзалами — поворот на юго-запад, RN 88 (D488) вдоль реки Жье'}, {'place': 'Châteauneuf', 'note': 'поворот на северо-восток'},
              {'place': 'прямая 12 км', 'note': 'Chemin de Grande Communication (ныне D342)'}, {'place': 'le piège de la mort', 'note': 'крутой спуск, связка правый — левый'}, {'place': 'Les Sept Chemins', 'note': 'шпилька, крутой правый; северная точка круга (Vourles)'}],
    'schedule.notes': 'город Лион дал крупную субсидию; 37 стартовавших от 13 марок из шести стран; гонка — через неделю после убийства в Сараеве'})
add('europe1924-1924', _y('1924 French Grand Prix'), {'venue.name': 'Lyon (укороченный вариант круга 1914 года)'})

# --- призы и формулы ранних Гран-при (статьи года)
F06 = _y('1906 French Grand Prix')
add('gpacf-1906', F06, {'rules.formula': 'масса не больше 1000 кг без инструмента, обивки, крыльев и фонарей; ещё 7 кг — на магнето или динамо для зажигания'})
MAN['gpacf-1906'].setdefault('prizes', []).append({'name': 'Grand Prix — «большой приз» победителю: 45 000 французских франков (по тогдашнему курсу — около 13 кг золота)', 'to': 'Ferenc Szisz', 'car': 'Renault', 'by': 'Automobile Club de France', 'main': True, 'source': F06})
F14 = _y('1914 French Grand Prix')
MAN['lyon1914-1914'].setdefault('prizes', []).append({'name': 'призовые победителя — 25 000 франков', 'to': 'Christian Lautenschlager', 'car': 'Mercedes', 'by': None, 'main': True, 'source': F14})
MAN['tt-1905'].setdefault('prizes', []).append({'name': 'особые призы машинам, целиком построенным в Британии (решение организаторов; получатели в статье не названы)', 'to': None, 'car': None, 'by': 'Automobile Club of Great Britain and Ireland', 'source': T5})
MAN['itgp-1925'].setdefault('prizes', []).append({'name': 'отдельный приз вуатюреток (в той же гонке; получатель в статье не назван)', 'to': None, 'car': None, 'by': None, 'source': _y('1925 Italian Grand Prix')})

# --- французские статьи года (карточка) — ключ заезда -> статья fr
FR_ART = {'x38020-1911': 'Grand Prix automobile de France 1911'}
F11 = ('fr', 'Grand Prix automobile de France 1911')
add('x38020-1911', F11, {'name.orig': 'Grand Prix de France (Grand Prix des Vieux Tacots)', 'venue.name': 'Circuit du Mans', 'rules.winner_by': 'time', 'format': 'road',
    'schedule.notes': 'организатор — не ACF, а Автоклуб Сарты и Запада (ACSO, будущий ACO); 14 стартовавших; на шестом круге погибли Морис Фурнье (Corre La Licorne) и механик Жорж Лувель; прозвище «Гран-при старых колымаг»'})

# --- Турист Трофи 1929/1930: статья fr (правило гандикапа кругами)
for _yy in (1929, 1930):
    add('tt-%d' % _yy, ('fr', 'RAC Tourist Trophy %d' % _yy), {'rules.winner_by': 'handicap',
        'rules.classes': 'категории по рабочему объёму; у каждой — своё число кругов (до 30); побеждает тот, кто первым пройдёт положенное его категории число кругов',
        'venue.place': 'Belfast (Ards), Северная Ирландия'})

add('x6663-1929', ('fr', 'Grand Prix automobile de Monza 1929'), {'venue.name': 'Monza, скоростное кольцо (anneau de vitesse)', 'start.grid_by': 'ballot',
    'schedule.stages': [{'name': 'первый заезд — вуатюретки', 'laps': 22, 'dist_km': 99.0, 'winner': 'Luigi Arcangeli (Talbot), 33:09.8, 179,11 км/ч'}, {'name': 'остальные заезды и финал', 'note': 'по карточке статьи fr: всего у победителя 44 круга (22 + 22), 198 км'}]})
