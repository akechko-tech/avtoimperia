#!/usr/bin/env python3
"""circuits.jsonl — варианты трасс списка R3 по годам. Факты — из статей (кэш wk); карты — файлы Commons (maps.json, собирается maps_search.py)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C
MI = C.MI
def S(*a): return [C.src(l, t) for l, t in a]
IMS = ('en', 'Indianapolis Motor Speedway'); I500 = ('en', 'Indianapolis 500')
def Y(y): return ('en', '%d Indianapolis 500' % y)
def AAA(y): return ('en', '%d AAA Championship Car season' % y)
BT = ('en', 'Board track racing')
IMS_C = dict(circuit='Indianapolis Motor Speedway', place='Speedway, Indiana', country='US', lap_km=4.023, lap_mi=2.5, direction='counterclockwise', lat=39.79833, lon=-86.23278,
             corners=['Turn 1', 'Turn 2', 'Turn 3', 'Turn 4'], terrain='oval', elev_m={'min': None, 'max': None}, banking='повороты 9°12′, прямые 0°')
R = []
def add(**k): R.append(k)
add(**IMS_C, variant='1911–1935: кирпич', years=[1911, 1935], surface='кирпич (3,2 млн кирпичей, уложены осенью 1909 года поверх щебня с гудроном)',
    changes='исходное покрытие 1909 года — щебень с гудроном («taroid»); после аварий первых гонок трассу замостили кирпичом; первая «500» — 1911 год', key='ims', sources=S(IMS, Y(1961)))
add(**IMS_C, variant='1936–1937: кирпич, отдельные участки под асфальтом', years=[1936, 1937], surface='кирпич, несколько участков закрыты асфальтом',
    changes='после 15 погибших в 1931–1935 годах: часть трассы заасфальтирована, внутренняя стена в нескольких местах убрана, внешние стены наклонены внутрь, чтобы машины не перелетали', key='ims', sources=S(IMS, Y(1936)))
add(**IMS_C, variant='1938–1955: повороты — асфальт, прямые — кирпич', years=[1938, 1955], surface='все четыре поворота под асфальтом; кирпич 1909 года остался только на главной и задней прямых',
    changes='перед гонкой 1938 года заасфальтированы все четыре поворота', key='ims', sources=S(Y(1938)))
add(**IMS_C, variant='1956–1961: асфальт, кирпич только на главной прямой', years=[1956, 1961], surface='почти весь круг под асфальтом; около 600 ярдов кирпича на главной прямой',
    changes='к гонке 1956 года заасфальтирована почти вся трасса; в 1957 году — новый пит-лейн, отделённый от главной прямой стеной (бетон), и башня Master Control Tower', key='ims', sources=S(Y(1956), Y(1957)))
add(**IMS_C, variant='1962–1973: асфальт и «ярд кирпича»', years=[1962, 1973], surface='асфальт; полоса кирпича шириной три фута на линии старта — финиша',
    changes='в октябре 1961 года заасфальтирована главная прямая — последний кирпичный участок', key='ims', sources=S(IMS, Y(1961), Y(1962)))
add(**IMS_C, variant='1974–1976: расширенный пит-лейн', years=[1974, 1976], surface='асфальт; «ярд кирпича»',
    changes='пит-лейн расширен и удлинён к северу примерно на 856 футов; внутренняя стена от четвёртого поворота до въезда на пит-лейн отодвинута (после аварий 1964 и 1973 годов), траву на въезде заменил асфальт', key='ims', sources=S(Y(1973), Y(1974)))
add(**IMS_C, variant='1977–1988: новый асфальт 1976 года', years=[1977, 1988], surface='асфальт (весь круг переложен летом 1976 года — впервые целиком с 1909 года)',
    changes='летом 1976 года весь круг заново заасфальтирован', key='ims', sources=S(Y(1977)))
add(**IMS_C, variant='1989–1992: новый асфальт 1988 года, ровный «фартук»', years=[1989, 1992], surface='асфальт (переложен летом 1988 года)',
    changes='летом 1988 года весь круг переложен; заасфальтирован и перепрофилирован «фартук» у внутренней кромки (от трассы отделён белой линией — гонщики стали срезать по нему); бетонный пит-лейн закрыт асфальтом', key='ims', sources=S(Y(1989)))
add(**IMS_C, variant='1993–1995: отдельная полоса разгона вместо «фартука»', years=[1993, 1995], surface='асфальт',
    changes='«фартук» убран, вместо него — отделённая полоса разгона (warm-up lane); на пит-лейне всегда действует предел 100 миль/ч; с 1994 года боксы на пит-лейне бетонные', key='ims', sources=S(Y(1993), Y(1994)))
add(**IMS_C, variant='1996–1999: новый асфальт', years=[1996, 1999], surface='асфальт (переложен перед гонкой 1996 года)',
    changes='перед гонкой 1996 года трасса заново заасфальтирована — рекордные скорости в квалификации', key='ims', sources=S(Y(1996)))

# Кубок Вандербильта — Лонг-Айленд
VC = ('en', 'Vanderbilt Cup'); LIMP = ('en', 'Long Island Motor Parkway')
add(circuit='Vanderbilt Cup course (Nassau County)', place='Nassau County, Long Island, New York', country='US', variant='1904', years=[1904, 1904], lap_km=48.7, lap_mi=30.24, direction=None, lat=None, lon=None, corners=['Jericho (деревня на круге)'],
    changes='первая трасса кубка: круг по извилистым дорогам округа Нассо; дорогу засыпали гравием и залили нефтью; в населённых местах — участки нейтрализации (6 и 3 минуты), железнодорожные переезды; на круге — деревня Джерико', terrain='public-roads', elev_m={'min': None, 'max': None}, key='vanderbilt', sources=S(VC, ('fr', 'Coupe Vanderbilt'), ('ru', 'Кубок Вандербильта')))
add(circuit='Vanderbilt Cup course (Nassau County)', place='Nassau County, Long Island, New York', country='US', variant='1905', years=[1905, 1905], lap_km=None, lap_mi=None, direction=None, lat=None, lon=None, corners=[],
    changes='круг изменён после критики 1904 года: трасса больше не шла через населённые пункты; длина и схема в доступных источниках не названы', terrain='public-roads', elev_m={'min': None, 'max': None}, key='vanderbilt', sources=S(VC, ('ru', 'Кубок Вандербильта')))
add(circuit='Vanderbilt Cup course (Nassau County)', place='Nassau County, Long Island, New York', country='US', variant='1906', years=[1906, 1906], lap_km=47.8, lap_mi=29.7, direction=None, lat=None, lon=None, corners=[],
    changes='круг 29,7 мили, 10 кругов', terrain='public-roads', elev_m={'min': None, 'max': None}, key='vanderbilt', sources=S(('en', '1906 Vanderbilt Cup')))
add(circuit='Vanderbilt Cup course (Long Island Motor Parkway)', place='Long Island, New York', country='US', variant='1908', years=[1908, 1908], lap_km=26.0, lap_mi=None, direction=None, lat=None, lon=None, corners=[],
    changes='часть круга — новый участок Long Island Motor Parkway (первые 10 миль бетонной платной дороги с профилированными поворотами открыты 10 октября 1908 года); длина круга 26 км — только по русской статье о кубке, в английских не названа (сверить); дистанция — 260 миль', terrain='public-roads', elev_m={'min': None, 'max': None}, key='vanderbilt', sources=S(LIMP, ('en', '1908 Grand Prix season'), ('ru', 'Кубок Вандербильта')))
add(circuit='Vanderbilt Cup course (Long Island Motor Parkway)', place='Long Island, New York', country='US', variant='1909–1910', years=[1909, 1910], lap_km=round(12.64 * MI, 3), lap_mi=12.64, direction=None, lat=None, lon=None, corners=[],
    changes='короткий круг 12,64 мили с участком Motor Parkway; после жертв 1910 года штат Нью-Йорк запретил гонки вне автодромов', terrain='public-roads', elev_m={'min': None, 'max': None}, key='vanderbilt', sources=S(AAA(1909), AAA(1910), LIMP))
# Саванна
add(circuit='Savannah Grand Prize course', place='Savannah, Georgia', country='US', variant='1908', years=[1908, 1908], lap_km=40.434, lap_mi=25.13, direction=None, lat=None, lon=None, corners=[],
    changes='первая трасса «Большого приза»: дороги в хорошем состоянии, в день гонки вдоль трассы — вооружённые полицейские и солдаты', terrain='public-roads', elev_m={'min': None, 'max': None}, key='savannah', sources=S(('en', '1908 American Grand Prize'), ('en', '1908 Grand Prix season')))
add(circuit='Savannah Grand Prize course', place='Savannah, Georgia', country='US', variant='1910', years=[1910, 1910], lap_km=27.8, lap_mi=17.3, direction=None, lat=None, lon=None, corners=[],
    changes='укороченный круг, подготовлен за месяц', terrain='public-roads', elev_m={'min': None, 'max': None}, key='savannah', sources=S(('en', '1910 American Grand Prize')))
add(circuit='Savannah-Effingham Raceway', place='Savannah, Georgia', country='US', variant='1911', years=[1911, 1911], lap_km=27.52, lap_mi=17.1, direction=None, lat=None, lon=None, corners=[],
    changes='городские улицы и сельские дороги под дубами; большая часть — макадам; на этой трассе в одну неделю прошли кубок Вандербильта и «Большой приз»', terrain='public-roads', elev_m={'min': None, 'max': None}, key='savannah', sources=S(('en', '1911 American Grand Prize'), AAA(1911)))
add(circuit='Wauwatosa Road Race Course', place='Wauwatosa (Milwaukee), Wisconsin', country='US', variant='1912', years=[1912, 1912], lap_km=12.68, lap_mi=7.88, direction=None, lat=None, lon=None, corners=[],
    changes='трассу перенесли из Милуоки в соседнюю Уоватосу из-за спекуляций землёй под трибуны', terrain='public-roads', elev_m={'min': None, 'max': None}, key='milwaukee', sources=S(('en', '1912 American Grand Prize'), ('en', '1912 Grand Prix season')))
SMP = ('en', 'Santa Monica Road Race Course')
add(circuit='Santa Monica Road Race Course', place='Santa Monica, California', country='US', variant='1909–1916', years=[1909, 1916], lap_km=13.546, lap_mi=8.417, direction=None, lat=34.039, lon=-118.488, corners=[],
    changes='круг по улицам и бульварам; в карточке «Большого приза» 1916 года длина круга — 8,402 мили (13,519 км)', terrain='public-roads', elev_m={'min': None, 'max': None}, key='santamonica', sources=S(SMP, ('en', '1914 American Grand Prize'), ('en', '1916 American Grand Prize')))
add(circuit='Santa Monica Road Race Course', place='Santa Monica, California', country='US', variant='1919', years=[1919, 1919], lap_km=11.845, lap_mi=7.36, direction=None, lat=34.039, lon=-118.488, corners=[],
    changes='укороченный круг последней гонки', terrain='public-roads', elev_m={'min': None, 'max': None}, key='santamonica', sources=S(SMP, AAA(1919)))
add(circuit='Panama–Pacific International Exposition course', place='San Francisco, California', country='US', variant='1915', years=[1915, 1915], lap_km=round(3.905 * MI, 3), lap_mi=3.905, direction=None, lat=None, lon=None, corners=[],
    changes='временный круг по территории выставки между павильонами; большая часть покрытия — деревянный настил; по календарю AAA круг «Большого приза» — 3,905 мили, кубка Вандербильта неделей позже — 3,849 мили', terrain='city', elev_m={'min': None, 'max': None}, key='sanfrancisco', sources=S(AAA(1915), ('en', '1915 Grand Prix season')))
EP = ('en', 'Elgin National Road Races')
for var, yrs, mi in (('1910', [1910, 1910], 8.094), ('1911–1912', [1911, 1912], 8.47), ('1913–1919', [1913, 1919], 8.384)):
    add(circuit='Elgin Road Race Course', place='Elgin, Illinois', country='US', variant=var, years=yrs, lap_km=round(mi * MI, 3), lap_mi=mi, direction=None, lat=None, lon=None, corners=[],
        changes='круг около 8,5 мили по промасленным грунтовым и гравийным дорогам без перекрёстков, переездов, крутых холмов и посёлков; длина по календарям AAA менялась: 8,094 / 8,47 / 8,384 мили', terrain='public-roads', elev_m={'min': None, 'max': None}, key='elgin', sources=S(EP, AAA(yrs[0])))
add(circuit='Elgin Road Race Course', place='Elgin, Illinois', country='US', variant='1920', years=[1920, 1920], lap_km=None, lap_mi=None, direction=None, lat=None, lon=None, corners=[],
    changes='длина круга 1920 года в календаре AAA не названа («Road»)', terrain='public-roads', elev_m={'min': None, 'max': None}, key='elgin', sources=S(EP, AAA(1920)))
# Дощатые треки
def board(name, place, mi, yrs, key, lat=None, lon=None, bank=None, extra='', src=()):
    add(circuit=name, place=place, country='US', variant='%d–%d' % tuple(yrs), years=yrs, lap_km=round(mi * MI, 3), lap_mi=mi, direction=None, lat=lat, lon=lon, corners=[],
        changes=('дощатый овал %s мили' % ('%g' % mi).replace('.', ',')) + ('; уклон виражей ' + bank if bank else '') + ('; ' + extra if extra else ''), terrain='board', elev_m={'min': None, 'max': None}, key=key, sources=S(BT, *src))
board('Speedway Park', 'Maywood (Chicago), Illinois', 2.0, [1915, 1918], 'maywood', src=(AAA(1915),))
board('Sheepshead Bay Speedway', 'Sheepshead Bay, Brooklyn, New York', 2.0, [1915, 1919], 'sheepshead', lat=40.59222, lon=-73.94722, extra='бывший ипподром Coney Island Jockey Club, перестроен в дощатый автотрек; участок продан под застройку в 1923 году', src=(('en', 'Sheepshead Bay Speedway'),))
board('Cincinnati Motor Speedway', 'Sharonville, Ohio', 2.0, [1916, 1919], 'cincinnati', src=(AAA(1917),))
board('Uniontown Speedway', 'Hopwood (Uniontown), Pennsylvania', 1.125, [1916, 1922], 'uniontown', lat=39.87722, lon=-79.71083, bank='34°', extra='первая гонка — 2 декабря 1916 года, последняя — в июне 1922 года', src=(('en', 'Uniontown Speedway'),))
board('Beverly Hills Speedway (Los Angeles Motor Speedway)', 'Beverly Hills, California', 1.25, [1920, 1924], 'beverly', extra='первый трек с переходными кривыми (спираль Сирла) на входе в виражи; стоял между нынешними Wilshire Boulevard, South Beverly Drive, Olympic Boulevard и Lasky Drive; последняя гонка — 24 февраля 1924 года', src=(('en', 'Beverly Hills Speedway'),))
board('Fresno Speedway', 'Fresno, California', 1.0, [1920, 1927], 'fresno', src=(AAA(1925),))
board('Altoona Speedway', 'Tipton (Tyrone), Pennsylvania', 1.25, [1923, 1931], 'altoona', src=(AAA(1923),))
board('Charlotte Speedway', 'Pineville, North Carolina', 1.25, [1924, 1927], 'charlotte', extra='построен за $380 000; первая гонка — в октябре 1924 года, последние — в сентябре 1927 года', src=(('en', 'Charlotte Speedway (board track)'),))
board('Culver City Speedway', 'Culver City, California', 1.25, [1924, 1927], 'culver', bank='50° и больше', extra='построен той же ассоциацией после сноса трека в Беверли-Хиллз', src=(('en', 'Beverly Hills Speedway'),))
board('Rockingham Park', 'Salem, New Hampshire', 1.25, [1925, 1928], 'rockingham', extra='дощатый овал при ипподроме; в 1929 году гнилые доски убрали и гонялись по восстановленному грунтовому треку', src=(('en', 'Rockingham Park'), AAA(1925)))
board('Atlantic City Speedway', 'Hammonton, New Jersey', 1.5, [1926, 1928], 'atlantic', lat=39.60333, lon=-74.74111, bank='45°', extra='построен в 1926 году, восемь гонок AAA, снесён в 1933 году', src=(('en', 'Atlantic City Speedway'),))
# Прочее
add(circuit='Pikes Peak Highway', place='Colorado Springs, Colorado', country='US', variant='нынешняя трасса (длина 1916 года в источнике не названа)', years=[1916, None], lap_km=round(12.42 * MI, 2), lap_mi=12.42, direction=None, lat=38.84, lon=-105.04,
    corners=[], turns=156, changes='подъём на 4 720 футов (1 439 м) от 7-й мили шоссе до финиша на 14 115 футах (4 302 м), средний уклон 7,2 %; исторически грунт и гравий, с августа 2011 года весь асфальт', terrain='hill', elev_m={'min': 2863, 'max': 4302}, elev_note='старт вычислен: 14 115 − 4 720 = 9 395 футов (2 863 м)', key='pikes', sources=S(('en', 'Pikes Peak International Hill Climb')))
add(circuit='Ormond–Daytona beach course', place='Ormond Beach / Daytona Beach, Florida', country='US', variant='1903–1935 (рекордные заезды по песку)', years=[1903, 1935], lap_km=None, lap_mi=None, direction=None, lat=None, lon=None, corners=[],
    changes='прямая по плотному песку от Ормонда на юг к Дейтоне; мерные отрезки — километр и миля; организованные заезды с хронометражем AAA — с 1903 года', terrain='beach', elev_m={'min': 0, 'max': 0}, key='ormond', sources=S(('de', 'Daytona Beach Road Course'), ('en', 'Ormond Beach, Florida'), ('en', 'Daytona Beach and Road Course')))
add(circuit='Chicago Times-Herald course', place='Chicago — Evanston — Chicago, Illinois', country='US', variant='1895', years=[1895, 1895], lap_km=None, lap_mi=None, dist_km=86.9, direction=None, lat=None, lon=None, corners=['Jackson Park (старт и финиш)', 'Evanston (поворот)', 'Douglas Park'],
    changes='54 мили туда и обратно по улицам Чикаго; первоначальный замысел — Чикаго — Милуоки, потом Чикаго — Уокиган — Чикаго (100 миль)', terrain='public-roads', elev_m={'min': None, 'max': None}, key='chicago', sources=S(('en', 'Chicago Times-Herald race')))

def main():
    mp = {}
    f = os.path.join(C.OUT, 'tools', 'maps.json')
    if os.path.exists(f): mp = json.load(open(f, encoding='utf-8'))
    with open(os.path.join(C.OUT, 'circuits.jsonl'), 'w', encoding='utf-8') as out:
        for r in R:
            r = dict(r); k = r.pop('key')
            r['maps'] = [m for m in mp.get(k, []) if not m.get('years') or r['years'][0] is None or (m['years'][0] <= (r['years'][1] or 9999) and (m['years'][1] or 9999) >= r['years'][0])]
            r['series_key'] = k
            out.write(json.dumps(r, ensure_ascii=False) + '\n')
    print('circuits', len(R))
if __name__ == '__main__': main()
