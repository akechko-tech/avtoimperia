/* ================= ИГРА ДО 2000 ГОДА, блок 4: ГОНКИ 1961–1999 =================
   ТЗ 2000, тема 10: «Формула-1», ралли (чемпионат мира с 1973 года), Ле-Ман, Индианаполис, Дайтона, «Дакар».
   Решение автора о гонках остаётся: в году не больше двенадцати — легендарные есть всегда, проходные уходят из плотного года.
   Годы проведения сверены 7 декабря 2026 года со списком Гран-при и страницами гонок (пропуски: Ралли Монте-Карло 1974 года отменено из-за нефтяного кризиса, Гран-при
   Бельгии не было в 1969 и 1971 годах, Нидерландов — в 1972-м и после 1985-го). Месяцы — как у прежних лет серии.
   Победители первых гонок (Дайтона 1966, «Сафари» 1973, «Дакар» 1979) сверены; команды и гонщики — по памяти. */
const R2K_CAP=12,R2K_DROP=['nlgp','argp','sebring','nurb1000','usgp','targa','safari','brgp','jpgp','daytona24','dakar'];
const R2K_REC=[
  {id:'monaco',m:4,years:range(1961,1999)},{id:'itgp',years:range(1961,1999)},{id:'bgp',m:6,years:range(1961,1999)},{id:'degp',m:7,years:range(1961,1999)},
  {id:'begp',m:5,mo:Object.fromEntries(range(1983,1999).map(y=>[y,7])),years:[...range(1961,1968),1970,...range(1972,1999)]},
  {id:'gpacf',m:6,years:range(1961,1999)},{id:'nlgp',m:5,years:[...range(1961,1971),...range(1973,1985)]},
  {id:'indy',years:range(1961,1999)},{id:'lemans',years:range(1961,1999)},{id:'mcrally',years:[...range(1961,1973),...range(1975,1999)]},
  {id:'sebring',years:[...range(1961,1973),...range(1975,1999)]},{id:'nurb1000',m:4,years:range(1961,1984)},{id:'targa',years:range(1961,1973)},
  {id:'usgp',m:9,years:[...range(1961,1980),...range(1989,1991)],hy:{1961:'Уоткинс-Глен в штате Нью-Йорк: гонка здесь до 1980 года.',1989:'Улицы Финикса в Аризоне.'}},
  {id:'argp',years:[...range(1972,1975),...range(1977,1981),...range(1995,1998)]}];
const R2K_NEW=[
  {id:'daytona24',c:'intl',host:'us',t:'endurance',km:4000,m:1,years:[...range(1966,1971),1973,...range(1975,1999)],name:'24 часа Дайтоны',
    win1:'Кен Майлз и Ллойд Руби (Ford GT40)',hist1:'Февраль 1966 года: гонка на овале с наклонными виражами и петле во внутреннем поле впервые идёт сутки.',hist:'Дайтона во Флориде: виражи овала и петля внутри него — сутки под прожекторами.'},
  {id:'brgp',c:'intl',host:'br',t:'circuit',km:310,m:2,years:range(1973,1999),name:'Гран-при Бразилии',
    win1:'Эмерсон Фиттипальди (Lotus)',hist1:'Интерлагос в Сан-Паулу, 1973 год: первый этап чемпионата мира в Бразилии выигрывает бразилец.',hist:'Интерлагос в Сан-Паулу; в восьмидесятые — Жакарепагуа в Рио-де-Жанейро.'},
  {id:'safari',c:'intl',host:'ke',t:'rally',km:5000,m:3,years:range(1973,1999),name:'Ралли «Сафари»',
    win1:'Шехар Мехта (Datsun 240Z)',hist1:'1973 год: «Сафари» по дорогам Кении — этап первого чемпионата мира по ралли. Пыль, грязь по ступицу и звери на дороге.',hist:'Кения: пять тысяч километров саванны — самое тяжёлое ралли чемпионата.'},
  {id:'dakar',c:'intl',host:'fr',t:'rally',km:10000,m:0,years:range(1979,1999),name:'Ралли Париж — Дакар',
    win1:'Ален Женестье (Range Rover)',hist1:'Январь 1979 года: Тьерри Сабин повёл из Парижа через Сахару в Дакар 182 экипажа и мотоциклиста; дошли 74. Лучший из автомобилей — четвёртый в общем зачёте, за тремя мотоциклами.',hist:'Из Парижа через Сахару к океану: десять тысяч километров песка и камня.'},
  {id:'jpgp',c:'intl',host:'jp',t:'circuit',km:310,m:9,years:[1976,1977,...range(1987,1999)],name:'Гран-при Японии',
    win1:'Марио Андретти (Lotus)',hist1:'Фудзи, октябрь 1976 года: ливень, судьба титула решается в последней гонке сезона.',hist:'Судзука: трасса-восьмёрка, где с 1987 года не раз решалась судьба титула.',hy:{1976:'Трасса Фудзи у подножия горы.',1987:'Судзука: трасса-восьмёрка, где не раз решалась судьба титула.'}}];
{const base=id=>RACE_REC.find(q=>q.id===id)||R60_NEW.find(q=>q.id===id);
  const add=(r,y,i,news)=>{const rc={id:r.id,key:r.id+'-'+y,y,m:(r.mo&&r.mo[y]!==undefined)?r.mo[y]:r.m,c:r.c,t:r.t,km:r.km,track:r.track,crowd:r.crowd,name:r.name,
      win:news&&i===0?(r.win1||null):null,hist:news&&i===0?(r.hist1||r.hist):((r.hy&&Object.keys(r.hy).filter(k=>y>=+k).map(k=>r.hy[k]).pop())||r.hist),first:!!(news&&i===0&&r.win1),y60:1,y2k:1};
    if(r.host)rc.host=r.host;RACES.push(rc);};
  R2K_REC.forEach(x=>{const r=base(x.id);if(!r)return;const b=Object.assign({},r,x,{mo:x.mo||{},win1:null,hist1:null});if(x.hy)b.hy=x.hy;
    if(x.id==='gpacf')b.km=320;if(x.id==='itgp')b.km=320;if(x.id==='begp')b.km=310;if(x.id==='bgp')b.km=310;if(x.id==='degp')b.km=310;if(x.id==='nlgp')b.km=310;if(x.id==='monaco')b.km=260;if(x.id==='usgp')b.km=320;
    x.years.forEach(y=>{if(!RACES.some(q=>q.key===x.id+'-'+y))add(b,y,1,false);});});
  R2K_NEW.forEach(r=>r.years.forEach((y,i)=>{if(!RACES.some(q=>q.key===r.id+'-'+y))add(r,y,i,true);}));
  const IMG={daytona24:'24 Hours of Daytona',brgp:'Brazilian Grand Prix',safari:'Safari Rally',dakar:'Dakar Rally',jpgp:'Japanese Grand Prix',monaco:'Monaco Grand Prix',begp:'Belgian Grand Prix',nlgp:'Dutch Grand Prix',bgp:'British Grand Prix',
    mcrally:'Monte Carlo Rally',sebring:'12 Hours of Sebring',nurb1000:'1000 km Nürburgring',gpacf:'French Grand Prix',itgp:'Italian Grand Prix',degp:'German Grand Prix',indy:'Indianapolis 500',lemans:'24 Hours of Le Mans',targa:'Targa Florio',usgp:'United States Grand Prix',argp:'Argentine Grand Prix'};
  MAJOR_IDS.push('daytona24','dakar','jpgp','brgp','safari');
  RACES.forEach(r=>{if(!r.y2k)return;r.name=String(r.name).trim();r.img=IMG[r.id]||'';if(MAJOR_IDS.includes(r.id))r.major=1;if(!r.host)r.host=r.c==='intl'?'fr':r.c;});
  // не больше двенадцати гонок в год: проходные уходят по порядку R2K_DROP (легендарные — Монако, Ле-Ман, Инди, Монца, Монте-Карло — остаются всегда)
  for(let y=1961;y<=1999;y++)for(const id of R2K_DROP){if(RACES.filter(r=>r.y===y).length<=R2K_CAP)break;const i=RACES.findIndex(r=>r.y===y&&r.id===id);if(i>=0)RACES.splice(i,1);}
  RACES.sort((a,b)=>a.y-b.y||a.m-b.m);raceSpread();RACES.sort((a,b)=>a.y-b.y||a.m-b.m);}   // не больше трёх гонок в месяц — то же правило, что до 1960 года
/* ---------- заводские команды 1961–2000 (сила — оценка по итогам эпохи) ---------- */
{const X=(n,from,o)=>{const t=RACE_TEAMS.find(t=>t.n===n&&t.from===from);if(t)Object.assign(t,o);};
  X('Ferrari',1947,{to:2000});X('Aston Martin',1949,{to:1963});X('Porsche',1951,{to:1998,endur:1.2});X('BRM',1950,{to:1977});X('Cooper',1958,{to:1968,str:1.0});X('Lotus',1955,{to:1994,str:1.12});
  RACE_TEAMS.forEach(t=>{if(t.indyOnly&&t.to===1960&&(t.n==='Offenhauser'||t.n==='Watson'))t.to=1964;});
  RACE_TEAMS.push(
    {n:'Brabham',c:'uk',from:1962,to:1992,str:1.08,mq:['Brabham']},
    {n:'Honda',c:'jp',from:1964,to:1968,str:0.98,mq:['Honda'],pk:'honda'},
    {n:'McLaren',c:'uk',from:1966,to:2000,str:1.16,mq:['McLaren'],indy:[1970,1979]},
    {n:'Ford',c:'us',from:1964,to:1969,str:1.14,mq:['Ford'],pk:'ford',endurOnly:1,endur:1.25},
    {n:'Matra',c:'fr',from:1967,to:1974,str:1.06,mq:['Matra'],endur:1.15},
    {n:'Tyrrell',c:'uk',from:1970,to:1998,str:1.0,mq:['Tyrrell']},
    {n:'Williams',c:'uk',from:1977,to:2000,str:1.16,mq:['Williams']},
    {n:'Renault',c:'fr',from:1977,to:1985,str:1.06,mq:['Renault'],pk:'renault',endur:1.05},
    {n:'Alfa Romeo',c:'it',from:1967,to:1985,str:0.96,mq:['Alfa Romeo'],endur:1.08},
    {n:'Benetton',c:'it',from:1986,to:2000,str:1.08,mq:['Benetton']},
    {n:'Jaguar',c:'uk',from:1984,to:1991,str:1.04,mq:['Jaguar'],endurOnly:1,endur:1.2},
    {n:'Peugeot',c:'fr',from:1984,to:1993,str:1.08,mq:['Peugeot'],pk:'peugeot',endurOnly:1,endur:1.15},
    {n:'Lancia',c:'it',from:1972,to:1992,str:1.08,mq:['Lancia'],endurOnly:1},
    {n:'Audi',c:'de',from:1981,to:2000,str:1.06,mq:['Audi'],pk:'horch',endurOnly:1,endur:1.1},
    {n:'Toyota',c:'jp',from:1973,to:1999,str:1.02,mq:['Toyota'],pk:'toyoda',endurOnly:1,endur:1.05},
    {n:'Mercedes-Benz',c:'de',from:1988,to:1999,str:1.1,mq:['Mercedes-Benz'],pk:'maybach',endurOnly:1,endur:1.15},
    {n:'Lola',c:'uk',indyOnly:1,from:1965,to:2000,str:1.08,mq:['Lola']},
    {n:'Penske',c:'us',indyOnly:1,from:1969,to:2000,str:1.14,mq:['Penske']},
    {n:'Eagle',c:'us',indyOnly:1,from:1965,to:1986,str:1.04,mq:['Eagle']},
    {n:'March',c:'uk',indyOnly:1,from:1981,to:1989,str:1.1,mq:['March']},
    {n:'Reynard',c:'uk',indyOnly:1,from:1994,to:2000,str:1.1,mq:['Reynard']});}
/* ---------- гонщики 1961–1999 ---------- */
{const P=(id,n,nat,from,to,sk,mq,note)=>{if(!DRIVERS.find(d=>d.id===id))DRIVERS.push({id,n,nat,from,to,sk,mq,note:note||''});};
  const ext=(id,to,...m)=>{const d=DRIVERS.find(x=>x.id===id);if(d){d.to=Math.max(d.to,to);m.forEach(x=>{if(!d.mq.includes(x))d.mq.push(x);});}};
  ext('moss',1962,'Lotus');ext('brabham',1970,'Brabham');ext('mclaren',1970,'McLaren');ext('phill',1964,'Cooper');ext('trips',1961);ext('brooks',1961);
  P('clark','Джим Кларк','Великобритания',1960,1968,0.98,['Lotus'],'Чемпион мира 1963 и 1965 годов; в 1965-м выиграл и «Индианаполис 500»');
  P('ghill','Грэм Хилл','Великобритания',1958,1975,0.92,['BRM','Lotus','Brabham','Matra'],'Чемпион мира 1962 и 1968 годов, пять побед в Монако; выиграл Ле-Ман и «Индианаполис 500»');
  P('surtees','Джон Сёртис','Великобритания',1960,1972,0.92,['Lotus','Ferrari','Cooper','Honda','BRM'],'Чемпион мира на мотоциклах и на автомобиле — 1964 год');
  P('gurney','Дэн Герни','США',1959,1970,0.9,['Ferrari','BRM','Porsche','Brabham','Eagle','Ford'],'Выиграл Ле-Ман 1967 года на Ford');
  P('hulme','Денни Халм','Новая Зеландия',1965,1974,0.9,['Brabham','McLaren'],'Чемпион мира 1967 года');
  P('stewart','Джеки Стюарт','Великобритания',1965,1973,0.97,['BRM','Matra','Tyrrell'],'Трёхкратный чемпион мира; добился ремней, шлемов и ограждений на трассах');
  P('rindt','Йохен Риндт','Австрия',1964,1970,0.94,['Cooper','Brabham','Lotus','Ferrari'],'Чемпион мира 1970 года — посмертно');
  P('ickx','Жаки Икс','Бельгия',1967,1985,0.94,['Ferrari','Brabham','Lotus','Porsche','Ford'],'Шесть побед в Ле-Мане');
  P('fittipaldi','Эмерсон Фиттипальди','Бразилия',1970,1996,0.94,['Lotus','McLaren','Penske'],'Чемпион мира 1972 и 1974 годов, дважды выиграл «Индианаполис 500»');
  P('lauda','Ники Лауда','Австрия',1971,1985,0.97,['BRM','Ferrari','Brabham','McLaren'],'Трёхкратный чемпион мира; вернулся в гонки через шесть недель после пожара на Нюрбургринге');
  P('hunt','Джеймс Хант','Великобритания',1973,1979,0.92,['McLaren'],'Чемпион мира 1976 года');
  P('andretti','Марио Андретти','США',1964,1994,0.95,['Lotus','Ferrari','Alfa Romeo','Williams','Lola','Penske'],'Чемпион мира 1978 года, победитель «Индианаполиса 500» и Дайтоны');
  P('peterson','Ронни Петерсон','Швеция',1970,1978,0.93,['Lotus','Tyrrell']);
  P('gvilleneuve','Жиль Вильнёв','Канада',1977,1982,0.94,['McLaren','Ferrari']);
  P('piquet','Нельсон Пике','Бразилия',1978,1991,0.95,['Brabham','Williams','Lotus','Benetton'],'Трёхкратный чемпион мира');
  P('prost','Ален Прост','Франция',1980,1993,0.98,['McLaren','Renault','Ferrari','Williams'],'Четырёхкратный чемпион мира');
  P('rosberg','Кеке Росберг','Финляндия',1978,1986,0.92,['Williams','McLaren'],'Чемпион мира 1982 года');
  P('mansell','Найджел Мэнселл','Великобритания',1980,1995,0.95,['Lotus','Williams','Ferrari','McLaren','Lola'],'Чемпион мира 1992 года и чемпион серии «Индикар» 1993-го');
  P('senna','Айртон Сенна','Бразилия',1984,1994,0.99,['Lotus','McLaren','Williams'],'Трёхкратный чемпион мира, шесть побед в Монако');
  P('berger','Герхард Бергер','Австрия',1984,1997,0.9,['Benetton','Ferrari','McLaren']);
  P('mschumacher','Михаэль Шумахер','Германия',1991,2000,0.99,['Benetton','Ferrari','Mercedes-Benz'],'Чемпион мира 1994 и 1995 годов');
  P('dhill','Деймон Хилл','Великобритания',1992,1999,0.93,['Brabham','Williams'],'Чемпион мира 1996 года');
  P('jvilleneuve','Жак Вильнёв','Канада',1994,2000,0.93,['Reynard','Williams'],'Чемпион мира 1997 года и победитель «Индианаполиса 500»');
  P('hakkinen','Мика Хаккинен','Финляндия',1991,2000,0.96,['Lotus','McLaren'],'Чемпион мира 1998 и 1999 годов');
  P('foyt','Эй Джей Фойт','США',1958,1992,0.94,['Watson','Lola','Ford','Eagle','March'],'Четыре победы в «Индианаполисе 500», победа в Ле-Мане 1967 года');
  P('unser','Эл Ансер','США',1965,1993,0.92,['Lola','Eagle','Penske','March'],'Четыре победы в «Индианаполисе 500»');
  P('mears','Рик Мирс','США',1978,1992,0.93,['Penske'],'Четыре победы в «Индианаполисе 500»');
  P('bell','Дерек Белл','Великобритания',1968,1995,0.9,['Ferrari','Porsche','McLaren'],'Пять побед в Ле-Мане');
  P('kristensen','Том Кристенсен','Дания',1997,2000,0.9,['Porsche','Audi'],'Выиграл Ле-Ман 1997 года с первой попытки');
  P('makinen_t','Тимо Мякинен','Финляндия',1962,1981,0.9,['Ford','Peugeot'],'Три победы в ралли «Тысяча озёр» и победа в Монте-Карло 1965 года');
  P('munari','Сандро Мунари','Италия',1966,1984,0.92,['Lancia'],'Четыре победы в Ралли Монте-Карло');
  P('rohrl','Вальтер Рёрль','Германия',1973,1987,0.96,['Lancia','Audi','Porsche'],'Чемпион мира по ралли 1980 и 1982 годов, четыре победы в Монте-Карло');
  P('mouton','Мишель Мутон','Франция',1974,1986,0.9,['Audi','Peugeot'],'Первая женщина — победитель этапа чемпионата мира по ралли, 1981 год');
  P('vatanen','Ари Ватанен','Финляндия',1974,1998,0.93,['Ford','Peugeot'],'Чемпион мира по ралли 1981 года, четыре победы в «Дакаре»');
  P('kankkunen','Юха Канккунен','Финляндия',1983,2000,0.95,['Toyota','Peugeot','Lancia','Ford'],'Четырёхкратный чемпион мира по ралли');
  P('sainz','Карлос Сайнс','Испания',1987,2000,0.94,['Ford','Toyota','Lancia'],'Чемпион мира по ралли 1990 и 1992 годов');
  P('makinen','Томми Мякинен','Финляндия',1987,2000,0.96,['Lancia','Ford'],'Четыре титула чемпиона мира по ралли подряд — 1996–1999 годы');}
