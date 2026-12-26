// 0.61: правки по отзыву автора 5 декабря 2026 (ТЗ — claude/tz-0.61.md).
// node game/test/v61.js
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log("FAIL",m);}};
const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
const run=n=>{for(let i=0;i<n&&!G.over;i++){let g=0;while(G.pending.length&&g++<30){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]);resolve(K[K.length-1]||'ok');if(G.pending[0]===P)G.pending.shift();}step();}};
const txt=h=>String(h).replace(/<[^>]+>/g,' ');
/* ================= шаг 1: интерфейс ================= */
/* ---------- сеть дилеров двумя кнопками ---------- */
{seed(11);BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1924});run(10);const s=G;s.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(s)-3;}});run(2);
  s.cash=5e8;const d0=dealerCount(s,'us'),P=netPlan(s,'us');
  CK(P&&P.d===d0&&P.opt.n>=d0&&P.opt.n<=P.mx&&P.max.n>=P.opt.n-0&&P.max.n<=P.mx,'план сети: оптимум между нынешней сетью и пределом, покрытие не меньше ('+(P?[P.d,P.opt.n,P.max.n,P.mx].join('/'):'нет')+')');
  CK(P.opt.add===0||P.opt.dP-P.opt.cost/NET_PAYBACK>-1e-6,'оптимальная сеть окупает наём за '+NET_PAYBACK+' мес.: прибавка '+Math.round(P.opt.dP)+' в месяц при найме '+Math.round(P.opt.cost));
  CK(P.max.reach>=0.999||P.max.n===P.mx,'полное покрытие — все города или предел сети: охват '+Math.round(P.max.reach*100)+'%');
  const h=netQuickHTML(s,'us');CK((P.opt.add>0||P.max.add>0)?/data-act="net(Opt|Max)"/.test(h)&&/Сеть · США/.test(h):/нанимать некого/.test(h)&&/Сеть · США/.test(h),'полоса сети: кнопки есть, когда есть что нанимать; когда некого — серые (0.76: сеть растёт вслед за продажами)');
  const snap=JSON.stringify(s.dealers),c0=s.cash;
  if(P.opt.add>0){const n=netApply(s,'us','opt');CK(n===P.opt.add&&dealerCount(s,'us')===P.opt.n&&Math.abs(c0-s.cash-P.opt.cost)<1,'«Оптимальная сеть»: нанято '+n+', касса −'+Math.round(c0-s.cash));
    const P2=netPlan(s,'us');CK(P2.opt.add===0,'после найма сеть оптимальна — второй раз нанимать нечего (ещё +'+P2.opt.add+')');}
  else CK(true,'сеть уже оптимальна');
  const PM=netPlan(s,'us');if(PM.max.add>0){netApply(s,'us','max');CK(dealerCount(s,'us')===PM.max.n&&(reachOf(s,'us')>0.999||dealerCount(s,'us')===PM.mx),'«Максимальное покрытие»: охват '+Math.round(reachOf(s,'us')*100)+'%');}else CK(true,'покрытие уже полное');
  CK(/нанимать некого/.test(txt(netQuickHTML(s,'us')))&&/Покрытие полное|не прокормит/.test(txt(netQuickHTML(s,'us'))),'сеть полна — полоса остаётся: кнопки серые, сказано, что покрытие полное');
  s.dealers=JSON.parse(snap);s.dAdd={};const dc=dealerCost(s);s.cash=dc*2.5;const PL=netPlan(s,'us');
  if(PL.max.add>=3){const n=netApply(s,'us','max');CK(n===2&&s.cash>=0,'денег на двоих — наняты двое, касса не в минусе');}else CK(true,'мало мест для проверки нехватки денег');
  s.cash=5e8;const A=netPlanAll(s,'opt');CK(A.every(p=>dealerMax(s,p.c)>0&&p.opt.add>0),'«по всем рынкам»: только страны, где сеть можно нанимать ('+A.map(p=>p.c+'+'+p.opt.add).join(',')+')');
  const s2={models:[],dealers:{us:5},country:'us',cash:1e6};CK(netQuickHTML(s2,'us')==='','без моделей в выпуске полосы нет');}
/* ---------- цены всех моделей двумя кнопками ---------- */
{seed(12);BOTS_OFF=true;newGame('ford','us','Тест','normal','Т');run(10);const s=G;s.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(s)-3;}});run(3);   /* 0.80: партия, где машина продаётся (у «своего героя» 1924 года первая модель стоит вдвое дороже класса и не продаётся вовсе — кнопке нечего менять; сам старт — в списке баланса блока 5) */
  const act=()=>s.models.filter(m=>m.status==='prod');CK(act().length>=1,'есть модели в выпуске');
  act().forEach(m=>{m.price=Math.round(m.price*1.5/10)*10;});BFC.clear();BP_CACHE.clear();const p0=act().map(m=>m.price);
  const Q=priceAllApply(s,'profit');CK(Q&&Q.a.after>=Q.b.after-1&&Q.n>=1,'«Максимальная прибыль»: после всех расходов '+Math.round(Q.b.after)+' → '+Math.round(Q.a.after)+', изменено '+Q.n);
  CK(act().every(m=>{const bp=bestPriceFor(m,s);return bp.price===m.price||bp.gain<=0.03;}),'после кнопки совету помощника поднимать прибыль ценой почти нечем');
  CK(/вернуть прежние цены/.test(priceQuickHTML(s))&&/Прогноз/.test(txt(priceQuickHTML(s))),'итог и «вернуть прежние цены» — на полосе');
  CK(priceAllUndo(s)&&act().every((m,i)=>m.price===p0[i])&&!/вернуть прежние/.test(priceQuickHTML(s)),'прежние цены вернулись');
  BFC.clear();const Q2=priceAllApply(s,'sales');CK(Q2.a.cars>=Q2.b.cars-1e-6&&act().every((m,i)=>m.price<=p0[i]),'«Максимальные продажи»: машин '+Math.round(Q2.b.cars)+' → '+Math.round(Q2.a.cars)+', цены не выше прежних');
  CK(Q2.a.after>=Math.min(0,Q2.b.after)-1,'…и фирма не уходит в убыток: '+Math.round(Q2.b.after)+' → '+Math.round(Q2.a.after));
  CK(act().every(m=>m.price*(1-dMargin(s))>=unitCost(m,s)*0.98),'…и ни одна машина не продаётся ниже себестоимости');
  CK(/Максимальные продажи/.test(priceQuickHTML(s))&&/Максимальная прибыль/.test(priceQuickHTML(s)),'обе кнопки на полосе');}
/* ---------- карточка модели и порядок разделов ---------- */
{seed(13);BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1924});run(10);const s=G;s.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(s)-3;}});run(2);
  const md=s.models.find(m=>m.status==='prod');tab='models';setOpen('md'+md.id,true);['cfg83','fin83','mkt83','fin83x','mkt83x'].forEach(k=>setOpen(k,false));let h=vModels(),t=txt(h);
  /* 0.83, 83.49 (слово автора 25 декабря): минимум сверху, внутри — три раздела */
  CK(/Комплектация/.test(t)&&/Финансы/.test(t)&&/Рынок и продажи/.test(t)&&!/Что ценят покупатели/.test(t)&&!/Скидка дилеру/.test(t)&&/Снять с производства/.test(t),'карточка модели: сверху главное, остальное — в трёх разделах, «Снять с производства» внизу');
  CK(h.indexOf('data-k="mkt83"')<h.indexOf('data-act="retire"'),'«Снять с производства» — ниже разделов');
  ['cfg83','fin83','mkt83'].forEach(k=>setOpen(k,true));h=vModels();t=txt(h);CK(/Что ценят покупатели/.test(t)&&/Соперник —/.test(t)&&/Себестоимость/.test(t)&&/Нетто модели/.test(t),'разделы раскрыты — соперник, узлы, себестоимость, нетто на месте');
  CK(h.indexOf('sec-priceq')>0&&h.indexOf('sec-priceq')<h.indexOf('id="mdc'+md.id+'"')&&h.indexOf('fc-planlist')>h.indexOf('id="mdc'+md.id+'"'),'«Цены всех моделей» — над моделями, «Выпуск и склад» — под ними');
  setOpen('fin83x',true);h=vModels();t=txt(h);CK(/Нетто по модели в месяц/.test(t)&&/Если изменить цену/.test(t),'нетто модели — одной строкой, расчёт раскрывается');
  tab='market';const m=vMarket();const iD=m.indexOf('id="fc-dealers"'),iB=m.indexOf('id="fc-deals"'),iH=m.indexOf('id="fc-mkhome"');
  CK(iD>0&&iB>0&&iH>0&&iD<iH&&iB<iH,'«Рынок»: «Нанять дилеров» и «Купить марку» — выше таблицы продаж');
  setOpen('mkhorse',false);const m2=vMarket();CK(/Кто покупает технику для дела/.test(m2)&&!/По району/.test(txt(m2)),'«Кто покупает технику для дела» — свёрнутой строкой');
  setOpen('mkhorse',true);CK(s.y<1896||/По району|лошадь|ваши/.test(txt(vMarket())),'…и раскрывается');
  CK(!isOpen('shares',true),'«Доли рынка» по умолчанию свёрнуты');}
/* ================= шаг 2: гонки — столкновения ================= */
{seed(21);setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};raceResults=()=>{};
  newGame('renault','fr','T','normal');G.cash=1e6;const rc=RACES.find(r=>r.key==='gpacf-1906');G.y=rc.y;const md=G.models[0];{const a=aiCarMd(rc.y);['e','g','c','k','w'].forEach(k=>md[k]=a[k]);}md.b=lastOf(BODIES,rc.y,x=>!x.truck&&!x.moto).id;
  startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});R.t=5;const me=R.me,T=R.trk;
  // зрители: не стена — без повреждений, без остановки «на ремонт», машина теряет скорость
  const crowd=T.col.find(o=>o.kind==='crowd');CK(!!crowd,'на трассе есть зрители');
  if(crowd){const put=v=>{Object.assign(me,{x:crowd.x,z:crowd.z,vx:v,vy:0,r:0,dmg:0,crash:null,stopT:0,dnf:null,hit:0});trackLocal(T,me);};
    put(60);for(let k=0;k<50;k++){obstacleHit(me,crowd,0.02);}   // секунда в толпе на 216 км/ч
    CK(me.dmg===0&&!me.crash&&!(me.stopT>0)&&!me.dnf,'толпа на 216 км/ч: ни повреждений, ни удара, ни ремонта (было — как о стену)');
    CK(me.vx<58&&me.vx>40,'…машина за секунду теряет скорость, но не встаёт: 216 → '+Math.round(me.vx*3.6)+' км/ч');
    CK(crashKindOf(crowd)==='crowd'&&PEOPLE61.gend&&PEOPLE61.marsh&&PEOPLE61.photo,'жандарм, маршал и фотограф — тоже люди, а не забор');
    const fl=r3dFlee(me.x+1.2*Math.cos(me.yaw),me.z-1.2*Math.sin(me.yaw));CK(fl&&Math.hypot(fl[0],fl[1])>0.8,'человек в метре от машины отскакивает в сторону ('+(fl?Math.hypot(fl[0],fl[1]).toFixed(1):0)+' м)');
    CK(r3dFlee(me.x+30,me.z+30)===null,'далеко от машин никто не двигается');}
  // дерево по-прежнему дерево
  const tree=T.col.find(o=>crashKindOf(o)==='tree'&&!o.box);if(tree){Object.assign(me,{x:tree.x-Math.sin(me.yaw)*(tree.r+0.5),z:tree.z-Math.cos(me.yaw)*(tree.r+0.5),vx:25,vy:0,dmg:0,crash:null,stopT:0,dnf:null});obstacleHit(me,tree,0.02);CK(me.dmg>5&&!!me.crash,'дерево осталось деревом: удар и повреждения');me.crash=null;}
  // невидимой стенки вдоль улиц нет
  let townN=0,townBar=0;for(let i=0;i<T.n;i++)if(T.town[i]){townN++;const b=T.bar[i];if(b&&((b.L&&Math.abs(b.L-(T.W/2+2.2))<1e-6)||(b.R&&Math.abs(b.R-(T.W/2+2.2))<1e-6))&&!T.col.some(o=>o.median&&Math.abs(o.i-i)<3))townBar++;}
  CK(townN>0&&townBar===0,'город на трассе ('+townN+' точек): невидимой стенки в 2,2 м от кромки нет');
  // застряли за обочиной — маршалы возвращают через 2,5–5 с
  Object.assign(me,{dmg:0,crash:null,stopT:0,dnf:null,vx:0,vy:0,svc:0,pitT:0,wait:0,inWater:0,hangT:0,offStop:0});const i0=Math.floor(T.n*0.3),nn=T.N[i0],p=T.pts[i0];me.idx=i0;me.x=p[0]+nn[0]*(T.W/2+6);me.z=p[2]+nn[1]*(T.W/2+6);trackLocal(T,me);
  CK(Math.abs(me.lat)>T.W/2+1.2,'машина за обочиной');let back=false,tt=0;for(let k=0;k<400&&!back;k++){me.vx=0;back=hangTick(me,T,0.02);tt+=0.02;}trackLocal(T,me);
  CK(back&&tt<=5.2&&Math.abs(me.lat)<T.W/2,'стоит за обочиной — маршалы вернули на дорогу через '+tt.toFixed(1)+' с');
  // ремонт после аварии за обочиной: по окончании — с дороги
  me.idx=i0;me.x=p[0]+nn[0]*(T.W/2+6);me.z=p[2]+nn[1]*(T.W/2+6);me.vx=0;trackLocal(T,me);me.stopT=3;hangTick(me,T,0.02);CK(me.offStop===1&&Math.abs(me.lat)>T.W/2,'пока чинят — машина стоит где стояла');
  me.stopT=0;const b2=hangTick(me,T,0.02);trackLocal(T,me);CK(b2&&Math.abs(me.lat)<T.W/2,'ремонт кончился — гонка продолжается с дороги');
  // на дороге счётчик не идёт
  me.vx=0;trackLocal(T,me);let b3=false;for(let k=0;k<400;k++)b3=hangTick(me,T,0.02)||b3;CK(!b3,'на дороге никого никуда не возвращают');
  // падение: при подъёме машина съезжает вниз (в тесте рельефа нет — проверяем, что счётчик съезда заведён)
  Object.assign(me,{dnf:null,stopT:0,inj:null,dmg:0,crash:null,fin:null,inWater:0,slideT:0});let sl=0,nres=0;for(let k=0;k<60;k++){Object.assign(me,{dnf:null,inWater:0,slideT:0,crash:null,dmg:0,inj:null});crashNote(me,9,'fall');crashResolve(me);if(me.inWater===2||me.dnf){nres++;if(me.slideT>0)sl++;}}
  CK(nres>0&&sl===nres,'после падения машина съезжает по склону (и при подъёме, и при сходе): '+sl+' из '+nres);
  R=null;}
/* ================= шаг 3: суды, версии узлов, цели доработки ================= */
{seed(31);BOTS_OFF=true;newGame('ford','us','','normal','Т');G.cash=5e7;const s=G;s.pending=[];s.y=1914;s.m=3;s.rd.lvl=8;s.lines={car:true,moto:true};s.models.forEach(m=>{if(m.status==='dev')m.status='prod';});s.xp={eng:60,alloy:60,brake:60,susp:60,aero:60,mass:60};
  const mk=(k,goal,gl,nm,tech)=>{const base=ownBaseList(s,k,false)[0];const sp={k,base:base.id,tech:tech||[],goal,gl:gl||1,name:nm};const P=ownPreview(s,sp);return {P,sp,base};};
  // цели называются тем, что меняют у узла
  CK(ownGoalName('power','e')==='Мощнее'&&ownGoalName('power','c')==='Прочнее'&&ownGoalName('power','w')==='Цепче'&&ownGoalName('power','b')==='Удобнее'&&ownGoalName('power','g')==='Меньше потерь','«Сильнее» у каждого узла своё: мощнее, прочнее, цепче, удобнее, меньше потерь');
  CK(ownGoalName('rel','c')==='Мягче ход'&&ownGoalName('rel','w')==='Долговечнее'&&ownGoalName('rel','k')==='Легче педаль'&&ownGoalName('rel','b')==='Обтекаемее'&&ownGoalName('rel','e')==='Надёжнее','вторая цель: мягче ход, долговечнее, легче педаль, обтекаемее');
  {const A=mk('b','rel',1,'Кузов-А');CK(A.P&&A.P.x.cd<A.P.x0.cd*0.97,'кузов «Обтекаемее»: сопротивление воздуха падает ('+(A.P?A.P.x0.cd+' → '+A.P.x.cd:'нет')+')');
   const B=mk('c','rel',1,'Рама-Б');CK(B.P&&B.P.x.ride>B.P.x0.ride*1.03,'рама «Мягче ход»: ход мягче ('+(B.P?B.P.x0.ride+' → '+B.P.x.ride:'нет')+')');
   CK(Object.keys(OWN_GOAL).filter(g=>ownGoalOk(g,'k')).every(g=>ownGoalDesc(g,'k')),'у каждой цели — подпись, что она даёт этому узлу');}
  // «Дешевле» не делает дороже: доводка узла, у которого год по истории записан раньше нынешнего расчёта
  {const A=mk('k','power',2,'Тормоз-Т');const x={...A.P.x,id:'xk901',name:'Тормоз-Т',made:{y:s.y,m:s.m},rev:1};s.custom=s.custom||[];s.custom.push(x);ownSync(s);
   const h=ownHistYear('k',x);x.yh=s.y;x.y=s.y;   // как у узла из старого сохранения: записанный год отстал от нынешней формулы
   const sp={k:'k',base:x.id,tech:[],goal:'cheap',gl:3,name:x.name,into:1},P=ownPreview(s,sp);
   CK(P&&P.x.yh===s.y&&partCost(P.x,s)<partCost(x,s)*0.85,'доводка «Дешевле» в три шага: год по истории не «улетает» ('+(P?P.x.yh:'?')+', расчёт заново дал бы '+h+'), цена в серии '+Math.round(partCost(x,s))+' → '+(P?Math.round(partCost(P.x,s)):'?'));
   const sp2={k:'k',base:x.id,tech:[],goal:'power',gl:1,name:x.name,into:1},P2=ownPreview(s,sp2);CK(P2&&P2.x.yh>=s.y,'доводка «Сильнее»: год по истории растёт только на прибавку черт ('+(P2?P2.x.yh:'?')+')');}
  // версия узла и кто какую перенял
  {const x=s.custom[s.custom.length-1];x.ser=mi(s)-13;x.cp={};x.rev=2;x.revY=1914;const m=s.models[0];m.k=x.id;const g=segOf(m);s.firms={'us:0':{c:'us',i:COMPS.us.findIndex(c=>!c.pk&&!c.imp),md:{},r12:6e6,u12:6000,cash:1e6,st:'ok'}};
   const F=s.firms['us:0'];F.i=COMPS.us.findIndex(c=>!c.pk&&!c.imp&&!ownKin(s,c));const key='us:'+F.i;s.firms={[key]:F};F.md[g]={q:0.3};ownPatent(s,x.id);x.pat.nov=3;
   const R9=Math.random;Math.random=()=>0.01;s.pending=[];const cp=ownCopied(s,{},F,g);Math.random=R9;const ev=s.pending.pop();
   CK(cp===x&&x.cpv&&x.cpv[key]===2&&ev&&/версия 2/.test(ev.text)&&ev.choices.length===4,'соперник перенял версию 2 — это записано и сказано в газете; исков два');
   x.rev=3;CK(/вер\\. 2/.test(ownCopiesTxt(s,x))&&/вер\\. 3/.test(txt(ownItemHTML(s,x))),'после новой доводки у соперника осталась версия 2, у вас — версия 3');
   // отчисления до конца патента
   s.legal={own:[]};ownEvent(s,'own:sueroy:'+x.id+':'+key);const o=s.legal.own[0];CK(o&&o.want==='roy'&&o.sure===1,'иск об отчислениях подан');
   let si=0,li=0;s.pending=[];for(let i=0;i<OWN_SUIT_M+1;i++){s.m++;if(s.m>11){s.m=0;s.y++;}const r={};ownTally(s);ownLegalMonth(s,r);si+=r.suitIn||0;li=r.licIn||0;}
   const fee=ownLicFee(s,F,x),DR=ownDamages(s,F,x,key,'roy',0),L=s.legal.own.find(q=>q.k==='lic'&&q.court);const vd=s.pending.find(e=>/Суд:/.test(e.title));
   CK(si===DR.sum+o.paid&&DR.u>0&&DR.extra===0&&L&&L.until===x.pat.until&&li===fee,'суд об отчислениях выигран: за '+fmtN(DR.u)+' машин с копией '+money(DR.sum)+' разом и '+money(fee)+' в месяц до конца патента');
   CK(vd&&/Машин с копией/.test(vd.text)&&/0,17 % цены/.test(vd.text)&&!/сверху/.test(vd.text),'в решении — расчёт: тормоза — 0,17 % цены машины, без удвоения');
   {const u9=x.cpn[key].u;ownTally(s);CK(x.cpn[key].u===u9,'по лицензии суда машины в счёт нарушения больше не идут');}
   CK(vd&&/будет платить/.test(vd.title)&&/Копия остаётся/.test(vd.text),'решение — газетой: '+(vd?vd.title:'нет'));
   CK(F.suitLost!=null,'проигравшая фирма запомнила суд');
   // риск: обжёгшаяся фирма бесспорный патент больше не трогает
   x.cp={};x.shy={};const lg=G.log.length;Math.random=()=>0.0001;const again=ownCopied(s,{},F,g);Math.random=R9;CK(again===null&&/не решилась/.test(G.log[G.log.length-1].text),'фирма, проигравшая суд, ваш бесспорный патент не перенимает: '+G.log[G.log.length-1].text.slice(0,70));
   F.suitLost=null;let n=0;for(let i=0;i<400;i++){x.cp={};x.shy={[key]:1};s.pending=[];if(ownCopied(s,{},F,g))n++;}s.pending=[];CK(n>90&&n<190,'бесспорный патент перенимают примерно втрое реже: '+n+' из 400');
   // запрет: не меньше двойных отчислений
   {const A=ownDamages(s,F,x,key,'ban',12),B=ownDamages(s,F,x,key,'roy',12);CK(A.extra===A.roy*2&&A.sum>B.sum&&A.roy===B.roy,'иск о запрете: отчисления за все машины и вдвое сверху — втрое ('+money(A.sum)+' против '+money(B.sum)+')');
    const N=x.cpn[key],u0=N.u,v0=N.v,m0=N.m;N.u=20000;N.v=34200;N.m=200;const C=ownDamages(s,F,x,key,'ban',0);CK(C.m===OWN_BACK_M+OWN_SUIT_M&&C.u<N.u,'старше шести лет до иска — не взыскать: в счёте '+C.m+' мес. из 200');N.u=u0;N.v=v0;N.m=m0;}}
  // свои заграничные отделения — не чужие
  {const fr=(COMPS.fr||[]).find(c=>c.n==='Ford France'),de=(COMPS.de||[]).find(c=>/^Ford/.test(c.n)),ch=COMPS.us.find(c=>c.n==='Chevrolet');
   CK(ownKinRoot(s)==='Ford'&&fr&&ownKin(s,fr)&&(!de||ownKin(s,de))&&ch&&!ownKin(s,ch),'у Форда «Ford France» и «Ford (Кёльн)» — свои, Chevrolet — чужой');
   const x=s.custom[s.custom.length-1];x.cp={};x.shy={};const i=COMPS.fr.indexOf(fr),F={c:'fr',i,md:{},r12:1e6,cash:1e5,st:'ok'};s.firms['fr:'+i]=F;const m=s.models[0];F.md[segOf(m)]={q:0.3};s.pending=[];
   Math.random=()=>0.0001;const r=ownCopied(s,{},F,segOf(m));Math.random=(()=>{let a=77;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();CK(r===null&&!s.pending.length&&!x.cp['fr:'+i],'«Ford France» узел «Форд Мотор» не «копирует» — газеты и иска нет');
   const s2={pioneer:'custom',company:'Комета'};CK(ownKinRoot(s2)===''&&!ownKin(s2,fr),'у своего героя «родни» среди марок нет');}
}
/* ---------- гусеницы ---------- */
{seed(32);BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1930});const s=G;s.cash=5e7;s.pending=[];
  CK(!unlockedP(TYRES,s).some(x=>x.trk)&&unlockedTrk(s).length===1&&unlockedTrk(s)[0].id==='wt1','1930 год: колёсным машинам гусеницы не предлагают; гусеничным — стальные плиты');
  s.y=1935;CK(unlockedTrk(s).map(x=>x.id).join()==='wt1,wt2','1935 год: есть и резинометаллический шарнир (1932)');
  const w1=byId(TYRES,'w1'),t1=byId(TYRES,'wt1'),t2=byId(TYRES,'wt2');CK(['grip','wear','life','punct','kg','ride','c'].every(f=>w1[f]===t1[f])&&t2.life===2*t1.life,'первая гусеница считается как прежние «сплошные шины» (рынок не сдвинут), вторая ходит вдвое дольше — по источнику');
  CK(rivalDesign('crawler',1920).w==='wt1'&&rivalDesign('ltank',1930).w==='wt1'&&rivalDesign('mtank',1942).w==='wt1'&&!byId(TYRES,rivalDesign('tractor',1930).w).trk,'эталоны: гусеничный трактор и танки — на гусеницах, колёсный трактор — на колёсах');
  const T=autoDesign('ltank',s,null),K=autoDesign('truck',s,null);CK(T&&bodyTrk(T)&&byId(TYRES,T.w).trk&&K&&!bodyTrk(K)&&!byId(TYRES,K.w).trk,'«Самая прибыльная»: танку — гусеницы ('+(T?byId(TYRES,T.w).name:'')+'), грузовику — шины');
  const m1={b:'b29',w:'w9',e:T.e,g:T.g,c:T.c,k:T.k};trkFix(m1,s);const m2={b:K.b,w:'wt2',e:K.e,g:K.g,c:K.c,k:K.k};trkFix(m2,s);CK(m1.w==='wt2'&&!byId(TYRES,m2.w).trk&&!byId(TYRES,m2.w).solid,'смена кузова в конструкторе: ходовая подбирается под кузов');
  const sv=JSON.parse(JSON.stringify(s));sv.models=[{...T,id:901,w:'w9',status:'prod',launched:(1925-1895)*12,name:'Старый танк',price:9000,stock:0,totalSold:0},{...T,id:902,w:'w9',status:'prod',launched:(1934-1895)*12,name:'Новый танк',price:9000,stock:0,totalSold:0}];
  const g2=migrate(sv);CK(g2.models.find(m=>m.id===901).w==='wt1'&&g2.models.find(m=>m.id===902).w==='wt2','прежняя партия: танк на шинах переведён на гусеницы своего года');G=s;
  const a={...T,w:'wt1',id:-5,status:'prod',launched:mi(s),price:9000},b={...a,w:'w1'};let Sa=0,Sb=1;try{Sa=classCompare(a,s,s.country).S;Sb=classCompare(b,s,s.country).S;}catch(e){}
  CK(Math.abs(Sa-Sb)<1e-9,'танк на первых гусеницах оценивается так же, как раньше на «сплошных шинах»: '+Sa.toFixed(3));}
/* ================= шаг 4: война по истории ================= */
/* ---------- имущество за границей во Вторую мировую ---------- */
{CK(atWar2('us','de',1941,11)&&!atWar2('us','de',1941,10)&&atWar2('us','de',1945,4)&&!atWar2('us','de',1945,5),'США и Германия: с декабря 1941-го по май 1945-го');
  CK(atWar2('us','jp',1941,11)&&atWar2('us','jp',1945,7)&&!atWar2('us','jp',1945,8)&&atWar2('uk','de',1939,8)&&!atWar2('uk','de',1939,7),'Япония — с декабря 1941-го по август 1945-го; Британия и Германия — с сентября 1939-го');
  CK(atWar2('uk','it',1940,5)&&!atWar2('uk','it',1943,9)&&!atWar2('us','se',1943,0)&&!atWar2('de','se',1943,0)&&!atWar2('us','uk',1943,0),'Италия — до перемирия сентября 1943-го; Швеция нейтральна; союзники между собой не воюют');
  CK(atWar2('us','cz',1942,0)&&!atWar2('us','cz',1940,0)&&atWar2('uk','fr',1941,0)&&atWar2('us','fr',1942,0)&&!atWar2('us','fr',1944,9)&&!atWar2('fr','de',1941,0),'земли под немецкой властью: американское имущество в протекторате и во Франции — с декабря 1941-го, британское во Франции — с июня 1940-го');
  CK(w2PropMode('de',1942*12)==='custody'&&w2PropMode('jp',1942*12)==='seize'&&w2PropMode('us',1942*12)==='seize'&&w2PropMode('fr',1942*12)==='custody'&&w2PropMode('cz',1942*12)==='custody','Германия и её земли — опека, Япония, США и Британия — конфискация');
  seed(41);BOTS_OFF=true;newGame('ford','us','','normal','Т');const s=G;s.pending=[];s.cash=5e7;s.y=1941;s.m=9;
  s.imp={de:4,jp:3,se:2,fr:2};s.dealers.de=300;s.dealers.jp=80;s.dealers.se=40;s.dealers.fr=120;const pv0=s.plantVal=5e7;
  war2Seize(s);CK(impLv(s,'de')===4&&dealerCount(s,'de')===300&&!s.pending.length,'октябрь 1941-го: войны с США ещё нет — всё на месте');
  s.m=11;war2Seize(s);const evs=s.pending.map(e=>e.title).join(' | ');s.pending=[];
  CK(impLv(s,'de')===0&&dealerCount(s,'de')===0&&s.cust.de&&s.cust.de.mode==='custody'&&s.cust.de.lv===4&&/под опекой/.test(evs),'декабрь 1941-го, Германия: завод «Форд Мотор» — под опекой (не потерян): '+evs.slice(0,90));
  CK(impLv(s,'jp')===0&&s.cust.jp&&s.cust.jp.lost&&s.seized.jp&&/конфисковано/.test(evs)&&s.plantVal<pv0,'Япония: имущество конфисковано, вложенное потеряно');
  CK(impLv(s,'fr')===0&&s.cust.fr.mode==='custody'&&impLv(s,'se')===2&&dealerCount(s,'se')===40,'занятая Франция — опека; нейтральная Швеция — без перемен');
  CK(warCut(s,'de')&&warCut(s,'jp')&&warCut(s,'fr')&&!warCut(s,'se')&&!warCut(s,'uk'),'с противником и под опекой не торгуют; с Швецией и Британией — можно');
  CK(/Под опекой/.test(w2PropNote(s,'de'))&&w2PropNote(s,'se')==='','в карточке страны — строка об опеке');
  s.y=1944;s.m=8;war2Seize(s);let t2=s.pending.map(e=>e.title).join(' | ');s.pending=[];CK(impLv(s,'fr')===2&&dealerCount(s,'fr')===60&&/возвращено/.test(t2)&&impLv(s,'de')===0,'сентябрь 1944-го: Франция освобождена — имущество возвращено, дилеров половина; Германия ещё нет');
  s.y=1946;s.m=0;war2Seize(s);CK(impLv(s,'de')===0&&warCut(s,'de')&&!s.pending.length,'1946 год: война кончилась, но немецкий завод ещё под опекой');
  s.y=1948;s.m=0;war2Seize(s);t2=s.pending.map(e=>e.title).join(' | ');s.pending=[];CK(impLv(s,'de')===4&&dealerCount(s,'de')===150&&/возвращено/.test(t2)&&!warCut(s,'de'),'январь 1948-го: Германия возвращает завод и половину дилеров');
  war2Seize(s);CK(!s.pending.length&&impLv(s,'jp')===0,'второй раз не возвращают; Япония не возвращает вовсе');
  // немецкая фирма в США — конфискация; чешское имущество американцев — не возвращают
  seed(42);newGame('custom','de','','normal','Т',{y0:1930});const d=G;d.pending=[];d.y=1941;d.m=11;d.imp={us:3};d.dealers.us=200;war2Seize(d);const dt=d.pending.map(e=>e.text).join(' ');d.pending=[];
  CK(impLv(d,'us')===0&&d.cust.us.lost&&/Хранитель имущества иностранцев/.test(dt),'немецкая фирма в США: имущество забирает Хранитель имущества иностранцев');
  seed(43);newGame('custom','us','','normal','Т',{y0:1930});const u=G;u.pending=[];u.y=1941;u.m=11;u.imp={cz:3};u.dealers.cz=50;war2Seize(u);u.pending=[];u.y=1945;u.m=7;war2Seize(u);const ut=u.pending.map(e=>e.title).join(' ');u.pending=[];
  CK(impLv(u,'cz')===0&&u.cust.cz.lost&&/не вернут/.test(ut),'Чехословакия после войны имущество не возвращает');}
/* ---------- новости о войне в странах, где есть сеть ---------- */
{seed(45);BOTS_OFF=true;newGame('custom','se','','normal','Т',{y0:1930});const s=G;s.pending=[];s.imp={uk:2,us:1};s.dealers.uk=50;s.dealers.us=10;
  s.y=1939;s.m=7;war2News(s);CK(!s.pending.length,'август 1939-го: мир — заметок нет');
  s.m=8;war2News(s);const e1=s.pending.map(e=>e.title).join(' | ');s.pending=[];CK(/Великобритания: война/.test(e1)&&!/США/.test(e1),'сентябрь 1939-го, шведская фирма с сетью в Британии: заметка о войне там — '+e1);
  s.y=1941;s.m=11;war2News(s);const e2=s.pending.map(e=>e.title).join(' | ');s.pending=[];CK(/США: война/.test(e2),'декабрь 1941-го: война в США — '+e2);
  s.y=1945;s.m=8;war2News(s);const e3=s.pending.map(e=>e.title).join(' | ');s.pending=[];CK(/война окончена/.test(e3),'сентябрь 1945-го: война окончена — '+e3);
  war2News(s);CK(!s.pending.length,'заметка — один раз');}
/* ---------- военное производство на виду ---------- */
{seed(44);BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1930});run(10);const s=G;s.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(s)-3;}});s.cash=5e7;s.y=1943;s.m=4;s.w2sh=1;s.military=true;s.w2seen={us:{}};
  let e='';try{run(1);s.pending=[];s.w2sh=1;s.military=true;step();s.pending=[];}catch(er){e=er.message;}const L=s.last||{};
  CK(!e&&L.milCap>0&&L.mil>0&&L.milLab>0&&L.milFeeK>0,'1943 год, весь завод на армию: заказ идёт, оплата разложена на материалы, работу и вознаграждение'+(e?' — '+e:''));
  const h=milCardHTML(s),t=txt(h);CK(/Военное производство/.test(t)&&/Материалы/.test(t)&&/Работа/.test(t)&&/Вознаграждение/.test(t)&&/Армия заплатила/.test(t)&&/Машин для армии/.test(t),'карточка «Военное производство»: что сдано и из чего сложилась оплата');
  CK(/Гражданским моделям/.test(t)&&/запрещены до июня 1945 года/.test(t),'…и что с гражданскими моделями: запрет до июня 1945 года — '+t.slice(t.indexOf('Гражданским'),t.indexOf('Гражданским')+150));
  tab='plant';const S=txt(monthSumCard(s));CK((L.milX||0)>0?/Военные заказы/.test(S)&&/мест линии/.test(S):!/Военные заказы/.test(S),'«Итоги месяца»: военная продукция сверх машин — отдельной строкой (сверх машин: '+(L.milX||0)+')');
  {const s9={...s,last:{...L,milCap:1000,milN:40,milX:960,made:1000,mil:5e6}};const S9=txt(monthSumCard(s9));CK(/Военные заказы/.test(S9)&&/960/.test(S9)&&/мест линии/.test(S9),'большой завод: 960 мест линии — строкой «Военные заказы», машин — 40');}
  const mC=L.milCap,mN=Math.min(mC,L.milN||0);CK(S.indexOf(fmtN(Math.max(0,(L.made||0)-(mC-mN))))>0,'в строке «Автомобили» — только машины, без мест линии, занятых армией');
  const md=s.models.find(m=>m.status==='prod'&&!isTruck(m)&&!isMoto(m));if(md){const o=officeLine(md,s);CK(!/Снимите её с производства/.test(o),'карточка модели в войну не советует снять модель'+(o?': '+txt(o).slice(0,80):''));}
  const A=adviceList(s).map(x=>x.text).join(' | ');CK(!/Постройте цех/.test(A)&&!/Машины не окупаются/.test(A)&&/Завод работает на армию/.test(A),'помощник в войну: не «постройте цех» и не «машины не окупаются», а что сдано армии');
  CK(classTrapDue(s)===null,'сравнение классов в войну не предлагается');
  s.y=1950;s.w2sh=0;s.last={label:'Янв 1950',made:10,sold:10};CK(milCardHTML(s)===''&&!w2Quiet(s),'в мирное время карточки нет');}
// ===== шаг 5 (ТЗ, раздел 3): «Империя» — одна таблица, сравнение с пиком марки за эпоху, победа, достижения, доска вызовов =====
{seed(51);BOTS_OFF=false;newGame('ford','us','Форд Мотор','normal','Модель V');G.pending=[];const s=G,tx=h=>h.replace(/<[^>]+>/g,' ').replace(/ +/g,' ');
  // 3.2: марки истории — по лучшему итогу за всю эпоху
  const C=HIST_ERA_DATA.co;CK(C&&C.Ford&&C.Ford.length>=11&&C.Volkswagen&&C.Toyota,'итог эпохи по маркам посчитан: Ford, Volkswagen, Toyota');
  const fd=HIST_CO.find(h=>h.n==='Ford'),gm=HIST_CO.find(h=>h.n==='General Motors'),e=eraCo('Ford'),g=eraCo('General Motors');
  CK(e.hp>fd.cum*fd.hp&&e.l===2000&&e.f===1903,'Ford: итог 1903–2000 больше итога к 1929 году ('+Math.round(e.hp/1e6)+' млн л. с.)');
  CK(g&&g.hp>C.Chevrolet[0]&&g.hp>e.hp,'General Motors — сумма своих марок, за эпоху больше Ford');
  const L29=legacyParts({peak:fd.peak,cum:fd.cum,shareYrs:fd.share*15,abroad:1,firsts:fd.firsts,techs:8,wins:fd.wins,minor:fd.wins,titles:0,val:fd.val,rep:fd.rep,age:26,legend:40}),LE=histLegacy(fd);
  CK(LE.total>L29.total&&LE.scale>L29.scale&&LE.capital>=L29.capital,'очки Ford по пику эпохи выше, чем по 1929 году: '+Math.round(L29.total)+' → '+Math.round(LE.total));
  HIST_CO.forEach(h=>{const a=histLegacy(h),k=(h.hp||LEG_HP)/LEG_HP,b=legacyParts({peak:h.peak*k,cum:h.cum*k,shareYrs:h.share*Math.min(15,1929-h.f),abroad:h.c==='us'?1:0,firsts:h.firsts,techs:8,wins:h.wins,minor:h.wins,titles:h.titles,val:h.val,rep:h.rep,age:1929-h.f,legend:h.legend?40:0});if(a.total<b.total-0.01)CK(false,h.n+': итог эпохи ниже сводки 1929 года');});
  const t=legacyTable(s);CK(t.rows.length>=28&&t.rows.some(r=>r.n==='Volkswagen')&&t.rows.some(r=>r.n==='Toyota')&&!t.rows.some(r=>r.n==='Chevrolet'||r.n==='Mercury'),'в ряду марок — Volkswagen и Toyota; марки GM и Ford отдельно не стоят ('+t.rows.length+' строк)');
  CK(t.rows.every(r=>r.L&&isFinite(r.L.total)&&r.p29>=0),'у каждой строки очки и лучший год');
  // 3.1: одна таблица; откуда очки у новой марки
  const me=t.me;CK(me.inp&&me.inp.rep!=null,'у игрока сохранены слагаемые очков');const W=legacyWhy(s,me);
  CK(DOM_K.every(k=>W[k]&&W[k].length>20),'пояснение очков — по всем шести категориям');
  CK(/репутация [0-9]+ × зрелость марки 10 %/.test(W.brand),'бренд новой марки: репутация × зрелость 10 % — вот откуда первые очки: '+W.brand.slice(0,70));
  const sum6=DOM_K.reduce((a,k)=>a+me[k],0);CK(Math.abs(sum6+(me.prev||0)-me.total)<0.01,'шесть слагаемых дают итог: '+Math.round(me.total));
  run(14);s.pending=[];s.ui=s.ui||{};s.ui.now=null;let H=nowCard(s),T0=tx(H);
  CK(/id="sec-dom"/.test(H)&&/Где вы сейчас/.test(H)&&/двух категориях из шести/.test(T0),'карточка «Где вы сейчас» с правилом победы');
  CK((H.match(/class="now-r/g)||[]).length===6&&/Доля мира/.test(T0)&&/К рекорду/.test(T0)&&/Очки/.test(T0),'шесть строк и три столбца: доля мира, рекорд, очки');
  CK(/нужно 50 %/.test(T0)&&/нужно 100 %/.test(T0)&&/место среди марок истории/.test(T0),'в шапке — что нужно; под таблицей — место в истории');
  CK(!/В 1930 году/.test(T0)&&!/к 1929 году/.test(T0),'устаревшего «в 1930 году сравнят» нет');
  CK(!/now-d/.test(H),'пояснения свёрнуты');s.ui.now='scale';H=nowCard(s);T0=tx(H);
  CK(/now-d/.test(H)&&/Доля мира/.test(T0)&&/л\\. с\\./.test(T0)&&/Рекорд истории/.test(T0)&&/Очки наследия — [0-9]+/.test(T0)&&/Что считается/.test(T0),'строка раскрыта: доля, рекорд, что считается и откуда очки — с единицами');
  nowToggle(s,'scale');CK(s.ui.now===null,'второе нажатие сворачивает');nowToggle(s,'brand');CK(s.ui.now==='brand','нажатие раскрывает другую');
  const P=placeCard(s);CK(/id="sec-legacy"/.test(P)&&/folded/.test(P)&&/очк/.test(tx(P)),'«Место в истории» — ниже и свёрнуто, с итогом в строке');
  setOpen('legplace',true);const P2=tx(placeCard(s));CK(/лучший итог за всю эпоху, 1895–2000/.test(P2)&&/очк\\./.test(P2),'раскрыто: сравнение с лучшим итогом марки за 1895–1960, очки с единицей');setOpen('legplace',false);
  const V=vLog();CK(V.indexOf('id="sec-dom"')<V.indexOf('id="sec-board"')&&V.indexOf('id="sec-board"')<V.indexOf('id="sec-titles"')&&V.indexOf('id="sec-titles"')<V.indexOf('id="sec-legacy"'),'порядок: таблица → доска вызовов → титулы → место в истории');
  CK(!/emp-head/.test(V)&&!/Наследие — смысл игры/.test(V),'старой шапки «Наследие — смысл игры» нет');
  // 3.3: титулы — единицы и порог
  const TC=tx(titlesCard(s));CK(/Титулы [0-9]+ года/.test(TC)&&/Порог/.test(TC)&&/нужно \\+20 %/.test(TC),'титулы: у «Короля технологий» — порог +20 %, а не имя марки');
  CK(titleVal({k:'race'},2)==='2 победы'&&/^1.500 маш[.]$/.test(titleVal({k:'middle'},1500))&&titleVal({k:'tech'},20,1)==='нужно +20 %','числа титулов — с единицами');
  // 3.5: экран победы
  s.dom={ks:['innov','capital'],y:s.y,m:s.m};const D=domScreenHTML(s),DT=tx(D);
  CK((D.match(/class="ds-won"/g)||[]).length===2&&/Победа: инновации и капитал/.test(DT)&&/<svg/.test(D),'экран победы: две категории крупно, с кубком');
  CK((D.match(/class="ds-r"/g)||[]).length===4&&/Остальные категории/.test(DT)&&/мира · нужно 50 %/.test(DT),'остальные четыре — ниже, с единицами и порогом');
  CK(!/(?<!1)966(?! очк)/.test(DT),'рекорд по спорту — с единицей «очков»');delete s.dom;
  s.domLost={n:'Buick',ks:['scale','market'],y:s.y,m:s.m};CK(/Buick господствует/.test(tx(domScreenHTML(s)))&&(domScreenHTML(s).match(/class="ds-r"/g)||[]).length===6,'экран чужого господства — шесть строк');delete s.domLost;
  // 3.4: достижения — медаль и газета
  ACH_POP=[];s.achNew=[];const a0=ACH.find(a=>!s.ach[a.id]);const t0=a0.test;a0.test=()=>true;const tr0=(s.trophies||[]).length;checkAch();a0.test=t0;
  CK(s.ach[a0.id]&&ACH_POP.some(a=>a.id===a0.id)&&s.achNew.some(a=>a.id===a0.id),'достижение ушло в уведомление и в очередь газеты');
  CK((s.trophies||[]).length===tr0,'0.80 (8.28): медаль достижения — в лестнице «Империи», а не в кабинете трофеев');CK(/<svg/.test(achMedal(a0,s)),'у достижения — рисунок медали');
  const o={title:'Проба',text:'Текст',kicker:'К'};const np=s.papers.length;showPaper(o,true);CK(o.achs&&o.achs.some(a=>a.id===a0.id)&&s.achNew.length===0,'ближайшая газета забирает достижения');
  CK(/p-ach/.test(paperHTML(o,s))&&paperHTML(o,s).indexOf(a0.name)>0&&s.papers[s.papers.length-1].achs,'в газете — заметка о достижении; хранится в архиве');
  CK(!/p-ach/.test(paperHTML({title:'Б',text:'т'},s)),'без достижений заметки нет');try{closePaper();}catch(_){}
  // 3.6: доска вызовов — совет помощника
  const co0=chalOffers;chalOffers=()=>[{id:'c1',title:'Пари: гонка',stake:500,C:{x:null}}];s.chal=null;s.ui.bt0=null;
  const b1=boardTip(s);CK(b1&&b1.id==='c1','есть кого вызвать — совет есть');const A=adviceList(s);CK(A.some(x=>(/вызвать на пари/.test(x.text)&&x.btn==='К доске вызовов')||(/Новый вызов/.test(x.text)&&x.btn==='Бросить вызов')),'помощник: «Соперника можно вызвать на пари» с кнопкой');
  const tip=A.find(x=>/вызвать на пари|Новый вызов/.test(x.text));/* 0.80 (8.9): новый вызов — делом «Бросить вызов» вместо общего совета */CK(tip.run()==='sec-board'&&tab==='log','кнопка ведёт к доске вызовов');s.chal=null;tab='plant';
  s.ui.bt0=mi(s)-3;CK(boardTip(s)===null,'через три месяца совет молчит');s.ui.bt0=mi(s)-12;CK(boardTip(s)!==null,'через год напоминает снова');
  s.chal={acc:1};CK(boardTip(s)===null,'пари уже принято — совета нет');s.chal=null;chalOffers=()=>[];CK(boardTip(s)===null,'некого вызывать — совета нет');chalOffers=co0;}
// ===== шаг 6 (ТЗ, раздел 6): оснащение служб после 1930 года =====
{seed(61);BOTS_OFF=true;newGame('ford','us','Форд Мотор','normal','Модель V');run(2);G.pending=[];const s=G;
  // завод: 22 ступени вместо 17, у новых — год и источник
  const lv=Object.values(TECH).reduce((a,t)=>a+t.lv.length,0);CK(lv===29&&TECH_ORDER.length===Object.keys(TECH).length&&TECH_ORDER.every(k=>TECH[k]),'у завода 29 ступеней технологий (0.61 — 22; игра до 2000 года — роботы, бережливое производство, ЭВМ, кружки качества), все — в списке');
  CK(TECH.carb.lv[0].y===1927&&TECH.bigpress.lv[0].y===1935&&TECH.auto.lv[0].y===1951&&TECH.auto.lv[1].y===1955&&TECH.qc.lv[3].y===1950,'годы: твёрдый сплав 1927, большие прессы 1935, автоматические линии 1951, программные станки 1955, статистический контроль 1950');
  CK(['carb','bigpress','auto'].every(k=>TECH[k].desc.length>60&&TECH[k].lv.every(l=>l.hist&&l.F>0)),'у каждой — описание, цена и «кто первый в истории»');
  s.y=1957;s.m=0;s.tech={tools:4,elec:2,parts:1,line:2,school:1,qc:3,foundry:1,press:1,paint:1,credit:1};const h0=techMul(s,'hrs'),d0=defectRate(s);
  CK(techNext(s,'carb')&&techCost(s,'carb')>0&&techNext(s,'auto').y===1951&&techNext(s,'qc').def===0.008,'в 1957 году новые ступени предлагаются');
  s.tech.carb=1;s.tech.bigpress=1;s.tech.auto=2;s.tech.qc=4;const h1=techMul(s,'hrs');
  CK(h1<h0*0.72&&h1>h0*0.6&&defectRate(s)<d0&&techMul(s,'cap')>1,'все новые ступени: часов на машину на '+Math.round((1-h1/h0)*100)+' % меньше, брак '+d0+' → '+defectRate(s));
  CK(techLv(s,'line')===2,'конвейер остаётся второй ступенью линии (проверки «line===2» целы)');
  CK(Math.abs(retoolTechK(s)-1.2*1.2)<1e-9,'переналадка под новую модель: большие прессы ×1,2, программные станки ×1,2');s.tech.auto=1;CK(Math.abs(retoolTechK(s)-1.2*1.5)<1e-9,'только автоматические линии — ×1,5: гибкости нет');s.tech.auto=0;s.tech.bigpress=0;CK(retoolTechK(s)===1,'без новых ступеней — как было');s.tech.auto=2;s.tech.bigpress=1;
  const L=innovLedger();CK(L.some(x=>x.key==='tech:auto:1'&&x.cos.includes('Ford'))&&L.some(x=>x.key==='tech:bigpress:1'&&x.cos.includes('General Motors')),'первенства истории: автоматические линии — Ford, цельная крыша — General Motors');
  // КБ: 15-я ступень и оснащение
  CK(RD_MAX===17&&RD_LV[15]==='Технический центр'&&RD_Y[15]===1956&&RD_LV.length===18&&RD_Y[16]===1965&&RD_Y[17]===1982,'КБ: 15-я ступень — «Технический центр», 1956 год');
  CK(Math.abs(rdBizShare(14)-0.015)<1e-9&&Math.abs(rdBizShare(15)-0.025)<1e-9&&Math.abs(rdBizShare(7)-0.015*Math.pow(6/13,1.5))<1e-9,'содержание: прежние ступени — как были (до 1,5 % выручки), 15-я — 2,5 %');
  s.world.my.r12=2e9;s.rd.lvl=14;const u14=rdUpkeepAt(s,14),u15=rdUpkeepAt(s,15);CK(u15>u14*1.6&&Math.abs(u15-2e9*0.025/12)<1,'при выручке $2 млрд в год: 14-я ступень '+u14+' в месяц, 15-я — '+u15);
  s.y=1950;CK(rdAhead(s,15)===6&&rdUpCost(s)>u15*6,'раньше 1956 года 15-я ступень дороже (опережение истории)');s.y=1957;
  const cr=KIT_BY.crash,ex=KIT_BY.express;CK(cr&&cr.g==='kb'&&cr.y===1934&&ex&&ex.g==='team'&&ex.y===1955,'оснащение: испытания ударом о барьер (КБ, 1934), скоростной транспортёр (команда, 1955)');
  CK(kitUp(s,cr)===Math.round(2e9*0.001/12)&&kitUp(s,ex)===Math.round(2e9*0.0005/12)&&kitUp(s,KIT_BY.dyno)===Math.round(KIT_BY.dyno.up*cpi(s)),'содержание нового оснащения — от оборота; прежнее — как было');
  s.kit={};const sg0=kitCarSig(s);s.kit.crash=1;CK(kitCarSig(s)!==sg0&&kitK(s,'rel')>1&&kitRdK(s,{ck:'c'})>1.1,'испытания ударом: машины чуть надёжнее, проекты рам быстрее');
  // авиация: опытные работы 1930–1952
  CK(AIR_TECH.length===19&&AIR_TECH.filter(T=>T.y>=1930).length===11,'у авиацеха 19 опытных работ (было 8), одиннадцать — 1930–1952 годов');
  const AP={};[AIR_ENG,AIR_FRAME,AIR_GEAR,AIR_PROP].forEach(A=>A.forEach(x=>AP[x.id]=x));
  CK(AIR_TECH.filter(T=>T.y>=1930).every(T=>T.unl.every(id=>AP[id]&&Math.abs(Math.floor(AP[id].y)-Math.floor(T.y))<=0)),'каждая работа открывает деталь каталога того же года');
  CK(AIR_TECH.every(T=>T.who&&T.note&&T.c>0&&T.mo>0),'у каждой — автор, пояснение, цена и срок');
  // мотоциклы: четыре ступени
  CK(MSHOP_MAX===4&&MSHOP3.y===1946&&MSHOP4.y===1960,'мотоциклы: четыре ступени, новые — 1946 и 1960 годов');
  s.lines={car:1,moto:2};s.rd.lvl=1;s.y=1946-techEarly(s)-1;CK(mshopNext(s)===0,'раньше срока третьей ступени ещё нет');s.y=1946;CK(mshopNext(s)===3&&mshopCost(s)>0,'с 1946 года — «Штамповка рам и кузовов»');
  CK(Math.abs(motoHrsK(s)-MSHOP2.hrs)<1e-9&&Math.abs(motoCxK(s)-MSHOP2.cx)<1e-9,'вторая ступень считает как раньше');
  s.cash=1e9;s.mshopB=null;CK(mshopStart(s)&&s.mshopB.lv===3,'стройка третьей ступени пошла');s.mshopB.left=1;motoTick(s);
  CK(motoLv(s)===3&&Math.abs(motoHrsK(s)-0.7*0.85)<1e-9&&Math.abs(motoCxK(s)-0.8*0.9)<1e-9,'готово: часов на мотоцикл — 0,7 × 0,85, места — 0,8 × 0,9');
  s.lines.moto=1;CK(motoHrsK(s)===1&&motoCxK(s)===1,'первая ступень — без скидки');s.lines.moto=4;CK(mshopNext(s)===0&&motoHrsK(s)<0.5,'четвёртая — последняя');
  const mE=motoEquipHTML(s);CK(/4\\/4/.test(mE)&&/Всё поставлено/.test(mE),'карточка: «4/4 · всё поставлено»');s.lines.moto=2;s.y=1950;CK(/2\\/4/.test(motoEquipHTML(s))&&/Штамповка рам и кузовов/.test(motoEquipHTML(s)),'карточка на второй ступени предлагает третью');}
// ===== шаг 7 (ТЗ 4.4, 7.2, 7.3): календарь, «Формула-1», формульная и рекордная машины, мотогонки, трассы =====
{seed(71);BOTS_OFF=true;newGame('ford','us','Форд Мотор','normal','Модель V');run(2);G.pending=[];const s=G,R=(id,y)=>RACES.find(r=>r.id===id&&r.y===y);
  // календарь: чемпионат мира полный и называется «Формула-1»
  CK(/Формулы-1/.test(CHAMPS.wc.name())&&CHAMPS.wc.short==='Ф-1'&&/Формулы-1/.test(CHAMPS.wc.title(1955)),'чемпионат мира назван «Формула-1»');
  const N={1950:7,1951:8,1952:8,1953:9,1954:9,1955:7,1956:8,1957:8,1958:11,1959:9,1960:10};
  // в игре нет Гран-при 1955–1960 годов, отменённых или шедших под другим именем; сверяем число этапов с историей там, где календарь игры полон
  const cnt=y=>WC_IDS[y].filter(id=>R(id,y)).length;CK(cnt(1958)===11&&cnt(1953)===9&&cnt(1954)===9&&cnt(1951)===8,'этапов чемпионата: 1951 — 8, 1953 — 9, 1954 — 9, 1958 — 11, как в истории');
  CK(Object.keys(N).every(y=>cnt(+y)>=N[y]-2&&cnt(+y)<=N[y]),'остальные годы — не больше, чем в истории, и не меньше чем на два этапа: '+Object.keys(N).map(y=>y.slice(2)+':'+cnt(+y)+'/'+N[y]).join(' '));
  CK(R('argp',1953)&&R('argp',1953).m===0&&R('argp',1960).m===1&&!R('argp',1959)&&R('esgp',1951)&&R('esgp',1954)&&!R('esgp',1952)&&R('ptgp',1958)&&R('ptgp',1960)&&R('magp',1958)&&!R('magp',1959)&&R('usgp',1959).m===11&&R('usgp',1960).m===10,'Аргентина 1953–1958 и 1960, Испания 1951 и 1954, Португалия 1958–1960, Марокко 1958, США 1959 и 1960');
  CK(['argp','esgp','ptgp','magp','usgp'].every(id=>RACES.filter(r=>r.id===id).every(r=>r.major&&WC_IDS[r.y].includes(id)&&GP_IDS.includes(id))),'все новые этапы — в зачёте чемпионата и большие');
  CK(WC_IDS[1958].includes('indy')&&/Индианаполис 500/.test(CHAMPS.wc.rules)&&/формульная машина/.test(CHAMPS.wc.rules),'«Индианаполис 500» в зачёте до 1960 года; в правилах сказано про формульную машину');
  // предел двенадцати гонок: проходные уходят, легендарные остаются
  let okCap=true,drop=0;for(let y=1930;y<=1960;y++){const L=RACES.filter(r=>r.y===y),maj=L.filter(r=>r.major).length;if(L.length>Math.max(12,maj)&&L.some(r=>!r.major&&R60_DROP.includes(r.id)&&!(r.id==='acerbo'&&y===1957)))okCap=false;}
  CK(okCap,'в плотный год проходных гонок сверх двенадцати нет');
  CK(['lemans','indy','monaco','targa','mcrally'].every(id=>RACES.filter(r=>r.id===id&&r.y>=1949).length>=7)&&RACES.filter(r=>r.id==='mille'&&r.y>=1947).length>=10,'Ле-Ман, Индианаполис, Монако, Тарга Флорио, Монте-Карло, «Тысяча миль» — на месте');
  CK(R('acerbo',1957)&&WC_IDS[1957].includes('acerbo'),'Пескара 1957 года (этап чемпионата) не убрана');
  // мотогонки вернулись
  /* 0.80 (8.24, блок 7): мотогонки — отдельно от Гран-при, со своими датами и классами (02h-moto80-data.js) */const M=MRACES80.filter(r=>r.y>=1949&&r.y<=1960&&r.s==='wc');CK(M.length>=24&&[1949,1952,1955,1958,1960].every(y=>M.some(r=>r.y===y)),'мотоциклетный зачёт в 1949–1960 годах есть каждый год ('+M.length+' этапов чемпионата мира)');
  CK(!raceMoto(R('begp',1955))&&MRACES80.some(r=>r.y===1955&&r.c==='be')&&MRACES80.some(r=>r.y===1949&&r.c==='ch'),'0.80: мотоэтапы Бельгии и Швейцарии — свои гонки, а не зачёт на Гран-при');
  const rr=raceRule(R('begp',1955));CK(rr.cars===4&&!rr.motos&&raceRule(R('bgp',1955)).motos===0,'заявка: четыре машины; мотоциклы — на своих мотогонках (0.80)');
  // трассы пятидесятых — разные
  const tc=id=>trackCfg(R(id,1958)||R(id,1954)),sig=id=>{const c=tc(id);return [c.curvy,c.hilly,c.len,c.width||0].join('/');},ids=['bgp','nlgp','begp','gpacf','swissgp','esgp','ptgp','magp','argp'];
  CK(new Set(ids.map(sig)).size===ids.length,'у девяти трасс девять разных характеров: '+ids.map(id=>id+' '+sig(id)).join(', '));
  CK(tc('bgp').hilly<0.05&&tc('begp').hilly>0.6&&tc('gpacf').curvy<0.2&&tc('swissgp').curvy>0.7,'Сильверстоун плоский, Спа холмистая, Реймс — прямые, Бремгартен — повороты');
  CK(trackCfg(R('bgp',1955)).width!==trackCfg(R('bgp',1956)).width&&trackCfg(R('usgp',1959)).hilly<trackCfg(R('usgp',1960)).hilly,'Эйнтри не как Сильверстоун, Риверсайд не как Себринг');
  CK(trackCfg(R('gpacf',1934)).curvy===0.6,'довоенные Гран-при не тронуты');
  // формульная машина
  CK(formulaAt(1933)===null&&formulaAt(1934).id==='f34'&&formulaAt(1946).id==='f38'&&formulaAt(1950).id==='f47'&&formulaAt(1960).id==='f54','формулы: 1934, 1938, 1947, 1954');
  CK(formulaNext(1932).id==='f34'&&formulaNext(1931)===null&&formulaNext(1952).id==='f54','новая формула известна за два года');
  s.y=1950;s.m=2;const gp=R('bgp',1950),md=s.models[0];CK(formulaRace(gp)&&!formulaRace(R('indy',1950))&&!formulaRace(R('lemans',1950))&&!formulaRace(R('gpacf',1925)),'формульные гонки — Гран-при с 1934 года; Индианаполис и Ле-Ман — нет');
  s.rdept=1;CK(!formulaOk(s,gp,md)&&!prepAllowed(3,s,gp,md)&&!prepAllowed(2,s,gp,md)&&formulaNeed(s,gp),'без формульной машины в Гран-при автомобиль не допускают вовсе (0.74: в формуле — только формульные)');
  CK(formPreview(s,'f47').why!=='','без заводской команды проект не начать: '+formPreview(s,'f47').why);
  s.rdept=2;s.cash=1e9;s.rd.lvl=8;s.rd.projs=[];md.status='prod';const P=formPreview(s,'f47');CK(P&&!P.why&&P.cost>0&&P.mo>=1,'с командой — можно: '+P.cost+', '+P.mo+' мес.');
  CK(formStart(s,'f47')&&formBusy(s,'f47')&&!formStart(s,'f47'),'проект пошёл в КБ; второй такой же начать нельзя');
  const card=formulaCardHTML(s);CK(/id="sec-formula"/.test(card)&&/строится/.test(card)&&/Формула-1/.test(card),'карточка в «Гонках»: строится');
  const pj=formBusy(s,'f47');s.rd.projs=[];formDone(s,pj);s.pending=[];CK(s.formula&&s.formula.f47&&formulaCar(s)&&formulaOk(s,gp,md)&&prepAllowed(3,s,gp,md),'проект готов — на Гран-при открыта «Формульная машина»');
  CK(!prepAllowed(3,s,R('lemans',1950),md)&&(typeof ser81!=='function'||prepAllowed(3,s,R('indy',1950),md)),'в Ле-Мане её нет; на «Инди» 1950 — есть: формула 1947 года проходит по правилам AAA (0.81 · трассы, 81.Т10: «как было на самом деле»)');
  const a2=carStats(md,2,1950),a3=carStats(md,3,1950);CK(a3.vmax>a2.vmax&&a3.kg<a2.kg&&a3.hp>a2.hp,'формульная быстрее и легче заводского гоночного кузова: '+Math.round(a2.vmax*3.6)+' → '+Math.round(a3.vmax*3.6)+' км/ч, '+Math.round(a2.kg)+' → '+Math.round(a3.kg)+' кг');
  CK(PREP.length===4&&PREP[3].cost>PREP[2].cost&&prepOf(md,3).name==='Формульная машина','подготовка стоит дороже заводской');
  s.y=1954;s.m=0;s.pending=[];formulaTick(s);CK(s.pending.some(e=>/Новая формула Гран-при/.test(e.title))&&!formulaCar(s)&&!formulaOk(s,R('bgp',1954),md),'1954 год: новая формула, прежняя машина не допускается, газета сказала');s.pending=[];
  const tip=formulaTip(s);CK(tip&&tip.F.id==='f54'&&formulaRace(tip.rc),'помощник: впереди Гран-при, а машины нет');CK(!adviceList(s).some(x=>/^Впереди «/.test(x.text)),'0.81 (81.46, решение автора 14.12 «Если не на чем ехать, не надо напоминать»): совета «впереди Гран-при, а формульной машины нет» в «Делах» нет');
  // рекордная машина: два авиамотора и кузов-капля
  CK(REC_ENG.ae2&&REC_ENG.ae2.y===1937&&REC_BODY.full&&REC_BODY.full.y===1938,'рекордный образец: «Два авиамотора» (1937) и «Кузов-капля с закрытыми колёсами» (1938)');
  s.y=1936;CK(recOptOk(s,'eng','ae2')!==''&&recOptOk(s,'body','full')!=='','раньше срока вариантов нет');
  const fs=require('fs'),G0=G;G=migrate(require(__dirname+'/saves.js').read('ford-1944-bot'));G.air={lv:1,tech:{},models:[],rd:[]};G.y=1938;
  const x1=recBuild(G,{eng:'ae',body:'stream'}),x2=recBuild(G,{eng:'ae2',body:'stream'}),x3=recBuild(G,{eng:'ae2',body:'full'}),w=recHist('lsr',1938.99)[1];
  CK(x2.hp===2*x1.hp&&x2.v>x1.v&&x3.v>x2.v&&x2.kg>x1.kg,'два авиамотора — вдвое больше сил и больше скорость; кузов-капля ещё быстрее');
  CK(Math.abs(x2.v-w)/w<0.06&&x3.v>w&&x3.v<w*1.2,'по мерке истории: два мотора с обтекаемым кузовом — '+x2.v+' км/ч, с кузовом-каплей — '+x3.v+' при рекорде '+w);
  G.y=1947;const x4=recBuild(G,{eng:'ae2',body:'full'});CK(x4.v>600&&x4.v<950,'1947 год: больше 600 км/ч берёт только такая машина ('+x4.v+')');
  const one=recBuild(G,{eng:'one',body:'full'});CK(one.v<recHist('lsr',1947.99)[1],'своим мотором рекорд 1947 года не взять: '+one.v+' км/ч');G=G0;}
// ===== шаг 8 (ТЗ, раздел 8): свой узел рисуется по историческому — свой «Средний танк» не грузовик =====
{seed(81);BOTS_OFF=true;newGame('ford','us','Форд Мотор','normal','Модель V');run(2);G.pending=[];const s=G;s.y=1941;s.m=0;s.rd.lvl=10;s.xp=s.xp||{};
  const mk=(b,extra)=>Object.assign({id:900+Math.floor(Math.random()*90),name:'Проба',e:s.models[0].e,g:s.models[0].g,c:s.models[0].c,k:s.models[0].k,w:s.models[0].w,t:'t0',b,status:'prod',paint:'#555',eq:[]},extra||{});
  const tank=mk('b39'),sp0=modelSpec(tank,0,1941,{}),k0=workKind60(sp0);CK(k0==='mtank','исторический «Средний танк» — рисунок танка');
  // свой кузов на основе танка: у него свой номер
  const x0=byId(BODIES,'b39'),own=Object.assign({},x0,{id:'ownb901',own:1,base:'b39',name:'Форд Мотор: танк №1',k:'b'});OWN_MAP[own.id]=own;OWN_ARR[own.id]=BODIES;
  CK(byId(BODIES,'ownb901')===own&&bodyRoot('ownb901')==='b39'&&bodyRoot('b39')==='b39'&&bodyRoot('b3')==='b3','корень своего узла — исторический узел');
  const own2=Object.assign({},own,{id:'ownb902',base:'ownb901',name:'танк №2'});OWN_MAP[own2.id]=own2;OWN_ARR[own2.id]=BODIES;CK(bodyRoot('ownb902')==='b39','корень находится и через две доработки');
  const t2=mk('ownb902'),sp=modelSpec(t2,0,1941,{});CK(workKind60(sp)==='mtank'&&sp.key!==undefined,'свой «Средний танк» в трёхмерном виде — танк, а не грузовик: '+workKind60(sp));
  CK(carStyle(t2,0,1941,true)===carStyle(tank,0,1941,true),'стиль своего кузова — как у исторического');
  const svg=carSVG60(t2,{}),svg0=carSVG60(tank,{});CK(svg&&svg0&&svg.length>500,'плоский рисунок своего танка есть (раньше — пусто, и рисовался грузовик)');
  const x35=byId(BODIES,'b35'),r1=Object.assign({},x35,{id:'ownb903',own:1,base:'b35',k:'b'});OWN_MAP[r1.id]=r1;OWN_ARR[r1.id]=BODIES;CK(carStyle(mk('ownb903'),0,1950,true)==='sport'&&workKind60(modelSpec(mk('ownb903'),0,1950,{}))==='roadster','свой родстер — родстер');
  // доработка видна: свой закрытый кузов, заметно обтекаемее исторического, рисуется обтекаемым
  const sedId=BODIES.find(x=>!x.own&&!x.truck&&!x.moto&&x.y<=1930&&carStyle(mk(x.id),0,1933,true)==='sedan').id,xs=byId(BODIES,sedId);
  const sa=Object.assign({},xs,{id:'ownb904',own:1,base:sedId,k:'b',cd:xs.cd*0.9}),sb=Object.assign({},xs,{id:'ownb905',own:1,base:sedId,k:'b',cd:xs.cd*0.97});[sa,sb].forEach(x=>{OWN_MAP[x.id]=x;OWN_ARR[x.id]=BODIES;});
  const pa=modelSpec(mk('ownb904'),0,1933,{}),pb=modelSpec(mk('ownb905'),0,1933,{}),p0=modelSpec(mk(sedId),0,1933,{});
  CK(pa.aero===1&&workKind60(pa)==='stream'&&pa.key!==p0.key,'свой седан на 10 % обтекаемее исторического — рисуется обтекаемым');
  CK(!pb.aero&&workKind60(pb)===''&&!p0.aero,'на 3 % — облик прежний; исторический кузов не меняется');
  CK(!modelSpec(mk('ownb904'),2,1933,{}).aero,'гоночная подготовка — свой облик, без подмены');delete OWN_MAP.ownb904;delete OWN_MAP.ownb905;
  // танк не предлагается основой легкового кузова
  const B=ownBaseList(s,'b',false),kinds=new Set(B.map(x=>bodyKind(x)));const GR=ownBaseGroups(s,'b',false);
  CK(GR.length>=2&&GR.every(g=>g.n),'основы кузова разложены по видам техники ('+GR.map(g=>g.n).join(', ').slice(0,90)+')');
  ownDraftInit(s,'b',false);const b0=byId(BODIES,ownBestId(s,'b',false));CK(ownDraft.base===null&&b0&&!['ltank','mtank','armored','crawler','tractor'].includes(bodyKind(b0)),'0.80: основу выбирает игрок; пометка «лучший» — не танк и не трактор: '+(b0&&b0.name));
  delete OWN_MAP.ownb901;delete OWN_MAP.ownb902;delete OWN_MAP.ownb903;}
// ===== концерны (решение автора 6 декабря): марка — в зачёт концерна с года вступления; независимая марка — отдельный игрок =====
{const C=HIST_ERA_DATA.co,E=HIST_ERA_DATA.best;
  CK(E.scale.n==='General Motors'&&E.market.n==='General Motors'&&E.capital.n==='General Motors'&&E.brand.n==='General Motors','рекорды эпохи по масштабу, рынку, капиталу и бренду держит концерн General Motors');
  CK(C['General Motors'][7]===1908&&C.Buick[8]===1908&&C.Oldsmobile[8]===1908&&C.Cadillac[8]===1909&&C.Chevrolet[7]===1911&&C.Chevrolet[8]===1918,'марка идёт в зачёт концерна с года вступления: Buick и Oldsmobile — 1908, Cadillac — 1909, Chevrolet — 1918');
  CK(C.Opel[8]===1930&&C.Vauxhall[8]===1924&&concernKey('Opel',1930.5)==='Opel'&&concernKey('Opel',1931)==='General Motors'&&/Opel — с 1931/.test(concernNote('General Motors')),'Vauxhall — с 1925 года; Opel — с 1931-го, когда фирма перешла к концерну целиком (80 % в 1929 году — только доля)');
  CK(!C.Lincoln&&!C.Mercury&&C.Ford[0]>3.4e9,'Lincoln и Mercury — в зачёте Ford');
  CK(C['Auto Union'][7]===1932&&C.Horch[8]===1932&&C.BMC[7]===1952&&C.Austin[8]===1952&&C.Morris[8]===1952&&C['American Motors'][7]===1954&&C['Studebaker-Packard'][7]===1954,'Auto Union — 1932, BMC — 1952, American Motors и Studebaker-Packard — 1954');
  CK(C.Cadillac[0]>0&&C.Cadillac[6]>=2&&C['General Motors'][6]>=5,'сделанное Cadillac до 1909 года осталось за Cadillac');
  CK(concernKey('Cadillac',1909.4)==='Cadillac'&&concernKey('Cadillac',1909.6)==='General Motors'&&concernKey('Renault',1950)==='Renault'&&concernKey('Buick',1908.5)==='Buick'&&concernKey('Buick',1908.8)==='General Motors','чей зачёт — по дню вступления');
  const T=histInnovTop(1895,1960),g=n=>(T.find(o=>o.n.indexOf(n)===0)||{v:0}).v;
  CK(g('General Motors')===14&&g('Oldsmobile')===1&&g('Cadillac')===2&&g('Buick')===1,'изобретения: до вступления — за маркой (Oldsmobile 1901, Cadillac 1903 и 1908, Buick 1904), у концерна — 14');
  CK(g('Daimler-Benz')===15&&g('Benz & Cie.')===4&&g('Curtiss')===9&&g('Wright')===3&&g('Dodge Brothers')===2,'Benz до слияния 1926 года, Curtiss и Wright до 1929-го, Dodge до 1928-го — отдельно');
  CK(/концерн: Buick — с 1908, Oldsmobile — с 1908, Cadillac — с 1909/.test(concernNote('General Motors'))&&concernNote('Renault')==='','подпись концерна: кто и с какого года');
  // живая партия
  seed(91);BOTS_OFF=true;newGame('custom','fr','Проба','normal','М');run(2);G.pending=[];let s=G;
  CK(s.world.v===4,'мир новой партии — версии 4');CA_S=null;
  CK(concernLive(s,'Cadillac',1915)==='General Motors'&&concernLive(s,'Cadillac',1905)==='Cadillac','никто не мешает — Cadillac с 1909 года в General Motors');
  CA_S=null;s.bots={Buick:{n:'Buick',c:'us'}};CK(concernLive(s,'Cadillac',1915)==='Cadillac'&&concernLive(s,'Buick',1915)==='Buick','Buick — живой соперник: концерна по истории нет, Cadillac остаётся отдельным игроком');
  CA_S=null;s.bots={Cadillac:{n:'Cadillac',c:'us'}};CK(concernLive(s,'Cadillac',1915)==='Cadillac'&&concernLive(s,'Oldsmobile',1915)==='General Motors','Cadillac — живой соперник: он сам по себе, остальные — в концерне');
  CA_S=null;s.bots={};s.botAcq={Oldsmobile:'Renault'};CK(concernLive(s,'Oldsmobile',1915)==='Oldsmobile','марку купил соперник — история её не поглощает');s.botAcq=null;CA_S=null;
  newGame('ford','us','Форд Мотор','normal','М');run(2);G.pending=[];s=G;CA_S=null;
  CK(concernLive(s,'Lincoln',1930)==='Lincoln'&&concernLive(s,'Cadillac',1930)==='General Motors','вы — Форд: Lincoln остаётся отдельной маркой, пока вы его не купите');
  // сохранение до 0.61: марки концерна лежат порознь
  const W=s.world;W.v=3;W.since=(1903-1895)*12;s.y=1930;s.m=0;W.co={Chevrolet:{hp:1000,rev:5000,sport:0,firsts:0,r12:400,cu:{us:100},c:'us'},Renault:{hp:10,rev:20,sport:0,firsts:0,r12:5,cu:{fr:3},c:'fr'}};
  W.sn={1915:{t:[0,0,0,0,0],me:[0,0,0,0,0],co:{Chevrolet:[50,200,0,0,5]}},1925:{t:[0,0,0,0,0],me:[0,0,0,0,0],co:{Chevrolet:[600,3000,0,0,60]}}};
  CA_S=null;concernMigrate(s,W);const gm=W.co['General Motors'],ch=W.co.Chevrolet;
  CK(gm&&gm.hp>900&&gm.hp<1000&&ch&&ch.hp>0&&ch.hp<100&&Math.abs(gm.hp+ch.hp-1000)<1e-6&&gm.r12===400&&ch.r12===0,'старое сохранение: выпуск Chevrolet после 1918 года переходит концерну, до — остаётся за маркой ('+(gm&&Math.round(gm.hp))+' и '+(ch&&Math.round(ch.hp))+')');
  CK(W.sn[1915].co.Chevrolet[0]===50&&!W.sn[1915].co['General Motors']&&W.sn[1925].co['General Motors'][0]>450&&W.sn[1925].co.Chevrolet[0]<150,'снимки прошлых лет поделены так же; 1915 год — весь за Chevrolet');
  CK(W.co.Renault.hp===10,'независимых марок правка не касается');
  // таблица «Где вы сейчас»: рекорд — концерна, с подписью
  s.pending=[];s.ui=s.ui||{};s.ui.now='scale';W.v=4;const H=nowCard(s).replace(/<[^>]+>/g,' ');CK(/Ford, 1914–1923/.test(H)&&/лучшее десятилетие настоящей марки/.test(H),'0.83 (83.42): в таблице рекорд — Ford, 1914–1923, доля мира');
  const t=legacyTable(s);CK(t.rows.some(r=>r.n==='General Motors')&&!t.rows.some(r=>r.n==='Mercury'||r.n==='Lincoln'),'в ряду марок истории — концерн General Motors; Lincoln и Mercury отдельно не стоят');}
// ===== решения автора 6 декабря: совместно считается только поглощение; выбывшего соперника заменяет сильнейшая свободная марка =====
{seed(95);BOTS_OFF=false;newGame('custom','fr','Проба','normal','М');run(3);G.pending=[];const s=G,W=s.world;
  // А. доля — не поглощение
  const iO=COMPS.us.findIndex(cp=>!cp.imp&&cp.n==='Oldsmobile'),xO=s.comps.us[iO];s.hold=s.hold||[];const h={c:'us',i:iO,n:'Oldsmobile',mode:'sub',st:0.51,t:mi(s)};s.hold.push(h);
  CK(!heldByMe(s,'us',iO)&&ctrlByMe(s,'us',iO),'контрольный пакет 51 % — это доля: в ваш зачёт марка не идёт, но она под вашим контролем');
  CA_S=null;CK(concernLive(s,'Oldsmobile',1915)==='Oldsmobile','марку с вашим контрольным пакетом история не поглощает — она отдельный игрок');
  let my0=W.my.hp,co0=(W.co.Oldsmobile||{hp:0}).hp;xO.lg={people:100};xO.last=100;worldMonth(s,s.last);
  const dO=100*hpTyp('people',yf(s));CK(Math.abs((W.co.Oldsmobile||{hp:0}).hp-co0-dO)<1e-6,'её продажи остаются в её зачёте');
  h.st=1;CK(heldByMe(s,'us',iO),'вся марка ваша — это поглощение');my0=W.my.hp;co0=W.co.Oldsmobile.hp;xO.lg={people:100};xO.last=100;worldMonth(s,s.last);
  CK(W.my.hp>my0&&W.co.Oldsmobile.hp===co0,'после поглощения её продажи идут в ваш зачёт');s.hold.pop();CA_S=null;
  // Б. выбывший соперник
  const alive=()=>Object.values(s.bots).filter(B=>!B.gone);const n0=alive().length;CK(n0>=10&&n0===Object.keys(s.bots).length&&s.bots.Buick&&s.bots.Buick.dead&&!s.bots.Buick.gone&&!botLost(s,s.bots.Buick,botCp(s,s.bots.Buick)),'соперников — '+n0+'; марка, которая ещё не родилась (Buick в 1895 году), ждёт, а не выбывает');
  const B0=s.bots.Peugeot||alive()[0],X0=botCp(s,B0);CK(!botLost(s,B0,X0),'живая марка не проиграла');
  const F0=botFree(s);CK(F0.length>3&&F0.every((x,i)=>i===0||F0[i-1].rev>=x.rev)&&F0.every(x=>!s.bots[x.cp.n]&&!pkIs(x.cp,s)&&compAlive(x.cp,s)),'свободные марки: живые, без игрока, по убыванию силы ('+F0.slice(0,3).map(x=>x.cp.n).join(', ')+'…)');
  s.dead=s.dead||{};s.dead[X0.cp.fk||X0.cp.n]=mi(s)-1;CK(botLost(s,B0,X0),'марка разорилась — соперник проиграл');
  const best=botFree(s)[0].cp.n;s.pending=[];step();s.pending=[];
  CK(B0.gone===1&&B0.dead===1&&B0.heir===best&&s.bots[best]&&s.bots[best].after===B0.n&&!s.bots[best].dead,'компьютер взял сильнейшую свободную марку: вместо «'+B0.n+'» — «'+best+'»');
  CK(alive().length===n0,'живых соперников столько же, сколько было');
  CK((s.last.riv||[]).some(x=>/новый живой соперник/.test(x.t))||s.log.some(l=>/Его место заняла/.test(l.t||l.txt||'')),'об этом сказано в ходе соперников');
  CK(!botFree(s).some(x=>x.cp.n===B0.n||x.cp.n===best),'выбывшую марку и новую марку соперника второй раз не берут');
  CA_S=null;CK(concernAlive(s)[best]===1&&!concernAlive(s)[B0.n],'для счёта концернов живой считается новая марка, выбывшая — нет');
  s.pending=[];step();s.pending=[];CK(alive().length===n0&&s.bots[best].r12>=0,'следующий месяц: новый соперник ходит, лишних замен нет');
  // перерыв в выпуске — не проигрыш; конец марки по истории — проигрыш
  let gap=null,end=null;for(const c in COMPS)COMPS[c].forEach((cp,i)=>{if(cp.imp)return;for(let y=1912;y<=1952&&!(gap&&end);y++){const z={y,m:6,country:'fr',dead:{}},v=compVol(cp,z);if(v>0||y<=cp.since)continue;
      let fut=0;for(let k=y+1;k<=END_Y;k++)fut+=compVol(cp,{y:k,m:6,country:'fr',dead:{}});if(fut>0&&!gap)gap={cp,i,c,y};if(!fut&&!end)end={cp,i,c,y};}});
  if(gap){const sv=[s.y,s.m,s.dead];s.y=gap.y;s.m=6;s.dead={};CK(!botLost(s,{n:gap.cp.n,c:gap.c},{cp:gap.cp,i:gap.i}),'перерыв в выпуске («'+gap.cp.n+'», '+gap.y+') — не проигрыш');[s.y,s.m,s.dead]=sv;}else CK(true,'перерывов в таблицах нет');
  if(end){const sv=[s.y,s.m,s.dead];s.y=end.y;s.m=6;s.dead={};CK(botLost(s,{n:end.cp.n,c:end.c},{cp:end.cp,i:end.i}),'марка кончилась по истории («'+end.cp.n+'», '+end.y+') — проигрыш');[s.y,s.m,s.dead]=sv;}
  BOTS_OFF=true;}
/* ================= правки 6 декабря 2026 (вторая часть): война → мир, суд, полёт, авиацех, дилеры ================= */
{seed(23);BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1944});const s=G;run(4);s.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(s)-3;}});
  s.models.push({...s.models[0],...rivalDesign('middle',1940),id:901,name:'Легковая',status:'prod',stock:0,made:0,lastMade:0,lastSold:0,vol:0,backlog:0,soldBy:{},launched:mi(s)-3});s.cash=5e8;s.cap=Math.max(s.cap,4000);s.w2sh=0.5;s.military=true;s.shifts=2;s.staffAuto=true;run(4);
  const L=s.last,W=s.world,M=W.my;CK(L.milCap>0&&L.milFee>0&&L.milMat>0,'военный заказ идёт: '+L.milCap+' мест, вознаграждение '+Math.round(L.milFee));
  // оборот для бюро — без издержек армии
  CK(M.m12>0&&bizRev(s)<M.r12&&Math.abs(bizRev(s)-(M.r12-M.m12))<1,'оборот для КБ — без издержек военного заказа: '+Math.round(bizRev(s))+' из '+Math.round(M.r12));
  {const r0=M.r12,m0=M.m12;M.r12=6e10;M.m12=5.6e10;const a=rdUpkeepAt(s,14);M.m12=0;const b=rdUpkeepAt(s,14);M.r12=r0;M.m12=m0;CK(b>a*5&&a>0,'КБ 14-го уровня при военном обороте 56 млрд: '+Math.round(a)+' в месяц вместо '+Math.round(b));}
  CK(admParts(s).made===Math.max(0,L.made-L.milCap),'контора считает выпуск без военной продукции: '+admParts(s).made+' из '+L.made);
  {const F=fixedNow(s);CK(F.mil===L.milFee&&F.ovh<plantOverhead(s)*1.1-1,'прогноз «после всех расходов»: вознаграждение армии в доходах, содержание её цехов — не на моделях');}
  // запрет легковых: прогноз не обещает продаж, которых не будет
  {const P=s.models.filter(m=>m.status==='prod'&&!isTruck(m)&&!isMoto(m));CK(P.length>0&&w2Ban(s)&&P.every(m=>w2Banned(s,m)),'легковые под запретом: '+P.length);
    P.forEach(m=>{m.stock=0;});const f=priceFirmFc(s),tr=s.models.filter(m=>m.status==='prod'&&isTruck(m)).length;CK(tr>0||f.cars<0.5,'прогноз продаж запрещённых легковых без склада — ноль ('+Math.round(f.cars*10)/10+')');
    const p0=P.map(m=>m.price);priceAllApply(s,'sales');CK(P.every((m,i)=>m.price===p0[i]),'кнопки цен не трогают модели под запретом');priceAllUndo(s);}
  // конец заказов
  const cap0=capEff(s),w0=s.workers;s.pending=[];w2End(s,{endT:'Война кончилась.'});const ev=s.pending.pop();s.pending=[];
  CK(s.w2ret&&s.w2ret.n===Math.round(cap0*0.5)&&s.w2tool===mi(s)+3&&s.w2demob===mi(s)+3&&!s.w2sh,'конец заказов: записано, сколько мест вернулось ('+(s.w2ret&&s.w2ret.n)+'), перестройка и роспуск — три месяца');
  CK(ev&&/мест[ао]? на линии/.test(ev.text)&&/никуда не делась/.test(ev.text)&&/до [а-я]+ 194[45] года/.test(ev.text)&&/отпускают сразу/.test(ev.text)&&/два миллиона/.test(ev.text),'газета: мощность вернулась, перестройка до месяца, людей отпускают сразу');
  // по календарю: август 1945-го — последний месяц заказов; конец приходит в ходе месяца сам
  s.y=1945;s.m=7;s.w2sh=0.5;s.military=true;delete s.w2ret;s.w2demob=0;s.w2tool=0;s.pending=[];step();const ev2=s.pending.find(e=>/Конец военных заказов/.test(e.title||''));s.pending=[];
  CK(ev2&&s.w2ret&&s.w2ret.n>0&&s.w2demob>mi(s)&&s.y===1945&&s.m===8,'сентябрь 1945 года: заказы кончились сами, газета вышла');
  CK(/Возврат к мирному выпуску/.test(txt(milCardHTML(s)))&&/вернулись мирному выпуску/.test(txt(milCardHTML(s)))&&/После перестройки/.test(txt(milCardHTML(s))),'«Завод»: карточка «Возврат к мирному выпуску» с мощностью сейчас и после перестройки');
  s.workers=400000;step();s.pending=[];CK(s.workers<400000*0.5,'после конца заказов лишних отпускают сразу: 400 000 → '+s.workers);
  CK(!adviceList(s).some(a=>/Продайте лишние цеха/.test(a.text||'')),'полтора года после войны помощник не советует продавать цеха');
  s.w2demob=0;s.workers=400000;s.pending=[];step();s.pending=[];CK(s.workers>=400000*0.69&&s.workers<400000,'в обычное время — не больше 30% в месяц: '+s.workers);
  {const w=s.workers=1000;s.w2ret.w=200000;const tgt=Math.max(20,Math.round(w*0.5),Math.round(200000*0.1));CK(tgt===20000,'два года после войны отпущенных зовут обратно быстро: до '+tgt+' в месяц');}
  // «Максимальная прибыль» не ухудшает итог фирмы
  {s.pending=[];run(3);const Q=priceAllApply(s,'profit');CK(Q&&Q.a.after>=Q.b.after-1,'«Максимальная прибыль»: после всех расходов '+Math.round(Q.b.after)+' → '+Math.round(Q.a.after)+' — не хуже');}
  // старое сохранение: война кончилась до правки
  {delete s.w2ret;s.w2demob=undefined;s.y=1945;s.m=10;w2Check(s);CK(s.w2ret&&s.w2ret.m===(1945-1895)*12+8&&s.w2demob===s.w2ret.m+3,'старое сохранение: конец заказов восстановлен по календарю');
    delete M.m12;M.r12=4e10;const r={rev:2e6,mil:0};M.m12=milTurn0(s,W,r);CK(M.m12>3.9e10&&bizRev(s)<1e8,'старое сохранение: военный оборот в годовой выручке опознан — бюро считает '+Math.round(bizRev(s)));}
  // авиацех: смены и опытные работы
  {airInit(s);const A=s.air;A.lv=1;A.cap=100;A.sh=1;s.shifts=1;const w1=airWage(s);CK(airCapEff(s)===100&&airShifts(s)===1,'авиацех, одна смена: 100 т');A.sh=2;CK(Math.abs(airCapEff(s)-185)<1e-6&&Math.abs(airWage(s)/w1-1.08)<1e-6,'авиацех, две смены: мощность ×1,85, зарплата +8%');
    const T=AIR_TECH.find(z=>z.id==='jet'),Gv=airTechGives(T);CK(Gv.length===2&&/схема «Реактивный истребитель»/.test(Gv[0])&&/мотор «/.test(Gv[1]),'опытная работа «Реактивный истребитель» открывает: '+Gv.join(', '));
    A.rd=[{id:'jet',left:20}];CK(/Откроет в конструкторе аэропланов/.test(txt(airTechHTML(s)))&&/Новый аэроплан/.test(txt(airTechHTML(s))),'в авиацехе сказано, что откроет работа и где это взять');
    A.rd=[{id:'jet',left:1}];s.pending=[];try{airMonth(s,{});}catch(e){}const e2=s.pending.find(e=>/можно строить/.test(e.title||''));CK(A.tech.jet===1&&e2&&/Как построить/.test(e2.text)&&e2.choices[0][1]==='air:design','работа готова — газета «можно строить» с кнопкой конструктора');s.pending=[];
    CK(/Смены авиацеха/.test(txt(airShopHTML(s)))&&/две смены/.test(txt(airShopHTML(s))),'на «Заводе» у авиацеха — выбор смен');}
  // дилеры: полоса всегда на месте
  {const h1=txt(netQuickHTML(s,'all'));CK(/Оптимальная сеть/.test(h1)&&/Максимальное покрытие/.test(h1),'полоса дилеров «все рынки» видна');
    const st=s.models.map(m=>m.status);s.models.forEach(m=>{m.status='off';});const h2=txt(netQuickHTML(s,'all'));s.models.forEach((m,i)=>{m.status=st[i];});
    CK(/Оптимальная сеть · нанимать некого/.test(h2)&&/Максимальное покрытие · нанимать некого/.test(h2)&&/нечего продавать/.test(h2),'полоса дилеров не пропадает, когда нанимать некого: кнопки серые, причина названа');}}
/* ---------- полёт: ручка держит; посадка лётчиком на быстрой машине ---------- */
{FL.noFail=true;FW={H:()=>30,surf:()=>'grass',obst:()=>null};const dt=1/120,gamOf=ac=>Math.asin(clamp(ac.v[1]/Math.max(1,l3(ac.v)),-1,1));const R={};
  for(const hold of [0,1]){const e=airRefEntry('fight',1943),md={...e[2],role:'fight',name:e[1]},ac=flCraft(md,1943,{rnd:()=>0.3});flPlace(ac,0,0,0,{h:1500,v:ac.st.v/3.6*0.7,thr:0.8});
    const go=(T,sx,sy)=>{for(let q=0;q<T;q+=dt){ac.ctl.aCmd=null;ac.ctl.lvl=!hold;ac.ctl.hold=hold;ac.ctl.sx=sx;ac.ctl.sy=sy;ac.ctl.thr=0.8;flStep(ac,dt);}};
    go(2,0,0);go(2.5,0,-0.5);const g1=gamOf(ac);go(4,0,0);const g2=gamOf(ac);go(1.2,0.6,0);const b1=flBank(ac);go(3,0,0);R[hold]={g1,g2,b1,b2:flBank(ac),crash:ac.crash};}
  CK(R[1].g1<-0.3&&R[1].g2<R[1].g1*0.8&&Math.abs(R[0].g2)<0.1,'ручка держит: после пикирования отпустили — наклон '+Math.round(R[1].g2*57.3)+'° остался (в режиме «ровняет» — '+Math.round(R[0].g2*57.3)+'°)');
  CK(Math.abs(R[1].b2)>Math.abs(R[1].b1)*0.6&&Math.abs(R[0].b2)<0.2&&!R[1].crash,'ручка держит: крен '+Math.round(R[1].b1*57.3)+'° через три секунды — '+Math.round(R[1].b2*57.3)+'° (в режиме «ровняет» — '+Math.round(R[0].b2*57.3)+'°)');
  // чистый быстрый истребитель с 1800 метров: скорость гасится до круга, посадка без поломки
  {const e=airRefEntry('fight',1943),md={...e[2],role:'fight',name:e[1]},ac=flCraft(md,1943,{rnd:()=>0.3});ac.A.cd0*=0.55;flPlace(ac,-7000,-5000,Math.PI/4,{h:1800,v:ac.st.v/3.6*0.9,thr:1});ac.ld=null;
    let st='',T=0,vtd=0,air=true;while(T<600&&!ac.crash){st=flAutoLand(ac,[0,0],30,dt);flStep(ac,dt);T+=dt;if(air&&ac.gnd){air=false;vtd=ac.V;}if(st==='done')break;}
    CK(!ac.crash&&st==='done'&&vtd<ac.Vs*1.35&&Math.hypot(ac.p[0],ac.p[2])<900/* 0.80 (8.13): полоса и база по физике разбега — длиннее */,'«Сесть» на чистом истребителе 1943 года с 1800 м: '+(ac.crash||st)+', касание '+Math.round(vtd*3.6)+' км/ч при посадочной '+Math.round(ac.Vs*3.6)+', кругов '+((ac.ld&&ac.ld.go)||0));}
  FW=null;}
/* ================= правки 6 декабря 2026 (третья часть): вызовы в войну, исторические вылеты, сводки с фронта ================= */
{seed(31);BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1940});const s=G;run(3);airInit(s);const A=s.air;A.lv=1;A.cap=60;
  // вызовы в войну
  s.y=1943;s.m=3;CK(chalWar(s)&&chalOffers(s).length===0,'страна воюет — соперники пари не предлагают');s.y=1950;s.m=3;CK(!chalWar(s),'в мирное время вызовы возможны');
  // список операций
  const ids=new Set(FR_HIST.map(h=>h.id)),C7=['us','uk','fr','de','ru','it','jp'];
  CK(FR_HIST.filter(h=>!h.late).length===72&&ids.size===FR_HIST.length&&C7.every(c=>FR_HIST.filter(h=>h.cs.includes(c)).length>=4),'исторических операций — '+FR_HIST.length+', у каждой из семи стран не меньше четырёх');
  CK(FR_HIST.every(h=>FR_T[h.k]&&h.n&&h.w&&h.d.length>60&&h.after.length>60&&/19[1-9][0-9]/.test(h.w)),'у каждой операции — вид вылета, имя, дата и место, задача и «как было в истории»');
  CK(FR_HIST.every(h=>h.cs.every(c=>airWarOn(c,h.y+h.m/12+0.001)||frKorea(c,h.y+h.m/12+0.001))),'каждая операция приходится на месяц, когда страна воюет');
  {let dup=0;FR_HIST.forEach(a=>FR_HIST.forEach(b=>{if(a!==b&&a.k===b.k&&Math.abs(a.T-b.T)<=FR_HIST_WIN&&a.cs.some(c=>b.cs.includes(c)))dup++;}));CK(dup===0,'у одной страны два вылета одного вида в одно окно не попадают');}
  // вылеты — только в месяцы операций
  s.y=1943;s.m=3;let L=frMissions(s);CK(L.length===1&&L[0].h&&L[0].h.id==='us43a'&&L[0].k==='intercept'&&L[0].foes===2&&frName(L[0])==='Операция «Возмездие»','апрель 1943 года, США: один вылет — операция «Возмездие»');
  CK(frFoeFor(s,L[0],'recon',tNow(s)).name==='Mitsubishi G4M'&&/Зеро/.test(frFoeFor(s,L[0],'fight',tNow(s)).name)&&frFoeCOf(s,L[0],tNow(s))==='jp','противник операции — свой: бомбардировщик G4M и «Зеро», знаки японские');
  s.m=4;CK(frMissions(s).length===1,'вылет открыт и в следующем месяце');s.m=5;CK(frMissions(s).length===0&&frHistNext(s)&&frHistNext(s).id==='us43b','в июне 1943 года операций нет; следующая — Плоешти');
  CK(/операций нет/.test(txt(airFrontHTML(s)))&&/Следующая — в августе 1943 года/.test(txt(airFrontHTML(s))),'карточка «Фронт» говорит, когда следующая операция');
  s.y=1944;s.m=5;L=frMissions(s);CK(L.length===2&&L.some(m=>m.h.id==='dday')&&L.some(m=>m.h.id==='us44c'),'июнь 1944 года: день «Д» и Марианские острова — разные виды вылета');
  // приказ газетой, один раз
  s.y=1943;s.m=3;A.frSeen={};s.pending=[];frHistNews(s);const o1=s.pending.pop();frHistNews(s);CK(o1&&o1.title==='Операция «Возмездие»'&&/18 апреля 1943/.test(o1.deck)&&/Противник: 2 × Mitsubishi G4M/.test(o1.text)&&!s.pending.length,'приказ на вылет приходит газетой один раз');s.pending=[];
  // итог — с тем, как было в истории
  {const md={id:9001,name:'Проба',role:'fight',milRep:0},f0=A.fame;frApply(s,frMissions(s)[0],md,{id:'p1',n:'Лётчик'},{ok:true,v:1,txt:'Сбит.'});const e=s.pending.pop();
    CK(e&&/Операция «Возмездие»: задание выполнено/.test(e.title)&&/Как было в истории[.] Оба бомбардировщика были сбиты/.test(e.text)&&A.fame>=f0+3,'итог вылета: название операции и «как было в истории»; операция весит больше рядового вылета');s.pending=[];}
  // Первая мировая и страна без списка
  s.country='ru';s.y=1914;s.m=8;L=frMissions(s);CK(L.length===1&&L[0].h.id==='n14'&&frRoles(L[0]).includes('sport'),'сентябрь 1914 года, Россия: таран Нестерова — годится и невоенный аэроплан');
  s.country='se';s.y=1943;s.m=3;CK(!frHistOn(s),'у страны без списка операций — прежние вылеты');s.country='us';
  // сводки с фронта
  const nid=new Set(FRONT_NEWS.map(n=>n.id));CK(FRONT_NEWS.length===24&&nid.size===24&&FRONT_NEWS.every(n=>n.img&&n.title&&n.deck&&/Что это значит[.] /.test(n.text)&&HIST_PHOTOS.includes(n.img)),'сводок с фронта — 24; в каждой фото, дата и «что это значит»');
  CK(['f:1914','f:1939','f:1941','f:1945'].every(id=>REELS[id]&&REELS[id].sh.length>=5&&REELS[id].sh.every(x=>x.c||(x.i&&x.say&&HIST_PHOTOS.includes(x.i)))),'четыре коротких ролика: кадры с фото и текстом диктора');
  s.y=1941;s.m=11;s.fnSeen={};s.pending=[];frontNewsCheck(s);const n1=s.pending.pop();frontNewsCheck(s);
  CK(n1&&/Пёрл-Харбор/.test(n1.title)&&/8 декабря США и Британия объявили войну Японии, 11 декабря Германия и Италия/.test(n1.text)&&n1.choices[1][1]==='reel:f:1941'&&(s.reels||[]).includes('f:1941')&&!s.pending.length,'декабрь 1941 года: сводка «кто кому объявил войну» с роликом, один раз');
  {const D=FRONT_NEWS.map(n=>n.y*12+n.m);CK(D.every((d,i)=>!i||d>D[i-1])&&FRONT_NEWS.filter(n=>n.y<1920).length===10&&FRONT_NEWS.filter(n=>n.y>=1939).length===14,'сводки идут по порядку: десять о Первой мировой, четырнадцать о Второй');}
  // оборот для бюро в старом сохранении — сразу, до первого хода
  {const M=s.world.my,r0=M.r12,m0=M.m12;M.r12=8e10;delete M.m12;s.y=1945;s.m=8;s.w2seen={};const b0=bizRev(s);CK(b0===M.r12,'партия, не видевшая войны: оборот не трогаем');s.w2seen={us:{p0:1}};const b=bizRev(s);CK(b<M.r12*0.05,'старое сохранение после войны: оборот для бюро без военных миллиардов ещё до хода ('+Math.round(b)+')');M.r12=r0;M.m12=m0;}}
/* ---------- «остальное» в нетто модели — по статьям (слово автора: «что за прочие расходы на 3 млн?») ---------- */
{seed(41);BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1924});run(8);const s=G;s.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(s)-3;}});run(2);s.loan=Math.max(s.loan||0,50000);
  const md=s.models.find(m=>m.status==='prod'),N=modelNet(md,s),sum=Object.values(N.rest).reduce((a,b)=>a+b,0),T9=netRestText(N);
  CK(Math.abs(sum-N.parts.rest)<1&&/КБ /.test(T9)&&/проценты банку/.test(T9),'«остальное» разложено по статьям и сходится с суммой:'+T9);}
console.log(bad?'FAILED '+bad:'ok '+ok);if(bad)process.exitCode=1;
`);
