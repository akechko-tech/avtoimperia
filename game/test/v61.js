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
  const h=netQuickHTML(s,'us');CK((P.opt.add>0||P.max.add>0)?/data-act="net(Opt|Max)"/.test(h)&&/Сеть · США/.test(h):h==='','полоса сети: кнопки есть, когда есть что нанимать');
  const snap=JSON.stringify(s.dealers),c0=s.cash;
  if(P.opt.add>0){const n=netApply(s,'us','opt');CK(n===P.opt.add&&dealerCount(s,'us')===P.opt.n&&Math.abs(c0-s.cash-P.opt.cost)<1,'«Оптимальная сеть»: нанято '+n+', касса −'+Math.round(c0-s.cash));
    const P2=netPlan(s,'us');CK(P2.opt.add===0,'после найма сеть оптимальна — второй раз нанимать нечего (ещё +'+P2.opt.add+')');}
  else CK(true,'сеть уже оптимальна');
  const PM=netPlan(s,'us');if(PM.max.add>0){netApply(s,'us','max');CK(dealerCount(s,'us')===PM.max.n&&(reachOf(s,'us')>0.999||dealerCount(s,'us')===PM.mx),'«Максимальное покрытие»: охват '+Math.round(reachOf(s,'us')*100)+'%');}else CK(true,'покрытие уже полное');
  CK(netQuickHTML(s,'us')==='','сеть полна — полосы нет: показывать нечего');
  s.dealers=JSON.parse(snap);s.dAdd={};const dc=dealerCost(s);s.cash=dc*2.5;const PL=netPlan(s,'us');
  if(PL.max.add>=3){const n=netApply(s,'us','max');CK(n===2&&s.cash>=0,'денег на двоих — наняты двое, касса не в минусе');}else CK(true,'мало мест для проверки нехватки денег');
  s.cash=5e8;const A=netPlanAll(s,'opt');CK(A.every(p=>dealerMax(s,p.c)>0&&p.opt.add>0),'«по всем рынкам»: только страны, где сеть можно нанимать ('+A.map(p=>p.c+'+'+p.opt.add).join(',')+')');
  const s2={models:[],dealers:{us:5},country:'us',cash:1e6};CK(netQuickHTML(s2,'us')==='','без моделей в выпуске полосы нет');}
/* ---------- цены всех моделей двумя кнопками ---------- */
{seed(12);BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1924});run(10);const s=G;s.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(s)-3;}});run(3);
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
  const md=s.models.find(m=>m.status==='prod');tab='models';setOpen('md'+md.id,true);setOpen('m'+md.id+'more',false);let h=vModels(),t=txt(h);
  CK(/Подробнее/.test(t)&&!/Что ценят покупатели/.test(t)&&!/Себест\\./.test(t)&&/Снять с производства/.test(t),'карточка модели: сверху цена и прогноз, остальное под «Подробнее», «Снять с производства» внизу');
  CK(h.indexOf('Подробнее')<h.indexOf('data-act="retire"'),'«Снять с производства» — ниже «Подробнее»');
  setOpen('m'+md.id+'more',true);h=vModels();t=txt(h);CK(/Против соперников/.test(t)&&/Устройство/.test(t)&&/Себест\\./.test(t),'«Подробнее» раскрыто — соперники, устройство, себестоимость на месте');
  CK(h.indexOf('sec-priceq')>0&&h.indexOf('sec-priceq')<h.indexOf('id="mdc'+md.id+'"')&&h.indexOf('fc-planlist')>h.indexOf('id="mdc'+md.id+'"'),'«Цены всех моделей» — над моделями, «Выпуск и склад» — под ними');
  CK(/Нетто модели:/.test(t)&&/как посчитано/.test(t),'нетто модели — одной строкой, расчёт раскрывается');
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
  {const x=s.custom[s.custom.length-1];x.ser=mi(s)-13;x.cp={};x.rev=2;x.revY=1914;const m=s.models[0];m.k=x.id;const g=segOf(m);s.firms={'us:0':{c:'us',i:COMPS.us.findIndex(c=>!c.pk&&!c.imp),md:{},r12:6e6,cash:1e6,st:'ok'}};
   const F=s.firms['us:0'];F.i=COMPS.us.findIndex(c=>!c.pk&&!c.imp&&!ownKin(s,c));const key='us:'+F.i;s.firms={[key]:F};F.md[g]={q:0.3};ownPatent(s,x.id);x.pat.nov=3;
   const R9=Math.random;Math.random=()=>0.01;s.pending=[];const cp=ownCopied(s,{},F,g);Math.random=R9;const ev=s.pending.pop();
   CK(cp===x&&x.cpv&&x.cpv[key]===2&&ev&&/версия 2/.test(ev.text)&&ev.choices.length===4,'соперник перенял версию 2 — это записано и сказано в газете; исков два');
   x.rev=3;CK(/вер\\. 2/.test(ownCopiesTxt(s,x))&&/вер\\. 3/.test(txt(ownItemHTML(s,x))),'после новой доводки у соперника осталась версия 2, у вас — версия 3');
   // отчисления до конца патента
   s.legal={own:[]};ownEvent(s,'own:sueroy:'+x.id+':'+key);const o=s.legal.own[0];CK(o&&o.want==='roy'&&o.sure===1,'иск об отчислениях подан');
   let si=0,li=0;s.pending=[];for(let i=0;i<OWN_SUIT_M+1;i++){s.m++;if(s.m>11){s.m=0;s.y++;}const r={};ownLegalMonth(s,r);si+=r.suitIn||0;li=r.licIn||0;}
   const fee=ownLicFee(s,F,x),L=s.legal.own.find(q=>q.k==='lic'&&q.court);const vd=s.pending.find(e=>/Суд:/.test(e.title));
   CK(si>=fee*OWN_SUIT_M&&L&&L.until===x.pat.until&&li===fee,'суд об отчислениях выигран: '+money(si)+' разом и '+money(fee)+' в месяц до конца патента');
   CK(vd&&/будет платить/.test(vd.title)&&/Копия остаётся/.test(vd.text),'решение — газетой: '+(vd?vd.title:'нет'));
   CK(F.suitLost!=null,'проигравшая фирма запомнила суд');
   // риск: обжёгшаяся фирма бесспорный патент больше не трогает
   x.cp={};x.shy={};const lg=G.log.length;Math.random=()=>0.0001;const again=ownCopied(s,{},F,g);Math.random=R9;CK(again===null&&/не решилась/.test(G.log[G.log.length-1].text),'фирма, проигравшая суд, ваш бесспорный патент не перенимает: '+G.log[G.log.length-1].text.slice(0,70));
   F.suitLost=null;let n=0;for(let i=0;i<400;i++){x.cp={};x.shy={[key]:1};s.pending=[];if(ownCopied(s,{},F,g))n++;}s.pending=[];CK(n>90&&n<190,'бесспорный патент перенимают примерно втрое реже: '+n+' из 400');
   // запрет: не меньше двойных отчислений
   CK(ownBanSum(s,F,x,12)>=2*fee*12&&ownBanSum(s,F,x,12)>=ownAward(s,F),'иск о запрете: 3 % оборота, но не меньше двойных отчислений');}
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
  CK(e.hp>fd.cum*fd.hp&&e.l===1960&&e.f===1903,'Ford: итог 1903–1960 больше итога к 1929 году ('+Math.round(e.hp/1e6)+' млн л. с.)');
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
  CK(/now-d/.test(H)&&/Доля мира/.test(T0)&&/л\\. с\\./.test(T0)&&/Рекорд эпохи/.test(T0)&&/Очки наследия — [0-9]+/.test(T0)&&/Что считается/.test(T0),'строка раскрыта: доля, рекорд, что считается и откуда очки — с единицами');
  nowToggle(s,'scale');CK(s.ui.now===null,'второе нажатие сворачивает');nowToggle(s,'brand');CK(s.ui.now==='brand','нажатие раскрывает другую');
  const P=placeCard(s);CK(/id="sec-legacy"/.test(P)&&/folded/.test(P)&&/очк/.test(tx(P)),'«Место в истории» — ниже и свёрнуто, с итогом в строке');
  setOpen('legplace',true);const P2=tx(placeCard(s));CK(/лучший итог за всю эпоху, 1895–1960/.test(P2)&&/очк\\./.test(P2),'раскрыто: сравнение с лучшим итогом марки за 1895–1960, очки с единицей');setOpen('legplace',false);
  const V=vLog();CK(V.indexOf('id="sec-dom"')<V.indexOf('id="sec-board"')&&V.indexOf('id="sec-board"')<V.indexOf('id="sec-titles"')&&V.indexOf('id="sec-titles"')<V.indexOf('id="sec-legacy"'),'порядок: таблица → доска вызовов → титулы → место в истории');
  CK(!/emp-head/.test(V)&&!/Наследие — смысл игры/.test(V),'старой шапки «Наследие — смысл игры» нет');
  // 3.3: титулы — единицы и порог
  const TC=tx(titlesCard(s));CK(/Титулы [0-9]+ года/.test(TC)&&/Порог/.test(TC)&&/нужно \\+20 %/.test(TC),'титулы: у «Короля технологий» — порог +20 %, а не имя марки');
  CK(titleVal({k:'race'},2)==='2 победы'&&/^1.500 маш[.]$/.test(titleVal({k:'middle'},1500))&&titleVal({k:'tech'},20,1)==='нужно +20 %','числа титулов — с единицами');
  // 3.5: экран победы
  s.dom={ks:['innov','capital'],y:s.y,m:s.m};const D=domScreenHTML(s),DT=tx(D);
  CK((D.match(/class="ds-won"/g)||[]).length===2&&/Победа: инновации и капитал/.test(DT)&&/<svg/.test(D),'экран победы: две категории крупно, с кубком');
  CK((D.match(/class="ds-r"/g)||[]).length===4&&/Остальные категории/.test(DT)&&/мира · нужно 50 %/.test(DT),'остальные четыре — ниже, с единицами и порогом');
  CK(!/966(?! очк)/.test(DT),'рекорд по спорту — с единицей «очков»');delete s.dom;
  s.domLost={n:'Buick',ks:['scale','market'],y:s.y,m:s.m};CK(/Buick господствует/.test(tx(domScreenHTML(s)))&&(domScreenHTML(s).match(/class="ds-r"/g)||[]).length===6,'экран чужого господства — шесть строк');delete s.domLost;
  // 3.4: достижения — медаль и газета
  ACH_POP=[];s.achNew=[];const a0=ACH.find(a=>!s.ach[a.id]);const t0=a0.test;a0.test=()=>true;const tr0=(s.trophies||[]).length;checkAch();a0.test=t0;
  CK(s.ach[a0.id]&&ACH_POP.some(a=>a.id===a0.id)&&s.achNew.some(a=>a.id===a0.id),'достижение ушло в уведомление и в очередь газеты');
  CK((s.trophies||[]).length>tr0,'медаль — в витрине трофеев');CK(/<svg/.test(achMedal(a0,s)),'у достижения — рисунок медали');
  const o={title:'Проба',text:'Текст',kicker:'К'};const np=s.papers.length;showPaper(o,true);CK(o.achs&&o.achs.some(a=>a.id===a0.id)&&s.achNew.length===0,'ближайшая газета забирает достижения');
  CK(/p-ach/.test(paperHTML(o,s))&&paperHTML(o,s).indexOf(a0.name)>0&&s.papers[s.papers.length-1].achs,'в газете — заметка о достижении; хранится в архиве');
  CK(!/p-ach/.test(paperHTML({title:'Б',text:'т'},s)),'без достижений заметки нет');try{closePaper();}catch(_){}
  // 3.6: доска вызовов — совет помощника
  const co0=chalOffers;chalOffers=()=>[{id:'c1',title:'Пари: гонка',stake:500,C:{x:null}}];s.chal=null;s.ui.bt0=null;
  const b1=boardTip(s);CK(b1&&b1.id==='c1','есть кого вызвать — совет есть');const A=adviceList(s);CK(A.some(x=>/вызвать на пари/.test(x.text)&&x.btn==='К доске вызовов'),'помощник: «Соперника можно вызвать на пари» с кнопкой');
  const tip=A.find(x=>/вызвать на пари/.test(x.text));CK(tip.run()==='sec-board'&&tab==='log','кнопка ведёт к доске вызовов');tab='plant';
  s.ui.bt0=mi(s)-3;CK(boardTip(s)===null,'через три месяца совет молчит');s.ui.bt0=mi(s)-12;CK(boardTip(s)!==null,'через год напоминает снова');
  s.chal={acc:1};CK(boardTip(s)===null,'пари уже принято — совета нет');s.chal=null;chalOffers=()=>[];CK(boardTip(s)===null,'некого вызывать — совета нет');chalOffers=co0;}
// ===== шаг 6 (ТЗ, раздел 6): оснащение служб после 1930 года =====
{seed(61);BOTS_OFF=true;newGame('ford','us','Форд Мотор','normal','Модель V');run(2);G.pending=[];const s=G;
  // завод: 22 ступени вместо 17, у новых — год и источник
  const lv=Object.values(TECH).reduce((a,t)=>a+t.lv.length,0);CK(lv===22&&TECH_ORDER.length===Object.keys(TECH).length&&TECH_ORDER.every(k=>TECH[k]),'у завода 22 ступени технологий (было 17), все — в списке');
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
  CK(RD_MAX===15&&RD_LV[15]==='Технический центр'&&RD_Y[15]===1956&&RD_LV.length===16,'КБ: 15-я ступень — «Технический центр», 1956 год');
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
console.log(bad?'FAILED '+bad:'ok '+ok);if(bad)process.exitCode=1;
`);
