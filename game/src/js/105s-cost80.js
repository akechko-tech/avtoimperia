/* ================= 0.80, блок 5 (ТЗ, раздел 5 и 5.16): ЦЕНА ДЕТАЛЕЙ И ПРОГРАММЫ МОДЕЛИ — ПО СТРАНЕ И ГОДУ =================
   Замер 8 декабря (свой герой 1960 года, завод по лицензии, январь 1964 года): детали — 76 % выручки в Германии, 79 % в Англии
   и 57 % в США. Причина: с правилом 0.76 детали в Европе стоят по-американски (по размеру рынка), а цены классов там — 55–65 %
   американских. Сверка: у VW материалы и покупные услуги — 61 % выручки в 1960 году и 52–55 % в 1975–1981 годах (годовые отчёты,
   claude/issledovanie-0.80-chatgpt.md, пачка 2).
   Стало: у своих поставщиков Германии, Британии, Франции, Италии и Швеции деталь дешевле американской по уровню цен страны —
   множитель (цена народного класса страны / цена в США)^0,6 (в 1964 году ≈ 0,71: доля деталей у новичка в Германии — около 60 %,
   как у VW). Ввод — плавно с 1946 по 1954 год. Япония, Корея, Индия, Китай, Чехословакия, СССР — как было (0.76: отрасль
   молодая и закрыта пошлинами). Программа новой модели (разработка и оснастка) — тоже по уровню цен страны: ×(отношение цен)^0,5
   там, где цены ниже американских. Показатели степени — мерка игры по VW, на проверку автору. */
const COST80_EU={de:1,uk:1,fr:1,it:1,se:1};
const COST80_C=new Map();
function priceLvl80(c,y){const k=c+'|'+y;if(COST80_C.has(k))return COST80_C.get(k);let r=1;try{const s={y,m:0};r=clamp(prefP('people',c,s)/Math.max(1,prefP('people','us',s)),0.3,1.6);}catch(e){return 1;}/* таблицы цен ещё не загружены — не запоминаем */if(!isFinite(r))return 1;COST80_C.set(k,r);return r;}
// множитель деталей — в 10m3-cost80.js: он должен лечь поверх правила 0.76 (10m-econ76.js), а тот файл грузится позже этого
{const f0=devCost;devCost=function(md,s){const v=f0.apply(this,arguments);s=s||G;if(!s||s.country==='us'||s.y<1920||s.soviet)return v;const r=priceLvl80(s.country,s.y);return r<1?Math.round(v*Math.pow(r,0.5)/100)*100:v;};}
/* ---------- 5.2: потолок одной модели в стране ----------
   Было: одна модель продавалась по 1,5–4 млн в год — потолка нет. Как было (пачка 2 исследований): рекорд одной модели — Ford Model T,
   2 011 125 в 1923 году; после войны в США — около миллиона (Chevrolet Impala 1965 — 1 074 925); в Европе и Японии лидер года — 0,5–0,8 млн
   (Golf в ФРГ 1980 года — 517 тыс., Corolla 1977 года — 818 тыс. по всему миру). Стало: модель игрока в стране — не больше
   2 млн в год в США до 1930 года, 1,1 млн в США потом, 0,8 млн в другой стране и не больше 40 % рынка машин страны (в США до 1930 года — 60 %: Model T в 1923 году — больше половины рынка). */
function modelCap80(c,s){const t=yf(s),base=c==='us'?(t<1930?2.0e6:1.1e6):0.8e6;let m=0;try{m=mktAt(MKT[c],t);}catch(e){errQuiet(e);}return m>0?Math.min(base,(c==='us'&&t<1930?0.6:0.4)*m):base;}
{const f0=mkCountry;mkCountry=function(c,s,models){const R=f0.apply(this,arguments);try{if(R&&R.by&&models&&models.length){const cap=modelCap80(c,s)/12;
      for(const md of models){if(!md||!md.b||isMoto(md)||isTruck(md))continue;const v=R.by[md.id];if(v>cap){R.by[md.id]=cap;(R.capped80=R.capped80||{})[md.id]=v-cap;lostTo80(R,md,c,s,v-cap);}}
      /* 8.44, п. 1: тот же потолок — у грузовика, против рынка грузовиков страны в этом месяце (работы со своим покупателем — тракторы, армия — не в счёт) */
      {const T=truckOpen80(R,models),capT=truckCapSh80(c,s)*T.M;for(const x of T.L)if(x.d>capT){const cut=truckCut80(R,x.md,c,s,x.d-capT);if(cut>0)(R.capped80=R.capped80||{})[x.md.id]=cut;}}}}catch(e){errQuiet(e);}return R;};}
/* ---------- 8.44, п. 1: грузовики — под теми же потолками, что легковые ----------
   Сохранение автора (Тоёда, апрель 1960 года; прогон на 18 месяцев вперёд): потолки 5.2 и 8.40 грузовиков не касались — на них и шёл
   весь рост: 10–12 тыс. грузовиков в месяц дома, 11–26 тыс. в Европе и Индии, 14–35 тыс. в США (19–29 % рынка грузовиков США у японской
   марки). Как было: Toyota в 1960 году вывезла около 6 тыс. машин за год; японских грузовиков в Европе не было.
   Стало: одна модель грузовика — не больше 40 % рынка грузовиков страны (в США до 1930 года — 60 %: Ford TT в 1926 году — половина рынка),
   как легковая (5.2); потолок доли чужой марки (8.40) считается и для грузовиков — та же доля, от рынка грузовиков.
   Рынок грузовиков — тот, что получился в этом месяце (соперники и вы), без работ со своим покупателем (тракторы, армия). */
function truckCapSh80(c,s){return c==='us'&&yf(s)<1930?0.6:0.4;}
function truckOpen80(R,models){const z=R.segs&&R.segs.truck,L=[];let tot=0;if(!z||!R.byU)return {L,tot:0,M:0};
  for(const md of models){if(!md||!md.b||md.probe||isMoto(md)||!isTruck(md))continue;const b=R.byU[md.id];if(!b)continue;let d=0;for(const u in b)if(!TRUCK_USE[u]||!TRUCK_USE[u].own)d+=b[u];if(d>0){L.push({md,d});tot+=d;}}
  return {L,tot,M:(z.inc||0)+tot};}
// срезать у грузовика cut машин спроса (из работ общего рынка — поровну по работам); 85 % покупателей уходят соперникам
function truckCut80(R,md,c,s,cut){const b=R.byU&&R.byU[md.id];if(!b||!(cut>0))return 0;let d=0;for(const u in b)if(!TRUCK_USE[u]||!TRUCK_USE[u].own)d+=b[u];if(!(d>0))return 0;cut=Math.min(cut,d);const k=1-cut/d;
  for(const u in b)if(!TRUCK_USE[u]||!TRUCK_USE[u].own){const x=b[u]*(1-k);b[u]-=x;const Z=R.segs.truck.uses&&R.segs.truck.uses[u];if(Z){Z.you=Math.max(0,(Z.you||0)-x);Z.riv=(Z.riv||0)+0.85*x;}}
  R.by[md.id]=Math.max(0,R.by[md.id]-cut);const z=R.segs.truck;z.you=Math.max(0,(z.you||0)-cut);z.inc=(z.inc||0)+0.85*cut;z.size=z.inc+z.you;return cut;}
// покупатель, которому не досталось машины игрока (потолок модели, потолок чужой марки), в большинстве берёт машину соперника
function lostTo80(R,md,c,s,d){try{const g=segIn80(md,c,s),z=R.segs&&R.segs[g];if(!z||!(d>0))return;z.you=Math.max(0,(z.you||0)-d);z.inc=(z.inc||0)+0.85*d;z.size=(z.inc||0)+(z.you||0);}catch(e){errQuiet(e);}}
/* ---------- 5.9: армия в войну — с потолком заказа ----------
   Было: армия брала любое число мест по издержкам. Как было: в США за 1941–1945 годы сделано около 2,4 млн военных грузовиков и 640 тыс.
   «джипов» всеми заводами — около 0,6–0,7 млн машин в год, шестая часть довоенного рынка легковых (3,7 млн в 1941 году). Стало: армия
   берёт у одной фирмы в месяц не больше 30 % довоенного (1939 года) годового рынка страны, делённого на 12 (оценка: с запасом на танки,
   моторы и вооружение). Остальные места цехов — под гражданский выпуск. */
function milCeil80(s){let m=0;try{m=mktAt(MKT[s.country],1939);}catch(e){errQuiet(e);}return m>0?Math.max(200,Math.round(0.3*m/12)):1e9;}
/* ---------- 5.4: реклама — по размеру фирмы ----------
   Было: сила рекламы насыщалась на одной и той же сумме для любой фирмы страны (adRef — от размера рынка), и помощник тратил не
   больше 0,8 этой суммы: у фирмы с 12 % рынка США 1960 года — около $2 млн в год. Как было (пачка 2 исследований): Chevrolet — $30 млн
   (1956), GM — $66 млн (1960, около полупроцента выручки), VW of America — $0,8 млн (1960). Стало: чтобы дойти до каждого своего
   покупателя, большой фирме нужна большая реклама — мерка насыщения растёт с долей фирмы в стране выше 0,4 % (степень 0,85).
   Новичку ничего не меняется; у фирмы с 12 % рынка мерка — в 18 раз выше, и помощник тратит около $60 млн в год, как GM. */
{const f0=adRef;adRef=function(s,c){const v=f0.apply(this,arguments);try{const cc=c||(s&&s.country),mk=s&&s.last&&s.last.mk&&s.last.mk[cc];
    if(mk&&mk.size>0){const sh=(mk.sold||0)/mk.size;if(sh>0.004)return v*Math.pow(sh/0.004,0.85);}}catch(e){errQuiet(e);}return v;};}
/* ---------- 8.40, п. 1; развилка 5: потолок доли чужой марки в стране ----------
   Сохранение автора (Хонда, апрель 1971 года): 29 % рынка США на шестнадцатый год в стране, со своим заводом. Как было
   (таблицы соперников игры; claude/issledovanie-0.80-chatgpt.md, пачка 3): Toyota в США — 2,2 % в 1970 году, 3,3 % в 1975-м,
   6,5 % в 1980-м (пятнадцатый год), 7,6 % в 1990-м, 9,3 % в 2000-м; VW — 5,6 % в 1970 году, на двадцатый год.
   Потолок истории: 0,45 % рынка машин страны за каждый год в стране первые 15 лет и 0,15 % за год дальше; со своим заводом — на
   четверть выше. Мерка уровней сложности (развилка 5): «Историк» и «Магнат» — вровень с историей, «Норма» — в полтора раза,
   «Лёгкая» — втрое, «Юный магнат» — без потолка. Купленная местная марка, лицензия и своя страна — без потолка: это местные
   машины. Спрос сверх потолка не продаётся: покупатель ещё не доверяет чужой марке; в «Почему продаж мало» — строка об этом. */
const FCEIL_K={hist:1,hard:1,normal:1.5,easy:3};
function foreignCeil80(s,c){if(!s||c===s.country||intIn(s,c)||licOn(s,c))return 1;const dk=FCEIL_K[s.diff||'normal'];if(!dk)return 1;
  const yrs=yrsIn80(s,c),base=0.0045*Math.min(15,yrs)+0.0015*Math.max(0,yrs-15)+0.0005;   /* 8.44: годы в стране — годы, когда машины там продавались (yrsIn80) */
  let cap=base*(impLv(s,c)>=4?1.25:1)*dk;
  // старая партия, где доля уже выше потолка: потолок не обрушивает её сразу — снижается от прежней доли на 0,4 % рынка в месяц
  const g0=s.fceil80&&s.fceil80.g&&s.fceil80.g[c];if(g0>cap)cap=Math.max(cap,g0-0.004*Math.max(0,mi(s)-s.fceil80.t));
  return Math.min(1,cap);}
function fceilFix80(s){if(!s||s.fceil80)return;s.fceil80={t:mi(s),g:{}};const L=s.last&&s.last.mk;if(!L)return;
  for(const c in L){if(c===s.country)continue;const k=L[c];if(!k||!(k.size>0))continue;const sh=(k.sold||0)/k.size;let cap=1;try{cap=foreignCeil80(s,c);}catch(e){errQuiet(e);}
    if(sh>cap*1.05){s.fceil80.g[c]=sh;try{logTo80(s,`${COUNTRIES[c].name}: у «${s.company}» — ${pct(sh,0)} рынка машин. Чужой марке столько не доверяют так скоро (у Toyota в США на пятнадцатый год было 6,5 %): доля будет снижаться к ${pct(cap,0)}, если не купить местную марку.`,'hist');}catch(e){errQuiet(e);}}}}
if(typeof fix80==='function'){const f0=fix80;fix80=function(s){const r=f0.apply(this,arguments);try{fceilFix80(s);}catch(e){errQuiet(e);}return r;};}
{const f0=mkCountry;mkCountry=function(c,s,models){const R=f0.apply(this,arguments);try{if(R&&R.by&&models&&models.length&&s&&c!==s.country){const sh=foreignCeil80(s,c);
      if(sh<1){let M=0;for(const g of CARSEG)if(g!=='truck')M+=segAnnual(c,g,s);M/=12;let tot=0;const L=models.filter(md=>md&&md.b&&R.by[md.id]>0&&!isMoto(md)&&!isTruck(md));L.forEach(md=>tot+=R.by[md.id]);
        if(M>0&&tot>sh*M){const k=sh*M/tot;L.forEach(md=>{const v=R.by[md.id];R.by[md.id]=v*k;lostTo80(R,md,c,s,v*(1-k));});R.ceil80={k,sh,lost:tot-sh*M};}
        /* 8.44, п. 1: и грузовики чужой марки — не больше той же доли рынка грузовиков (старая партия: доля выше потолка снижается на 0,4 % рынка в месяц) */
        {let shT=sh;const g0=s.tceil80&&s.tceil80.g&&s.tceil80.g[c];if(g0>shT)shT=Math.max(shT,g0-0.004*Math.max(0,mi(s)-s.tceil80.t));
         const T=truckOpen80(R,models);if(T.M>0&&T.tot>shT*T.M){const k=shT*T.M/T.tot;let lost=0;T.L.forEach(x=>{lost+=truckCut80(R,x.md,c,s,x.d*(1-k));});R.ceilT80={k,sh:shT,lost};}}}}}catch(e){errQuiet(e);}return R;};}
/* ---------- 8.44, п. 1–2: годы в стране — это годы продаж ----------
   Было: доверие к чужой марке (потолок доли 8.40, «вкус США» 8.33, «чужую марку берут неохотно») росло с первого импортёра — impSince.
   У Тоёды помощник открывал импортёра во Франции и в США в 1936–1937 годах, машин там не продавал, а к 1960 году у марки было «24 года
   в стране»: потолок во Франции — 15 % рынка, вычет «вкуса США» — наименьший. Как было: Toyota пришла в США в 1957 году, в 1958 году
   продала 288 машин (0,006 % рынка), в 1965 году — 6,4 тыс. (0,07 %): счёт её лет в стране в таблице 8.40 идёт с 1965 года.
   Стало: месяц идёт в счёт, если в стране продано не меньше 0,02 % её рынка машин (мерка: больше Toyota в США 1958–1960 годов, меньше
   1964–1965 годов; ниже самого потолка первого года, 0,05 %). Старая партия: лет в стране — столько, сколько нужно по правилу потолка
   для её нынешней доли, но не больше, чем прошло с первого импортёра: доля не падает, растёт дальше по правилу. */
const PRES_SH80=0.0002;
function yrsIn80(s,c){if(!s)return 0;if(s.pres80)return (s.pres80[c]||0)/12;return s.impSince&&s.impSince[c]!=null?Math.max(0,(mi(s)-s.impSince[c])/12):0;}
function presInit80(s){if(!s||s.pres80||!Array.isArray(s.models))return;const P={},L=(s.last&&s.last.mk)||{},gT={};
  for(const c in (s.impSince||{})){if(c===s.country||s.impSince[c]==null)continue;const since=Math.max(0,mi(s)-s.impSince[c]),k=L[c];let m=0;
    if(k&&k.size>0&&(k.sold||0)>=PRES_SH80*k.size&&k.sold>0){let pl=1;try{pl=impLv(s,c)>=4?1.25:1;}catch(e){errQuiet(e);}const b=k.sold/k.size/((FCEIL_K[s.diff||'normal']||1)*pl)-0.0005,y=b<=0?0:b<=0.0675?b/0.0045:15+(b-0.0675)/0.0015;m=Math.round(Math.min(since,Math.max(1,y*12)));}
    let own=false;try{own=intIn(s,c);}catch(e){errQuiet(e);}
    if(own){let t0=mi(s);for(const h of acqIn(s,c))if(h.t!=null&&h.t<t0)t0=h.t;m=Math.round(Math.min(since,Math.max(0,mi(s)-t0)));}   // при купленной марке доля — её, а не ввоза: годы — со дня покупки
    P[c]=m;
    try{const z=k&&k.segs&&k.segs.truck;if(!own&&z&&z.size>0&&(z.you||0)/z.size>0.01)gT[c]=(z.you||0)/z.size;}catch(e){errQuiet(e);}}
  s.pres80=P;s.tceil80={t:mi(s),g:gT};}
function presTick80(s){if(!s)return;if(!s.pres80){presInit80(s);return;}const L=s.last&&s.last.mk;if(!L)return;
  for(const c in L){if(c===s.country)continue;const k=L[c];if(k&&k.size>0&&(k.sold||0)>0&&k.sold>=PRES_SH80*k.size)s.pres80[c]=(s.pres80[c]||0)+1;}}
if(typeof fix80==='function'){const f0=fix80;fix80=function(s){const r=f0.apply(this,arguments);try{if(s&&s.last&&s.impSince)presInit80(s);}catch(e){errQuiet(e);}return r;};}
/* ---------- 8.44, п. 2: купленная местная марка — местные те машины, что делает её завод ----------
   Сохранение автора: Willys-Overland куплена в 1955 году (завод на 1 219 мест), и с этого дня ВСЕ машины «Тоёды» в США считались
   местными — без пошлины, доставки, «вкуса» и потолка чужой марки: 33 тыс. машин в месяц, из них 20 тыс. японских грузовиков.
   Стало: местными идут машины в пределах мощности завода купленной марки (её места в цехах × нынешняя отдача места). Спрос сверх
   этого — ввоз из своей страны под местным именем: с пошлиной, доставкой, «вкусом» и потолком доверия к чужой марке (годы — yrsIn80).
   Свой завод в стране (четвёртая ступень) снимает предел — его теперь можно строить и при купленной марке, когда её завода не хватает.
   Марки, купленные до 0.80 без записи о заводе, — как было. */
var INT_OFF80=null;
{const f0=intIn;intIn=function(s,c){if(INT_OFF80&&INT_OFF80===c)return false;return f0.apply(this,arguments);};}
function intQuota80(s,c){let q=0;for(const h of acqIn(s,c)){if(!(h.capAdd>0))return Infinity;q+=h.capAdd;}let k=1;try{k=capEff(s)/Math.max(1,s.cap);}catch(e){errQuiet(e);}return q*k;}
function intShort80(s,c){return !!(s&&s.intB80&&s.intB80[c]);}
{const f0=mkCountry;mkCountry=function(c,s,models,ov,kap){const R=f0.apply(this,arguments);try{
    if(!INT_OFF80&&R&&R.by&&s&&c!==s.country&&models&&models.length&&!kap&&intIn(s,c)&&(impLv(s,c)<4||acqIn(s,c).every(h=>h.nd89)/* 0.89: и при своём заводе в стране — иначе крошечная марка (Bentley, сто машин в месяц) снимала потолок доверия к чужой марке со всего вашего сбыта; сделки до 0.89 — как были */)&&!licOn(s,c)){const Q=intQuota80(s,c);
      const L=models.filter(md=>md&&md.b&&!md.probe&&!isMoto(md)&&R.by[md.id]>0);let tot=0;L.forEach(md=>tot+=R.by[md.id]);
      if(isFinite(Q)&&tot>Q*1.02){let R2=null;INT_OFF80=c;try{R2=f0.apply(this,arguments);}finally{INT_OFF80=null;}
        const f=Q/tot;let lost=0;L.forEach(md=>{const a=R.by[md.id],v=a*f+((R2&&R2.by[md.id])||0)*(1-f);if(v<a){lost+=a-v;if(isTruck(md)){const cut=truckCut80(R,md,c,s,a-v);if(cut<a-v)R.by[md.id]=Math.max(0,R.by[md.id]-(a-v-cut));}else{R.by[md.id]=v;lostTo80(R,md,c,s,a-v);}}});
        R.int80={Q,f,tot,lost};if(typeof G!=='undefined'&&s===G&&impLv(s,c)<4)(s.intB80=s.intB80||{})[c]=mi(s);}}}catch(e){INT_OFF80=null;errQuiet(e);}return R;};}
// счёт лет продаж — раз в месяц, после хода
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!arguments.length&&s.mode!=='racer')presTick80(s);}catch(e){errQuiet(e);}return r;};}
// помощник: большая фирма тратит на рекламу меньшую долю выручки (GM в 1960 году — около полупроцента): от 4 % у новичка до 1 % при доле рынка дома от 3,4 %
function adBigK80(s){try{const mk=s.last&&s.last.mk&&s.last.mk[s.country];if(mk&&mk.size>0){const sh=(mk.sold||0)/mk.size;return clamp(1-(sh-0.004)/0.04,0.25,1);}}catch(e){errQuiet(e);}return 1;}

// строка журнала для партии s, даже если она ещё не загружена в G (миграция старых сохранений)
function logTo80(s,text,kind){if(typeof G!=='undefined'&&G===s){addLog(text,kind);return;}s.log=s.log||[];s.log.push({d:dstr(s),text,kind:kind||''});}
