"""Ручные данные о трассах R2: направление (только где оно названо в источнике или выведено из описания круга — тогда с пометкой),
повороты по названиям, местность, дополнительные файлы схем и трассы без своей статьи (описаны в статьях о гонках)."""

# направление: ключ — трасса или (трасса, вариант); (…, 'note') — откуда взято
DIRECTION = {
 'Autodromo Nazionale di Monza': 'clockwise',
 ('Autodromo Nazionale di Monza', 'note'): 'it «Autodromo nazionale di Monza»: главная трасса проходится по часовой стрелке (сказано о трассе в целом, без года)',
 'Circuit de Monaco': 'clockwise',
 ('Circuit de Monaco', 'note'): 'fr «Circuit de Monaco»: карточка, поле «sens» — Horaire (о трассе в целом, без года)',
 'Circuit de Spa-Francorchamps': 'clockwise',
 ('Circuit de Spa-Francorchamps', 'note'): 'fr «Circuit de Spa-Francorchamps»: карточка, поле «sens» — Horaire (о трассе в целом, без года)',
 ('Autodrome de Linas-Montlhéry', 'Full Circuit'): 'clockwise',
 ('Autodrome de Linas-Montlhéry', 'Full Circuit', 'note'): 'fr «Autodrome de Linas-Montlhéry»: на Гран-при ACF 1925 года по дорожному кругу 12,5 км машины шли по часовой стрелке',
 ('Masaryk Circuit', 'Original Road Circuit (1930–1948)'): 'counterclockwise',
 ('Masaryk Circuit', 'Original Road Circuit (1930–1948)', 'note'): 'en «Masaryk Circuit»: первый вариант шёл против часовой стрелки',
 ('Masaryk Circuit', '2nd Road Circuit (1949–1963)'): 'clockwise',
 ('Masaryk Circuit', '2nd Road Circuit (1949–1963)', 'note'): 'en «Masaryk Circuit»: Гран-при 1949 года ехали по часовой стрелке; en «Czechoslovakian Grand Prix»: в обратную сторону по сравнению с довоенными гонками',
 ('Circuito Lasarte', 'Grand Prix Circuit (1923–1935)'): 'counterclockwise',
 ('Circuito Lasarte', 'Grand Prix Circuit (1923–1935)', 'note'): 'en «Circuito Lasarte»: «counterclockwise layout», 1923–1935',
 ('Nürburgring', 'Nordschleife (1927–1966)'): 'clockwise',
 ('Nürburgring', 'Nordschleife (1927–1966)', 'note'): 'en «Nürburgring»: Нордшляйфе идёт по часовой стрелке (сказано о трассе в целом, без года)',
 ('Silverstone Circuit', 'Original Grand Prix Circuit (1948)'): 'clockwise',
 ('Silverstone Circuit', 'Original Grand Prix Circuit (1948)', 'note'): 'выведено из описания круга в en «1948 British Grand Prix»: со старта на север, правые повороты Woodcote и Copse',
 'Circuit Zandvoort': 'clockwise',
 ('Circuit Zandvoort', 'note'): 'выведено: en «Circuit Zandvoort» — финал Тюльпанового ралли ехали «против часовой стрелки», чтобы лишить преимущества знающих трассу; значит, обычное направление — по часовой',
 'Le Mans (Grand Prix 1906)': 'counterclockwise',
 ('Le Mans (Grand Prix 1906)', 'note'): 'en «1906 French Grand Prix»: круг начинается с северо-западной стороны и идёт против часовой стрелки',
 'Vram': 'counterclockwise',
 ('Vram', 'note'): 'выведено из описания круга в en «1933 Swedish Summer Grand Prix»: от Норра-Врам на юг, два крутых левых поворота (Кагерёд, Стенестад)',
 'Isle of Man: Highlands Course': 'clockwise',
 ('Isle of Man: Highlands Course', 'note'): 'выведено из описания круга в en «1905 International Tourist Trophy»: Дуглас — Каслтаун — Баллоу — Рамси — Горной дорогой в Дуглас',
}
CORNERS = {
 'Le Mans (Grand Prix 1906)': ['Montfort (старт)', 'Fourche (шпилька, левый)', 'Bouloire', 'Saint-Calais (дощатый объезд)', 'Vibraye (дощатый объезд)', 'La Ferté-Bernard', 'Connerré'],
 ('Silverstone Circuit', 'Original Grand Prix Circuit (1948)'): ['старт на западной рулёжной дороге', 'Woodcote', 'Copse', 'Segrave Straight (главная полоса)', 'левая шпилька 130° на пересечении полос (тюки соломы)', 'вторая полоса', 'Becketts', 'Hangar Straight', 'Stowe', 'Seaman Straight (главная полоса)', 'левая шпилька на пересечении полос', 'вторая полоса', 'Club', 'Abbey Curve'],
 'Vram': ['Norra Vram (старт)', 'Södra Vram (прямая 1,2 км на юг)', 'Kågeröd (крутой левый)', 'подъём на северо-восток, гравий', 'Stenestad (крутой левый)', 'длинный извилистый спуск к Norra Vram'],
 'Isle of Man: Highlands Course': ['Quarterbridge (Douglas)', 'Castletown', 'Ballaugh', 'Ramsey', 'The Bungalow', 'Brandywell (1384 фута)', 'Douglas'],
 'Taunus': ['Saalburg (старт)', 'Usingen', 'Grävenwiesbach', 'Weilburg', 'Allendorf', 'Obertiefenbach', 'Limburg', 'Kirberg', 'Neuhof', 'Idstein', 'Glashütten', 'Königstein', 'Friedrichshof', 'Oberursel', 'Homburg'],
}
TERRAIN = {
 ('Autodromo Nazionale di Monza', 'Original Grand Prix Circuit (1922–1933)'): 'permanent',
 'Amiens': 'public-roads', 'Bois de la Cambre': 'city', "Circuit d'Auvergne": 'public-roads', 'Circuito di Montichiari': 'public-roads', 'Le Mans (Grand Prix 1906)': 'public-roads',
 'Lyon': 'public-roads', 'Lyon-Parilly': 'city', 'Mellaha Lake': 'permanent', 'Milano, Fiera Campionaria': 'city', 'Montenero Circuit': 'public-roads', 'Parco del Valentino': 'city',
 'Strasbourg': 'public-roads', 'Taunus': 'public-roads', 'Tours': 'public-roads', 'Circuit de Pau': 'city', 'Circuit de Dieppe': 'public-roads',
}
EXTRA_MAPS = {
 ('Autodromo Nazionale di Monza', 'Florio Circuit (1938–1949)'): [{'commons': 'File:Monza 1935.svg', 'what': 'схема круга Флорио 1935 года (в статье о трассе подписана «Florio circuit (1935–1938)»); своей схемы варианта 1938–1949 годов в статье нет'}],
 ('Circuit de Spa-Francorchamps', 'Old Circuit (1940–1978)'): [],
}
# трассы без своей статьи: описаны в статьях о гонках и сериях
CIRC_MAN = [
 {'circuit': 'Mellaha Lake', 'place': 'Tripoli (между Триполи, Сук-эль-Джума и Таджурой, вокруг аэродрома Меллаха)', 'country': 'LY', 'variant': '1933–1940', 'years': [1933, 1940], 'lap_km': 13.14,
  'terrain': 'permanent', 'changes': 'новая постоянная трасса в солончаковой котловине; белая бетонная башня напротив главной трибуны на 10 000 мест; стартовые огни. По статье it: в 1933 году ехали по новому кругу ещё без построек; автодром открыт 6 мая 1934 года (губернатор Итало Бальбо), проект — инженеры Attilio Arcangeli и Luigi Maruffi, построен за 100 рабочих дней с 15 января 1934 года; крытые трибуны длиной 300 м на 8000 зрителей, башня 42 м, электрическое табло; длина «около 14 км»',
  'maps': [], 'sources': [('en', 'Tripoli Grand Prix'), ('it', 'Autodromo della Mellaha')]},
 {'circuit': 'Vram', 'place': 'Norra Vram, Skåne (рядом с нынешним Ring Knutstorp)', 'country': 'SE', 'variant': '1933', 'years': [1933, 1933], 'lap_km': 29.7,
  'direction': 'counterclockwise', 'direction_note': DIRECTION[('Vram', 'note')], 'corners': CORNERS['Vram'], 'terrain': 'public-roads',
  'changes': 'обычные сельские дороги; асфальт до Кагерёда, дальше гравий', 'sources': [('en', '1933 Swedish Summer Grand Prix')]},
 {'circuit': 'Phoenix Park', 'place': 'Dublin', 'country': 'IE', 'variant': '1929–1931', 'years': [1929, 1931], 'lap_km': 6.9, 'terrain': 'city',
  'changes': 'круг 4,25 мили по дорогам парка', 'maps': [{'commons': 'File:Phoenix Park 1929.png', 'what': 'в карточке статьи «Irish Grand Prix»'}], 'sources': [('en', 'Irish Grand Prix')]},
 {'circuit': 'Isle of Man: Highlands Course', 'place': 'Isle of Man', 'country': 'IM', 'variant': '1905 (Highroads Course, 52,125 мили)', 'years': [1905, 1905], 'lap_km': 83.89,
  'direction': 'clockwise', 'direction_note': DIRECTION[('Isle of Man: Highlands Course', 'note')], 'corners': CORNERS['Isle of Man: Highlands Course'], 'terrain': 'public-roads',
  'changes': 'та же трасса, что на британских отборочных к Кубку Гордона Беннетта 1904 и 1905 годов; больше 420 поворотов; в карточке статьи — 51,125 мили',
  'elev_m': {'min': None, 'max': 422}, 'sources': [('en', '1905 International Tourist Trophy')]},
 {'circuit': "County Kildare & Queen's County (Gordon Bennett 1903)", 'place': "Athy; County Carlow, County Kildare, Queen's County", 'country': 'IE', 'variant': '1903 (Athy Circuit: два круга)', 'years': [1903, 1903], 'lap_km': None,
  'terrain': 'public-roads', 'changes': 'два круга по закрытым дорогам: короткий западнее Эти — 64 км, длинный восточнее — 83,5 км; гонка — 3 коротких и 4 длинных, всего 527 км',
  'maps': [], 'sources': [('en', '1903 Gordon Bennett Cup')]},
 {'circuit': 'Taunus', 'place': 'Taunus, у Бад-Хомбурга (старт у Заальбурга)', 'country': 'DE', 'variant': '1907 (Kaiserpreis)', 'years': [1907, 1907], 'lap_km': 117.0, 'corners': CORNERS['Taunus'], 'terrain': 'public-roads',
  'changes': 'по статье Kaiserpreis — та же трасса, что в 1904 году, 117 км (в статье о Кубке 1904 года круг 128 км)', 'sources': [('en', 'Kaiserpreis')]},
 {'circuit': 'Circuit de Bastogne', 'place': 'Bastogne', 'country': 'BE', 'variant': '1904–1905, 1907 (длина круга в источнике не названа)', 'years': [1904, 1907], 'lap_km': None, 'terrain': 'public-roads',
  'changes': 'первая большая гонка по замкнутому кругу; в 1902 году — 6 кругов', 'sources': [('en', 'Circuit des Ardennes (motor racing)')]},
 {'circuit': 'Circuito di Brescia (1907)', 'place': 'Brescia — Cremona — Mantova — Brescia', 'country': 'IT', 'variant': '1907', 'years': [1907, 1907], 'lap_km': 60.0, 'terrain': 'public-roads',
  'changes': 'в таблице статьи «8*60 km=485.7 km» — числа не сходятся', 'sources': [('en', 'Coppa Florio')]},
 {'circuit': 'Circuito di Bologna', 'place': "Bologna — Castelfranco Emilia — Sant'Agata Bolognese — San Giovanni in Persiceto — Bologna", 'country': 'IT', 'variant': '1908', 'years': [1908, 1908], 'lap_km': 52.0, 'terrain': 'public-roads',
  'changes': 'в таблице статьи «10*52 km=528.1 km»', 'sources': [('en', 'Coppa Florio')]},
 {'circuit': 'Circuito delle Madonie', 'place': 'Madonie, Sicilia (у Палермо)', 'country': 'IT', 'variant': '1914 (148 км)', 'years': [1914, 1914], 'lap_km': 148.0, 'terrain': 'public-roads',
  'changes': 'в 1914 году 3 круга по 148 км', 'sources': [('en', 'Coppa Florio')]},
 {'circuit': 'Circuito delle Madonie', 'place': 'Madonie, Sicilia (у Палермо)', 'country': 'IT', 'variant': '1919–1930 (Medio, 108 км)', 'years': [1919, 1930], 'lap_km': 108.0, 'terrain': 'public-roads',
  'changes': 'после 1914 года Кубок Флорио шёл вместе с Тарга Флорио: 4 или 5 кругов по 108 км', 'years_note': 'годы варианта — по тексту «после 1914 года»; точные годы в источнике не названы', 'sources': [('en', 'Coppa Florio')]},
 {'circuit': 'Ards Circuit', 'place': 'County Down: Dundonald — Newtownards — Comber', 'country': 'GB', 'variant': '1928–1936', 'years': [1928, 1936], 'lap_km': 21.7, 'direction': 'clockwise',
  'direction_note': 'en «Ards Circuit»: гонки шли по часовой стрелке', 'terrain': 'public-roads',
  'corners': ['Dundonald Hairpin (старт)', 'R.A.C. Grandstand, боксы', 'Quarry Corner', 'Newtownards: Town Hall corner (прямой угол)', 'прямая Newtownards — Comber (единственная длинная)', 'Comber'],
  'changes': 'треугольник по дорогам общего пользования; после гибели восьми зрителей в 1936 году гонки прекращены', 'sources': [('en', 'Ards Circuit')]},
 {'circuit': 'Circuit de Bastogne', 'place': 'Bastogne', 'country': 'BE', 'variant': '1906 (53,5 мили)', 'years': [1906, 1906], 'lap_km': 86.1, 'terrain': 'public-roads',
  'changes': 'в статье о гонке 1906 года круг — 53,5 мили', 'sources': [('en', '1906 Ardennes Circuit')]},
 {'circuit': 'Circuit de Bastogne', 'place': 'Bastogne — Longlier — Hamipré — Habay-la-Neuve — Bastogne', 'country': 'BE', 'variant': '1902–1903 (85,4 км)', 'years': [1902, 1903], 'lap_km': 85.4, 'terrain': 'public-roads',
  'corners': ['Bastogne (старт)', 'Longlier', 'Hamipré', 'Habay-la-Neuve'], 'changes': 'первый закрытый дорожный круг; в 1903 году маршрут тот же', 'sources': [('fr', 'Circuit automobile des Ardennes')]},
]

# источник направления, если он не тот же, что у записи о трассе
DIR_SRC = {'Autodromo Nazionale di Monza': ('it', 'Autodromo nazionale di Monza'), 'Circuit de Monaco': ('fr', 'Circuit de Monaco'), 'Circuit de Spa-Francorchamps': ('fr', 'Circuit de Spa-Francorchamps'),
           ('Autodrome de Linas-Montlhéry', 'Full Circuit'): ('fr', 'Autodrome de Linas-Montlhéry'), ('Silverstone Circuit', 'Original Grand Prix Circuit (1948)'): ('en', '1948 British Grand Prix'),
           'Le Mans (Grand Prix 1906)': ('en', '1906 French Grand Prix'), ('Masaryk Circuit', '2nd Road Circuit (1949–1963)'): ('en', 'Czechoslovakian Grand Prix')}

CIRC_MAN += [
 {'circuit': 'Circuito del Savio (Ravenna)', 'place': "Ravenna; старт и финиш перед базиликой Sant'Apollinare in Classe", 'country': 'IT', 'variant': '1923 (около 44,6 км)', 'years': [1923, 1923], 'lap_km': 44.6, 'terrain': 'public-roads',
  'changes': 'в 1924 году круг сокращён до 14,385 км (25 кругов)', 'sources': [('it', 'Circuito del Savio')]},
 {'circuit': 'Circuito del Savio (Ravenna)', 'place': "Ravenna", 'country': 'IT', 'variant': '1924–1927 (14,385 км)', 'years': [1924, 1927], 'lap_km': 14.385, 'terrain': 'public-roads',
  'changes': 'короткий круг, 25 кругов — 359,625 км', 'sources': [('it', 'Circuito del Savio')]},
]

DIRECTION[('Lyon', 'по статьям о гонках 1914: круг 37,629 км')] = 'clockwise'
DIRECTION[('Lyon', 'по статьям о гонках 1914: круг 37,629 км', 'note')] = 'en «1914 French Grand Prix»: дорожный круг 37,6 км южнее города, по часовой стрелке'
COUNTRY = {'Amiens': 'FR', 'Bois de la Cambre': 'BE', "Circuit d'Auvergne": 'FR', 'Circuit de Dieppe': 'FR', 'Circuit de Pau': 'FR', 'Circuito di Montichiari': 'IT', 'Le Mans (Grand Prix 1906)': 'FR',
           'Lyon': 'FR', 'Lyon-Parilly': 'FR', 'Milano, Fiera Campionaria': 'IT', 'Parco del Valentino': 'IT', 'Strasbourg': 'FR', 'Taunus': 'DE', 'Tours': 'FR', 'Autodrome de Miramas': 'FR',
           'Saint-Gaudens (Grand Prix du Comminges)': 'FR', 'Circuit de la Sarthe': 'FR', 'Tagiura': 'LY', 'Parioli (Roma)': 'IT', 'Tre Fontane (Roma)': 'IT', 'Guadarrama': 'ES', 'St Petersburg': 'RU',
           'Le Mans (Grand Prix de France 1911–1913)': 'FR', 'Saint-Brieuc': 'FR', 'Skarpnäck': 'SE', 'Circuito del Mugello': 'IT', 'Autódromo de Sitges-Terramar': 'ES'}

CORNERS[('Lyon', 'по статьям о гонках 1914: круг 37,629 км')] = ['старт/финиш на RN 86 (D386)', 'Givors', 'RN 88 (D488) вдоль Жье', 'Châteauneuf', 'прямая 12 км (D342)', 'le piège de la mort (спуск, правый — левый)', 'Les Sept Chemins (шпилька, правый)']

CIRC_MAN += [
 {'circuit': 'Autodromo Nazionale di Monza', 'place': 'Monza', 'country': 'IT', 'variant': 'Скоростное кольцо (anneau de vitesse), 4,5 км — Гран-при Монцы 1929 года', 'years': [1929, 1929], 'lap_km': 4.5, 'terrain': 'oval',
  'years_note': 'годы — по гонке списка R2; в карточке статьи о трассе этого варианта нет', 'changes': 'только скоростное кольцо первоначального автодрома, без дорожной части', 'sources': [('fr', 'Grand Prix automobile de Monza 1929')]},
]
