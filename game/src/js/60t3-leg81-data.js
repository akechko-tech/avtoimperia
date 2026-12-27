/* ===== 0.81 · сценарии и медиа (81.41, 8.52): данные — противостояния, стороны, акты, скорости и выпуск соперников =====
   Источники — research/0.81/scen/pairs/*.json и research/0.81/scen/goals/fronts.json (помощники на Sonnet, 14 декабря 2026 года):
   у каждой строки здесь — src. Где источники расходятся, взято значение основного источника, второе — в примечании.
   Логика — 60t4-leg81.js. */

// Самая высокая скорость серийных машин марки — по году выхода модели, заявлено заводом, км/ч
const SPD81={
  Ferrari:[
    {y:1962,n:'250 GT Lusso',v:240,src:'https://www.ferrari.com/en-EN/history/garage/1962/250-gt-berlinetta-lusso'},
    {y:1964,n:'275 GTB',v:258,src:'https://www.ferrari.com/en-EN/history/garage/1964/275-gtb'},
    {y:1964,n:'500 Superfast',v:280,src:'https://www.ferrari.com/en-EN/auto/500-superfast'},
    {y:1966,n:'275 GTB/4',v:268,src:'https://www.ferrari.com/en-EN/auto/275-gtb4'},
    {y:1966,n:'330 GTC',v:242,src:'https://www.ferrari.com/en-EN/auto/330-gtc'},
    {y:1968,n:'365 GTB/4 Daytona',v:280,src:'https://www.ferrari.com/en-EN/auto/365-gtb4'},
    {y:1971,n:'365 GTC/4',v:260,src:'https://www.ferrari.com/en-EN/auto/365-gtc4'}],
  Lamborghini:[
    {y:1964,n:'350 GT',v:250,src:'https://checkengine.fr/documentation-sports-cars/lamborghini-models'},
    {y:1966,n:'400 GT',v:250,src:'https://checkengine.fr/documentation-sports-cars/lamborghini-models'},
    {y:1966,n:'Miura P400',v:280,src:'https://media.lamborghini.com/english/models/contemporary-and-historical-models/miura',note:'Википедия: заявлено 300, замер 275'},
    {y:1968,n:'Miura P400 S',v:285,src:'https://driving.ca/features/feature-story/these-were-the-fastest-production-cars-of-the-past-50-year'},
    {y:1968,n:'Espada',v:245,src:'https://www.louwmanmuseum.nl/en/exhibitions/the-bulls-of-lamborghini'},
    {y:1971,n:'Miura P400 SV',v:290,src:'https://media.lamborghini.com/english/models/contemporary-and-historical-models/miura'}]};
// Выпуск соперника по годам, где его нет среди марок рынка игры (COMPS): Ferrari и Lamborghini — дорожные машины
const OUT81={
  Ferrari:{1963:589,1964:654,1965:740,1966:665,1967:706,1968:729,1969:619,1970:928,1971:1246,1972:1844,src:'https://www2.ferrariclubespana.com/produccion.html'},
  Lamborghini:{1964:13,1965:67,1966:158,1967:263,1969:411,1970:388,1971:423,1972:308,src:'http://www.lamborghini-drivers.at/cms/index.php/geschichte-mainmenu-71/die-marke',note:'1968 — итога в источнике нет'}};

/* ---------- противостояния: пара, стороны, акты ----------
   side — id сценария стороны (LEG80); rv — марка соперника (как в COMPS/MCOMPS/RACE_TEAMS); head — кто стоял во главе соперника.
   Акт: [год, месяц с нуля, фронт, ход соперника (газета), вызов игроку, условие, вес на «канате», ставка в долларах того года].
   Условие: {race:'ключ'} — машина игрока выше лучшей машины соперника в этой гонке; {sales:[y0,m0,y1,m1],k} — продано за срок
   не меньше k × соперника (k — по истории этой стороны: выше — «лучше истории»); {spd:[y,m]} — серийная машина быстрее лучшей
   серийной соперника к сроку (SPD81); {show:'id выставки'} — награда жюри или заказы на этой выставке; {order:'id'} — заказ сдан в срок;
   {cash:[y,m]} — касса не ниже нуля до срока. */
const RIV81={
  fordfer:{t:'Форд против Феррари',yrs:'1964–1967',where:'Ле-Ман',line:'Генри Форд II хотел купить Ferrari — в мае 1963 года Энцо Феррари сорвал сделку из-за пункта о гоночной команде.',
    lineSrc:'https://corporate.ford.com/articles/history/ford-gt40-origins.html',
    sides:{gt40:{brand:'Ford',hero:'ford',face:'Henry Ford II',rv:'Ferrari',rvHero:'ferrari',head:'Энцо Феррари'},fer64:{brand:'Ferrari',hero:'ferrari',rv:'Ford',rvHero:'ford',head:'Генри Форд II'}},
    acts:{
      gt40:[
        [1964,4,'race','Ferrari едет в Ле-Ман за пятой победой подряд — новая 275 P.','Ле-Ман, 20–21 июня 1964 года: ваша лучшая машина — выше лучшей Ferrari.',{race:'lemans-1964'},20,40000],
        [1965,0,'race','Ferrari готовит 330 P2 и 250 LM — шестая победа подряд в Ле-Мане.','Ле-Ман 1965 года: выше лучшей Ferrari.',{race:'lemans-1965'},20,50000],
        [1966,0,'race','Ferrari 330 P3 — 420 л. с.; на Дейтоне — первые 24 часа.','24 часа Дейтоны, февраль 1966 года: выше лучшей Ferrari.',{race:'daytona24-1966'},15,50000],
        [1966,4,'race','Ferrari заявила в Ле-Ман 14 машин.','Ле-Ман 1966 года: выше лучшей Ferrari.',{race:'lemans-1966'},30,75000],
        [1967,0,'race','Ferrari 330 P4 — 450 л. с.; Энцо обещает реванш на Дейтоне.','24 часа Дейтоны 1967 года: выше лучшей Ferrari.',{race:'daytona24-1967'},15,75000],
        [1967,4,'race','Ferrari везёт в Ле-Ман 330 P4.','Ле-Ман 1967 года: выше лучшей Ferrari.',{race:'lemans-1967'},30,100000]],
      fer64:[
        [1964,4,'race','Ford Advanced Vehicles в Слау строит GT40 — три машины на Ле-Ман.','Ле-Ман, 20–21 июня 1964 года: ваша лучшая машина — выше лучшего Ford.',{race:'lemans-1964'},20,40000],
        [1965,0,'race','Ford отдаёт GT40 Кэрроллу Шелби: в феврале — победа в Дейтоне на 2 000 км.','Ле-Ман 1965 года: выше лучшего Ford.',{race:'lemans-1965'},20,50000],
        [1966,0,'race','GT40 Mk II — 7 литров, около 485 л. с.','24 часа Дейтоны, февраль 1966 года: выше лучшего Ford.',{race:'daytona24-1966'},15,50000],
        [1966,4,'race','Ford привёз в Ле-Ман 13 машин.','Ле-Ман 1966 года: выше лучшего Ford.',{race:'lemans-1966'},30,75000],
        [1967,0,'race','Ford везёт на Дейтону доработанные Mk II.','24 часа Дейтоны 1967 года: выше лучшего Ford.',{race:'daytona24-1967'},15,75000],
        [1967,4,'race','GT40 Mk IV — сотовая алюминиевая рама, около 500 л. с.','Ле-Ман 1967 года: выше лучшего Ford.',{race:'lemans-1967'},30,100000]]},
    real:[{t:'Ле-Ман 1964 и 1965 — Ferrari (275 P, 250 LM); все Ford сошли',src:'https://en.wikipedia.org/wiki/1965_24_Hours_of_Le_Mans'},
      {t:'1966 — Дейтона, Себринг и Ле-Ман у Ford; в Ле-Мане Ford 1-2-3, лучший Ferrari — 8-й',src:'https://en.wikipedia.org/wiki/1966_24_Hours_of_Le_Mans'},
      {t:'1967 — Дейтона у Ferrari (330 P4, 1-2-3), Ле-Ман у Ford (Гёрни и Фойт, Mk IV), Ferrari — 2-я; чемпионат марок 1967 — Ferrari',src:'https://en.wikipedia.org/wiki/1967_24_Hours_of_Daytona'},
      {t:'21 июня 1969 года Fiat взял половину Ferrari',src:'https://www.ferrari.com/en-AU/history/moments/1969/a-new-partner/more'}]},
  lambofer:{t:'Ламборгини против Феррари',yrs:'1963–1972',where:'салоны и скорость',line:'Тракторный фабрикант Ферруччо Ламборгини решил сделать гран-туризмо лучше, чем у Энцо Феррари: по его словам, началось со сцепления.',
    lineSrc:'https://en.wikipedia.org/wiki/History_of_Lamborghini',
    sides:{lambo63:{brand:'Lamborghini',hero:'lamborghini',rv:'Ferrari',rvHero:'ferrari',head:'Энцо Феррари'},fer63:{brand:'Ferrari',hero:'ferrari',rv:'Lamborghini',rvHero:'lamborghini',head:'Ферруччо Ламборгини'}},
    acts:{
      lambo63:[
        [1963,10,'show','Ferrari на Туринском салоне — 250 GT Lusso и 250 GTO.','Туринский салон 1963 года: стенд с вашей машиной — награда жюри или заказы.',{show:'turin-1963-10'},15,20000],
        [1964,9,'speed','Ferrari 275 GTB — 258 км/ч, 500 Superfast — 280 км/ч.','Серийная машина быстрее любой Ferrari к концу 1966 года.',{spd:[1966,11]},25,30000],
        [1965,9,'show','Ferrari готовит 275 GTB/4 и 330 GTC.','Туринский салон 1965 года (как шасси P400 в истории): награда или заказы.',{show:'turin-1965-10'},15,30000],
        [1967,8,'sales','Ferrari — около 700 машин в год: в три раза больше вас.','Выпуск 1968 года — не меньше пятой части выпуска Ferrari.',{sales:[1968,0,1968,11],k:0.2},15,30000],
        [1968,9,'speed','Ferrari 365 GTB/4 Daytona (Париж, 1968) — 280 км/ч.','Серийная машина быстрее любой Ferrari к концу 1969 года.',{spd:[1969,11]},25,40000],
        [1971,0,'cash','Кризис тракторов: Боливия и ЮАР отменили заказы, денег на машины нет.','Касса не уходит в минус до конца 1972 года.',{cash:[1972,11]},20,0]],
      fer63:[
        [1963,10,'show','Ламборгини показал в Турине 350 GTV — первую машину своей марки.','Туринский салон 1963 года: награда жюри или заказы.',{show:'turin-1963-10'},15,20000],
        [1965,9,'show','Lamborghini везёт в Турин шасси P400 с поперечным V12.','Туринский салон 1965 года: награда жюри или заказы.',{show:'turin-1965-10'},15,30000],
        [1966,2,'speed','Lamborghini Miura (Женева, 10 марта 1966 года) — 280 км/ч.','Серийная Ferrari быстрее любой Lamborghini к концу 1967 года.',{spd:[1967,11]},25,40000],
        [1968,11,'sales','Lamborghini Espada (Женева, 1968) — четыре места и V12.','Выпуск 1969 года — больше половины выпуска Lamborghini (масштаб игры).',{sales:[1969,0,1969,11],k:0.5},15,30000],
        [1968,10,'speed','Miura P400 S — 285 км/ч.','Серийная Ferrari быстрее любой Lamborghini к концу 1969 года.',{spd:[1969,11]},25,40000],
        [1971,2,'show','Lamborghini Countach LP500 (Женева, 11 марта 1971 года).','Туринский салон 1971 года: награда жюри или заказы.',{show:'turin-1971-10'},15,40000]]},
    real:[{t:'Miura (1966) — около 280 км/ч по заводу; Ferrari ответила Daytona (1968) — 280 км/ч',src:'https://www.ferrari.com/en-EN/auto/365-gtb4'},
      {t:'Выпуск Lamborghini: 13 (1964), 67 (1965), 158 (1966), 263 (1967), 411 (1969); у Ferrari — 654–729 в год',src:'http://www.lamborghini-drivers.at/cms/index.php/geschichte-mainmenu-71/die-marke'},
      {t:'Заводской гоночной команды у Lamborghini не было: Ферруччо был против гонок',src:'https://en.wikipedia.org/wiki/History_of_Lamborghini'},
      {t:'1971 — отмена тракторных заказов; 1972 — 51 % марки продан Россетти, 1974 — остальное Леймеру',src:'https://en.wikipedia.org/wiki/History_of_Lamborghini'}]},
  chevford:{t:'Слоун против Форда',yrs:'1921–1931',where:'рынок США',line:'Форд верил в одну Model T для всех; Слоун — в «машину на каждый кошелёк и цель», новую каждый год и в кредит.',
    lineSrc:'https://www.gm.com/content/public/us/en/gm/home/heritage.html',
    sides:{chev21:{brand:'Chevrolet',hero:'durant',rv:'Ford',rvHero:'ford',head:'Генри Форд'},ford21:{brand:'Ford',hero:'ford',rv:'Chevrolet',rvHero:'durant',head:'Альфред Слоун'}},
    acts:{
      chev21:[
        [1921,8,'sales','Ford снизил цену Model T до $355 (сентябрь 1921 года).','Продажи 1922 года — не меньше пятой части продаж Ford.',{sales:[1922,0,1922,11],k:0.2},15,10000],
        [1923,3,'sales','Ford начал «еженедельный план покупки» (7 апреля 1923 года).','Продажи с мая по декабрь 1923 года — не меньше четверти продаж Ford.',{sales:[1923,4,1923,11],k:0.25},15,15000],
        [1924,11,'sales','Model T — $290: самая дешёвая за всю историю.','Продажи 1925 года — не меньше трети продаж Ford.',{sales:[1925,0,1925,11],k:0.33},15,20000],
        [1927,4,'sales','Ford объявил конец Model T: 26 мая 1927 года — 15-миллионная, заводы встают.','С июня по декабрь 1927 года — больше машин, чем Ford.',{sales:[1927,5,1927,11],k:1},25,30000],
        [1927,11,'sales','Model A показан публике 2 декабря 1927 года.','Продажи 1928 года — больше, чем у Ford.',{sales:[1928,0,1928,11],k:1},20,30000],
        [1929,2,'sales','Model A вернула Ford первенство.','Продажи 1929 года — больше, чем у Ford.',{sales:[1929,0,1929,11],k:1},20,40000],
        [1931,0,'sales','Депрессия: Ford урезает выпуск.','Продажи 1931 года — больше, чем у Ford.',{sales:[1931,0,1931,11],k:1},20,30000]],
      ford21:[
        [1921,8,'sales','Chevrolet: Слоун предлагает GM «машину на каждый кошелёк и цель».','Продажи 1922 года — впятеро больше, чем у Chevrolet.',{sales:[1922,0,1922,11],k:5},15,10000],
        [1923,0,'sales','Chevrolet Superior — от $495.','Продажи 1923 года — вчетверо больше, чем у Chevrolet.',{sales:[1923,0,1923,11],k:3.9},15,15000],
        [1924,0,'sales','Уильям Нудсен, бывший человек Форда, — президент Chevrolet (январь 1924 года).','Продажи 1925 года — втрое больше, чем у Chevrolet.',{sales:[1925,0,1925,11],k:3},15,20000],
        [1926,0,'sales','Chevrolet — новая модель каждый год, кредит GMAC.','Продажи 1926 года — в два с половиной раза больше, чем у Chevrolet.',{sales:[1926,0,1926,11],k:2.5},20,25000],
        [1927,0,'sales','Chevrolet Capitol идёт на миллион машин за год.','Продажи 1927 года — больше, чем у Chevrolet.',{sales:[1927,0,1927,11],k:1},25,30000],
        [1928,10,'sales','Chevrolet: «шестёрка по цене четвёрки» (17 ноября 1928 года).','Продажи 1929 года — больше, чем у Chevrolet.',{sales:[1929,0,1929,11],k:1},20,40000],
        [1931,0,'sales','Chevrolet снова наступает.','Продажи 1931 года — больше, чем у Chevrolet.',{sales:[1931,0,1931,11],k:1},20,30000]]},
    real:[{t:'Выпуск Ford / Chevrolet: 1921 — 1 275 618 / 130 855; 1926 — 1 426 612 / 547 723; 1927 — 367 213 / 1 001 820; 1929 — 1 507 132 / 1 328 605',src:'https://classiccarweekly.net'},
      {t:'Доля Ford и GM: 1921 — 55,7 % и 12,7 %; 1926 — 35 % и 28 %',src:'https://thebhc.org/sites/default/files/beh/BEHprint/v017/p0049-p0062.pdf'},
      {t:'25 мая 1927 года — конец Model T, 26 мая — 15-миллионная; Model A — 2 декабря 1927 года',src:'https://asme.org/about-asme/engineering-history/landmarks/233-Model-T'},
      {t:'Ford — первый в 1929 и 1930 годах, Chevrolet — снова в 1931-м',src:'https://classiccarsarena.com/magazine/features/model-a-won-back-ford-buyers'}]},
  indharley:{t:'Индиан против Харлея',yrs:'1910–1920',where:'дороги и треки США',line:'В 1913 году Indian — крупнейшая мотомарка мира, Harley-Davidson втрое меньше; к 1920-му — наоборот.',
    lineSrc:'https://ridermagazine.com/harley-davidson-vs-indian-motorcycle-part-1',moto:1,
    sides:{hd10:{brand:'Harley-Davidson',hero:'harley',rv:'Indian',rvHero:'hendee',head:'Джордж Хенди'},ind10:{brand:'Indian',hero:'hendee',rv:'Harley-Davidson',rvHero:'harley',head:'Уильям Харли и Уолтер Дэвидсон'}},
    acts:{
      hd10:[
        [1910,11,'sales','Indian — 6 137 мотоциклов за 1910 год, вдвое больше вас.','Продажи 1911 года — не меньше половины продаж Indian.',{sales:[1911,0,1911,11],k:0.5},15,2000],
        [1913,0,'sales','Indian идёт на 32 000 машин за год — крупнейшая марка мира.','Продажи 1913 года — не меньше 40 % продаж Indian.',{sales:[1913,0,1913,11],k:0.4},15,3000],
        [1914,5,'race','Indian везёт в Додж-Сити лучших гонщиков.','Додж-Сити 300, 4 июля 1914 года: ваш мотоцикл выше лучшего Indian.',{race:'mr|dodge-1914'},20,3000],
        [1915,5,'race','Indian отвечает на «Wrecking Crew» своей командой.','Додж-Сити 300, июль 1915 года: выше лучшего Indian.',{race:'mr|dodge-1915'},20,4000],
        [1916,0,'race','Indian Powerplus — новый мотор.','Додж-Сити 300 1916 года: выше лучшего Indian.',{race:'mr|dodge-1916'},20,5000],
        [1917,3,'order','США вступили в войну: Indian отдаёт почти весь выпуск армии.','Армейский заказ: сдать 1 500 мотоциклов до конца 1918 года.',{order:'army17'},20,0],
        [1919,11,'sales','Indian Scout ($295) — новая лёгкая машина.','Продажи 1920 года — больше, чем у Indian.',{sales:[1920,0,1920,11],k:1},25,6000]],
      ind10:[
        [1910,11,'sales','Harley-Davidson строит фабрику на Джуно-авеню.','Продажи 1911 года — вдвое больше, чем у Harley-Davidson.',{sales:[1911,0,1911,11],k:2},15,2000],
        [1913,0,'sales','Harley-Davidson — 12 904 машины за 1913 год.','Продажи 1913 года — вдвое больше, чем у Harley-Davidson.',{sales:[1913,0,1913,11],k:2},15,3000],
        [1914,5,'race','Harley-Davidson впервые выставил заводскую команду — будущий «Wrecking Crew».','Додж-Сити 300, 4 июля 1914 года: ваш мотоцикл выше лучшего Harley-Davidson.',{race:'mr|dodge-1914'},20,3000],
        [1915,5,'race','«Wrecking Crew» Harley-Davidson — шесть машин из первых семи в прошлом заезде.','Додж-Сити 300, июль 1915 года: выше лучшего Harley-Davidson.',{race:'mr|dodge-1915'},20,4000],
        [1916,0,'race','Harley-Davidson — новый восьмиклапанный гоночный мотор.','Додж-Сити 300 1916 года: выше лучшего Harley-Davidson.',{race:'mr|dodge-1916'},20,5000],
        [1917,3,'order','США вступили в войну: армия заказывает мотоциклы.','Армейский заказ: сдать 3 000 мотоциклов до конца 1918 года — и не потерять дилеров.',{order:'army17'},20,0],
        [1919,11,'sales','Harley-Davidson идёт на 28 000 машин за год.','Продажи 1920 года — больше, чем у Harley-Davidson.',{sales:[1920,0,1920,11],k:1},25,6000]]},
    real:[{t:'Выпуск Indian / Harley-Davidson: 1910 — 6 137 / 3 168; 1913 — 32 000 / 12 904; 1914 — 25 000 / 16 284; 1920 — около 12 000 / 28 189',src:'https://ridermagazine.com/harley-davidson-vs-indian-motorcycle-part-1'},
      {t:'Додж-Сити 300: 1914 — Глен Бойд (Indian); 1915 — Отто Уокер, 1916 — Ирвинг Джанке, 1920 — Джим Дэвис (все Harley-Davidson)',src:'https://www.ridingvintage.com/2013/01/1914-dodge-city-300-coyote-classic.html'},
      {t:'Первая мировая: армия США взяла около 41 000 Indian и 15 000–20 000 Harley-Davidson; дилеры Indian остались без машин',src:'https://www.indianmotorcycle.co.uk/becoming-legendary'},
      {t:'В 1953 году Indian остановлен; Harley-Davidson — единственный мотозавод США',src:'https://en.wikipedia.org/wiki/Indian_Motorcycle'}]}};

// Додж-Сити 300 — главная мотогонка США 1914–1921 (в 1917–1919 не проводилась): в календарь мотогонок (02h-moto80-data.js)
// трек — двухмильный грунтовый овал; 300 миль = 150 кругов
const MR81_DODGE=[
  {y:1914,d:'1914-07-04',w:'Глен Бойд',wm:'Indian',p2:'Билл Брайер (Thor)',p3:'Карл Гауди (Excelsior)',src:'https://visitdodgecity.org/402/Dodge-City-300'},
  {y:1915,d:'1915-07-03',w:'Отто Уокер',wm:'Harley-Davidson',p2:'Harley-Davidson',p3:'Harley-Davidson',src:'https://www.ridingvintage.com/2013/01/1914-dodge-city-300-coyote-classic.html'},
  {y:1916,d:'1916-07-04',w:'Ирвинг Джанке',wm:'Harley-Davidson',p2:'',p3:'',src:'https://www.cyclenews.com/2019/04/article/archives-the-quiet-member-of-harleys-wrecking-cr'},
  {y:1920,d:'1920-07-04',w:'Джим Дэвис',wm:'Harley-Davidson',p2:'',p3:'',src:'https://www.ridingvintage.com/2013/01/1914-dodge-city-300-coyote-classic.html'},
  {y:1921,d:'1921-07-04',w:'Ральф Хепберн',wm:'Harley-Davidson',p2:'',p3:'',src:'https://www.ridingvintage.com/2013/01/1914-dodge-city-300-coyote-classic.html'}];

/* ---------- 81.41: цели по сути истории ----------
   У каждой звезды — свой фронт: выпуск, доля, деньги, гонка, рекорд скорости, салон, вывоз, заказ. Штуки — там, где история была о выпуске.
   Новые виды целей (60t4-leg81.js): all — все условия вместе; beatY — больше соперника за год с from по by; beatEvery — каждый год
   с from по by; spd — серийная машина быстрее лучшей серийной соперника (SPD81, rv); showAw — награда жюри на выставке (shows — список id
   или пусто — любая с from по by); priceMax — цена главной модели не выше v (в долларах года) и год без убытка; ordDone — заказ из
   сценария сдан в срок; airEv — место в авиасостязании (keys); raceFin — финиш в гонке (keys, любое место); legY — легенда (id) в серии к сроку. from — с какого месяца цель считается. */
const LEG81_GOALS={
  ford08:[{k:'outY',v:230788,by:[1914,11],t:'230 тысяч машин за 1914 год — как Форд с конвейером'},
          {k:'priceMax',v:440,by:[1915,11],t:'Model T за $440 к 1915 году — и год без убытка'},
          {k:'share',v:48,from:[1914,0],by:[1914,11],t:'48 % рынка США в 1914 году'}],
  vw45:[null,{k:'expY',v:7128,sc:0.18,by:[1949,11],t:'7 128 машин на вывоз за 1949 год — как Нордхофф'},null],
  toyota49:[null,{k:'ordDone',id:'leg-toyota49-us',by:[1951,11],t:'Заказ армии США: 4 679 грузовиков в срок'},null],
  mini59:[null,{k:'win',keys:['mcrally-1964','mcrally-1965'],by:[1965,0],t:'Победа в ралли Монте-Карло 1964 или 1965 года — как Хопкирк и Мякинен'},null],
  hyundai68:[{k:'share',seg:'cars',v:43.6,sc:0.3,by:[1976,11],t:'44 % рынка Кореи к 1976 году — как с Pony'},{k:'mkY',mc:'us',v:168882,sc:0.4,by:[1986,11],t:'169 тысяч машин в США за 1986 год — как Excel'},null],
  honda58:[{k:'all',by:[1961,5],t:'564 тысячи мотоциклов за 1960 год и победа на Турист Трофи не позже 1961-го — как Super Cub и Honda на острове Мэн',
            of:[{k:'outY',v:564365,sc:0.55,by:[1960,11]},{k:'win',keys:['mr|tt-1959','mr|tt-1960','mr|tt-1961'],by:[1961,5]}]},null,
           {k:'outY',v:564365,by:[1960,11],t:'564 тысячи мотоциклов за 1960 год — в полную историческую меру'}],
  lambo63:[{k:'spd',rv:'Ferrari',from:[1966,0],by:[1967,11],t:'Серийная машина быстрее любой серийной Ferrari своего года — как Miura (1966)'},
           {k:'showAw',from:[1964,0],by:[1968,11],t:'Приз «Лучшая машина» на автосалоне к 1968 году'},
           {k:'noLossY',from:[1969,0],by:[1972,11],t:'Без убыточного года 1969–1972 — пережить тракторный кризис, не продав марку'}],
  rao56:[{k:'outY',v:7904,sc:0.55,by:[1957,11],t:'7 904 грузовика за 1957 год — как в истории'},{k:'legY',id:'faw_hongqi',by:[1959,8],t:'«Хунци» в серии к параду 1 октября 1959 года — как в истории (серия с 31 августа)'},null],
  bleriot09:[{k:'all',by:[1910,6],t:'Перелёт через Ла-Манш (июль 1909) и 140 аэропланов к июлю 1910 года — как в истории',
              of:[{k:'airEv',keys:['channel-1909'],by:[1909,11]},{k:'cum',v:140,sc:0.4,by:[1910,6]}]},
             {k:'airEv',keys:['reims-gb-1909'],by:[1909,7],t:'Кубок Гордона Беннетта в Реймсе 1909 года (Блерио был вторым)'},
             {k:'airEv',keys:['concours-1911'],by:[1911,10],t:'Военный конкурс в Реймсе 1911 года — заказ армии'}]};
// заказы по истории, приходящие в свой месяц (у Тоёты — армия США в Корейскую войну: 1 000 + 2 329 + 1 350 грузовиков BM)
const LEG81_ORDERS={toyota49:[{at:[1950,6],id:'leg-toyota49-us',n:1000,mo:6,k:1,who:'Армия США (спецзаказ, Корея)',src:'https://www.toyota.co.jp/jpn/company/history/75years/text/taking_on_the_automotive_business/chapter2/section6/item6_d.html'},
  {at:[1950,7],id:'leg-toyota49-us',n:2329,add:1,mo:10,k:1,who:'Армия США (спецзаказ, Корея)'},{at:[1951,2],id:'leg-toyota49-us',n:1350,add:1,mo:9,k:1,who:'Армия США (спецзаказ, Корея)'}]};
// «Как было» — строкой в итоге (то, что раньше было целью в штуках)
const LEG81_WAS={lambo63:'1968 год — 353 машины (по Jolliffe и Willard)',bleriot09:'140 Blériot XI за год после перелёта; рекорды 1910 года — 106,5 км/ч (Моран), 2 584 м (Моран)'};

/* ---------- стороны противостояний: сценарии за вторую сторону (81.41 п. 2) ----------
   hs — старт марки в этот день (HERO_START на время сценария: у Энцо Феррари своего старта нет); оценки помечены в est.
   dev — модели марки по истории, которые на старте уже в разработке (выходят в свой месяц; без легенды — узлы своего года при выходе,
   kind — вид). Без них помощник держал одну модель старта: у Ferrari 1963 года спрос на 250 GT Lusso к 1966 году падал до нуля. */
const LEG81_SIDES=[
 {id:'ford21',n:'3f',pair:'chevford',hero:'ford',c:'us',co:'Форд Мотор',y:1921,m:0,legend:'ford_t',ms0:3,dev:[{n:'Improved Model T',y:1925,m:7,kind:'people'},{lg:'ford_a',y:1927,m:10}],
  over:{cap:100000,kind:'people',run:1,brand:'Ford',net:1,rep:85,sell:1},dirs:['авто','рынок'],diff:2,yrs:11,min:100,
  story:'Январь 1921 года, Дирборн. У Ford — больше половины рынка США: миллион Model T в год дешевле 400 долларов. Генри Форд выкупил доли всех пайщиков и строит завод на реке Руж. В General Motors после кризиса — Слоун и Дюпон, а Chevrolet продаёт в десять раз меньше.',
  goals:[{k:'beatEvery',rv:'Chevrolet',from:[1921,0],by:[1926,11],t:'Первый по выпуску каждый год 1921–1926 — как Ford в истории'},
         {k:'share',v:40,from:[1926,11],by:[1926,11],t:'40 % рынка США в 1926 году (в истории — 35 %)'},
         {k:'beatEvery',rv:'Chevrolet',from:[1921,0],by:[1931,11],t:'Ни года на втором месте: больше Chevrolet каждый год 1921–1931 (в истории Ford уступил в 1927, 1928 и 1931)'}]},
 {id:'fer63',n:'10f',pair:'lambofer',hero:'ferrari',c:'it',co:'Феррари',y:1963,m:9,name0:'250 GT Lusso',over:{sell:1},dev:[{n:'275 GTB',y:1964,m:9,kind:'sport'},{n:'275 GTB/4',y:1966,m:9,kind:'sport'},{lg:'h80_ferrari_106',y:1968,m:9},{n:'365 GTC/4',y:1971,m:2,kind:'sport'}],
  hs:{kind:'sport',cap:50,rep:85,cash:2500000,price:13500,dealersHome:15,exp:{us:6,uk:3,fr:3,de:3},est:'цех, касса и цена — оценка: 589 машин за 1963 год',
      lead:'Октябрь 1963 года, Маранелло: Ferrari выпускает около 600 машин в год и выигрывает Ле-Ман.'},race:{dept:4},dirs:['спортивные','гонки'],diff:2,yrs:9,min:80,
  story:'Октябрь 1963 года, Маранелло. Ferrari — 589 машин за год и четыре победы в Ле-Мане подряд, сделка с Фордом сорвана весной. В двадцати километрах тракторный фабрикант Ламборгини строит завод в Сант-Агата и переманивает инженеров.',
  goals:[{k:'beatEvery',rv:'Lamborghini',sc:0.3,from:[1964,0],by:[1971,11],t:'Выпуск больше, чем у Lamborghini, каждый год 1964–1971 — как в истории'},
         {k:'spd',rv:'Lamborghini',from:[1966,0],by:[1968,11],t:'Серийная Ferrari быстрее любой Lamborghini к концу 1968 года — ответ на Miura'},
         {k:'showAw',from:[1964,0],by:[1966,11],t:'Приз «Лучшая машина» на автосалоне раньше Miura — к концу 1966 года'}]},
 {id:'fer64',n:'12f',pair:'fordfer',hero:'ferrari',c:'it',co:'Феррари',y:1964,m:3,name0:'275 GTB',over:{sell:1},dev:[{n:'330 GTC',y:1966,m:2,kind:'sport'},{n:'275 GTB/4',y:1966,m:9,kind:'sport'}],
  hs:{kind:'sport',cap:55,rep:88,cash:3000000,price:14500,dealersHome:15,exp:{us:6,uk:3,fr:3,de:3},est:'цех и касса — оценка: 654 машины за 1964 год; цена — 275 GTB в Нью-Йорке, 1965',
      lead:'Апрель 1964 года, Маранелло: Ferrari выигрывает Ле-Ман четыре года подряд.'},
  race:{dept:4,car:'275 P',cap:400000,k:{'lemans-1964':1.5,'lemans-1965':1.5,'lemans-1966':1.1,'daytona24-1967':1.25,'lemans-1967':1.1}},dirs:['гонки'],diff:2,yrs:4,min:60,
  story:'Апрель 1964 года, Маранелло. Год назад Энцо Феррари сорвал сделку с Фордом: он не отдал Детройту власть над гоночной командой. Генри Форд II приказал побить его в Ле-Мане — в Англии строят GT40. Ferrari выиграла Ле-Ман четыре года подряд.',
  goals:[{k:'win',keys:['lemans-1964','lemans-1965'],by:[1965,5],t:'Отстоять Ле-Ман: победа в 1964 или 1965 году — как Ferrari в истории (выиграла оба)'},
         {k:'win',keys:['lemans-1966'],by:[1966,5],t:'Победа в Ле-Мане 1966 года — против Ford Mk II (в истории Ford 1-2-3)'},
         {k:'winAll',keys:['daytona24-1967','lemans-1967'],by:[1967,5],t:'Дейтона и Ле-Ман 1967 года — оба (в истории Дейтона у Ferrari, Ле-Ман у Ford)'}]},
 {id:'ind10',n:'21i',pair:'indharley',hero:'hendee',c:'us',co:'Индиан',y:1910,m:0,moto:1,legend:'h80_hendee_154',name0:'Indian V-twin',dev:[{n:'Indian Hendee Special',y:1914,m:0,kind:'moto'},{n:'Indian Powerplus',y:1916,m:0,kind:'moto'},{lg:'h80_hendee_155',y:1920,m:0}],over:{cap:550},race:{dept:2},dirs:['мото','гонки'],diff:2,yrs:11,min:90,
  story:'Январь 1910 года, Спрингфилд. Indian — 6 137 мотоциклов за год, лучшие гонщики и рекорды треков. В Милуоки растёт Harley-Davidson. Через три года Indian станет крупнейшей мотомаркой мира — а потом отдаст почти весь выпуск армии.',
  goals:[{k:'beatEvery',rv:'Harley-Davidson',from:[1910,0],by:[1916,11],t:'Больше Harley-Davidson каждый год 1910–1916 — как в истории'},
         {k:'win',keys:['mr|dodge-1914'],by:[1914,6],t:'Додж-Сити 300 1914 года — как Глен Бойд'},
         {k:'beatY',rv:'Harley-Davidson',from:[1920,0],by:[1920,11],t:'Первым и в 1920 году (в истории Harley-Davidson — крупнейшая в мире)'}]},
 {id:'hd10',n:'21h',pair:'indharley',hero:'harley',c:'us',co:'Харли-Дэвидсон',y:1910,m:0,moto:1,legend:'h80_harley_135',name0:'Model 6',dev:[{n:'Model 7D (V-twin)',y:1911,m:0,kind:'moto'},{n:'Model 11F',y:1915,m:0,kind:'moto'},{n:'Model 20J',y:1920,m:0,kind:'moto'}],over:{cap:300},race:{dept:2},dirs:['мото','гонки'],diff:2,yrs:11,min:90,
  story:'Январь 1910 года, Милуоки. Harley-Davidson — 3 168 мотоциклов за год, вдвое меньше, чем у Indian из Спрингфилда. У Indian — гонщики, рекорды треков и инженер Хедстром; у Harley — прочный мотор и упрямые братья Дэвидсоны.',
  goals:[{k:'beatY',rv:'Indian',from:[1910,0],by:[1920,11],t:'Больше Indian по продажам за год к 1920 году — как в истории'},
         {k:'win',keys:['mr|dodge-1915','mr|dodge-1916'],by:[1916,6],t:'Додж-Сити 300 в 1915 или 1916 году — как «Wrecking Crew»'},
         {k:'beatY',rv:'Indian',from:[1910,0],by:[1914,11],t:'Больше Indian уже к 1914 году (в истории — 16 284 против 25 000)'}]}];
// армейские заказы противостояния (акт {order:'army17'}): в масштабе игры — половина исторического числа
const RIV81_ORDERS={hd10:{army17:{n:7500,by:[1918,11],who:'Армия США',note:'в истории — около 15 000 (Milwaukee Marvel)'}},
  ind10:{army17:{n:20000,by:[1918,11],who:'Армия США',note:'в истории — около 41 000 (Milwaukee Marvel)'}}};
// паспорта сторон (как LEGP80: старт, события, «как было»)
const LEGP81={
 '3f':{title:'Форд против Слоуна',y:1921,m:0,c:'us',brand:'Ford',
   start:{output_y:{v:1275618,note:'выпуск 1921 года (classiccarweekly; Ford Chronology — 903 814 продаж)',src:'https://classiccarweekly.net'},
     share_us:{v:'55,7 %',src:'https://thebhc.org/sites/default/files/beh/BEHprint/v017/p0049-p0062.pdf'},models:[{n:'Model T',note:'туринг $415 (июнь 1921), $355 (сентябрь)',src:'https://www.mtfca.com'}]},
   events:[{y:1923,m:3,t:'Ford Weekly Purchase Plan — накопительная покупка Model T',src:'https://thebhc.org/sites/default/files/beh/BEHprint/v017/p0049-p0062.pdf'},
     {y:1927,m:4,t:'25 мая — конец Model T; 26 мая — 15-миллионная',src:'https://asme.org/about-asme/engineering-history/landmarks/233-Model-T'},
     {y:1927,m:11,t:'2 декабря — Model A показан публике',src:'https://www.thehenryford.org/collections-and-research/digital-resources/popular-topics/ford-company-chronology'}],
   rivals:[{n:'Chevrolet (GM)',share:'12,7 % у GM в 1921 году',src:'https://thebhc.org/sites/default/files/beh/BEHprint/v017/p0049-p0062.pdf'}],
   real:[{t:'Ford первый до 1926 года; в 1927 и 1928 — Chevrolet; в 1929–1930 Ford снова первый, в 1931 — Chevrolet',src:'https://classiccarsarena.com/magazine/features/model-a-won-back-ford-buyers'},
     {t:'Доля Ford: 55,7 % (1921) → 35 % (1926) → меньше 10 % (1927)',src:'https://thebhc.org/sites/default/files/beh/BEHprint/v017/p0049-p0062.pdf'}],notes:'Выпуск Chevrolet по годам в источниках расходится (1923: 323 182, 464 800 или 480 737) — в игре ряд Chevrolet из таблицы марок рынка.'},
 '10f':{title:'Феррари против Ламборгини',y:1963,m:9,c:'it',brand:'Ferrari',
   start:{output_y:{v:589,note:'1963 год (другой источник — 598)',src:'https://www2.ferrariclubespana.com/produccion.html'},models:[{n:'250 GT Lusso',note:'240 км/ч',src:'https://www.ferrari.com/en-EN/history/garage/1962/250-gt-berlinetta-lusso'}]},
   events:[{y:1963,m:9,t:'Lamborghini 350 GTV — Турин',src:'https://www.lamborghini.com/en-en/history/milestones'},{y:1966,m:2,t:'Miura — Женева, 10 марта',src:'https://media.lamborghini.com/english/models/contemporary-and-historical-models/miura'},
     {y:1968,m:9,t:'365 GTB/4 Daytona — Париж, 280 км/ч',src:'https://www.ferrari.com/en-EN/auto/365-gtb4'},{y:1969,m:5,t:'21 июня — Fiat берёт половину Ferrari',src:'https://www.ferrari.com/en-AU/history/moments/1969/a-new-partner/more'}],
   rivals:[{n:'Lamborghini',share:'13 машин за 1964 год, 411 — за 1969-й',src:'http://www.lamborghini-drivers.at/cms/index.php/geschichte-mainmenu-71/die-marke'}],
   real:[{t:'Ferrari выпускала больше Lamborghini каждый год: 654 против 13 (1964), 619 против 411 (1969)',src:'https://www2.ferrariclubespana.com/produccion.html'},
     {t:'В 1972 году Ферруччо продал 51 % Lamborghini, в 1974 — остальное',src:'https://en.wikipedia.org/wiki/History_of_Lamborghini'}],notes:'Легенду о сцеплении подтверждает только сам Ламборгини (интервью 1991 года) и испытатель Бальбони; год ссоры не найден.'},
 '12f':{title:'Феррари против Форда',y:1964,m:3,c:'it',brand:'Ferrari',
   start:{output_y:{v:654,note:'1964 год',src:'https://www2.ferrariclubespana.com/produccion.html'},models:[{n:'275 GTB',note:'258 км/ч; $14 500 в Нью-Йорке (1965)',src:'https://sportscardigest.com/cars/ferrari-275-gtb'},{n:'275 P',note:'победитель Ле-Мана 1964',src:'https://en.wikipedia.org/wiki/1964_24_Hours_of_Le_Mans'}]},
   events:[{y:1963,m:4,t:'20–22 мая 1963 года сделка с Ford сорвана: Энцо не отдал Детройту гоночную команду',src:'https://corporate.ford.com/articles/history/ford-gt40-origins.html'},
     {y:1966,m:5,t:'Ле-Ман: Ford 1-2-3, лучший Ferrari — 8-й',src:'https://en.wikipedia.org/wiki/1966_24_Hours_of_Le_Mans'},{y:1967,m:1,t:'Дейтона: Ferrari 330 P4 — 1-2-3',src:'https://en.wikipedia.org/wiki/1967_24_Hours_of_Daytona'}],
   rivals:[{n:'Ford GT40',share:'около 105 машин всех версий',src:'https://www.carwhere.com/ford/history/gt40'}],
   real:[{t:'Ле-Ман: 1964 и 1965 — Ferrari; 1966 и 1967 — Ford',src:'https://en.wikipedia.org/wiki/Ford_GT40'},{t:'Чемпионат марок: 1966 — Ford, 1967 — Ferrari',src:'https://sportauto-heritage.fr/voitures-iconiques/ferrari-330-p4/'}],
   notes:'Цена сделки 1963 года по источникам — 10 или 18 млн долларов.'},
 '21h':{title:'Харли против Индиана',y:1910,m:0,c:'us',brand:'Harley-Davidson',
   start:{output_y:{v:3168,note:'1910 год',src:'https://ridermagazine.com/harley-davidson-vs-indian-motorcycle-part-1'}},
   events:[{y:1914,m:6,t:'Додж-Сити 300 — Глен Бойд (Indian); Harley впервые выставил заводскую команду',src:'https://www.cyclenews.com/2019/04/article/archives-the-quiet-member-of-harleys-wrecking-cr'},
     {y:1915,m:6,t:'Додж-Сити 300 — Отто Уокер (Harley-Davidson), шесть Harley в первой семёрке',src:'https://www.ridingvintage.com/2013/01/1914-dodge-city-300-coyote-classic.html'},
     {y:1917,m:3,t:'США вступили в войну: армия покупает мотоциклы',src:'https://ebin.pub/harley-davidson-the-milwaukee-marvel-4th-edition-4nbsped-085429936x-97808'}],
   rivals:[{n:'Indian',share:'6 137 машин за 1910 год',src:'https://ridermagazine.com/harley-davidson-vs-indian-motorcycle-part-1'}],
   real:[{t:'Harley-Davidson — крупнейшая мотомарка мира к 1920 году: 28 189 машин',src:'https://ridermagazine.com/harley-davidson-vs-indian-motorcycle-part-1'}],notes:'Год, когда Harley-Davidson обогнала Indian, по источникам — 1918, 1920 или 1922.'},
 '21i':{title:'Индиан против Харлея',y:1910,m:0,c:'us',brand:'Indian',
   start:{output_y:{v:6137,note:'1910 год (оценки Джерри Хэтфилда)',src:'https://ridermagazine.com/harley-davidson-vs-indian-motorcycle-part-1'}},
   events:[{y:1911,m:5,t:'Турист Трофи: Indian 1-2-3 (Годфри, Франклин, Мурхаус)',src:'https://en.wikipedia.org/wiki/1911_Isle_of_Man_TT'},{y:1913,m:2,t:'24 марта — Хедстром уходит из Indian',src:'https://ridermagazine.com/harley-davidson-vs-indian-motorcycle-part-1'},
     {y:1913,m:11,t:'Indian — около 32 000 машин за год, крупнейшая марка мира',src:'https://ridermagazine.com/harley-davidson-vs-indian-motorcycle-part-1'},{y:1916,m:0,t:'Indian Powerplus',src:'https://ridermagazine.com/harley-davidson-vs-indian-motorcycle-part-1'}],
   rivals:[{n:'Harley-Davidson',share:'3 168 машин за 1910 год',src:'https://ridermagazine.com/harley-davidson-vs-indian-motorcycle-part-1'}],
   real:[{t:'Армии в 1917–1919 годах Indian отдал почти весь выпуск — дилеры остались без машин и ушли к Harley-Davidson',src:'https://www.indianmotorcycle.co.uk/becoming-legendary'},{t:'В 1953 году Indian остановлен',src:'https://en.wikipedia.org/wiki/Indian_Motorcycle'}],
   notes:'Выпуск Indian за 1920–1925 годы в источниках не найден; 1920 — оценка таблицы марок игры.'}};
// стороны пар и порядок в меню
const RIV81_SIDE={chev21:'chevford',ford21:'chevford',lambo63:'lambofer',fer63:'lambofer',gt40:'fordfer',fer64:'fordfer',hd10:'indharley',ind10:'indharley'};
const RIV81_ORDER=['fordfer','lambofer','chevford','indharley'];
// Сцена на карточке (81.41 п. 3): две машины эпохи друг против друга, место и год. Рисует игра своими 3D-моделями (renderModel),
// мотоциклы — своим рисунком (motoSVG); сцену из сессии 3D (SCENE81_IMG[id]) — вместо этой, когда будет.
const SCENE81={
  fordfer:{bg:'night',cap:'Ле-Ман · 1966',sub:'GT40 Mk II против Ferrari 330 P3 на Сарте',cars:[{lg:'fd_gt40',paint:'#14171d',y:1966},{lg:'h80_ferrari_105',paint:'#c0141c',y:1966,flip:1}]},
  lambofer:{bg:'salon',cap:'Женева · 1966',sub:'Miura на салоне рядом с Ferrari',cars:[{lg:'lb_miura',paint:'#d9a21b',y:1966},{lg:'h80_ferrari_104',paint:'#c0141c',y:1964,flip:1}]},
  chevford:{bg:'street',cap:'1925 · у дилера',sub:'Chevrolet Superior — $510, Model T — $290',cars:[{lg:'dur_490',paint:'#2b3f5e',y:1925,tag:'$510'},{lg:'ford_t',paint:'#16181b',y:1925,flip:1,tag:'$290'}]},
  indharley:{bg:'board',cap:'Додж-Сити · 1915',sub:'Indian и Harley-Davidson на 300 милях',moto:1,cars:[{lg:'h80_hendee_154',paint:'#a1242a',y:1915},{lg:'h80_harley_135',paint:'#4b5056',y:1915,flip:1}]},
  ford08:{bg:'factory',cap:'Пикетт-авеню · 1908',sub:'Model T у ворот завода',cars:[{lg:'ford_t',paint:'#16181b',y:1908}]},
  volvo27:{bg:'gate',cap:'Гётеборг · 1927',sub:'ÖV4 выезжает из ворот',cars:[{lg:'vo_ov4',paint:'#2a3a52',y:1927}]},
  vw45:{bg:'ruins',cap:'Вольфсбург · 1945',sub:'«Жук» среди разбитых цехов',cars:[{lg:null,kind:'people',paint:'#5b6447',y:1946}]},
  toyota49:{bg:'factory',cap:'Коромо · 1950',sub:'грузовик BM для армии США',cars:[{lg:null,kind:'truck',paint:'#4c5a3c',y:1950}]},
  mini59:{bg:'snow',cap:'Монте-Карло · 1964',sub:'Mini Cooper S на снежном участке',cars:[{lg:'au_mini59',paint:'#b3262b',y:1964}]},
  vaz66:{bg:'factory',cap:'Тольятти · 1970',sub:'первые «Жигули» на конвейере',cars:[{lg:null,kind:'people',paint:'#c9c2a4',y:1970}]},
  hyundai68:{bg:'salon',cap:'Турин · 1974',sub:'Pony на Туринском салоне',cars:[{lg:null,kind:'people',paint:'#c48a25',y:1975}]},
  tata54:{bg:'street',cap:'Джамшедпур · 1954',sub:'грузовик Tata-Mercedes',cars:[{lg:null,kind:'truck',paint:'#3c5a7a',y:1955}]},
  rao56:{bg:'factory',cap:'Чанчунь · 1956',sub:'первый «Цзефан» с конвейера',cars:[{lg:'faw_ca10',paint:'#4f5f45',y:1956}]},
  honda58:{bg:'board',cap:'Остров Мэн · 1961',sub:'Honda на Турист Трофи',moto:1,cars:[{lg:'h80_honda_170',paint:'#c22a2a',y:1961}]},
  bleriot09:{bg:'sea',cap:'Ла-Манш · 1909',sub:'Blériot XI над проливом',air:1,cars:[]}};
