/* ================= 0.85 (ТЗ 83.12, 81.42): ДЕВЯТЬ НОВЫХ СЦЕНАРИЕВ =================
   Решение автора 14 декабря: экспансия, борьба за рынок, новый сегмент, технологическая гонка, противостояние — не «выпусти N штук».
   Факты и источники — research/0.85/scen/facts.md. sc — доля исторического числа, которую берёт помощник с запасом (замер ботом). */
const VID85={us57:'Экспансия',usa59:'Экспансия',ohio77:'Экспансия',corolla66:'Борьба за рынок',cars61:'Новый сегмент',traction34:'Технологическая гонка',turbo77:'Технологическая гонка',jet36:'Технологическая гонка'};
const SRC85={ty:'https://www.toyota-global.com/company/history_of_toyota/75years/',hd:'https://global.honda/en/heritage/',oh:'https://ohio.honda.com/our-story',ci:'https://www.citroenet.org.uk/passenger-cars/michelin/traction/80/80years-2.html',rn:'https://www.motorsportmagazine.com/articles/single-seaters/f1/teapots-turbos-and-titles-renaults-wild-f1-ride/',pj:'https://en.wikipedia.org/wiki/Power_Jets',w25:'https://en.wikipedia.org/wiki/Mercedes-Benz_W25',au:'https://www.audi.com/en/media-releases/how-the-silver-arrow-legend-was-born-1166'};
const LEG85=[
 {id:'us57',net85:{c:'us',n:[[1957.8,0],[1958.5,45],[1959.5,97],[1965,384],[1967,719],[1969,900]]},n:'e2',hero:'toyoda',c:'jp',co:'Тойота',y:1957,m:9,legend:'ty_crown',ms0:3,over:{cap:6500,kind:'middle',run:1,brand:'Toyota',net:1,rep:60,sell:1},
  dev:[{n:'Corona RT43L',y:1965,m:3,kind:'people'},{lg:'ty_corolla',y:1966,m:10}],dirs:['вывоз','авто'],diff:2,yrs:11,min:100,
  story:'Октябрь 1957 года, Голливуд. В бывшем салоне Rambler открылась контора «Тойоты». Два «Краун» уже приплыли, но на американском шоссе они слабы и дороги. В истории первый заход провалился: 288 машин за 1958 год и уход в 1960-м. Вернулись с «Короной» — машиной, сделанной под Америку.',
  goals:[{k:'mkY',mc:'us',v:20000,sc:.18,by:[1967,11],t:'20 тысяч машин в США за год к 1967 году — как с «Короной»'},{k:'dlr85',mc:'us',v:384,by:[1965,3],t:'384 дилера в США к апрелю 1965 года — как у «Тойоты»'},{k:'mkY',mc:'us',v:98000,sc:.1,by:[1968,11],t:'98 тысяч машин в США за 1968 год — как в истории'}]},
 {id:'usa59',net85:{c:'us',n:[[1959.4,0],[1959.9,15],[1960.5,120],[1961.6,430],[1962.5,800],[1965.5,1500]]},n:'e4',hero:'honda',c:'jp',y:1959,m:5,moto:1,legend:'h80_honda_170',over:{cap:6000},dirs:['мото','вывоз'],diff:2,yrs:6,min:70,
  story:'Июнь 1959 года, Лос-Анджелес. Восемь человек «Американ Хонда» продают мотоциклы стране, где их берут 60 тысяч в год и почти все — тяжёлые. За первый год — около 170 штук. Super Cub и реклама «На „Хонде“ встретишь самых приятных людей» перевернут рынок.',
  goals:[{k:'mkY',mc:'us',v:40000,sc:.75,by:[1962,11],t:'40 тысяч мотоциклов в США за 1962 год — как в истории'},{k:'dlr85',mc:'us',v:400,by:[1961,11],t:'400 дилеров в США к концу 1961 года — как у Honda (в 1959-м их было пятнадцать)'},{k:'mkY',mc:'us',v:268000,sc:.7,by:[1965,11],t:'268 тысяч в США за 1965 год'}]},
 {id:'ohio77',net85:{c:'us',n:[[1977.7,650],[1983,850]]},n:'e7',hero:'honda',c:'jp',y:1977,m:9,legend:'h80_honda_181',ms0:3,over:{cap:50000,kind:'people',run:1,brand:'Honda',net:1,rep:75,sell:1},dirs:['вывоз','завод за границей'],diff:2,yrs:6,min:80,
  dev:[{n:'Accord (второе поколение)',y:1981,m:8,kind:'middle'}],
  story:'Октябрь 1977 года, Мэрисвилл, Огайо. «Хонда» объявляет: построим завод в Америке. Детройт пожимает плечами. Сначала — мотоциклы (1979), потом автозавод за 250 миллионов долларов. 1 ноября 1982 года с конвейера сойдёт первый японский автомобиль американской сборки.',
  goals:[{k:'imp85',mc:'us',v:4,by:[1982,10],t:'Свой завод в США к ноябрю 1982 года — как в Мэрисвилле'},{k:'mkY',mc:'us',v:353000,sc:.5,by:[1980,11],t:'353 тысячи машин в США за год — как в 1979-м'},{k:'imp85',mc:'us',v:4,by:[1979,10],t:'Завод в США на три года раньше истории — к ноябрю 1979-го'}]},
 {id:'corolla66',n:'r3',hero:'toyoda',c:'jp',co:'Тойота',y:1966,m:9,legend:'ty_corolla',ms0:3,over:{cap:12000,kind:'people',run:1,brand:'Toyota',net:1,rep:75,sell:1},dirs:['авто','рынок'],diff:1,easy:0,yrs:4,min:60,
  story:'Октябрь 1966 года. «Ниссан» уже полгода продаёт «Санни»: 1 000 кубиков, 30 тысяч машин за пять месяцев. «Королла» должна была выйти с таким же мотором, но в последний год его увеличили до 1 100 — и вся реклама о «плюс ста кубиках». Приз — первая машина японской семьи.',
  goals:[{k:'modelY',v:167000,by:[1968,11],t:'167 тысяч «Королл» за 1968 год — как в истории'},{k:'modelY',v:248000,by:[1969,11],t:'248 тысяч «Королл» за 1969 год — самая продаваемая машина Японии'},{k:'beatY',rv:'Nissan',from:[1967,0],by:[1969,11],t:'Обогнать «Ниссан» по выпуску за год'}]},
 {id:'cars61',n:'s1',hero:'honda',c:'jp',y:1961,m:4,moto:1,legend:'h80_honda_170',over:{cap:14000},dirs:['новый сегмент','авто','гонки'],diff:3,yrs:5,min:70,
  story:'Май 1961 года. Министерство готовит закон: новым маркам делать автомобили запретят. У Хонды — ни одной машины, только мотоциклы. Соитиро спорит с чиновниками и даёт КБ приказ: прототип за четыре с половиной месяца. Закон так и не примут, но никто этого ещё не знает.',
  goals:[{k:'car85',v:1,by:[1963,9],t:'Первая своя машина в серии к октябрю 1963 года — как T360 и S500'},{k:'carCum85',v:30000,by:[1965,11],t:'30 тысяч машин к концу 1965 года — как T360'},{k:'gpN85',v:1,from:[1964,0],by:[1965,11],t:'Победа в Гран-при «Формулы-1» к концу 1965 года — как в Мехико'}]},
 {id:'traction34',n:'t1',hero:'citroen',c:'fr',y:1933,m:2,ms0:3,dev:[{lg:'ci_ta',y:1934,m:6}],over:{cap:6000,kind:'people',run:1,brand:'Citroën',net:1,rep:60,sell:1},dirs:['технологии','кризис'],diff:3,yrs:3,min:50,
  story:'Март 1933 года, набережная Жавель. Андре Ситроен ломает завод и строит новый — под машину, каких не было: передний привод, несущий кузов, независимая подвеска. Денег нет, кризис, кредиторы ждут. В истории «Траксьон Авант» вышла в апреле 1934-го, а в декабре фирма стала банкротом.',
  goals:[{k:'all',by:[1935,11],t:'«Траксьон Авант» в серии к концу 1934 года — и фирма жива в конце 1935-го',of:[{k:'legY',id:'ci_ta',by:[1934,11]},{k:'alive85',by:[1935,11]}]},{k:'pfIn85',v:1935,by:[1935,11],t:'1935 год — с прибылью'},{k:'debt085',by:[1935,11],t:'К концу 1935 года — ни франка долга'}]},
 {id:'turbo77',n:'t4',hero:'renault',c:'fr',co:'Рено',y:1977,m:6,legend:'rn_5',ms0:3,over:{cap:90000,kind:'people',run:1,brand:'Renault',net:1,rep:75,cash:120000000,sell:1},race:{dept:4,f1:1,cap:26000000,series:['wc'],fy:{1977:.74,1978:.8,1979:.9,1980:.88,1981:.88,1982:.88,1983:.89}},dirs:['гонки','технологии'],diff:2,yrs:7,min:80,
  story:'Июль 1977 года, Сильверстоун. Жёлтая «Рено» с турбомотором 1,5 литра против трёхлитровых. Соперники смеются: «жёлтый чайник» дымит и сходит на 17-м круге. Через два года, в Дижоне, она выиграет — и к 1983-му турбины поставят все.',
  goals:[{k:'gpN85',v:1,from:[1977,6],by:[1979,6],t:'Первая победа турбомотора в Гран-при к июлю 1979 года — как в Дижоне'},{k:'gpN85',v:10,from:[1977,6],by:[1983,11],t:'10 побед в Гран-при к концу 1983 года (в истории — 15 за все этапы)'},{k:'title85',id:'wc',by:[1983,11],t:'Титул «Формулы-1» к 1983 году: «Рено» уступила его на два очка'}]},
 {id:'jet36',n:'t7',hero:'custom',c:'uk',co:'Пауэр Джетс',y:1936,m:0,jet:1,over:{cap:3,kind:'sport'},dirs:['технологии','авиа'],diff:2,yrs:9,min:50,
  story:'Январь 1936 года, Регби. Лейтенант Фрэнк Уиттл запатентовал реактивный мотор ещё в 1930-м, министерство не дало и пяти фунтов на пошлину. Теперь у него фирма из трёх человек и две тысячи фунтов в год. В Германии то же самое для Хейнкеля строит Ханс фон Охайн — и он не ждёт.',
  goals:[{k:'jet85',v:300,by:[1941,4],t:'Лётный реактивный мотор к маю 1941 года — как у «Глостера» E.28/39'},{k:'jet85',v:300,by:[1939,7],t:'Раньше Хейнкеля: лётный мотор к августу 1939 года'},{k:'jet85',v:770,by:[1944,6],t:'Тяга 770 кгс к июлю 1944 года — как у «Метеора»'}]},
 {id:'arrows34',n:'p1a',pair:'arrows',hero:'maybach',c:'de',co:'Мерседес-Бенц',y:1934,m:1,over:{cap:1500,kind:'middle',run:1,brand:'Mercedes-Benz',net:1,rep:80,cash:6000000,sell:1},race:{dept:4,f1:1,cap:900000,series:['gp','aiacr','euro'],fy:{1934:.9,1935:.92,1936:.86,1937:.92}},dirs:['гонки'],diff:2,yrs:4,min:60,
  story:'Февраль 1934 года, Штутгарт. Новая формула Гран-при: не тяжелее 750 килограммов. «Мерседес» строит W 25. На весах перед Айфельреннен она окажется на килограмм тяжелее — по легенде, белую краску соскоблили, и машина стала серебряной. Рядом то же самое строит «Ауто Унион».',
  goals:[{k:'gpN85',v:4,from:[1934,0],by:[1935,11],t:'Четыре победы в Гран-при за 1934 и 1935 годы'},{k:'win',keys:['degp-1935'],by:[1935,6],t:'Гран-при Германии 1935 года — в истории его отобрал Нуволари на «Альфе»'},{k:'gpN85',v:12,from:[1934,0],by:[1937,11],t:'Двенадцать побед к концу 1937 года'}]},
 {id:'union34',n:'p1b',pair:'arrows',hero:'horch',c:'de',co:'Ауто Унион',y:1934,m:1,over:{cap:2500,kind:'people',run:1,brand:'Auto Union',net:1,rep:60,cash:4000000,sell:1},race:{dept:4,f1:1,cap:900000,series:['gp','aiacr','euro'],fy:{1934:.92,1935:.88,1936:.95,1937:.88}},dirs:['гонки'],diff:3,yrs:4,min:60,
  story:'Февраль 1934 года, Цвиккау. Четыре кольца — «Ауди», ДКВ, «Хорьх» и «Вандерер» — сложились в одну фирму и отдали гонки Порше. Он поставил шестнадцать цилиндров за спину гонщика. Половину дела решит тот, кто сумеет этим управлять: через год найдут мотоциклиста Роземайера.',
  goals:[{k:'gpN85',v:3,from:[1934,0],by:[1935,11],t:'Три победы в Гран-при к концу 1935 года — столько у «Ауто Унион» было за 1934-й'},{k:'winAll',keys:['degp-1936','swissgp-1936','itgp-1936'],by:[1936,11],t:'Германия, Швейцария и Италия 1936 года — год Роземайера'},{k:'gpN85',v:11,from:[1934,0],by:[1937,11],t:'Одиннадцать побед к концу 1937 года'}]}
];
const ev85=(y,m,t,k)=>({y,m,t,src:SRC85[k]||k});
const LEGP85={
 e2:{title:'Второй заход «Тойоты»',y:1957,m:9,c:'jp',brand:'Toyota',start:{},events:[ev85(1958,6,'Crown в продаже в США у пяти дилеров','ty'),ev85(1958,11,'за год продано 288 машин: 287 Crown и один Land Cruiser','ty'),ev85(1960,11,'вывоз Crown в США остановлен; убытки — больше 1,4 млн долларов','ty'),ev85(1965,3,'Corona RT43L — сделана под американские дороги','ty'),ev85(1968,3,'Corolla выходит на американский рынок','ty')],rivals:[{n:'Volkswagen, Datsun',src:SRC85.ty}],
  real:[{t:'1966 год — больше 20 тысяч машин, 1968-й — вывоз 98 тысяч, 1969-й — 155 тысяч и второе место среди ввозных марок',src:SRC85.ty}],notes:'Мощность завода на старте — оценка по выпуску 1957 года.'},
 e4:{title:'Самые приятные люди',y:1959,m:5,c:'jp',brand:'Honda',start:{},events:[ev85(1959,8,'American Honda начинает продажи: восемь человек','hd'),ev85(1959,11,'за год продано около 170 мотоциклов','hd'),ev85(1962,11,'40 тысяч мотоциклов за год','https://ridermagazine.com/?p=57221'),ev85(1963,5,'реклама «You Meet the Nicest People on a Honda»','https://www.honda.com/honda-anniversary')],rivals:[{n:'Harley-Davidson, Triumph, BSA',src:SRC85.hd}],
  real:[{t:'1963 год — 84 тысячи Honda 50, 1965-й — 268 тысяч; доля в 1963-м — около двух третей рынка',src:'https://global.honda/en/about/history-digest/75years-history/chapter1/section1/page3.html'}],notes:'Рынок США в 1959 году — 50–60 тысяч мотоциклов в год.'},
 e7:{title:'Honda строит в Огайо',y:1977,m:9,c:'jp',brand:'Honda',start:{},events:[ev85(1979,8,'первый мотоцикл из Мэрисвилла','oh'),ev85(1980,0,'объявлен автозавод за 250 млн долларов','oh'),ev85(1982,10,'первый Accord американской сборки','oh')],rivals:[{n:'General Motors, Ford, Chrysler',src:SRC85.oh}],
  real:[{t:'В 1982 году — 968 машин, в 1983-м — больше 55 тысяч',src:'https://autos.yahoo.com/honda-milestone-30-million-cars-155900708.html'},{t:'В 1989 году Accord — самая продаваемая машина США',src:'https://artsandculture.google.com/asset/1989-honda-accord-dx-sedan/BwE18aaHm1XT4A'}],notes:'Мощность на старте — оценка.'},
 r3:{title:'Плюс сто кубиков',y:1966,m:9,c:'jp',brand:'Toyota',start:{},events:[ev85(1966,10,'Corolla 1100 в продаже: 432 тысячи иен','ty'),ev85(1967,4,'10 тысяч «Королл» в месяц','ty')],rivals:[{n:'Nissan Sunny 1000 (апрель 1966)',src:'https://www.nippon.com/en/articles/-/14425'}],
  real:[{t:'1968 год — 167 тысяч, 1969-й — 248 тысяч: первое место в Японии, и так 33 года',src:SRC85.ty}],notes:'Мощность на старте — оценка по выпуску «Тойоты» 1966 года.'},
 s1:{title:'Успеть до закона',y:1961,m:4,c:'jp',brand:'Honda',start:{},events:[ev85(1962,0,'приказ КБ: построить автомобили немедленно','hd'),ev85(1962,9,'T360 и Sports 360 на Токийском салоне','hd'),ev85(1963,7,'грузовичок T360 в продаже','hd'),ev85(1963,9,'S500 — первая легковая Honda','hd'),ev85(1964,7,'дебют в «Формуле-1»: Германия, сход','hd'),ev85(1965,9,'Ричи Гинтер выигрывает Гран-при Мексики','hd')],rivals:[{n:'Министерство торговли и промышленности',src:SRC85.hd}],
  real:[{t:'Закон об особых отраслях парламент не принял',src:SRC85.hd},{t:'T360 — 108 920 машин за 1963–1967 годы, S500 — 1 363',src:'https://en.wikipedia.org/wiki/Honda_T360'}],notes:''},
 t1:{title:'Передний привод',y:1933,m:2,c:'fr',brand:'Citroën',start:{},events:[ev85(1934,3,'18 апреля — показ «7», будущей «Траксьон Авант»','ci'),ev85(1934,11,'Citroën — банкрот; главный кредитор — Michelin','https://tyrepress.com/2014/05/traction-avant-turns-80'),ev85(1935,6,'умирает Андре Ситроен','ci')],rivals:[{n:'Renault, Peugeot',src:SRC85.ci}],
  real:[{t:'До 1957 года сделали 759 123 «Траксьон Авант»',src:'https://tyrepress.com/2014/05/traction-avant-turns-80'}],notes:'Касса и мощность на старте — оценка.'},
 t4:{title:'Жёлтый чайник',y:1977,m:6,c:'fr',brand:'Renault',start:{},events:[ev85(1977,6,'Сильверстоун: дебют RS01, сход — турбина','rn'),ev85(1979,6,'Дижон: Жан-Пьер Жабуй приводит турбо к первой победе','rn'),ev85(1981,6,'первая победа Алена Проста — снова Дижон','rn'),ev85(1983,9,'Прост уступает титул Пике на Brabham-BMW: два очка','rn')],rivals:[{n:'Ferrari, Williams, Brabham-BMW',src:SRC85.rn}],
  real:[{t:'15 побед за 1979–1983 годы; титула не было',src:SRC85.rn}],notes:'В календаре игры — семь-восемь этапов в год, не все.'},
 t7:{title:'Уиттл против фон Охайна',y:1936,m:0,c:'uk',brand:'Power Jets',start:{},events:[ev85(1937,3,'12 апреля — первый пуск мотора Уиттла','pj'),ev85(1937,8,'фон Охайн запускает HeS 1 у Хейнкеля','https://en.wikipedia.org/wiki/Timeline_of_jet_power'),ev85(1939,7,'27 августа — первый полёт реактивного самолёта: Heinkel He 178','https://en.wikipedia.org/wiki/History_of_the_jet_engine'),ev85(1941,4,'15 мая — Gloster E.28/39 с мотором W.1, 17 минут','pj'),ev85(1944,6,'«Метеор» в строю','https://www-g.eng.cam.ac.uk/125/achievements/whittle/Chronology.htm')],rivals:[{n:'Heinkel (Ханс фон Охайн), Junkers',src:SRC85.pj}],
  real:[{t:'В апреле 1944 года Power Jets национализирована: акционерам — 135 563 фунта',src:'https://www.gracesguide.co.uk/Power_Jets_(Research_and_Development)'}],notes:'Деньги министерства и пайщиков в игре — ежемесячной выплатой; суммы — оценка.'},
 p1a:{title:'Серебряные стрелы: «Мерседес»',y:1934,m:1,c:'de',brand:'Mercedes-Benz',start:{},events:[ev85(1934,5,'Айфельреннен: первая победа W 25 — фон Браухич','w25'),ev85(1935,6,'Нюрбургринг: Нуволари на «Альфа-Ромео» бьёт девять немецких машин','w25'),ev85(1937,0,'W 125 — около 570 л. с.','w25')],rivals:[{n:'Auto Union',src:SRC85.au}],
  real:[{t:'1934 год: Mercedes — четыре больших победы, Auto Union — три',src:SRC85.w25},{t:'Караччола — чемпион Европы 1935, 1937 и 1938 годов, Роземайер — 1936-го',src:SRC85.w25}],notes:'Государство приплачивало обеим командам; у Auto Union — 2,7 из 13,2 млн марок.'},
 p1b:{title:'Серебряные стрелы: «Ауто Унион»',y:1934,m:1,c:'de',brand:'Auto Union',start:{},events:[ev85(1934,6,'Ганс Штук выигрывает Гран-при Германии','w25'),ev85(1936,7,'Роземайер — чемпион Европы','au'),ev85(1938,0,'28 января Роземайер гибнет в рекордном заезде','au')],rivals:[{n:'Mercedes-Benz',src:SRC85.w25}],
  real:[{t:'295 л. с. в 1934 году, 375 — в 1935-м, 520 — в 1936-м и 1937-м',src:SRC85.au}],notes:''}};
LEG85.forEach(L=>{if(!legById(L.id))LEG80.push(L);if(VID85[L.id])L.vid=VID85[L.id];});Object.assign(LEGP80,LEGP85);
Object.assign(SCENE81,{us57:{bg:'street',cap:'Голливуд · 1957',sub:'«Краун» у первого дилера',cars:[{lg:'ty_crown',paint:'#2c4a5e',y:1957}]},usa59:{bg:'street',cap:'Лос-Анджелес · 1963',sub:'Super Cub и «самые приятные люди»',cars:[{lg:'h80_honda_170',paint:'#c22a2a',y:1963}]},
  ohio77:{bg:'factory',cap:'Мэрисвилл · 1982',sub:'первый Accord из Огайо',cars:[{lg:'h80_honda_181',paint:'#8d949a',y:1982}]},corolla66:{bg:'street',cap:'Токио · 1966',sub:'Corolla 1100 у дилера',cars:[{lg:'ty_corolla',paint:'#e8e4d8',y:1966}]},
  cars61:{bg:'salon',cap:'Токио · 1963',sub:'S500 — первая легковая Honda',cars:[{lg:'h80_honda_174',paint:'#b3262b',y:1963}]},traction34:{bg:'factory',cap:'Набережная Жавель · 1934',sub:'«Траксьон Авант» выходит из ворот',cars:[{lg:'ci_ta',paint:'#16181b',y:1934}]},
  turbo77:{bg:'board',cap:'Дижон · 1979',sub:'первая победа турбомотора',cars:[{gp:'Renault',paint:'#e0b81f',y:1979}]},jet36:{bg:'sea',cap:'Крэнвелл · 1941',sub:'мотор Уиттла в воздухе',air:1,cars:[]},
  arrows:{bg:'board',cap:'Нюрбургринг · 1936',sub:'«Мерседес» против «Ауто Унион»',cars:[{gp:'Mercedes-Benz',paint:'#c9ccd0',y:1936},{gp:'Auto Union',paint:'#aeb4ba',y:1936,flip:1}]}});
/* ---------- противостояние «Серебряные стрелы» ---------- */
{const A=(rv,other)=>[[1934,5,'race',`${rv} привозит на Нюрбургринг новую машину по формуле 750 кг.`,`Гран-при Германии 1934 года: выше лучшей машины ${rv}.`,{race:'degp-1934'},20,20000],
  [1934,7,'race',`${rv} готовится к Монце — 500 километров по жаре.`,`Гран-при Италии 1934 года: выше ${rv}.`,{race:'itgp-1934'},15,20000],
  [1935,5,'race',`${rv} обещает победу на глазах у трёхсот тысяч зрителей.`,`Гран-при Германии 1935 года: выше ${rv}.`,{race:'degp-1935'},20,30000],
  [1936,5,'race',`${rv} прибавила мощности: счёт пошёл на пятую сотню сил.`,`Гран-при Германии 1936 года: выше ${rv}.`,{race:'degp-1936'},20,30000],
  [1937,6,'race',`${rv} строит самую мощную машину Гран-при в истории.`,`Гран-при Германии 1937 года: выше ${rv}.`,{race:'degp-1937'},25,50000],
  [1937,7,'race',`${rv} идёт ва-банк в последний год формулы.`,`Гран-при Италии 1937 года: выше ${rv}.`,{race:'itgp-1937'},25,50000]];
 RIV81.arrows={t:'Серебряные стрелы',yrs:'1934–1937',where:'Гран-при',line:'Две немецкие марки строят машины по одной формуле и за деньги одного государства — и бьются только друг с другом.',lineSrc:SRC85.w25,
  sides:{arrows34:{brand:'Mercedes-Benz',hero:'maybach',rv:'Auto Union',rvHero:'horch',head:'Фердинанд Порше'},union34:{brand:'Auto Union',hero:'horch',rv:'Mercedes-Benz',rvHero:'maybach',head:'Альфред Нойбауэр'}},
  acts:{arrows34:A('Auto Union'),union34:A('Mercedes-Benz')},
  real:[{t:'1934 год: Mercedes — четыре больших победы, Auto Union — три',src:SRC85.w25},{t:'Чемпионы Европы: Караччола (1935, 1937, 1938), Роземайер (1936)',src:SRC85.w25}]};
 RIV81_SIDE.arrows34='arrows';RIV81_SIDE.union34='arrows';RIV81_ORDER.push('arrows');}
/* ---------- новые виды целей ---------- */
function gpWins85(s,g){return new Set((s.raceLog||[]).filter(e=>{if(e.place!==1||!e.key)return false;const rc=raceByKey(e.key);if(!rc)return false;const t=rc.y*12+rc.m;if(g.from&&t<g.from[0]*12+g.from[1]||t>legByI(g))return false;return rc.y<1950?/gp/.test(rc.key):raceSer84(rc)==='f1';}).map(e=>e.key)).size;}
function cars85(s){let n=0;for(const m of s.models||[])if(!isMoto(m))n+=m.totalSold||m.made||0;return n;}
Object.assign(LEG81_K,{
  dlr85:{check:(s,g)=>dealerCount(s,g.mc)>=g.v,prog:(s,g)=>Math.min(1,dealerCount(s,g.mc)/g.v)},
  imp85:{check:(s,g)=>impLv(s,g.mc)>=g.v,prog:(s,g)=>Math.min(1,impLv(s,g.mc)/g.v)},
  car85:{check:s=>(s.models||[]).some(m=>!isMoto(m)&&m.status==='prod'),prog:s=>lineOn(s,'car')?.6:s.carShopB?.3:0},
  carCum85:{check:(s,g)=>cars85(s)>=legV(g),prog:(s,g)=>cars85(s)/legV(g)},
  gpN85:{check:(s,g)=>gpWins85(s,g)>=g.v,prog:(s,g)=>gpWins85(s,g)/g.v},
  title85:{check:(s,g)=>(s.titles||[]).some(t=>t.id===g.id&&t.y>=Math.floor(s.leg.t0/12)),prog:()=>null},
  alive85:{check:(s,g,pi)=>pi>=legByI(g)&&!s.over,prog:()=>null},
  debt085:{check:(s,g,pi)=>pi>=legByI(g)&&!((s.loan||0)>0),prog:()=>null},
  pfIn85:{check:(s,g,pi)=>pi>=g.v*12+11&&(s.leg.acc.pr[g.v]||0)>0,prog:()=>null},
  jet85:{check:(s,g)=>(s.aeng||[]).some(e=>e.jet&&e.hp>=g.v),prog:(s,g)=>Math.max(0,...(s.aeng||[]).filter(e=>e.jet).map(e=>e.hp))/g.v}});
{const f0=legGoalT;legGoalT=function(g){return /85$/.test(g.k||'')&&!g.sc?g.t:f0.apply(this,arguments);};}
{const T={imp85:'Завод за границей: «Империя» → страна → поднимайте ввоз по ступеням — отделение, сборка, свой завод. Каждая ступень требует денег и времени.',car85:'Оборудование для автомобилей — на «Заводе» мотоциклетной марки. Нужны КБ, касса и сделанные мотоциклы; потом — проект машины.',carCum85:'Машины: дешёвая и массовая, а не спортивная.',
   dlr85:'Дилеры: своё представительство в стране, реклама и новые точки каждый месяц.',gpN85:'Гран-при: формульная машина в КБ, лучшие пилоты, каждый этап — с двумя машинами.',title85:'Титул: очки приносят финиши — надёжность важнее одного быстрого круга.',alive85:'Выжить: не берите долг, которого не вернуть.',debt085:'Долг: гасите кредит из прибыли, новые стройки отложите.',pfIn85:'Прибыль: цена выше себестоимости, стройка — только под спрос.',
   jet85:'Реактивный мотор: «КБ» → «✈ Авиамотор» → «Турбореактивный», потом доводка «Мощнее».'};
 const f0=legTip;legTip=function(s,L){const i=s.leg.st.findIndex(x=>x===0),g=i>=0?L.goals[i]:null;return g&&T[g.k]?'Помощник: '+T[g.k]:f0.apply(this,arguments);};}
/* ---------- старт: формульная машина, лаборатория Уиттла, мотозавод без машин ---------- */
{const f0=legMake;legMake=function(L){const s=f0.apply(this,arguments);try{if(L&&VID85[L.id]&&typeof listed83==='function')listed83(s||G);leg85Start(s||G,L);}catch(e){errNote(e,'сценарий 0.85');}return s;};}
function leg85Start(s,L){if(!s||!L||!s.leg)return;
  if(L.race&&L.race.f1){const F=formulaAt(s.y);if(F){s.formula=s.formula||{};s.formula[F.id]=s.formula[F.id]||{y:s.y,m:s.m,lv:1};}}
  if(L.id==='traction34'){s.loan=Math.round(s.cash*.65);s.cash=Math.round(s.cash*.4);addLog('Перестройка завода на набережной Жавель — в долг: банки и Michelin ждут платежей.','bad');}
  if(L.moto&&L.hero==='honda')s.motoStart=1948;
  if(L.id==='cars61')s.models=s.models.filter(m=>isMoto(m)||m.status!=='dev');   // машин у «Хонды» ещё нет: T360 и S500 — только после цеха для автомобилей
  if(L.jet){s.models=[];s.workers=6;s.cash=Math.round(16000*cpi(s)/tabAt(CPI,1936));s.lines=s.lines||{};s.lines.car=1;s.rd=s.rd||{};s.rd.lvl=Math.max(s.rd.lvl||1,2);try{xpAdd(s,'eng',82);xpAdd(s,'alloy',22);}catch(e){errQuiet(e);}
    s.jet85={g:0};addLog('«Пауэр Джетс» не делает машин: деньги дают пайщики, а с 1938 года — министерство авиации. Мотор — в «КБ»: «✈ Авиамотор», «Турбореактивный».','hist');}}
// деньги пайщиков (Falk & Partners, BT-H) и министерства, долларов 1936 года в месяц — оценка: £2 000 за 1936 год, £5 000 договора 1938-го, заказ лётного мотора летом 1939-го
const JET85_PAY=[[1936,1700],[1938,3600],[1939.5,9000],[1940.5,16000],[1942,24000]];
function leg85Month(s){const L=s&&s.leg&&!s.leg.done&&legById(s.leg.id);if(!L)return;const hp=s.helper&&s.helper.on;
  if(L.jet){const p=Math.round(tab82(JET85_PAY,s.y+s.m/12)*cpi(s)/tabAt(CPI,1936)*(DIF().cash>1?1.15:1));s.cash+=p;s.jet85=s.jet85||{};s.jet85.g+=p;if(s.m===0)addLog(`Пайщики и министерство дают на мотор ${money(p)} в месяц.`,'');
    if(hp){const E=(s.aeng||[]).filter(e=>e.jet).sort((a,b)=>b.hp-a.hp)[0];if(!rdActive(s).some(q=>q.kind==='aeng'))aeStart(s,E?{type:'tj',goal:'power',gl:2,into:E.id}:{type:'tj',goal:'light',gl:1,name:'W.1'});}}
  if(L.id==='cars61'){if(hp&&!lineOn(s,'car')&&!s.carShopB){if((s.rd&&s.rd.lvl||1)<CARSHOP.kb&&typeof rdLvUp85==='function')rdLvUp85(s);carShopStart(s);}
    if(lineOn(s,'car')&&!s.leg.cars85){s.leg.cars85=1;leg81Dev(s,{dev:[{lg:'h80_honda_173',y:1963,m:7},{lg:'h80_honda_174',y:1963,m:9}]});}}
  // Honda на острове Мэн: 125 и 250 см³, наёмные гонщики, доводка каждую зиму — как команда Кавасимы 1959–1961 годов
  if(hp&&L.id==='honda58'&&s.y>=1959&&s.y<=1961){try{[125,250].forEach(cc=>{if(cc===250&&s.y<1960)return;const B=rbOf82(s,cc);if((!B||B.t<=mi(s)&&(B.lv||0)<4)&&s.cash>rbCost82(s,cc,!!B)*8)rbBuild82(s,cc);});
    if(s.y>=1960&&!mser82(s,s.y).tt)mserDo82(s,s.y,'tt',true);
    if(s.y>=1960){s.mdrv82=s.mdrv82||[];const seats=Math.min(2,mrSeats82(s)),d=mrFree82(s).find(q=>!q.cls.length||q.cls.includes(125)||q.cls.includes(250));if(s.mdrv82.length<seats&&d&&s.cash>mrFee82(s,d)*6){s.cash-=mrFee82(s,d);s.mdrv82.push(d.id);addLog(`В мотокоманду нанят ${d.n}.`,'good');}}}catch(e){errQuiet(e);}}
  if(hp&&L.net85){const N=L.net85,c=N.c,have=dealerCount(s,c),want=Math.round(tab82(N.n,s.y+s.m/12)),dc=dealerCost(s);if(!impLv(s,c)&&!impBuilding(s,c))impUp(s,c);else if(impLv(s,c)<2&&!impBuilding(s,c)&&s.cash>impCost(s,c,2)*4)impUp(s,c);
    const n=Math.min(want-have,Math.floor(s.cash*.06/dc),Math.max(5,Math.ceil(want/12)));if(impLv(s,c)&&n>0){s.cash-=n*dc;s.dealers[c]=have+n;}
    // реклама в стране: без неё о марке не знают и дилеры уходят
    const ad=Math.round(9000*cpi(s)*Math.max(1,have/150));if(impLv(s,c)&&(s.aw[c]||0)<.9&&s.cash>ad*40){s.cash-=ad;s.aw[c]=Math.min(.9,(s.aw[c]||0)+.035);}}
  if(hp&&L.goals.some(g=>g.k==='imp85')){const g=L.goals.find(x=>x.k==='imp85');if(impLv(s,g.mc)<g.v&&!impBuilding(s,g.mc)&&s.cash>impCost(s,g.mc,impLv(s,g.mc)+1)*3)impUp(s,g.mc);}}
{const f0=leg80Month;leg80Month=function(s){try{leg85Month(s);}catch(e){errNote(e,'сценарий 0.85, месяц');}return f0.apply(this,arguments);};}
/* ---------- меню: вид сценария ---------- */
{const f0=legBrief;legBrief=function(L){const b=f0.apply(this,arguments);if(b&&L&&L.vid)b.kicker=`${L.vid} · `+(b.kicker||'');return b;};}
/* ---------- лаборатория Уиттла: опытный мотор одной мастерской, а не проект авиазавода ----------
   Обычный проект реактивного мотора за восемь лет до срока стоит полтора миллиона долларов и девять лет работы большого КБ.
   Power Jets сделала первый мотор за £2 000 и пятнадцать месяцев. Здесь цена и срок — по истории: первый мотор — стендовый, лётный — после доводок */
{const f0=rdBegin;rdBegin=function(s,p){if(jetLab85(s)&&p&&p.kind!=='aeng')return false;return f0.apply(this,arguments);};}   // в лаборатории Уиттла занимаются только мотором
function jetLab85(s){return !!(s&&s.jet85&&s.leg);}
{const f0=aePreview;aePreview=function(s,sp){const P=f0.apply(this,arguments);if(!P||!jetLab85(s)||!sp||!AE_TYPE[sp.type]||!AE_TYPE[sp.type].jet&&!(P.into&&P.into.jet))return P;
  const k=cpi(s)/tabAt(CPI,1936),ref=!!P.into,n=ref?(P.into.rev||1):0;P.cost=Math.round((ref?9000+7000*n:14000)*k*(1+.25*((sp.gl||1)-1))/100)*100;P.need=ref?10+2*n:20;P.pj.need=P.need;P.pj.lab85=P.cost;P.months=Math.max(1,Math.ceil(P.need/Math.max(.01,rdTotal(s)/(rdActive(s).length+1))));
  P.why='';if(rdActive(s).length>=rdSlots(s))P.why='В КБ нет свободного места для проекта';else if(noPay(s,P.cost))P.why='Не хватает денег: дождитесь выплаты министерства';else if(ref&&P.x.hp===P.into.hp&&P.x.kg===P.into.kg&&P.x.rel<=P.into.rel)P.why='Доводка ничего не изменит';return P;};}
{const f0=rdCost;rdCost=function(p,s){return p&&p.lab85?p.lab85:f0.apply(this,arguments);};}
{const f0=ownRdCost;ownRdCost=function(p,s){return p&&p.lab85?p.lab85:f0.apply(this,arguments);};}
// первый мотор Уиттла — стендовый, около 200 кгс; лётный W.1 1941 года — 390, W.2B «Метеора» — 770
{const f0=aeBuild;aeBuild=function(s,sp){const x=f0.apply(this,arguments);if(x&&x.jet&&jetLab85(s)){const k=clamp(.2+.02*(s.y-1936),.2,.3)*900/Math.max(1,x.hp);x.hp=Math.round(x.hp*k);x.kg=Math.round(Math.max(230,x.kg*k));x.rel=+(x.rel*.72).toFixed(3);x.yh=Math.min(x.yh,s.y+4);}return x;};}
{const f0=aeRefineBuild;aeRefineBuild=function(s,o,sp){const x=f0.apply(this,arguments);if(x&&o&&o.jet&&jetLab85(s)&&sp.goal==='power'){x.hp=Math.round(o.hp*(1+.13*OWN_GS[clamp(sp.gl||1,1,3)]));x.kg=Math.round(o.kg*(1+.04*OWN_GS[clamp(sp.gl||1,1,3)]));x.yh=Math.min(x.yh,s.y+4);}return x;};}
// сила заводской программы по годам (race.fy) — от поля каждой гонки серии, как у GT40 (60t8-leg82.js)
function legFy85(L){const R=L&&L.race;if(!R||!R.fy||R.fld)return;R.fld={};R.k=R.k||{};for(const rc of RACES)if(R.fy[rc.y]&&(rc.y<1950?/gp/.test(rc.key):raceSer84(rc)==='f1')){R.fld[rc.key]=R.fy[rc.y];if(R.k[rc.key]==null)R.k[rc.key]=1;}}
{const f0=legRaceOf;legRaceOf=function(){const L=f0.apply(this,arguments);if(L&&L.race.fy&&!L.race.fld)try{legFy85(L);}catch(e){errQuiet(e);}return L;};}
{const f0=mgrPerf;mgrPerf=function(s,rc,e,md){const v=f0.apply(this,arguments);if(LEG82_REF||!md||isMoto(md))return v;try{const L=legRaceOf(s),c=L&&L.race.fy&&L.race.fld&&rc&&L.race.fld[rc.key],F=c&&legField82(s,rc);if(!F)return v;
    // эталон — та же машина без доводки, пилот 0,9; доводка, пилоты и отдел игрока действуют сверх
    LEG82_REF=1;let r=0;try{r=f0.call(this,s,rc,{drv:'__ref82',prep:3,tyre:'hard',gear:0},Object.assign({},md,{rp:0}));}finally{LEG82_REF=0;}
    r=r/Math.pow(kitK(s,'pw')||1,1.6)/(0.8+0.4*(0.6+kitAdd(s,'sk')-0.5))*0.96;return r>0?v*c*F/r:v;}catch(_){errQuiet(_);}return v;};}
// помощник выставляет две машины с лучшими пилотами, а не одну
{const f0=managerPlan;managerPlan=function(s,rc){const M=f0.apply(this,arguments);try{const L=legRaceOf(s);if(!L||!L.race.fy||!L.race.fld||!L.race.fld[rc.key]||!M||!M.entries.length||M.entries.length>=2)return M;const e0=M.entries[0],n=Math.min(raceRule(rc).cars||2,2);
    const P=(s.drivers||[]).filter(id=>!drvOut(s,id)).concat(availDrivers(s).sort((a,b)=>b.sk-a.sk).slice(0,4).map(d=>d.id)).filter((x,i,a)=>a.indexOf(x)===i).map(id=>({id,sk:mgrDrv(s,id).sk})).sort((a,b)=>b.sk-a.sk).slice(0,n),entries=P.map(p=>Object.assign({},e0,{drv:p.id})),cost=entries.reduce((a,e)=>a+entryCost(rc,e,s).total,0);
    return cost<=s.cash&&entries.length>1?Object.assign({},M,{entries,cost,O:mgrOdds(s,rc,entries,200)}):M;}catch(e){errQuiet(e);return M;}};}
// сцена гоночной машины: болид поля этого года, а не дорожная модель
{const f0=sc81Car;sc81Car=function(id,car,i,ppm){if(!car||!car.gp)return f0.apply(this,arguments);const md=Object.assign({},aiCarMd(car.y,car.gp),{paint:car.paint}),sp=modelSpec(md,3,car.y,{country:car.y<1968?'de':'fr',num:i+2}),st=car.y<1946?'gp1934':sp.style,M=carModel(Object.assign({},sp,{style:sp.style||st,color:car.paint,key:`sc85|${id}|${i}|${sp.key}`,crew:false}));return renderModel(M,car.flip?.62:2.52,.2,ppm).img;};}
// «Крэнвелл · 1941»: маленький реактивный низкоплан — воздухозаборник в носу, сопло в хвосте (общий рисунок для аэропланов 1909 года здесь не годится)
let SCJET85=0;
{const f0=sc81Plane;sc81Plane=function(c,W,H){if(!SCJET85)return f0.apply(this,arguments);c.save();c.translate(W*.46,H*.36);c.rotate(-.07);const g=c.createLinearGradient(0,-34,0,34);g.addColorStop(0,'#5d6b46');g.addColorStop(.55,'#54613f');g.addColorStop(.62,'#d9b53a');g.addColorStop(1,'#c39f2c');
  c.fillStyle='rgba(255,240,210,.35)';c.beginPath();c.moveTo(-168,-6);c.lineTo(-330,-1);c.lineTo(-330,5);c.lineTo(-168,8);c.fill();
  c.fillStyle=g;c.beginPath();c.moveTo(150,-20);c.bezierCurveTo(90,-36,10,-36,-60,-26);c.bezierCurveTo(-110,-18,-150,-12,-170,-9);c.lineTo(-170,9);c.bezierCurveTo(-110,18,-20,34,60,32);c.bezierCurveTo(110,30,140,24,150,20);c.closePath();c.fill();
  c.fillStyle='#1b1d20';c.beginPath();c.ellipse(150,0,7,20,0,0,7);c.fill();c.beginPath();c.ellipse(-170,0,4,9,0,0,7);c.fill();
  c.fillStyle='#a9c3d1';c.beginPath();c.moveTo(66,-30);c.quadraticCurveTo(40,-54,4,-33);c.closePath();c.fill();c.strokeStyle='#3c4434';c.lineWidth=2;c.stroke();
  c.fillStyle='#4b5738';c.beginPath();c.moveTo(-118,-16);c.lineTo(-160,-70);c.lineTo(-182,-70);c.lineTo(-172,-10);c.closePath();c.fill();c.fillStyle='#46523a';c.beginPath();c.moveTo(-128,-6);c.lineTo(-196,-18);c.lineTo(-202,-12);c.lineTo(-160,2);c.fill();
  c.fillStyle='#3f4a31';c.beginPath();c.moveTo(56,18);c.lineTo(-24,18);c.lineTo(-62,52);c.lineTo(-24,54);c.closePath();c.fill();c.restore();};}
{const f0=scene81Make;scene81Make=function(id){SCJET85=id==='jet36'?1:0;try{return f0.apply(this,arguments);}finally{SCJET85=0;}};}
