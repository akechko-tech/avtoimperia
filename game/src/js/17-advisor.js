/* ================= ADVISOR & HELPER: советы с кнопками и помощник управляющего ================= */
// Лучшая цена модели для прибыли (считается раз в месяц на каждую цену)
const BP_CACHE=new Map();
// себестоимость при выпуске q машин в месяц: с потоком детали и часы дешевеют (не ниже нынешнего объёма)
function ucAtVol(md,s,q){const v0=md.vol;md.vol=Math.max(modelVol(md),q||0);const u=unitCost(md,s);md.vol=v0;return u;}
function bestPriceFor(md,s){const key=md.id+'|'+mi(s)+'|'+md.price+'|'+PART_KEYS.map(k=>md[k]).join('');if(BP_CACHE.has(key))return BP_CACHE.get(key);
  // не дешевле себестоимости с запасом: иначе каждая проданная машина — убыток
  // (0.21: себестоимость — при том выпуске, который даст эта цена: у новой модели на малом потоке она высока, и цена «от неё»
  //  запирает модель в ловушке — дорого, потому что мало, и мало, потому что дорого)
  // если машин и дилеров не хватает на всех покупателей, выгоднее поднять цену, чем держать очередь
  // (но не больше, чем завод может сделать этой модели: иначе цена растёт по кругу, а машин всё меньше)
  // 0.33: завод один: на эту модель приходится её доля занятых мест (по трудоёмкости), в штуках этой модели
  const act=(s.models||[]).filter(m=>m.status==='prod'),used=act.reduce((a,m)=>a+(m.lastMade||0)*complexity(m),0),capM=capEff(s)/Math.max(0.01,complexity(md))*(used>0?(md.lastMade||0)*complexity(md)/used:1/Math.max(1,act.length));
  /* 0.72: у нового завода (свой герой после 1960 года) цену считают по тому, что завод может сделать: иначе первая машина шла за полцены класса —
     «при выпуске, который даст эта цена», сто тысяч в месяц при заводе на три, — и каждая продавалась в убыток */
  const lim=(md.lostS||0)+(md.lostD||0)>0.5?Math.max(1,(md.lastSold||0)*1.15,capM*0.95):(s.lateStart&&capM>0?Math.max((md.lastSold||0)*1.15,capM*1.2):Infinity),top=Math.max(md.price,Math.round(refPrice(md,s)*1.45/10)*10);
  const ship=shipCost(s),ck=techLv(s,'credit')?1.15:1,oth=act.filter(m=>m.id!==md.id).map(m=>({m,uc:unitCost(m,s)})),dm=dMargin(s);
  // 0.18: прибыль всей марки — дешёвая модель забирает покупателей у ваших же моделей (каннибализация)
  // 0.21: за границей — своя доставка, доля импортёра, курс; по лицензии — только доля цены
  const netOf=(pp,c,ucc,mm)=>{mm=mm||md;if(c!==s.country&&typeof pkM80==='function'){if(HOME80&&HOME80[mm.id]!=null)pp=HOME80[mm.id];pp*=pkM80(mm,c,s);}pp*=pmkOf(s,c);/* 0.80 (8.4): своя цена модели в стране и «дома — без заграницы» */if(c===s.country)return pp*(1-dm)-ucc;if(licOn(s,c))return pp*LIC_ROY;const IL=impOf(s,c);return (pp*(1-dm-(IL&&IL.cut||0))-shipCostTo(s,c)*shipK(s,c)*shipW(md))*fxOf(s,c)-ucc;};
  const exp=(md.soldBy&&md.lastSold)?1-(md.soldBy[s.country]||0)/md.lastSold:0;
  const prof=p=>{const A=demandAll(s,{id:md.id,price:p,by82:1}).by,by=A[md.id]||{};let q=0;for(const c in by)q+=by[c]*ck;
    const uc=ucAtVol(md,s,Math.min(q,Math.max(1,capM*1.3),lim)),fl=(uc+exp*ship*shipW(md))/(1-dm)*1.04;let v=0;for(const c in by)v+=by[c]*ck*netOf(p,c,uc);
    let o=0;oth.forEach(x=>{const b2=A[x.m.id]||{};for(const c in b2)o+=b2[c]*ck*netOf(x.m.price,c,x.uc,x.m);});return {v:(q>lim?v*lim/q:v)+o,ok:p>=fl,fl};};
  const P0=prof(md.price),p0=P0.v;let best={price:md.price,v:P0.ok?p0:-Infinity};
  // кроме шагов от нынешней цены — и цены вокруг рыночной: иначе завышенная цена без покупателей так и не опустится
  const rp=refPrice(md,s),cand=[0.8,0.9,1.1,1.2,1.35,1.6].map(k=>md.price*k).concat([0.9,1,1.1].map(k=>rp*k));
  for(const x of cand){const p=Math.max(20,Math.min(top,Math.round(x/10)*10)),R=prof(p);if(R.ok&&R.v>best.v+Math.max(1,Math.abs(best.v)*0.002))best={price:p,v:R.v};}
  // ни одна цена не окупает машину — ставим минимальную, при которой она окупается на нынешнем потоке
  if(best.v===-Infinity){const fl=Math.round(P0.fl/10)*10;best={price:Math.max(fl,Math.round(Math.min(md.price,top)/10)*10),v:prof(fl).v};}
  // покупателей почти нет, а цена выше рыночной — возвращаемся к рыночной, если она окупается
  if(best.price>rp*1.1&&(md.lastSold||0)<1&&mi(s)-(md.launched||0)>=6){const p=Math.round(rp/10)*10,R=prof(p);if(R.ok&&p<best.price)best={price:p,v:R.v};}
  const r={price:best.price,gain:best.price===md.price?0:Math.max((best.v-p0)/Math.max(Math.abs(p0),1),best.price<md.price&&(md.lastSold||0)<1?0.1:0),v:best.v};if(BP_CACHE.size>200)BP_CACHE.clear();BP_CACHE.set(key,r);return r;}
function helperOn(s){return !!(s.helper&&s.helper.on);}
// 0.21: сколько дилеров открыть в новых городах: пока машины, которые продаст ещё один дилер, окупают его содержание
function dealerGain(s,c){const act=s.models.filter(m=>m.status==='prod');if(!act.length)return 0;const d=dealerCount(s,c),need=dealerNeed(c,s),room=dealerRoom(s,c);if(room<1||tradeBan(s,c))return 0;
  const pot=marketPotential(s,c);if(pot<=0)return 0;const md=act.slice().sort((a,b)=>(b.lastSold||0)-(a.lastSold||0))[0],IL=impOf(s,c);
  // 0.32: мотоциклы до 1920 года продают и велосипедные лавки — пока дилеры видят меньше покупателей, чем лавки, новый дилер мотоциклу ничего не даёт
  if(act.every(isMoto)&&bikeReach(s,c)>0){const br=bikeReach(s,c);if(Math.pow(Math.min(1,(d+Math.min(room,Math.max(3,Math.round(d*0.25))))/need),0.7)<=br)return 0;}
  const m=netPer(md,c,s)-unitCost(md,s);if(m<=0)return 0;
  const u=dealerUpkeep(s,c)+dealerCost(s)/24;let n=0,dd=Math.max(1,d);const lim=Math.min(room,Math.max(3,Math.round(d*0.25)));
  while(n<lim){const g=pot*(Math.pow(Math.min(1,(dd+1)/need),0.7)-Math.pow(Math.min(1,dd/need),0.7))*m;if(g<u*1.3)break;n++;dd++;}return n;}
function homeDemand(s){return s.models.filter(m=>m.status==='prod').reduce((a,m)=>a+(m.fc||0),0);}
// Лучший проект для КБ: детали самой продаваемой модели, потом прототипы
function suggestProject(s){const P=rdProjects(s);if(!P.length)return null;const act=s.models.filter(m=>m.status==='prod'),top=act.slice().sort((a,b)=>(b.lastSold||0)-(a.lastSold||0))[0];
  const w={e:5,g:3,c:3,w:2,k:2,b:3},by=md=>md?P.filter(p=>p.kind==='upg'&&md[p.ck]===p.id).sort((a,b)=>(w[b.ck]||1)/b.need-(w[a.ck]||1)/a.need):[];
  // 0.28: сначала — детали самой новой машины (в разработке или последней запущенной): Петя сделал новый крутой мотор,
  // а помощник качал первый мотор старой модели только потому, что та пока продаётся лучше
  const newest=s.models.filter(m=>m.status==='dev').concat(act.slice().sort((a,b)=>(b.launched||0)-(a.launched||0)))[0];
  const mine=by(newest).concat(by(top).filter(p=>!(newest&&newest[p.ck]&&newest[p.ck]!==p.id&&newest!==top)));
  // иначе — детали своих машин, ранний прототип; а если и их нет — самая новая массовая деталь эпохи, а не старьё
  // (в 1917 году не улучшать одноцилиндровый De Dion 1895 года только потому, что он первый в списке)
  const fresh=P.filter(p=>p.kind==='upg'&&p.py>=s.y-10).sort((a,b)=>((b.mass?1:0)-(a.mass?1:0))||(b.py-a.py)||(a.need-b.need));
  return mine[0]||P.filter(p=>p.kind==='upg'&&p.mine)[0]||P.find(p=>p.kind==='early'&&!p.noframe)||fresh[0]||null;}   // 0.60: мотор без рамы под него советник не предлагает
let TIPS=[];
// 0.60, этап 6, часть 2: ловушка класса. Замер героев новых стран: «Вольво» 1927 года полгода продаёт народную машину в убыток
// при любой цене — себестоимость новой фирмы выше цены класса, — а люкс или грузовик из тех же деталей окупились бы.
// Помощник считает кнопкой «Самая прибыльная» каждый класс и называет лучший, когда фирма полгода в убытке.
// Считать дорого — раз в три месяца, и только для машин (не мотоциклов)
const CT_KINDS=["people","middle","lux","truck","sport"],CT_GAP=6;let CT_CACHE=null;   /* игра до 2000 года: пересчёт раз в полгода (был раз в квартал) — подбор пяти машин занимает секунды */
/* Приёмка 30 ноября: расчёт пяти классов — пять подборов «Самой прибыльной», около 20 секунд на быстром процессоре. На странице он шёл
   прямо при отрисовке вкладки, раз в три месяца, пока фирма в убытке: экран замирал. Теперь на странице (CT_LAZY, ставит 99-boot.js)
   помощник предлагает сравнить классы кнопкой и считает по нажатию; в прогонах и у бота расчёт идёт сразу, как раньше. */
let CT_LAZY=false;
function classTrapDue(s){if(!s||s.over)return null;if(typeof w2Quiet==='function'&&w2Quiet(s))return null;/* 0.61: в войну гражданские модели не продаются из-за войны — сравнивать классы незачем */const t=mi(s),act=s.models.filter(m=>m.status==='prod'&&!isMoto(m)&&!m.racer&&!m.from);
  if(!act.length||s.models.some(m=>m.status==='dev'&&!isMoto(m)))return null;
  if(t-Math.min(...act.map(m=>m.launched||0))<6)return null;
  const pr=(s.hist&&s.hist.profit||[]).slice(-6);if(pr.length<6)return null;const avg=pr.reduce((a,b)=>a+b,0)/6;if(avg>=0)return null;
  return {t,act,avg,key:(s.pioneer||'')+'|'+(s.y0||'')+'|'+act.map(m=>m.id).join(',')};}
function classTrapFresh(D){return !!(CT_CACHE&&CT_CACHE.key===D.key&&D.t-CT_CACHE.t<CT_GAP&&D.t>=CT_CACHE.t);}
function classTrap(s){const D=classTrapDue(s);if(!D)return null;const {t,act,avg,key}=D;
  if(classTrapFresh(D))return CT_CACHE.r;
  const cur=[...new Set(act.map(m=>{try{return designKind(m);}catch(_){return segOf(m);}}))],val={};
  for(const k of CT_KINDS){if(k==='sport'&&s.y<1905)continue;try{const d=autoDesign(k,s,null,{cap:true});if(d&&d.e)val[k]=designValue(d,s,designRoom(s,k));}catch(_){errQuiet(_);}}
  const vc=Math.max(-Infinity,...cur.map(k=>val[k]!=null?val[k]:-Infinity));let bk=null,bv=-Infinity;
  for(const k in val)if(!cur.includes(k)&&val[k]>bv){bv=val[k];bk=k;}
  const r=bk&&bv>0&&bv>Math.max(0,vc)*1.5+Math.abs(avg)*0.25?{k:bk,v:bv,cur:cur[0],vc:isFinite(vc)?vc:0,avg}:null;
  CT_CACHE={key,t,r};return r;}
function adviceList(s){
  const T=[],L=s.last,act=s.models.filter(m=>m.status==='prod'),dev=s.models.filter(m=>m.status==='dev'),lim=debtLimit(s),home=s.country;
  const add=(p,icon,text,btn,run,tab)=>T.push({p,icon,text,btn,run,tab});
  if(s.over)return T;
  try{const at=typeof antiTip==='function'?antiTip(s):null;if(at)add(90,'⚖️',at,typeof antiCardHTML80==='function'?'К расследованию':null,typeof antiCardHTML80==='function'?()=>{mk9Set(s,s.country);tab='market';return 'fc-anti80';}:null,'market');/* 0.80 (6.1): кнопка — к карточке с семью способами */}catch(_){errQuiet(_);}   // 0.72: антимонопольное расследование и суд
  // 0.61: война — что происходит с заводом и где это видно (вместо советов «постройте цех», «снимите модель»)
  try{if(typeof w2Quiet==='function'&&w2Quiet(s)&&L&&L.milCap>0){const W=w2Of(s),ban=w2Ban(s,W);add(58,'🎖',`Завод работает на армию: за ${L.label||'месяц'} оплачено ${money(L.mil||0)}, из них сверх издержек — ${money(L.milFee||0)}.${ban?' Легковые для частных покупателей запрещены — гражданские модели ждут мира.':''}`,'Что сдано армии',()=>{tab='plant';return 'sec-mil';},'plant');}}catch(e){console.warn('war advice',e);}
  // 0.61 (слово автора: «когда происходят боевые миссии, иметь возможность в них поучаствовать… эта функция в какой-то момент исчезла»):
  // вылеты никуда не делись — они в «Небе», внизу «Гонок»; в войну помощник ведёт туда сам
  // 0.61 (ТЗ 4.4): впереди Гран-при, а формульной машины нет
  try{const ft=typeof formulaTip==='function'?formulaTip(s):null;if(ft)add(42,'🏎',`Впереди «${ft.rc.name}» (${MONTHS[ft.rc.m]} ${ft.rc.y}), а к Гран-при допускают только формульные машины: формула — ${ft.F.d}. Это особый проект КБ.`,'К формульной машине',()=>{tab='race';return 'sec-formula';},'race');}catch(_){errQuiet(_);}
  // 0.61 (ТЗ 3.6): доска вызовов — автор не знал, что соперника можно вызвать: совет на три месяца в году, пока есть кого вызывать
  try{const bo=typeof boardTip==='function'?boardTip(s):null;if(bo)add(44,'⚔️',`Соперника можно вызвать на пари: «${bo.title}»${bo.stake?' — ставка '+stakeText({stake:bo.stake,x:bo.C&&bo.C.x}):''}. Выигрыш — деньги и заголовки газет, проигрыш — ставка.`,'К доске вызовов',()=>{tab='log';try{subSet(s,'log','emp');}catch(_){errQuiet(_);}return 'sec-board';});}catch(_){errQuiet(_);}
  try{if(s.air&&s.air.lv&&typeof frMissions==='function'&&typeof airWarOn==='function'&&(typeof frWarOn==='function'?frWarOn(s):airWarOn(s.country,tNow(s)))){const M=frMissions(s).filter(m=>!frStatus(s,m)&&frModels(s,typeof frRoles==='function'?frRoles(m):FR_T[m.k].role).length),go=()=>{tab=airOnly(s)?'race':'race';try{if(typeof airSwitchOn==='function'&&airSwitchOn(s))uiLine='air';}catch(_){errQuiet(_);}return 'sec-front';};
      if(M.length)add(57,'⚔',`Фронт: ${M.length} ${plural(M.length,'боевое задание','боевых задания','боевых заданий')} в этом месяце — ${M.map(m=>m.h?frName(m):FR_T[m.k].n.toLowerCase()).join(', ')}. Лететь можно самому.`,'К вылетам',go,'race');
      else if(airWarOn(s.country,tNow(s))&&!frModels(s,['fight','recon','bomb']).length)add(40,'⚔','Война в воздухе, а военных аэропланов в серии у вас нет: штаб даёт боевые задания тем, кто строит истребители, разведчики и бомбардировщики.','К небу',go,'race');}}catch(e){console.warn('front advice',e);}
  try{if(typeof offerAdvice==='function')offerAdvice(s,add);}catch(e){console.warn('offer advice',e);}   // 0.51, этап 8: предложения ждут здесь, а не окном
  try{recAdvice(s,add);trialAdvice(s,add);}catch(e){console.warn('rec advice',e);}   // 0.51, этап 6: рекорд в пределах досягаемости, открытые испытания ведомств
  // деньги
  if(s.cash<0){const room=loanOpen(s)?maxLoan(s)-s.loan:0,n=Math.max(0,Math.min(room,Math.ceil((-s.cash+3000*cpi(s))/1000)*1000));
    // 0.27: минус в кассе — это долг поставщикам и рабочим, когда банк больше не даёт; объясняем, откуда он и сколько ещё в пути
    const ar=typeof arTotal==='function'?arTotal(s):0;
    add(s.cash<-lim*0.5?100:90,'💰',`Касса в минусе на ${money(-s.cash)}: ${n>0?'банк готов покрыть его кредитом.':loanOpen(s)?`кредит банка исчерпан (${money(s.loan)} из ${money(maxLoan(s))}) — это долг поставщикам и рабочим.`:creditState(s).t+' — это долг поставщикам и рабочим.'} При долге больше ${money(lim)} завод закроют.${ar>1?` От дилеров ещё придут ${money(ar)} — минус может уйти сам.`:''} Сократите рекламу, лишних дилеров и выпуск, продайте склад со скидкой.`,n>0?`Кредит ${money(n)}`:null,n>0?()=>{G.loan+=n;G.cash+=n;addLog(`Взят кредит ${money(n)}.`);}:null,'plant');}
  if(!act.length&&!dev.length)add(95,'🛠','Сейчас нечего продавать. Придумайте машину: в конструкторе есть кнопка «Самая прибыльная».','Конструктор',()=>openDesigner(),'models');
  // модели и цены
  act.forEach(md=>{const uc=unitCost(md,s),net=md.price*(1-dMargin(s)),C=classCompare(md,s,home);
    if(net<uc*0.98&&(md.lastSold||0)>0){const np=Math.round(uc/(1-dMargin(s))*1.12/10)*10;add(85,'📉',`«${md.name}» продаётся в убыток: себестоимость ${money(uc)}, а вам с машины достаётся ${money(net)}.`,`Цена ${money(np)}`,()=>{md.price=np;},'models');}
    if(s.y>=1961&&typeof normPlan==='function'&&!isTruck(md)&&!isMoto(md)){const cs=Object.keys(COUNTRIES).filter(c=>(c===s.country||dealerCount(s,c)>0)&&normLack(md,c,s).length);if(cs.length){const NP=normPlan(s,md);
      add(96,'⛔',`«${md.name}» не проходит нормы (${cs.map(c=>COUNTRIES[c].name).join(', ')}): там её не продают.${NP?'':' Нужное оснащение ещё не разработано — закажите в КБ.'}`,NP?`Поставить · ${money(NP.cost)}`:null,NP?()=>{normFitOne(s,md);}:null,'models');}}
    // 0.71: конструкция устарела — помощник говорит об этом сам (новую модель он не проектирует: это решение управляющего)
    if(s.y>=1961&&typeof techOld==='function'){const u=techOld(md,s);if(u>0.15){const Gp=techGap(md,s);add(72,'🕰',`«${md.name}»: конструкция устарела — узлы в среднем ${Math.round(Gp.a)} года, у соперников — ${Math.round(Gp.r)}-го. Спрос ×${Math.exp(-u).toFixed(2).replace('.',',')} и дальше падает. Нужна новая модель на новых узлах: вкладка «Модели» → «Новая модель».`,null,null,'models');}}
    {const P=eqMissing(md,s).length?eqFitPlan(md,s):null;if(P){const u=eqU(md,segOf(md),s);if(u<-0.1)add(80,'🔦',`«${md.name}»: нет того, что ждут покупатели (${eqMissing(md,s).map(e=>e.name.toLowerCase()).join(', ')}) — продажи ×${Math.exp(u).toFixed(2).replace('.',',')}. Оснащение можно поставить без новой модели.`,`Поставить · ${money(P.cost)}`,()=>{eqFit(s,md);},'models');}}   // 0.60, правки 28.11
    if(stockWarn(md)){const np=Math.max(20,Math.round(md.price*0.95/5)*5);add(70,'📦',`Машины «${md.name}» копятся на складе (${fmtN(md.stock)} шт.). Снизьте цену или выпуск.`,`Цена −5%`,()=>{md.price=np;},'models');}
    if(C.S<0.85&&!dev.length&&mi(s)-md.launched>=12)add(65,'🏁',`«${md.name}» уступает сопернику ${C.ref.name}: ${Math.round(C.S*100)}%. Покупатели уходят — пора новой модели.`,'Новая модель',()=>openDesigner(rivalKind(md)),'models');
    if((md.lastSold||0)>0||(md.lastDem||0)>0.3){const bp=CT_LAZY&&typeof bp82==='function'?bp82(md,s):bestPriceFor(md,s);/* 0.82: в игре — из готового; считается после хода, по модели (62z-memo82.js) */if(bp.gain>0.12&&bp.price!==md.price)add(55,'🏷',`Прибыль с «${md.name}» будет выше на ${Math.round(Math.min(9.99,bp.gain)*100)}% при цене ${money(bp.price)}.`,`Цена ${money(bp.price)}`,()=>{md.price=bp.price;},'models');}});
  try{let CT=null;
    if(CT_LAZY){const D=classTrapDue(s);if(D&&classTrapFresh(D))CT=CT_CACHE.r;
      else if(D)add(76,'🧭',`Машины не окупаются: за полгода убыток — около ${money(Math.round(-D.avg))} в месяц. Возможно, дело в классе: помощник может сравнить самую прибыльную машину в каждом из пяти классов. Расчёт долгий — до минуты.`,'Сравнить классы',()=>{toast('Считаю классы — до минуты…');setTimeout(()=>{try{const r=classTrap(s);if(!r)toast('Дело не в классе: в других классах машина не прибыльнее.');}catch(e){console.warn('class trap',e);}save();render();flushToasts();},80);},'models');}
    else CT=classTrap(s);
    if(CT){const kn=k=>(KIND_NAME[k]||k).toLowerCase();
    add(76,'🧭',`Машины не окупаются: за полгода убыток — около ${money(Math.round(-CT.avg))} в месяц. Себестоимость новой фирмы выше того, что дают в классе «${kn(CT.cur)}». Самая прибыльная машина сейчас — класс «${kn(CT.k)}»: около ${money(Math.round(CT.v))} в месяц сверх себестоимости${CT.vc>0?` (новая в нынешнем классе — ${money(Math.round(CT.vc))})`:''}.`,'Конструктор',()=>openDesigner(CT.k),'models');}}catch(e){console.warn('class trap',e);}
  // 0.60, этап 5: ловушка новинки. Замер 0.51: бот снимал машину, которая кормила фирму, ради новой — а новая приносила меньше.
  // Совет появляется, когда новинке от четырёх месяцев до двух лет, а снятая не раньше чем два года назад машина давала заметно больше
  // 0.60, этап 5: у совладельцев крупная доля, прибыль есть, а в кассе лежат свободные деньги — совет выкупить часть дела
  try{const A=typeof bbAdvice==='function'?bbAdvice(s):null;
    if(A)add(62,'🤝',`Совладельцам принадлежит ${Math.round(A.k*100)}% дела: за последний год им ушло около ${money(Math.round(A.out))} дивидендов. В кассе есть свободные деньги — ${A.part?'десятую часть дела':'их последнюю долю ('+Math.round(A.st*100)+'%)'} можно выкупить за ${money(A.c)}; при нынешней прибыли это окупится за ${A.yrs<1.5?'год':Math.round(A.yrs)+' '+plural(Math.round(A.yrs),'год','года','лет')}.`,'Совладельцы',()=>{openBuyback();});}catch(_){errQuiet(_);}
  try{const t=mi(s),old=s.models.filter(m=>(m.status==='off'||m.status==='sale')&&!isMoto(m)&&m.offAt!=null&&t-m.offAt<=24&&(m.pfOff||0)>0).sort((a,b)=>b.pfOff-a.pfOff)[0],
      nw=act.filter(m=>!isMoto(m)&&t-m.launched>=4&&t-m.launched<=24&&m.revAt==null).sort((a,b)=>b.launched-a.launched)[0],now=act.reduce((a,m)=>a+(m.pf6||0),0);
    if(old&&nw&&old.offAt>=nw.launched-12&&now<old.pfOff*0.6){const back=old.status==='off';
      add(84,'↩️',`Новинка «${nw.name}» приносит ${money(Math.round(nw.pf6||0))} в месяц сверх себестоимости, а снятая «${old.name}» давала ${money(Math.round(old.pfOff))}. Новая машина пока хуже кормит фирму, чем прежняя.${back?' Верните прежнюю в выпуск, пока не поправите цену или не доведёте новинку.':' Прежняя ещё распродаётся — верните её, когда остаток кончится.'}`,back?`Вернуть «${old.name}»`:'',back?()=>{old.status='prod';old.launched=mi(s);old.revAt=mi(s);if(old.salePrev){old.price=old.salePrev;old.salePrev=0;}addLog(`«${old.name}» снова в производстве.`);}:null,'models');}}catch(e){console.warn('pf tip',e);}
  // 0.26: рынок крошечный — почему спрос такой маленький и что с этим делать
  if(L&&act.length&&s.y<1908){const mk=L.mk[home],size=mk&&mk.size||0,dem=act.reduce((a,m)=>a+(m.lastDem||0),0);
    if(dem<2&&size<40){let bc=null,bm=0;Object.keys(COUNTRIES).forEach(c=>{if(c===home)return;const R=L.mk[c];const z=R&&R.size||0;if(z>bm){bm=z;bc=c;}});
      const rcN=RACES.find(r=>raceOpen(r,s)&&!s.raceDone[r.key]),parts=[];
      if(bc&&bm>size*2)parts.push(`в стране «${COUNTRIES[bc].name}» покупают ${fmtD(bm)} в месяц — найдите там импортёра`);
      if(rcN)parts.push(`победа в гонке «${rcN.name}» — в эти годы о машинах узнают из гонок, и покупателей станет в 2–3 раза больше`);
      parts.push('выставка и газеты делают то же');parts.push('цена ниже на 30% — спрос почти втрое');
      add(78,'🔎',`Машин пока покупают мало во всём мире: в стране «${COUNTRIES[home].name}» — ${fmtD(size)} в месяц на все марки, у вас ${fmtD(dem)}. Так было и в истории: дорог нет, мастерских нет, машина — диковинка для богатых. Что поможет: ${parts.join('; ')}.`,rcN?'К гонкам':'Понятно',rcN?()=>{tab='race';window.scrollTo(0,0);}:()=>{tipHideKey(s,'🔎|early',1200);},'market');}}
  // 0.32: мотоциклы — мотоцех, путь к автомобилю, переносы технологий
  try{motoAdvice(s,add);}catch(e){console.warn('moto advice',e);}
  // 0.73: госзаказ в мирное время. Армия берёт военную технику после приёмки на полигоне (итог от 100 — первая партия);
  // совет был только в войну, а в мирные годы о такой возможности игрок узнавал, лишь сам открыв «Испытания и госзаказы»
  try{if(act.length&&lineOn(s,'car')&&s.mode!=='racer'&&!isWar(s.y,s.m,s.country)&&typeof kindOpen==='function'&&typeof trMil==='function'){const open=KIND_GRP.mil.kinds.filter(k=>kindOpen(k,s));
      if(open.length&&!(s.models||[]).some(m=>(m.status==='prod'||m.status==='dev')&&trMil(m))){const pool=open.reduce((x,k)=>x+kindPool(k,s),0),dc=devCost({...rivalDesign(open[0],s.y)},s);
        if(pool>=1&&s.cash>dc*2)add(48,'🪖',`Госзаказ: армия покупает военную технику (${open.map(k=>(KIND_NEW[k]&&KIND_NEW[k].n||k).toLowerCase()).slice(0,3).join(', ')}) — около ${fmtD(pool)} в месяц, после приёмки на полигоне; с итогом от 100 — сразу первая партия. У вас такой техники нет.`,'Конструктор',()=>openKindStep('mil'),'models');}}}catch(e){console.warn('mil advice',e);}
  try{if(typeof patAdvice==='function'&&lineOn(s,'car'))patAdvice(s,add);}catch(e){console.warn('pat advice',e);}   // 0.73: патенты — только то, что требует решения
  // КБ
  const free=rdSlots(s)-rdActive(s).length,pj=free>0&&suggestProject(s);
  if(pj)add(DIF().simple?72:60,'🔧',`Конструкторское бюро ${rdActive(s).length?'может вести ещё один проект':'простаивает'}. Предлагаю: ${pj.kind==='upg'?'улучшить':'построить прототип'} «${pj.name}»${pj.kind==='upg'?' — '+UPG_TXT[pj.ck]:''}.${DIF().simple?' Или выберите деталь сами: «Модели» → «Конструкторское бюро» → «+ Проект».':''}`,`Начать · ${money(rdCost(pj,s))}`,()=>{if(!rdBegin(G,pj))toast('Не хватает денег на опыты: '+money(rdCost(pj,G)));},'models');
  // мощности и склад
  if(L&&act.length){const util=capUtil(s),lost=act.reduce((a,m)=>a+(m.lostS||0)*(isMoto(m)?0.15:1),0),busy=(s.capBuild||[]).length;
    const wq=typeof w2Quiet==='function'&&w2Quiet(s);/* 0.61: в войну завод «на пределе» из-за армии — цех строить незачем */
    if(util>0.93&&lost>Math.max(1,L.sold*0.06)&&!busy&&!wq){const n=Math.max(2,Math.round(s.cap*0.25)),c=n*capUnitCost(s);if(s.cash>c*1.2)add(75,'🏭',`Завод работает на пределе, а покупателям не хватило ${fmtD(lost)} ${word82(lost,'машин','g',1)}. Постройте цех.`,`+25% · ${money(c)}`,()=>ACT.capAdd({n}),'plant');}
    // 0.33: цеха простаивают (после войны военный заказ кончился, а цеха остались) — содержание съедает прибыль
    if(util<0.3&&s.cap>10&&!busy&&lost<1&&!(s.w2ret&&mi(s)-s.w2ret.m<18))add(62,'🏭',`Завод загружен на ${Math.round(util*100)}%: цеха простаивают, а содержание идёт — около ${money(s.plantVal*0.01)} в месяц. Продайте лишние цеха или найдите покупателей: машин у вас берут меньше, чем завод может сделать.`,'Продать 20% цехов',()=>ACT.capSell(),'plant');
    if((L.dumpN>0||whStock(s)>whCap(s)*0.9)&&!(s.whBuild||[]).length){const n=Math.max(5,Math.round(whCap(s)*0.5)),c=n*whUnitCost(s);if(s.cash>c*1.2)add(72,'🏚',`Склад ${L.dumpN?'переполнен — машины ушли перекупщикам за полцены':'почти полон'}. Расширьте его.`,`+${fmtN(n)} ${word82(n,'мест')} · ${money(c)}`,()=>ACT.whAdd({n}),'plant');}}
  // 0.33: дома вы уже продаёте значительную долю всех машин — расти можно только там, где покупают больше
  if(L&&act.length&&s.y>=1905&&Object.keys(s.mPrev||{}).length){const mk=c=>(s.mPrev[c]||0),hv=mk(home),mine=(s.cPrev||{})[home]||0,shHome=mine/Math.max(1,hv);
    const big=Object.keys(COUNTRIES).filter(c=>c!==home&&!warCut(s,c)).sort((a,b)=>mk(b)-mk(a))[0];
    if(big&&mk(big)>hv*4&&shHome>0.15&&impLv(s,big)<2&&!(s.hold||[]).some(h=>h.c===big))
      add(56,'🌍',`Дома вы продаёте ${pct(shHome,0)} всех машин (${fmtN(mine)} из ${fmtN(hv)} в год) — расти дальше можно только за границей: в стране «${COUNTRIES[big].name}» покупают ${fmtN(mk(big))} ${word82(mk(big),'машин','a')} в год, в ${Math.round(mk(big)/Math.max(1,hv))} раз больше. Быстрее всего — купить там марку с заводами и дилерами (пошлины нет); дольше — импортёр, своё отделение, свой завод.`,'Марки на продажу',()=>{G.ui=G.ui||{};G.ui.dealC=big;setOpen('deals',true);tab='market';},'market');}
  // дилеры: открыть в новых городах (больше, чем городов, не бывает — кнопка не съест кассу)
  const dc=dealerCost(s),mk=L&&L.mk[home],need=Math.round(dealerNeed(home,s)),have=dealerCount(s,home),room=dealerRoom(s,home);
  if(mk&&(mk.lostDlr||0)>0.5&&room>0){const full=dealersShort(s,home),n=Math.min(full,Math.floor(Math.max(0,s.cash-2000*cpi(s))/dc));
    if(n>=1)add(68,'🏪',`Дилеры не успели обслужить ≈ ${fmtD(mk.lostDlr)} ${word82(mk.lostDlr,'покупателей','g',1)}. Они сами нанимают продавцов, но это займёт несколько месяцев — быстрее открыть дилеров в новых городах: ещё ${fmtN(full)}${n<full?`, денег хватает на ${fmtN(n)}`:''}.${(L.lostCap||0)>Math.max(1,L.sold*0.05)?' Машин тоже не хватает — нужны и цеха.':''}`,`+${fmtN(n)} · ${money(n*dc)}`,()=>{buyDealers(G,home,n);},'market');}
  else if(mk&&(mk.lostDlr||0)>0.5&&dealerGrowSteps(s,home)>0){const c=dealerGrowCost(s,home);if(s.cash>c*1.5)add(66,'🏪',`Дилеры не успели обслужить ≈ ${fmtD(mk.lostDlr)} ${word82(mk.lostDlr,'покупателей','g',1)}, а все города уже охвачены. Расширьте салоны: продавцы, гаражи и запас машин — +25% продаж на каждого дилера.`,`Салоны +25% · ${money(c)}`,()=>{dealerGrow(G,home);},'market');}
  else if(act.length&&have<need*0.5&&room>0&&!(act.every(isMoto)&&bikeReach(s,home)>reachOf(s,home))){const n=Math.max(1,Math.min(room,Math.round(need*0.1))),c=n*dc;if(s.cash>c*3)add(48,'🏪',`Ваши дилеры есть не во всех городах: покупатели видят ${Math.round(reachOf(s,home)*100)}% ваших машин.`,`+${n} · ${money(c)}`,()=>{buyDealers(G,home,n);},'market');}
  // экспорт: где ваши машины брали бы — сначала импортёр
  if(act.length&&s.cash>dc*8){const hd=homeDemand(s);let bestC=null,bestP=0;Object.keys(COUNTRIES).forEach(c=>{if(c===home||impLv(s,c))return;const p=marketPotential(s,c)*Math.pow(IMP_LV[1].cap,0.7);if(p>bestP){bestP=p;bestC=c;}});
    if(bestC&&bestP>Math.max(1.5,hd*0.25)){const c1=impCost(s,bestC,1);if(s.cash>c1*3)add(45,'🌍',`В стране «${COUNTRIES[bestC].name}» ваши машины брали бы ≈ ${fmtD(bestP)} в месяц. Найдите импортёра: он возьмёт ${Math.round(IMP_LV[1].cut*100)}% цены и откроет агентов в больших городах.`,`Импортёр · ${money(c1)}`,()=>{impUp(G,bestC);},'market');}}
  // своё отделение и сборочный завод — когда окупятся
  {let bc=null,bp=1e9;Object.keys(COUNTRIES).forEach(c=>{if(c===home)return;if(typeof planTrade80==='function'&&planTrade80(s,c)&&impLv(s,c)>=1)return;/* 0.80 (8.33, п. 8): в плановой стране выше договора не подняться */const pb=impPayback(s,c);if(pb<bp){bp=pb;bc=c;}});
    if(bc&&bp<36){const lv=impLv(s,bc),c2=impCost(s,bc,lv+1);if(s.cash>c2*1.5)add(42,lv===1?'🏢':'🏭',lv===1?`В стране «${COUNTRIES[bc].name}» импортёр забирает ${Math.round(IMP_LV[1].cut*100)}% цены. Своё отделение окупится за ≈ ${Math.max(1,Math.round(bp))} мес. и откроет дилеров по всей стране.`:`В стране «${COUNTRIES[bc].name}» пошлина ${Math.round(tariffAt(bc,s)*100)}% и дорогая доставка. Сборочный завод окупится за ≈ ${Math.max(1,Math.round(bp))} мес.`,`${lv===1?'Отделение':'Завод'} · ${money(c2)}`,()=>{impUp(G,bc);},'market');}}
  // 0.34 (ТЗ «экономика, которую видно»): лишние расходы и то, что мешает продажам
  try{
    // свой завод или сборка там, где уже есть поглощённая марка
    {const PL=Object.keys(COUNTRIES).filter(c=>c!==home&&impLv(s,c)>=3&&intIn(s,c)&&!(typeof intShort80==='function'&&intShort80(s,c))/* 0.80 (8.44): завода купленной марки не хватает — свой завод не лишний */&&!impBuilding(s,c)&&!warCut(s,c)).map(c=>({c,up:impUpkeep(s,c)-IMP_LV[2].up*cpi(s)*impK(s,c)})).sort((a,b)=>b.up-a.up);
      if(PL.length){const c=PL[0].c,A=acqIn(s,c)[0],v=impSellValue(s,c),all=PL.reduce((a,x)=>a+x.up,0);
        add(58,'🏭',`${COUNTRIES[c].name}: свой ${impLv(s,c)>=4?'завод':'сборочный цех'} здесь не нужен — заводы «${(A&&(A.nm||A.n))||'купленной марки'}» уже делают ваши машины без пошлины. Содержание — ${money(PL[0].up)} в месяц.${PL.length>1?` То же — ${PL.slice(1).map(x=>COUNTRIES[x.c].name).join(', ')}: всего ${money(all)} в месяц.`:''}`,`Продать · ${money(v)}`,()=>{impSell(G,c);},'market');}}
    // сеть продаёт меньше пятой части того, что может
    {const NW=Object.keys(COUNTRIES).map(c=>({c,X:netCut(s,c),up:dealerCount(s,c)*dealerUpkeep(s,c)})).filter(x=>x.X).sort((a,b)=>b.up-a.up);
      if(NW.length){const {c,X,up}=NW[0],sal=X.how==='salon',n=sal?0:Math.max(1,Math.min(X.extra,Math.round(dealerCount(s,c)*0.2)));
        add(54,'🏪',`${COUNTRIES[c].name}: сеть продаёт ${fmtN(Math.round(X.NL.sold))} ${word82(Math.round(X.NL.sold),'машин','a')} в месяц из ${fmtN(Math.round(X.NL.cap))} возможных — содержание ${money(up)} в месяц. ${sal?'Салоны поменьше':`Дилеров больше, чем городов (~${fmtN(X.need)}): закройте ${fmtN(X.extra)} лишних`} — сеть станет дешевле, продажи не упадут.${NW.length>1?` Так же недогружены: ${NW.slice(1).map(x=>COUNTRIES[x.c].name).join(', ')}.`:''}`,sal?`Салоны поменьше · −${money(up*0.25/X.k)}`:`Закрыть ${fmtN(n)}`,()=>{if(sal)dealerShrink(G,c);else G.dealers[c]=Math.max(c===G.country?1:0,dealerCount(G,c)-n);},'market');}}
    // за границей машины видят меньше 30% покупателей
    if(act.length){let bc=null,bI=null;Object.keys(COUNTRIES).forEach(c=>{if(c===home||!dealerCount(s,c)||warCut(s,c)||tradeBan(s,c))return;if(tradeQuota(s,c)>0&&dealerCapOf(s,c)>=tradeQuota(s,c)/12)return;/* 0.80 (8.33, п. 7): по квоте продавать нечего — не звать нанимать */if(!dealerRoom(s,c))return;const I=reachInfo(s,c);if(I.r<0.3&&I.pot>(bI?bI.pot:0)&&I.miss>0){bc=c;bI=I;}});
      if(bc){const n=Math.max(1,Math.min(bI.miss,Math.floor(Math.max(0,s.cash-3000*cpi(s))/dealerCost(s)),Math.round(bI.need*0.1)));
        add(44,'🌍',`${inC(bc)} ваши ${waresW(s)} видят ${Math.max(1,Math.round(bI.r*100))}% покупателей. Для всей страны нужно ~${fmtN(bI.need)} ${word82(bI.need,'дилеров')} (~${money(bI.cost)}); будут брать ≈ ${fmtD(bI.pot)} в месяц.${s.dpol==='low'?' При скидке дилерам 12% они уходят к конкурентам — охват падает.':''}`,n>=1&&s.cash>n*dealerCost(s)*2?`+${fmtN(n)} · ${money(n*dealerCost(s))}`:'К сети',n>=1&&s.cash>n*dealerCost(s)*2?()=>{buyDealers(G,bc,n);}:()=>{tab='market';if(typeof mk9Set==='function')mk9Set(G,bc,'net');return 'fc-dealers';}/* 0.51, этап 9: денег на дилеров пока нет — кнопка ведёт в сеть этой страны */,'market');}}
    // 0.51, этап 5: ход соперника против вашей модели — что он сделал и чем ответить (одно нажатие — к модели или в конструктор)
    {const mv=rivMoves(s).filter(n=>n.c===home&&n.w>=3&&/^(model|line|cut|fin|ad)$/.test(n.k))[0];
      if(mv){const F=firmGet(s,mv.c,mv.i),cp=(COMPS[mv.c]||[])[mv.i],g=F&&cp?firmSegs(cp).sort((a,b)=>cp.mix[b]-cp.mix[a])[0]:null,mine=g?act.filter(m=>!isMoto(m)&&segOf(m)===g).sort((a,b)=>(b.lastSold||0)-(a.lastSold||0))[0]:null;
        if(mine){const ans=mv.k==='model'?['Новая модель',()=>openDesigner(rivalKind(mine))]:mv.k==='cut'||mv.k==='line'?['К цене модели',()=>{tab='models';setOpen('md'+mine.id,true);return 'mdc'+mine.id;}]:['Соперники',()=>openRivals(home)];
          add(52,'⚔️',`${mv.t}. Это бьёт по «${mine.name}»: ${mv.k==='model'?'перевес вашей машины сократился — нужна модель лучше':mv.k==='cut'||mv.k==='line'?'у соперника машина стала дешевле — проверьте цену':mv.k==='fin'?'у соперника машину берут в рассрочку':'имя соперника стало громче'}.`,ans[0],ans[1],'models');}}}
    // модель приносит меньше, чем стоит конторе
    {let w=null;act.forEach(md=>{if(act.length<2)return;let O=null;try{O=modelOffice(md,s,priceFc(md,s,md.price));}catch(_){errQuiet(_);}if(O&&O.cost>Math.max(1,O.contrib)&&(!w||O.cost-O.contrib>w.O.cost-w.O.contrib))w={md,O};});
      if(w)add(46,'🏢',`«${w.md.name}» приносит ${money(Math.max(0,w.O.contrib))} в месяц, а держать её в линейке стоит конторе ${money(w.O.cost)}. Снимите с производства или поднимите цену.`,'К модели',()=>{tab='models';setOpen('md'+w.md.id,true);return 'mdc'+w.md.id;},'models');}
  }catch(e){console.warn('advice 0.34',e);}
  // технологии завода
  if(!s.techBuild){const k=TECH_ORDER.find(k=>techOpen(s,k)&&s.cash>techCost(s,k)*1.8);if(k){const nx=techNext(s,k),c=techCost(s,k);add(40,'⚙️',`Можно внедрить «${nx.name}»: ${techEffects(nx)}.`,`Внедрить · ${money(c)}`,()=>ACT.tech({k}),'plant');}}
  // реклама
  if(act.length&&(s.ad||0)<adRef(s)*0.25&&s.cash>adRef(s)*15){const a=Math.round(adRef(s)*0.6/10)*10;add(30,'📰','Реклама почти не работает: о ваших машинах мало кто слышал.',`Реклама ${money(a)}/мес`,()=>{G.ad=a;},'market');}
  // гонки
  const rc=RACES.filter(r=>raceOpen(r,s)&&raceEligible(r,s)&&!raceWarBlocked(r,s)&&!s.cres[r.key]&&s.raceDone[r.key]===undefined).sort((a,b)=>a.m-b.m)[0];if(rc&&act.length&&raceCarsFor(s,rc).length)add(35,'🏁',`Открыта запись на гонку «${rc.name}». Победа — слава марке и покупатели.`,'К гонке',()=>{try{ACT.raceTo({k:rc.key});}catch(e){console.warn('advisor race',e);}},'race');
  // фургоны для бизнеса
  if(s.y>=1896&&act.length&&lineOn(s,'car')&&!s.models.some(m=>isTruck(m)&&m.status!=='off')&&s.cash>devCost({...rivalDesign('van',s.y)},s)*2)add(22,'🚚','Лавки, пивоварни и почта покупают фургоны, а ведомства объявляют заказы. Сделайте фургон.','Фургон',()=>openDesigner('van'),'models');
  // 0.51: открылся рынок нового вида техники, а у вас в этой группе ничего нет — совет с кнопкой прямо на шаг выбора назначения
  // (один совет за раз: самая большая из свободных групп; о каждой группе напоминаем три года)
  if(act.length&&lineOn(s,'car')){let best=null;['bus','spec','farm','mil'].forEach(g=>{const K=KIND_GRP[g],open=K.kinds.filter(k=>kindOpen(k,s));if(!open.length)return;
      if(s.models.some(m=>m.status!=='off'&&open.includes(bodyKind(byId(BODIES,m.b)))))return;const y0=Math.min(...open.map(kindYear));if(s.y>y0+3&&g!=='farm'||s.y>1920&&g==='farm')return;
      const pool=open.reduce((a,k)=>a+kindPool(k,s),0);if(pool>=3&&(!best||pool>best.pool))best={g,pool,K};});
    if(best&&s.cash>devCost({...rivalDesign(KIND_GRP[best.g].kinds[0],s.y)},s)*2)add(20,best.K.ic,`${best.K.n}: в вашей стране берут около ${fmtD(best.pool)} в месяц — ${best.K.who}. У вас в этой группе пока ничего нет.`,best.K.n,()=>openKindStep(best.g),'models');}
  // КБ растёт
  // 0.30: оснащение эпохи для бюро и команды
  {const k=[...KIT.kb,...KIT.team].find(k=>!kitHas(s,k.id)&&k.y<=s.y&&!kitNeed(s,k)&&(k.g==='kb'||(s.rdept||0)>0)&&s.cash>kitCost(s,k)*8);
    if(k&&act.length)add(18,'🔧',`${k.y>=s.y-1?'Новинка эпохи':'Можно купить'} для ${k.g==='kb'?'бюро':'гоночной команды'}: «${k.name}». ${k.txt}.`,`Купить · ${money(kitCost(s,k))}`,()=>ACT.kitBuy({k:k.id}),k.g==='kb'?'models':'race');}
  // 0.51: содержание бюро и гоночного отдела растёт с оборотом — совет расширить только когда новая ступень по силам, и совет сократить, когда не тянет
  {const pr12=((s.hist&&s.hist.profit)||[]).slice(-12),pA=pr12.length>=6?pr12.reduce((x,y)=>x+y,0)/pr12.length:0,rdU=rdUpkeep(s),tmU=typeof teamUpkeep==='function'?teamUpkeep(s):0;
    if(s.rd.lvl<RD_MAX&&s.cash>rdUpCost(s)*6&&act.length&&pA>rdUpkeepAt(s,s.rd.lvl+1)*5)add(25,'🎓',`Денег хватает, чтобы расширить конструкторское бюро: «${RD_LV[s.rd.lvl+1]}» — ${money(rdUpkeepAt(s,s.rd.lvl+1))} в месяц.`,`Расширить · ${money(rdUpCost(s))}`,()=>ACT.rdUp(),'models');
    if(pr12.length>=6&&act.length&&(rdU>rdUpkeepBase(s,s.rd.lvl)||tmU>0)&&rdU+tmU>Math.max(0,pA)*0.35&&(s.rd.lvl>1||(s.rdept||0)>0)){const lab=rdU>=tmU&&s.rd.lvl>1,pct=pA>0?Math.round((rdU+tmU)/pA*100):0;
      add(46,'✂️',`Бюро и гоночный отдел стоят ${money(rdU+tmU)} в месяц${pct?` — ${pct} % прибыли`:' при убытке'}. Содержание растёт с оборотом фирмы: ступень можно сократить и вернуть позже.`,lab?'Сократить бюро':'Сократить отдел',()=>lab?ACT.rdDown():RACE_ACT.rdeptDown(),lab?'models':'race');}}
  // 0.39: дела авиацеха — в том же списке (одна система управления для авто, мото и аэро)
  if(airOn(s)&&typeof airAdvice==='function')try{airAdvice(s).forEach(([i,txt,b,act,k],n)=>add(80-n*6,i,txt,b,()=>{try{uiLine='air';}catch(_){errQuiet(_);}if(act==='go'){tab='plant';setOpen('airShop',true);return k;}/* 0.80 (ТЗ 8.5): к карточке ведёт сама кнопка «Дел» — прокрутит и подсветит */const f=ACT[act];if(f)f(act==='tab'?{t:k}:{k:String(k)});},'plant'));}catch(_){errQuiet(_);}
  // 0.51, этап 9: совет, от которого игрок отказался («✕»), год не показывается; советов без кнопки не остаётся
  const H=s.tipHide||{},now=mi(s);
  return T.filter(t=>!((H[tipKey(t)]||0)>now)).sort((a,b)=>b.p-a.p);
}
// ключ совета: значок и начало текста без чисел и названий — «тот же совет» в разные месяцы
function tipKey(t){return t.icon==='🔎'?'🔎|early':t.icon+'|'+String(t.text).replace(/«[^»]*»/g,'«»').replace(/[0-9][0-9  .,%$]*/g,'#').slice(0,44);}
function tipHideKey(s,k,mo){s.tipHide=s.tipHide||{};s.tipHide[k]=mi(s)+(mo||12);}
// скрыть можно всё, кроме тревог (касса, долг, закрытие завода) и предложений, ждущих ответа
function tipCanHide(t){return t.p<85&&t.icon!=='✉';}
// 0.51: гонки сезона одной кнопкой — строка в «Делах»: включить, бюджет на год, что команда сделала в прошлом месяце
function raceAutoLine(s){if(!s||s.mode==='racer'||typeof raceAutoOn!=='function')return '';let cars=0;try{cars=s.models.some(m=>m.status==='prod')&&RACES.some(r=>r.y===s.y)?1:0;}catch(_){errQuiet(_);}
  if(!cars&&!raceAutoOn(s))return '';const T=s.tmMsg&&s.tmMsg.m===mi(s)-1?s.tmMsg.list:null,on=raceAutoOn(s);
  return `<div class="row" style="margin-top:8px;align-items:center;gap:6px;flex-wrap:wrap"><span class="small">🏁 Гонки сезона: ${on?`команда участвует сама — до <b class="num">${money(s.tm.cap)}</b> в год, осталось ${money(raceAutoLeft(s))}`:'по вашей заявке'}</span>
    ${on?`<span class="btnrow" style="gap:4px"><button class="btn small" data-act="raceAutoBud" data-k="-" aria-label="Уменьшить бюджет">−</button><button class="btn small" data-act="raceAutoBud" data-k="+" aria-label="Увеличить бюджет">+</button><button class="linkbtn small" data-act="raceAutoToggle">выключить</button></span>`:`<button class="linkbtn small" data-act="raceAutoToggle">поручить команде</button>`}</div>
    ${T&&T.length?`<p class="small" style="margin-top:4px">Команда в прошлом месяце: ${esc(T.join('; '))}.</p>`:''}`;}
/* 0.73 (слово автора 8 декабря 2026: «помощник должен подцепить важные действия из других разделов — не только приёмку самолётов
   военными, но и испытания, и госзаказы: когда появляется такая возможность, пусть предлагает»). Советы об испытаниях, конкурсах
   и заказах ведомств были и раньше, но в «Делах» видны четыре самых важных, и возможность со сроком проигрывала вечным советам
   («расширьте салоны», «бюро может вести ещё проект»). Теперь у возможностей свои места: до двух из четырёх — им; тревоги
   (касса, долг, суд) остаются первыми. */
function tipOpp(t){return /^(🎖|🏆|🗓|🪖|✉|📜)$/.test(t.icon)||(t.icon==='✈'&&/первого полёта|выбирает/.test(t.text||''));}
function tipPick(L,n){const top=L.slice(0,n),have=top.filter(tipOpp).length,extra=L.slice(n).filter(tipOpp).slice(0,Math.max(0,2-have));
  if(!extra.length)return top;const out=top.slice();
  for(const e of extra){let i=-1;for(let k=out.length-1;k>=0;k--)if(out[k].p<85&&!tipOpp(out[k])){i=k;break;}if(i<0)break;out.splice(i,1);out.push(e);}
  return out.sort((x,y)=>y.p-x.p);}
function advisorCard(s,where){
  const all=adviceList(s),L=where?all.filter(t=>t.tab===where):all,show=where?L.slice(0,1):tipPick(L,4),H=s.helperMsg&&s.helperMsg.m===mi(s)?s.helperMsg.list:null;
  if(!show.length&&(!H||where)&&(where||!raceAutoLine(s)))return '';TIPS=show;
  // 0.39: «Дела» — что сделать сейчас, кнопкой к действию (одна система для авто, мото и аэро)
  return `<section class="card advisor"><div class="row"><span class="label">📋 Дела${where?'':' и советы'}</span>${helperOn(s)?'<span class="pill good">помощник включён</span>':`<button class="linkbtn small" data-act="helperToggle">поручить рутину помощнику</button>`}</div>
    ${H&&H.length&&!where?`<p class="small good" style="margin-top:6px">Помощник в прошлом месяце: ${esc(H.join('; '))}.</p>`:''}${!where?raceAutoLine(s):''}
    ${show.map((t,i)=>`<div class="tip"><span class="ic">${t.icon}</span><p class="small">${!where&&tipOpp(t)&&t.icon!=='✉'?'<span class="pill warn" style="margin-right:4px">возможность</span>':''}${esc(t.text)}</p>${t.btn&&t.run?`<button class="btn sm primary" data-act="tip" data-k="${i}">${esc(t.btn)}</button>`:''}${tipCanHide(t)?`<button class="tip-x" data-act="tipHide" data-k="${i}" aria-label="Не предлагать год" title="Не предлагать год">✕</button>`:''}</div>`).join('')}
    ${!where&&all.length>4?`<p class="small muted" style="margin-top:6px">Ещё дел: ${all.length-4}. Сначала самые важные.</p>`:''}</section>`;}
// Помощник управляющего: каждый месяц сам делает безопасные вещи — цены, дилеры, цеха, склад, КБ, кредит
function helperMonth(s){if(!helperOn(s)||s.over)return;const msg=[],act=s.models.filter(m=>m.status==='prod'),L=s.last,home=s.country,cs=creditState(s),calm=cs.k==='ok'||cs.k==='war';
  // 0.21: запас кассы — два месяца постоянных расходов; вложения — из кассы сверх запаса и (в спокойное время) из половины свободного кредита
  const fixed=L?(L.wage||0)+(L.ovh||0)+(L.dlr||0)+(L.ad||0)+(L.rd||0)+(L.int||0)+(L.team||0)+(L.drv||0):2000*cpi(s),reserve=Math.max(3000*cpi(s),fixed*2);
  const credit=()=>calm&&loanOpen(s)?Math.max(0,maxLoan(s)-s.loan):0;
  const room=()=>s.cash-reserve+credit()*0.5;
  const pay=c=>{if(s.cash-c<reserve*0.5){const n=Math.min(credit(),Math.ceil((c+reserve*0.5-s.cash)/1000)*1000);if(n>0){s.loan+=n;s.cash+=n;msg.push('взял кредит '+money(n));}}return s.cash>=c;};
  // средняя прибыль за полгода: пока продажи не окупают завод, помощник не расширяет КБ, не внедряет новинки и не идёт за границу без нужды
  const pr=((s.hist&&s.hist.profit)||[]).slice(-12),pAvg=pr.length>=6?pr.reduce((a,b)=>a+b,0)/pr.length:0,lean=!(pAvg>0);
  // кредит, если касса в минусе; лишние деньги — в погашение
  if(s.cash<0&&loanOpen(s)){const n=Math.max(0,Math.min(maxLoan(s)-s.loan,Math.ceil((-s.cash+reserve*0.5)/1000)*1000));if(n>0){s.loan+=n;s.cash+=n;msg.push('взял кредит '+money(n));}}
  else if(s.loan>0&&s.cash>reserve*2&&!s.helper.keepLoan){const n=Math.min(s.loan,Math.round((s.cash-reserve*1.5)/1000)*1000);if(n>0){s.loan-=n;s.cash-=n;msg.push('погасил кредит '+money(n));}}
  // цены — раз в квартал
  if(!s.plan80)act.forEach(md=>{if((s.m+(+md.id||0))%3)return;/* 0.82: каждая модель — раз в квартал, но не все в один месяц: каждый третий ход «Ламборгини» 1980 года стоял втрое дольше */if(!(md.lastSold||md.lastDem)&&!(md.price>refPrice(md,s)*1.1&&mi(s)-(md.launched||0)>=6))return;const bp=bestPriceFor(md,s);if(bp.gain>0.05&&bp.price!==md.price){md.price=bp.price;msg.push(`цена «${md.name}» ${money(bp.price)}`);}});
  // цеха — по прогнозу спроса, заранее (стройка идёт полгода-год); в кризис и спад не строим
  if(L&&act.length&&calm&&econ(s.y,s.m,home).f>=0.9){const kC=techMul(s,'cap')*(s.shifts>1?1.85:1)*bn('lineCap'),bld=(s.capBuild||[]).reduce((a,b)=>a+b.units,0)*kC;
    const need=act.reduce((a,m)=>a+((m.fc||0)*1.12+(m.backlog||0)*0.5)*complexity(m)*(isMoto(m)?motoCxK(s):1),0),have=capEff(s)+bld;
    /* 0.80 (5.8): цех — когда завод три месяца подряд загружен на 85 % и спрос больше мощности (helperCapOk80 — 105t-econ80.js); раньше — по одному прогнозу */
    if(helperCapOk80(s,need,have)){const n=Math.max(2,Math.min(Math.round(s.cap*1.0),Math.ceil((need*1.1-have)/kC),Math.round(s.cap*0.2)>2?Math.max(Math.round(s.cap*0.2),Math.ceil((need*1.1-have)/kC)):Math.ceil((need*1.1-have)/kC))),c=n*capUnitCost(s);
      if(room()>c&&pay(c)&&capOrder(s,n,true)){msg.push(`заложил цех +${fmtN(n)} (${capMonths(s,n)} мес.)`);s.helper.capN=0;}}}
  // 0.33: мотоциклы делаются в тех же цехах — помощник расширяет общий завод (выше)
  // склад
  if(L&&(L.dumpN>0||whStock(s)>whCap(s)*0.85)&&!(s.whBuild||[]).length){const n=Math.max(5,Math.round(whCap(s)*0.6)),c=n*whUnitCost(s);if(room()>c&&pay(c)&&whOrder(s,n,true))msg.push('расширил склад');}
  // дилеры дома: новые города — только если дилеры не успевают или уже хорошо продают
  const mk=L&&L.mk[home],need=Math.round(dealerNeed(home,s)),have=dealerCount(s,home),dc=dealerCost(s),spd=have?((s.dsm&&s.dsm[home])||0)/have:0;
  let add=0;if(mk&&(mk.lostDlr||0)>0.5)add=dealersShort(s,home);else if(act.length&&s.m%2===0)add=dealerGain(s,home);
  // дилеры окупаются быстрее всего: на них — касса сверх половины запаса и почти весь свободный кредит
  add=Math.min(add,dealerRoom(s,home),Math.floor(Math.max(0,room())/dc/2));if(add>0&&pay(add*dc)){s.cash-=add*dc;s.dealers[home]=have+add;msg.push(`+${add} ${plural(add,'дилер','дилера','дилеров')}`);}
  else if(dealerGrowSteps(s,home)>0&&room()>dealerGrowCost(s,home)*2&&dealerGrow(s,home))msg.push('салоны дилеров +25%');
  // экспорт — раз в полгода: импортёр, дилеры в больших городах, своё отделение и завод, когда окупятся
  if(s.m%6===2&&act.length&&calm&&!s.helper.noExp){Object.keys(COUNTRIES).forEach(c=>{if(c===home)return;const lv=impLv(s,c),d=dealerCount(s,c),pot=marketPotential(s,c);
    if(!lv){if(pot>2&&(!lean||pot>3&&pot>2*marketPotential(s,home))&&room()>impCost(s,c,1)*2.5&&impUp(s,c))msg.push('импортёр: '+COUNTRIES[c].name);return;}
    if(lv<4&&impPayback(s,c)<[0,18,24,30][lv]&&room()>impCost(s,c,lv+1)*2&&impUp(s,c)){msg.push((lv===1?'отделение: ':lv===2?'сборка из комплектов: ':'свой завод: ')+COUNTRIES[c].name);return;}
    /* 0.80 (5.5): за границей — столько дилеров, сколько окупается по продажам («Оптимальная сеть», 105g2-net61.js), и не сверх квоты */
    if(tradeQuota(s,c)>0&&dealerCapOf(s,c)>=tradeQuota(s,c)/12)return;let n=0;try{const P=d?netPlan(s,c):null;n=P?Math.max(0,Math.min(P.opt.add,dealerGain(s,c))):0;}catch(e){errQuiet(e);}if(n>0&&room()>dc*n*2){s.cash-=n*dc;s.dealers[c]=d+n;}});}
  // КБ: проекты и рост
  // 0.22: проекты КБ — только из своих денег, без кредита, и когда касса в несколько раз больше цены проекта
  // 0.28: в «Юном магнате» проекты КБ выбирает сам игрок (советник подскажет кнопкой) — помощник их не ставит
  helperRdEarly80(s,msg,{lean,calm,room:room(),reserve});   /* 0.80 (5.10): опытные работы по размеру выручки — 105t-econ80.js */
  if(!DIF().simple)while(rdActive(s).length<rdSlots(s)){const pj=suggestProject(s);if(!pj)break;const c=rdCost(pj,s);if(s.cash-c<reserve*(lean?1:0.5)||!rdBegin(s,pj))break;msg.push('КБ: '+pj.name);}
  if(s.rd.lvl<5&&!lean&&pAvg>rdUpkeep(s)*2&&room()>rdUpCost(s)*5){const c=rdUpCost(s);s.cash-=c;s.rd.lvl++;msg.push('КБ расширено');}
  // 0.80 (5.10): большая фирма после войны тратит на развитие 6–15 % выручки (мера ТЗ, источников нет) — помощник растит бюро дальше пятой ступени, пока его содержание меньше 6 % выручки
  else if(helperRdUp80(s,{lean,calm,pAvg,room:room()})){const c=rdUpCost(s);s.cash-=c;s.rd.lvl++;msg.push('КБ расширено');}   /* не выше RD_MAX и не раньше года ступени — 105t-econ80.js */
  // 0.30: оснащение бюро по эпохе — когда денег в несколько раз больше цены, а прибыль покрывает содержание
  if(!lean&&calm){const k=KIT.kb.find(k=>!kitHas(s,k.id)&&k.y<=s.y&&!kitNeed(s,k)&&room()>kitCost(s,k)*6&&pAvg>kitUp(s,k)*5);if(k&&kitBuy(s,k.id))msg.push('КБ: '+k.name.charAt(0).toLowerCase()+k.name.slice(1));}
  // технологии завода
  if(!s.techBuild&&calm&&!lean){const k=TECH_ORDER.find(k=>techOpen(s,k)&&((techNext(s,k)||{}).y||0)<=s.y&&room()>techCost(s,k)*2);/* 0.80 (5.8): помощник не обгоняет историю — роботов раньше их года не покупает */if(k){const c=techCost(s,k);if(pay(c)){s.cash-=c;s.plantVal+=c*0.7;s.techBuild={k,left:techMonths(s,k)};msg.push('внедряет: '+techNext(s,k).name);}}}
  // реклама — около 4% выручки (в кризис — вдвое меньше)
  if(L){/* 0.71: нижняя планка рекламы — не больше десятой доли выручки. Прежняя («15% от нормы для рынка страны») на рынке в миллионы машин
       съедала малую фирму целиком: мастерская 1973 года в США с выручкой 50 тысяч в месяц тратила на рекламу 90 тысяч и разорялась за год. */
    const rv=L.rev||0,lo=Math.min(adRef(s)*0.15,Math.max(rv*0.1,30*cpi(s)));s.ad=Math.round(Math.min(adRef(s)*0.8,Math.max(lo,rv*(calm?0.04:0.02)*(typeof adBigK80==='function'?adBigK80(s):1)))/10)*10;}
  try{airHelperMonth(s,msg,pay,reserve);}catch(e){console.warn('air helper',e);}   // 0.51, этап 7: помощник ведёт и авиацех
  try{trialHelper(s,msg);}catch(e){console.warn('trial helper',e);}   // 0.60: помощник сам отправляет машины на испытания ведомств
  s.helperMsg={m:mi(s)+1,list:msg};if(msg.length)addLog('Помощник: '+msg.join('; ')+'.');}
