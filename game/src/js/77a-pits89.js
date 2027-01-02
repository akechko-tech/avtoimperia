/* ================= 0.89: ПИТ-ЛЕЙН — СТЕНКА, ЧЕСТНЫЙ ПРЕДЕЛ, БЕНЗИН (ТЗ 89.1, 89.2, 89.3) =================
   89.1. Было: после заезда в боксы машина шла прямо по бетонной стенке — стенка начиналась через 4 м после линии пит-лейна и уходила
   наискось той же линией, что и «рельс»; вбок рельс двигал не быстрее 5 м/с, вперёд — до 45 м/с, а съезд брался на любой скорости.
   Стало: стенка начинается там, где дорожка уже отошла от трассы (plWall89); поперечный ход рельса считается от скорости — успеть
   до начала стенки (pitSide83); рядом со стенкой машина всегда целиком со стороны пит-лейна (plKeep89); если к началу стенки на ту
   сторону уже не успеть — на рельс машина не берётся: «ПРОЕХАЛИ СЪЕЗД», следующий шанс через круг (plCan89). Соперник и автопилот
   перед съездом заранее встают к краю со стороны боксов и сбрасывают ход так, чтобы успеть.
   89.2. Было: «не больше 80 км/ч» на экране, а предел держался только 26 м у своего бокса (83.29), дальше — до 161 км/ч.
   Стало: с черты въезда до черты выезда (plZone89: у ряда боксов) все машины идут не быстрее предела своего года и серии; линия видна —
   поперечная черта и знак перед ней; до черты — «СЪЕЗД В БОКСЫ · тормозите до N», с черты — «ПИТ-ЛЕЙН · не больше N».
   За скорость отвечает автопилот: вёл он — штрафа нет. Штраф — только когда управление передано так поздно, что до черты уже не
   затормозить (мера — тормозной путь в миг передачи): добавка ко времени остановки. Соперникам — то же правило.
   Остановка мерится долей гонки (83.30): где честный предел отнимает больше, короче работа бригады, а не быстрее машина.
   Годы и серии без предела — как было.
   Штрафы: «Формула-1» — «стоп-энд-гоу» на 10 с (Atlas F1, «The F1 Rulebook», 2000); NASCAR с 1991 года — за превышение на въезде
   машину держат в боксе 15 с (Википедия, «1991 NASCAR Winston Cup Series»); «Инди» и Ле-Ман — 10 с, оценка.
   89.3. Было: бак считан по расходу соперников (газ по расчёту), а игрок с газом в пол тратил больше — после полной заправки
   бензина не хватало до финиша; указатель обещал «хватит» по среднему расходу.
   Стало: расход машины игрока не больше расчётного для этой гонки (fuelGuard89) — стиль меняет запас, но без бензина после
   заправки по плану не оставляет; прогноз — по расходу на боевом ходу (без старта, заезда в боксы и стоянки); «хватит» — только
   с запасом 5 %, иначе «впритык» другим цветом. */
const PL89={hw:1.0,mar:0.4,      // половина ширины машины и запас до стенки, м
  car:2.4,                        // стенка начинается, где дорожка отошла от края трассы на ширину машины с запасом, м (или на 0,9 своего наибольшего)
  aLat:12,slope:0.22,tLat:1.25,   // поперёк: ускорение не больше 12 м/с², уклон пути не круче 0,22; на переход со края трассы — 1,25 с
  lead:320,                       // м до съезда: соперник и автопилот встают к краю со стороны боксов
  share:0.04,minStop:1.2,         // остановка — не больше 4 % гонки; стоянка не короче 1,2 с
  zIn:40,zOut:30,                 // черта предела — за 40 м до первого занятого бокса и через 30 м после последнего (оценка)
  fuCap:0.97,fuBank:2.5,fuOk:1.05};// бензин: расход игрока — не больше 0,97 расчётного; запас на рывки — 2,5 % бака; «хватит» — с запасом 5 %
const PEN89={gp:{s:10},stock:{s:15},indy:{s:10,est:1},lm:{s:10,est:1}};
// предел скорости в пит-лейне этой гонки, км/ч (0 — предела нет)
function pitLim89(rc){rc=rc||(typeof R!=='undefined'&&R?R.rc:null);if(!rc)return 0;try{const L=plLimit81(rc);if(L)return L;const P=pitProc81(rc);return P&&P.vlim||0;}catch(e){errQuiet(e);return 0;}}
/* Черты предела. Предел держат между чертой въезда и чертой выезда пит-лейна (formula1.com, «Why are there pit lane speed limits in F1
   and how are they measured?»: «applies between the entry line and exit line», знак — у черты въезда). Черта стоит у самого пит-лейна,
   перед боксами, а не там, где дорожка съезда отходит от трассы: в Сильверстоуне от съезда до выезда по карте 780 м за стенкой, боксы
   занимают меньше половины. Поэтому зона предела — ряд занятых боксов с запасом; до черты дорожка съезда — как в годы без предела
   (pitSpeed83), к черте машина тормозит до предела. Без этого остановка в гонке на два круга отнимала на 3 с больше. */
function plZone89(T){const P=T&&T.pl;if(!P)return null;const Rr=typeof R!=='undefined'?R:null;if(P.z89&&P.z89.R===Rr&&Rr)return P.z89;let a=P.sIn,b=P.sOut0;
  if(!Rr||!Rr.cars||!Rr.cars.length||Rr.trk!==T)return {R:null,a,b};
  try{if(P.form==='lane'){let lo=1e9,hi=-1e9;for(const c of Rr.cars){const bx=plBox81(c,T);if(bx.s<lo)lo=bx.s;if(bx.s>hi)hi=bx.s;}const h=(P.slotUse||P.slot||10)/2;
      if(hi>=lo){a=clamp(lo-h-PL89.zIn,P.sIn,P.sOut0);b=clamp(hi+h+PL89.zOut,a,P.sOut0);}}}catch(e){errQuiet(e);}
  return P.z89={R:Rr,a,b};}
// ---------- 89.1: стенка ----------
// где начинается стенка, м от линии финиша
function plWall89(P,trk){const W=trk.W,g=s=>plD81(P,s)-P.lw-W/2;let mx=0;for(let s=P.sIn;s<=P.sOut0;s+=P.ds)mx=Math.max(mx,g(s));
  const need=Math.min(PL89.car,mx*0.9),cap=P.sIn+4+(P.sOut0-P.sIn)*0.3;let s=P.sIn+4;while(s<cap&&g(s)<need)s+=1;return s;}
// настоящие концы стенки по точкам трассы (стенка стоит между соседними точками, где она задана)
function plEnds89(trk){const P=trk.pl;if(!P)return;P.w0=P.w1=undefined;if(P.form!=='lane'||!trk.plWall)return;const st=trk.step,n=trk.n;let a=null,b=null;
  for(let k=Math.floor(P.s0/st)-2;k<=Math.ceil(P.s1/st)+2;k++){const j=((k%n)+n)%n;if(trk.plWall[j]>0&&trk.plWall[(j+1)%n]>0){if(a===null)a=k*st;b=(k+1)*st;}}
  if(a!==null){P.w0=a;P.w1=b;}}
{const f0=pitLaneBuild;pitLaneBuild=function(trk){const r=f0.apply(this,arguments);try{if(trk.pl)plEnds89(trk);}catch(e){errQuiet(e);}return r;};}
function plWallAt89(T,s){const P=T.pl;if(!P||P.w0===undefined||s<P.w0||s>P.w1)return 0;const f=s/T.step,i=Math.floor(f),t=f-i,n=T.n,a=T.plWall[((i%n)+n)%n],b=T.plWall[(((i+1)%n)+n)%n];return a>0&&b>0?a+(b-a)*t:Math.max(a||0,b||0);}
// наименьшее смещение оси машины от оси трассы, при котором она целиком со стороны пит-лейна (−1e9 — стенки рядом нет)
function plSafe89(T,c,s){const P=T.pl;if(!P||P.w0===undefined)return -1e9;const h=plLen81(c)/2+0.5;if(s<P.w0-h||s>P.w1+h)return -1e9;
  // машина идёт вдоль дорожки: мерка — от оси полосы; стенка — против носа, середины и хвоста (где стенка и полоса расходятся, берётся худшее)
  const f=plFast81(P,s,T.W),add=0.45+PL89.hw+PL89.mar;let m=-1e9;for(const k of [-1,0,1]){const q=clamp(s+k*(h-0.5),P.w0,P.w1),v=plWallAt89(T,q)+add+f-plFast81(P,q,T.W);if(v>m)m=v;}return m;}
// рядом со стенкой машина на рельсе — всегда за ней (зовёт pitTick81)
function plKeep89(c,T){if(!c.pitRail)return;const sf=plSafe89(T,c,c.pS);if(c.pLat<sf){c.pLat=sf;if(c.lv83<0)c.lv83=0;}}
// мерка — от оси быстрой полосы: дорожка уходит от трассы сама (в Монако — на 0,4 м за метр), машина идёт вдоль неё;
// на сколько левее оси полосы ей можно быть у начала стенки
function plOff89(T,c){const P=T.pl;return plSafe89(T,c,P.w0)-plFast81(P,P.w0,T.W)+0.1;}
// успеет ли машина к началу стенки встать со стороны пит-лейна: поперечный ход — от скорости
function plCan89(T,c,s,lat,v){const P=T.pl;if(!P||P.w0===undefined)return true;const h=plLen81(c)/2+0.5,need=plOff89(T,c)-(lat-plFast81(P,s,T.W));if(need<=0)return true;
  const d=P.w0-h-1-s;if(d<=0)return false;const t=d/Math.max(3,v);return need<=Math.min(PL89.aLat*t*t/4,PL89.slope*d);}
// поперёк до начала стенки: столько, чтобы успеть; дальше — прежний плавный ход
{const f0=pitSide83;pitSide83=function(c,tgt,v,dt){const T=R&&R.trk,P=T&&T.pl;
    if(P&&P.w0!==undefined&&dt>0){const h=plLen81(c)/2+0.5;if(c.pS<P.w0-h){const W=T.W,fl=plFast81(P,c.pS,W),need=plOff89(T,c)+0.1-(c.pLat-fl);if(need>0){const dR=P.w0-h-1-c.pS,tR=Math.max(dt,dR/Math.max(3,v));
          const base=f0.call(this,c,Math.max(tgt,fl),v,dt),s=Math.max(base,plFast81(P,c.pS+v*dt,W)-fl+Math.min(need,1.6*need/tR*dt));c.lv83=s/dt;return s;}}}
    // дорожка уходит вбок вместе с трассой — машина идёт вместе с ней, а не догоняет
    let ff=0;if(P&&P.form==='lane'&&dt>0&&v>0.5&&c.pS>P.sIn-20&&c.pS<P.sOut0)ff=plFast81(P,c.pS+v*dt,T.W)-plFast81(P,c.pS,T.W);
    return f0.apply(this,arguments)+ff;};}
// поздний заезд: на рельс машина не берётся
function plMiss89(c,T,s){if(!R)return;const P=T.pl,lat=c.lat*P.sd,me=c.player&&R.mode==='drive';
  if(me){if(!pitOpen(c,T)||c.wait||c.inWater||c.stopT>0||c.svc===2)return;
    const would=c.autoPit?s>=PITL.sA&&s<PITL.sIn+12:s>PITL.sA+4&&s<PITL.sIn+5&&lat>T.W/2+0.7&&c.vx>1&&!(!c.svc&&!c.pitCall&&c.prog<300&&!c.lap);if(!would)return;}
  else if(!(c.wantPit&&s>=PITL.sA&&s<PITL.sIn+12)||c.stopT>0)return;
  if(R.time-(c.missT89===undefined?-99:c.missT89)<8){c.missT89=R.time;return;}c.missT89=R.time;c.missN89=(c.missN89||0)+1;
  if(me)rMsg(c.autoPit&&c.lap<T.cfg.laps-2?'ПРОЕХАЛИ СЪЕЗД — ЗАЕДЕМ НА СЛЕДУЮЩЕМ КРУГЕ':'ПРОЕХАЛИ СЪЕЗД',2.2);}
{const f0=pitTryEnter;pitTryEnter=function(c,T){const P=T&&T.pl;
    if(P&&P.w0!==undefined&&c&&!c.pitRail&&!c.dnf&&c.fin===null){const s=pitS(T,c);
      if(s>=PITL.sA-1&&s<P.w0+20&&!plCan89(T,c,s,c.lat*P.sd,Math.max(0,c.vx))){try{plMiss89(c,T,s);}catch(e){errQuiet(e);}return false;}}
    const r=f0.apply(this,arguments);if(r)try{c.ln89=0;if(c.player&&R.mode==='drive'&&!c.ho89)c.ho89=pitLate89(c,T);}catch(e){errQuiet(e);}return r;};}
// ---------- 89.2: честный предел ----------
// с линии въезда до линии выезда — предел; до линии рельс тормозит к нему (pitTick81)
{const f0=pitSpeed83;pitSpeed83=function(c,T,bx){if(!pitLim89(R&&R.rc))return f0.apply(this,arguments);const lim=pitVLim(c),Z=plZone89(T);if(!Z||!c.pitRail||!(c.pS<Z.a-1.5||c.pS>Z.b))return lim;
    const K=pitMan83(c),fast=Math.max(lim,Math.min(R.rc&&R.rc.t==='oval'?PSP83.oval:PSP83.v,(c.vtop||30)*PSP83.k)*K.vk);   // вне черт — ход дорожки, как в годы без предела
    // где дорожка уходит вбок (в Индианаполисе — на десятки метров), быстрее не едут: поперёк машина идёт не быстрее 4 м/с, иначе отстаёт от дорожки и потом ползёт к боксу
    let sl=0;const P=T.pl;for(let q=c.pS;q<=c.pS+40;q+=8)sl=Math.max(sl,Math.abs(plFast81(P,q+4,T.W)-plFast81(P,q,T.W))/4);const f2=sl>0.02?Math.max(lim,Math.min(fast,4/sl)):fast;
    return c.pS>Z.b?f2:Math.min(f2,Math.sqrt(lim*lim+2*K.dec*0.9*(Z.a-1.5-c.pS)));};}
// скорость, с которой приходят на съезд: к черте — уже на пределе, до стенки — успеть перейти на дорожку
{const f0=pitEntry83;pitEntry83=function(c,T){let v=f0.apply(this,arguments);try{const P=T.pl;if(P){const K=pitMan83(c),lim=pitVLim(c);
      if(pitLim89(R&&R.rc))v=Math.min(v,Math.sqrt(lim*lim+2*K.dec*0.8*Math.max(0,plZone89(T).a-P.s0-6)));
      if(P.w0!==undefined)v=Math.min(v,(P.w0-plLen81(c)/2-1.5-P.s0)/PL89.tLat);v=Math.max(v,lim);}}catch(e){errQuiet(e);}return v;};}
// миг передачи управления: хватает ли тормозного пути до черты
function pitLate89(c,T){const P=T.pl;if(!P||!pitLim89(R.rc))return null;const lim=pitVLim(c),v=Math.max(0,c.vx);let d=plZone89(T).a-pitS(T,c);if(d<-40)d+=T.len;d=Math.max(0,d);
  const need=v>lim?(v*v-lim*lim)/(2*pitMan83(c).dec):0;return {late:need>d+0.5,need,d,v};}
function pitPen89(rc){const q=PEN89[pitSer81(rc)]||PEN89.indy;return {real:q.s,est:!!q.est,t:Math.round(clamp(pitShown81(q.s),2,4))};}
// соперник и автопилот: заранее к краю со стороны боксов; соперник решил заехать — это и есть его «передача управления»
{const f0=aiControl;aiControl=function(c,T,dt){try{const P=T&&T.pl;if(P&&P.w0!==undefined&&c.wantPit&&!c.pitRail&&!c.dnf&&c.fin===null&&pitOpen(c,T)){let d=PITL.sA-pitS(T,c);if(d<-60)d+=T.len;
        if(d<PL89.lead&&d>-60&&(c.laneT===undefined||d<140))c.laneT=P.sd*(T.W/2-1.25);}}catch(e){errQuiet(e);}
    const r=f0.apply(this,arguments);
    try{if(c&&!(c.player&&R.mode==='drive')&&T&&T.pl){if(c.wantPit){if(!c.wp89){c.wp89=1;c.ho89=pitLate89(c,T);}}else{c.wp89=0;if(!c.pitRail)c.ho89=null;}}}catch(e){errQuiet(e);}return r;};}
// игрок: автопилот взял машину — передача управления; руль снова у игрока — счёт заново
{const f0=playerControl;playerControl=function(c,dt){const r=f0.apply(this,arguments);try{if(c&&c.player&&R&&R.trk&&R.trk.pl){if(c.apit){if(!c.ho89)c.ho89=pitLate89(c,R.trk);}else if(!c.pitRail)c.ho89=null;}}catch(e){errQuiet(e);}return r;};}
// черта: скорость на ней; штраф — только за позднюю передачу управления
{const f0=pitTick;pitTick=function(c,T,dt){
    // управление взято вовремя, а ход всё ещё велик (мокро, стёртые шины) — рельс дотормаживает к черте сам: вёл автопилот, штрафа не бывает
    try{const P=T.pl,zA=P?plZone89(T).a:0;if(P&&c.pitRail===1&&c.pS<zA-1.5&&!(c.ho89&&c.ho89.late)&&pitLim89(R.rc)){const lim=pitVLim(c),d=zA-1.5-c.pS,K=pitMan83(c),v=c.vx,a=(v*v-lim*lim)/(2*Math.max(0.5,d));
        if(v>lim&&a>K.dec*0.9){const want=Math.sqrt(lim*lim+2*K.dec*0.9*d),base=v>want+6?14:K.dec,ex=Math.min(a,26)-base;if(ex>0)c.vx=Math.max(lim,v-ex*dt);}}}catch(e){errQuiet(e);}
    const r=f0.apply(this,arguments);try{const P=T.pl;if(P&&c.pitRail===1&&!c.ln89&&c.pS>=plZone89(T).a){c.ln89=1;c.vLine89=c.vx;
        if(pitLim89(R.rc)&&c.ho89&&c.ho89.late&&c.vx>pitVLim(c)+0.56){const q=pitPen89(R.rc);c.pen89=q.t;c.penN89=(c.penN89||0)+1;(R.pen89=R.pen89||[]).push({n:c.drvName||c.label,you:!!c.you,v:c.vx,t:q.t});
          if(c.player&&R.mode==='drive')rMsg('ШТРАФ: ПОЗДНО ТОРМОЗИЛИ ПЕРЕД ПИТ-ЛЕЙНОМ — +'+q.t+' С СТОЯНКИ',3.2);}}
      if(!c.pitRail&&c.ln89){c.ln89=0;if(!(c.player&&R.mode==='drive'))c.ho89=null;}}catch(e){errQuiet(e);}return r;};}
// доля гонки: сколько отнимает дорога по пит-лейну на пределе и сколько остаётся бригаде
function pitCut89(c,T,t){if(!pitLim89(R.rc)||!T.pl)return t;let lap=0,tm=null;try{tm=etaProf82(c,T);lap=tm[T.n];}catch(e){errQuiet(e);}if(!(lap>5)){lap=T.len/Math.max(12,(c.vtop||40)*0.6);tm=null;}
  const P=T.pl,K=pitMan83(c),lim=pitVLim(c),Z=plZone89(T),Lz=Math.max(0,Z.b-Z.a),n=T.n,st=T.step,fast=Math.max(lim,Math.min(R.rc&&R.rc.t==='oval'?PSP83.oval:PSP83.v,(c.vtop||30)*PSP83.k)*K.vk);
  // мимо пит-лейна по трассе — по профилю круга; по дорожке — съезд и выезд её ходом, между чертами на пределе, торможение к боксу и разгон от него
  const at=s=>{const u=s/st,k=Math.floor(u/n);return k*lap+tm[Math.floor(u-k*n)];},trk=tm?Math.max(0,at(P.s1)-at(P.s0)):(P.s1-P.s0)*lap/T.len;
  const lane=Math.max(0,Math.max(0,Z.a-P.s0+P.s1-Z.b)/fast+Lz/lim+lim/2*(1/(K.dec*0.72)+1/K.acc)-trk);
  c.cut89={race:lap*T.cfg.laps,lane,t0:t};return clamp(PL89.share*lap*T.cfg.laps-lane,Math.min(t,PL89.minStop),t);}
{const f0=pitPlan;pitPlan=function(c,T){const S=f0.apply(this,arguments);try{const t=pitCut89(c,T,S.t);if(t<S.t){S.t=t;const J=c.job81;if(J&&J.real>0){J.shown=t;J.k=J.real/t;}}
      if(c.pen89>0){S.t+=c.pen89;S.what=S.what.concat(['штраф '+c.pen89+' с']);}}catch(e){errQuiet(e);}return S;};}
{const f0=pitDone;pitDone=function(c){const r=f0.apply(this,arguments);if(c)c.pen89=0;return r;};}
// надписи: до черты — «СЪЕЗД В БОКСЫ · тормозите до N», с черты до линии выезда — «ПИТ-ЛЕЙН · не больше N»
function pitHudTxt89(){const m=R&&R.me,T=R&&R.trk;if(!m||!T||!T.pl||R.mode!=='drive'||m.dnf||m.fin!==null)return '';const L=pitLim89(R.rc);if(!L)return '';const P=T.pl;
  const Z=plZone89(T);if(m.pitRail===1&&m.pS<Z.a||!m.pitRail&&m.apit===1)return 'СЪЕЗД В БОКСЫ · тормозите до '+L+' км/ч';
  if(m.pitRail===1||m.pitRail===3&&m.pS<Z.b)return 'ПИТ-ЛЕЙН · не больше '+L+' км/ч';if(m.pitRail===3&&m.pS<P.sOut0)return 'ПИТ-ЛЕЙН';/* за чертой выезда предела нет */return '';}
{const f0=pitHUD;pitHUD=function(){const r=f0.apply(this,arguments);try{const t=pitHudTxt89(),el=t&&document.getElementById('rPit');
      if(el&&el.textContent!==t){el.textContent=t;el.hidden=false;el.className='r-pit lane';el.dataset.s='89|'+t;}}catch(e){errQuiet(e);}return r;};}
// черта и знак в 3D: белая полоса поперёк дорожки на линии въезда и выезда, перед линией въезда — знак с числом
function pl3Line89(S,lit){const T=R3.T,P=T&&T.pl;if(!P)return;const L=pitLim89(T.rc);if(!L)return;const n=T.n,st=T.step,sd=P.sd,W=T.W,i0=S[0].i,i1=S[S.length-1].i;
  const inCh=s=>{const j=((Math.floor(s/st)%n)+n)%n;return j>=i0&&j<i1;};
  const pt=(ss,lat,dy)=>{const f=ss/st,j0=((Math.floor(f)%n)+n)%n,j1=(j0+1)%n,t=f-Math.floor(f),pa=T.pts[j0],pb=T.pts[j1],na=T.N[j0],nb=T.N[j1],o=sd*lat;
    return [pa[0]+(pb[0]-pa[0])*t+(na[0]+(nb[0]-na[0])*t)*o,pl3Y81(j0,o)*(1-t)+pl3Y81(j1,o)*t+dy,pa[2]+(pb[2]-pa[2])*t+(na[1]+(nb[1]-na[1])*t)*o];};
  const lo=s=>P.form==='lane'?Math.max(W/2+0.1,plD81(P,s)-P.lw+0.1):W/2+0.2,hi=s=>P.form==='lane'?plD81(P,s)+P.lw-0.3:W/2+PLN81.road-0.2;
  const Z=plZone89(T);for(const s of [Z.a,Z.b]){if(!inCh(s))continue;mbGrid(lit,[[pt(s-0.2,lo(s),0.016),pt(s-0.2,hi(s),0.016)],[pt(s+0.2,lo(s),0.016),pt(s+0.2,hi(s),0.016)]],null,[240,236,226],MID.matte);R3.pl89=(R3.pl89||0)+1;}
  // знак: белый щит с красным кругом и числом, лицом к подъезжающим, за внешним краем дорожки, за 8 м до черты
  const sS=Z.a-8;if(!inCh(sS)||typeof X3!=='function')return;const j=((Math.floor(sS/st)%n)+n)%n,tt=T.T[j],nn=T.N[j],c=pt(sS,hi(sS)-.05,0)/* дальше уже стена гаражей */,ry=Math.atan2(tt[0],tt[1]);
  pBox(lit,c[0],c[1]-0.1,c[2],0.05,1.75,0.05,'#6a6e74',MID.matte,0);pBox(lit,c[0],c[1]+1.6,c[2],0.03,1.1,0.55,'#e9e6dc',MID.paint,Math.atan2(nn[0],nn[1]));
  const lab=r3dLabel('pl89|'+L,128,128,(g,w,h)=>{g.fillStyle='#f3f0e6';g.fillRect(0,0,w,h);g.strokeStyle='#c8281e';g.lineWidth=13;g.beginPath();g.arc(w/2,h/2,w/2-12,0,6.2832);g.stroke();
    g.fillStyle='#15161a';let fs=62;const F=()=>{g.font='bold '+fs+'px "Arial Black",Impact,sans-serif';};F();const tx=String(L);while(g.measureText(tx).width>w*0.58&&fs>14){fs-=2;F();}g.textAlign='center';g.textBaseline='middle';g.fillText(tx,w/2,h*0.53);});
  if(!lab)return;let X=null;for(const a of [ry+Math.PI/2,ry-Math.PI/2]){const q=X3(a,1,[c[0],c[1]+1.6,c[2]]),v=r3dXf({r:q.r,s:1,t:[0,0,0]},[1,0,0]);if(v[0]*tt[0]+v[2]*tt[1]<0)X=q;}if(!X)return;
  r3dSignQuad(lab,r3dXf(X,[0.045,0.02,-0.53]),r3dXf(X,[0.045,0.02,0.53]),r3dXf(X,[0.045,1.08,-0.53]),r3dXf({r:X.r,s:1,t:[0,0,0]},[1,0,0]));R3.pl89=(R3.pl89||0)+10;}
if(typeof r3dChunkExtras==='function'){const f0=r3dChunkExtras;r3dChunkExtras=function(S,lit){const r=f0.apply(this,arguments);try{pl3Line89(S,lit);}catch(e){errQuiet(e);}return r;};}
// ---------- 89.3: бензин ----------
// расход машины игрока — не больше расчётного для этой гонки: бак считан на одну остановку при любом стиле
function fuelGuard89(c,f0,p0){const T=R.trk;if(!T||!T.cfg||!T.cfg.pits||c.noStop82||!(c.fu083>0)||!(c.fuelRate>0)){c.cap89=0;return;}
  const cap=c.cap89=c.fuelRate*c.fu083*PL89.fuCap,df=f0-c.fuel,dp=c.prog-p0;if(c.pitRail||df<0||dp<=0||dp>60)return;
  let B=(c.bank89===undefined?PL89.fuBank:c.bank89)+cap*dp-df;if(B<0){c.fuel=Math.min(100,c.fuel-B);B=0;}c.bank89=Math.min(PL89.fuBank,B);
  // боевой ход — для прогноза: без старта, заезда в боксы на автопилоте и стоянок
  if(!c.apit&&!(c.stopT>0)&&!c.svc&&c.prog>T.len*0.12){c.fuF89=(c.fuF89||0)+(f0-c.fuel);c.fuD89=(c.fuD89||0)+dp;}}
{const f0=raceTick;raceTick=function(dt){const me=R&&R.me,on=!!(me&&R.mode==='drive'&&me.fuelRate>0&&!R.done&&!me.dnf&&me.fin===null),f=on?me.fuel:0,p=on?me.prog:0,tn=R&&R.fuT83;const r=f0.apply(this,arguments);
    try{if(on&&R&&R.me===me){if(!tn&&R.fuT83&&R.fuK83&&me.fuF89)me.fuF89*=Math.max(1,R.fuK83[1]);/* поле подстроило расход — прогноз не лучше настоящего */fuelGuard89(me,f,p);}}catch(e){errQuiet(e);}return r;};}
// прогноз машины игрока: до первых метров — расчётный потолок, дальше — свой расход на боевом ходу
{const f0=fuelPer83;fuelPer83=function(c){if(!(c&&c.player&&c.cap89>0&&R&&R.mode==='drive'&&R.trk))return f0.apply(this,arguments);
    const D=c.fuD89||0,k=clamp(D/Math.max(200,R.trk.len*0.6),0,1);return c.cap89*(1-k)+(D>1?c.fuF89/D:c.cap89)*k;};}
// указатель: 'ok' — хватит с запасом 5 %, 'tight' — впритык, 'pit' — до плановой заправки хватит, 'low' — не хватит, 'bad' — бак почти пуст
function fuelState89(c,T){if(!c||!c.fuelRate)return '';if(c.fuel<12)return 'bad';const need=fuelNeed(c,T);if(c.fin!==null||need<=1)return 'ok';if(c.fuel>=need*PL89.fuOk)return 'ok';if(c.fuel>=need)return 'tight';
  // до финиша не хватит, но впереди боксы и до них бензина хватает — это плановая дозаправка, пугать нечем: «ДО БОКСОВ»
  try{if(T.pit&&!c.noStop82&&!c.pitRail&&pitOpen(c,T)&&R&&R.rc&&c.fuel>=(apit81Dist(c,T)+60)*fuelPer83(c)*PL89.fuOk)return 'pit';}catch(e){errQuiet(e);}return 'low';}
{const f0=raceHUD;raceHUD=function(){const r=f0.apply(this,arguments);try{const F=R.follow,fb=document.getElementById('bFuel'),bx=document.getElementById('fuelBox');if(F&&fb&&bx){const s=fuelState89(F,R.trk);
        if(s==='tight')fb.style.background='#d9d24a';else if(s==='pit')fb.style.background='var(--brass)';const t=s==='tight'?'ВПРИТЫК':s==='low'?'НЕ ХВАТИТ':s==='pit'?'ДО БОКСОВ':'ТОПЛИВО',n=bx.firstChild;if(n&&n.nodeType===3&&n.nodeValue!==t)n.nodeValue=t;
        if(bx.dataset&&bx.dataset.f89!==s){bx.dataset.f89=s;bx.style.color=s==='tight'?'#d9d24a':s==='low'?'#e8894a':'';}}}catch(e){errQuiet(e);}return r;};}
