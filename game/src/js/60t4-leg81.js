/* ===== 0.81 · сценарии и медиа: 81.41 (цели по сути истории, выбор стороны, сцена на карточке) и 8.52 (противостояния) =====
   Данные — 60t3-leg81-data.js. Сценарии остаются сценариями 8.20 (LEG80: бриф, полоска цели, итог, «Зал славы»); сюда — поверх них:
   • новые виды целей (beatY, beatEvery, spd, showAw, priceMax, ordDone, airEv, all; from — с какого месяца цель считается);
   • цели 14 сценариев по сути истории (LEG81_GOALS): у каждой звезды свой фронт; штуки — где история была о выпуске;
   • вторые стороны четырёх пар (LEG81_SIDES): Ford 1921, Ferrari 1963 и 1964, Harley-Davidson и Indian 1910;
   • противостояние (8.52): акты по истории — ход соперника газетой и вызов игроку со ставкой; «канат» от «вы раздавлены» до
     «соперник раздавлен»; ставка после проигрыша — в полтора раза выше, без предела, при ставке больше кассы — «Всё на кон»;
     соперник отвечает, когда вы уходите вперёд; финал — канат у края или последний акт; «Как было» — в итоге;
   • меню «Легендарные сценарии»: раздел «Противостояния» первым, у пары — «Играть за …» за обе стороны. */

/* ---------- цели по сути истории (81.41 п. 1) ---------- */
LEG80.forEach(L=>{const G8=LEG81_GOALS[L.id];if(G8)G8.forEach((g,i)=>{if(g)L.goals[i]=g;});});
{const M=legById('mini59');if(M&&!M.race)M.race={dept:2,k:{'mcrally-1964':1.2,'mcrally-1965':1.2}};
 const B=legById('bleriot09');if(B)B.yrs=3;const H=legById('honda58');if(H&&H.race)H.race.k=Object.assign({},H.race.k,{'mr|tt-1961':1.1});}
/* ---------- вторые стороны пар (81.41 п. 2) ---------- */
LEG81_SIDES.forEach(L=>{if(!legById(L.id))LEG80.push(L);});
Object.assign(LEGP80,LEGP81);
LEG80.forEach(L=>{if(RIV81_SIDE[L.id])L.pair=RIV81_SIDE[L.id];});
// Додж-Сити 300 — в календарь мотогонок (класс по объёму — до 500 см³ в счёте игры: каталог объёма не знает, у мотоцикла 1910-х
// 7–11 л. с. выходит 320–500 см³; в истории — правило FAM, 61 кубический дюйм)
if(typeof MRACES80!=='undefined')MR81_DODGE.forEach(r=>{const k='dodge-'+r.y;if(MRACES80.some(x=>x.k===k))return;const a=r.d.split('-').map(Number);
  MRACES80.push({k,y:r.y,s:'dodge',d:r.d,m:a[1]-1,n:'Додж-Сити 300',c:'us',v:'Додж-Сити, грунтовый овал 2 мили',lap:3.22,cl:[['500-dodge','300 миль',150,482.8,r.w,r.wm,r.p2,r.p3]],src:r.src});});

/* ---------- старт стороны: свой HERO_START на время сценария (у Энцо Феррари своего старта нет) ---------- */
{const f0=legMake;legMake=function(L){const hs=L&&L.hs;let back,had=false;
  if(hs){had=Object.prototype.hasOwnProperty.call(HERO_START,L.hero);back=HERO_START[L.hero];HERO_START[L.hero]=Object.assign({y:L.y,m:L.m},hs);}
  let s;try{s=f0.apply(this,arguments);}finally{if(hs){if(had)HERO_START[L.hero]=back;else delete HERO_START[L.hero];}}
  try{if(s&&L&&L.race&&L.race.cap){s.tm=s.tm||{};s.tm.cap=Math.max(s.tm.cap||0,Math.round(L.race.cap*cpi(s)/tabAt(CPI,s.y)));}}catch(e){errQuiet(e);}   // бюджет гонок марки, у которой оборот мал, а гонки — главное (Ferrari: оценка)
  try{leg81Dev(s,L);}catch(e){errQuiet(e);}try{riv81Start(s,L);}catch(e){errQuiet(e);}return s;};}
// модели по истории в разработке (L.dev): выходят в свой месяц; без легенды — узлы и цена своего года в месяц выхода (leg81DevMonth)
function leg81Dev(s,L){if(!s||!L||!L.dev)return;const t0=mi(s),all=Object.values(LEGENDS).flat().filter(Boolean);
  for(const q of L.dev){const t=(q.y-1895)*12+q.m,mo=Math.max(2,t-t0);let d=null,name=q.n,lg=null;
    if(q.lg){const X=all.find(x=>x.id===q.lg);if(X){d=X.d;name=name||X.name;lg=X.id;}}
    if(!d){try{d=autoDesign(q.kind||'sport',s);}catch(e){errQuiet(e);}}if(!d)continue;
    const m={id:s.nextId++,name,e:d.e,g:d.g,c:d.c,k:d.k,b:d.b,t:d.t,w:d.w,eq:d.eq||[],paint:PAINTS[s.models.length%PAINTS.length].id,price:0,plan:'auto',status:'dev',devLeft:mo,devT:mo,launched:0,
      stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:0,fc:0,dev81:q.kind||'',hist80:1};if(lg)m.legend=lg;
    try{m.price=Math.round(refPrice(m,s)/10)*10;}catch(e){errQuiet(e);}s.models.push(m);
    addLog(`В разработке — «${name}»: в истории вышла ${MONTHS[q.m].toLowerCase()} ${q.y} года. Проект уже оплачен, готовность — через ${mo} мес.`,'good');}}
function leg81DevMonth(s){for(const m of s.models||[])if(m.dev81&&!m.dev81ok&&m.status==='prod'){m.dev81ok=1;
    try{const d=autoDesign(m.dev81,s);if(d){Object.assign(m,{e:d.e,g:d.g,c:d.c,k:d.k,b:d.b,t:d.t||m.t,w:d.w});try{m.eq=eqAuto(m,segOf(m),s);}catch(_){errQuiet(_);}m.price=Math.round(refPrice(m,s)/10)*10;}}catch(e){errQuiet(e);}}}

/* ---------- новые виды целей ---------- */
function leg81RvY(s,g,y){const A=s.leg.acc;let v=0,has=false;
  for(const k in A.rv)if(k.startsWith(g.rv)&&k.endsWith('|'+y)){v=Math.max(v,A.rv[k]);has=true;}
  for(const k in (A.mrv||{}))if(k.startsWith(g.rv)&&k.endsWith('|'+y)){v=Math.max(v,A.mrv[k]);has=true;}
  if(!has&&OUT81[g.rv]&&OUT81[g.rv][y]!=null){v=OUT81[g.rv][y];has=true;}
  return has?v:null;}
function leg81Years(g,pi){const py=Math.floor(pi/12),y0=g.from?g.from[0]:0,L=[];for(let y=y0;y<=Math.min(g.by[0],py);y++)if(y<py||pi%12===11)L.push(y);return L;}
function leg81Fast(s){let v=0,n='';for(const m of (s.models||[]))if(m.status==='prod'&&!isMoto(m)&&!m.legRace&&!milOnly(m)){try{const x=carStats(m,0,s.y).vmax*3.6;if(x>v){v=x;n=m.name;}}catch(_){errQuiet(_);}}return {v:Math.round(v),n};}
function leg81RvFast(rv,y){let r=null;for(const x of SPD81[rv]||[])if(x.y<=y&&(!r||x.v>r.v))r=x;return r;}
function leg81Main(s){return (s.models||[]).filter(m=>m.status==='prod'&&!milOnly(m)).sort((a,b)=>(b.lastMade||0)-(a.lastMade||0))[0]||null;}
const LEG81_K={
  beatY:{check(s,g,pi){const A=s.leg.acc;return leg81Years(g,pi).some(y=>{const rv=leg81RvY(s,g,y),me=A.y[y]||0;return rv!=null&&me>0&&me>rv*(g.sc||1);});},
    prog(s,g){const A=s.leg.acc;let b=0;for(const y in A.y){const rv=leg81RvY(s,g,+y);if(rv)b=Math.max(b,A.y[y]/rv);}return b;}},
  beatEvery:{check(s,g,pi){if(pi<legByI(g))return false;const A=s.leg.acc,Y=leg81Years(g,pi);let n=0;for(const y of Y){const rv=leg81RvY(s,g,y);if(rv==null)continue;n++;if(!((A.y[y]||0)>rv*(g.sc||1)))return false;}return n>0;},
    prog(s,g){const A=s.leg.acc;let b=9;for(const y in A.y){const rv=leg81RvY(s,g,+y);if(rv)b=Math.min(b,A.y[y]/rv);}return b===9?null:b;}},
  spd:{check(s,g,pi){const me=leg81Fast(s),rv=leg81RvFast(g.rv,s.y);if(me.v&&rv&&me.v>rv.v){s.leg.acc.spd={v:me.v,n:me.n,rv:rv.v,rn:rv.n};return true;}return false;},
    prog(s,g){const me=leg81Fast(s),rv=leg81RvFast(g.rv,s.y);return rv?me.v/(rv.v+1):null;}},
  showAw:{check(s,g,pi){const t0=g.from?g.from[0]*12+g.from[1]:0,t1=legByI(g);for(const id in (s.shows||{})){const e=s.shows[id];if(!e||!e.done||!(e.aw||[]).includes('best'))continue;
      if(g.shows&&!g.shows.includes(id))continue;const sh=SHOWS.find(x=>x.id===id);if(!sh)continue;const t=sh.y*12+sh.m;if(t>=t0&&t<=t1)return true;}return false;},prog(){return null;}},
  priceMax:{check(s,g,pi){const md=leg81Main(s),A=s.leg.acc,py=Math.floor(pi/12);if(!md||md.price>g.v)return false;return (A.pr[py]||0)>0||(A.pr[py-1]||0)>0;},
    prog(s,g){const md=leg81Main(s);return md?Math.min(1,g.v/Math.max(1,md.price)):null;}},
  ordDone:{check(s,g){const O=(s.leg.acc.ord||{})[g.id];return !!(O&&O.done&&!O.fail&&O.left===0);},prog(s,g){const O=(s.leg.acc.ord||{})[g.id];return O&&O.n?(O.n-O.left)/O.n:null;}},
  raceFin:{check(s,g){return (s.raceLog||[]).some(e=>g.keys.includes(e.key)&&e.place>0);},prog(){return null;}},
  legY:{check(s,g){return (s.models||[]).some(m=>m.legend===g.id&&m.status==='prod');},prog(){return null;}},
  airEv:{check(s,g){const E=s.air&&s.air.ev;return !!(E&&g.keys.some(k=>E[k]&&E[k].place===1));},prog(){return null;}},
  all:{check(s,g,pi){const A=s.leg.acc,K=A.all81=A.all81||{},key=g.t;const M=K[key]=K[key]||[];let ok=true;
      g.of.forEach((x,j)=>{if(M[j])return;if(legCheck(s,x,pi))M[j]=1;else ok=false;});return ok&&g.of.every((x,j)=>M[j]);},
    prog(s,g){const K=(s.leg.acc.all81||{})[g.t]||[];return g.of.filter((x,j)=>K[j]).length/g.of.length;}}};
{const f0=legCheck;legCheck=function(s,g,pi){if(g.from&&pi<g.from[0]*12+g.from[1])return false;
  if(g.k==='noLossY'&&g.from){if(pi<legByI(g))return false;const A=s.leg.acc;for(let y=g.from[0];y<=g.by[0];y++)if((A.pr[y]||0)<=0)return false;return true;}
  const K=LEG81_K[g.k];if(K)return K.check(s,g,pi);return f0.apply(this,arguments);};}
{const f0=legProg;legProg=function(s,g){const K=LEG81_K[g.k];if(K){try{return K.prog(s,g);}catch(_){return null;}}return f0.apply(this,arguments);};}
{const f0=legTip;legTip=function(s,L){const i=s.leg.st.findIndex(x=>x===0);const g=i>=0?L.goals[i]:null;
  const T={beatY:'Обогнать соперника за год: выпуск и дилеры, новая модель раньше его.',beatEvery:'Каждый год впереди: не останавливайте завод на смену модели.',
    spd:`Скорость серийной машины: мотор мощнее, кузов обтекаемый, лёгкий — в КБ. Сейчас у вас ${(()=>{const m=leg81Fast(s);return m.v?m.v+' км/ч':'—';})()}${g&&g.rv&&leg81RvFast(g.rv,s.y)?`, у ${g.rv} — ${leg81RvFast(g.rv,s.y).v} км/ч (${leg81RvFast(g.rv,s.y).n})`:''}.`,
    showAw:'Салон: большой стенд и лучшая машина класса — жюри дают приз «Лучшая машина».',priceMax:'Цена: конвейер и одна модель на потоке — себестоимость падает, цену можно опустить.',
    ordDone:'Заказ армии — первым: свободные места на заказ, склад пустым.',legY:'Новая модель к сроку: разработка в КБ — сейчас, и в серию до даты.',airEv:'Авиасостязание: заявите лучший аэроплан и лётчика в «Небе».',all:'Нужно всё сразу: смотрите, что из условий ещё не взято.'};
  if(g&&T[g.k])return 'Помощник: '+T[g.k];return f0.apply(this,arguments);};}

{const f0=legGoalT;legGoalT=function(g){if((g.k==='beatY'||g.k==='beatEvery')&&g.sc)return `${g.t} (в масштабе игры — больше ${Math.round(g.sc*100)} % его выпуска)`;if(g.k==='all'){const q=g.of.find(x=>x.sc);return q?`${g.t} (выпуск в масштабе игры — ${fmtN(legV(q))})`:g.t;}if(g.k==='raceFin'||g.k==='legY'||g.k==='spd'||g.k==='showAw'||g.k==='airEv'||g.k==='ordDone'||g.k==='priceMax')return g.t;return f0.apply(this,arguments);};}
// авиасостязание из цели сценария: заявку в последний месяц окна подаёт помощник (как гонки цели у автомобильных сценариев) —
// без этого помощник пропускал все состязания 1909–1911 годов, и цели Блерио не брались ни в одном зерне
function leg81AirAuto(s){if(!s||!s.leg||s.leg.done||!s.air||!s.air.lv||!(s.helper&&s.helper.on))return;const L=legById(s.leg.id);if(!L)return;const K=[];
  L.goals.forEach(g=>{if(g.k==='airEv')K.push(...g.keys);(g.of||[]).forEach(x=>{if(x.k==='airEv')K.push(...x.keys);});});
  for(const k of K){const ev=airEvByKey(s,k);if(!ev)continue;const W=airEvWin(ev),T=mi(s),R0=(s.air.ev||{})[k];
    // перелёт можно повторить в другой день окна, пока приз не взят (Латам падал в пролив дважды, Блерио перелетел с третьей попытки команды)
    if(R0&&!R0.miss&&R0.place!==1&&ev.kind==='cross'&&T<W[1]&&R0.t81!==T){delete s.air.ev[k];}
    if(airEvStatus(s,ev)!=='open'||(ev.kind!=='cross'&&T<W[1]))continue;const M=airEvMds(s,ev);if(!M.length)continue;
    const t=tNow(s),md=M.slice().sort((a,b)=>{const A=airStats(a,t),B=airStats(b,t);return ev.kind==='cross'||ev.kind==='dist'?(B.range||0)-(A.range||0):(B.spd||B.v||0)-(A.spd||A.v||0);})[0];
    try{const res=airEvSim(s,ev,md,airBestPilot(s));airEvApply(s,ev,res);if(s.air.ev&&s.air.ev[k])s.air.ev[k].t81=T;addLog(`Помощник заявил «${md.name}» на «${ev.name}» — цель сценария.`,'');}catch(e){errQuiet(e);}}}
if(typeof airEvMonth==='function'){const f0=airEvMonth;airEvMonth=function(s){try{leg81AirAuto(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
/* ---------- учёт: мотомарки рынка, заказы по истории, места соперника в гонках ---------- */
{const f0=leg80Month;leg80Month=function(s){try{if(s&&s.leg&&!s.leg.done){const A=s.leg.acc,pi=legNow(s)-1,py=Math.floor(pi/12);A.mrv=A.mrv||{};
    for(const c of ((s.mcomps&&s.mcomps[s.country])||[]))if(c&&c.name)A.mrv[c.name+'|'+py]=(A.mrv[c.name+'|'+py]||0)+(c.last||0);
    leg81Orders(s);leg81DevMonth(s);}}catch(e){errQuiet(e);}
  f0.apply(this,arguments);try{riv81Month(s);}catch(e){errNote(e,'противостояние');}};}
function leg81Ord(s,id){const A=s.leg.acc;A.ord=A.ord||{};return A.ord[id]=A.ord[id]||{n:0,left:0,done:0,fail:0};}
function leg81OrderPush(s,q){const md=s.models.find(m=>m.status==='prod'&&(q.kind==='moto'?isMoto(m):q.kind==='truck'?isTruck(m):!milOnly(m)))||s.models.find(m=>m.status==='prod');if(!md)return false;
  s.orders=s.orders||[];const O=leg81Ord(s,q.id),ex=s.orders.find(o=>o.id===q.id);
  if(ex&&q.add){ex.n+=q.n;ex.left+=q.n;ex.due=Math.max(ex.due,mi(s)+q.mo);}else s.orders.push({id:q.id,md:md.id,n:q.n,left:q.n,price:Math.round(md.price*(q.k||1)/10)*10,due:q.due!=null?q.due:mi(s)+q.mo,who:q.who,start:mi(s)});
  O.n+=q.n;O.left+=q.n;O.who=q.who;O.done=0;
  addLog(`Заказ: ${q.who} — ${fmtN(q.n)} ${carsWord(q.n,isMoto(md))} «${md.name}»${q.note?` (${q.note})`:''}.`,'good');return true;}
function leg81Orders(s){const Q=LEG81_ORDERS[s.leg.id];if(!Q)return;const A=s.leg.acc;A.oAt=A.oAt||{};
  Q.forEach((q,i)=>{if(A.oAt[i])return;if(mi(s)>=(q.at[0]-1895)*12+q.at[1]){A.oAt[i]=1;leg81OrderPush(s,q);}});}
// заказ из сценария: «выполнен» и «сорван» — по записи журнала хода (13-turn.js)
{const f0=addLog;addLog=function(t,cls){try{const s=G,A=s&&s.leg&&s.leg.acc;if(A&&A.ord){const T=String(t);for(const id in A.ord){const O=A.ord[id];if(!O.who)continue;
    if(T.startsWith('Заказ выполнен: '+O.who)){O.left=0;O.done=1;}else if(T.startsWith('Сорван заказ. '+O.who)){O.fail=1;}}}}catch(_){errQuiet(_);}
  return f0.apply(this,arguments);};}
// место лучшей машины соперника в гонке — для актов «выше соперника»
{const f0=raceResults;raceResults=function(rc,res,mode,info){try{const s=G,R=s&&s.riv;if(R&&!R.done&&rc&&res){const rv=riv81Side(s).rv.toLowerCase();
    const p=res.filter(r=>!r.you&&!r.dnf&&String(r.name||'').toLowerCase().startsWith(rv)).map(r=>r.pos);R.rp=R.rp||{};R.rp[rc.key]=p.length?Math.min(...p):0;}}catch(e){errQuiet(e);}
  return f0.apply(this,arguments);};}
// соперник отвечает: в гонке акта после ответа — сильнее (как «накал», 41-race.js)
{const f0=teamBoost;teamBoost=function(t,rc){const v=f0.apply(this,arguments);try{const s=G,R=s&&s.riv;if(R&&R.boost&&rc&&R.boost[rc.key]&&t&&String(t.n||'').toLowerCase().startsWith(riv81Side(s).rv.toLowerCase()))return v*R.boost[rc.key];}catch(_){errQuiet(_);}return v;};}

/* ---------- противостояние (8.52) ---------- */
function riv81Pair(s){return s&&s.riv?RIV81[s.riv.pair]:null;}
function riv81Side(s){const P=riv81Pair(s);return P?P.sides[s.riv.side]:null;}
function riv81Acts(s){const P=riv81Pair(s);return P?P.acts[s.riv.side]||[]:[];}
function riv81Start(s,L){if(!s||!L||!L.pair||!RIV81[L.pair])return;s.riv={pair:L.pair,side:L.id,rope:0,k:1,acts:{},rp:{},boost:{},log:[],t0:mi(s)};}
function riv81T(a){return (a[0]-1895)*12+a[1];}
function riv81Stake(s,a){return a[7]?Math.round(a[7]*(s.riv.k||1)*Math.max(0.2,cpi(s)/tabAt(CPI,a[0]))/1000)*1000:0;}
function riv81RvName(s){const S=riv81Side(s);return S?S.rv:'';}
// исход условия акта: 1 — взят, -1 — проигран, 0 — ещё рано
function riv81Eval(s,a,i){const c=a[5],t=mi(s),R=s.riv,rv=riv81RvName(s);
  if(c.race){const mr=c.race.startsWith('mr|'),key=mr?c.race.slice(3):c.race,rc=mr?(typeof mrByKey80==='function'?mrByKey80(key):null):RACES.find(r=>r.key===key);if(!rc)return -1;
    const rt=(rc.y-1895)*12+rc.m,log=(s.raceLog||[]).filter(e=>e.key===c.race);
    if(!log.length){if(t>rt+1)return -1;return 0;}
    const me=Math.min(...log.map(e=>e.place||99));if(me>=99||me===0)return -1;
    if(mr){const q=rc.cl&&rc.cl[0],lc=rv.toLowerCase(),hp=q?[q[5],q[6],q[7]].findIndex(x=>String(x||'').toLowerCase().includes(lc)):-1,rp=hp>=0?hp+1:4;return me<=rp?1:-1;}
    const rp=R.rp[c.race];return rp&&me>rp?-1:1;}
  if(c.sales){const [y0,m0,y1,m1]=c.sales,t0=(y0-1895)*12+m0,t1=(y1-1895)*12+m1;if(t<=t1)return 0;const A=s.leg.acc;let me=0,them=0,has=false;
    for(let q=t0;q<=t1;q++){const pi=q+1895*12;me+=A.m[pi]||0;}
    for(let y=y0;y<=y1;y++){const f=(y===y0?m0:0),l=(y===y1?m1:11),part=(l-f+1)/12,v=leg81RvY(s,{rv},y);if(v!=null){has=true;them+=v*part;}}
    R.acts[i].me=me;R.acts[i].them=Math.round(them);if(!has)return me>0?1:-1;return me>=them*(c.k||1)?1:-1;}
  if(c.spd){const me=leg81Fast(s),r=leg81RvFast(rv,s.y);R.acts[i].me=me.v;R.acts[i].them=r?r.v:0;if(me.v&&r&&me.v>r.v)return 1;return t>=riv81T(c.spd)?-1:0;}
  if(c.show){const e=(s.shows||{})[c.show],sh=SHOWS.find(x=>x.id===c.show);if(!sh)return -1;if(e&&e.done){const r=e.res||{};return ((e.aw||[]).length||(r.orders||0)>0||r.medal)?1:-1;}return t>(sh.y-1895)*12+sh.m?-1:0;}
  if(c.order){const O=(s.leg.acc.ord||{})['rv81-'+c.order];if(!O)return -1;if(O.fail)return -1;if(O.done&&O.left===0)return 1;const Q=(RIV81_ORDERS[s.riv.side]||{})[c.order];return Q&&t>riv81T(Q.by)+1?-1:0;}
  if(c.cash){if(s.cash<0)return -1;return t>riv81T(c.cash)?1:0;}
  return 0;}
function riv81Open(s,a,i){const R=s.riv,st=riv81Stake(s,a),S=riv81Side(s),P=riv81Pair(s);R.acts[i]={st:1,stake:st,acc:0,t:mi(s)};
  const big=st>0&&st>s.cash,H=PIONEERS[S.rvHero],img=H&&H.wiki&&IMG[H.wiki]?H.wiki:'';
  const T=`${a[3]}\n${S.head}: «${riv81Quip(s,a)}».\nВызов: ${a[4]}${st?` Ставка — ${money(st)}${R.k>1?` (реванш: ставка в ${String(Math.round(R.k*100)/100).replace('.',',')} раза выше первой)`:''}.`:''}${big?`\nВсё на кон: ставка больше вашей кассы (${money(s.cash)}) — проигрыш уведёт её в минус.`:''}\nКанат противостояния: ${riv81RopeTxt(R.rope)}.`;
  riv81Push({kicker:'Противостояние · '+P.t,title:big?'Всё на кон':`Ход соперника: ${S.rv}`,deck:a[4],img,imgCap:img?S.head:'',text:T,
    choices:st?[[`Принять вызов · ${money(st)}`,'rv81:acc:'+i],['Не отвечать','rv81:dec:'+i]]:[['Принять','rv81:acc:'+i]]},true);}
function riv81Quip(s,a){const S=riv81Side(s),f=a[2],me=s.company;
  const Q={race:[`На трассе посмотрим, чего стоят машины «${me}»`,`Гонки выигрывают не деньги, а люди`,`Пусть приезжают — мы покажем им дорогу`],
    sales:[`Покупатель выберет нас`,`Цифры за год скажут всё`,`Их машины покупают из любопытства — один раз`],
    speed:[`Скорость — это наше ремесло`,`Посмотрим, чья машина первой выйдет за этот предел`],show:[`На салоне решает не мотор, а то, у чьего стенда толпа`],
    order:[`Армии нужны машины, которые доходят до фронта`],cash:[`Посмотрим, хватит ли у них денег до конца`]}[f==='speed'?'speed':f]||['Посмотрим'];
  return Q[hashStr(S.head+'|'+a[0]+a[1])%Q.length];}
function riv81RopeTxt(v){v=Math.round(v);return v>=100?'соперник раздавлен':v<=-100?'вы раздавлены':v>40?`вы далеко впереди (${v})`:v>10?`вы впереди (${v})`:v<-40?`соперник далеко впереди (${v})`:v<-10?`соперник впереди (${v})`:`ровно (${v>0?'+':''}${v})`;}
function riv81Resolve(s,key){const R=s.riv;if(!R)return;const [,what,iS]=key.split(':'),i=+iS,a=riv81Acts(s)[i],A=R.acts[i];if(!a||!A||A.st!==1)return;
  if(what==='acc'){A.acc=1;addLog(`Противостояние: вызов принят — ${a[4]}${A.stake?` Ставка ${money(A.stake)}.`:''}`,'good');
    if(a[5].order){const Q=(RIV81_ORDERS[R.side]||{})[a[5].order];if(Q)leg81OrderPush(s,{id:'rv81-'+a[5].order,n:Q.n,due:riv81T(Q.by),who:Q.who,note:Q.note,kind:RIV81[R.pair].moto?'moto':''});}}
  else{A.st=4;R.rope=clamp(R.rope-a[6]/2,-100,100);R.log.push({i,r:'dec',t:mi(s)});addLog(`Противостояние: вызов без ответа — ${riv81RvName(s)} берёт этот фронт без боя. Канат: ${riv81RopeTxt(R.rope)}.`,'bad');}}
function riv81Done(s,a,i,res){const R=s.riv,A=R.acts[i],S=riv81Side(s),P=riv81Pair(s),win=res>0,w=a[6]*(A.acc?1:0.5);
  A.st=win?2:3;R.rope=clamp(R.rope+(win?w:-w),-100,100);let money0='';
  if(A.acc&&A.stake){s.cash+=win?A.stake:-A.stake;money0=win?` Ставка ${money(A.stake)} — ваша.`:` Ставка ${money(A.stake)} ушла сопернику.`;}
  if(!win&&A.acc)R.k=(R.k||1)*1.5;else if(win)R.k=1;
  R.log.push({i,r:win?'win':'loss',t:mi(s)});
  const H=typeof rivalHero==='function'?rivalHero(S.rv,s):null;let line='';try{if(H)line=heroLine(H,win?'dign':'mock',s,P.t);}catch(_){errQuiet(_);}
  const num=A.me!=null&&A.them!=null?` (${a[2]==='speed'?`${A.me} против ${A.them} км/ч`:`${fmtN(A.me)} против ${fmtN(A.them)}`})`:'';
  riv81Push({kicker:'Противостояние · '+P.t,title:win?`Фронт взят: ${riv81Front(a[2])}`:`Фронт проигран: ${riv81Front(a[2])}`,deck:a[4]+num,own:1,noArt:1,
    text:`${win?'Вы взяли':'Вы проиграли'} этот фронт${num}.${money0}${line?`\n${S.head}: «${line}»`:''}\nКанат противостояния: ${riv81RopeTxt(R.rope)}.${!win&&A.acc?`\nРеванш: следующая ставка — в ${String(Math.round(R.k*100)/100).replace('.',',')} раза выше.`:''}`},true);
  addLog(`Противостояние «${P.t}»: ${win?'фронт взят':'фронт проигран'} — ${riv81Front(a[2])}${num}. Канат: ${riv81RopeTxt(R.rope)}.`,win?'good':'bad');
  if(win&&R.rope>=40)riv81Answer(s,i);}
function riv81Front(f){return {race:'гонка',sales:'продажи',speed:'скорость серийной машины',show:'салон',order:'заказ армии',cash:'деньги'}[f]||f;}
// соперник отвечает, когда вы ушли вперёд: следующая его гонка — сильнее, продажи — ценой (спрос у вас ниже на полгода)
function riv81Answer(s,i){const R=s.riv,A=riv81Acts(s),n=A.findIndex((a,j)=>j>i&&!R.acts[j]);if(n<0)return;const a=A[n],S=riv81Side(s);let t='';
  if(a[2]==='race'&&a[5].race){R.boost[a[5].race.replace(/^mr\|/,'')]=1.04;t=`${S.head} нанял лучших механиков и обещает машину быстрее к следующей гонке.`;}
  else if(a[2]==='sales'){s.duelFx=s.duelFx||[];s.duelFx.push({c:s.country,k:-0.04,until:mi(s)+6});t=`${S.rv} снизил цены: полгода покупатель у вас реже.`;}
  else return;R.log.push({i:n,r:'ans',t:mi(s)});addLog(`Противостояние: соперник отвечает. ${t}`,'bad');}
/* газеты противостояния — в конце месяца, после всех событий: открытая газета в середине хода гасила случайные события,
   заказы и предложения этого месяца (у помощника Chevrolet выпуск падал на четверть) */
let RIV81_Q=[];
function riv81Push(ev,paper){RIV81_Q.push([ev,paper]);}
function riv81Flush(){const Q=RIV81_Q;RIV81_Q=[];for(const [ev,paper] of Q)try{pushEvent(ev,paper);}catch(e){errQuiet(e);}}
{const f0=step;step=function(){try{return f0.apply(this,arguments);}finally{if(RIV81_Q.length)riv81Flush();}};}
function riv81Month(s){const R=s&&s.riv;if(!R||R.done)return;const A=riv81Acts(s),t=mi(s);
  A.forEach((a,i)=>{const X=R.acts[i];if(!X){if(t>=riv81T(a))riv81Open(s,a,i);return;}
    if(X.st===1){const r=riv81Eval(s,a,i);if(r)riv81Done(s,a,i,r);}});
  const over=A.every((a,i)=>R.acts[i]&&R.acts[i].st>1);
  if(Math.abs(R.rope)>=100||over)riv81Final(s);}
function riv81Final(s){const R=s.riv,P=riv81Pair(s),S=riv81Side(s);if(R.done)return;R.done=1;R.fin=R.rope>=100?'crush':R.rope<=-100?'crushed':R.rope>0?'win':R.rope<0?'lose':'draw';
  const W={crush:`Соперник раздавлен: ${S.rv} уступил вам по всем фронтам.`,crushed:`Вы раздавлены: ${S.rv} взял верх по всем фронтам.`,win:`Противостояние за вами: вы впереди по фронтам.`,lose:`Противостояние за соперником: ${S.rv} впереди по фронтам.`,draw:'Ничья: фронты поделены поровну.'}[R.fin];
  riv81Push({kicker:'Противостояние · '+P.t,title:W.split(':')[0],deck:`${P.t} · ${P.yrs}`,own:1,noArt:1,text:`${W}\nКанат: ${riv81RopeTxt(R.rope)}. ${riv81Score(s)}\nКак было на самом деле — в итоге сценария.`},true);}
function riv81Score(s){const L=(s.riv&&s.riv.log)||[],w=L.filter(x=>x.r==='win').length,l=L.filter(x=>x.r==='loss').length,d=L.filter(x=>x.r==='dec').length;return `Фронтов взято ${w}, проиграно ${l}${d?`, без ответа ${d}`:''}.`;}
{const f0=resolve;resolve=function(key){try{if(/^rv81:/.test(key)&&G)riv81Resolve(G,key);}catch(e){errNote(e,'противостояние');}return f0.apply(this,arguments);};}

/* ---------- шкала-«канат» на «Заводе» и в «Империи», итог ---------- */
function riv81RopeHTML(s){const R=s&&s.riv;if(!R)return '';const P=riv81Pair(s),S=riv81Side(s),A=riv81Acts(s),v=clamp(R.rope,-100,100),x=Math.round((v+100)/2);
  const nx=A.map((a,i)=>[a,i]).find(([a,i])=>!R.acts[i]||R.acts[i].st===1);
  const open=nx&&R.acts[nx[1]]&&R.acts[nx[1]].st===1;
  return `<div style="margin-top:10px"><div class="row small"><span><b>Противостояние</b> · ${esc(S.rv)}</span><span class="mo">${esc(riv81RopeTxt(v))}</span></div>
    <div style="position:relative;height:10px;margin-top:4px;border-radius:5px;background:linear-gradient(90deg,#9b2d2d 0%,var(--line) 45%,var(--line) 55%,#2f6b3a 100%)"><i style="position:absolute;left:calc(${x}% - 6px);top:-3px;width:12px;height:16px;border-radius:3px;background:var(--ink);display:block"></i></div>
    <div class="row small muted" style="margin-top:2px"><span>вы раздавлены</span><span>соперник раздавлен</span></div>
    <p class="small" style="margin-top:4px">${esc(riv81Score(s))}${R.k>1?` Реванш: ставка ×${String(Math.round(R.k*100)/100).replace('.',',')}.`:''}</p>
    ${nx?`<p class="small muted" style="margin-top:2px">${open?'Сейчас':'Следующий ход соперника — '+MONTHS[nx[0][1]]+' '+nx[0][0]}: ${esc(open?nx[0][4]:nx[0][3])}</p>`:R.done?'':''}</div>`;}
{const f0=legBarHTML;legBarHTML=function(s){const h=f0.apply(this,arguments);if(!h||!s||!s.riv)return h;try{return h.replace(/<\/div>\s*$/,riv81RopeHTML(s)+'</div>');}catch(_){return h;}};}
{const f0=legEndHTML;legEndHTML=function(s){let h=f0.apply(this,arguments);try{const L=legById(s.leg.id),W=LEG81_WAS[L.id];
    if(W)h=h.replace('<div class="label">В истории</div><ul class="small" style="margin:6px 0 0 18px">',`<div class="label">В истории</div><ul class="small" style="margin:6px 0 0 18px"><li>${esc(W)}</li>`);
    if(s.riv){const P=riv81Pair(s),A=riv81Acts(s),R=s.riv;
      const rows=A.map((a,i)=>{const X=R.acts[i];return `<li>${MONTHS[a[1]]} ${a[0]} · ${esc(riv81Front(a[2]))}: ${esc(a[4])} — <b>${!X?'не наступил':X.st===2?'взят':X.st===3?'проигран':X.st===4?'без ответа':'идёт'}</b></li>`;}).join('');
      h=h.replace('<div class="btns" style="margin-top:10px">',`<div class="card" style="margin-top:10px"><div class="label">Противостояние · ${esc(P.t)}</div><p class="small" style="margin-top:4px">Канат: ${esc(riv81RopeTxt(R.rope))}. ${esc(riv81Score(s))}</p><ul class="small" style="margin:6px 0 0 18px">${rows}</ul></div>
       <div class="card" style="margin-top:10px"><div class="label">Как было · ${esc(P.t)}</div><ul class="small" style="margin:6px 0 0 18px">${P.real.map(r=>`<li>${esc(r.t)}${r.src?` <a class="mo" href="${esc(r.src)}" target="_blank" rel="noopener">источник</a>`:''}</li>`).join('')}</ul></div>
       <div class="btns" style="margin-top:10px">`);}}catch(e){errQuiet(e);}return h;};}
// бриф противостояния — первой газетой: как устроено
{const f0=legBrief;legBrief=function(L){const b=f0.apply(this,arguments);try{const P=L.pair&&RIV81[L.pair];if(P){const S=P.sides[L.id];
    b.text+=`\nПротивостояние с ${S.rv}: ${P.line} По истории соперник делает свои ходы — газета скажет, когда и чем ответить. Каждый фронт двигает канат — от «вы раздавлены» до «соперник раздавлен»; проигранный вызов поднимает следующую ставку в полтора раза.`;b.kicker='Противостояние · '+((DIFFS[G.diff]||{}).name||'');}}catch(e){errQuiet(e);}return b;};}

/* ---------- меню: раздел «Противостояния» и сцена на карточке (81.41 п. 3–5) ---------- */
function leg81Sides(pair){return LEG80.filter(L=>L.pair===pair);}
function leg81PairHTML(pair){const P=RIV81[pair],SD=leg81Sides(pair);if(!P||SD.length<2)return '';const L0=SD[0],ph=(k,S)=>{try{const im=S&&S.face&&IMG[S.face];if(im)return `<div class="ph-oval"><img src="${im.src}" alt="${esc(S.face)}" referrerpolicy="no-referrer"></div>`;/* 0.82: глава фирмы тех лет, а не основатель */return k&&PIONEERS[k]&&typeof portraitHTML==='function'?portraitHTML(k):'';}catch(_){return '';}};
  const a=P.sides[SD[0].id],b=P.sides[SD[1].id];
  return `<div class="race-item leg81" style="margin-top:10px;padding:0;overflow:hidden">
    <div class="leg81-scene" style="position:relative;aspect-ratio:2/1;background:#1b2230">${leg81SceneImg(pair)}
      <div style="position:absolute;left:6px;bottom:6px;width:44px">${ph(a.hero,a)}</div><div style="position:absolute;right:6px;bottom:6px;width:44px">${ph(b.hero,b)}</div></div>
    <div style="padding:8px 10px 10px"><span class="mo">${esc(P.yrs)} · ${esc(P.where)} · уровень: ${esc((DIFFS[legDiff]||{}).name||'')}</span>
      <h3 style="margin-top:2px">${esc(P.t)}</h3><p class="small" style="margin-top:4px">${esc(P.line)}</p>
      <div class="small muted" style="margin-top:4px">сложность ${'●'.repeat(L0.diff)}${'○'.repeat(3-L0.diff)} · ${SD.map(L=>`за ${esc(P.sides[L.id].brand)} — ${L.yrs} ${L.yrs<5?'года':'лет'}`).join(', ')}</div>
      <div class="btns" style="margin-top:8px;flex-wrap:wrap">${SD.map((L,i)=>`<button class="btn sm ${i===0?'primary':''}" data-act="legGo" data-id="${L.id}">Играть за ${esc(P.sides[L.id].brand)}</button>`).join('')}
        <button class="btn sm" data-act="leg81Pass" data-id="${pair}">Паспорт</button></div></div></div>`;}
function leg81SceneImg(id){const im=(typeof SCENE81_IMG!=='undefined'&&SCENE81_IMG[id])||(typeof SC81_CACHE!=='undefined'&&SC81_CACHE[id]);const S=SCENE81[id];
  return `<img data-sc81="${id}" alt="${esc(S?S.cap+' — '+S.sub:'')}" ${im?`src="${im}"`:''} style="display:block;width:100%;height:100%;object-fit:cover">
   ${S?`<div style="position:absolute;left:0;right:0;top:0;padding:6px 10px;background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,0));color:#f4efe2;font-size:13px;letter-spacing:.03em">${esc(S.cap)} <span style="opacity:.75">· ${esc(S.sub)}</span></div>`:''}`;}
{const f0=legCardHTML;legCardHTML=function(L){let h=f0.apply(this,arguments);try{if(SCENE81[L.id])h=h.replace('<div class="race-item" style="margin-top:10px">',`<div class="race-item" style="margin-top:10px"><div style="position:relative;aspect-ratio:2/1;margin:-2px 0 8px;border-radius:6px;overflow:hidden;background:#1b2230">${leg81SceneImg(L.id)}</div>`);}catch(e){errQuiet(e);}return h;};}
openLeg=function(){const solo=LEG80.filter(L=>!L.pair),easy=solo.filter(L=>L.easy),rest=solo.filter(L=>!L.easy);
  openSheet(`<div class="row"><h2>Легендарные сценарии</h2>${G?X:'<button class="iconbtn" data-act="toMenu" aria-label="Назад">×</button>'}</div>
   <p class="small muted" style="margin-top:6px">Поворотные моменты истории моторов: вы — марка в тот самый день. Цель «как в истории» и три звезды; в конце — как было на самом деле. Ваша партия перед стартом сохранится в свободный слот.</p>
   <div class="label" style="margin-top:12px">Уровень</div><div class="btns" style="margin-top:4px;flex-wrap:wrap">${Object.keys(DIFFS).map(k=>`<button class="btn sm ${k===legDiff?'primary':''}" data-act="legDiff" data-v="${k}">${esc(DIFFS[k].name)}</button>`).join('')}</div>
   <p class="small muted" style="margin-top:4px">${esc(legDiffNote(legDiff))}</p>
   <div class="label" style="margin-top:14px">Противостояния</div><p class="small muted" style="margin-top:2px">Две марки, которые сошлись в истории. Выберите сторону — другая делает ходы по истории и отвечает на ваши.</p>${RIV81_ORDER.map(leg81PairHTML).join('')}
   <div class="label" style="margin-top:14px">Для начала</div>${easy.map(legCardHTML).join('')}
   <div class="label" style="margin-top:14px">Все сценарии</div>${rest.map(legCardHTML).join('')}`);
  try{if(typeof scene81Fill==='function')setTimeout(scene81Fill,30);}catch(e){errQuiet(e);}};
function leg81PassHTML(pair){const P=RIV81[pair],SD=leg81Sides(pair);
  return `<p class="small" style="margin-top:6px">${esc(P.line)} <a class="mo" href="${esc(P.lineSrc)}" target="_blank" rel="noopener">↗</a></p>
   ${SD.map(L=>{const S=P.sides[L.id];return `<div class="card" style="margin-top:10px"><h3>За ${esc(S.brand)} · ${esc(legWhen(L))}</h3><p class="small" style="margin-top:4px">${esc(L.story)}</p>
     <div class="label" style="margin-top:8px">Ходы соперника (${esc(S.rv)}) и вызовы</div><ul class="small" style="margin:4px 0 0 18px">${(P.acts[L.id]||[]).map(a=>`<li>${MONTHS[a[1]]} ${a[0]} · ${esc(riv81Front(a[2]))}: ${esc(a[3])} — <i>${esc(a[4])}</i></li>`).join('')}</ul>
     ${legPassHTML(L)}<div class="btns" style="margin-top:8px"><button class="btn sm primary" data-act="legGo" data-id="${L.id}">Играть за ${esc(S.brand)}</button></div></div>`;}).join('')}
   <p class="small muted" style="margin-top:8px">Чем кончилось в истории — в итоге партии.</p>`;}
Object.assign(ACT,{leg81Pass:d=>{const P=RIV81[d.id];if(!P)return;openSheet(`<div class="row"><h2>Паспорт противостояния</h2>${X}</div><h3 style="margin-top:6px">${esc(P.t)} · ${esc(P.yrs)}</h3>${leg81PassHTML(d.id)}
  <div class="btns" style="margin-top:10px"><button class="btn sm" data-act="legOpen">Все сценарии</button></div>`);}});
