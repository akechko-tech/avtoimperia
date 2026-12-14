/* ================= 0.80, блок 5 (ТЗ 8.19, 8.39 п. 4 и 6): СТАРТОВЫЙ ПАКЕТ ГЕРОЯ, ЕГО МОДЕЛИ ПО ИСТОРИИ, «ПЕРВЫЙ В МИРЕ» =================
   Данные — 01f2-heropack80-data.js (модели героев по истории и паспорта героев из исследований помощников, с источниками).
   1. Легенды героя — его модели по истории: каждая модель из HERO_MODELS80, которой ещё нет среди легенд героя (по году ±1),
      становится легендой с годом выхода, классом, мощностью мотора и тем, что она сделала в истории. Узлы — из каталога игры
      по классу и году, мотор — ближайший по мощности (как у эталонов, 10o-refs80.js). Первой моделью партии такая легенда
      не становится (nostart) — первая модель героя осталась прежней.
   2. Модели следующих лет — уже в работе (8.19, п. 3): при историческом старте героя модели, вышедшие в истории в следующие
      три года, стоят в «Моделях» проектами в разработке — оплаченными, с месяцем готовности по истории (не меньше трёх
      месяцев) и знаком легенды. Ограничение «две легенды на марку» (0.32) их не считает: это не выбор игрока, а багаж марки.
   3. КБ с запасом от покровителя (8.19, п. 5): если в паспорте есть покровитель (SKF у «Вольво», ткацкое дело отца у Тоёды…),
      первые пять лет разработка новой модели дешевле на 15 %.
   4. Карточка «Путь героя» в «Империи»: в чём марка была сильна и слаба по истории (с годами), уникальное, партнёры, путь,
      преемники — из паспорта (8.19, п. 11–12, «видно игроку»).
   5. «Первый в мире» (8.39, п. 6): место в мире по выпуску — отдельно автомобили и мотоциклы; в месяц, когда фирма стала первой,
      — газета, строка в журнале и трофей. */
const HM_KIND80={people:'people',middle:'middle',lux:'lux',sport:'sport',truck:'truck',van:'van',bus:'bus',moto:'moto',moped:'moped',scooter:'scooter',tractor:'tractor'};
function hmKind80(r){if(r.cls==='mini')return r.y>=1936?'mini':'people';return HM_KIND80[r.cls]||null;}
function heroDesign80(r){const kind=hmKind80(r);let d;try{d=refWorld(()=>rivalDesign(kind,r.y));}catch(e){errQuiet(e);d=rivalDesign('people',r.y);}d={...d};delete d.rhp;
  if(r.hp>0){const be=byId(ENGINES,d.e),e=refEngine80(r.hp,r.y,be);if(e)d.e=e;}d.t=d.t||KIND_TRIM[kind]||'t0';return d;}
const HM_LEG80={};   // герой → его легенды из истории
(function(){const L00={};for(const h in LEGENDS)L00[h]=LEGENDS[h].slice();   // сверка — только с прежними легендами
  for(let i=0;i<HERO_MODELS80.length;i++){const r=HERO_MODELS80[i],kind=hmKind80(r);if(!kind||r.fail)continue;
    const L0=L00[r.h]||null;if(L0&&L0.some(L=>Math.abs(L.y-r.y)<=1&&(L.kind===kind||!kind)))continue;
    const L={id:'h80_'+r.h+'_'+i,name:r.n,y:r.y,m:r.m,kind,rep:3,hist80:1,nostart:1,fx:{appeal:1.12,cost:1},t:r.f?r.f.charAt(0).toUpperCase()+r.f.slice(1)+'.':`${r.n} — модель марки ${r.y} года.`,row:r};
    let dd=null;Object.defineProperty(L,'d',{get(){return dd||(dd=heroDesign80(r));},enumerable:true,configurable:true});
    (LEGENDS[r.h]=LEGENDS[r.h]||[]).push(L);LEGEND_BY[L.id]=L;(HM_LEG80[r.h]=HM_LEG80[r.h]||[]).push(L);}
  for(const h in HM_LEG80)LEGENDS[h].sort((a,b)=>a.y-b.y);})();
// старт героя по истории: модели следующих трёх лет — в разработке
function heroPack80(s){if(!s||s.pack80||s.brandRef||!HERO_START[s.pioneer])return;s.pack80=1;const t0=mi(s),L=(HM_LEG80[s.pioneer]||[]).filter(x=>{const t=(x.y-1895)*12+(x.m||0);return t>t0&&t<=t0+36;}).slice(0,3);
  for(const x of L){let d;try{d=x.d;}catch(e){errQuiet(e);continue;}if(!d||!d.e)continue;const t=(x.y-1895)*12+(x.m||0),mo=Math.max(3,t-t0);
    const m={id:s.nextId++,name:x.name,e:d.e,g:d.g,c:d.c,k:d.k,b:d.b,t:d.t,w:d.w,legend:x.id,hist80:1,paint:PAINTS[0].id,price:0,plan:'auto',status:'dev',devLeft:mo,devT:mo,launched:0,stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:0,fc:0};
    try{m.eq=eqAuto(m,segOf(m),s);}catch(e){errQuiet(e);m.eq=[];}try{m.price=Math.round(refPrice(m,s)/10)*10;}catch(e){errQuiet(e);}
    s.models.push(m);addLog(`В разработке — «${x.name}»: в истории вышла ${x.m!=null?MONTHS[x.m].toLowerCase()+' ':''}${x.y} года. Проект уже оплачен, готовность — через ${mo} мес.`,'good');}
  // первая модель — та, с которой марка вышла на рынок (8.19, п. 1): модель героя из истории того же года и вида (Dream D у Хонды)
  const m0=s.models.find(m=>m.status==='prod'),F=(HM_LEG80[s.pioneer]||[]).find(x=>{const t=(x.y-1895)*12+(x.m||0);return t>=t0-12&&t<=t0+1&&m0&&isMoto(m0)===['moto','moped','scooter'].includes(x.kind);});
  if(m0&&F&&!m0.legend){try{const d=F.d;if(d&&d.e){Object.assign(m0,{name:F.name,e:d.e,g:d.g,c:d.c,k:d.k,b:d.b,t:d.t,w:d.w,legend:F.id});try{m0.price=Math.round(refPrice(m0,s)/10)*10;}catch(e){errQuiet(e);}}}catch(e){errQuiet(e);}}
  if(s.pioneer==='honda'&&s.y<=1950)s.workers=Math.max(s.workers||0,34);   // 8.23, п. 1: Honda Motor основана с 34 работниками (история Honda)
  const P=HERO_PASS80[s.pioneer];if(P&&P.patron)s.patron80={until:s.y+5,who:P.patron[0]};}
{const ng=newGame;newGame=function(pioneer){const r=ng.apply(this,arguments);try{if(!START1895&&G&&G.pioneer===pioneer&&!(HERO_START[pioneer]&&HERO_START[pioneer].moto&&MOTO_NG80))heroPack80(G);}catch(e){errQuiet(e);}return r;};}
// мотоциклетный герой начинает через newMotoGame (105e-moto.js): пакет — после того, как мастерская перенесена в его год
let MOTO_NG80=0;
if(typeof newMotoGame==='function'){const nm=newMotoGame;newMotoGame=function(pioneer){MOTO_NG80++;let r;try{r=nm.apply(this,arguments);}finally{MOTO_NG80--;}try{if(!START1895&&G&&G.pioneer===pioneer){delete G.pack80;heroPack80(G);}}catch(e){errQuiet(e);}return r;};}
{const f0=devCost;devCost=function(md,s){const v=f0.apply(this,arguments);s=s||G;return s&&s.patron80&&s.y<s.patron80.until?Math.round(v*0.85/100)*100:v;};}
// карточка «Путь героя»
function heroPassHTML80(s){const P=s&&!s.brandRef&&HERO_PASS80[s.pioneer];if(!P)return '';const yr=s.y,inY=t=>{const m=String(t||'').match(/(\d{4})\D*(\d{4})?/);if(!m)return true;const a=+m[1],b=m[2]?+m[2]:/–\s*$/.test(t)?9999:a;return yr>=a-2&&yr<=b+2;};
  const li=(a,cl)=>`<li class="${cl}"><p><b>${esc(a[0])}</b>${a[1]?` <span class="muted">(${esc(a[1])})</span>`:''}${a[2]?` — ${esc(a[2])}`:''}${a[3]?` <span class="muted">· закрыто: ${esc(a[3])}</span>`:''}</p></li>`;
  const st=P.str.filter(a=>inY(a[1])),wk=P.weak.filter(a=>inY(a[1]));
  const body=`${P.u?`<p class="small" style="margin-top:4px">${esc(P.u)}</p>`:''}
    ${st.length?`<div class="label" style="margin-top:8px">Сильные стороны — по истории${st.length<P.str.length?', в эти годы':''}</div><ul class="log">${st.map(a=>li(a,'good')).join('')}</ul>`:''}
    ${wk.length?`<div class="label" style="margin-top:8px">Слабые стороны</div><ul class="log">${wk.map(a=>li(a,'warn')).join('')}</ul>`:''}
    ${P.part.length?`<div class="label" style="margin-top:8px">Партнёры на старте</div><ul class="log">${P.part.map(a=>`<li><p><b>${esc(a[0])}</b> — ${esc(a[1])}</p></li>`).join('')}</ul>`:''}
    ${s.patron80&&s.y<s.patron80.until?`<p class="small good" style="margin-top:6px">КБ с запасом от покровителя (${esc(s.patron80.who)}): новая модель дешевле на 15 % до ${s.patron80.until} года.</p>`:''}
    ${s.succ80&&s.succ80.name?`<p class="small" style="margin-top:6px">Сейчас во главе — <b>${esc(s.succ80.name)}</b> (с ${s.succ80.y} года)${s.succ80.role?`: ${esc(s.succ80.role)}`:''}.</p>`:''}
    ${P.path?`<div class="label" style="margin-top:8px">Путь в истории</div><p class="small">${esc(P.path)}</p>`:''}
    ${P.succ.length?`<div class="label" style="margin-top:8px">Кто вёл марку дальше</div><ul class="log">${P.succ.map(a=>`<li><p><b>${esc(a[0])}</b>${a[1]?` <span class="muted">с ${a[1]}${a[2]?' по '+a[2]:''}</span>`:''}${a[3]?` — ${esc(a[3])}`:''}</p></li>`).join('')}</ul>`:''}
    <p class="small muted" style="margin-top:6px">По паспорту героя (исследование с источниками). Это подсказка, а не рельсы: путь можно выбрать свой.</p>`;
  return foldCard('herop80',false,`<h2>Путь героя</h2>`,body,P.u?P.u.slice(0,90)+(P.u.length>90?'…':''):'сильные и слабые стороны по истории');}
/* ---------- «первый в мире»: место по выпуску — автомобили и мотоциклы отдельно ---------- */
function worldRank80(s,mo){const L=s.last;if(!L||!L.mk)return null;let me=0;for(const c in L.mk){const k=L.mk[c];me+=mo?(k.msold||0):(k.sold||0);}me*=12;if(me<=0)return null;
  const T=mo?MCOMPS:COMPS,V={};for(const c in T)for(const cp of T[c]){if(pkIs(cp,s)||cp.imp||/^(Импорт|Ввоз)/.test(cp.n))continue;const g=(typeof BRAND_GROUP!=='undefined'&&BRAND_GROUP[cp.n])||String(cp.n).split(/\s*[(/]/)[0].trim();
    let v=0;try{v=compVol(cp,s);}catch(e){errQuiet(e);}if(v>0)V[g]=(V[g]||0)+v;}
  const L2=Object.entries(V).sort((a,b)=>b[1]-a[1]);let place=1;for(const [,v] of L2)if(v>me)place++;return {place,me,top:L2[0]||null,n:L2.length+1};}
function firstCheck80(s){if(!s||s.over||s.m!==11)return;for(const mo of [false,true]){const k=mo?'moto':'car';if((s.first80||{})[k])continue;const R=worldRank80(s,mo);if(!R||R.place!==1)continue;
    (s.first80=s.first80||{})[k]={y:s.y};const what=mo?'мотоциклов':'автомобилей';
    addLog(`🌍 «${s.company}» — первая в мире по выпуску ${what}: ${fmtN(Math.round(R.me))} в год${R.top?`, впереди ${R.top[0]}`:''}.`,'good');
    try{trophyAdd(s,{kind:'goal',title:`Первые в мире: ${what}`,sub:`${s.y} год`,story:`За год «${s.company}» выпустила больше ${what}, чем любая марка мира.`,key:'first80'+k,y:s.y,m:s.m});}catch(e){errQuiet(e);}
    try{pushEvent({kicker:'Мир',title:`Первые в мире`,deck:`«${s.company}» выпускает больше ${what}, чем любая марка мира`,text:`За год — ${fmtN(Math.round(R.me))}. Ещё недавно впереди была ${R.top?R.top[0]:'другая марка'}.`,mean:'Имя марки знают во всех странах.',choices:[['Понятно','ok']]},true);}catch(e){errQuiet(e);}}}
if(typeof chalCheck==='function'){const f0=chalCheck;chalCheck=function(s){try{firstCheck80(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=placeCard;placeCard=function(s){let h=f0.apply(this,arguments);try{const a=worldRank80(s,false),b=motoVis(s)?worldRank80(s,true):null;
    const line=[a?`автомобили — ${a.place}-е место из ${a.n}${(s.first80||{}).car?` (первые с ${s.first80.car.y} года)`:''}`:'',b?`мотоциклы — ${b.place}-е из ${b.n}${(s.first80||{}).moto?` (первые с ${s.first80.moto.y} года)`:''}`:''].filter(Boolean).join(' · ');
    if(line)h+=`<p class="small" style="margin-top:6px">В мире по выпуску за год: ${line}.</p>`;h+=heroPassHTML80(s);}catch(e){errQuiet(e);}return h;};}
/* ---------- города героев по паспортам (8.22, п. 2; 8.19, п. 11) ----------
   Город фирмы по годам — из паспортов героев (research/0.80/heroes/rec/*.json, поле company.city). Где переезд назван с годом — две строки. */
Object.assign(HERO_CITY,{agnelli:[[1895,'Турин']],austin:[[1895,'Бирмингем (Лонгбридж)']],benz:[[1883,'Мангейм']],bettmann:[[1886,'Ковентри']],bianchi:[[1885,'Милан']],
  bleriot:[[1909,'Курбевуа'],[1915,'Сюрен']],bugatti:[[1909,'Мольсем']],caproni:[[1908,'Милан']],chrysler:[[1925,'Детройт']],chung:[[1967,'Сеул'],[1968,'Ульсан']],
  citroen:[[1919,'Париж (набережная Жавель)']],curtiss:[[1909,'Хаммондспорт'],[1915,'Буффало']],dedion:[[1883,'Пюто']],dehav:[[1920,'Эджвер'],[1930,'Хатфилд']],dodge:[[1900,'Детройт']],
  durant:[[1903,'Детройт'],[1904,'Флинт']],erikson:[[1891,'Сёдертелье']],farman:[[1908,'Булонь-Бийанкур']],ferrari:[[1929,'Модена'],[1943,'Маранелло']],
  fokker:[[1912,'Берлин (Йоханнисталь)'],[1913,'Шверин'],[1919,'Амстердам']],ford:[[1899,'Детройт'],[1918,'Дирборн']],frese:[[1876,'Петербург']],gakkel:[[1909,'Петербург']],grigorovich:[[1913,'Петербург']],
  harley:[[1903,'Милуоки']],hashimoto:[[1911,'Токио']],hendee:[[1898,'Спрингфилд']],horch:[[1899,'Кёльн'],[1902,'Райхенбах'],[1904,'Цвиккау']],janecek:[[1929,'Прага']],junkers:[[1895,'Дессау']],
  lamborghini:[[1963,'Сант-Агата-Болоньезе']],lanchester:[[1899,'Бирмингем']],laurin:[[1895,'Млада-Болеслав']],ledwinka:[[1850,'Копршивнице']],leland:[[1902,'Детройт']],maybach:[[1890,'Каннштатт (Штутгарт)']],
  meller:[[1893,'Москва']],merosi:[[1910,'Милан (Портелло)']],morris:[[1912,'Оксфорд (Коули)']],nash:[[1916,'Кеноша']],olds:[[1897,'Лансинг']],opel:[[1862,'Рюссельсхайм']],
  packard:[[1899,'Уоррен'],[1903,'Детройт']],peugeot:[[1896,'Одинкур']],r_chevrolet:[[1911,'Детройт']],r_lancia:[[1906,'Турин']],r_maserati:[[1914,'Болонья'],[1940,'Модена']],r_rickenbacker:[[1921,'Детройт']],
  rao:[[1953,'Чанчунь']],renault:[[1899,'Бийанкур']],rolls:[[1903,'Лондон'],[1908,'Дерби']],ryabush:[[1916,'Москва']],sikorsky:[[1909,'Киев'],[1923,'Нью-Йорк'],[1929,'Стратфорд']],
  sopwith:[[1912,'Бруклендс'],[1913,'Кингстон-апон-Темс']],tata:[[1945,'Джамшедпур'],[1954,'Бомбей']],toyoda:[[1933,'Кария'],[1938,'Коромо']],voisin:[[1905,'Бийанкур']],volvo:[[1926,'Гётеборг']],
  wanderer:[[1885,'Хемниц']],wright:[[1909,'Дейтон']]});
/* ---------- Р7: смена во главе марки — преемник по истории ----------
   В год, когда основатель ушёл от дел или умер (паспорт героя, поле leaves), — газета и строка в журнале: кто теперь во главе
   (первый преемник паспорта, чей срок начался не позже этого года). Профиль марки остаётся; в карточке «Путь героя» — кто сейчас
   во главе. Если преемника в паспорте нет — фирму ведёт игрок (строка в списке автору). */
function heroLeave80(s){if(!s||s.brandRef||s.over||s.succ80)return;const P=HERO_PASS80[s.pioneer];if(!P||!P.leaves)return;const ly=+P.leaves[0];if(!(ly>1894)||s.y<ly)return;
  const SL=(P.succ||[]).filter(x=>x[0]),S=(()=>{const st=SL.filter(x=>x[1]!=null&&+x[1]<=s.y+1).sort((a,b)=>b[1]-a[1]);/* 0.81: срок учитывается — у «Форда» 1964 года не Макнамара (1960), а Генри Форд II (1945–1980) */return st.find(x=>x[2]!=null&&+x[2]>=s.y)||st.find(x=>x[2]==null)||st[0];})()||SL.find(x=>x[1]==null)||SL[0]||null,PI=PIONEERS[s.pioneer],who=PI?PI.name:'Основатель';
  s.succ80={y:s.y,name:S?S[0]:null,role:S?S[3]:''};
  addLog(`👤 ${who}: ${P.leaves[1]||'уходит от дел'}.${S?` Во главе «${s.company}» — ${S[0]}${S[3]?' ('+S[3]+')':''}.`:''}`,'hist');
  try{pushEvent({kicker:'Смена во главе',title:S?`Во главе «${s.company}» — ${S[0]}`:`${who} уходит от дел`,deck:P.leaves[1]||'',text:`${who} — ${P.leaves[1]||'уходит от дел'}.${S?`\n${S[0]}: ${S[3]||'ведёт марку дальше'}.`:'\nПреемника в истории нет — марку ведёте вы.'}`,mean:'Курс марки — прежний; кто во главе — в «Империи», карточка «Путь героя».',choices:[['Понятно','ok']]},true);}catch(e){errQuiet(e);}}
if(typeof chalCheck==='function'){const f0=chalCheck;chalCheck=function(s){try{heroLeave80(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
/* ---------- М8: Киитиро Тоёда и «Тойота» ----------
   28 августа 1937 года автомобильный отдел стал отдельной фирмой Toyota Motor Co.: имя «Тойота» — восемь черт, на счастье, и легче
   звучит. Фирма героя, названная по умолчанию «Тоёда», с этого месяца — «Тойота» (своё имя игрока не трогаем). */
function toyotaName80(s){if(!s||s.pioneer!=='toyoda'||s.brandRef||s.company!=='Тоёда'||s.y*12+s.m<1937*12+7)return;s.company='Тойота';
  addLog('28 августа 1937 года автомобильный отдел стал фирмой «Тойота»: имя пишется восемью чертами — на счастье — и звучит легче, чем «Тоёда».','hist');}
if(typeof chalCheck==='function'){const f0=chalCheck;chalCheck=function(s){try{toyotaName80(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
/* ---------- 8.29, п. 7: кризис Хонды 1954 года — событие по истории ----------
   1954 год: провал Juno K, жалобы на Dream 4E, дорогие станки из США и Европы в долг, забастовка — фирма на грани. Фудзисава уговорил
   поставщиков подождать с оплатой, а банк Mitsubishi — не закрывать кредит (история Honda; суммы и месяцы — сверить). В игре: газета
   и выбор — «как Фудзисава» (ссуда банка и отсрочка поставщикам: денег — на три месяца расходов, ссуда растёт на столько же) или
   «сократить выпуск и продать склад» (ничего не дают — решает игрок сам кнопками «Завода»). */
WORLD.push({id:'honda54',y:1954,m:2,pk:'honda',req:s=>!s.brandRef&&!s.over,title:'Хонда на грани',deck:'1954 год: Juno K не продаётся, станки куплены в долг',
  text:'Мотороллер Juno K оказался дорогим и тяжёлым, у Dream жалуются на мотор, а за новые станки из Америки и Европы ещё платить. Фудзисава объезжает поставщиков и банк.',
  textF:s=>{const n=Math.round(Math.max(0,((s.last&&(s.last.mat+s.last.wage+s.last.ovh))||0)*3)/1000)*1000;return n>0?`«Как Фудзисава»: банк Mitsubishi и поставщики дают ${money(n)} отсрочки — это три месяца расходов, ссуда вырастет на ту же сумму.`:'';},
  mean:'Отсрочка спасает кассу, но долг остаётся; сокращение выпуска — путь без новых долгов.',
  fx:()=>{},ch:[['Как Фудзисава: отсрочка','fuji'],['Сократить выпуск','cut']],
  res:{fuji:s=>{const n=Math.round(Math.max(0,((s.last&&(s.last.mat+s.last.wage+s.last.ovh))||0)*3)/1000)*1000;if(n>0){s.loan=(s.loan||0)+n;s.cash+=n;}return `Поставщики и банк согласились ждать: «{co}» получает ${money(n)} передышки.`;},
       cut:s=>'«{co}» сокращает выпуск: лишние станки и склад — под нож, долгов больше не берём.'}});
