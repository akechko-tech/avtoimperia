#!/usr/bin/env python3
"""Генератор variants.jsonl / not-found.tsv (помощник 0.81 «трассы»). Читает runs.json и /tmp/geo/*.geojson (bacinger/f1-circuits)."""
import json, math, os, re, sys
D = os.path.dirname(os.path.abspath(__file__))
runs = json.load(open(D + '/runs.json'))
GEO = os.environ.get('GEO', '/tmp/geo')

def hv(a, b):
    R = 6371.0088
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2-la1)/2)**2 + math.cos(la1)*math.cos(la2)*math.sin((lo2-lo1)/2)**2
    return 2*R*math.asin(math.sqrt(h))

def plen(pts):
    ll = [p['ll'] for p in pts if p.get('ll')]
    return sum(hv(ll[i], ll[i+1]) for i in range(len(ll)-1))

def geo(name):
    c = json.load(open('%s/%s.geojson' % (GEO, name)))['features'][0]['geometry']['coordinates']
    return [[round(y, 6), round(x, 6)] for x, y in c]
MC = geo('mc-1929'); IT = geo('it-1922'); IM = geo('it-1953')

SRC_MC = 'https://github.com/bacinger/f1-circuits/blob/master/circuits/mc-1929.geojson'
SRC_IT = 'https://github.com/bacinger/f1-circuits/blob/master/circuits/it-1922.geojson'
SRC_IM = 'https://github.com/bacinger/f1-circuits/blob/master/circuits/it-1953.geojson'
W_MC = 'https://en.wikipedia.org/wiki/Circuit_de_Monaco'
F_MC = 'https://fr.wikipedia.org/wiki/Circuit_de_Monaco'
MS73 = 'https://www.motorsportmagazine.com/archive/article/july-1973/35/the-31st-monaco-grand-prix'
P7 = 'https://www.provence7.com/zoom/zoom-monaco/circuit-de-monaco-le-plus-legendaire'
GD = 'https://gdecarli.it/php2/circuit.php?var1=658&var2=1'
ATL = 'http://atlasf1.autosport.com/2002/mon/preview/nye.html'
MSM = 'https://www.motorsportmagazine.com/articles/single-seaters/f1/monaco-grand-prix-circuit-layout-how-its-changed-since-1929/'
MLEG = 'https://www.motorlegend.com/histoire-automobile/le-circuit-de-monaco/8,11848.html'

NF = []   # not-found rows
def nf(vid, field, what, where):
    NF.append((vid, field, what, where))

def P(n, q, ll=None, s='none'):
    d = {'n': n, 'q': q}
    if ll: d['ll'] = ll
    d['ll_src'] = s if ll else 'none'
    return d

def sel(**kw):
    def f(r):
        for k, v in kw.items():
            if k == 'vv_start':
                if not r['vv'].startswith(v): return False
            elif k == 'laps_in':
                if r['lap'] not in v: return False
            elif k == 'years':
                if not (v[0] <= r['y'] <= v[1]): return False
            elif r.get(k) != v: return False
        return True
    return f

def runs_for(f):
    return [r['key'] for r in runs if f(r)], sorted(set(r['y'] for r in runs if f(r)))

OUT = []
def emit(v, f):
    keys, ys = runs_for(f)
    v['runs'] = keys
    v['run_years'] = ys
    allll = bool(v.get('pts')) and all(p.get('ll') for p in v['pts'])
    pl = plen(v['pts']) if allll else None
    v['pts_len_km'] = round(pl, 3) if pl else None   # только если ВСЕ точки с ll; иначе None (ломаная неполная)
    v['pts_with_ll'] = '%d/%d' % (sum(1 for p in v.get('pts', []) if p.get('ll')), len(v.get('pts', [])))
    OUT.append(v)

# ---------------------------------------------------------------- MONACO
def mc(i): return MC[i]
BMC = 'osm-bacinger(mc-1929, современное начертание)'
CORE_START = [  # от Sainte-Dévote по ходу (по часовой), общая часть 1929-…
    P('Sainte-Dévote', 'Virage Sainte-Dévote, Boulevard Albert 1er, Monaco', mc(129), BMC),
    P('Avenue d\'Ostende / Beau Rivage (подъём)', "Avenue d'Ostende, Monaco", mc(140), BMC),
    P('Massenet', 'Place Massenet, Monte-Carlo, Monaco', mc(150), BMC),
    P('Casino', 'Place du Casino, Monte-Carlo, Monaco', mc(0), BMC),
    P('Avenue des Beaux-Arts', 'Avenue des Beaux-Arts, Monte-Carlo, Monaco', mc(5), BMC),
    P('Mirabeau Haute', 'Virage Mirabeau, Avenue Princesse Grace / Avenue de Monte-Carlo, Monaco', mc(8), BMC),
    P('Station Hairpin / Loews / Fairmont', 'Fairmont Monte Carlo hairpin, Avenue Princesse Grace, Monaco', mc(21), BMC),
    P('Mirabeau Bas', 'Virage Mirabeau Bas, Avenue Princesse Grace, Monaco', mc(27), BMC),
    P('Portier', 'Virage du Portier, Avenue Princesse Grace, Monaco', mc(37), BMC),
]
MC_NOTE_BASE = ('Полная ломаная bacinger (160 точек) = %.3f км при официальных 3,337 — геометрия верна; ломаная ЧЕРЕЗ ЭТИ опорные точки короче (прямые между точками), это нормально. ' % (sum(hv(MC[i],MC[i+1]) for i in range(len(MC)-1))+hv(MC[-1],MC[0])) + 'Координаты точек верхней части (Sainte-Dévote … Portier) — по ломаной bacinger/f1-circuits (трасса из OSM, СОВРЕМЕННАЯ геометрия); привязка точек к названиям поворотов сделана по порядку и кривизне и сверена '
                'с Chapelle Sainte-Dévote 43.7375,7.4210 (en.wikipedia Sainte-Dévote Chapel) и Rascasse 43.7326,7.4232 (metromode.co). ')

def mc_variant(vid, years, name, lap, tail, note, conf, sources, ystart, start_q, start_ll=None, ll_s='none'):
    v = {'id': vid, 'map': 'monaco', 'years': years, 'name': name, 'year': ystart, 'host': 'mc', 'kind': 'road',
         'closed': True, 'two_way': True, 'lap_km': lap, 'dir': 'cw',
         'start': {'q': start_q, 'll': start_ll} if start_ll else {'q': start_q},
         'pts': CORE_START + tail + [dict(CORE_START[0], n='Sainte-Dévote (замыкание)')],
         'src': sources,
         'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/Circuit_de_Monaco (infobox: длины вариантов)', 'pts': SRC_MC + ' ; ' + MS73, 'dir': 'https://www.racetrackworld.com/europe-race-tracks/france-race-tracks/circuit-de-monaco (clockwise); ' + W_MC},
         'conf': conf, 'note': MC_NOTE_BASE + note}
    return v

# хвост после Portier: туннель, шикана порта, Табак ...
TUN_MOD = P('Туннель (середина)', 'Tunnel de Monaco, Avenue Princesse Grace, Monaco', mc(42), BMC)
TUN_EXIT = P('Выход из туннеля / Quai Louis II', 'Tunnel Louis II sortie, Quai des États-Unis, Monaco', mc(48), BMC)
CH_NEW = [P('Nouvelle Chicane (вход)', 'Nouvelle Chicane, Quai des États-Unis, Monaco', mc(53), BMC),
          P('Nouvelle Chicane (выход)', 'Nouvelle Chicane, Quai des États-Unis, Monaco', mc(58), BMC)]
TABAC = P('Tabac', 'Virage du Tabac, Quai des États-Unis, Monaco', mc(66), BMC)
QUAI_APPROACH = P('Quai des États-Unis (прямая к Tabac)', 'Quai des États-Unis, Monaco', mc(63), BMC)
# современный хвост Piscine → Rascasse → Antony Noghès
MOD_TAIL = [
    P('Piscine 1 (Louis Chiron)', 'Virage Louis Chiron, Quai Antoine 1er, Monaco', mc(75), BMC),
    P('Piscine 2', 'Stade nautique Rainier III, Quai Albert 1er, Monaco', mc(86), BMC),
    P('La Rascasse', 'Virage de la Rascasse, Quai Antoine 1er, Monaco', mc(98), BMC),
    P('Antony Noghès', 'Virage Antony Noghès, Quai Antoine 1er, Monaco', mc(109), BMC),
    P('Boulevard Albert 1er (стартовая прямая)', 'Boulevard Albert 1er, Monaco', mc(120), BMC),
]
GAZ = P('Gazomètre (шпилька газового завода)', 'Quai Antoine 1er / Boulevard Albert 1er, Monaco, ancien gazomètre (épingle)', mc(112), 'derived: у места, где по Motor Sport 1973 петля Rascasse возвращается к старому Gasworks Hairpin; НЕ из источника координат')
OLD_QUAI = P('Старая набережная после Tabac (promenade, ныне pit lane)', 'Quai Kennedy, Monaco', mc(83), 'derived: точка современной трассы на набережной, проекция старой прямой Tabac→Gazomètre')
BLVD = P('Boulevard Albert 1er (возврат к Sainte-Dévote)', 'Boulevard Albert 1er, Monaco', mc(120), BMC)

# 1929-1954
v = mc_variant('monaco_1929', [1929, 1954], 'Монако, круг 1929–1954 (3,180 км)', 3.18,
    [TUN_MOD, P('Chicane du Port (старое место, у подножия спуска)', 'Quai Louis II, chicane du port, Monaco', None),
     QUAI_APPROACH, TABAC, OLD_QUAI, GAZ, BLVD],
    'Исходная схема 1929–1954: после Tabac путь шёл по набережной параллельно стартовой прямой и замыкался шпилькой «Gazomètre» (газовый завод) на Boulevard Albert 1er (en.wikipedia, Motor Sport 2023, Atlas F1). '
    'Бассейна, Rascasse и Antony Noghès нет. Старый туннель Tir-aux-Pigeons — другой и короче нынешнего; шикана порта стояла «у подножия спуска» (Motor Sport 1973: «обратно в исходное положение»). '
    'ТОЧНЫХ координат Gazomètre, шиканы и старого Tabac в источниках нет; Gazomètre/набережная — выведены из современной геометрии (ll_src=derived), шикана — только q. '
    'Старт 1929–1954 — Boulevard Albert 1er рядом с Sainte-Dévote. Длина 3,180 по fr.wikipedia (до 1952) и en.wikipedia; fr.wikipedia: в 1952 из-за Sainte-Dévote круг стал 3,145. Сверка длины: ломаная через точки ≈ pts_len_km (прямые между точками короче дороги).',
    'medium', [W_MC, F_MC, MSM, ATL, MLEG, P7, SRC_MC], 1929, 'Boulevard Albert 1er, Monaco (старт у Sainte-Dévote)', mc(124), BMC)
emit(v, sel(map='monaco', vv_start='Original Circuit'))
nf('monaco_1929', 'pts: chicane du port', 'координаты шиканы порта 1929–1954 («у подножия спуска» после туннеля)', 'en/fr wikipedia, Motor Sport, gdecarli.it: только словесное описание, карт с координатами нет')
nf('monaco_1929', 'pts: Gazomètre', 'точные координаты шпильки Gazomètre', 'те же источники; на gdecarli.it схема 1929–1971 есть, но как рисунок (не читается текстом)')
nf('monaco_1929', 'pts: старый туннель Tir-aux-Pigeons', 'ось старого туннеля (до 1973)', 'нет в источниках; в pts использован современный туннель')
nf('monaco_1929', 'pts: Tabac 1929', 'положение Tabac до отсыпки берега', 'Motor Sport 1973: Tabac «на уступе»; координат нет')

v = mc_variant('monaco_1955', [1955, 1972], 'Монако, круг 1955–1972 (3,145 км)', 3.145,
    [TUN_MOD, P('Chicane du Port (1955–1967 дальше от туннеля; 1968–1972 ~на 100 м ближе к Tabac)', 'Quai des États-Unis, chicane du port, Monaco', None),
     QUAI_APPROACH, TABAC, OLD_QUAI, GAZ, BLVD],
    'Как 1929, но круг 3,145 (en.wikipedia; fr.wikipedia датирует укорочение 1952 годом, но в играх с 1955). Шикана порта: 1955 «отодвинута от туннеля», 1956 ужата, 1957–62 мелкие правки, 1968–72 сдвинута ~на 100 м к Tabac после гибели Бандини (gdecarli.it). '
    'Старт: 1955–62 на набережной ПЕРЕД Gazomètre (примерно между Tabac и Gazomètre, gdecarli.it), с 1963 — снова Boulevard Albert 1er (с 1967 ближе к Sainte-Dévote); 1972 — боксы на набережной Kennedy. '
    'Положение линии старта в одном «варианте» меняется: для схемы берём стартовую прямую Boulevard Albert 1er (точка start), набережную 1955–62 отдельно не рисуем. Координаты Gazomètre/набережной — derived, шикана — только q.',
    'medium', [W_MC, F_MC, MSM, GD, P7, ATL, MS73, SRC_MC], 1955, 'Boulevard Albert 1er, Monaco (старт с 1963; 1955–62 — на набережной перед Gazomètre)', mc(124), BMC)
emit(v, sel(map='monaco', vv_start='1st Variation'))
nf('monaco_1955', 'pts: chicane du port (три положения)', 'координаты шиканы 1955–67 и 1968–72', 'gdecarli.it описывает «+100 м к Tabac» словами; координат нет')
nf('monaco_1955', 'start', 'точка линии старта на набережной 1955–1962', 'gdecarli.it: «в нескольких сотнях метров до Gazomètre, вероятно на полпути Tabac–Gazomètre»')

TAIL73 = [TUN_MOD, TUN_EXIT, P('Chicane du Port (вернулась к туннелю, 1973–1985)', 'Quai des États-Unis, chicane, Monaco', None), QUAI_APPROACH, TABAC] + MOD_TAIL
v = mc_variant('monaco_1973', [1973, 1975], 'Монако, круг 1973–1975 (3,278 км)', 3.278, TAIL73,
    'Новая часть: туннель удлинён под отелем Loews (почти весь подземный), шикана порта вернулась к туннелю, добавлен участок «Tabac → Piscine → Rascasse → Antony Noghès» на насыпной набережной (+0,133 км; en.wikipedia, fr.wikipedia, Motor Sport 1973). '
    'Хвост Tabac…Boulevard Albert 1er — современная ломаная bacinger (она практически совпадает с 1973–2002 по трассе, но Piscine с 1997/2003 правили). Старый Gazomètre уничтожен петлёй Rascasse. Шикана порта — только q (положение 1973–85 — «в исходном месте у подножия спуска»). '
    'Rascasse 1973: «две тугие правые», Antony Noghès — открытая (позднее затянута).',
    'medium', [W_MC, F_MC, MS73, MSM, P7, SRC_MC], 1973, 'Boulevard Albert 1er, Monaco', mc(124), BMC)
emit(v, sel(map='monaco', vv_start='2nd Variation'))
nf('monaco_1973', 'pts: chicane du port 1973–85', 'координаты шиканы порта', 'описание словами (Motor Sport 1973); координат нет')

v = mc_variant('monaco_1976', [1976, 1985], 'Монако, круг 1976–1985 (3,312 км)', 3.312, TAIL73,
    'Как 1973–75, но Sainte-Dévote и Antony Noghès переделаны плотнее (бордюры, ограждения; en.wikipedia 1976). Разница по длине (+0,034 км) в пределах точности ломаной — рисуется тем же набором точек. Шикана порта до 1985 — старая, быстрая (до 1986, Nouvelle Chicane).',
    'medium', [W_MC, MSM, 'https://www.racingcircuits.info/europe/monaco/monte-carlo.html', SRC_MC], 1976, 'Boulevard Albert 1er, Monaco', mc(124), BMC)
emit(v, sel(map='monaco', vv_start='3rd Variation'))

TAIL86 = [TUN_MOD, TUN_EXIT] + CH_NEW + [TABAC] + MOD_TAIL
v = mc_variant('monaco_1986', [1986, 1996], 'Монако, круг 1986–1996 (3,328 км)', 3.328, TAIL86,
    'Добавлена Nouvelle Chicane (медленная, на насыпи в гавань; en.wikipedia 1986, Motor Sport). Хвост Piscine → Rascasse — как до 1997. Это ближайший к современной геометрии (bacinger) вариант, расхождение — только Tabac (2015 чуть выпрямлен на 3 м) и Piscine (правки 1997 и 2003).',
    'high', [W_MC, MSM, 'https://www.racingcircuits.info/europe/monaco/monte-carlo.html', SRC_MC], 1986, 'Boulevard Albert 1er, Monaco', mc(124), BMC)
emit(v, sel(map='monaco', vv_start='4th Variation'))

v = mc_variant('monaco_1997', [1997, 2002], 'Монако, круг 1997–2002 (3,360–3,367 км)', 3.367, TAIL86,
    'Первый поворот Piscine перестроен (1997: сдвиг ограждений, лучше обзор). Игра даёт 3,36 (1997) и 3,367 (1998–99): один набор точек. Геометрия — современная (2003: второй Piscine ужат, набережная расширена; отличается от этого варианта незначительно).',
    'high', [W_MC, MSM, SRC_MC], 1997, 'Boulevard Albert 1er, Monaco', mc(124), BMC)
emit(v, sel(map='monaco', vv_start='5th Variation'))

# ---------------------------------------------------------------- MONZA
BIT = 'osm-bacinger(it-1922, современная трасса Монцы)'
def it(i): return IT[i]
M_START = P('Старт/финиш, Rettifilo tribune (Viale Vedano)', 'Autodromo Nazionale Monza, rettifilo dei box, Monza', it(0), BIT)
MZ_PRIMA_STR = P('Rettifilo tribune (конец прямой)', 'Autodromo Nazionale Monza, Variante del Rettifilo, Monza', it(6), BIT)
MZ_GRANDE = P('Curva Grande', 'Curva Grande, Autodromo Nazionale Monza', it(27), BIT)
MZ_QUERCE = P('Curva delle Querce (Seconda variante/Roggia; в 1922 — кривая без шиканы)', 'Variante della Roggia, Autodromo Nazionale Monza', it(39), BIT)
MZ_LESMO1 = P('Curvetta di Lesmo / Lesmo 1', 'Curva di Lesmo, Autodromo Nazionale Monza', it(48), BIT)
MZ_LESMO2 = P('Curva dei 100 metri / Lesmo 2', 'Seconda curva di Lesmo, Autodromo Nazionale Monza', it(53), BIT)
MZ_SERR = P('Serraglio (прямая под северной сопрелеватой)', 'Curva del Serraglio, Autodromo Nazionale Monza', it(60), BIT)
MZ_VIALONE = P('Curva del Vialone / Platano (потом Ascari)', 'Variante Ascari, Autodromo Nazionale Monza', it(81), BIT)

SRC_MZ = ['https://en.wikipedia.org/wiki/Monza_(circuit)', 'https://www.monzanet.it/en/history', 'https://www.monzanet.it/en/circuit', 'https://www.racingcircuits.info/europe/italy/monza.html',
          'https://www.tickets.gp/en/f1/f1monza/monza-circuit-guide/history-of-the-race', SRC_IT]
MZ_NOTE = ('ВАЖНО: точки с ll взяты с СОВРЕМЕННОЙ трассы Монцы (bacinger it-1922) там, где путь совпадает с историческим (прямая боксов, Curva Grande, Lesmo, Serraglio, Vialone). '
           'Историческая геометрия (центральная прямая Viale, Curvetta Sud, Curve del Porfido/Vedano, обе сопрелеватые) в доступных источниках словами, без координат — эти точки только q. ')

# 1922 — 10 км: дорога 5,5 + овал 4,5
oval22 = {'kind': 'oval', 'lap_km': 4.5, 'heading': None, 'note': 'Два сопрелеватых виража (R≈320 м, подъём 2,6 м), две прямые по 1070 м; соединены на юге «curvetta» R155 м; на севере — виражи. Общая прямая с трассой в районе боксов, пересечение с дорогой в двух уровнях у Serraglio. Азимут оси и точные координаты в источниках не найдены.',
          'center_hint_ll': [45.6211, 9.2860], 'center_src': 'commons File:Monza_track_map.svg (camera location 45.621111,9.285972) — НЕ центр овала, ориентир'}
v = {'id': 'monza_1922', 'map': 'monza', 'years': [1922, 1933], 'name': 'Монца, 1922–1933 (10 км: дорога 5,5 + овал 4,5)', 'year': 1922, 'host': 'it', 'kind': 'road', 'closed': True, 'two_way': False,
     'lap_km': 10.0, 'dir': 'cw', 'start': {'q': 'Autodromo Nazionale Monza, rettifilo dei box, Monza', 'll': it(0)},
     'pts': [M_START, MZ_PRIMA_STR, MZ_GRANDE, MZ_QUERCE, MZ_LESMO1, MZ_LESMO2, MZ_SERR, MZ_VIALONE,
             P('Viale centrale (центральная прямая, ось исчезла в 1938)', 'Viale Vedano, Parco di Monza (Monza)', None),
             P('Curvetta Sud (R155 м)', 'Viale Vedano, Autodromo Nazionale Monza, curva sud', None),
             dict(M_START, n='Старт/финиш (замыкание)')],
     'oval_part': oval22,
     'src': SRC_MZ, 'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/Monza_(circuit) ; https://www.monzanet.it/en/history', 'pts': SRC_IT + ' ; https://www.monzanet.it/en/circuit', 'dir': 'https://www.monzanet.it/en/circuit (clockwise)'},
     'conf': 'medium', 'note': MZ_NOTE + 'Круг игры = 5,5 дорожный + 4,5 овальный (10 км общим вертикальным стартом: дорожный круг и овал идут через общую прямую боксов). Для схемы чередовать «дорога → овал». Дорога 1922–1938: Vialone выходил на центральную аллею парка (viale), юг замыкала Curvetta Sud; Seconda variante/Prima variante/Ascari-шиканы не было (современные точки Querce/Ascari — только направляющие).'}
emit(v, sel(map='monza', vv_start='Original Grand Prix Circuit'))
nf('monza_1922', 'pts: viale centrale, Curvetta Sud', 'координаты центральной прямой 1922–38 и Curvetta Sud', 'en/it wikipedia, monzanet, racingcircuits.info, tickets.gp: только слова; Commons-схема Autodromo_monza_1922.svg — рисунок')
nf('monza_1922', 'oval_part', 'азимут и центр дощатых/земляных виражей 1922 и положение овала', 'нет координат в статьях; по сведениям — «новый овал 1955 повторяет схему 1922, кроме юга» (racingcircuits.info)')

# 1929 — анненау 4,5
v = {'id': 'monza_1929', 'map': 'monza', 'years': [1929, 1929], 'name': 'Монца, скоростное кольцо 1929 (4,5 км)', 'year': 1929, 'host': 'it', 'kind': 'oval', 'closed': True, 'two_way': False,
     'lap_km': 4.5, 'length_km': 4.5, 'heading': None, 'dir': 'cw', 'start': {'q': 'Autodromo Nazionale Monza, rettifilo dei box, Monza', 'll': it(0)},
     'pts': [], 'src': SRC_MZ, 'src_field': {'lap_km': 'https://www.monzanet.it/en/history (anello 4,5 км; 1929 только оно)', 'pts': 'нет', 'dir': 'https://www.monzanet.it/en/circuit'},
     'conf': 'medium', 'note': 'Овал: две сопрелеватые кривые (R≈320 м) и две прямые по 1070 м (monzasport.it). Ориентация по часовой (трасса Монцы вся по часовой), азимут оси и координаты в доступных источниках не найдены; пара «прямая боксов = южная часть овала» из источников не следует. Можно строить kind=oval с length_km и heading=null → решить по карте.',
     'oval_part': dict(oval22)}
emit(v, sel(map='monza', vv_start='Скоростное кольцо'))
nf('monza_1929', 'heading/pts', 'азимут оси овала, координаты северного и южного виража 1922–1938', 'it/en wikipedia, monzanet.it, monzasport.it, racingcircuits.info, Commons (Monza_track_map.svg имеет только точку обзора) — координат нет')

# 1934 — 4,33
v = {'id': 'monza_1934', 'map': 'monza', 'years': [1934, 1934], 'name': 'Монца, GP 1934 (4,33 км)', 'year': 1934, 'host': 'it', 'kind': 'road', 'closed': True, 'two_way': False,
     'lap_km': 4.33, 'dir': 'cw', 'start': {'q': 'Autodromo Nazionale Monza, rettifilo dei box, Monza', 'll': it(0)},
     'pts': [M_START, P('Половина прямой боксов, затем шпилька возврата (разворот с места)', 'Viale Vedano, Autodromo Nazionale Monza', None),
             P('Curvetta Sud + двойная искусственная шикана', 'Autodromo Nazionale Monza, curva sud', None),
             P('Сопрелеватая Curva Sud (против обычного направления)', 'Autodromo Nazionale Monza, sopraelevata sud', None),
             P('Florio link (короткий соединитель)', 'Autodromo Nazionale Monza, raccordo Florio', None),
             P('Curva Sud малая с шиканой', 'Autodromo Nazionale Monza, curva sud', None),
             dict(M_START, n='Старт/финиш (замыкание)')],
     'src': SRC_MZ, 'src_field': {'lap_km': 'https://www.racingcircuits.info/europe/italy/monza.html (Florio Course 1934 4.329 km)', 'pts': 'https://en.wikipedia.org/wiki/Monza_(circuit) ; https://www.monzasport.it/la-storia-dellautodromo-di-monza-parte-1/ (словесное описание)', 'dir': 'https://en.wikipedia.org/wiki/Monza_(circuit) (Curva Sud в обратном направлении)'},
     'conf': 'medium', 'note': MZ_NOTE + 'Схема 1934 в статьях — только словами: прямая боксов (две полосы) + шпилька возврата + Curvetta Sud + южный вираж «в обратном направлении» + Florio link; ВСЕ точки, кроме старта, без координат. Опираться только на длину и порядок — точной формы нет.'}
emit(v, sel(map='monza', vv_start='Grand Prix Circuit (1934)'))
nf('monza_1934', 'pts (все)', 'координаты схемы 1934 (шпилька возврата, Florio link, южный вираж)', 'en.wikipedia Monza_(circuit), monzasport.it, racingcircuits.info: описание словами; Commons-карты не читаются как текст')

# 1935-36 Florio 6.95
FLORIO_PTS = lambda tail: [M_START, MZ_PRIMA_STR, MZ_GRANDE, MZ_QUERCE, MZ_LESMO1, MZ_LESMO2, MZ_SERR, MZ_VIALONE,
    P('Florio link: два поворота ~90° и короткая прямая к южному виражу', 'Autodromo Nazionale Monza, raccordo Florio', None),
    P('Сопрелеватая Curva Sud (с постоянной шиканой)', 'Autodromo Nazionale Monza, sopraelevata sud', None),
    P('Восточная прямая овала → боксы', 'Autodromo Nazionale Monza, rettifilo dei box, Monza', None)] + tail + [dict(M_START, n='Старт/финиш (замыкание)')]
v = {'id': 'monza_1935', 'map': 'monza', 'years': [1935, 1937], 'name': 'Монца, Florio 1935–1937 (6,95 км)', 'year': 1935, 'host': 'it', 'kind': 'road', 'closed': True, 'two_way': False,
     'lap_km': 6.95, 'dir': 'cw', 'start': {'q': 'Autodromo Nazionale Monza, rettifilo dei box, Monza', 'll': it(0)},
     'pts': FLORIO_PTS([]), 'src': SRC_MZ + ['https://www.monzasport.it/la-storia-dellautodromo-di-monza-parte-1/'],
     'src_field': {'lap_km': 'https://www.racingcircuits.info/europe/italy/monza.html (Florio Course 1935-37: 6.952 km)', 'pts': 'https://www.monzasport.it/la-storia-dellautodromo-di-monza-parte-1/ ; https://en.wikipedia.org/wiki/Monza_(circuit)', 'dir': 'https://www.monzanet.it/en/circuit'},
     'conf': 'medium', 'note': MZ_NOTE + 'Florio-круг: часть дорожной трассы (стартовая прямая, Curva Grande, Lesmo, Serraglio, Vialone) + южный сопрелеватый вираж, связанные коротким прямым участком и двумя поворотами по 90° (monzasport.it); 1935–37 — четыре временные шиканы + одна постоянная на южном вираже (en.wikipedia). Положение шикан в источниках — не указано. В игре 1937 в этой группе нет (только 1935, 1936).'}
emit(v, sel(map='monza', vv_start='Florio Circuit with Temporary'))
nf('monza_1935', 'pts: 4 временные шиканы', 'положение временных шикан Florio-круга', 'en.wikipedia/racingcircuits.info: «четыре временные», места не названы')
nf('monza_1935', 'pts: Florio link, Curva Sud', 'координаты соединителя и южного виража', 'нет координат в источниках')

v = dict(OUT[-1]); v = {k: (list(x) if isinstance(x, list) else dict(x) if isinstance(x, dict) else x) for k, x in v.items()}
v.update({'id': 'monza_1938', 'years': [1938, 1938], 'name': 'Монца, Florio 1938 (6,993 км)', 'year': 1938, 'lap_km': 6.993,
          'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/1938_Italian_Grand_Prix (6,993) ; racingcircuits.info Florio Course 1938: 7.000 km ; monzanet.it ~6,68 км (круг Florio вообще)', 'pts': v['src_field']['pts'], 'dir': v['src_field']['dir']},
          'note': MZ_NOTE + 'Как 1935–37, но используется ТОЛЬКО постоянная шикана на южном вираже (временные не ставили; en.wikipedia). Длины в источниках расходятся: 6,993 (игра/en.wikipedia), 7,000 (racingcircuits), ~6,68 (monzanet.it: «около 6 680 м»).'})
emit(v, sel(map='monza', vv_start='Florio Circuit (1938'))

# 1948-54 — 6.28/6.3
v = {'id': 'monza_1948', 'map': 'monza', 'years': [1948, 1954], 'name': 'Монца, GP 1948–1954 (6,28–6,3 км)', 'year': 1948, 'host': 'it', 'kind': 'road', 'closed': True, 'two_way': False,
     'lap_km': 6.3, 'dir': 'cw', 'start': {'q': 'Autodromo Nazionale Monza, rettifilo dei box, Monza', 'll': it(0)},
     'pts': [M_START, MZ_PRIMA_STR, MZ_GRANDE, MZ_QUERCE, MZ_LESMO1, MZ_LESMO2, MZ_SERR,
             P('Curva del Vialone (перенесена вперёд, 1938–39)', 'Variante Ascari, Autodromo Nazionale Monza', it(81), BIT),
             P('Rettifilo centrale (сдвинут на запад, ближе к боксам)', 'Autodromo Nazionale Monza, rettifilo centrale, Monza', None),
             P('Curve del Porfido 1 (R60 м, 90°, булыжник)', 'Viale Vedano, Autodromo Nazionale Monza', None),
             P('Curve del Porfido 2', 'Viale Vedano, Autodromo Nazionale Monza', None),
             dict(M_START, n='Старт/финиш (замыкание)')],
     'src': SRC_MZ + ['https://www.lombardiabeniculturali.it/architetture/schede-complete/MI100-04725'],
     'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/Monza_(circuit) (6.300) ; игра 6,28 (1949) / 6,3 (1950–54)', 'pts': 'https://www.monzanet.it/autodromo-di-monza-storia ; https://www.lombardiabeniculturali.it/architetture/schede-complete/MI100-04725', 'dir': 'https://www.monzanet.it/en/circuit'},
     'conf': 'medium', 'note': MZ_NOTE + 'Дорожная трасса после реконструкции 1938–39: центральная прямая сдвинута на запад и соединена с прямой боксов двумя поворотами R60 м (90°, «Curve del Porfido», Vedano), заменившими южную Curvetta Sud; Vialone вынесен вперёд. Овала (виражи снесены 1938) нет. 6,28 (1949) и 6,3 (1950–54) — один и тот же рисунок.'}
emit(v, sel(map='monza', vv_start='Grand Prix Circuit (1948'))
nf('monza_1948', 'pts: Curve del Porfido, rettifilo centrale', 'координаты старых центральной прямой и Curve del Porfido (1939–54)', 'monzanet/tickets.gp/lombardiabeniculturali: описание; en/it wikipedia — файл Monza_1950.png (рисунок)')

# 1955 combined
oval55 = {'kind': 'oval', 'lap_km': 4.25, 'heading': None, 'radius_m': [318.2, 312.3], 'straight_m': 875,
          'note': 'Железобетонный овал: северная (R318,20 м) и южная (R312,32 м) кривые, две прямые по 875 м. Северная повторяет место 1922, южная сдвинута к боксам (~на 300 м, tickets.gp). Подъём северной до 6 м; кривая и прямые существуют по сей день (Viale Vedano). Азимут/координаты не найдены. Северная кривая пересекает дорогу над подземным переходом после Serraglio (monzanet/it.wikipedia).'}
v = {'id': 'monza_1955', 'map': 'monza', 'years': [1955, 1961], 'name': 'Монца, Combined 1955–1961 (10 км: дорога 5,75 + овал 4,25)', 'year': 1955, 'host': 'it', 'kind': 'road', 'closed': True, 'two_way': False,
     'lap_km': 10.0, 'dir': 'cw', 'start': {'q': 'Autodromo Nazionale Monza, rettifilo dei box, Monza', 'll': it(0)},
     'pts': [M_START, MZ_PRIMA_STR, MZ_GRANDE, MZ_QUERCE, MZ_LESMO1, MZ_LESMO2, MZ_SERR, MZ_VIALONE,
             P('Rettifilo opposto (обратная прямая)', 'Autodromo Nazionale Monza, rettifilo opposto', it(93), BIT),
             P('Curva Parabolica (с 1955)', 'Curva Parabolica / Curva Alboreto, Autodromo Nazionale Monza', it(105), BIT),
             dict(M_START, n='Старт/финиш (замыкание)')],
     'oval_part': oval55,
     'src': SRC_MZ + ['https://www.sporteimpianti.it/principale/tsport/rubriche-tsport/reportage/cento-anni-autodromo-nazionale-di-monza', 'https://www.monzanet.it/sopraelevata-monza'],
     'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/Monza_(circuit) ; https://www.fia.com/sites/default/files/media_kit_-_2026_italian_gp.pdf (5,75 + 4,25)', 'pts': SRC_IT, 'dir': 'https://www.monzanet.it/en/circuit'},
     'conf': 'medium', 'note': MZ_NOTE + 'Дорога 5,75 км — практически современная конфигурация без Prima/Seconda variante (шиканы 1972+; Ascari — бывший Vialone, назван в 1955), с Parabolica; овал 4,25 км на ж/б опорах. Гонка идёт «дорога + овал» по параллельным полосам прямой боксов. Прямые точки Rettifilo opposto / Parabolica взяты с современной геометрии (Parabolica в 1955 «построена заново», форма близка).'}
emit(v, sel(map='monza', vv_start='Combined Course'))
nf('monza_1955', 'oval_part heading/pts', 'азимут и координаты ж/б овала 1955 (сохранившиеся виражи)', 'Wikipedia/monzanet/sporteimpianti: только размеры; координаты частей не найдены (OSM/Overpass недоступен из этой сессии)')

# Imola 1980 — карта monza, а гонка в Имоле!
def im(i): return IM[i]
BIM = 'osm-bacinger(it-1953, современная Имола)'
v = {'id': 'imola_1980', 'map': 'monza', 'years': [1980, 1980], 'name': 'Имола (Dino Ferrari), GP Италии 1980 (5,0 км)', 'year': 1980, 'host': 'it', 'kind': 'road', 'closed': True, 'two_way': False,
     'lap_km': 5.0, 'dir': 'ccw', 'start': {'q': 'Autodromo Enzo e Dino Ferrari, rettilineo dei box, Imola', 'll': im(0)},
     'pts': [P('Старт/финиш', 'Autodromo Enzo e Dino Ferrari, rettilineo del traguardo, Imola', im(0), BIM),
             P('Tamburello (1980 — быстрая левая дуга без шиканы)', 'Curva del Tamburello, Autodromo Enzo e Dino Ferrari, Imola', im(8), BIM),
             P('Villeneuve (1980 — быстрая правая без шиканы)', 'Curva Villeneuve, Autodromo Enzo e Dino Ferrari, Imola', im(19), BIM),
             P('Tosa', 'Curva Tosa, Autodromo Enzo e Dino Ferrari, Imola', im(26), BIM),
             P('Piratella', 'Curva Piratella, Autodromo Enzo e Dino Ferrari, Imola', im(32), BIM),
             P('Acque Minerali (1980–94: шикана право-лево-право)', 'Curva Acque Minerali, Autodromo Enzo e Dino Ferrari, Imola', im(42), BIM),
             P('Variante Alta', 'Variante Alta, Autodromo Enzo e Dino Ferrari, Imola', im(52), BIM),
             P('Rivazza 1', 'Curva Rivazza, Autodromo Enzo e Dino Ferrari, Imola', im(59), BIM),
             P('Rivazza 2', 'Curva Rivazza, Autodromo Enzo e Dino Ferrari, Imola', im(68), BIM),
             P('Variante Bassa (двойная шикана)', 'Variante Bassa, Autodromo Enzo e Dino Ferrari, Imola', im(75), BIM),
             P('Старт/финиш (замыкание)', 'Autodromo Enzo e Dino Ferrari, rettilineo del traguardo, Imola', im(0), BIM)],
     'src': ['https://en.wikipedia.org/wiki/Imola_Circuit', 'https://www.racingcircuits.info/europe/italy/imola.html', 'https://www.lequipe.fr/Formule-1/Article/Decryptage-imola-une-histoire-de-chicanes-en-trois-temps/1329289', SRC_IM],
     'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/Imola_Circuit (1980–94: 5.040 км; игра: 5,0)', 'pts': SRC_IM, 'dir': 'https://gdecarli.it/php2/circuit.php?var1=505&var2=2 (Anticlockwise)'},
     'conf': 'medium', 'note': 'ВНИМАНИЕ: в runs.json это заезд «Autodromo Dino Ferrari» 1980 на карте monza (map=monza) — гонка проходила в ИМОЛЕ, не в Монце; карту нужно заменить. Направление против часовой (gdecarli.it; в runs dir пусто). Имена точек присвоены по порядку обхода и кривизне современной ломаной (bacinger), а не по подписям в источнике; модерн-шикан Tamburello/Villeneuve (с 1995) в схеме 1980 НЕТ — здесь на их месте обычные дуги (точки ll лежат на современной шикане, ±20–50 м). Шикана Acque Minerali (с 1981) показана; в 1980 по racingcircuits.info она появилась «после 1980 (для сезона 1981)» — возможно, в 1980 её ещё нет (спорно). Длина по точкам ≈ pts_len_km.'}
emit(v, sel(map='monza', v='Autodromo Dino Ferrari'))
nf('imola_1980', 'pts: Acque Minerali 1980', 'была ли шикана Acque Minerali в 1980 (racingcircuits.info: добавлена перед сезоном 1981; lequipe: в 1980–94 версии есть)', 'источники противоречат; en.wikipedia — «1980–1994 — одна конфигурация»')
nf('imola_1980', 'pts: Tamburello/Villeneuve', 'ось дуг без шиканы (1980–94)', 'bacinger — современная геометрия с шиканами (1995+); старой оси в источниках нет')

# ---------------------------------------------------------------- MONTLHERY
v = {'id': 'montlhery_1925', 'map': 'montlhery', 'years': [1925, 1937], 'name': 'Монлери, полный круг 12,5 км (1925–1937)', 'year': 1925, 'host': 'fr', 'kind': 'road', 'closed': True, 'two_way': False,
     'lap_km': 12.5, 'dir': 'cw', 'start': {'q': 'Autodrome de Linas-Montlhéry, Linas, Essonne, France', 'll': [48.622187, 2.235546]},
     'pts': [P('Центр автодрома (ориентир)', 'Autodrome de Linas-Montlhéry, Linas, Essonne, France', [48.622187, 2.235546], 'wiki en infobox (Wikimapia); fr.wikipedia даёт 48.622054, 2.247035 — расхождение ~0,8 км'),
             P('Скоростное кольцо 2,548 км (вираж с наклоном 51°)', 'Autodrome de Linas-Montlhéry, anneau de vitesse', None),
             P('Дорожная ветка 25 поворотов, 3 перемычки (bretelles)', 'Autodrome de Linas-Montlhéry, circuit routier', None)],
     'src': ['https://en.wikipedia.org/wiki/Autodrome_de_Linas-Montlhery', 'https://fr.wikipedia.org/wiki/Autodrome_de_Linas-Montlh%C3%A9ry', 'https://montlhery.com/autodrom_eng.htm', 'https://www.cao.fr/jfp/100-ans-de-linas-montlhery-des-records-de-vitesse-au-voitures-autonomes'],
     'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/Autodrome_de_Linas-Montlhery (Full Circuit 12.500) ; cao.fr: 12 553 м (25 поворотов)', 'pts': 'не найдено', 'dir': 'https://montlhery.com/autodrom_eng.htm (по часовой для гонок)'},
     'conf': 'low', 'note': 'Круг = кольцо (2,548 км, два сопрелеватых виража, прямые по 180 м) + дорожная ветка 10 км с 25 поворотами, 3 перемычки позволяют варианты 3,333 / 6,283 / 9,181 / 12,553 км (cao.fr). Полный — все три перемычки. Названия поворотов (Lormoy, Faye и т. п.) в доступных статьях не приведены — по памяти НЕ вписаны. Карта Commons «Circuit-linas-montlhery-01-(openstreetmap).png» — картинка, координат нет. Для CI: рисовать кольцо kind=oval 2,548 км вокруг центра + дорожную ветку по OSM-дорогам уже не удастся без точек — оставить на усмотрение/по готовой карте игры (mapLap 2,544 — овал).'}
emit(v, sel(map='montlhery'))
nf('montlhery_1925', 'pts (дорожная ветка, 25 поворотов)', 'координаты поворотов, перемычек и названия', 'en/fr wikipedia, montlhery.com, cao.fr, inventaire.iledefrance.fr, linas.patrimoine.free.fr — только общие слова/длины')
nf('montlhery_1925', 'heading/центр овала', 'азимут оси кольца и точный центр', 'две координаты в wiki расходятся (en: 48.622187,2.235546; fr: 48.622054,2.247035)')

# ---------------------------------------------------------------- REIMS
SRC_RG = ['https://en.wikipedia.org/wiki/Reims-Gueux', 'https://fr.wikipedia.org/wiki/Circuit_de_Reims-Gueux', 'https://www.racingcircuits.info/europe/france/reims.html', 'https://reims.cc/en/reims-gueux-circuit', 'https://www.googlesightseeing.com/2011/04/le-circuit-de-reims-gueux']
PITS = P('Боксы/трибуны Reims-Gueux (D27)', 'Circuit de Reims-Gueux, tribunes, D27, Gueux, Marne, France', [49.254128, 3.930897], 'wiki fr infobox 49°15′15″N 3°55′51″E; mapcarta (OSM way 654001419)')
MUIZON53 = P('Muizon 1953–54 (шпилька северной брелеты)', 'Virage de Muizon, ancien circuit de Reims-Gueux, Gueux, Marne', [49.268715, 3.907893], 'googlesightseeing.com (ссылка на Muizon hairpin)')
v = {'id': 'gueux_1926', 'map': 'gueux', 'years': [1926, 1951], 'name': 'Реймс-Гё, Original 1926–1951 (7,774 км по игре; 7,816–7,826 по источникам)', 'year': 1926, 'host': 'fr', 'kind': 'road', 'closed': True, 'two_way': False,
     'lap_km': 7.774, 'dir': 'cw', 'start': {'q': 'Circuit de Reims-Gueux, tribunes, D27, Gueux, Marne, France', 'll': [49.254128, 3.930897]},
     'pts': [PITS, P('Gueux (проезд через деревню, Calvaire)', 'Gueux, Marne, France, centre-bourg D27 D26', None),
             P('Развилка D26 → Gueux–La Garenne', 'Carrefour La Garenne, RN31, Gueux, Marne, France', None),
             P('La Garenne (поворот на RN31)', 'Auberge de la Garenne, RN31, Gueux, Marne, France', None),
             P('Thillois / La Bonne Rencontre (шпилька на RN31–D27)', 'Thillois, Marne, France, RN31 D27 carrefour', None),
             dict(PITS, n='Боксы (замыкание)')],
     'src': SRC_RG, 'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/Reims-Gueux (7,816 в 1926; 7,826 с 1932); игра 7,774', 'pts': 'https://fr.wikipedia.org/wiki/Circuit_de_Reims-Gueux ; https://www.racingcircuits.info/europe/france/reims.html', 'dir': 'https://racetrackworld.com/europe-race-tracks/france-race-tracks/reims-gueux (clockwise)'},
     'conf': 'medium', 'note': 'Треугольник из трёх дорог: D27 (линия боксов, ~1,6 км восточнее центра Гё), D26 (Гё → Ла-Гарен), RN31 (Ла-Гарен → Тийуа). Три поворота: Gueux (внутри деревни), La Garenne, Thillois/«Bonne Rencontre». Проход через деревню Гё до обхода 1952. Длина игры 7,774 не совпадает ни с 7,816 (1926), ни с 7,826 (1932+) — 7,774 не найдено ни в одном источнике. Ориентир боксов с ll из wiki; остальные точки только q (геокодер OSM найдёт перекрёстки D26/D27/RN31 по названиям). Направление по часовой: Thillois → боксы (D27) → Gueux → D26 → La Garenne → RN31 → Thillois.'}
emit(v, sel(map='gueux', vv_start='Original Circuit'))
nf('gueux_1926', 'lap_km', 'длина 7,774 км', 'Все источники дают 7,816 / 7,826 (en.wikipedia, racingcircuits.info, fr.wikipedia)')
nf('gueux_1926', 'pts: Gueux, La Garenne, Thillois', 'координаты поворотов оригинальной трассы', 'wikipedia/racingcircuits/reims.cc: только слова; La Garenne-перекрёсток снесён при модернизации RN31 (2004), Thillois — теперь большое кольцо')

v = {'id': 'gueux_1953', 'map': 'gueux', 'years': [1953, 1953], 'name': 'Реймс, Grand Prix Circuit 1953 (8,347 км)', 'year': 1953, 'host': 'fr', 'kind': 'road', 'closed': True, 'two_way': False,
     'lap_km': 8.347, 'dir': 'cw', 'start': {'q': PITS['q'], 'll': PITS['ll']},
     'pts': [PITS, P('Gueux/Calvaire (обход Гё — Bretelle Sud)', 'Gueux, Marne, rond-point D26 D27', None),
             P('Hovette / Annie Bousquet', 'Virage de la Hovette, D26, Gueux, Marne, France', None),
             MUIZON53, P('RN31 → Thillois', 'Route nationale 31, Muizon–Thillois, Marne, France', None),
             P('Thillois (1953 — меньший радиус)', 'Thillois, Marne, France, RN31 D27 carrefour', None), dict(PITS, n='Боксы (замыкание)')],
     'src': SRC_RG, 'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/Reims-Gueux (предв. 8,372; 8,347 — reims.cc, fr.wikipedia, racingcircuits.info)', 'pts': 'https://www.googlesightseeing.com/2011/04/le-circuit-de-reims-gueux ; https://fr.wikipedia.org/wiki/Circuit_de_Reims-Gueux', 'dir': 'https://racetrackworld.com/europe-race-tracks/france-race-tracks/reims-gueux'},
     'conf': 'medium', 'note': '1952: Bretelle Sud обходит Гё (7,152–7,198); 1953: Bretelle Nord от Hovette (Annie Bousquet) до нового Muizon hairpin (шпилька в 1,2 км западнее старой развилки La Garenne). Muizon-1953 — только tarmac, снят после закрытия; ll взято из googlesightseeing.com (ссылка 49.268715, 3.907893 — ориентир шпильки). Пять поворотов: Gueux, Annie Bousquet, la Hovette, Muizon, Thillois (fr.wikipedia).'}
emit(v, sel(map='gueux', vv_start='Grand Prix Circuit (1953)'))
nf('gueux_1953', 'pts: Bretelle Sud/Nord', 'координаты Gueux (новый), Annie Bousquet, Hovette', 'только слова; маршрут Bretelle Nord не ездится по OSM (асфальт снят) — kind=road не найдёт его, нужна ломаная (kind=line)')

v = dict(OUT[-1]); v = {k: (list(x) if isinstance(x, list) else dict(x) if isinstance(x, dict) else x) for k, x in v.items()}
v.update({'id': 'gueux_1954', 'years': [1954, 1972], 'name': 'Реймс, Grand Prix Circuit 1954–1972 (8,302/8,348 км)', 'year': 1954, 'lap_km': 8.302,
          'note': 'Окончательная конфигурация: перепрофилированы Muizon и Thillois (больший, более быстрый радиус). Игра даёт 8,302 (1954, 56, 58, 61, 63) и 8,348 (1959, 60, 66) — один рисунок; 8,301–8,302 — источники (8,348 — не найдено). Муизон после 1953 — шпилька на RN31 уже «быстрая». Боксы те же.'})
emit(v, sel(map='gueux', vv_start='Grand Prix Circuit (1954'))
nf('gueux_1954', 'lap_km 8,348', 'источник длины 8,348', 'все источники дают 8,301/8,302; 8,347 — 1953; 8,348 в игре ≈ округление/ошибка')

# ---------------------------------------------------------------- BROOKLANDS
BC = 'Commons: Brooklands_Motor_Circuit_surviving_sections'
v = {'id': 'brooklands_1926', 'map': 'brooklands', 'years': [1926, 1927], 'name': 'Брукландс, Grand Prix circuit 1926–1927 (4,21 км)', 'year': 1926, 'host': 'gb', 'kind': 'line', 'closed': True, 'two_way': False,
     'lap_km': 4.21, 'dir': 'ccw', 'start': {'q': 'Brooklands Museum, Weybridge, Surrey', 'll': [51.356407, -0.463057]},
     'pts': [P('Верх Finishing Straight / T-junction с Members\' Banking (старт 1926)', 'Brooklands Museum, Brooklands Road, Weybridge', [51.356407, -0.463057], BC),
             P('Members\' Banking, запад (верх Railway Straight)', 'Brooklands Members Banking west end, Weybridge', [51.35581, -0.468078], BC),
             P('Railway Straight, юг', 'Brooklands Railway Straight, Weybridge', [51.349994, -0.477691], BC),
             P('Byfleet Banking, восток', 'Brooklands Byfleet Banking east end, Weybridge', [51.346155, -0.465792], BC),
             P('The Fork (прямо на Finishing Straight)', 'Brooklands, The Fork, Weybridge', [51.348815, -0.465009], BC),
             P('Finishing Straight, юг (ниже ангара)', 'Brooklands Finishing Straight, Weybridge', [51.350219, -0.464838], BC),
             P('Finishing Straight, север', 'Brooklands Finishing Straight, Weybridge', [51.354149, -0.463582], BC),
             P('Верх Finishing Straight (замыкание)', 'Brooklands Museum, Brooklands Road, Weybridge', [51.356407, -0.463057], BC)],
     'src': ['https://en.wikipedia.org/wiki/1926_British_Grand_Prix', 'https://en.wikipedia.org/wiki/1927_British_Grand_Prix', 'https://commons.wikimedia.org/wiki/Brooklands_Motor_Circuit_surviving_sections', 'https://www.brooklandsmuseum.com/explore/heritage-and-collection/brooklands-stories/grand-prix-95-journey-to-brooklands', 'https://www.elmbridge.gov.uk/sites/default/files/2023-04/Brooklands%20Gazetter_0.pdf'],
     'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/1926_British_Grand_Prix (4,21 км; 2,616 мили)', 'pts': 'https://commons.wikimedia.org/wiki/Brooklands_Motor_Circuit_surviving_sections', 'dir': 'https://www.elmbridge.gov.uk/sites/default/files/2023-04/Brooklands%20Gazetter_0.pdf (anti-clockwise)'},
     'conf': 'medium', 'note': 'ВНИМАНИЕ: kind=line (ломаная) — трасса давно закрыта, дороги OSM не повторяют бетон, часть Byfleet Banking занята застройкой. Координаты — концы банковских участков и прямых из Commons (в сумме ломаная даёт длину порядка pts_len_km; настоящая дуга Members\' Banking/Byfleet Banking круче/длиннее — нужны промежуточные точки по дуге, которых в источнике нет). Маршрут GP 1926: от Fork — прямо на Finishing Straight (вместо правого поворота на всю Members\' Banking), далее — через T-junction на Members\' Banking (запад), Railway Straight, Byfleet Banking, назад к Fork; ПРОТИВ часовой. Две песчаные шиканы на Finishing Straight (по одной в начале/конце); местоположение «неизвестно» (sportauto-heritage.fr). В 1927 шиканы переставили, старт — Railway Straight; вариант в одной схеме. Круг игры = 4,21; mapLap = 4,424 (полный Outer Circuit).'}
emit(v, sel(map='brooklands'))
nf('brooklands_1926', 'pts: промежуточные точки по дугам', 'координаты Members\' Banking (дуга) и Byfleet Banking (дуга) между концами', 'Commons даёт концы и срединные куски; дуга — нет')
nf('brooklands_1926', 'pts: песчаные шиканы', 'положение двух шикан на Finishing Straight (1926 и 1927)', 'sportauto-heritage.fr: «aucun plan coté n\'a été retrouvé»; goldenera.fi описывает шесть песчаных стенок 1927 без координат')

# ---------------------------------------------------------------- MIRAMAS
v = {'id': 'miramas_1926', 'map': 'miramas', 'years': [1926, 1926], 'name': 'Мирамас, овал с двумя шпильками (1926, ГП Франции; 5,0956 км)', 'year': 1926, 'host': 'fr', 'kind': 'oval', 'closed': True, 'two_way': False,
     'lap_km': 5.1, 'length_km': 5.0956, 'heading': None, 'dir': 'cw', 'start': {'q': 'Circuit de Miramas, Istres, Bouches-du-Rhône, France', 'll': [43.571972, 4.966694]},
     'pts': [P('Центр/ориентир (de.wikipedia)', 'Circuit de Miramas, Istres, Bouches-du-Rhône, France', [43.571972, 4.966694], 'de.wikipedia Circuit_de_Miramas (43°34′19″N 4°58′0″E)')],
     'src': ['https://fr.wikipedia.org/wiki/Circuit_de_Miramas', 'https://de.wikipedia.org/wiki/Circuit_de_Miramas', 'https://www.goldenera.fi/gp2606.htm', 'https://www.goldenera.fi/t1.htm', 'https://fr.wikipedia.org/wiki/Grand_Prix_automobile_de_France_1926'],
     'src_field': {'lap_km': 'https://fr.wikipedia.org/wiki/Grand_Prix_automobile_de_France_1926 (5,0956) ; овал без шикан 5,049', 'pts': 'https://de.wikipedia.org/wiki/Circuit_de_Miramas', 'dir': 'https://de.wikipedia.org/wiki/Circuit_de_Miramas (im Uhrzeigersinn)'},
     'conf': 'medium', 'note': 'Овал ~5,05 км с лёгким наклоном виражей; для ГП 1926 в конце каждой прямой — по шикане/«шпильке» (+0,06 км, итого 5,0956; goldenera.fi). mapLap игры 6,128 — прочая карта. Азимут оси и размеры прямых в источниках не нашёл; место известно только по центру постройки BMW.'}
emit(v, sel(map='miramas'))
nf('miramas_1926', 'heading', 'азимут овала Мирамас, длина прямых/радиусы виражей', 'fr/de wikipedia, goldenera.fi: нет; Commons-карта Circuit-miramas-(openstreetmap).png — картинка')
nf('miramas_1926', 'pts: шпильки на концах прямых', 'положение двух шикан 1926', 'goldenera.fi: «на северном и восточном (стартовой) концах»')

# ---------------------------------------------------------------- BOARD TRACKS (только размер, ориентир места)
SRC_BD = ['https://en.wikipedia.org/wiki/Board_track_racing', 'https://mrlocalhistory.org/americas-lost-boardtracks/', 'https://porschecarshistory.com/wp-content/old/biblio6/68/History_of_Americas_speedways_past_present_-_2nd_ed_Comstock_Park_Mich.pdf']
def board(vid, mp, years, name, mi, host_ll, host_name, venue, extra_note):
    km = round(mi * 1.609344, 3)
    return {'id': vid, 'map': mp, 'years': years, 'name': name, 'year': years[0], 'host': 'us', 'kind': 'oval', 'closed': True, 'two_way': False,
            'lap_km': km, 'length_km': km, 'heading': None, 'dir': None, 'start': {'q': host_name, 'll': host_ll},
            'pts': [P('Центр площадки (ориентир)', host_name, host_ll, 'mrlocalhistory.org (POINT lon,lat) — ориентир места, не центр овала')],
            'src': SRC_BD, 'src_field': {'lap_km': 'https://en.wikipedia.org/wiki/Board_track_racing (%s мили)' % mi, 'pts': 'https://mrlocalhistory.org/americas-lost-boardtracks/', 'dir': 'не найдено'},
            'conf': 'medium', 'note': 'Дощатый овал %s, %s мили (%s км); форма — овал с наклонными виражами (~32–50°; Altoona 32°, Culver City 45°, Fresno — по источникам); азимут оси и точные координаты — не найдены, только размер. %s' % (venue, mi, km, extra_note)}
v = board('board_amatol_1mi_fresno', 'amatol', [1925, 1925], 'Дощатый овал 1 миля (Fresno Speedway, 1925; на карте amatol)', 1.0, [36.7304328, -119.7510096], 'Fresno Fairgrounds, 1121 S Chance Ave, Fresno, California', 'Fresno Speedway', 'Fresno County Fairgrounds, 1920–1927.')
emit(v, sel(map='amatol', lap=1.609))
v = board('board_amatol_125mi_altoona', 'amatol', [1923, 1923], 'Дощатый овал 1,25 мили (Altoona Speedway, 1923; на карте amatol)', 1.25, [40.635898, -78.2958474], 'Altoona Speedway site, Tipton, Pennsylvania', 'Altoona Speedway', 'Tipton PA, 1923–1931; 32° виражи; территория застроена ball fields/парковками.')
emit(v, sel(map='amatol', lap=2.012, race='Дощатый трек Алтуна'))
v = board('board_amatol_125mi_culver', 'amatol', [1926, 1927], 'Дощатый овал 1,25 мили (Culver City Speedway, 1926–1927; на карте amatol)', 1.25, [34.0211224, -118.3964665], 'Culver City Speedway site, Culver Blvd & Overland Ave, Culver City, California', 'Culver City Speedway', 'Culver City CA, 1924–1927; виражи ~45° (50° и более по en.wikipedia).')
emit(v, sel(map='amatol', lap=2.012, y_in=None) if False else (lambda r: r['map'] == 'amatol' and r['lap'] == 2.012 and r['y'] in (1926, 1927)))
v = board('board_beverly_1mi_fresno', 'beverly', [1926, 1926], 'Дощатый овал 1 миля (Fresno Speedway, 1926; на карте beverly)', 1.0, [36.7304328, -119.7510096], 'Fresno Fairgrounds, 1121 S Chance Ave, Fresno, California', 'Fresno Speedway', 'Игра: карта beverly (2,008 км = Beverly Hills 1,25 мили) для заезда на 1,609 км — размер овала 1 миля (1,609 км); сама Beverly Hills Speedway (34.06611,-118.40222 по en.wikipedia; Wilshire/Beverly/Olympic/Lasky) — 1,25 мили, 1920–1924 — к этому заезду не относится.')
emit(v, sel(map='beverly'))
for vid in ('board_amatol_1mi_fresno', 'board_amatol_125mi_altoona', 'board_amatol_125mi_culver', 'board_beverly_1mi_fresno'):
    nf(vid, 'heading', 'азимут оси овала, центр овала', 'en.wikipedia, mrlocalhistory.org, porschecarshistory (Fielden): только размеры/города')

# ---------------------------------------------------------------- вывод
with open(D + '/variants.jsonl', 'w') as f:
    for v in OUT:
        f.write(json.dumps(v, ensure_ascii=False) + '\n')
with open(D + '/not-found.tsv', 'w') as f:
    f.write('id варианта\tполе\tчто искал\tгде искал\n')
    for r in NF: f.write('\t'.join(r) + '\n')
allk = set(r['key'] for r in runs)
cov = set(k for v in OUT for k in v['runs'])
print('variants', len(OUT), 'runs covered', len(cov), '/', len(allk), 'missing', sorted(allk - cov))
for v in OUT:
    print(v['id'], v['lap_km'], v['pts_len_km'], len(v['runs']), v['conf'])
