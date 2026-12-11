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
      for(const md of models){if(!md||!md.b||isMoto(md)||isTruck(md))continue;const v=R.by[md.id];if(v>cap){R.by[md.id]=cap;(R.capped80=R.capped80||{})[md.id]=v-cap;lostTo80(R,md,c,s,v-cap);}}}}catch(e){errQuiet(e);}return R;};}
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
  const yrs=s.impSince&&s.impSince[c]!=null?Math.max(0,(mi(s)-s.impSince[c])/12):0,base=0.0045*Math.min(15,yrs)+0.0015*Math.max(0,yrs-15)+0.0005;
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
        if(M>0&&tot>sh*M){const k=sh*M/tot;L.forEach(md=>{const v=R.by[md.id];R.by[md.id]=v*k;lostTo80(R,md,c,s,v*(1-k));});R.ceil80={k,sh,lost:tot-sh*M};}}}}catch(e){errQuiet(e);}return R;};}
// помощник: большая фирма тратит на рекламу меньшую долю выручки (GM в 1960 году — около полупроцента): от 4 % у новичка до 1 % при доле рынка дома от 3,4 %
function adBigK80(s){try{const mk=s.last&&s.last.mk&&s.last.mk[s.country];if(mk&&mk.size>0){const sh=(mk.sold||0)/mk.size;return clamp(1-(sh-0.004)/0.04,0.25,1);}}catch(e){errQuiet(e);}return 1;}

// строка журнала для партии s, даже если она ещё не загружена в G (миграция старых сохранений)
function logTo80(s,text,kind){if(typeof G!=='undefined'&&G===s){addLog(text,kind);return;}s.log=s.log||[];s.log.push({d:dstr(s),text,kind:kind||''});}
