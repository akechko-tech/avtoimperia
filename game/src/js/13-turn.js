/* ================= TURN ================= */
const DEALER_MARGIN=0.16;
function step(){
  const s=G;if(s&&s.mode==='racer')return racerStep(s);   // 0.28: путь гонщика — свой месяц (19-racer.js)
  if(!s||s.over||s.pending.length)return false;
  // 0.51, этап 8: предложения, на которые за месяц не ответили, — отказ; если отказ что-то повлёк, игрок увидит это до нового месяца
  s.played51=1;/* 0.51, этап 8: первый ход сделан — до него всё, что пишет газета (вступление, рассказ об основании), показывается целиком */
  try{if(typeof offersExpire==='function'){offersExpire(s);if(s.pending.length){save();render();return false;}}}catch(e){console.warn('offers',e);}
  helperMonth(s);
  try{raceAutoMonth(s);}catch(e){console.warn('raceAutoMonth',e);}   // 0.51: гонки сезона одной кнопкой
  const eHome=econ(s.y,s.m,s.country);
  const r={rev:0,mat:0,wage:0,ovh:0,dlr:0,ad:s.ad,sto:0,int:0,mil:0,milN:0,made:0,sold:0,demand:0,homeSold:0,tool:0,war:0,hire:0,fin:0,lostCap:0,lostDlr:0,team:0,ord:0,ordN:0,dump:0,dumpN:0,fine:0,mk:{}};
  // разработка и запуск моделей
  s.models.forEach(md=>{if(md.status==='dev'){md.devLeft--;try{devMonthPay(s,md,r,md.devLeft<=0);}catch(e){errNote(e,'взнос на разработку');}/* 0.80 (М2): бюджет разработки — по месяцам */if(md.devLeft<=0){const tc=tool83Due(s,md);/* 0.83 (83.40): оснастка — до приписанного выпуска, по обещанию конструктора */md.status='prod';md.launched=mi(s);md.fresh=1;md.ramp=techLv(s,'line')===2?2:1;md.plan=md.plan||'auto';
    // 0.21: новая модель идёт на тот же завод — поставщики и рабочие уже есть: себестоимость считаем от половины выпуска прежних моделей
    {const prev=s.models.filter(m=>m!==md&&m.status==='prod'&&(m.vol||0)>0),g=segOf(md),same=prev.filter(m=>segOf(m)===g),src=same.length?same:prev;
      const v=src.reduce((a,m)=>Math.max(a,m.vol||0),0)*(same.length?0.6:0.35);if(v>(md.vol||0)){md.vol=Math.round(v*10)/10;md.adv83=mi(s);}}
    s.cash-=tc;r.tool+=tc;(r.toolN83=r.toolN83||[]).push([md.name,tc]);try{markSeen(s,md);}catch(_){errQuiet(_);}/* 0.51: новинку в серии видят соперники */addLog(`Модель «${md.name}» пошла в серию. Оснастка обошлась в ${money(tc)}${tc>toolingBase(md,s)*1.5?' — завод переоснащён под новые узлы':''}.`,'good');checkFirstParts(md);try{eqFirsts(md);}catch(_){errQuiet(_);}if(md.legend)try{legendLaunch(s,md);}catch(e){console.warn(e);}else launchPaper(s,md);
    // 0.32: незрелые детали могли выйти не по ТЗ
    try{const dv=devRoll(s,md);if(dv.length)devNews(s,md,dv);}catch(e){console.warn('dev',e);}}}});
  s.capBuild=(s.capBuild||[]).filter(b=>{b.left--;if(b.left<=0){s.cap+=b.units;addLog(`Новый цех введён в строй: мощность — ${fmtN(Math.round(capEff(s)))} ${carsWord(Math.round(capEff(s)))} в месяц.`,'good');return false;}return true;});
  try{motoTick(s);}catch(e){console.warn('moto',e);}   // 0.32–0.33: оборудование для мотоциклов и (у «Мотомастерской») для автомобилей
  s.whBuild=(s.whBuild||[]).filter(b=>{b.left--;if(b.left<=0){s.wh=(s.wh||0)+b.units;addLog(`Новый склад готов: ${fmtN(s.wh)} ${word82(s.wh,'мест')} для машин.`,'good');return false;}return true;});
  if(s.techBuild){s.techBuild.left--;if(s.techBuild.left<=0&&techCheck(s))s.techBuild.left=Math.max(1,s.techBuild.left);if(s.techBuild.left<=0){const k=s.techBuild.k;s.tech[k]=(s.tech[k]||0)+1;const lv=TECH[k].lv[s.tech[k]-1];addLog(`Внедрено: ${lv.name}.`,'good');
    if(k==='line'&&s.tech[k]===2)s.models.forEach(m=>{if(m.status==='prod')m.ramp=Math.max(m.ramp||0,3);});
    const n0=s.pending.length,rid='tech:'+k+':'+s.tech[k];checkFirstTech(k,s.tech[k]);s.techBuild=null;
    if(REELS[rid]&&s.pending.length===n0)reelOffer(s,rid,'Внедрено: '+lv.name,techEffects(lv),TECH[k].desc,{wk:partWiki('tech:'+k)});}}
  s.supplyNow=s.supplyNext||1;s.supplyNext=1;s.strikeNow=!!s.strikeNext;s.strikeNext=false;
  // распродажа: снятая модель продаётся со склада по сниженной цене, пока остаток не кончится
  s.models.forEach(m=>{if(m.status==='sale'&&m.stock<=0){m.status='off';m.backlog=0;addLog(`Распродажа «${m.name}» закончена.`);}});
  const act=s.models.filter(m=>m.status==='prod'||m.status==='sale');
  // спрос
  let planNow=false;try{planNow=planTick80(s);}catch(e){errNote(e,'плановая экономика');}   // 0.80 (8.48): план года, приговор прошлому году, задание министерства
  const D=demandAll(s),creditK=techLv(s,'credit')?1.15:1;
  const dem=act.map(md=>{const o={};for(const c in D.by[md.id])o[c]=planNow?0:D.by[md.id][c]*creditK;return o;});   // при плане покупатель один — государство: рынка и дилеров у завода нет
  const tot=dem.map(o=>Object.values(o).reduce((a,b)=>a+b,0));
  // прогноз продаж: спрос за вычетом тех, кого дилеры в прошлом месяце не успели обслужить
  act.forEach((md,i)=>{const t=tot[i]*(md.dlrK??1);md.fc=md.fc>0?md.fc*0.55+t*0.45:t;});
  // 0.80 (8.43): автоплан не делает в убыток — страны, где с машины остаётся меньше, чем стоят её детали (13y-cash80.js)
  const lossC=act.map((md,i)=>{let o=null;try{o=lossMap(md,s,dem[i]);}catch(e){errNote(e,'автоплан: убыточные страны');}if(o)md.lossIn=o;else delete md.lossIn;return o;});
  const okK=act.map((md,i)=>{if(!lossC[i]||!(tot[i]>0))return 1;let a=0;for(const c in lossC[i])a+=dem[i][c]||0;return Math.max(0,1-a/tot[i]);});
  // производство
  const cap=capEff(s);let milCap=0;const w2=typeof w2Share==='function'?w2Share(s):null;   // 0.60, этап 7: Вторая мировая — доля цехов по выбору игрока (11h-war60.js)
  if(w2!=null){if(w2>0&&act.length)milCap=Math.floor(cap*w2);}else if(eHome.war&&s.military&&act.length)milCap=Math.floor(cap*0.4);
  if(milCap>0&&typeof milCeil80==='function')milCap=Math.min(milCap,milCeil80(s));/* 0.80 (5.9): у армии есть потолок заказа */
  const capCiv=Math.max(0,cap-milCap);
  // заказы ведомств и фирм: их машины делаются сверх плана
  const ordNeed={};(s.orders||[]).forEach(o=>{ordNeed[o.md]=(ordNeed[o.md]||0)+Math.ceil(o.left/Math.max(1,o.due-mi(s)));});
  const want=act.map((md,i)=>md.status==='sale'?0:(md.plan==='auto'?Math.max(0,Math.round((md.fc*okK[i]*1.04+(md.backlog||0)-(md.stock-0.35*md.fc*okK[i]))*worldPlanK(s))):Math.max(0,Math.round(+md.plan||0)))+(ordNeed[md.id]||0));act.forEach((md,i)=>{want[i]=ser83Cap(md,want[i],ordNeed[md.id]||0);});/* 0.83 (83.40): малая серия — не больше, чем под неё сделано оснастки */
  if(typeof w2Want==='function')w2Want(s,act,want);if(typeof occWant==='function')occWant(s,act,want);if(typeof ordAhead81==='function')ordAhead81(s,act,want,ordNeed);/* 0.81 (81.12, 81.29): свободные места — в заказы первыми */   // 0.60, этап 7: запрет гражданских легковых, потолки Германии и квоты Японии после войны
  // «авто» не делает больше, чем поместится на складе
  // 0.80 (ТЗ 8.27): переналадка под новый узел — выпуск модели стоит часть месяца (16c2-swap80.js)
  act.forEach((md,i)=>{if(md.halt>0){want[i]=Math.round(want[i]*Math.max(0,1-md.halt));md.haltWas={t:mi(s),k:md.halt};md.halt=0;}});
  {const stock0=act.reduce((a,m)=>a+m.stock*whW(m),0),exp=act.reduce((a,m,i)=>a+(want[i]-(m.fc||0)-(ordNeed[m.id]||0))*whW(m),0),over=stock0+exp-whCap(s);
    if(over>0){const autoW=act.reduce((a,m,i)=>a+(m.plan==='auto'?Math.max(0,want[i]-(ordNeed[m.id]||0))*whW(m):0),0);if(autoW>0){const kk=Math.max(0,1-over/autoW);r.whCut=kk<0.97;act.forEach((m,i)=>{if(m.plan==='auto'){const o=ordNeed[m.id]||0;want[i]=o+Math.round((want[i]-o)*kk);}});}}}
  const cx=act.map(complexity),hrs=act.map(md=>hoursPerCar(md,s)),hpw=hoursPerWorker(s),mo=act.map(isMoto);
  // 0.80 (8.43): автоплан ведёт выпуск в пределах денег; рост больше чем в полтора раза — с вопросом (13y-cash80.js)
  try{const nd=want.reduce((a,w,i)=>a+w*(mo[i]?cx[i]*motoCxK(s):cx[i]),0);cashPlan80(s,act,want,ordNeed,r,nd>0?Math.min(1,capCiv/nd):1,dem);}catch(e){errNote(e,'автоплан по деньгам');}
  // 0.33: завод один — машины и мотоциклы делят одни цеха (мотоцикл занимает место по своей трудоёмкости, на потоке мотоциклов —
  // на пятую часть меньше); рабочие общие. В 0.32 был отдельный мотоцех со своей мощностью.
  const cxU=act.map((m,i)=>mo[i]?cx[i]*motoCxK(s):cx[i]),carHrs=act.filter((m,i)=>!mo[i]).map(m=>hrs[act.indexOf(m)]);
  // 0.60, этап 7: во Вторую мировую цеха армии отделены — гражданский план делит только оставшиеся (в Первую — общая очередь, как раньше)
  const milRes=w2!=null&&milCap>0,needCiv=want.reduce((a,w,i)=>a+w*cxU[i],0),needCap=needCiv+milCap;
  const kCap=milRes?(needCiv>0?Math.min(1,capCiv/needCiv):1):needCap>0?Math.min(1,cap/needCap):1,kCapM=kCap;
  const needH=want.reduce((a,w,i)=>a+w*hrs[i]*kCap,0)+milCap*(milRes?1:kCap)*(carHrs.length?carHrs.reduce((a,b)=>a+b,0)/carHrs.length:800);
  if(s.staffAuto){const target=Math.ceil(needH/hpw*1.02);let d=target-s.workers;if(d>0)d=Math.min(d,Math.max(20,Math.round(s.workers*0.5),s.w2ret&&mi(s)-s.w2ret.m<24?Math.round((s.w2ret.w||0)*0.1):0));/* 0.61: два года после войны отпущенных зовут обратно быстро — до десятой части военного штата в месяц */else if(d<0&&!((s.w2demob||0)>mi(s)))d=Math.max(d,-Math.round(s.workers*0.3));   // 0.61: после конца военных заказов людей отпускают сразу (w2End)
    if(d>0){r.hire=d*8*cpi(s);s.cash-=r.hire;}s.workers=Math.max(lineOn(s,'car')||lineOn(s,'moto')?3:0,s.workers+d);}
  const kLab=needH>0?Math.min(1,s.workers*hpw/needH):1,k=kCap*kLab,kM=k;r.bneck={cap:kCap,lab:kLab,wh:!!r.whCut,load:cap>0?needCap/cap:0,mcap:kCap,mload:cap>0?needCap/cap:0};
  r.capUsed=0;act.forEach((md,i)=>{md._cp={s0:md.stock,o0:md.ordSold||0,cx:cxU[i]};const x=want[i]*(mo[i]?kM:k),made=Math.floor(x+(Math.random()<x%1?1:0));md._cp.m=made;md.lastMade=made;md.made=(md.made||0)+made;md.vol=md.vol?md.vol*0.7+made*0.3:made;md.stock+=made;r.capUsed+=made*cxU[i];if(mo[i])r.mmade=(r.mmade||0)+made;else r.made+=made;r.mat+=made*matCost(md,s);if(md.ramp>0)md.ramp--;});
  // 0.24: из военного заказа машины — столько, сколько нужно армии; остальное — военная продукция (моторы, снаряды, каски): деньги те же, но это не проданные машины
  if(milCap>0){const cars=act.filter((m,i)=>!mo[i]),mc=cars.length?cars.reduce((a,m)=>a+matCost(m,s),0)/cars.length:0,mu=Math.floor(milCap*(milRes?kLab:k));if(mc>0){r.mat+=mu*mc;r.mil=mu*mc*1.35;r.milMat=mu*mc;r.milH=mu*(carHrs.length?carHrs.reduce((a,b)=>a+b,0)/carHrs.length:800);r.milN=Math.min(mu,milNeed(s));r.milX=mu-r.milN;r.made+=mu;r.capUsed+=mu;r.milCap=mu;}}
  r.hrsUsed=act.reduce((a,md,i)=>a+(md._cp?md._cp.m||0:0)*hrs[i],0)+(r.milH||0);
  // поставки по заказам — в первую очередь
  s.orders=(s.orders||[]).filter(o=>{const md=act.find(m=>m.id===o.md);const need=Math.ceil(o.left/Math.max(1,o.due-mi(s)));
    if(md){const x81=typeof ordExtra81==='function'?ordExtra81(md):0,n=Math.min(o.left,md.stock,need*2+x81);if(x81&&n>need*2)ordExtra81(md,n-need*2);/* 0.81 (81.12, 81.29): сделанное свободными местами сверх графика — сдать сразу */if(n>0){md.stock-=n;o.left-=n;r.ord+=n*o.price;if(isMoto(md))r.mordN=(r.mordN||0)+n;else r.ordN+=n;md.totalSold+=n;md.ordSold=(md.ordSold||0)+n;}}
    const shw=String(o.id).startsWith('show-'),pl80=typeof planIsOrder==='function'&&planIsOrder(o)&&!!s.plan80;
    if(pl80&&o.left<=0){try{planXDone(s,o);}catch(_){errQuiet(_);}if(!/^planx-/.test(String(o.id)))addLog(`Строка плана закрыта: «${md?md.name:''}» — сданы все ${fmtN(o.n)}.`,'good');return false;}
    if(pl80&&mi(s)>=o.due)return false;   // 0.80 (8.48): несданное по плану — в приговор года (11p-plan80.js), неустойки нет
    if(o.left<=0){if(!shw){s.ordersDone=(s.ordersDone||0)+1;s.rep=clamp(s.rep+2,0,100);}if(typeof suPlanDone==='function')suPlanDone(s,o);addLog(`Заказ выполнен: ${o.who} — сданы все ${fmtN(o.n)} ${carsWord(o.n,md&&isMoto(md))}.`,'good');pendingToasts.push('📜 Заказ выполнен: '+o.who);return false;}
    if(mi(s)>=o.due&&typeof suPlanDone==='function')suPlanDone(s,o);
    if(mi(s)>=o.due){const fine=Math.round(o.left*o.price*(shw?0.08:0.15));r.fine+=fine;s.rep=clamp(s.rep-(shw?2:4),0,100);addLog(`Сорван заказ. ${o.who} — не сдано ${fmtN(o.left)} ${carsWord(o.left,md&&isMoto(md))}. Неустойка ${money(fine)}.`,'bad');return false;}
    return true;});
  // продажи: дилеры, склад, очередь
  const ship=shipCost(s),tp=dealerTP(s),dealerCap={},want_c={},want_m={},mdCap={};
  // 0.32: мотоциклы продают те же дилеры (мотоцикл места занимает втрое меньше), а до 1920 года — ещё и велосипедные лавки
  act.forEach((md,i)=>{const W=isMoto(md)?want_m:want_c;for(const c in dem[i])W[c]=(W[c]||0)+dem[i][c];});
  for(const c in want_c)dealerCap[c]=dealerCapOf(s,c);
  for(const c in want_m)mdCap[c]=motoDealerCap(s,c);
  const lostC={};
  act.forEach((md,i)=>{const mo=isMoto(md),dk=mo?1/MOTO_DLR:1;
    const d=dem[i],sumD=tot[i],bl=md.backlog||0;let req={};let reqT=0;
    md.demBy={};let lostD=0;for(const c in d){md.demBy[c]=Math.round(d[c]*10)/10;if(lossC[i]&&lossC[i][c]){r.lostLoss=(r.lostLoss||0)+d[c];continue;}/* 0.80 (8.43): в убыток автоплан не возит */let q=d[c]+(sumD>0?bl*d[c]/sumD:0);const fc=mo?(want_m[c]>mdCap[c]?mdCap[c]/want_m[c]:1):(want_c[c]>dealerCap[c]?dealerCap[c]/want_c[c]:1);r.lostDlr+=q*(1-fc)*dk;lostD+=q*(1-fc);lostC[c]=(lostC[c]||0)+q*(1-fc)*dk;q*=fc;
      // 0.21: квота на ввоз — сверх неё не продать, очередь дилеров сгорает
      const qt=mo?0:tradeQuota(s,c);if(qt>0){s.quotaY=s.quotaY||{};const left=Math.max(0,qt/12*(s.m+1)-(s.quotaY[c]||0));if(q>left){r.lostQuota=(r.lostQuota||0)+q-left;q=left;}}
      if(!mo&&s.y>=1961&&typeof normBlock==='function'&&normBlock(md,c,s)){r.lostNorm=(r.lostNorm||0)+q;q=0;}   /* игра до 2000 года: нормы стран (10e2-equip2000.js) */
      req[c]=q;reqT+=q;}
    // лицензия: машины делает местный завод — со склада не берём, вам — доля цены
    md.soldBy={};for(const c in req){if(mo||!licOn(s,c))continue;const so=Math.floor(req[c]+(Math.random()<req[c]%1?1:0));reqT-=req[c];delete req[c];if(!so)continue;md.soldBy[c]=so;const mk=r.mk[c]=r.mk[c]||{sold:0,rev:0};mk.sold+=so;const v=so*priceIn(md,c,s)*LIC_ROY;mk.rev+=v;r.lic=(r.lic||0)+v;r.licN=(r.licN||0)+so;md.totalSold+=so;}
    const avail=md.stock,fC=shortSplit80(s,req,reqT,avail);let sold=0;/* 0.80 (8.33): нехватка — по странам и с выбором, кому в первую очередь */
    for(const c in req){const f=fC[c]??1;if(f<1){r.lostCapC=r.lostCapC||{};r.lostCapC[c]=(r.lostCapC[c]||0)+req[c]*(1-f);}const so=Math.floor(req[c]*f+(Math.random()<(req[c]*f)%1?1:0));if(!so)continue;md.soldBy[c]=so;{const pd=promoDisc(s,c,segOf(md));if(pd)r.promo=(r.promo||0)+so*priceIn(md,c,s)*pd*fxOf(s,c);}if(!mo&&tradeQuota(s,c)>0){s.quotaY=s.quotaY||{};s.quotaY[c]=(s.quotaY[c]||0)+so;}const mk=r.mk[c]=r.mk[c]||{sold:0,rev:0};if(mo){mk.msold=(mk.msold||0)+so;r.mrev=(r.mrev||0)+so*netPer(md,c,s);}else mk.sold+=so;const net=netPer(md,c,s);mk.rev+=so*net;r.rev+=so*net;sold+=so;if(c===s.country){if(mo)r.mhome=(r.mhome||0)+so;else r.homeSold+=so;}}
    sold=Math.min(sold,md.stock);md.stock-=sold;const unmet=Math.max(0,reqT-sold);md.backlog=Math.min(unmet*0.5,md.fc*0.8);r.lostCap+=unmet-md.backlog;
    // почему купили меньше, чем хотели: не хватило машин (часть ждёт в очереди) или дилеры не успели
    // 0.26: грузовик — кто его взял: развозка по району, по городу, между городами (для подсказки на вкладке «Модели»)
    if(isTruck(md)){const U={};for(const c in D.mk){const b=D.mk[c].byU&&D.mk[c].byU[md.id];if(b)for(const u in b)U[u]=(U[u]||0)+b[u]*creditK;}md.useD=U;}
    md.lastDem=Math.round(sumD);md.lastWant=sumD+bl;md.lostS=unmet;md.lostD=lostD;md.dlrK=sumD+bl>0.5?clamp(1-lostD/(sumD+bl),0.05,1):1;md.queued=md.backlog;md.lastSold=sold;md.totalSold+=sold;if(md.status==='prod')try{md.pf6=(md.pf6||0)*5/6+sold*(md.price*(1-dMargin(s))-unitCost(md,s))/6;}catch(_){errQuiet(_);}/* 0.60, этап 5: что модель приносит в месяц сверх своей себестоимости (среднее за полгода) — для совета о новинке, которая хуже прежней */if(mo){r.msold=(r.msold||0)+sold;r.mdemand=(r.mdemand||0)+sumD;}else{r.sold+=sold;r.demand+=sumD;}
    r.war+=sold*defectRate(s)*md.price*0.25*dvFail(md);});
  // 0.25: кредит покупателям — комиссия банкам или своя кредитная компания (13c-finance.js)
  finMonth(s,r);
  // склад переполнен: лишнее забирают перекупщики за полцены
  {const tot=whStock(s),cap2=whCap(s);if(tot>cap2){let over=tot-cap2;
    s.models.slice().sort((a,b)=>b.stock*whW(b)-a.stock*whW(a)).forEach(m=>{if(over<=0||!m.stock)return;const n=Math.min(m.stock,Math.ceil(over/whW(m)));over-=n*whW(m);m.stock-=n;const v=n*m.price*0.5;r.dump+=v;r.dumpN+=n;});
    if(mi(s)-(s.dumpSaid||-99)>=3){s.dumpSaid=mi(s);addLog(`Склад переполнен: ${fmtN(r.dumpN)} ${word82(r.dumpN,'машин','a')} отдали перекупщикам за полцены. Расширьте склад на вкладке «Завод» или выпускайте меньше.`,'bad');pendingToasts.push('📦 Склад переполнен');}}}
  // расходы (0.25: спецакции оплачены при старте — в отчёт; доход от вложений — invMonth)
  try{airMonth(s,r);}catch(e){console.warn('air',e);r.airP=0;}   // 0.37: авиацех — аэропланы, контракты, лётчики (105h-air.js)
  try{legalMonth(s,r);}catch(e){console.warn(e);}   // 0.22: патенты и суды
  try{ownMonth(s,r);}catch(e){console.warn('own',e);}
  try{if(typeof patMonth==='function')patMonth(s,r);}catch(e){console.warn('pat',e);}
  try{if(typeof normsMonth==='function')normsMonth(s,r);}catch(e){console.warn('norms',e);}
  try{if(typeof antiMonth==='function')antiMonth(s,r);}catch(e){console.warn('anti',e);}   // 0.72: антимонопольное право США   // 0.61: патенты на узлы истории и узлы фирм
  try{recMonth(s,r);trialsMonth(s,r);}catch(e){console.warn('rec/trials',e);}   // 0.51, этап 6: рекорды по истории, испытания ведомств   // 0.51, этап 4в: опыт, свои авиамоторы, патенты на свои узлы (16c-own.js)
  r.rdp=s.rdPaid||0;s.rdPaid=0;r.prm=s.promoPaid||0;s.promoPaid=0;invMonth(s,r);r.rd=rdUpkeep(s)+r.rdp+kitUpkeep(s,'kb');r.drv=driverPayroll(s);r.team=teamUpkeep(s)+kitUpkeep(s,'team');   // 0.22: проекты КБ оплачены при старте — здесь только в отчёт
  // конструкторское бюро: каждый проект продвигается каждый месяц
  // 0.21: чертежи соперника, выигранные в пари, — следующий проект КБ короче на 30%
  if(s.rd.bpStock>0){const pj=(s.rd.projs||[]).find(p=>!p.bp);if(pj){pj.bp=1;pj.need=Math.max((pj.prog||0)+1,Math.round(pj.need*0.7));s.rd.bpStock--;addLog(`КБ работает по чертежам соперника: «${pj.name}» — на 30% быстрее.`,'good');}}
  {const share=(s.rd.projs||[]).map(pj=>rdPtsOf(s,pj));s.rd.projs=(s.rd.projs||[]).filter((pj,i)=>{pj.prog=(pj.prog||0)+share[i];if(pj.prog<pj.need)return true;
    if(protoCheck(s,pj))return true;
    if(pj.kind==='fix'){fixDone(s,pj);return false;}
    if(pj.kind==='xfer'){xferDone(s,pj);return false;}
    if(pj.kind==='own'){ownDone(s,pj);return false;}if(pj.kind==='aeng'){aeDone(s,pj);return false;}if(pj.kind==='rec'){recDone(s,pj);return false;}if(pj.kind==='form'){formDone(s,pj);return false;}if(pj.kind==='formup'){formUpDone(s,pj);return false;}   // 0.51, этап 4в
    if(pj.kind==='upg'){try{xpUpg(s,pj);}catch(_){errQuiet(_);}s.rd.upg[pj.id]=(s.rd.upg[pj.id]||0)+1;if(s.rd.know)delete s.rd.know[pj.id];addLog(`КБ завершило улучшение: ${pj.name} (уровень ${s.rd.upg[pj.id]}).`,'good');pendingToasts.push('🔧 '+pj.name+' ★'+s.rd.upg[pj.id]);}
    else if(pj.kind==='study')studyDone(s,pj);
    else if(pj.kind==='eq')eqDone(s,pj);
    else{s.rd.early.push(pj.id);addLog(`КБ построило прототип: ${pj.name} — на ${pj.yrs} г. раньше рынка!`,'good');pendingToasts.push('🔬 Прототип: '+pj.name);
      try{const px=byId(ENGINES,pj.id);if(px&&!px.own){const top=frameTop(s,!!px.moto,null);if(px.hp>top)addLog(`Под «${pj.name}» у вас пока нет рамы: мотор даёт ${Math.round(px.hp)} л.с., самая крепкая рама держит ${Math.round(top)}. Нужен прототип рамы или её улучшение в КБ — в конструкторе мотор виден с этой пометкой.`,'bad');}}catch(_){errQuiet(_);}   // 0.60: «изобрели, но недоступны» — причина сразу
      if(PART_HIST[pj.id]||REELS['part:'+pj.id]){const h=PART_HIST[pj.id];let X=null;try{const px=ALL_PARTS().find(q=>q.id===pj.id);X={wk:partWiki(pj.id),why:px?partWhy(s,px):''};}catch(_){errQuiet(_);}
        reelOffer(s,'part:'+pj.id,'Прототип готов: '+pj.name,`На ${pj.yrs} ${plural(pj.yrs,'год','года','лет')} раньше рынка`,h?`В истории такую деталь первыми сделали ${h[1]} в ${h[0]} году. Поставьте её на новую модель — и «${s.company}» опередит историю.`:`Поставщики предложат такую деталь только через ${pj.yrs} ${plural(pj.yrs,'год','года','лет')}. Поставьте её на новую модель — покупатели заметят разницу первыми.`,X);}}
    return false;});}
  // 0.34: куда ушли места на линии в этом месяце — проданные машины, мотоциклы, на склад, заказы, армия (карточка «Мощности»)
  {const B={car:0,moto:0,stock:0,ord:0,mil:r.milCap||0};act.forEach(md=>{const P=md._cp;if(!P)return;delete md._cp;const m=P.m||0;if(!m)return;
    const st=Math.min(m,Math.max(0,md.stock-P.s0)),od=Math.min(m-st,Math.max(0,(md.ordSold||0)-P.o0)),rest=m-st-od;
    B.stock+=st*P.cx;B.ord+=od*P.cx;if(isMoto(md))B.moto+=rest*P.cx;else B.car+=rest*P.cx;});r.capBy=B;}
  r.wage=s.workers*wageNow(s);r.ovh=plantOverhead(s)*(s.shifts>1?1.1:1);
  // 0.23: за блокадой дилеры и отделение отрезаны — содержать их нечем и незачем (их расходы — на них самих)
  r.dlr=Object.keys(s.dealers).reduce((a,c)=>a+(warCut(s,c)?0:dealerCount(s,c)*dealerUpkeep(s,c)),0)+Object.keys(COUNTRIES).reduce((a,c)=>a+(warCut(s,c)?0:impUpkeep(s,c)),0);
  r.sto=s.models.reduce((a,md)=>a+md.stock*matCost(md,s),0)*0.01;r.rate=loanRate(s);r.int=s.loan*r.rate/12;turnover(s,r);
  // 0.21: контора — управление, сбыт, бухгалтерия, юристы: около 3% выручки
  // 0.32: и растёт с размером компании — как содержание городов в «Цивилизации»: больше выпуск, больше стран, больше моделей —
  // больше управляющих, бумаг и согласований (на «Историке» — заметнее)
  {const AP=admParts(s,r);r.admK=AP.total;r.adm=r.admK*(r.rev+r.ord);r.admP={made:AP.made,fmL:AP.fmL,nmC:AP.nmC,nmM:AP.nmM,nm:AP.nm,k:AP.k,base:AP.base,out:AP.out,cty:AP.cty,mdl:AP.mdl,total:AP.total};}
  // 0.30: дивиденды дочерних компаний (их прибыль — по продажам прошлого месяца)
  try{maMonth(s,r);}catch(e){console.warn('ma month',e);r.div=0;}
  if(typeof w2MatUse==='function')w2MatUse(s,r);   // 0.60, этап 7: запас материалов, закупленный до денежной реформы 1948 года
  if(w2!=null&&r.milCap>0)w2Pay(s,r);   // 0.60, этап 7: военный заказ оплачивают по издержкам
  r.lic=r.lic||0;r.profit=r.rev+r.lic+(r.licIn||0)+(r.suitIn||0)+(r.div||0)+r.mil+r.ord+r.dump+(r.airP||0)+(r.aeP||0)-r.adm-r.mat-r.wage-r.ovh-r.dlr-r.ad-r.sto-r.int-r.rd-r.drv-r.team-r.war-r.fin-r.tool-r.hire-r.fine-(r.legal||0)-(r.turn||0)+(r.invInc||0)+(r.finInc||0)-(r.finBad||0)-(r.promo||0)-(r.prm||0)-(r.maBur||0);
  r.trate=taxRate(s.y);r.tax=r.profit>0?r.profit*r.trate:0;r.wtax=warTax(s,r);if(typeof w2Record==='function')w2Record(s,r);r.tax+=r.wtax;r.profit-=r.tax;
  // 0.28: партнёр-инвестор (марка гонщика, основанная с партнёром) получает свою долю прибыли
  if(s.investor&&mi(s)<s.investor.until&&r.profit>0){r.invSh=Math.round(r.profit*s.investor.sh);r.profit-=r.invSh;}
  // 0.29: совладельцы по слияниям марок — их доля прибыли; 0.60 — дивидендами
  if(s.partners&&s.partners.length&&r.profit>0){const k=partnersShare(s),v=Math.round(r.profit*k*divPayout(s));r.invSh=(r.invSh||0)+v;r.profit-=v;}   // 0.60: дивиденды — не вся доля прибыли (105d-rebuy.js, divPayout)
  if(r.shDiv>0){r.invSh=(r.invSh||0)+r.shDiv;r.profit-=r.shDiv;}   // 0.51, этап 5б: особый дивиденд совладельцам по решению суда
  if(s.seq&&r.profit>0&&typeof seqShare==='function'){r.seqSh=Math.round(r.profit*seqShare(s));r.profit-=r.seqSh;s.seq.paid=(s.seq.paid||0)+r.seqSh;}   // приёмка 30.11: секвестр (Франция, 1945–1949) — дивиденды владельца идут работникам
  // 0.21: деньги от дилеров и ведомств приходят через 1–2 месяца, детали и зарплата — сразу
  r.got=arCollect(s,r.rev+r.ord);
  s.cash+=r.profit+r.tool+r.hire+r.rdp+r.prm-(r.rev+r.ord)+r.got+r.finIn-r.finOut;   // оснастка, найм, проекты КБ и спецакции уже списаны выше; рассрочка своей компании — деньги выданы и вернулись
  invCover(s);
  loanRecall(s,r);
  // 0.34: требование банка списывает деньги после казначея — облигации и акции покрывают и его, до проверки банкротства
  // (раньше касса уходила за предел банкротства даже при $85 млн вложений)
  invCover(s);
  s.plantVal*=0.995;
  // репутация: качество проданного, брак, очереди, недовольные дилеры
  // 0.32: репутацию делают автомобили; пока их нет (мотомастерская) — мотоциклы
  const repM=!(r.sold>0)&&(r.msold||0)>0,nRep=repM?r.msold:r.sold;
  if(typeof repSync87==='function')repSync87(s);const rep87=s.rep;let rtg87=null;/* 0.86 (84.12): список причин */
  if(nRep>0){let wr=0;act.forEach(md=>{if(isMoto(md)===repM)wr+=Math.min(1.4,classScore(md,s))*md.lastSold;});wr/=nRep;
    const target=clamp(22+50*clamp((wr-0.6)/0.7,0,1)+10*clamp(Math.log10(1+nRep*(repM?0.3:1))/4.5,0,1)-(defectRate(s)-0.03)*160-(!repM&&r.lostCap>r.sold*0.5?6:0)+(s.wagePol==='five'?4:0),5,95);rtg87=target;
    s.rep+=(target-s.rep)*0.035*(typeof repPace==='function'?repPace(s):1)+(act.some(m=>overpower(m)&&m.lastSold>0)?-1.5:0);}else s.rep-=0.2;   // 0.76: молва идёт от владельцев (10m-econ76.js)
  s.rep=clamp(s.rep,0,100);
  if(typeof repTalk87==='function')repTalk87(s,r,act,rep87,rtg87);
  // конкуренты и рынки для экрана «Рынок»: сколько купили у реальных марок и у вас
  for(const c in COUNTRIES){const L=s.comps[c]||[];L.forEach(x=>{x.last=0;x.lg={};});const MC=D.mk[c],sg={};let size=0;
    // 0.24: lg — продажи марки по классам за месяц (для вызовов по продажам на любом рынке); chalTally — счёт пари
    SEGK.forEach(g=>{const z=MC.segs[g];sg[g]={size:z.inc,you:0,price:z.price};if(z.edge!=null){sg[g].edge=z.edge;sg[g].edgeP=z.edgeP||0;sg[g].edgeQ=z.edgeQ||0;sg[g].edgeB=z.edgeB||0;}size+=z.inc;compSplit(c,g,s,z.inc).forEach(o=>{const x=L[o.i];if(!x){if(o.bot)botSold(s,o.bot,c,g,o.sales);return;}x.last+=o.sales;x.lg[g]=(x.lg[g]||0)+o.sales;if(c===s.country){const Y=x.ys=x.ys||{};Y[g]=(Y[g]||0)+o.sales;}chalTally(s,c,g,o);});});
    // 0.32: мотоциклы — свои классы и свои марки (s.mcomps)
    const ML=(s.mcomps&&s.mcomps[c])||[];ML.forEach(x=>{x.last=0;x.lg={};});const msg={};let msize=0;
    MOTOSEG.forEach(g=>{const z=MC.segs[g];if(!z)return;msg[g]={size:z.inc,you:0,price:z.price};if(z.edge!=null){msg[g].edge=z.edge;msg[g].edgeP=z.edgeP||0;msg[g].edgeQ=z.edgeQ||0;msg[g].edgeB=z.edgeB||0;}msize+=z.inc;compSplit(c,g,s,z.inc).forEach(o=>{const x=ML[o.i];if(x){x.last+=o.sales;x.lg[g]=o.sales;}});});
    const mk=r.mk[c]=r.mk[c]||{sold:0,rev:0};mk.size=size;mk.segs=sg;mk.msegs=msg;mk.msize=msize;mk.shop=MC.shop;mk.tpool=MC.segs.truck.pool||0;mk.tuse=MC.segs.truck.uses||null;mk.farm=MC.farm||null;if(MC.anon)mk.anon={n:MC.anon.n,rev:MC.anon.rev,hp:MC.anon.hp};/* 0.51: тракторы и армия — продажи «остального мира» */mk.lostDlr=lostC[c]||0;}
  act.forEach(md=>{const g=segOf(md),mo=isMotoSeg(g);for(const c in (md.soldBy||{})){const so=md.soldBy[c],m=r.mk[c];if(!m)continue;
    if(mo){if(m.msegs&&m.msegs[g]){m.msegs[g].you+=so;m.msegs[g].size+=so;m.msize+=so;}}else if(m.segs[g]){m.segs[g].you+=so;m.segs[g].size+=so;m.size+=so;}}});
  chalTallyYou(s,r);
  // продажи по классам дома за год — для «королей года» и пари по продажам
  {const hm=r.mk[s.country];if(hm&&hm.segs){const Y=s.segY=s.segY||{},YT=s.segYT=s.segYT||{};SEGK.forEach(g=>{Y[g]=(Y[g]||0)+(hm.segs[g].you||0);YT[g]=(YT[g]||0)+(hm.segs[g].size||0);});}}
  // продажи марок за год — для таблицы конкурентов
  for(const c in s.comps)s.comps[c].forEach(o=>{o.yr=(o.yr||0)+(o.last||0);});s.homeY=(s.homeY||0)+r.homeSold;
  for(const c in (s.mcomps||{}))s.mcomps[c].forEach(o=>{o.yr=(o.yr||0)+(o.last||0);});s.mhomeY=(s.mhomeY||0)+(r.mhome||0);
  // 0.29: за год по странам — ваши продажи и весь рынок (для таблицы «Доли рынка»: дома, за границей и в мире)
  {const cY=s.cY=s.cY||{},mY=s.mY=s.mY||{};for(const c in r.mk){cY[c]=(cY[c]||0)+(r.mk[c].sold||0);mY[c]=(mY[c]||0)+(r.mk[c].size||0);}}
  rivalsReact(s,r);dealersMonth(s,r);
  // машины на дорогах: новые прибавились, старые ушли на свалку
  if(!s.fleet)s.fleet={};if(!s.mkY)s.mkY={};const life=tabAt(CAR_LIFE,yf(s));
  for(const c in COUNTRIES){const m=r.mk[c],cars=m.size-m.segs.truck.size,f0=fleetOf(s,c);s.fleet[c]=Math.max(0,f0+cars-f0/(12*life));s.mkY[c]=m.size*12/SEASON[s.m];}
  pfleetMonth(s,life);pflMonth(s,r);try{awMonth(s);}catch(e){console.warn('aw',e);}try{aucTick(s);}catch(e){console.warn('auc',e);}
  tradeMonth(s);
  // ценовая война прежних версий понемногу уходит — теперь конкуренты отвечают снижением цен и новыми моделями (13b-economy.js)
  for(const c in (s.pw||{}))for(const g in s.pw[c])s.pw[c][g]=Math.min(1,(s.pw[c][g]||1)+0.006);
  econMonth(s,r);
  // 0.41: мировой итог с начала партии (л. с., доллары, победы, первенства) и проверка господства — 16-world.js
  try{worldMonth(s,r);domCheck(s);}catch(e){console.warn('world',e);}
  // 0.41: живые соперники делают ход после вашего — 17b-bots.js
  // 0.51, этап 4б: линии под модели ведёт помощник — всегда
  try{linesMonth(s,r);}catch(e){console.warn('lines',e);}
  // 0.51, этап 5: сначала считают месяц и ходят фирмы-соперники (17c-firms.js), потом — большая стратегия великих марок
  try{firmsMonth(s,r);}catch(e){console.warn('firms',e);}
  try{botsMonth(s,r);}catch(e){console.warn('bots',e);}
  try{firmNews(s,r);}catch(e){console.warn('firm news',e);}
  // итоги месяца
  const hs=r.mk[s.country].size;r.size=hs;r.share=hs>0?r.homeSold/hs:0;r.label=dstr(s);s.last=r;
  const H=s.hist;H.cash.push(Math.round(s.cash));H.sales.push(r.sold);H.market.push(Math.round(hs));H.profit.push(Math.round(r.profit));H.share.push(+(r.share*100).toFixed(2));
  for(const k2 in H)if(H[k2].length>(END_Y-1895)*12)H[k2].shift();   // 0.60: история графиков — на всю партию (было 420 месяцев)
  // 0.24: армии и ведомствам машины тоже проданы — в итог года и в «Продано» (в долю рынка — только покупатели)
  s.yearSold=(s.yearSold||0)+r.sold+(r.milN||0)+(r.ordN||0);s.milTotal=(s.milTotal||0)+(r.milN||0);
  s.myearSold=(s.myearSold||0)+(r.msold||0)+(r.mordN||0);if((s.myearSold||0)>(s.peak.myear||0))s.peak.myear=s.myearSold;
  for(const c in r.mk){const m=r.mk[c];if(m.size>0&&m.sold>0){const sh=m.sold/m.size;if(sh>(s.peak.share[c]||0))s.peak.share[c]=sh;}}
  if(s.strikeNow)addLog('Забастовка: выпуск упал вдвое.','bad');
  if(!s.seq&&!s.plan80&&Math.random()<WAGE_POL[s.wagePol||'market'].strike*(s.workers>200?1.4:1)&&!s.pending.length&&s.workers>30)strikeThreat();/* под секвестром забастовок нет */
  s.m++;
  if(s.m>11){endOfYear(s);}
  try{planTick80(s);}catch(e){errNote(e,'плановая экономика: год');}   // 0.80 (8.48): на рубеже года — приговор прошлому плану и новый план (виден уже в январе)
  try{startFundsMonth(s);}catch(e){console.warn('funds',e);}   // 0.60, этап 5: взносы пайщиков по истории (10h-start60.js)
  RACES.forEach(rc=>{if(rc.y===s.y&&rc.m-1===s.m&&raceEligible(rc,s)&&!raceWarBlocked(rc,s))addLog(`Открыта запись на гонку «${rc.name}» (в ${MONTHS_P[rc.m]}). Приз ${money(racePrize(rc))}.`,'hist');});
  seasonTick(s);
  try{duelMonth80(s);}catch(e){errNote(e,'пари: всё на кон');}   // 0.80 (8.51): перед гонкой ва-банк — газета «Всё на кон»
  checkAch();checkMilestones(s);
  // 0.21: перерасход покрывает банк — в пределах кредитного лимита (в кризис лимит урезан, а в панику кредит закрыт)
  try{if(s.plan80){planCash80(s,r);planEvents80(s);}}catch(e){errNote(e,'плановая экономика: касса');}   // 0.80 (8.48): банка нет — перерасход покрывает министерство
  autoCredit(s);try{dealerFit(s);}catch(_){errQuiet(_);}
  if(s.cash<0&&s.cash>=-debtLimit(s))addLog(`Касса в минусе на ${money(-s.cash)}: ${loanOpen(s)?'кредитный лимит банка исчерпан':creditState(s).t.toLowerCase()} — это долг поставщикам и рабочим (до банкротства ${money(debtLimit(s)+s.cash)}). Сократите расходы и выпуск.`,'bad');
  // склад растёт — подсказка раз в полгода
  act.forEach(md=>{if(stockWarn(md)&&mi(s)-(md.stockSaid||-99)>=6){md.stockSaid=mi(s);addLog(`На складе «${md.name}» — ${fmtN(md.stock)} ${word82(md.stock,'машин')} без покупателей. Снизьте выпуск или цену.`,'bad');pendingToasts.push('📦 Склад растёт: «'+md.name+'»');}});
  // до банкротства рукой подать — предупреждаем газетой один раз в год
  const lim=debtLimit(s);if(s.cash<-lim*0.5&&s.cash>=-lim&&mi(s)-(s.debtSaid||-99)>=12){s.debtSaid=mi(s);
    pushEvent({title:'Банк предупреждает',deck:`До банкротства — ${money(lim+s.cash)}`,text:`Касса в минусе на ${money(-s.cash)}. Если долг превысит ${money(lim)}, кредиторы потребуют решения.${typeof debtWhy80==='function'?' '+debtWhy80(s,r):''} Возьмите кредит на экране «Завод», сократите рекламу, лишних дилеров и расходы КБ, продайте склад со скидкой — и проверьте, покупают ли ваши машины: цена и дилеры на экранах «Модели» и «Рынок».`,choices:typeof leanOn80==='function'&&!planFirm(s)&&!((s.lean80||0)>mi(s))?[['Делать столько, сколько окупается','c80:lean'],['Понятно','ok']]:[['Понятно','ok']]},false);}
  // 0.32: большую и ценную компанию в кризис спасают банкиры — за долю (как Du Pont и Morgan спасли General Motors в 1920 году)
  // 0.80 (8.43): перед закрытием — экран с выходами (13y-cash80.js); времени или выходов нет — как раньше: банкиры за долю или закрытие
  if(s.cash<-debtLimit(s)&&lastCall80(s)){}
  else if(s.cash<-debtLimit(s)&&rescueCan(s)){rescueOffer(s);}
  else if(s.cash<-debtLimit(s)){s.over=true;s.bust={t:mi(s),why:bustWhy80(s)};s.pending.push({title:'Банкротство',deck:`Компания «${s.company}» закрыта`,text:`Долги превысили допустимый предел${s.bust.why?' — '+s.bust.why:''}. Кредиторы описали завод ${miDateIn(mi(s))}.`,paper:true,choices:[['Итоги','final']]});}
  else if(s.y>=END_Y){s.over=true;finalResults(s);}
  else{checkEvents();
    /* 0.60, этап 13: уведомление 0.52 «Тридцатые: дальше — стройка» снято — годы 1930–1960 готовы все */
  }
  return true;
}
// Сколько можно задолжать до банкротства: запас по сложности плюс месяц отсрочки у поставщиков (детали и зарплата)
// сколько долгов по счетам терпят поставщики и рабочие: месяц закупок и зарплаты; в кредитный кризис — втрое меньше (все хотят денег сразу)
function debtLimit(s){if(s.soviet&&yf(s)<1921.25)return 1e12;if(s.plan80)return 1e12;/* 0.80 (8.48): при плане банкротства нет */const L=s.last,k=(typeof creditState==='function'&&['tight','crash'].includes(creditState(s).k))?0.3:1;return DIF().debt*cpi(s)+(L?((L.mat||0)+(L.wage||0))*k:0)+(typeof arFree==='function'?arFree(s):0);}   /* 0.80 (8.43): долги дилеров — актив: та их часть, под которую банк ещё не дал ссуду */
// 0.24: машин армии нужно не больше, чем ей нужно: нужда армии страны в месяц — грузовики, санитарные и штабные машины
// (по истории: армия США к концу 1918 года — около 50 тысяч машин во Франции, британская — около 110 тысяч за войну,
// французская — около 90 тысяч, германская — около 40 тысяч); вам — до 60% этого. Остальная мощность военного заказа —
// военная продукция (моторы, снаряды, каски): её оплачивают так же, но в «Продано» она не входит
const ARMY_NEED={us:6000,uk:2500,fr:2500,de:1000,it:800,ru:1500};
function milNeed(s){return Math.round((ARMY_NEED[s.country]||1000)*0.6);}
function endOfYear(s){
  try{airYear(s);}catch(e){console.warn('air year',e);}
  s.m=0;s.y++;
  for(const c in s.comps)s.comps[c].forEach(o=>{o.prev2=o.prev||0;o.prev=o.yr||0;o.yr=0;o.ysPrev=o.ys||{};o.ys={};});s.homePrev2=s.homePrev||0;s.homePrev=s.homeY||0;s.homeY=0;
  for(const c in (s.mcomps||{}))s.mcomps[c].forEach(o=>{o.prev=o.yr||0;o.yr=0;});s.mhomePrev=s.mhomeY||0;s.mhomeY=0;s.myearPrev=s.myearSold||0;s.myearSold=0;
  s.cPrev2=s.cPrev||{};s.cPrev=s.cY||{};s.cY={};s.mPrev=s.mY||{};s.mY={};
  // 0.21: доля рынка для наследия — за целый год (месячные всплески не в счёт)
  {const tot=Object.values(s.segYT||{}).reduce((a,b)=>a+b,0);s.shLast=0;if(tot>0){const sh=(s.homePrev||0)/tot;s.shLast=sh;s.peak.shY=Math.max(s.peak.shY||0,sh);}}
  s.segYPrev=s.segY||{};s.segY={};s.segYTPrev=s.segYT||{};s.segYT={};
  if((s.yearSold||0)>(s.peak.year||0))s.peak.year=s.yearSold;s.peakLast=s.yearSold||0;s.yearSold=0;
  const fresh=ALL_PARTS().filter(x=>x.y===s.y&&lineOn(s,x.moto?'moto':'car')).map(x=>x.name);if(fresh.length)addLog('Поставщики предлагают новинки: '+fresh.join(', ')+'.','good');
  // 0.25: новинка у поставщиков — газета с кинохроникой о ней: что это, кто придумал, что даёт покупателю (то, что КБ уже сделало само, — не повторяем)
  try{partsNews(s);}catch(e){console.warn(e);}
  yearlyCompetitors(s);yearReview(s);
  s.drivers=s.drivers.filter(id=>{const d=DRIVERS.find(x=>x.id===id);if(!d||d.to<s.y){if(d)addLog(`${d.n} завершил гоночную карьеру и покинул команду.`);return false;}return true;});
  legacyYear(s);
}
// Склад: машин на хранении не больше вместимости; место под машину строится 1 месяц
function whCap(s){return s.wh||12;}
function partsNews(s){const early=(s.rd&&s.rd.early)||[],L=ALL_PARTS().filter(x=>x.y===s.y&&!early.includes(x.id)&&REELS['part:'+x.id]);if(!L.length)return;
  L.forEach(x=>reelUnlock(s,'part:'+x.id));const cat=x=>{const c=PART_CATS.find(c=>c.arr().includes(x));return c?c.name.toLowerCase():'';};
  pushEvent({own:1,kicker:'Поставщики · кинохроника',title:L.length>1?`Новинки ${s.y} года`:`Новинка ${s.y} года: ${L[0].name}`,deck:L.length>1?L.map(x=>x.name).join(' · '):cat(L[0]),
    text:L.map(x=>`${x.name} (${cat(x)})${x.note?' — '+x.note:''}`).join('\n')+'\nТеперь это можно поставить на машины вашего завода. Кинохроника покажет, как это устроено и что меняет для покупателей.',
    choices:[['Дальше','ok'],...L.slice(0,3).map(x=>['▶ '+x.name,'reel:part:'+x.id])]},true);}
function whUnitCost(s){return Math.round(70*cpi(s)*(1+0.01*T(s)));}
// 0.32: мотоцикл на складе занимает четверть места машины
function whW(m){return isMoto(m)?0.25:1;}
function whStock(s){return s.models.reduce((a,m)=>a+m.stock*whW(m),0);}
// Конкуренты отвечают на ваш успех: если вы забираете класс, они выпускают новинки, режут цены и открывают дилеров
const RESP_MIN=50;
// доля выручки на контору: 3% + рост с выпуском (удвоение выпуска сверх ~400 машин в месяц — +1,1%), с каждой страной сбыта за границей (+0,5%)
// и с числом моделей — умноженный на уровень сложности (org); не больше 25%.
// 0.34: отзыв «не понимаю, почему контора так дорого стоит». У империи из купленных марок каждая модель сверх трёх добавляла 0,4% ВСЕЙ
// выручки (каждая поглощённая марка ставит в производство свою модель): 25 моделей — +8,8%, будто модель на 20 машин в месяц держит
// отдел размером с концерн. Теперь модели дорожают медленнее: каждое удвоение их числа сверх трёх — +1,2% (до шести — как раньше:
// 4 → +0,5%, 6 → +1,2%; 12 → +2,4%; 25 → +3,7%); мотоцикл — полмодели. Разбор — «как посчитано» у строки «Контора» в финансах.
// 0.37: выпуск конторы — и мотоциклы (мотоцикл — четверть машины): у мотофирмы раньше было «0 машин в месяц»
// 0.61: военная продукция в выпуск конторы не идёт — её бумаги оплачены армией в содержании цехов; раньше полтора миллиона мест
// военного заказа поднимали долю конторы с гражданской выручки до 16–20%
function admParts(s,r){const R0=r&&r.made?r:(s.last||{}),made=Math.max(0,(R0.made||0)-(R0.milCap||0)),mm=(r&&r.mmade)||((s.last&&s.last.mmade)||0),eq=made+mm*0.25,fmL=Object.keys(s.dealers||{}).filter(c=>c!==s.country&&dealerCount(s,c)>0),
  P=(s.models||[]).filter(m=>m.status==='prod'),nmM=P.filter(m=>isMoto(m)).length,nmC=P.length-nmM,nm=nmC+nmM*0.5,k=(DIF().org??1)*bn('org');
  const out=0.011*Math.log2(1+eq/400),cty=0.005*fmL.length,mdl=0.012*Math.log2(1+Math.max(0,nm-3)/3);
  return {made,mm,eq,fmL,nmC,nmM,nm,k,base:0.03,out,cty,mdl,total:Math.min(0.25,0.03+k*(out+cty+mdl))};}
function admRate(s,r){return admParts(s,r).total;}
// 0.51, этап 5: «натиска» за долю рынка больше нет — соперники отвечают ходами своих фирм (17c-firms.js)
function rivalsReact(s,r){if(s.rv)delete s.rv;}
function strikeThreat(){pushEvent({title:'Рабочие грозят забастовкой',text:'Профсоюз требует прибавки. Без неё в следующем месяце выпуск упадёт вдвое.',choices:[['Поднять зарплату','raise'],['Переждать','wait']]},false);}
function rank(v){return v<200000?'Мастерская':v<2000000?'Фабрика':v<20000000?'Концерн':'Автоимперия';}
