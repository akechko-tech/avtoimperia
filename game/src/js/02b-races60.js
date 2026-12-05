/* ================= 0.60, этап 9: ГОНКИ 1930–1960 =================
   ТЗ 1960, тема 9: Гран-при тридцатых, «Тысяча миль», Ле-Ман, Индианаполис, чемпионат мира с 1950 года, ралли, рекорды скорости;
   новые трассы. До этого этапа календарь кончался 1929 годом, команды и гонщики — двадцатыми.
   Годы гонок — по источникам (claude/issledovanie-gonki-0.60.md): войны и отмены — пропуски. Катастрофа в Ле-Мане 11 июня 1955 года
   отменила Гран-при Франции, Германии, Швейцарии и Испании того года; Швейцария запретила кольцевые гонки; Mercedes-Benz ушёл из гонок
   в конце 1955 года. «Тысяча миль» кончилась в 1957 году, «Каррера Панамерикана» — в 1954-м.
   Победитель первого года назван только там, где гонка в игре новая; продолжения прежних серий идут без победителя (как в 02-races.js).
   Месяц стоит по источнику; где месяц не найден — по соседним годам (помечено в исследовании как оценка). */
// продолжения серий из 02-races.js: годы проведения после 1929-го
const R60_CAP=12,R60_DROP=['acerbo','tt','bonneville','sewinter','tamagawa'];   // 0.61: порядок, в котором уходят проходные гонки плотного года
const R60_REC=[
  {id:'gpacf',km:500,m:6,mo:{1930:8,1931:5,1933:5,1935:5,1936:5,1947:5},years:[...range(1930,1939),...range(1947,1954),...range(1956,1960)]},
  {id:'itgp',km:500,years:[...range(1931,1938),...range(1947,1960)]},
  {id:'degp',mo:{1952:7,1953:7,1954:7,1956:7,1957:7,1958:7,1959:7},years:[1931,1932,...range(1934,1939),...range(1950,1954),...range(1956,1960)]},   // 1933: перенесён и отменён (приёмка 30.11)
  {id:'indy',years:[...range(1930,1941),...range(1946,1960)]},
  {id:'lemans',mo:{1956:6},years:[...range(1930,1935),...range(1937,1939),...range(1949,1960)]},
  {id:'mille',years:[...range(1930,1938),1940,...range(1947,1957)]},
  {id:'targa',years:[...range(1930,1940),...range(1948,1960)]},
  {id:'tt',years:[...range(1930,1938),1950,1951,...range(1953,1955),...range(1958,1960)]},   // 1952: отменён, мало заявок (приёмка 30.11)
  {id:'acerbo',years:[...range(1930,1939),...range(1947,1954),1956,1957,1960],nm:{1947:'Гран-при Пескары'}}];
// новые гонки: id, страна (intl — международная, хозяин в host), тип, длина, месяц, годы; win1/hist1 — первый год
const R60_NEW=[
  {id:'monaco',c:'intl',host:'mc',t:'circuit',km:318,m:3,mo:{1937:7,1948:4,1950:4,1952:5,1955:4,1956:4,1957:4,1958:4,1959:4,1960:4},track:'monaco',
    years:[...range(1930,1937),1948,1950,1952,...range(1955,1960)],name:'Гран-при Монако',hist:'Улицы Монте-Карло: набережная, туннель, шпилька у вокзала.'},
  {id:'begp',c:'intl',host:'be',t:'circuit',km:500,m:6,mo:{1939:5,1946:5,1947:5,1949:5,1950:5,1951:5,1952:5,1953:5,1954:5,1955:5,1956:5,1958:5,1960:5},
    years:[1930,1931,1933,1934,1935,1937,1939,1946,1947,...range(1949,1956),1958,1960],name:'Гран-при Бельгии',
    hist:'Спа-Франкоршам в лесах Арденн: длинные быстрые повороты, а дождь бывает на одной половине круга и не доходит до другой.'},
  {id:'czgp',c:'intl',host:'cz',t:'circuit',km:495,m:8,years:[...range(1930,1935),1937,1949],name:'Гран-при Масарика',
    win1:'Хайнрих-Йоахим фон Морген и Герман цу Лейнинген (Bugatti)',hist1:'28 сентября 1930 года: 17 кругов почти по 30 километров дорогами под Брно — гонка в честь первого президента Чехословакии.',hist:'Масариков круг под Брно.'},
  {id:'tripoli',c:'intl',host:'ly',t:'circuit',km:524,m:4,years:range(1933,1940),name:'Гран-при Триполи',
    win1:'Акилле Варци (Bugatti)',hist1:'Новый круг вокруг солёного озера Меллаха — один из самых быстрых в мире. С гонкой была связана государственная лотерея, и с 1933 года за ней тянутся обвинения в сговоре гонщиков.',hist:'Меллаха под Триполи: прямые, жара и песок.'},
  {id:'swissgp',c:'intl',host:'ch',t:'circuit',km:509,m:7,mo:{1947:5,1948:6,1949:6,1950:5,1951:4,1952:4},years:[...range(1934,1939),...range(1947,1954)],name:'Гран-при Швейцарии',
    win1:'Ханс Штук (Auto Union)',hist1:'Бремгартен под Берном: быстрые повороты среди деревьев и брусчатка.',hist:'Бремгартен под Берном.'},
  {id:'segp',c:'intl',host:'se',t:'circuit',ty:{1955:'endurance',1956:'endurance',1957:'endurance'},km:356,m:7,years:[1933,1949,1955,1956,1957],name:'Гран-при Швеции',
    win1:'Антонио Бривио (Alfa Romeo)',hist1:'Летний Гран-при у Норра-Врама под Хельсингборгом: круг почти в 30 километров, приз в 10 000 крон — крупнейший в Скандинавии. Секретарём гонки была Астрид Линдгрен.',
    hist:'Летний Гран-при Швеции.',hy:{1955:'Рабелёв под Кристианстадом: гонка спортивных машин.'}},
  {id:'sewinter',c:'se',t:'road',terr:'snow',km:320,m:1,years:[1931,1932,1933,1936],name:'Зимний Гран-при Швеции',
    win1:'Карл Эбб (Mercedes-Benz SSK)',hist1:'Круг в 46 километров у озера Рэмен: по льду озера и узким лесным дорогам, мосты и снег; один круг — около получаса.',hist:'Лёд озера Рэмен и лесные дороги.'},
  {id:'tamagawa',c:'jp',t:'oval',km:24,m:5,years:[1936,1937,1938],name:'Гонки на Тамагаве',
    hist1:'Первый в Японии гоночный трек — овал у реки Тама под Кавасаки, открыт в мае 1936 года. На первых гонках 7 июня перевернулась самодельная «Хамамацу» братьев Хонда.',hist:'Овал у реки Тама.'},
  // 0.61 (ТЗ 7.2): этапы чемпионата мира, которых не было в календаре. Годы и трассы — claude/issledovanie-0.61.md
  {id:'argp',c:'intl',host:'es',t:'circuit',km:380,m:0,mo:{1960:1},years:[...range(1953,1958),1960],name:'Гран-при Аргентины',
    win1:'Альберто Аскари (Ferrari)',hist1:'Буэнос-Айрес, 18 января 1953 года: чемпионат мира впервые начался за океаном, в южное лето.',hist:'Автодром Буэнос-Айреса: сезон открывается в январе.'},
  {id:'esgp',c:'intl',host:'es',t:'circuit',km:440,m:9,years:[1951,1954],name:'Гран-при Испании',hist:'Педральбес: широкие проспекты Барселоны. Последняя гонка сезона, в конце октября.'},
  {id:'ptgp',c:'intl',host:'es',t:'circuit',km:375,m:7,years:[1958,1959,1960],name:'Гран-при Португалии',hist:'Городская трасса Боавишта в Порту.',hy:{1959:'Трасса в Лиссабоне.',1960:'Городская трасса Боавишта в Порту.'}},
  {id:'magp',c:'intl',host:'ly',t:'circuit',km:400,m:9,years:[1958],name:'Гран-при Марокко',hist:'Касабланка, 19 октября 1958 года: последний этап сезона.'},
  {id:'usgp',c:'us',t:'circuit',km:350,m:11,mo:{1960:10},years:[1959,1960],name:'Гран-при США',hist:'Аэродром Себринг во Флориде, 12 декабря 1959 года.',hy:{1960:'Риверсайд в Калифорнии, 20 ноября 1960 года.'}},
  {id:'nlgp',c:'intl',host:'nl',t:'circuit',km:400,m:7,mo:{1948:7,1949:6,1950:6,1951:6,1952:7,1953:5,1955:5,1958:4,1959:4,1960:5},years:[...range(1948,1953),1955,...range(1958,1960)],name:'Гран-при Нидерландов',
    win1:'Принц Бира (Maserati)',hist1:'Зандворт: трасса среди дюн на берегу Северного моря, построенная на дорогах военного времени.',hist:'Зандворт среди дюн.'},
  {id:'bgp',c:'uk',t:'circuit',km:400,m:6,mo:{1948:9,1949:4,1950:4},years:range(1948,1960),name:'Гран-при Великобритании',
    win1:'Луиджи Виллорези (Maserati)',hist1:'Первый послевоенный Гран-при Британии — на бывшем аэродроме бомбардировщиков Сильверстоун.',hist:'Сильверстоун.',hy:{1955:'Эйнтри под Ливерпулем.',1956:'Сильверстоун.',1957:'Эйнтри под Ливерпулем.',1958:'Сильверстоун.',1959:'Эйнтри под Ливерпулем.',1960:'Сильверстоун.'}},
  {id:'mcrally',c:'intl',host:'mc',t:'rally',km:3500,m:0,years:[...range(1930,1939),...range(1949,1960)],name:'Ралли Монте-Карло',
    hist:'Январь: экипажи стартуют из столиц Европы и сходятся в Монако — снег, лёд и перевалы на туристических машинах.'},
  {id:'panam',c:'intl',host:'es',t:'road',km:3100,m:4,mo:{1951:10,1952:10,1953:10,1954:10},years:range(1950,1954),name:'Каррера Панамерикана',
    hist1:'Гонка через всю Мексику по новому Панамериканскому шоссе: от границы США до границы Гватемалы, несколько дней по горам и пустыне.',hist:'Мексика из конца в конец по Панамериканскому шоссе.'},
  {id:'sebring',c:'intl',host:'us',t:'endurance',km:1600,m:2,years:range(1952,1960),name:'12 часов Себринга',
    hist1:'Первая в Америке гонка на выносливость по европейским правилам — на бетоне бывшего военного аэродрома во Флориде.',hist:'Бывший аэродром во Флориде.'},
  {id:'nurb1000',c:'intl',host:'de',t:'endurance',km:1000,m:7,mo:{1956:4,1957:4,1958:5,1959:5,1960:4},track:'nurb',years:[1953,...range(1956,1960)],name:'1000 км Нюрбургринга',
    hist1:'Тысяча километров по Северной петле — гонка чемпионата мира спортивных машин.',hist:'Северная петля Нюрбургринга.'},
  {id:'bonneville',c:'us',t:'sprint',km:2,m:7,years:range(1949,1960),name:'Неделя скорости в Бонневиле',
    hist1:'Высохшее соляное озеро в Юте: любители «хот-родов» меряются скоростью на мерной миле. На той же соли с 1935 года ставят мировые рекорды.',hist:'Соль Бонневиля.'}];
// годы с особым местом или историей (продолжения серий)
const R60_OV={
  'itgp-1937':{track:null,hist:'Единственный раз — в Ливорно, на улицах у моря.'},'itgp-1947':{track:null,hist:'Парк Семпионе в Милане: Монца ещё не восстановлена после войны.'},'itgp-1948':{track:null,hist:'Парк Валентино в Турине.'},
  'degp-1959':{track:null,hist:'Единственный раз после войны — на АФУС в Берлине: две прямые автобана и крутой кирпичный вираж.'},
  'targa-1937':{track:null,hist:'Не в горах, а в парке Фаворита в Палермо — для малолитражных гоночных машин.'},'targa-1938':{track:null,hist:'Парк Фаворита в Палермо.'},'targa-1939':{track:null,hist:'Парк Фаворита в Палермо.'},'targa-1940':{track:null,hist:'Парк Фаворита в Палермо.'},
  'tt-1937':{hist:'Донингтон-парк: Турист Трофи впервые на английской земле.'},'tt-1938':{hist:'Донингтон-парк.'},'tt-1950':{hist:'Дандрод под Белфастом: узкие дороги Ольстера.'},'tt-1958':{hist:'Гудвуд — бывший аэродром на юге Англии.'},
  'mille-1940':{hist:'«Гран-при Брешии»: вместо тысячи миль по Италии — короткий круг Брешиа — Кремона — Мантуя, девять раз.'},
  'mille-1957':{hist:'Последняя «Тысяча миль»: у Гвидиццоло разбился Ferrari Альфонсо де Портаго — погибли он, штурман и девять зрителей. После этого гонку запретили.'},
  'begp-1946':{hist:'Не в Спа, а в парке Буа-де-ла-Камбр в Брюсселе.'},
  'monaco-1952':{hist:'Гонка спортивных машин, а не Гран-при.'},'monaco-1955':{hist:'Улицы Монте-Карло. В этом году Альберто Аскари на Lancia вылетел с трассы прямо в гавань — и выплыл.'},
  'indy-1946':{hist:'Первая «пятисотка» после войны: Спидвей купил Тони Халман и привёл в порядок.'}};
{const add=(r,y,i,news)=>{const nm=r.nm?Object.keys(r.nm).filter(k=>y>=+k).map(k=>r.nm[k]).pop():null;
    const rc={id:r.id,key:r.id+'-'+y,y,m:(r.mo&&r.mo[y]!==undefined)?r.mo[y]:r.m,c:r.c,t:(r.ty&&r.ty[y])||r.t,km:r.km,track:r.track,crowd:r.crowd,terr:r.terr,name:nm||r.name,
      win:news&&i===0?(r.win1||null):null,hist:news&&i===0?(r.hist1||r.hist):((r.hy&&Object.keys(r.hy).filter(k=>y>=+k).map(k=>r.hy[k]).pop())||r.hist),first:!!(news&&i===0&&r.win1),y60:1};
    const ov=R60_OV[rc.key];if(ov){Object.assign(rc,ov);if(ov.track===null)delete rc.track;}
    if(!rc.terr)delete rc.terr;if(r.host)rc.host=r.host;RACES.push(rc);};
  R60_REC.forEach(x=>{const r=RACE_REC.find(q=>q.id===x.id);if(!r)return;const b=Object.assign({},r,x);x.years.forEach(y=>{if(!RACES.some(q=>q.key===r.id+'-'+y))add(b,y,1,false);});});
  R60_NEW.forEach(r=>r.years.forEach((y,i)=>{if(!RACES.some(q=>q.key===r.id+'-'+y))add(r,y,i,r.id!=='monaco');}));
  const IMG={monaco:'Monaco Grand Prix',begp:'Belgian Grand Prix',czgp:'Czechoslovakian Grand Prix',tripoli:'Tripoli Grand Prix',swissgp:'Swiss Grand Prix',segp:'Swedish Grand Prix',sewinter:'Swedish Winter Grand Prix',
    tamagawa:'Tamagawa Speedway',nlgp:'Dutch Grand Prix',bgp:'British Grand Prix',mcrally:'Monte Carlo Rally',panam:'Carrera Panamericana',sebring:'12 Hours of Sebring',nurb1000:'1000 km Nürburgring',bonneville:'Bonneville Speedway',
    gpacf:'French Grand Prix',itgp:'Italian Grand Prix',degp:'German Grand Prix',indy:'Indianapolis 500',lemans:'24 Hours of Le Mans',mille:'Mille Miglia',targa:'Targa Florio',tt:'RAC Tourist Trophy',acerbo:'Coppa Acerbo'};
  MAJOR_IDS.push('begp','czgp','tripoli','swissgp','bgp','nlgp','panam','sebring','nurb1000','segp','argp','esgp','ptgp','magp','usgp','mcrally');
  RACES.forEach(r=>{if(!r.y60)return;r.name=String(r.name).trim();r.img=IMG[r.id]||'';if(MAJOR_IDS.includes(r.id))r.major=1;if(!r.host)r.host=r.c==='intl'?'fr':r.c;});
  // 0.61 (решение автора 5 декабря): легендарные гонки есть всегда; проходные убираются, когда год плотный, — не больше двенадцати гонок в год
  for(let y=1930;y<=1960;y++)for(const id of R60_DROP){if(RACES.filter(r=>r.y===y).length<=R60_CAP)break;const i=RACES.findIndex(r=>r.y===y&&r.id===id&&!r.major&&!(id==='acerbo'&&y===1957));if(i>=0)RACES.splice(i,1);}
  RACES.sort((a,b)=>a.y-b.y||a.m-b.m);}
/* ---------- заводские команды 1930–1960 ----------
   Годы команд — по источникам; сила (str) — оценка по итогам эпохи, как у команд двадцатых. Эпохи одной марки — разными строками
   (как Peugeot в 015-racing-data.js): Alfa Romeo тридцатых проигрывала немцам, «Альфетта» 1946–1951 годов почти не проигрывала. */
{const T=n=>RACE_TEAMS.find(t=>t.n===n&&t.to>=1929),X=(n,o)=>{const t=T(n);if(t)Object.assign(t,o);};
  X('Alfa Romeo',{to:1933});X('Maserati',{to:1939,indy:[1938,1939]});X('Bugatti',{to:1933});X('Bentley',{to:1930});X('Miller',{to:1933});X('Duesenberg',{to:1933});X('Talbot',{to:1930});
  RACE_TEAMS.push(
    {n:'Alfa Romeo',c:'it',from:1934,to:1939,str:1.02,mq:['Alfa Romeo'],endur:1.1},
    {n:'Alfa Romeo',c:'it',from:1946,to:1951,gap:[1949,1949],str:1.25,mq:['Alfa Romeo']},
    {n:'Maserati',c:'it',from:1946,to:1957,str:1.06,mq:['Maserati'],indy:[1938,1941]},
    {n:'Bugatti',c:'fr',from:1934,to:1939,str:0.96,mq:['Bugatti'],pk:'bugatti',endur:1.12},
    {n:'Mercedes-Benz',c:'de',from:1934,to:1939,str:1.24,mq:['Mercedes-Benz'],pk:'maybach'},
    {n:'Mercedes-Benz',c:'de',from:1952,to:1955,gap:[1953,1953],str:1.26,mq:['Mercedes-Benz'],pk:'maybach'},
    {n:'Auto Union',c:'de',from:1934,to:1939,str:1.2,mq:['Auto Union'],pk:'horch'},
    {n:'Talbot-Lago',c:'fr',from:1936,to:1954,gap:[1940,1945],str:0.98,mq:['Talbot-Lago'],endur:1.05},
    {n:'Delahaye',c:'fr',from:1935,to:1939,str:0.98,mq:['Delahaye'],endur:1.08},
    {n:'ERA',c:'uk',from:1934,to:1952,gap:[1940,1945],str:0.9,mq:['ERA']},
    {n:'Ferrari',c:'it',from:1947,to:1960,str:1.16,mq:['Ferrari'],pk:'ferrari',indy:[1952,1952],endur:1.05},
    {n:'Gordini',c:'fr',from:1946,to:1957,str:0.9,mq:['Gordini']},
    {n:'Lancia',c:'it',from:1953,to:1955,str:1.1,mq:['Lancia']},
    {n:'Jaguar',c:'uk',from:1950,to:1957,str:1.06,mq:['Jaguar'],endur:1.12},
    {n:'Aston Martin',c:'uk',from:1949,to:1960,str:1.0,mq:['Aston Martin'],endur:1.06},
    {n:'Porsche',c:'de',from:1951,to:1960,str:0.95,mq:['Porsche'],endur:1.06},
    {n:'BRM',c:'uk',from:1950,to:1960,str:0.98,mq:['BRM']},
    {n:'Vanwall',c:'uk',from:1956,to:1958,str:1.12,mq:['Vanwall']},
    {n:'Cooper',c:'uk',from:1950,to:1957,str:0.92,mq:['Cooper']},
    {n:'Cooper',c:'uk',from:1958,to:1960,str:1.2,mq:['Cooper']},
    {n:'Lotus',c:'uk',from:1955,to:1960,str:1.0,mq:['Lotus']},
    {n:'Offenhauser',c:'us',indyOnly:1,from:1934,to:1960,gap:[1942,1945],str:1.06,mq:['Offenhauser']},
    {n:'Kurtis Kraft',c:'us',indyOnly:1,from:1948,to:1960,str:1.1,mq:['Kurtis Kraft']},
    {n:'Watson',c:'us',indyOnly:1,from:1956,to:1960,str:1.12,mq:['Watson']},
    {n:'Novi',c:'us',indyOnly:1,from:1941,to:1958,gap:[1942,1945],str:1.0,mq:['Novi']});}
/* ---------- гонщики 1930–1960 ---------- */
{const D=id=>DRIVERS.find(d=>d.id===id),addMq=(id,...m)=>{const d=D(id);if(d)m.forEach(x=>{if(!d.mq.includes(x))d.mq.push(x);});};
  addMq('caracciola','Alfa Romeo');addMq('nuvolari','Auto Union','Maserati');addMq('varzi','Auto Union','Maserati');addMq('chiron','Mercedes-Benz','Talbot-Lago','Maserati');addMq('stuck','Auto Union');
  addMq('etancelin','Talbot-Lago');addMq('shaw','Offenhauser');addMq('meyer','Offenhauser');addMq('benoist','Bugatti');
  const P=(id,n,nat,from,to,sk,mq,note)=>DRIVERS.push({id,n,nat,from,to,sk,mq,note:note||''});
  P('rosemeyer','Бернд Роземайер','Германия',1935,1938,0.95,['Auto Union'],'Чемпион Европы 1936 года; погиб в январе 1938-го при попытке рекорда скорости на автобане');
  P('brauchitsch','Манфред фон Браухич','Германия',1932,1939,0.86,['Mercedes-Benz']);
  P('lang','Герман Ланг','Германия',1935,1954,0.88,['Mercedes-Benz'],'Бывший механик Mercedes; трижды подряд выиграл Гран-при Триполи (1937–1939), в 1952 году — Ле-Ман');
  P('fagioli','Луиджи Фаджоли','Италия',1930,1952,0.88,['Maserati','Alfa Romeo','Mercedes-Benz','Auto Union','Lancia']);
  P('seaman','Ричард Симен','Великобритания',1934,1939,0.86,['ERA','Mercedes-Benz'],'Выиграл Гран-при Германии 1938 года');
  P('hasse','Рудольф Хассе','Германия',1936,1939,0.8,['Auto Union'],'Выиграл Гран-при Бельгии 1937 года');
  P('wimille','Жан-Пьер Вимиль','Франция',1930,1949,0.92,['Bugatti','Alfa Romeo'],'Дважды выиграл Ле-Ман — в 1937 и 1939 годах');
  P('sommer','Раймон Соммер','Франция',1931,1950,0.86,['Alfa Romeo','Maserati','Talbot-Lago','Ferrari']);
  P('dreyfus','Рене Дрейфюс','Франция',1930,1952,0.84,['Bugatti','Maserati','Delahaye','Talbot-Lago'],'Выиграл Гран-при Монако 1930 года');
  P('veyron','Пьер Вейрон','Франция',1933,1939,0.8,['Bugatti'],'Вместе с Вимилем выиграл Ле-Ман 1939 года');
  P('chinetti','Луиджи Кинетти','Италия',1932,1953,0.82,['Alfa Romeo','Ferrari'],'Трижды выиграл Ле-Ман: 1932, 1934 и 1949 годы');
  P('farina','Джузеппе Фарина','Италия',1933,1955,0.9,['Alfa Romeo','Maserati','Ferrari'],'Первый чемпион мира — 1950 год');
  P('ascari_a','Альберто Аскари','Италия',1940,1955,0.95,['Ferrari','Lancia','Maserati'],'Чемпион мира 1952 и 1953 годов');
  P('fangio','Хуан Мануэль Фанхио','Аргентина',1949,1958,0.98,['Maserati','Alfa Romeo','Mercedes-Benz','Ferrari'],'Пять титулов чемпиона мира');
  P('gonzalez','Хосе Фройлан Гонсалес','Аргентина',1950,1960,0.88,['Ferrari','Maserati'],'Первая победа Ferrari в чемпионате мира — Сильверстоун, 1951 год');
  P('villoresi','Луиджи Виллорези','Италия',1936,1958,0.86,['Maserati','Ferrari','Lancia']);
  P('taruffi','Пьеро Таруффи','Италия',1930,1957,0.84,['Alfa Romeo','Maserati','Ferrari','Mercedes-Benz'],'Выиграл последнюю «Тысячу миль» — 1957 года');
  P('musso','Луиджи Муссо','Италия',1953,1958,0.84,['Maserati','Ferrari']);
  P('rosier','Луи Розье','Франция',1938,1956,0.8,['Talbot-Lago','Ferrari','Maserati'],'Выиграл Ле-Ман 1950 года, почти всю гонку за рулём сам');
  P('moss','Стирлинг Мосс','Великобритания',1948,1960,0.96,['Cooper','Maserati','Mercedes-Benz','Vanwall','Jaguar','Aston Martin','BRM','Lotus']);
  P('hawthorn','Майк Хоторн','Великобритания',1951,1958,0.9,['Cooper','Ferrari','Jaguar','Vanwall','BRM'],'Чемпион мира 1958 года');
  P('collins','Питер Коллинз','Великобритания',1952,1958,0.87,['Aston Martin','Ferrari','Maserati']);
  P('brooks','Тони Брукс','Великобритания',1955,1960,0.88,['Vanwall','Ferrari','BRM','Aston Martin']);
  P('brabham','Джек Брэбем','Австралия',1955,1960,0.9,['Cooper'],'Чемпион мира 1959 и 1960 годов');
  P('mclaren','Брюс Макларен','Новая Зеландия',1958,1960,0.84,['Cooper']);
  P('phill','Фил Хилл','США',1955,1960,0.86,['Ferrari']);
  P('trips','Вольфганг фон Трипс','Германия',1956,1960,0.84,['Ferrari','Porsche']);
  P('behra','Жан Бера','Франция',1950,1959,0.85,['Gordini','Maserati','Ferrari','BRM','Porsche']);
  P('trintignant','Морис Трентиньян','Франция',1938,1960,0.83,['Gordini','Ferrari','Bugatti','Cooper'],'Выиграл Ле-Ман 1954 года и Гран-при Монако 1955 и 1958 годов');
  P('kling','Карл Клинг','Германия',1950,1955,0.82,['Mercedes-Benz'],'Выиграл «Карреру Панамерикану» 1952 года');
  P('castellotti','Эудженио Кастеллотти','Италия',1953,1957,0.84,['Lancia','Ferrari']);
  P('bira','Принц Бира','Сиам',1935,1954,0.83,['ERA','Maserati','Gordini']);
  P('mays','Реймонд Мейс','Великобритания',1934,1949,0.78,['ERA']);
  P('hamilton_d','Данкан Гамильтон','Великобритания',1950,1958,0.8,['Jaguar'],'Вместе с Тони Ролтом выиграл Ле-Ман 1953 года');
  P('rolt','Тони Ролт','Великобритания',1950,1955,0.8,['Jaguar']);
  P('flockhart','Рон Флокхарт','Великобритания',1954,1960,0.8,['Jaguar','BRM'],'Дважды выиграл Ле-Ман — 1956 и 1957 годы');
  P('salvadori','Рой Сальвадори','Великобритания',1952,1960,0.81,['Aston Martin','Cooper']);
  P('shelby','Кэрролл Шелби','США',1954,1960,0.8,['Aston Martin'],'Вместе с Роем Сальвадори выиграл Ле-Ман 1959 года');
  P('rose','Маури Роуз','США',1933,1951,0.84,['Offenhauser'],'Трижды выиграл Инди-500: 1941 (вдвоём), 1947 и 1948 годы');
  P('vukovich','Билл Вукович','США',1950,1955,0.88,['Kurtis Kraft','Offenhauser'],'Дважды выиграл Инди-500 — 1953 и 1954 годы; погиб на ней в 1955-м');
  P('ward','Роджер Уорд','США',1951,1960,0.85,['Watson','Kurtis Kraft','Offenhauser'],'Выиграл Инди-500 1959 года');
  P('bryan','Джимми Брайан','США',1952,1960,0.85,['Kurtis Kraft','Offenhauser','Watson'],'Выиграл Инди-500 1958 года');
  P('rathmann','Джим Ратманн','США',1949,1960,0.84,['Watson','Kurtis Kraft','Offenhauser'],'Выиграл Инди-500 1960 года');
  P('hepburn','Ральф Хепберн','США',1930,1948,0.8,['Novi','Offenhauser']);}
