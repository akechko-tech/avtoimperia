/* ===== 0.80, блок 9 (8.20): легендарные сценарии — поворотные моменты истории моторов, для игроков.
   Пункт главного меню «Легендарные сценарии» рядом с «Новой игрой». Сценарий — новая партия за марку в день поворота истории:
   герой, страна и год из паспорта (02i-leg80-data.js, tools/gen_leg80.py ← research/0.80/scen/*.json), старт — что было у марки
   в тот день. Цель «как в истории» и три звезды считаются сами (leg80Month — каждый месяц после хода), полоска цели — на «Заводе»
   и в «Империи». Итог — «Как было на самом деле», звёзды — в «Зал славы». Тестовые сценарии 0.77 с вопросами автору — отдельно.
   Числа «лучше истории» и особые условия (★★, ★★★) — предложения, в паспорте помечены. ===== */
// sc — порог «в масштабе игры» (доля исторического числа; текст цели — исторический, legGoalT дописывает оба числа). Стоит там, где
// помощник с исправленным стартом до исторического числа не доходит (замеры 11 декабря, уровень normal):
//   chev21 ★ — 40 %, ★★ — 30 % выпуска «Форда» (проба №2, 12 декабря: первая машина — «Модель 490», старт по истории — legHist): помощник даёт 253–292 тысячи
//   за 1927 год при 550 тысячах у «Форда» (46–53 %) и 256–304 тысячи за 1926-й при 830–850 (30–36 %); с одной «Моделью 490» и третью сети — 249 машин за 1927 год;
//   mini59 ★ — без поправки: с линиями Лонгбриджа и Каули по истории помощник даёт 19, 118, 162 и 247 тысяч Mini за 1959–1962 годы (в истории 20, 117, 157 и 216);
//   honda58 ★ — 60 % (338 619): помощник даёт 411 тысяч за 1960 год (73 %);  lambo63 ★ — 45 % (159): помощник даёт 186–189 за 1968 год (53 %);
//   vw45 ★ и ★★ — 18 %: помощник весь выпуск отдаёт заказу, 8,8–10,9 тысячи в год при 46 154 в истории; tata54 ★ — 25 % (доля 17,5 %): у помощника 16–21 %,
//   ★★ и ★★★ — 50 %: рынок грузовиков Индии в игре — 23 тысячи в год при выпуске TELCO 24 тысячи в истории; hyundai68 — 40 %: доля у помощника до 21 % (в истории 43,6 %).
// Общее правило: ★ ставится так, чтобы помощник проходил с запасом 15–25 %; ★★ и ★★★ — тем же или меньшим сжатием, но выше результата помощника.
// Малое sc (0,18–0,45) — знак слабости помощника в долгой партии (не обновляет модельный ряд, держит цену по себестоимости малой серии), а не масштаба рынка.
// k — что считаем: outY выпуск за календарный год; cum — выпуск с начала сценария; outM — выпуск за месяц; share — доля дома, %,
// в среднем за 12 месяцев; profitY — год с прибылью; noLossY — ни одного убыточного полного года до срока; beat — выпуск за год
// больше соперника (rv — имя); win — победа в гонке (keys); modelY — одна модель за год; modelCum — одна модель с начала;
// mkY — продано в страну c за год; expY — вывоз за год. by — [год, месяц с нуля]: к концу этого месяца.
const LEG80=[
 {id:'ford08',n:2,hero:'ford',c:'us',co:'Форд Мотор',y:1908,m:8,legend:'ford_t',ms0:3,over:{cap:900},dirs:['авто','производство'],diff:1,easy:1,yrs:8,min:90,
  story:'Сентябрь 1908 года, Детройт. На Пикетт-авеню готова Model T: 20 сил, 850 долларов, рама из ванадиевой стали. Автомобиль пока — игрушка богатых; Форд хочет машину для каждой фермы. Впереди — Хайленд-Парк, конвейер и пять долларов в день.',
  goals:[{k:'outY',v:230788,by:[1914,11],t:'230 тысяч машин за 1914 год — как Форд с конвейером'},
         {k:'cum',v:1000000,by:[1915,5],t:'Миллион машин к лету 1915 года — на полгода раньше истории'},
         {k:'outY',v:585388,by:[1916,11],t:'585 тысяч машин за 1916 год'}]},
 {id:'chev21',n:3,hero:'durant',c:'us',co:'Шевроле',y:1921,m:0,legend:'dur_490',
  // проба №2: первая машина — «Модель 490» (решение автора), и с одной ею помощник звезду не брал: 400 продаж в месяц по 640 долларов, к 1924 году — 200.
  // Что было у марки в январе 1921 года, кроме цеха: сеть дилеров General Motors (net — 60 % нужного стране, оценка: на старте давалась треть, как новой фирме),
  // оснащение машины по обычаю года (eq: электрический свет и стартер у 490 — с 1917 года), цена под выпуск цеха (sell) и второй товар каталога —
  // развозной фургон на шасси 490 (Light Delivery, в каталоге Chevrolet с 1918 года; доля цеха на старте — оценка). Замер — в шапке файла
  over:{cap:5200,kind:'people',run:1,fit:1,brand:'Chevrolet',net:0.6,eq:1,sell:1},also:[{name:'Развозной фургон 490',kind:'van',same:'egckw',sh:0.4}],dirs:['авто','рынок'],diff:2,yrs:7,min:80,
  story:'Январь 1921 года. Кризис: склады General Motors забиты, акции упали вдвое, Дюрант ушёл. Chevrolet продаёт 61 тысячу машин в год, Ford — почти миллион, около 60 % рынка. Слоун предлагает лестницу цен и новую модель каждый год.',
  goals:[{k:'beat',rv:'Ford',sc:0.4,by:[1927,11],t:'Обогнать Форд по выпуску за год к 1927 году — как в истории'},
         {k:'beat',rv:'Ford',sc:0.3,by:[1926,11],t:'Обогнать Форд на год раньше — к 1926 году'},
         {k:'share',v:30,by:[1927,11],t:'30 % рынка США к концу 1927 года (предложение)'}]},
 {id:'volvo27',n:4,hero:'volvo',c:'se',dirs:['авто','грузовики'],diff:1,easy:1,yrs:5,min:60,
  story:'Апрель 1927 года, Гётеборг. Первая ÖV4 выехала из ворот, деньги и кредит дал SKF. Ввозные Ford и Chevrolet дешевле и мощнее, покупатель не верит новой марке. В истории спасли грузовики и закрытый кузов.',
  goals:[{k:'profitY',by:[1929,11],t:'Первая прибыль к 1929 году — как в истории'},
         {k:'outY',v:3000,by:[1930,11],t:'3 000 машин за год к 1930 году'},
         {k:'share',v:8,by:[1931,11],t:'8 % рынка Швеции в кризис, к концу 1931 года'}]},
 {id:'vw45',n:6,hero:'custom',c:'de',co:'Фольксваген',y:1945,m:5,
  // было: цех на 600 машин в месяц при заказе на 667 в месяц, цена заказа — 0,8 цены машины, ниже себестоимости (800 долларов при 718–855), касса 150 тысяч:
  // завод работал в убыток, рабочих увольняли, в январе 1948 года неустойка за сорванный заказ — и банкротство. Теперь цех — 1 000 машин в месяц
  // (паспорт: этот уровень держится с марта 1946 года), завод принят на ходу (run), заказ — по цене машины и весь, как в паспорте («20 000, затем 40 000»), до конца 1949 года, марки «Volkswagen» среди соперников нет (brand).
  // w2pre — «довоенный выпуск» для потолка союзников (11h-war60.js, w2Lim): с марта 1946 года план уровня промышленности резал выпуск до шестой части
  // мощности (163 машины в месяц) — заказ оккупационных властей срывался по их же правилу. 6 125 × 40/245 = 1 000 машин в месяц, как в паспорте
  over:{cap:1000,kind:'people',run:1,brand:'Volkswagen',w2pre:6125},orders:[{n:40000,mo:54,k:1,who:'Британская военная администрация'}],dirs:['авто','восстановление','вывоз'],diff:3,yrs:6,min:70,
  story:'Июнь 1945 года, Вольфсбург в британской зоне. Цеха разбиты, заказчик — британская армия, майор Хёрст выпросил заказ на 20 тысяч «Жуков». Впереди Нордхофф (1948), денежная реформа и первый вывоз.',
  goals:[{k:'outY',v:46154,sc:0.18,by:[1949,11],t:'46 тысяч машин за 1949 год — как в истории'},
         {k:'outY',v:81000,sc:0.18,by:[1950,11],t:'81 тысяча машин за 1950 год'},
         {k:'expY',v:4385,by:[1948,11],t:'4 тысячи машин на вывоз за 1948 год'}]},
 {id:'toyota49',n:7,hero:'toyoda',c:'jp',y:1949,m:11,name0:'Toyota BM',over:{cap:900,vol:1,kind:'truck'},dirs:['грузовики','кризис'],diff:3,yrs:6,min:70,
  story:'Декабрь 1949 года. «Линия Доджа» душит Японию: деньги дорогие, грузовики берут в рассрочку и не платят. Тоёту спасает заём 24 банков, но банки требуют сокращений — впереди стачка 1950 года. Летом — война в Корее и заказы армии США.',
  goals:[{k:'profitY',by:[1950,11],t:'Пережить кризис и вернуть прибыль к концу 1950 года'},
         {k:'outM',v:1000,by:[1950,11],t:'1 000 машин в месяц к концу 1950 года'},
         {k:'outM',v:3000,by:[1955,11],t:'3 000 машин в месяц к 1955 году — без иностранного партнёра'}]},
 {id:'mini59',n:9,hero:'austin',c:'uk',co:'БМК',y:1959,m:7,
  // проба №2: первая машина — Mini (решение автора). Было: цена малой серии (1 280 долларов), год без продаж, цех на 5 500 Mini в месяц до 1962 года — 85–117 тысяч в год.
  // Теперь — что было у БМК: дилеры двух сетей, «Остин» и «Моррис» (net — вся страна, оценка), имя концерна (rep 60, оценка), цена под выпуск цеха (sell)
  // и линии Mini в Лонгбридже и Каули по выпуску из истории: 19 749 машин за 1959 год, 116 677 — за 1960-й, 157 059 — за 1961-й, 216 087 — за 1962-й,
  // 236 713 — за 1963-й, 244 359 — за 1964-й (последняя очередь — по нему, с запасом на цель). cap — мощность завода в условных машинах; Mini — 0,68 такой машины
  over:{vol:1,net:1,rep:60,sell:1},build:[{y:1960,m:0,cap:6600},{y:1961,m:0,cap:8900},{y:1962,m:0,cap:14000}],dirs:['авто','кризис бензина'],diff:2,easy:1,yrs:8,min:80,
  story:'Август 1959 года. После Суэцкого кризиса бензин по талонам, улицы полны «пузырей» из Германии. Иссигонис сделал Mini: поперечный мотор, десять дюймов колёса, четыре места на трёх метрах. Вопрос — не продавать её себе в убыток.',
  goals:[{k:'modelY',v:216087,by:[1962,11],t:'Одна модель — 216 тысяч машин за год к 1962 году, как Mini'},
         {k:'modelCum',v:1000000,by:[1964,11],t:'Миллион машин одной модели к концу 1964 года'},
         {k:'noLossY',by:[1964,11],t:'Ни одного убыточного года до 1964-го'}]},
 {id:'gt40',n:12,hero:'ford',c:'us',co:'Форд Мотор',y:1964,m:3,over:{cap:120000,cash:500000000},race:{dept:4,car:'GT40',k:{'lemans-1965':0.92,'lemans-1966':1.35,'lemans-1967':1.06}},dirs:['гонки'],diff:2,yrs:4,min:60,
  story:'Апрель 1964 года. Феррари сорвал сделку с Фордом в последний день, и Генри Форд II решил побить его в Ле-Мане. В Британии строят GT40, в 1964 и 1965 годах все машины сошли.',
  goals:[{k:'win',keys:['lemans-1966'],by:[1966,5],t:'Победа в «24 часах Ле-Мана» 1966 года — как в истории'},
         {k:'win',keys:['lemans-1965'],by:[1965,5],t:'Победа в Ле-Мане уже в 1965 году'},
         {k:'winAll',keys:['lemans-1966','lemans-1967'],by:[1967,5],t:'Две победы подряд — 1966 и 1967'}]},
 {id:'vaz66',n:13,hero:'polyakov',c:'ru',name0:'ВАЗ-2101 «Жигули»',
  // очереди завода — по событиям паспорта: первые машины 19 апреля 1970 года и 21 530 за год; 100-тысячная — летом 1971-го, 500-тысячная — в декабре 1972-го,
  // миллионная — в декабре 1973-го, тогда же принят комплекс на 660 тысяч в год. Первая очередь стоит с января 1970-го в среднем за год (2 800 в месяц с запасом на первый план):
  // план года министерство даёт в январе по мощности этого дня — цех, открытый в апреле, в план 1970 года не попадал
  build:[{y:1969,m:11,cap:2800},{y:1971,m:0,cap:13000},{y:1972,m:0,cap:27500},{y:1973,m:0,cap:42000},{y:1973,m:11,cap:55000}],dirs:['плановая экономика','завод по лицензии'],diff:2,yrs:8,min:80,
  story:'Август 1966 года. Подписан договор с ФИАТом: под Тольятти встанет завод на 660 тысяч машин в год, модель — «Фиат-124», переделанный для русских дорог. План — первые машины к 1970 году.',
  goals:[{k:'outY',v:21530,by:[1970,11],t:'21 тысяча «Жигулей» за 1970 год — как в истории'},
         {k:'cum',v:1000000,by:[1973,5],t:'Миллион машин к лету 1973 года'},
         {k:'outY',v:660000,by:[1973,11],t:'Проектная мощность — 660 тысяч за 1973 год'}]},
 {id:'hyundai68',n:15,hero:'chung',c:'kr',dirs:['авто','вывоз'],diff:3,yrs:18,min:120,
  story:'1968 год, Ульсан. Хёндэ собирает Ford Cortina из комплектов; в Корее на всю страну около 60 тысяч машин. Чон Чжу Ён хочет свою машину — Pony — и вывоз в Канаду и США.',
  goals:[{k:'share',seg:'cars',v:43.6,sc:0.4,by:[1976,11],t:'44 % рынка Кореи к 1976 году — как с Pony'},
         {k:'cum',v:500000,sc:0.4,by:[1984,11],t:'500 тысяч машин к концу 1984 года'},
         {k:'mkY',mc:'us',v:168882,sc:0.4,by:[1986,11],t:'169 тысяч машин в США за 1986 год'}]},
 {id:'honda58',n:23,hero:'honda',c:'jp',y:1958,m:7,moto:1,over:{cap:2000},race:{dept:2},dirs:['мото','вывоз','гонки'],diff:2,yrs:3,min:50,
  story:'Август 1958 года. Хонда выпускает Super Cub — мотоцикл, который ведёт одной рукой разносчик лапши. В Америке покупают тяжёлые машины, мотоцикл там — для хулиганов. Впереди остров Мэн.',
  goals:[{k:'outY',v:564365,sc:0.6,by:[1960,11],t:'564 тысячи мотоциклов за 1960 год — как Super Cub'},
         {k:'mkM',mc:'us',v:1000,by:[1960,11],t:'1 000 мотоциклов в месяц в США к концу 1960 года'},
         {k:'win',keys:['mr|tt-1961'],by:[1961,5],t:'Победа на острове Мэн в 1961 году'}]},
 {id:'lambo63',n:10,hero:'lamborghini',c:'it',dirs:['спортивные','гонки'],diff:2,yrs:6,min:60,
  story:'Октябрь 1963 года, Сант-Агата-Болоньезе. Тракторный фабрикант Ферруччо Ламборгини поспорил с Энцо Феррари и строит свою спортивную марку. На Туринском салоне — 350 GTV; машина втрое дороже обычной спортивной.',
  goals:[{k:'outY',v:353,sc:0.45,by:[1968,11],t:'353 машины за 1968 год — как в истории'},
         {k:'cum',v:700,by:[1968,11],t:'700 машин к концу 1968 года'},
         {k:'outY',v:425,by:[1971,11],t:'425 машин за год к 1971 году'}]},
 {id:'tata54',n:16,hero:'tata',c:'in',dirs:['грузовики'],diff:2,yrs:11,min:90,
  story:'Октябрь 1954 года, Джамшедпур. TELCO подписала договор с Daimler-Benz: грузовик Tata-Mercedes собирают из комплектов, ввоз готовых машин в Индию закрывают. Покупатели — перевозчики, города и армия.',
  goals:[{k:'share',seg:'truck',v:70,sc:0.25,by:[1965,11],t:'70 % рынка грузовиков Индии к 1965 году — как в истории'},
         {k:'cum',v:100000,sc:0.5,by:[1964,11],t:'100 тысяч грузовиков к концу 1964 года'},
         {k:'outY',v:24000,sc:0.5,by:[1965,11],t:'24 тысячи грузовиков за 1965 год — вся мощность по лицензии'}]},
 {id:'rao56',n:17,hero:'rao',c:'cn',dirs:['грузовики','плановая экономика'],diff:2,yrs:4,min:50,
  story:'Июль 1956 года, Чанчунь. С конвейера Первого автозавода сошёл первый «Цзефан» CA10. Завод строили с советскими инженерами на 30 тысяч грузовиков в год; покупатель — государство, мерило — план.',
  goals:[{k:'outY',v:7904,by:[1957,11],t:'7 904 грузовика за 1957 год — как в истории'},
         {k:'cum',v:30000,by:[1960,11],t:'30 тысяч грузовиков к концу 1960 года'},
         {k:'outY',v:30000,by:[1959,11],t:'Проектная мощность — 30 тысяч за 1959 год'}]},
 {id:'bleriot09',n:25,hero:'bleriot',c:'fr',air:1,dirs:['авиа'],diff:1,easy:1,yrs:2,min:40,
  story:'1909 год. Луи Блерио разорён своими аэропланами — десять моделей и столько же аварий, но «Блерио XI» с мотором Анзани почти готов. Газета Daily Mail обещает тысячу фунтов за перелёт через Ла-Манш. После перелёта — сотня заказов за месяц и авианеделя в Реймсе.',
  goals:[{k:'cum',v:140,by:[1910,6],t:'140 аэропланов к июлю 1910 года — как в истории'},
         {k:'cum',v:250,by:[1910,11],t:'250 аэропланов к концу 1910 года'},
         {k:'noLoan',by:[1910,11],t:'Без кредита банка до конца 1910 года'}]}
];
// уровень выбирается перед сценарием (Р5, развилка 5) и виден на карточке; мерка баланса — по нему
let legDiff='normal';
function legById(id){return LEG80.find(x=>x.id===id)||null;}
function legP(L){return (typeof LEGP80!=='undefined'&&LEGP80[L.n])||null;}
function legWhen(L){const P=legP(L),y=L.y!=null?L.y:P&&P.y,m=L.m!=null?L.m:P?P.m:0;return `${COUNTRIES[L.c]?COUNTRIES[L.c].name:''} · ${MONTHS[m]||''} ${y}`;}
function legTitle(L){const P=legP(L);return (P&&P.title)||L.id;}
function legStars(n){return '★'.repeat(n)+'☆'.repeat(3-n);}
/* ---------- старт ---------- */
function legStart(id){const L=legById(id);if(!L){toast('Сценарий не найден');return false;}
  const B=typeof scenBackup==='function'?scenBackup():{ok:true,k:null};if(!B.ok){toast('Нет свободного слота для вашей партии — освободите один в «Загрузить»');return false;}
  legMake(L);G.pending=G.pending||[];G.pending.unshift(legBrief(L));
  if(typeof closeSheet==='function')closeSheet();if(typeof hideMainMenu==='function')hideMainMenu();tab='plant';shownCash=null;lastDate='';save();render();AU.lastY=null;
  toast(B.k?`Ваша партия — в слоте ${B.k}`:'Сценарий открыт');return true;}
// партия сценария: герой своего года; если год не героя — на время старта герою подставляется профиль марки этого дня
function legMake(L){const o=L.over||{},HS0=HERO_START[L.hero],y=L.y,m=L.m;let tmp=null;
  if(y!=null&&(!HS0||HS0.y!==y||(HS0.m||0)!==m)){tmp={y,m,kind:o.kind||(HS0&&HS0.kind),moto:L.moto?1:undefined,rep:HS0&&HS0.rep};if(o.vol&&typeof heroBrand==='function'&&heroBrand(L.hero))tmp.vol=1;else tmp.cap=o.cap;if(o.cash)tmp.cash=o.cash;}
  if(tmp)HERO_START[L.hero]=tmp;
  try{if(L.air)newAirGame(L.hero,L.c,L.co,legDiff,'');else if(L.moto)newMotoGame(L.hero,L.c,L.co||PIONEERS[L.hero].co,legDiff,'');else newGame(L.hero,L.c,L.co||PIONEERS[L.hero].co,legDiff,'',y!=null&&!HS0&&L.hero==='custom'?{y0:y,m0:m}:undefined);}
  finally{if(tmp){if(HS0)HERO_START[L.hero]=HS0;else delete HERO_START[L.hero];}}
  const s=G;if(L.air&&y!=null){s.y=y;s.m=m;s.airStart=y+m/12;}if(L.moto&&o.cap){s.cap=o.cap;s.workers=Math.max(s.workers,Math.round(o.cap*0.6));s.wh=Math.max(s.wh||0,Math.round(o.cap*0.5));s.cash=Math.max(s.cash,Math.round(o.cap*600*cpi(s)));
    try{legMotoPlant(s,o);}catch(e){errQuiet(e);}}
  if(!L.moto&&!L.air&&o.cap){try{const e=capEff(s);if(e>0&&Math.abs(e-o.cap)/o.cap>0.15){const k=o.cap/e;s.cap=Math.max(1,s.cap*k);s.workers=Math.max(6,Math.round(s.workers*k));s.wh=Math.max(12,Math.round((s.wh||12)*k));}}catch(e){errQuiet(e);}}
  if(o.run&&!L.moto&&!L.air){try{legRunBrand(s,o);}catch(e){errQuiet(e);}}
  if(o.w2pre)s.w2pre=[o.w2pre,1];
  if(o.cash)s.cash=Math.max(s.cash,o.cash);
  // СССР после 1931 года: завод государственный — плановая экономика (11p-plan80.js), как у советского героя после национализации
  if(L.c==='ru'&&s.y>=1931&&!s.soviet){s.soviet={t:mi(s),sub:0,c:'ru',peace:1};s.loan=0;}
  // стройка по истории (build): цеха, которые в этот день уже строятся, входят в строй в свой месяц; cap — мощность завода после очереди, машин в месяц.
  // У ВАЗа 1966 года без этого был цех на 69 машин в месяц до конца сценария (920 машин в год при цели 21 530): завода в Тольятти в партии не было
  if(L.build&&!L.moto&&!L.air){try{const k=capEff(s)/Math.max(1,s.cap);let have=s.cap;for(const b of L.build){const mo=b.y*12+b.m-(s.y*12+s.m),u=Math.round(b.cap/k-have);if(mo>0&&u>0){s.capBuild.push({units:u,left:mo,t:mo});have+=u;}}}catch(e){errQuiet(e);}}
  // заказы по истории на старте (у «Фольксвагена» 1945 года — 20 тысяч «Жуков» британской армии)
  for(const q of L.orders||[]){const md=s.models.find(m=>m.status==='prod')||s.models[0];if(!md)break;s.orders=s.orders||[];s.orders.push({id:'leg-'+L.id,md:md.id,n:q.n,left:q.n,price:Math.round(md.price*q.k/10)*10,due:mi(s)+q.mo,who:q.who,start:mi(s)});}
  // 0.80 (проверка в BrowserStack, 12 декабря): первая машина сценария — его легенда (у «Форда» 1908 года — Model T, а не «Тип 1»:
  // по правилу старта легенда берётся, только если все её узлы уже есть — Model T вышла в октябре, сценарий — в сентябре)
  if(L.legend){try{const LG=legendsOf(s).find(x=>x.id===L.legend)||(LEGENDS[L.hero]||[]).find(x=>x.id===L.legend)||Object.values(LEGENDS).flat().find(x=>x&&x.id===L.legend),md=s.models[0];if(LG&&md){Object.assign(md,{name:LG.name,e:LG.d.e,g:LG.d.g,c:LG.d.c,k:LG.d.k,b:LG.d.b,w:LG.d.w,legend:LG.id});if(LG.d.t)md.t=LG.d.t;
    s.legends=s.legends||{};s.legends[LG.id]={y:s.y,m:s.m,start:1};try{md.price=startPrice(s,md,true);}catch(e){errQuiet(e);}}}catch(e){errQuiet(e);}}
  // проба №2: марка сценария — не своя марка героя (over.brand: «Шевроле» у Дюранта): модели его будущих марок (Durant Motors 1921–1922)
  // в разработку не ставим — у «Шевроле» 1921 года их не было, а помощник тратил на них кассу
  if(o.brand)s.models=s.models.filter(m=>!(m.hist80&&m.status==='dev'));
  // проба №2: историческая первая машина и то, что было у марки в этот день (сеть дилеров, имя, второй товар в каталоге) — legHist ниже
  if(!L.moto&&!L.air&&(o.net||o.rep||o.eq||o.sell||L.also)){try{legHist(s,L,o);}catch(e){errQuiet(e);}}
  if(L.name0&&s.models[0])s.models[0].name=L.name0;   // имя первой машины по истории (Mini 1959 — Austin Seven 850; ВАЗ — «Жигули»; Тоёда 1949 — грузовик BM)
  // марка в этот день уже продала тысячи машин: заметки «Сотая машина», «Тысячная…» не к месту (ms0 — сколько вех уже позади)
  // главы фильма героя, которые в истории были раньше дня сценария (у «Форда» 1908 года — сарай 1896 года, первые машины 1899-го, гонка 1901-го),
  // считаются просмотренными: фильм идёт со дня сценария (находка проверки в BrowserStack, 12 декабря)
  if(y!=null){try{const A=(typeof SAGA!=='undefined'&&SAGA[L.hero])||[],S=s.saga=s.saga||{seen:[],pick:{}};S.seen=S.seen||[];A.forEach(c=>{if(c.y!=null&&c.y<y&&!S.seen.includes(c.id))S.seen.push(c.id);});}catch(e){errQuiet(e);}}
  {const ms0=L.ms0!=null?L.ms0:(o.run||(HS0&&HS0.y!=null&&y!=null&&y-HS0.y>=3))?3:0;if(ms0)s.ms=Math.max(s.ms||0,ms0);}   // марка, работающая не первый год (o.run или старт героя на три года раньше), — без «сотой машины»
  s.leg={id:L.id,st:[0,0,0],at:[null,null,null],acc:{y:{},m:{},rv:{},mk:{},ex:{},md:{},cum:0,pr:{}},t0:s.y*12+s.m};
  try{legRaceStart(s,L);}catch(e){errQuiet(e);}
  try{if(typeof introPapers==='function'&&!L.moto)introPapers(s);}catch(e){errQuiet(e);}
  try{racerBrandLink();}catch(_){errQuiet(_);}
  return s;}
/* ---------- работающая марка (over.run): герой принимает завод на ходу ----------
   Старт с over.cap шёл как у новой фирмы: марку дома не знают, касса — «обычная для года» (у «Шевроле» 1921 года — 156 тысяч долларов при
   цехе на 5 200 машин в месяц и постоянных расходах 200–300 тысяч в месяц): продаж 30–40 машин в месяц, банкротство в 1923 году.
   Теперь, как у героя с работающим заводом (vol в 10h-start60.js): марку дома знают, слава — VOL_REP, касса — не меньше оборотной
   (startCashEst: три месяца выпуска по себестоимости, с рассрочкой — шесть), дилеров — по кассе и цеху, цена — выгодная при выпуске на мощность. */
function legRunBrand(s,o){const md=s.models.find(m=>m.status==='prod')||s.models[0];s.aw=s.aw||{};s.aw[s.country]=1;s.rep=Math.max(s.rep||0,VOL_REP);
  // марка сценария — своя (over.brand): её нет среди соперников, как у героя со своей маркой. Без этого «Шевроле» игрока спорил на рынке
  // с историческим «Шевроле» из таблицы соперников (76 тысяч машин в 1921 году, миллион в 1927-м)
  if(o.brand){const i=(COMPS[s.country]||[]).findIndex(x=>x.n===o.brand);if(i>=0)s.brandRef={c:s.country,i,n:o.brand,pk:null,t:mi(s),price:0,leg:1};}
  // over.fit: первая модель — самая выгодная машина своего года из узлов, что уже продаются (startDesign — как у нового героя с 1915 года:
  // народный класс держат миллионные заводы, и «Модель 490» с себестоимостью 565 долларов при цене класса 650 давала 40–90 продаж в месяц);
  // у рабочих — год опыта на этой машине (как у завода, принятого на ходу: HERO_START.run).
  // Замер: у «Шевроле» 1921 года расчёт выбирает развозной фургон — с ним помощник даёт 58 тысяч машин за 1921 год (в истории 61,7 тысячи)
  // и 195 тысяч за 1927-й; с легковой машиной среднего класса завод у помощника глохнет к 1924 году.
  if(o.fit&&md){const R=startDesign(s,null);if(R){const d=R.d;Object.assign(md,{e:d.e,g:d.g,c:d.c,k:d.k,b:d.b,t:d.t||KIND_TRIM[R.kind]||'t1',w:d.w});delete md.legend;if(START_NAME[R.kind])md.name=START_NAME[R.kind];startFit80(s,md,null);}}
  if(md){md.vol=Math.max(1,Math.round(capEff(s)/Math.max(0.2,complexity(md))));if(o.fit)md.made=Math.round(md.vol*12);s.cash=Math.max(s.cash,Math.round(startCashEst(s,md)*bn('cash')*DIF().cash/1000)*1000);md.price=startPrice(s,md,true);}
  s.dealers[s.country]=Math.max(s.dealers[s.country]||1,startDealers(s,s.country));}
/* ---------- исторический старт с первой машиной-легендой (проба №2: chev21, mini59) ----------
   over.net — сеть дилеров дома, доля от нужного стране (dealerNeed); over.rep — слава марки на старте; over.eq — оснащение первой машины
   по обычаю года (eqAuto: у легенды его нет вовсе); over.sell — цена первой машины, при которой спрос равен выпуску цеха (но не ниже
   себестоимости с наценкой): startPrice для легенды с себестоимостью выше цены класса ставил цену малой серии (Mini — 1 280 долларов
   при цене класса 880: 470 продаж в месяц при цехе на 5 500, год убытков до первой правки цены).
   L.also — что ещё стояло в каталоге марки в этот день: [{name,kind,same,sh}] — готовая к выпуску вторая модель (kind — вид для подбора
   узлов, same — узлы от первой машины, как у HERO_START.next; sh — доля цеха под неё на старте). */
function legSellPrice(s,md,vol){const lo=Math.ceil(unitCost(md,s)*1.04/(1-dMargin(s))/10)*10;let a=lo,b=Math.max(lo,Math.round(refPrice(md,s)*2/10)*10);
  if(demandAt(md,s,a)<=vol)return a;for(let i=0;i<24&&b-a>10;i++){const p=(a+b)/2;if(demandAt(md,s,p)>vol)a=p;else b=p;}return Math.round(a/10)*10;}
function legHist(s,L,o){const md=s.models[0],c=s.country;
  if(o.rep)s.rep=Math.max(s.rep||0,o.rep);
  if(o.net)s.dealers[c]=Math.max(s.dealers[c]||0,Math.round(dealerNeed(c,s)*o.net));
  if(o.eq&&md){try{md.eq=eqAuto(md,segOf(md),s);}catch(e){errQuiet(e);md.eq=md.eq||[];}}
  const full=md?capEff(s)/Math.max(0.2,complexity(md)):0;let sh=0;
  for(const N of L.also||[]){const d=autoDesign(N.kind,s);if(!d)continue;
    const m={id:s.nextId++,name:N.name,e:d.e,g:d.g,c:d.c,k:d.k,b:d.b,t:d.t,w:d.w,eq:d.eq||[],paint:PAINTS[s.models.length%PAINTS.length].id,price:0,plan:'auto',status:'prod',devLeft:0,launched:mi(s),
      stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:N.made||0,fc:0,vol:0};
    if(md)String(N.same||'').split('').forEach(q=>{if(md[q]){const T=Object.assign({},m,{[q]:md[q]});try{if(carStats(T,0,s.y))m[q]=md[q];}catch(_){errQuiet(_);}}});
    try{m.eq=eqAuto(m,segOf(m),s);}catch(_){errQuiet(_);}
    m.vol=Math.max(1,Math.round(capEff(s)*(N.sh||0.3)/Math.max(0.2,complexity(m))));sh+=N.sh||0.3;s.models.push(m);
    try{m.price=o.sell?legSellPrice(s,m,m.vol):startPrice(s,m,true);}catch(e){errQuiet(e);m.price=Math.round(refPrice(m,s)/10)*10;}}
  if(md&&sh>0)md.vol=Math.max(1,Math.round(full*Math.max(0.1,1-sh)));
  if(o.sell&&md){try{md.price=legSellPrice(s,md,md.vol||full);}catch(e){errQuiet(e);}}}
/* ---------- мотозавод сценария: работающая марка своего года, а не мастерская 1895-го ----------
   newMotoGame открывает мастерскую без заводской техники, с одним агентом и ценой штучной сборки: «Хонда» 1958 года с цехом на 2 000 мест
   продавала четыре Super Cub в месяц по 350 долларов при цене класса 156. Теперь у завода сценария — оборудование для мотоциклов и
   заводская техника своего года (как у большого завода героя, startTech), мощность по паспорту (тот же пересчёт через capEff, что у
   автозавода), марку дома знают, дилеров — как у героя с работающим заводом, цена первой модели — выгодная при выпуске на всю мощность. */
function legMotoPlant(s,o){s.lines=s.lines||{};let lv=1;for(let i=2;i<=MSHOP_MAX;i++)if(MSHOP_LV[i].y<=s.y)lv=i;s.lines.moto=Math.max(motoLv(s),lv);
  startTech(s,s.y,true);
  const e=capEff(s);if(e>0&&Math.abs(e-o.cap)/o.cap>0.15)s.cap=Math.max(1,s.cap*o.cap/e);
  s.plantVal=s.cap*capUnitCost(s);s.aw=s.aw||{};s.aw[s.country]=1;s.rep=Math.max(s.rep||0,VOL_REP);
  const md=s.models[0];if(md){
    // узлы первой модели — самые выгодные для её класса из тех, что уже продаются (кнопка «Самая прибыльная»; мотор и кузов легенды остаются):
    // Super Cub из каталога легенд стоил заводу 190 долларов при цене класса 155 — «мотоцикл для разносчика лапши» не продавался
    try{const k=segOf(md),d=autoDesign(k,s,null,{cap:true});if(d&&d.e===md.e&&d.b===md.b){const t={...md,g:d.g,c:d.c,k:d.k,w:d.w};t.vol=md.vol=Math.max(1,Math.round(capEff(s)/Math.max(0.01,complexity(t))));if(unitCost(t,s)<unitCost(md,s))Object.assign(md,{g:d.g,c:d.c,k:d.k,w:d.w});}}catch(e){errQuiet(e);}
    md.vol=Math.max(1,Math.round(mcapUnits(s)));md.price=startPrice(s,md,true);
    s.workers=Math.max(6,Math.ceil(hoursPerCar(md,s)*md.vol*START_STAFF_K/hoursPerWorker(s)));}
  s.dealers[s.country]=Math.max(s.dealers[s.country]||1,startDealers(s,s.country));}
/* ---------- сценарий с гоночной целью (race): марка в этот день уже гоняется ----------
   Без этого цель «победить в гонке» не бралась вовсе: у партии не было ни гоночного отдела, ни гоночной машины, заявки никто не подавал,
   а в Ле-Ман американскую марку без дилеров во Франции не пускали (raceEligible). Теперь на старте: гоночный отдел ступени race.dept,
   лучшая гоночная машина из деталей этого дня (у «Форда» 1964 года — готовый GT40), отдел ведёт помощник (44x-rhelper80.js: заявки,
   пилоты; выключается в «Команде»), годовой бюджет гонок — сотая часть оборота завода, а в гонки из цели марку допускают без дилеров в стране. */
function legRaceDesign(s){let md=autoDesign('sport',s);const U=k=>unlockedP(PART_CATS.find(c=>c.k===k).arr(),s,false),rk=t=>{try{return rankOf(t,2,s.y);}catch(_){return 0;}};
  const cs=U('c').slice().sort((a,b)=>chassisMax(b,md)-chassisMax(a,md))[0];if(cs)md={...md,c:cs.id};
  const es=U('e').filter(e=>!overpower({...md,e:e.id})).sort((a,b)=>b.hp-a.hp)[0];if(es)md={...md,e:es.id};
  ['w','k','g','b'].forEach(k=>{let best=md,bv=rk(md);U(k).forEach(x=>{if(k==='b'&&!kindBodyOk('sport',x))return;const t={...md,[k]:x.id};if(overpower(t))return;const v=rk(t);if(v>bv*1.002){bv=v;best=t;}});md=best;});
  return md;}
function legRaceCarAdd(s,d,name){const m={...d,id:s.nextId++,name,paint:'#1d3f8f',plan:'auto',status:'prod',devLeft:0,launched:mi(s),stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:0,fc:0,legRace:1};
  m.price=Math.round(refPrice(m,s)/10)*10;s.models.push(m);return m;}
function legRaceStart(s,L){const R=L.race;if(!R)return;s.rdept=Math.max(s.rdept||0,R.dept||1);
  if(typeof rhSet80==='function')rhSet80(s,L.moto?'moto':'car',1);
  if(!L.moto){s.tm=s.tm||{};let rev=0;try{const md=s.models.find(m=>m.status==='prod');rev=md?capEff(s)*12*md.price:0;}catch(e){errQuiet(e);}
    s.tm.cap=Math.max(s.tm.cap||0,raceAutoCapDef(s),Math.round(rev*0.01/1000)*1000);
    if(R.car)legRaceCarAdd(s,legRaceDesign(s),R.car);}}
function legRaceOf(s){const L=s&&s.leg&&!s.leg.done&&legById(s.leg.id);return L&&L.race?L:null;}
function legGoalRace(L,key){return L.goals.some(g=>g.keys&&g.keys.includes(key));}
// в гонку из цели сценария марку допускают и без дилеров в стране гонки
{const f0=raceEligible;raceEligible=function(r,s){if(f0(r,s))return true;try{const L=legRaceOf(s);return !!(L&&legGoalRace(L,r.key));}catch(_){return false;}};}
// заводская программа (race.k): в гонках из цели машина марки сильнее расчётной — как у команды, которая в истории эту гонку выиграла
// (у соперников это histWinnerTeam, ×1,12; когда исторический победитель — сам игрок, эта прибавка не доставалась никому)
{const f0=mgrPerf;mgrPerf=function(s,rc){const v=f0.apply(this,arguments);try{const L=legRaceOf(s);if(L&&L.race.k&&rc&&L.race.k[rc.key])return v*L.race.k[rc.key];}catch(_){errQuiet(_);}return v;};}
// заявка в гонку из цели не срывается из-за пустой кассы в этот месяц (помощник завода держит кассу около нуля): отдел берёт ссуду
// в пределах своего годового бюджета гонок — на три машины
function legRaceCash(s){const L=legRaceOf(s);if(!L||L.moto||!raceAutoOn(s))return;
  const rc=RACES.find(r=>r.y===s.y&&r.m===s.m&&legGoalRace(L,r.key)&&s.raceDone[r.key]===undefined);if(!rc)return;
  const md=mgrCarsFor(s,rc).sort((a,b)=>raceRank(b,rc)-raceRank(a,rc))[0];if(!md)return;
  const need=Math.min(raceAutoLeft(s),entryCost(rc,{drv:(s.drivers||[])[0]||'',car:md.id,prep:2},s).total*10);
  if(s.cash>=need||!loanOpen(s))return;const n=Math.ceil((need-s.cash)/1000)*1000;s.loan=(s.loan||0)+n;s.cash+=n;
  addLog(`Гоночный отдел взял в банке ${money(n)} на заявку: «${rc.name}».`,'');}
{const f0=raceAutoMonth;raceAutoMonth=function(s){try{legRaceCash(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// бриф — первая газета партии: история, цель и три звезды, срок, что есть на старте
function legBrief(L){const P=legP(L),s=G,g=L.goals;
  const have=`касса ${money(s.cash)}, мощность ${fmtN(Math.round(s.cap))} в месяц, рабочих ${fmtN(s.workers)}`.replace(/\.$/,"");
  const text=`${L.story}\nЦель. ★ ${legGoalT(g[0])}. ★★ ${legGoalT(g[1])}. ★★★ ${legGoalT(g[2])}.\nНа старте: ${have}. Звёзды считаются сами; ход цели — на «Заводе» и в «Империи».`;
  return {title:legTitle(L),deck:legWhen(L),text,img:'',imgCap:'',kicker:'Легендарный сценарий · '+((DIFFS[s.diff]||{}).name||''),carId:null,airId:null,noArt:1,mark:0,own:1,carOpt:null,caption:'',hist:'',histCap:'',paper:true,choices:[['К партии','ok']],cel:null};}
/* ---------- счёт ---------- */
function legNow(s){return s.y*12+s.m;}
function legByI(g){return g.by[0]*12+g.by[1];}
// после хода: s.m уже следующий месяц; s.last — итог прошедшего
function leg80Month(s){if(!s||!s.leg||s.leg.done)return;const L=legById(s.leg.id);if(!L)return;const A=s.leg.acc,r=s.last||{};
  const pi=legNow(s)-1,py=Math.floor(pi/12);
  const am=(s.air&&s.air.made)||0,amd=Math.max(0,am-(A.am!=null?A.am:am));A.am=am;if((s.loan||0)>0)A.loan=1;
  const made=(r.made||0)+(r.mmade||0)+amd;A.y[py]=(A.y[py]||0)+made;A.m[pi]=made;A.cum=(A.cum||0)+made;A.pr[py]=(A.pr[py]||0)+(r.profit||0);
  if(r.mk){let ex=0;for(const c in r.mk){const x=r.mk[c];if(!x)continue;const n=(x.sold||0)+(x.msold||0);if(c!==s.country)ex+=n;A.mk[c+'|'+py]=(A.mk[c+'|'+py]||0)+n;A.mk[c+'|m'+pi]=n;}A.ex[py]=(A.ex[py]||0)+ex;}
  // доля дома по видам — для целей «доля рынка грузовиков» и «доля рынка легковых» (g.seg): свои продажи и размер сегментов за месяц
  {const H=r.mk&&r.mk[s.country],S=H&&H.segs;if(S){const t=[0,0],c=[0,0];for(const k in S){const x=S[k],q=k==='truck'?t:c;q[0]+=x.you||0;q[1]+=x.size||0;}(A.sg=A.sg||[]).push([t[0],t[1],c[0],c[1]]);if(A.sg.length>12)A.sg.shift();}}
  for(const md of s.models||[]){const k=String(md.id),d=A.md[k]||(A.md[k]={y:{},m0:md.made||0});d.y[py]=(d.y[py]||0)+(md.lastMade||0);}
  const C=(s.comps&&s.comps[s.country])||[];for(const c of C){if(!c||!c.name)continue;A.rv[c.name+'|'+py]=(A.rv[c.name+'|'+py]||0)+(c.last||0);}
  // события по истории из паспорта — заметкой в журнале в свой месяц
  const P=legP(L);if(P)for(const e of P.events||[])if(e.y===py&&(e.m==null?pi%12===0:e.m===pi%12))addLog(`По истории: ${e.t}`,'');
  L.goals.forEach((g,i)=>{if(s.leg.st[i])return;const ok=legCheck(s,g,pi);if(ok){s.leg.st[i]=1;s.leg.at[i]=pi;addLog(`Сценарий: ${'★'.repeat(i+1)} взята — ${legGoalT(g)}.`,'good');}
    else if(pi>=legByI(g))s.leg.st[i]=-1;});
  if(s.leg.st.every(x=>x)||pi>=Math.max(...L.goals.map(legByI))||s.over)legFinish(s);}
// порог цели в масштабе игры: g.sc — доля исторического числа (legV); текст цели остаётся историческим, полоска и бриф называют оба числа
// доля сегмента дома за последние 12 месяцев, %: seg 'truck' — грузовики, 'cars' — легковые (раньше цель «70 % рынка грузовиков» считалась
// по всему рынку страны, где грузовики — меньше половины)
function legSegShare(A,seg){const i=seg==='truck'?0:2;let a=0,b=0;for(const x of A.sg||[]){a+=x[i];b+=x[i+1];}return b>0?a/b*100:0;}
function legV(g){return g.sc?(g.k==='share'?+(g.v*g.sc).toFixed(1):Math.round(g.v*g.sc)):g.v;}
function legGoalT(g){return !g.sc?g.t:g.k==='beat'?`${g.t} (в масштабе игры — больше ${Math.round(g.sc*100)} % его выпуска)`:`${g.t} (в масштабе игры — ${g.k==='share'?String(legV(g)).replace('.',',')+' %':fmtN(legV(g))})`;}
function legCheck(s,g,pi){const A=s.leg.acc,py=Math.floor(pi/12),y0=Math.floor(s.leg.t0/12),V=legV(g);
  switch(g.k){
   case 'outY':return Object.keys(A.y).some(y=>+y<=g.by[0]&&A.y[y]>=V);
   case 'cum':return A.cum>=V;
   case 'outM':return (A.m[pi]||0)>=V;
   case 'share':{if(g.seg)return (A.sg||[]).length>=6&&legSegShare(A,g.seg)>=V;const H=((s.hist&&s.hist.share)||[]).slice(-12);return H.length>=6&&H.reduce((a,b)=>a+b,0)/H.length>=V;}
   case 'profitY':return Object.keys(A.pr).some(y=>+y<py&&+y>=y0&&A.pr[y]>0)||(pi%12===11&&(A.pr[py]||0)>0);
   case 'noLossY':{if(pi<legByI(g))return false;for(let y=y0+1;y<=g.by[0];y++)if((A.pr[y]||0)<=0)return false;return true;}
   case 'beat':{if(pi%12!==11)return false;const me=A.y[py]||0;let rv=0;for(const k in A.rv)if(k.startsWith(g.rv)&&k.endsWith('|'+py))rv=Math.max(rv,A.rv[k]);return me>0&&me>rv*(g.sc||1);}
   case 'win':return (s.raceLog||[]).some(e=>e.place===1&&g.keys.includes(String(e.key).split('~')[0]));
   case 'winAll':return g.keys.every(k=>(s.raceLog||[]).some(e=>e.place===1&&e.key===k));
   case 'modelY':return Object.values(A.md).some(d=>Object.keys(d.y).some(y=>d.y[y]>=V));
   case 'modelCum':return Object.values(A.md).some(d=>Object.values(d.y).reduce((a,b)=>a+b,0)>=V);
   case 'mkY':return Object.keys(A.mk).some(k=>{const p=k.split('|');return p[0]===g.mc&&!p[1].startsWith('m')&&A.mk[k]>=V;});
   case 'mkM':return (A.mk[g.mc+'|m'+pi]||0)>=V;
   case 'expY':return Object.keys(A.ex).some(y=>A.ex[y]>=V);
   case 'noLoan':return pi>=legByI(g)&&!A.loan;}
  return false;}
// ход цели: сколько из нужного уже есть (0–1) — для полоски
function legProg(s,g){const A=s.leg.acc,pi=legNow(s)-1,V=legV(g);
  switch(g.k){case 'outY':return Math.max(0,...Object.values(A.y))/V;case 'cum':return A.cum/V;case 'outM':return Math.max(0,...Object.values(A.m))/V;
   case 'share':{if(g.seg)return legSegShare(A,g.seg)/V;const H=((s.hist&&s.hist.share)||[]).slice(-12);return H.length?H.reduce((a,b)=>a+b,0)/H.length/V:0;}
   case 'modelY':return Math.max(0,...Object.values(A.md).map(d=>Math.max(0,...Object.values(d.y))))/V;
   case 'modelCum':return Math.max(0,...Object.values(A.md).map(d=>Object.values(d.y).reduce((a,b)=>a+b,0)))/V;
   case 'expY':return Math.max(0,...Object.values(A.ex))/V;
   case 'mkY':return Math.max(0,...Object.keys(A.mk).filter(k=>k.startsWith(g.mc+'|')&&!k.split('|')[1].startsWith('m')).map(k=>A.mk[k]))/V;
   case 'mkM':return Math.max(0,...Object.keys(A.mk).filter(k=>k.startsWith(g.mc+'|m')).map(k=>A.mk[k]))/V;}
  return null;}
function legStarN(s){return s.leg?s.leg.st.filter(x=>x===1).length:0;}
/* ---------- полоска цели: «Завод» и «Империя» ---------- */
function legBarHTML(s){if(!s||!s.leg)return '';const L=legById(s.leg.id);if(!L)return '';
  const rows=L.goals.map((g,i)=>{const st=s.leg.st[i],p=st===1?1:legProg(s,g),end=g.by[0]+'.'+String(g.by[1]+1).padStart(2,'0');
    return `<div style="margin-top:6px"><div class="row small"><span>${'★'.repeat(i+1)} ${esc(legGoalT(g))}</span><span class="mo">${st===1?'взята':st===-1?'упущена':'до '+end}</span></div>
      ${p!=null&&st!==-1?`<div class="bar" style="height:4px;background:var(--line);border-radius:2px;margin-top:3px"><i style="display:block;height:4px;width:${Math.round(clamp(p,0,1)*100)}%;background:var(--brass);border-radius:2px"></i></div>`:''}</div>`;}).join('');
  return `<div class="card" style="outline:1px solid var(--brass)"><div class="row"><div><div class="label">Легендарный сценарий · ${esc(legWhen(L))} · ${esc((DIFFS[s.diff]||{}).name||'')}</div><h3 style="margin-top:2px">${esc(legTitle(L))} <span class="mo">${legStars(legStarN(s))}</span></h3></div>
    <button class="btn sm" data-act="legPass" data-id="${L.id}">Паспорт</button></div>${rows}
    ${s.leg.done?`<div class="btns" style="margin-top:8px"><button class="btn sm" data-act="legEnd">Итог сценария</button></div>`:`<p class="small muted" style="margin-top:6px">${esc(legTip(s,L))}</p>`}</div>`;}
// подсказка помощника по ближайшей невзятой цели
function legTip(s,L){const i=s.leg.st.findIndex(x=>x===0);if(i<0)return '';const g=L.goals[i];
  const T={outY:'Нужен выпуск: стройте цех, нанимайте рабочих, держите склад пустым — цена чуть ниже соседей.',cum:'Нужен выпуск: цех и рабочие, одна модель на потоке дешевле нескольких.',outM:'Нужен выпуск в месяц: цех, рабочие, станки.',
    share:'Доля дома: цена ниже соседей, дилеры по всей стране, реклама.',noLoan:'Без кредита: стройте на свои, держите кассу в плюсе.',profitY:'Прибыль: не стройте лишнего, держите цену выше себестоимости, сократите склад.',noLossY:'Без убытков: цена выше себестоимости и осторожные стройки.',
    beat:'Обогнать соперника: выпуск и дилеры, новая модель раньше его.',win:'Гонка: заявите лучшую машину и пилота, подготовьте машину в КБ.',winAll:'Гонки: заявляйтесь каждый год, машину улучшайте в КБ.',
    modelY:'Одна модель на потоке: держите её дешёвой и свежей.',modelCum:'Одна модель много лет: обновляйте её, не заменяя.',mkY:'Вывоз: дилеры и импортёр в стране, цена под её рынок.',mkM:'Вывоз: дилеры и импортёр в стране, цена под её рынок.',expY:'Вывоз: дилеры за границей и импортёры.'};
  return 'Помощник: '+(T[g.k]||'');}
/* ---------- итог: «Как было на самом деле» ---------- */
function legFinish(s){if(s.leg.done)return;s.leg.done=1;s.leg.end=legNow(s)-1;const L=legById(s.leg.id),n=legStarN(s);
  try{fameAdd({company:s.company,pioneer:s.pioneer,country:s.country,diff:s.diff,score:n*1000,place:1,title:`Сценарий «${legTitle(L)}» ${legStars(n)}`,year:s.y,from:gameStartY(s),sold:totalSold(s),bankrupt:!!bustOf(s),leg:L.id,stars:n,name:fameName80()});}catch(e){errQuiet(e);}
  addLog(`Сценарий «${legTitle(L)}» окончен: ${legStars(n)}. Итог — в «Империи».`,n?'good':'');s.leg.show=1;}
function fameName80(){try{return (localStorage.getItem(SAVE_PREFIX+'player')||'').slice(0,40);}catch(_){return '';}}
function legEndHTML(s){const L=legById(s.leg.id),P=legP(L),n=legStarN(s),A=s.leg.acc;
  const mine=L.goals.map((g,i)=>`<li>${'★'.repeat(i+1)} ${esc(legGoalT(g))} — <b>${s.leg.st[i]===1?'взята '+legDate(s.leg.at[i]):'нет'}</b></li>`).join('');
  const real=P?(P.real||[]).map(r=>`<li>${esc(r.t)}${r.src?` <a class="mo" href="${esc(r.src)}" target="_blank" rel="noopener">источник</a>`:''}</li>`).join(''):'';
  const ys=Object.keys(A.y).sort();
  return `<div class="row"><h2>Как было на самом деле</h2>${X}</div>
   <p class="small muted" style="margin-top:4px">${esc(legTitle(L))} · ${esc(legWhen(L))}</p>
   <div class="card" style="margin-top:10px"><div class="label">Ваш итог · ${legStars(n)}</div><ul class="small" style="margin:6px 0 0 18px">${mine}</ul>
    ${ys.length?`<p class="small" style="margin-top:6px">Выпуск по годам: ${ys.map(y=>y+' — '+fmtN(A.y[y])).join(', ')}.</p>`:''}</div>
   <div class="card" style="margin-top:10px"><div class="label">В истории</div><ul class="small" style="margin:6px 0 0 18px">${real}</ul></div>
   <div class="btns" style="margin-top:10px"><button class="btn sm primary" data-act="legGoOn">Играть дальше</button><button class="btn sm" data-act="legOpen">Другой сценарий</button></div>`;}
function legDate(pi){return pi==null?'':`${MONTHS[pi%12]} ${Math.floor(pi/12)}`;}
/* ---------- меню: список и паспорт ---------- */
function legCardHTML(L){const P=legP(L),h=PIONEERS[L.hero],pic=L.hero!=='custom'&&h&&typeof portraitHTML==='function'?portraitHTML(L.hero):'';
  return `<div class="race-item" style="margin-top:10px"><div class="row" style="align-items:flex-start;gap:10px">${pic?`<div style="width:56px;flex:none">${pic}</div>`:''}
    <div style="flex:1"><span class="mo">${esc(legWhen(L))} · ${esc(L.co||(h&&h.co)||'')}${L.easy?' · для начала':''} · уровень: ${esc((DIFFS[legDiff]||{}).name||'')}</span><h3 style="margin-top:2px">${esc(legTitle(L))}</h3>
    <div class="small muted" style="margin-top:2px">${L.dirs.map(esc).join(' · ')} · сложность ${'●'.repeat(L.diff)}${'○'.repeat(3-L.diff)} · ${L.yrs} ${L.yrs<5?'года':'лет'}, около ${L.min} ${word82(L.min,'минут','g')}</div></div></div>
    <p class="small" style="margin-top:6px">${esc(L.story)}</p><p class="small" style="margin-top:4px"><b>Цель:</b> ${esc(legGoalT(L.goals[0]))}.</p>
    <div class="btns" style="margin-top:6px"><button class="btn sm primary" data-act="legGo" data-id="${L.id}">Играть</button><button class="btn sm" data-act="legPass" data-id="${L.id}">Паспорт</button></div></div>`;}
function openLeg(){const easy=LEG80.filter(L=>L.easy),rest=LEG80.filter(L=>!L.easy);
  openSheet(`<div class="row"><h2>Легендарные сценарии</h2>${G?X:'<button class="iconbtn" data-act="toMenu" aria-label="Назад">×</button>'}</div>
   <p class="small muted" style="margin-top:6px">Поворотные моменты истории моторов: вы — марка в тот самый день. Цель «как в истории» и три звезды; в конце — как было на самом деле. Ваша партия перед стартом сохранится в свободный слот.</p>
   <div class="label" style="margin-top:12px">Уровень</div><div class="btns" style="margin-top:4px;flex-wrap:wrap">${Object.keys(DIFFS).map(k=>`<button class="btn sm ${k===legDiff?'primary':''}" data-act="legDiff" data-v="${k}">${esc(DIFFS[k].name)}</button>`).join('')}</div>
   <p class="small muted" style="margin-top:4px">${esc(legDiffNote(legDiff))}</p>
   <div class="label" style="margin-top:12px">Для начала</div>${easy.map(legCardHTML).join('')}
   <div class="label" style="margin-top:14px">Все сценарии</div>${rest.map(legCardHTML).join('')}`);}
function legDiffNote(k){return {kids:'Без мерки: помощник ведёт рутину, соперники мягкие.',easy:'Обогнать историю можно до трёх раз.',normal:'Обогнать историю — не больше чем в полтора раза или на пять лет раньше.',hard:'Вровень с историей: соперники отвечают быстро.',hist:'Догнать историю — уже победа.'}[k]||'';}
function legPassHTML(L){const P=legP(L);if(!P)return `<p class="small">Паспорт не собран.</p>`;const src=u=>u?` <a class="mo" href="${esc(u)}" target="_blank" rel="noopener">↗</a>`:'';
  const st=Object.entries(P.start||{}).map(([k,v])=>{const N={workers:'рабочих',output_y:'выпуск за год',cash:'касса',models:'модели',plants:'заводы',dealers:'дилеры'};
    if(Array.isArray(v))return `<li>${N[k]||k}: ${v.map(x=>esc(x.n||'')+(x.note?' — '+esc(x.note):'')+src(x.src)).join('; ')}</li>`;
    if(v&&typeof v==='object')return `<li>${N[k]||k}: ${esc(String(v.v))}${v.note?' — '+esc(v.note):''}${src(v.src)}</li>`;return `<li>${N[k]||k}: ${esc(String(v))}</li>`;}).join('');
  return `<div class="label" style="margin-top:10px">Старт: ${esc(P.brand)} · ${MONTHS[P.m]} ${P.y}</div><ul class="small" style="margin:4px 0 0 18px">${st}</ul>
   <div class="label" style="margin-top:10px">События</div><ul class="small" style="margin:4px 0 0 18px">${(P.events||[]).map(e=>`<li>${e.m!=null?MONTHS[e.m]+' ':''}${e.y}: ${esc(e.t)}${src(e.src)}</li>`).join('')}</ul>
   ${(P.rivals||[]).length?`<div class="label" style="margin-top:10px">Соперники</div><ul class="small" style="margin:4px 0 0 18px">${P.rivals.map(r=>`<li>${esc(r.n||'')}${r.share!=null?' — '+esc(String(r.share)):''}${src(r.src)}</li>`).join('')}</ul>`:''}
   <div class="label" style="margin-top:10px">Цели</div><ul class="small" style="margin:4px 0 0 18px">${L.goals.map((g,i)=>`<li>${'★'.repeat(i+1)} ${esc(legGoalT(g))}${src(P.goal&&P.goal['s'+(i+1)]&&P.goal['s'+(i+1)].src)}</li>`).join('')}</ul>
   ${P.notes?`<p class="small muted" style="margin-top:8px">${esc(P.notes)}</p>`:''}`;}
function openLegPass(id){const L=legById(id);if(!L)return;openSheet(`<div class="row"><h2>Паспорт сценария</h2>${X}</div><h3 style="margin-top:6px">${esc(legTitle(L))}</h3>${legPassHTML(L)}
  <div class="btns" style="margin-top:10px"><button class="btn sm" data-act="legOpen">Все сценарии</button></div>`);}
Object.assign(ACT,{legOpen:()=>openLeg(),legDiff:d=>{if(DIFFS[d.v])legDiff=d.v;openLeg();},legGo:d=>legStart(d.id),legPass:d=>openLegPass(d.id),
  legEnd:()=>{if(G&&G.leg)openSheet(legEndHTML(G));},legGoOn:()=>{if(G&&G.leg){G.leg.free=1;G.leg.show=0;}closeSheet();save();render();}});
// банкротство (или снятие директора) случается в ходе уже после leg80Month, а следующего хода нет: сценарий оставался «не решён» навсегда
// (звёзды 0,0,0, итог не открывался). Теперь невзятые звёзды упущены и итог открывается.
{const f0=step;step=function(){const s=G,r=f0.apply(this,arguments);try{if(s&&s.leg&&!s.leg.done&&s.over){s.leg.st=s.leg.st.map(x=>x||-1);legFinish(s);}}catch(e){errQuiet(e);}return r;};}
// ход сценария — после каждого месяца (рядом со взносами пайщиков: s.m уже следующий)
{const f0=startFundsMonth;startFundsMonth=function(s){f0(s);try{leg80Month(s);}catch(e){errNote(e,'легендарный сценарий');}};}
// полоска цели на «Заводе» (карточка помощника без места) и в «Империи»
{const f0=advisorCard;advisorCard=function(s,where){const h=f0(s,where);return (!where&&s&&s.leg&&!s.leg.free?legBarHTML(s):'')+h;};}
{const f0=vLog;vLog=function(){let h='';try{h=G&&G.leg?legBarHTML(G):'';}catch(e){errQuiet(e);}return h+f0();};}
// итог открывается сам — один раз, когда сценарий окончен
{const f0=render;render=function(){f0.apply(this,arguments);try{if(G&&G.leg&&G.leg.show&&!G.leg.free&&typeof openSheet==='function'&&!(G.pending&&G.pending.length)){G.leg.show=0;openSheet(legEndHTML(G));}}catch(e){errQuiet(e);}};}
