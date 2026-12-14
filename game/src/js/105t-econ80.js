/* ================= 0.80, блок 5: ЭКОНОМИКА И БАЛАНС — пункты 5.5, 5.6, 5.8, 5.10, 5.11, 5.12 раздела 5 ТЗ =================
   Правило автора: без вечных вычетов и множителей «под марку» — правится механизм, ошибка или неверное число.
   Числа с пометкой «оценка» в источниках не найдены. Проверка — game/test/econ80.js. */

/* ---------- 5.5. ДИЛЕРЫ ЗА ГРАНИЦЕЙ ЖИВУТ С ПРОДАЖ ----------
   Правило 0.76 (10m-econ76.js) — «дилер живёт с продаж» — действовало только дома: за границей сеть нанимали и держали без
   оглядки на продажи (замер: у фирмы с продажами 0–3 машины в месяц в стране стояло по 3–10 дилеров годами). Теперь мера одна:
   • торговец за границей подписывает договор, когда марка обещает ему вдвое больше машин, чем нужно, чтобы выжить (dealerLive);
   • кому продаж не хватает — уходят, по 3 % лишних в месяц (как дома);
   • отсрочка — первые полтора года в стране (от первого импортёра, impSince): сеть не трогают, а новым торговцам верят на слово —
     на 60 % того, что страна может взять (но не больше мощности завода); доверие тает с 12-го по 18-й месяц;
   • нижняя планка — три агента импортёра в больших городах (дома — десять): столько и даёт договор с импортёром (dealerMax).
   Война (в стране или дома, разрыв торговли) сеть не трогает — как дома. В плановой стране и в СССР дилеров нет.
   Срок отсрочки и планка в три агента — оценка. */
const DLR_ABROAD_GRACE=18,DLR_ABROAD_MIN=3;
function dlrMonthsIn80(s,c){const t0=s&&s.impSince?s.impSince[c]:null;return t0==null?0:Math.max(0,mi(s)-t0);}
function dlrAbroadOn80(s,c){return !!s&&c!==s.country&&!s.soviet&&!s.plan80;}
// продажи страны, на которые смотрит торговец: сглаженные за год и за квартал — что больше
function dlrFed80(s,c){return Math.max((s.dsl&&s.dsl[c])||0,(s.dsm&&s.dsm[c])||0);}
// мощность завода в штуках его товара: место цеха — это автомобиль; мотоцикл занимает в 7–16 раз меньше (complexity)
function dlrCapUnits80(s){const A=(s.models||[]).filter(m=>m.status==='prod');if(!A.length)return capEff(s);let cx=0;A.forEach(m=>{cx+=complexity(m)*(isMoto(m)&&typeof motoCxK==='function'?motoCxK(s):1);});cx/=A.length;return capEff(s)/Math.max(0.02,cx);}
const DLR_POT80={k:'',v:0};
function dlrTrust80(s,c){const n=dlrMonthsIn80(s,c);if(n>=DLR_ABROAD_GRACE)return 0;let pot=0;
  try{const key=mi(s)+'|'+c+'|'+(s.models||[]).map(m=>m.status[0]+m.b+m.price).join(',')+'|'+s.company;if(DLR_POT80.k===key)pot=DLR_POT80.v;else{pot=marketPotential(s,c);DLR_POT80.k=key;DLR_POT80.v=pot;}pot=Math.min(pot,dlrCapUnits80(s));}catch(e){errQuiet(e);}
  return 0.6*pot*clamp((DLR_ABROAD_GRACE-n)/6,0,1);}
function dealerSignAbroad80(s,c){return Math.max(DLR_ABROAD_MIN,Math.ceil(Math.max(dlrFed80(s,c),dlrTrust80(s,c))/(2*dealerLive(s))));}
// сколько дилеров страны кормят её продажи (для подписей и помощника)
function dealerKeep80(s,c){return Math.max(c===s.country?10:DLR_ABROAD_MIN,Math.ceil(((s.dsl&&s.dsl[c])||0)/dealerLive(s)));}
{const f0=dealerSign;dealerSign=function(s,c){if(!dlrAbroadOn80(s,c))return f0.apply(this,arguments);return dealerSignAbroad80(s,c);};}
{const f0=dealersLeave;dealersLeave=function(s,r,c,sold){f0.apply(this,arguments);   // прежняя функция ведёт сглаженные продажи (s.dsl) всех стран, а уходят у неё только дома
  if(!dlrAbroadOn80(s,c)||dlrMonthsIn80(s,c)<DLR_ABROAD_GRACE)return;
  let war=false;try{war=!!econ(s.y,s.m,c).war||!!econ(s.y,s.m,s.country).war||warCut(s,c);}catch(e){errQuiet(e);}
  if(war||!(s.models||[]).some(m=>m.status==='prod'&&!isTruck(m)))return;
  const d=dealerCount(s,c),v=dealerLive(s),keep=dealerKeep80(s,c);if(d<=keep)return;
  const n=Math.max(1,Math.round((d-keep)*0.03));s.dealers[c]=d-n;r.dlrLeft=(r.dlrLeft||0)+n;
  s.dlrGoneA=s.dlrGoneA||{};if(mi(s)-(s.dlrGoneA[c]??-99)>=12){s.dlrGoneA[c]=mi(s);
    logTo80(s,`${COUNTRIES[c].name}: дилеры уходят — ${fmtN(n)} за месяц. На дилера приходится ${(s.dsl[c]/d).toFixed(1).replace('.',',')} машины в месяц, а чтобы жить, ему нужно ${String(Math.round(v*10)/10).replace('.',',')}. Сеть за границей тоже держится на продажах.`,'bad');}};}

/* ---------- 5.8. ПОМОЩНИК: ЦЕХ — ПО ЗАГРУЗКЕ, А НЕ ПО ОДНОМУ ПРОГНОЗУ ----------
   Было: помощник закладывал цех, когда прогноз спроса два месяца подряд превышал мощность на 5 %. Прогноз новой модели на старте
   завышен, а завод в это время стоит полупустой (людей ещё набирают, модель осваивают): у Ламборгини в первые три месяца
   (октябрь–декабрь 1963 года) мастерская была загружена на треть, а помощник удвоил её — с 8 мест до 16.
   Вторая беда — закладки «в запас» одна за другой: пока первый цех строился, помощник по тому же прогнозу закладывал второй
   и третий (8 мест → 32 к 1966 году), а спрос после первых заказов упал вдвое — завод стоял загруженным на 40–60 %.
   Стало: цех закладывается, когда завод ТРИ месяца подряд загружен не меньше чем на 85 % (capUtil) И спрос больше мощности на 5 %;
   пока цех строится, следующий не закладывают — сначала видно, загрузится ли построенное. Порог и срок — оценка.
   Технологии завода (роботы и прочее) помощник берёт не раньше их года по истории — проверка в 17-advisor.js (поле y в TECH). */
const HELP_LOAD80=0.85,HELP_LOAD_N80=3;
function helperCapOk80(s,need,have){const H=s.helper||(s.helper={}),u=capUtil(s),t=mi(s);
  if(H.loadT!=null&&t-H.loadT>1){H.loadN=0;H.capN=0;}H.loadT=t;      // помощник пропустил месяц (кризис, спад) — счёт «подряд» начинается заново
  H.loadN=u>=HELP_LOAD80?(H.loadN||0)+1:0;
  H.capN=need>have*1.05?(H.capN||0)+1:0;
  const bl=(s.models||[]).reduce((a,m)=>a+(m.status==='prod'?(m.backlog||0):0),0);
  const rush=need>have*1.3&&bl>capEff(s)*0.5;                         // спрос на треть выше мощности со стройкой и очередь заказов больше полумесяца выпуска — рост настоящий
  if((s.capBuild||[]).length&&!rush)return false;            // пока цех строится, новый не закладывают: сначала видно, загрузится ли построенное;
  // но спрос на треть выше мощности вместе со стройкой (Форд 1909–1916: выпуск удваивался каждый год) — закладывают и при стройке (основной чат, сверка ростом Форда)
  if(rush&&H.capN>=2&&H.loadN>=2)return true;   // и очередь заказов больше полумесяца выпуска — рост настоящий, не прогноз            
  return H.loadN>=HELP_LOAD_N80&&H.capN>=1;}

/* ---------- 5.11. НАГРАДА «ЗА ТЕХНИКУ» — ТОЛЬКО ЗА НАСТОЯЩУЮ НОВИНКУ ----------
   Было: шанс 0,1 за каждый узел не старше года, 0,14 за каждую новинку оснащения не старше трёх лет, 0,25 за КАЖДОЕ первенство
   марки за всю её историю (узел, которым фирма когда-то опередила отрасль, приносил награду и через двадцать лет), плюс 0,06–0,1
   за большой стенд даже без единой новинки.
   Стало: жюри награждает новинку и один раз.
   • новинка — узел модели не старше двух лет (год узла по истории или год своей разработки), оснащение не старше трёх лет от его
     первого появления в истории, первенство марки («первыми в мире»), записанное не больше трёх лет назад;
   • новинка, за которую награда уже получена, второй раз не считается (s.techAw.k);
   • после награды жюри три следующие выставки технику этой марки не отмечает (не чаще, чем раз в четыре выставки);
   • нет неотмеченной новинки — нет награды, какой бы ни был стенд; стенд лишь прибавляет к шансу.
   Вес новинок — прежний; сроки и «раз в четыре выставки» — оценка. */
const SHOW_TECH_PART_Y=2,SHOW_TECH_EQ_Y=3,SHOW_TECH_FIRST_Y=3,SHOW_TECH_GAP=3;
function showTechNew80(s,md,y){const out=[],seen=(s.techAw&&s.techAw.k)||{},p=parts(md);
  PART_KEYS.forEach(k=>{const x=p[k];if(!x)return;const py=x.own&&x.made&&x.made.y?Math.max(x.made.y,x.revY||0):(x.y||1895);
    if(py>=y-SHOW_TECH_PART_Y&&py<=y+0.5&&!seen['p:'+x.id+(x.rev>1?'#'+x.rev:'')])out.push({key:'p:'+x.id+(x.rev>1?'#'+x.rev:''),w:0.1,kind:'part',name:x.name});});
  eqOf(md).forEach(id=>{const e=EQ_BY[id];if(e&&y<=e.hist[0]+SHOW_TECH_EQ_Y&&!seen['e:'+id])out.push({key:'e:'+id,w:0.14,kind:'eq',name:e.name});});
  Object.keys(s.firsts||{}).forEach(k=>{const F=s.firsts[k];if(!F||seen['f:'+k]||!(F.y>=y-SHOW_TECH_FIRST_Y))return;
    if((k.startsWith('part:')&&PART_KEYS.some(q=>md[q]===k.slice(5)))||(k.startsWith('eq:')&&eqHas(md,k.slice(3))))out.push({key:'f:'+k,w:0.25,kind:'first',name:F.name});});
  return out;}
function showTech80(s,sh,md,tier){const y=sh.y,N=showTechNew80(s,md,y),A=s.techAw||{},done=s.showsDone||0,rest=A.n!=null&&done-A.n<=SHOW_TECH_GAP;
  if(!N.length||rest)return {p:0,N,rest,txt:''};
  const p=clamp(N.reduce((a,x)=>a+x.w,0)+(tier===3?0.1:tier>=2?0.06:0),0,0.5),F=N.filter(x=>x.kind==='first'),E=N.filter(x=>x.kind==='eq');
  const txt=F.length?`Жюри отметило то, чего ещё нет ни у кого: ${F.map(x=>x.name).slice(0,2).join(', ')}.`:E.length?`Жюри отметило новинки «${md.name}»: ${E.map(x=>x.name.toLowerCase()).join(', ')}.`:`Жюри отметило новейшие узлы «${md.name}».`;
  return {p,N,rest:false,txt};}
function showTechWon80(s,T){const A=s.techAw=s.techAw||{};A.k=A.k||{};A.n=s.showsDone||0;(T.N||[]).forEach(x=>{A.k[x.key]=1;});}

/* ---------- 5.10. ПОМОЩНИК ДЕРЖИТ БЮРО И ОПЫТНЫЕ РАБОТЫ ПО РАЗМЕРУ ВЫРУЧКИ ----------
   Мера ТЗ: развитие — 6–15 % выручки (источника у меры нет — оценка). Что нашлось:
   • до 0.80 помощник останавливал бюро на пятой ступени («Экспериментальный цех»): у фирмы с оборотом 1,8 млрд долларов (Форд, 1944)
     содержание бюро — 0,1–0,5 % выручки, проекты улучшения узлов — тысячи долларов (0,002 % оборота);
   • первая правка 0.80 («растить бюро, пока содержание меньше 6 % выручки») поднимала бюро до 18-й ступени, которой в игре нет
     (ступеней 17), и брала ступени 1965 и 1982 годов («Вычислительный центр», «Система автоматизированного проектирования»)
     в 1946 году: 5,4 % выручки набиралось ошибкой.
   Стало: помощник держит бюро на высшей ступени, какая уже есть в истории (год ступени — RD_Y) и какую фирма тянет (содержание
   меньше 6 % выручки, прибыль в полтора раза больше содержания), — не выше RD_MAX и не раньше года ступени; а свободные от
   содержания деньги меры пускает на опытные работы — прототипы узлов раньше истории (они стоят доли оборота, а не тысячи долларов):
   до половины мест бюро, пока траты бюро за год (содержание и начатые проекты) меньше 6 % годового оборота — нижней границы меры.
   Содержание высшей ступени по формуле 0.51/0.61 — 1,5 % оборота до 1956 года, 2,5 % — с «Техническим центром» (1956), 3,5 % —
   с 1965-го, 4,5 % — с 1982-го: выше помощник поднять его не может, остальное до меры — оснастка, завод, реклама и сеть. */
const RD_HELP_SHARE=0.06;
function helperRdUp80(s,o){if(!(s.y>=1946&&s.rd.lvl>=5&&s.rd.lvl<RD_MAX&&!o.lean&&o.calm))return false;
  if(rdAhead(s,s.rd.lvl+1)>0)return false;                       // ступень раньше её года помощник не берёт (как технику завода, 5.8)
  const rev=bizRev(s)/12||(s.last&&s.last.rev)||0;                  // оборот — годовой, скользящий, без материалов военного заказа (как у содержания бюро)
  return rev>0&&rdUpkeepAt(s,s.rd.lvl+1)<RD_HELP_SHARE*rev&&o.pAvg>rdUpkeep(s)*1.5&&o.room>rdUpCost(s)*4;}
// траты бюро за последние 12 месяцев: содержание по нынешней ступени и проекты, начатые помощником
function helperRdYear80(s){const H=s.helper||{},t=mi(s);H.rdP=(H.rdP||[]).filter(p=>t-p.t<12);return rdUpkeep(s)*12+H.rdP.reduce((a,p)=>a+p.c,0);}
function helperRdEarly80(s,msg,o){try{if(!(s.y>=1946&&s.rd.lvl>=5&&!o.lean&&o.calm)||DIF().simple)return;
    const rev=bizRev(s);if(!(rev>0))return;const maxN=Math.ceil(rdSlots(s)/2);                    // под опытные работы — до половины мест бюро; остальные — доводка узлов своих машин
    const prod=(s.models||[]).filter(m=>m.status==='prod'),moto=prod.length>0&&prod.every(isMoto),ord={e:0,g:1,c:2,k:3,w:4,b:5};let room=o.room,guard=0;
    while(guard++<8&&rdActive(s).length<rdSlots(s)&&rdActive(s).filter(p=>p.kind==='early').length<maxN){const left=RD_HELP_SHARE*rev-helperRdYear80(s);if(left<=0)break;
      const P=rdProjects(s).filter(p=>p.kind==='early'&&!!p.moto===moto).map(p=>({p,c:rdCost(p,s)})).filter(x=>x.c<=left&&room>x.c*3&&s.cash-x.c>=o.reserve).sort((a,b)=>(ord[a.p.ck]??9)-(ord[b.p.ck]??9)||a.c-b.c);
      if(!P.length)break;const x=P[0],c0=s.cash;if(!rdBegin(s,x.p))break;(s.helper.rdP=s.helper.rdP||[]).push({t:mi(s),c:x.c});room-=Math.max(0,c0-s.cash);msg.push('КБ, опытная работа: '+x.p.name);}}catch(e){errQuiet(e);}}

/* ---------- 5.6. РЫНОК МОТОЦИКЛОВ ЯПОНИИ 1960–2000 И ЦЕНА МОПЕДА ----------
   Сверка с JAMA (Motor Vehicle Statistics of Japan 2013: «Deliveries to Domestic Market, 1960–2012», «Production», «Exports»; сверено
   11 декабря 2026 года). Выпуск (1960 — 1 473 084; 1970 — 2 947 672; 1981 — 7 412 582, пик; 1990 — 2 806 895) включает вывоз
   (1970 — 1 737 602; 1981 — 4 362 124): рынок игры — продажи в стране, и сравнивать его надо с поставками на внутренний рынок.
   Поставки на внутренний рынок, всего / до 50 см³: 1960 — 1 423 309 / 889 229; 1965 — 1 311 478 / 416 964; 1970 — 1 190 929 /
   598 165; 1975 — 1 129 293 / 778 117; 1980 — 2 370 036 / 1 978 426; 1981 — 3 061 878 / 2 599 197; 1982 — 3 285 327 / 2 784 578;
   1985 — 2 096 250 / 1 646 115; 1990 — 1 618 933 / 1 213 512; 1995 — 1 212 852 / 884 718; 2000 — 779 877 / 558 459.
   В игре рынок 1960, 1965, 1980–2000 годов сходился (±1 %); 1970 год был завышен на 18 % (1 400 000), 1975-й — на 6 %, 1981-го не было.
   Доля класса до 50 см³ («Мопед» игры — «лёгкая машина до 50 см³») после 1965 года шла по другому ряду и была занижена вдвое-втрое:
   1975 — 27 % при 69 % у JAMA, 1980 — 38 % при 83 %, 1990 — 48 % при 75 %. Теперь — по JAMA (мопедов на одну машину старше 50 см³). */
Object.assign(MKT_MOTO.jp,{1970:1190929,1975:1129293,1981:3061878});
{const K=MOTO_KIND.jp&&MOTO_KIND.jp.moped;if(K){[1970,1971,1972,1973,1974,1975,1988,1990,1992,1995,1996,1998,2000].forEach(y=>{delete K[y];});
  const J={1960:[1423309,889229],1965:[1311478,416964],1970:[1190929,598165],1975:[1129293,778117],1980:[2370036,1978426],1981:[3061878,2599197],1982:[3285327,2784578],1985:[2096250,1646115],1990:[1618933,1213512],1995:[1212852,884718],2000:[779877,558459]};
  for(const y in J)K[y]=+(J[y][1]/(J[y][0]-J[y][1])).toFixed(3);try{TAB_KS.delete(K);TAB_KS.delete(MKT_MOTO.jp);}catch(e){errQuiet(e);}}}
/* Цена класса «Мопед» ($ своего времени; в Японии — ×1,2, PREF_MOTO_C). Опоры: Honda Super Cub C100 — 55 000 иен (1958) = $153;
   Super Cub C50 — 57 000 иен (1966) = $158, 68 000 иен (1971) = $189, 90 000 иен (1974, курс 292) = $308; курс до 1971 года — 360 иен.
   Было (для Японии): 1958 — $152, 1966 — $216 (+37 %), 1971 — $278 (+47 %), 1974 — $358 (+16 %): таблица росла ровно, а цена
   Super Cub восемь лет стояла на месте и пошла вверх только с инфляцией семидесятых. Стало: 1958 — $152, 1966 — $158, 1971 — $190,
   1974 — $308. Годы после 1975-го — прежняя оценка. Проверка по Франции: VéloSoleX — 348 новых франков (1960) = $71, 420 (1969) = $81,
   584 (1974) = $121 — самая простая машина класса; в игре ей с её узлами (1 л. с., ремень, велосипедная рама) покупатель даёт
   меньше цены класса (refPrice) — см. проверку. */
Object.assign(PREF_MOTO.moped,{1958:127,1960:128,1966:132,1971:158,1974:257});delete PREF_MOTO.moped[1970];try{TAB_KS.delete(PREF_MOTO.moped);}catch(e){errQuiet(e);}

/* ---------- 5.12. ПАТЕНТЫ: ДОХОД ПО ОБРАЗЦУ НАСТОЯЩИХ ЛИЦЕНЗИЙ ----------
   Замер (бот «в стиле автора» без гонок, Форд с 1895 года; патентует всё, что КБ сделало раньше истории, и скупает патенты
   изобретателей; на патенты уходит $1–6 тыс. в год): отчисления в 1898 году — $149 тыс. при выручке $15 тыс., в 1903-м — $1,04 млн
   при $0,36 млн (290 %), в 1908-м — $2,06 млн при $0,54 млн (380 %), в 1912-м — $5,9 млн при $12,9 млн (46 %), в 1917-м — $19 млн
   при $347 млн (5,5 %); за 1895–1917 годы — 11,7 % выручки. Все патенты отрасли вместе давали 0,5–1,4 % выручки всей мировой
   отрасли в год (1955 год — $146 млн; один мотор Chrysler FirePower — $46 млн в год). Нашлось четыре причины.
   1. ОШИБКА СЧЁТА. «Сколько машин отрасль ставит с узлом» для видов грузовой техники (фургон, такси, трактор…) бралось из
      пула покупателей РАБОТЫ — всех, кому нужно что-то возить, включая тех, кто возит на лошадях: в 1897 году в США продали
      91 автомобиль, а «фургонов с этой рамой» выходило 46 914 в год — с них и шли $100 тыс. отчислений. Теперь виды грузовой
      техники делят между собой настоящие продажи класса «Грузовик» — по долям своих пулов (patTruckShares80).
   2. ОХВАТ. Патент — право одной страны, а отчисления шли со всех машин мира. Теперь платит отрасль своей страны и стран,
      где у фирмы есть своё отделение или завод (там патент заявлен и есть кому его защищать) — patLands80.
   3. СРОК. Лицензию отрасль брала на весь срок патента (15–20 лет). Настоящие договоры — на 5–10 лет (Nissan — Austin:
      1952–1960): отчисления идут десять лет с года, когда узел появился в отрасли (PAT_LIC_Y); патент и скидка держателю
      (6 % цены узла) — до конца срока патента.
   4. СТАВКА. Было 6 % цены узла. За все пять узлов машины это выходило от 1,5 до 11,5 % её цены (народная машина США:
      1925 год — 8,9 %, 1938-й — 11,5 %, 1955-й — 5,0 %). Образец: Nissan — Austin, 1952 — 0–2–3,5–5 % цены; SEAT — Fiat, 1967 —
      3,5 %; Mitsubishi — Willys — $100–150 с машины; обычное — 3–5 % цены или $25–150 с машины. Теперь, как в образце, — от цены
      машины: 4 % цены класса за машину целиком (PAT_CAR_ROY), узел получает свою долю по весам лицензий на свои узлы
      (OWN_LIC_W: мотор 35 %, рама 25 %, кузов 20 % — не патентуется, коробка 10 %, тормоза и шины по 5 %): за мотор — 1,4 % цены
      машины, за все пять узлов — 3,2 % (народная машина США 1955 года — $56).
   «По лицензии узел ставит пятая часть отрасли» (PAT_ADOPT) — прежняя оценка. Цена патента у изобретателя — три четверти
   отчислений за оставшиеся годы договора, как и было. Что платит игрок за чужие узлы (6 % в цене узла) — не менялось. */
const PAT_LIC_Y=10,PAT_CAR_ROY=0.04;
function patLands80(s){return Object.keys(COUNTRIES).filter(c=>c===s.country||impLv(s,c)>=2);}
function patLicEnd80(s,x){const m=s&&s.pat&&s.pat.me&&s.pat.me[x.id],end=((x.y||1895)-1895+PAT_LIC_Y)*12;return Math.min(m?m.until:patUntil(x),end);}
function patNodeW80(k){let t=0;for(const q in OWN_LIC_W)t+=OWN_LIC_W[q];return (OWN_LIC_W[k]||0)/t;}
// доли видов грузовой техники в настоящих продажах класса «Грузовик» — по пулам работ своей страны
const PAT_TS80={k:'',v:null};
function patTruckShares80(s){const key=mi(s)+'|'+s.country;if(PAT_TS80.k===key&&PAT_TS80.v)return PAT_TS80.v;const o={};let tot=0;
  Object.keys(RIVAL_CAR).forEach(kind=>{if(kind!=='truck'&&SEG[kind])return;try{if(kindSeg(kind)!=='truck')return;const p=kindPool(kind,s)||0;if(p>0){o[kind]=p;tot+=p;}}catch(_){errQuiet(_);}});
  if(tot>0)for(const k in o)o[k]/=tot;else o.truck=1;PAT_TS80.k=key;PAT_TS80.v=o;return o;}
// поток по узлу: n — сколько машин в год отрасль поставила бы этот узел по лицензии там, где патент действует; v — отчисления в год с них.
// Решение автора 12 декабря (развилка 7): платят только за передовое. Лицензию берут те виды техники, у чьей машины-эталона
// узел того же типа хуже этого: доля берущих — от превосходства (PAT_ADOPT при превосходстве от PAT_FULL80 и больше, ниже порога
// PAT_MIN80 — никто). Рядовой узел года (он и стоит у эталонов) дохода не даёт. Мотор — только для видов, где он по мощности
// годится (от 0,6 до 1,6 мощности мотора эталона). Как только эталон догнал узел, отчисления кончаются.
const PAT_MIN80=0.03,PAT_FULL80=0.25;
function patAdv80(x,ref,k){if(!x||!ref||ref.id===x.id)return 0;if(k==='e'&&ref.hp>0&&x.hp>0){const r=x.hp/ref.hp;if(r<0.6||r>1.6)return 0;}
  const a=(x.q||0)/Math.max(1,ref.q||0)-1;return a<=PAT_MIN80?0:Math.min(1,(a-PAT_MIN80)/(PAT_FULL80-PAT_MIN80));}
const PAT_FLOW80={k:'',v:{}};
// у вида техники лицензию берут на один узел каждого типа — лучший из доступных (появился в истории или уже под чьим-то патентом)
const PAT_TOP80={k:'',v:{}};
function patTop80(s,k,ref){const key=mi(s)+'|'+(s.pat&&s.pat.me?Object.keys(s.pat.me).length:0);if(PAT_TOP80.k!==key){PAT_TOP80.k=key;PAT_TOP80.v={};}const kk=k+'|'+ref.id;
  if(kk in PAT_TOP80.v)return PAT_TOP80.v[kk];let best=null,bq=-1;
  OWN_CAT[k].arr().forEach(z=>{if(z.moto||z.own||z.id===ref.id)return;if(!((z.y||0)<=s.y||patHolder(s,z)))return;if(!(patAdv80(z,ref,k)>0))return;if((z.q||0)>bq){bq=z.q||0;best=z.id;}});
  return PAT_TOP80.v[kk]=best;}
function patFlow80(s,x){const k=patKof(x.id);if(!k)return {n:0,v:0,share:0};const cs=patLands80(s),w=patNodeW80(k),key=mi(s)+'|'+cs.join(',');
  if(PAT_FLOW80.k!==key){PAT_FLOW80.k=key;PAT_FLOW80.v={};}if(PAT_FLOW80.v[x.id])return PAT_FLOW80.v[x.id];
  const cat=OWN_CAT[k],me=s.pat&&s.pat.me&&s.pat.me[x.id],first=!!(me&&me.first);let n=0,v=0,TS=null;
  Object.keys(RIVAL_CAR).forEach(kind=>{const tr=kind==='truck'||!SEG[kind],seg=tr?'truck':kind;let sh=1;
    if(tr){try{if(kindSeg(kind)!=='truck')return;}catch(_){return;}TS=TS||patTruckShares80(s);sh=TS[kind]||0;}if(!(sh>0))return;
    cs.forEach(c=>{let r;try{r=rivalCar(kind,s.y,c);}catch(_){return;}if(!r||!r[2]||!r[2][k])return;const ref=byId(cat.arr(),r[2][k]);
      // узел, который вы сделали первыми (патент «вы первые»), отрасль ставит по вашей лицензии и тогда, когда он стал обычным
      let ad=first&&ref&&ref.id===x.id?1:patAdv80(x,ref,k);if(!(ad>0))return;
      if(!(first&&ref&&ref.id===x.id)&&patTop80(s,k,ref)!==x.id)return;
      try{const q=(segAnnual(c,seg,s)||0)*(1-(ghostShare(c,seg,s)||0))*sh*ad;if(q>0){n+=q;v+=q*prefP(seg,c,s)*PAT_CAR_ROY*w;}}catch(_){errQuiet(_);}});});
  const o={n,v};PAT_FLOW80.v[x.id]=o;return o;}
patUse=function(s,x){return patFlow80(s,x).n;};
patIncome=function(s,x){if(mi(s)>=patLicEnd80(s,x))return 0;return patFlow80(s,x).v*PAT_ADOPT/12;};
patPrice=function(s,x){const left=Math.max(0,(patLicEnd80(s,x)-mi(s))/12);return Math.max(ownPatCost(s),Math.round(patIncome(s,x)*12*left*0.75/1000)*1000);};
{const f0=patBuy;patBuy=function(s,id){const ok=f0.apply(this,arguments);try{if(ok){const x=patPart(id),L=s.log&&s.log[s.log.length-1],yE=1895+Math.floor(patLicEnd80(s,x)/12);
      if(L&&/Куплен патент/.test(L.text))L.text=L.text.replace(/отрасль платит отчисления вам — до \d+ года/,`отрасль своей страны и стран, где есть ваше отделение, платит отчисления вам — до ${yE} года (договор — ${PAT_LIC_Y} лет с появления узла); патент — до ${1895+Math.floor(patUntil(x)/12)} года`);}}catch(e){errQuiet(e);}return ok;};}

/* ---------- 5.3. ЦЕНА РАСШИРЕНИЯ ЗАВОДА — ПО ЗАВОДАМ СВОИХ ЛЕТ ----------
   Сверено (основной чат с помощником на Sonnet, 11 декабря; research: /home/claude/work/res/plantcost.md → ведомость 5.3):
   на машину годового выпуска завода с техникой своих лет игра брала $144 (1910), $331 (1955), $363 (1960), $394 (1966) — это
   в разбросе настоящих заводов (Ford Mahwah 1955 — около $255 только сборка; VW Вольфсбург 1955 — около $315, Ганновер — $375;
   GM Лордстаун 1966 — $250–375 сборка). После 1966 года заводы дорожали быстрее цен: Honda Мэрисвилл 1982 — около $1 670,
   Nissan Смирна 1983 — $1 875 и выше, Toyota Джорджтаун 1988 — $2 500–4 000; игра давала $1 156 (1982) и $1 571 (1990).
   Поправка — множитель после 1966 года: к 1982 году ×1,47, дальше +1,5 % в год, не больше ×1,6 (оценка по трём заводам). */
function capCostK80(y){return y<=1966?1:y<=1982?1+0.47*(y-1966)/16:Math.min(1.6,1.47+0.015*(y-1982));}
{const f0=capUnitCost;capUnitCost=function(s){const c=f0.apply(this,arguments);try{const k=capCostK80(s&&s.y||1900);return k===1?c:Math.round(c*k);}catch(e){return c;}};}
