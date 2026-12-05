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
console.log(bad?'FAILED '+bad:'ok '+ok);if(bad)process.exitCode=1;
`);
