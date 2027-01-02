/* ================= 0.89: КОРОБКА, МАССА И ТЕМП РАННИХ ГОНОК (ТЗ 89.7, 89.14 п. 1) =================
   89.7. Автор: «Разница в массе 200 кг, но ТТХ всё равно в пользу более тяжёлой машины — не понимаю».
   1. Число передач — настоящее, по коробке (решение автора): у планетарной и ремённой две, у трёхступенчатой три — во все годы, у игрока и у
      соперников (раньше: до 1905 года три, после — четыре у всех). Мотор тянет в верхней половине оборотов: ниже половины оборотов передачи тяга
      падает (постоянный момент). У коробок с тремя и более передачами соседние передачи перекрывают этот провал — для них разгон и наибольшая
      скорость те же, что с рядом 0.88 (замер test/zamer89-lap.js); у двухскоростной между передачами дыра: с низшей она уходит на 35 % оборотов высшей. Автоматы с
      гидротрансформатором и вариатор провала не имеют. В расчёте без заезда — та же дыра: время разгона 0,3–0,8 наибольшей скорости с коробкой
      против ровной тяги, вес — доля разгона в круге по типу трассы (как у массы, MASS88.w). Мотоциклы — как были.
   2. Предел поправки на массу — плавный (mSoft89 вместо жёсткого 0,87–1,15): две машины разной массы не получают одну и ту же поправку.
   3. Заявка: на кнопке машины — мощность, масса, разгон и итог для этой трассы той же мерой, что в расчёте (rankOf с типом трассы; время ∝ сила^−0,56);
      порядок кнопок — по итогу; по нажатию — таблица сравнения своих машин и причина простыми словами; наибольшая скорость — для покрытия этой гонки.
   89.14 п. 1. Автор: Кубок Вандербильта 1909 — победитель 150 км/ч в среднем, в истории 101,3. Замер (test/zamer89-pace.js, чистый проезд лучшей
      машины поля): 85 гонок 1900–1914 годов с известной средней — в среднем на 29 % мимо, 64 дальше 10 % (Вандербильт 1906 — ×1,53, Лион 1914 —
      ×1,40, Париж — Мадрид — ×0,79). Показанная средняя — честная физика заезда: длина участка на время победителя. Причины: участок в 5–7 км —
      кусок круга в 20–100 км, и поворотов, деревень и переездов на нём не столько, сколько на всём круге; до 1919 года сцепление на грунте и
      щебне стояло 1,1–1,2 (с 1919 года дорожная поправка 0.85 даёт 0,72); в истории в среднюю входят смена шин и заправка.
      Поправка — состояние дороги этой гонки: один множитель скорости на всех (сцепление и наибольшая скорость — через сопротивление, мощность и
      разгон с места прежние), подобранный на старте так, чтобы расчётный проезд лучшей машины соперников давал среднюю из паспорта. Множитель
      общий для игрока и соперников — расстановка сил прежняя. Гонкам без средней в паспорте — среднее по годам. Расчёт без заезда — время от
      паспортной средней. */
/* ---------- 1. коробка: число передач ---------- */
const GEARS89={g1:2,g2:3,g3:3,g4:2,g5:4,g6:3,g7:4,g8:4,g9:2,g10:5,g11:3,g13:3,g15:1,g16:4,g17:5,g18:6,g19:6,g81pf:2},GTC89={g8:1,g9:1,g11:1,g13:1,g15:1,g16:1,g17:1,g81pf:1};
const GRAT89={1:[1.02],2:[.36,1.02],3:[.42,.7,1.02],4:[.3,.52,.76,1.02],5:[.27,.43,.6,.8,1.02],6:[.24,.36,.5,.66,.83,1.02],7:[.22,.32,.44,.57,.71,.86,1.02]};
const GB89={r:.5,min:.35,v1:.3,v2:.8};   // r — доля оборотов передачи, ниже которой тяга падает
const GBC89=new Map();
function gearN89(g,dep){if(!g)return 0;if(GEARS89[g.id])return GEARS89[g.id];if(g.base&&!dep){let b=null;try{b=byId(GEARBOX,g.base);}catch(e){errQuiet(e);}const n=b&&b!==g?gearN89(b,1):0;if(n)return n;}
  const t=String(g.name||''),m=/(\d)\s*(?:скорост|передач|ступен)/i.exec(t);if(m)return clamp(+m[1],1,7);if(/ариатор/i.test(t))return 1;
  const W=[[/[Дд]вух/,2],[/[Тт]р[её]х/,3],[/[Чч]етыр[её]х/,4],[/[Пп]яти/,5],[/[Шш]ести/,6],[/[Сс]еми/,7]].find(x=>x[0].test(t));return W?W[1]:0;}
// коробка машины: {n — передач, R — верх каждой передачи в долях наибольшей скорости, tc — гидротрансформатор или вариатор, hole — есть провал тяги}
function gearBox89(md){try{if(!md||!md.e||isMoto(md))return null;const g=parts(md).g;if(!g||g.moto)return null;let B=GBC89.get(g);if(B)return B;let n=gearN89(g);if(!n)n=(g.y||1900)<1905?3:4;
    let tc=GTC89[g.id]||/ариатор|трансформатор|автомат/i.test(g.name||'')?1:0;if(g.base&&GTC89[g.base])tc=1;const R=GRAT89[n]||GRAT89[4];B={n,R,tc,id:g.id,eff:g.eff||0,name:g.name||'',hole:!tc&&n>1&&R.some((x,i)=>i&&.96*R[i-1]<GB89.r*x-.001)?1:0};GBC89.set(g,B);return B;}catch(e){errQuiet(e);return null;}}
function gearsOf89(md){const B=gearBox89(md);return B?B.n:0;}
function gearRatios89(md){const B=gearBox89(md);return B?B.R:null;}
function gearsTxt89(B){return !B?'':B.n===1&&B.tc?'вариатор':B.n+' '+plural(B.n,'передача','передачи','передач')+(B.tc&&B.n>1?', автомат':'');}
// доля тяги на скорости v (в долях наибольшей) при разгоне: низшая передача, которая ещё не на пределе оборотов
function gearPull89(B,u){const R=B.R;let i=0;while(i<R.length-1&&u>=.96*R[i])i++;return i>0&&!B.tc&&u<GB89.r*R[i]?Math.max(GB89.min,u/(GB89.r*R[i])):1;}
// время разгона v1→v2 (м/с) с коробкой и с ровной тягой; mu — предел по сцеплению (0 — без предела)
function accGear89(st,B,v1,v2,mu,flat){const g=9.81,m=st.kg,vm=st.vmax||30;let v=Math.max(.5,v1),t=0;while(v<v2&&t<300){const k=flat?1:gearPull89(B,v/vm);let a=(st.P*k/Math.max(v,3.5)-st.kd*v*v-st.crr*m*g)/m;if(mu)a=Math.min(mu*g*.56,a);if(a<=.01)return 999;if(v+a*.05>=v2){t+=(v2-v)/a;break;}v+=a*.05;t+=.05;}return t;}
function gearQ89(st,B,v1,v2,mu){if(!B||!B.hole||!st||!(st.vmax>3))return 1;const a=accGear89(st,B,v1,v2,mu,0),b=accGear89(st,B,v1,v2,mu,1);return a<999&&b<999&&b>0?Math.max(1,a/b):1;}
// машина: коробка в числах и разгон с её провалом (0–60 почти всегда упирается в сцепление — там разница мала)
{const f0=carStats;carStats=function(md,prep,y){const st=f0.apply(this,arguments);try{const B=st&&gearBox89(md);if(B){st.gb89=B;if(B.hole&&!st.gq89){let w=1;try{w=parts(md).w.grip||1;}catch(e){errQuiet(e);}const mu=.75*w;st.gq89=1;
      if(st.acc<999)st.acc*=gearQ89(st,B,.5,16.7,mu);if(st.acc30<999)st.acc30*=gearQ89(st,B,.5,8.33,mu);}}}catch(e){errQuiet(e);}return st;};}
{const f0=acc2Of88,C=new WeakMap();acc2Of88=function(st){const o=f0.apply(this,arguments);try{const B=st&&st.gb89;if(!o||!B||!B.hole||o.t>=999)return o;let q=C.get(st);if(!q){q={t:o.t*gearQ89(st,B,o.a/3.6,o.b/3.6,.75*(st.grip||1)),a:o.a,b:o.b};C.set(st,q);}return q;}catch(e){errQuiet(e);return o;}};}
// расчёт без заезда: сила с провалом коробки. У коробок без провала множитель ровно 1 — расстановка сил прежняя
function gearK89(md,prep,y,t){try{const B=gearBox89(md);if(!B||!B.hole||md.g84||md.legRace)return 1;const st=carStats(md,prep,y),vm=st.vmax,q=gearQ89(st,B,GB89.v1*vm,GB89.v2*vm,0),w=MASS88.w[t]!==undefined?MASS88.w[t]:MASS88.w0;return 1/((1-w)+w*q);}catch(e){errQuiet(e);return 1;}}
{const f0=rankOf;rankOf=function(md,prep,y,t){return f0.apply(this,arguments)*gearK89(md,prep,y,t);};}
// заезд: коробка у машины, ранний переход вниз и провал тяги ниже половины оборотов передачи
// У коробок без провала (три передачи и больше, автоматы) темп прежний, как с рядом 0.88: переход вниз и тяга — прежние, а пауза переключения короче
// во столько раз, во сколько переходов от первой до высшей больше прежних трёх (пять передач — четыре перехода по 3/4 паузы): разгон тот же
{const f0=mkRaceCar;mkRaceCar=function(e,y,trk){const c=f0.apply(this,arguments);try{if(c.cls!=='moto'){const B=gearBox89(e.md);if(B&&c.gr&&c.gr.length===B.n){c.gb89=B;if(B.n>4)c.shT82=(c.shT82||1)*3/(B.n-1);}}}catch(x){errQuiet(x);}return c;};}
{const f0=carStep;carStep=function(c,T,h){const B=c.gb89;if(!B||!B.hole||c.rev||c.dnf)return f0.apply(this,arguments);const v=c.vx,G0=c.gr;let g=c.gear;
    if(g>1&&c.shift<=0&&v>.5&&v<GB89.r*G0[g-1]&&v<.8*G0[g-2]){c.gear=--g;c.shift=.2*(c.shT82||1);}
    if(g<2||v>=GB89.r*G0[g-1])return f0.apply(this,arguments);
    const P0=c.P;c.P=P0*Math.max(GB89.min,v/(GB89.r*G0[g-1]));try{return f0.apply(this,arguments);}finally{c.P=P0;}};}
// малый ход: плохая дорога отнимает сцепление на скорости, а не у машины, которая трогается или ползёт, — до 4 м/с сцепление прежнее, к 10 м/с
// поправка дороги возвращается целиком. Иначе в яме с грязью (сцепление 0,34, сопротивление всемеро) тяга на колёсах меньше сопротивления:
// соперник, сбросивший ход в грязи, вставал насовсем («Вандербильт» 1909, дорога ×0,77), машина с проколом у финиша не доезжала (svc.js)
function paceLow89(c){const k=c.pg89;if(!(k<1))return 1;const v=Math.abs(c.vx);return v>=10?1:1/(k+(1-k)*clamp((v-4)/6,0,1));}
{const f0=carStep;carStep=function(c){const q=paceLow89(c);if(q===1)return f0.apply(this,arguments);c.grip*=q;try{return f0.apply(this,arguments);}finally{c.grip/=q;}};}
{const f0=aiControl;aiControl=function(c){const q=paceLow89(c);if(q===1)return f0.apply(this,arguments);c.grip*=q;try{return f0.apply(this,arguments);}finally{c.grip/=q;}};}
/* ---------- 2. масса: плавный предел поправки ---------- */
// до ±10 % массы поля (у лёгкой — до −9 %) поправка равна отношению масс; дальше растёт всё медленнее и стремится к +18 % и −15 %, не достигая их
function mSoft89(K){const d=K-1,a=Math.abs(d),d0=d>0?.10:.09,L=d>0?.18:.15;return !(a>d0)?K:1+(d>0?1:-1)*(d0+(L-d0)*(1-Math.exp(-(a-d0)/(L-d0))));}
/* ---------- 3. темп гонок до 1919 года: состояние дороги по паспорту гонки (89.14 п. 1) ---------- */
const PACE89={y0:1895,y1:1918,e:1,lo:.55,hi:1.4,vhi:1.1,c:1.17,off:0,
  def:{road:[[1895,1],[1900,.97],[1906,.86],[1914,.84],[1918,.88]],hill:[[1895,1],[1901,.8],[1914,.8],[1918,.85]],oval:[[1907,.82],[1918,.85]]}};
function paceSec89(t){t=String(t||'');let q=/(\d+):(\d\d):(\d\d)/.exec(t);if(q)return +q[1]*3600+ +q[2]*60+ +q[3];q=/^(\d+):(\d\d)(?:[.,]\d+)?(?:\s|$)/.exec(t);if(q)return +q[1]*60+ +q[2];
  q=/(?:(\d+)\s*[hч])?\s*(?:(\d+)\s*(?:m|мин))?\s*(?:([\d.,]+)\s*(?:s|с))?/.exec(t);return q?(+q[1]||0)*3600+(+q[2]||0)*60+(parseFloat((q[3]||'0').replace(',','.'))||0):0;}
// средняя победителя в истории, км/ч: из паспорта или по дистанции и времени («5:14» на 552 км — часы и минуты)
function paceHist89(rc){try{const P=pass80(rc)||{};if(P.avg>5)return P.avg;let s=paceSec89(P.tm);const km=P.km||rc.km;if(s>60&&km/s*3600>230)s*=60;const v=s>60&&km>0?km/s*3600:0;return v>5&&v<230?v:0;}catch(e){errQuiet(e);return 0;}}
function paceOn89(rc){return !!rc&&!PACE89.off&&rc.y>=PACE89.y0&&rc.y<=PACE89.y1&&!rc.match&&!rc.dx&&!rc.rec&&!rc.kind&&['road','circuit','hill','oval','endurance'].includes(rc.t);}
function paceDef89(rc){const D=PACE89.def;return tab82(rc.t==='hill'?D.hill:rc.t==='oval'?D.oval:D.road,rc.y);}
// расчётная средняя машины на участке, м/с: профиль скорости автопилота (повороты, разгон, тормоза) и разгон с места
// Состояние дороги — по сухой: на мокром старте расчёт шёл по мокрой дороге, и поправка съедала дождь целиком (дождь — сверху, 77b-tyres89.js)
function paceEst89(c,T){const w0=R&&R.wetK;if(w0)R.wetK=0;try{T.eta82={};const tm=etaProf82(c,T),n=T.n;let t;if(T.closed)t=tm[n]*T.raceLen/T.len;else{const a=T.startIdx||0,b=Math.min(n,Math.round(a+T.raceLen/T.step));t=tm[b]-tm[a];}T.eta82={};return T.raceLen/(t*1.03+4);}finally{if(w0)R.wetK=w0;}}
function paceSet89(c,s){const gk=s>1?Math.pow(s,1.6):Math.pow(s,PACE89.e);c.grip*=gk;c.pg89=(c.pg89||1)*gk;/* быстрее истории машину не разгоняем: прибавка — сцеплением, скорость — не больше 8 % */if(!(c.P>0)||!(c.vtop>3))return;const v0=c.vtop,R0=c.crr*c.m*GRAV;let v=v0*Math.min(s,PACE89.vhi),kd=(c.P-R0*v)/(v*v*v);
  if(!(kd>c.kd*.35)){kd=c.kd*.35;v=v0;for(let i=0;i<30;i++){const f=kd*v*v*v+R0*v-c.P,df=3*kd*v*v+R0;v=Math.max(3,v-f/df);}}c.kd=kd;c.gr=c.gr.map(x=>x*v/v0);c.vtop=v;}
// множитель скорости для поля: лучшая машина соперников — на среднюю из паспорта. Счёт — по шагам (step() — один шаг, true — готово, ответ в .s):
// оценка каждой машины и каждое приближение — отдельный шаг, чтобы заявка могла считать кусками (pacePrev89)
function paceSolver89(rc,T,cars){const J={s:1,done:0},h=paceHist89(rc),A=cars.filter(c=>c.cls!=='moto'&&!c.you&&c.vtop>3),L=A.length?A:cars.filter(c=>c.cls!=='moto'&&c.vtop>3),tgt=h/3.6*PACE89.c;let i=0,best=null,vb=0,s=0,it=0;
  const end=v=>{J.s=v;J.done=1;return true;},f=q=>{const k=Object.assign(Object.create(Object.getPrototypeOf(best)),best);k.gr=best.gr.slice();paceSet89(k,q);return paceEst89(k,T);};
  J.step=()=>{if(J.done)return true;if(!L.length)return end(1);if(!(h>5))return end(paceDef89(rc));
    if(i<L.length){const c=L[i++],v=paceEst89(c,T);if(v>vb){vb=v;best=c;}if(i<L.length)return false;if(!best)return end(1);s=clamp(tgt/vb,PACE89.lo,PACE89.hi);return false;}
    const v=f(s);if(Math.abs(v/tgt-1)<.004)return end(Math.abs(s-1)<.02?1:s);s=clamp(s*Math.pow(tgt/v,.9),PACE89.lo,PACE89.hi);return ++it>=7?end(Math.abs(s-1)<.02?1:s):false;};
  return J;}
function paceSolve89(rc,T,cars){const J=paceSolver89(rc,T,cars);while(!J.step());return J.s;}
{const f0=startRace;startRace=function(setup){const r=f0.apply(this,arguments);try{const rc=setup&&setup.rc;if(R&&R.cars&&R.trk&&!R.demo&&paceOn89(rc)&&!R.ps89){const s=paceSolve89(rc,R.trk,R.cars);R.ps89=s;PACE89_S[rc.key]={s,y:G?G.y:0};if(s!==1){R.cars.forEach(c=>{paceSet89(c,s);c.ps89=s;});R.trk.eta82={};}}}catch(e){errQuiet(e);}return r;};}
const PACE89_S={};
// расчёт без заезда: время победителя — от средней из паспорта (раньше — 0,55 наибольшей скорости на любой трассе: «Тарга» 1906 — 92 км/ч против 47)
{const f0=raceCalc;raceCalc=function(setup){const C=f0.apply(this,arguments);try{const rc=setup.rc;if(!paceOn89(rc)||raceHours82(rc))return C;const h=paceHist89(rc),L=C.res.filter(r=>r.fin>0&&!r.dnf&&r.cls!=='moto');if(!(h>5)||!L.length)return C;
    const f1=Math.min(...L.map(r=>r.fin)),k=(C.info.len/(h/3.6*(.985+.03*Math.random())))/f1;C.res.forEach(r=>{if(r.fin>0)r.fin*=k;if(r.gap82!==undefined)r.gap82*=k;});}catch(e){errQuiet(e);}return C;};}
/* ---------- 4. заявка: скорость на покрытии этой гонки, кнопки машин, сравнение и причина (89.7 п. 1–3) ---------- */
// множитель скорости гонки до старта: как на старте, по полю соперников и дороге. Считается раз на гонку и год партии (от месяца не зависит).
// Проверка 2 января: первый счёт — 150–310 мс подряд (поле соперников, трасса, гоночная линия, оценка каждой машины), на телефоне — 0,6–1,2 с
// замирания при открытии заявки. Теперь лист заявки открывается сразу, вместо скорости — «…», а счёт идёт после показа малыми шагами: поле —
// трасса (та, что уже построена для схемы в заявке) — гоночная линия по одному проходу (lineSteps) — машины — по одной оценке — по одному
// приближению; между кусками страница живёт. Готово — лист перерисовывается с числом. Попутно: настоящая карта трассы к этому времени
// загружена (realLoad) — раньше первый счёт мог пройти по условной трассе. Вне листа (расчёт, наборы) — сразу, как было.
const PACE89_P={},PACE89_J={};let PACE89_UI=0,PACE89_T=null;
function paceKey89(rc){return rc.key+'|'+(G?G.y+'|'+(G.diff||''):'');}
// трасса, построенная для схемы в заявке (40e-setupmap.js), — второй раз её не строим
{const f0=smapBuild;smapBuild=function(s,rc){if(!rc||!paceOn89(rc))return f0.apply(this,arguments);const b0=buildTrack,r0=Math.random;let T=null;buildTrack=function(){return T=b0.apply(this,arguments);};Math.random=mulberry32(hashStr('smap|'+rc.key));/* своё зерно: множитель дороги от запуска к запуску один */
  try{return f0.apply(this,arguments);}finally{buildTrack=b0;Math.random=r0;if(T)PACE89_T={key:rc.key,T};}};}
// счёт по шагам: step() — один шаг, true — готово, ответ в .s; n, max, at, mx — шагов, длиннейший шаг (мс), какой и длиннейшие по видам:
// 0 — поле, 1 — трасса, 2 — гоночная линия, 3 — машины, 4 — оценки и подбор
function paceJob89(rc){const J={s:paceDef89(rc),done:0,n:0,max:0,at:0,mx:[0,0,0,0,0]},rnd=mulberry32(hashStr(rc.key));let st=0,ai=null,T=null,LS=null,S=null;
  const one=()=>{if(st===0){ai=raceField(rc,G,1,[]).filter(e=>e&&e.md&&!isMoto(e.md));if(!ai.length)return true;st=1;return false;}
    if(st===1){const q=PACE89_T;if(J.ui&&q&&q.key===rc.key){T=q.T;PACE89_T=null;}
      else if(J.ui&&typeof SMAP!=='undefined'&&SMAP&&SMAP.key===rc.key&&SMAP.wait&&(J.w=(J.w||0)+1)<150){J.hold=1;return false;}   // схему трассы ещё строят (грузится карта) — подождём её трассу
      else T=buildTrack(rc,Math.max(...ai.map(e=>carStats(e.md,e.prep,rc.y).vmax)));st=2;return false;}
    if(st===2){if(!LS){const k=lineKey(T),c=T.line||k&&LINE_CACHE.get(k);if(c){T.line=c;st=3;return false;}LS=lineSteps(T);}if(LS.next()){linePut(T,LS.line);st=3;}return false;}
    if(st===3){S=paceSolver89(rc,T,ai.map((e,i)=>mkRaceCar(Object.assign({},e,{num:i+10}),rc.y,T)));st=4;return false;}
    if(S.step()){J.s=S.s;return true;}return false;};
  J.step=()=>{if(J.done)return true;const r0=Math.random,t0=performance.now(),q=st;Math.random=rnd;try{if(one())J.done=1;}catch(e){errQuiet(e);J.done=1;}finally{Math.random=r0;}const dt=performance.now()-t0;J.n++;if(dt>J.max){J.max=dt;J.at=q;}if(dt>J.mx[q])J.mx[q]=dt;return !!J.done;};
  return J;}
function paceLazy89(){return PACE89_UI>0&&typeof window!=='undefined'&&!!window.setTimeout&&typeof requestAnimationFrame==='function';}
function pacePend89(rc){return paceLazy89()&&paceOn89(rc)&&PACE89_P[paceKey89(rc)]===undefined;}
function pacePrev89(rc){if(!paceOn89(rc))return 1;const k=paceKey89(rc);if(PACE89_P[k]!==undefined)return PACE89_P[k];
  if(paceLazy89()){paceAsync89(rc,k);return paceDef89(rc);}   // лист заявки: пока идёт счёт — среднее по годам; число на листе — «…»
  const J=paceJob89(rc);while(!J.step());return PACE89_P[k]=J.s;}
// лист заявки этой гонки ещё на экране? (RS и RRS живут и после закрытия листа)
function paceShown89(rc){try{if(R||sheet.hidden)return 0;if(typeof RS!=='undefined'&&RS&&RS.key===rc.key&&sb.querySelector('[data-act="rset"],[data-act="rEntry"]'))return 1;if(typeof RRS!=='undefined'&&RRS&&RRS.key===rc.key&&sb.querySelector('[data-act="rxSet"]'))return 2;}catch(e){errQuiet(e);}return 0;}
function paceAsync89(rc,k){if(PACE89_J[k])return;const J=PACE89_J[k]=paceJob89(rc);J.ui=1;const fin=()=>{delete PACE89_J[k];PACE89_P[k]=J.s;PACE89.job=J;try{const w=paceShown89(rc);if(w===1)renderRaceSetup(true);else if(w===2){const y=sb.scrollTop;racerRaceSheet();sb.scrollTop=y;}}catch(e){errQuiet(e);}},
    run=()=>{if(R){delete PACE89_J[k];return;}/* гонка началась — на старте множитель посчитают заново */const t0=performance.now();do{if(J.step()){fin();return;}if(J.hold){J.hold=0;window.setTimeout(run,30);return;}}while(performance.now()-t0<40);window.setTimeout(run,0);};   // кусок — до 40 мс
  window.setTimeout(()=>{try{if(typeof realLoad==='function')realLoad(rc,run);else run();}catch(e){errQuiet(e);run();}},140);}   // после показа листа и после схемы трассы (она строится через 30 мс)
{const f0=renderRaceSetup;renderRaceSetup=function(){PACE89_UI++;try{return f0.apply(this,arguments);}finally{PACE89_UI--;}};renderRaceSetup.orig=f0.orig||f0;}
{const f0=racerRaceSheet;racerRaceSheet=function(){PACE89_UI++;try{return f0.apply(this,arguments);}finally{PACE89_UI--;}};}
// наибольшая скорость машины на покрытии этой гонки, км/ч: сопротивление качению дороги (грунт ×1,5, пляж ×1,6) и состояние дороги до 1919 года
function vSurf89(st,rc){if(pacePend89(rc)){pacePrev89(rc);return '…';}return Math.round(vSurfF89(st,rc));}   // лист заявки, счёт ещё идёт — «… км/ч»
function vSurfF89(st,rc){try{if(!st||!rc||!(st.P>0))return (st&&st.vmax||0)*3.6;const terr=TERR[trackCfg(rc).terr]||TERR.dirt,g=9.81,m=st.kg,R0=st.crr*(terr.crr||1)*m*g;let v=st.vmax||20;for(let i=0;i<30;i++){const f=st.kd*v*v*v+R0*v-st.P,df=3*st.kd*v*v+R0;v=Math.max(3,v-f/df);}
    const s=pacePrev89(rc);return v*Math.min(s,PACE89.vhi)*3.6;}catch(e){errQuiet(e);return (st&&st.vmax||0)*3.6;}}
// почему скорость в заявке меньше паспортной — одной строкой рядом (иначе «98 л. с. — около 100 км/ч» читается как ошибка)
function vNote89(st,rc){try{if(!st||!rc)return '';const va=Math.round(st.vmax*3.6),vs=vSurf89(st,rc);if(!(vs<va-3))return '';const t=terrName(trackCfg(rc)),old=paceOn89(rc)&&pacePrev89(rc)<.98;
    return `<p class="small muted v89n" style="margin-top:6px">${old?`Скорость — для этой гонки: ${t}, дорога ${rc.y} года. На ровном асфальте машина даёт ${va} км/ч.`:`Скорость — для покрытия этой гонки: ${t}. На ровном асфальте машина даёт ${va} км/ч.`}</p>`;}catch(e){errQuiet(e);return '';}}
function statsLine89(st,rc){return statsLine(st).replace(/^\d+ км\/ч/,vSurf89(st,rc)+' км/ч');}
// итог на этой трассе: во сколько раз дольше лучшей из своих (расчёт: время ∝ сила^−0,56)
function lagPct89(r,best){return r>0&&best>0?(Math.pow(best/r,.56)-1)*100:0;}
function lagTxt89(p,only){return only?'':p<.25?'быстрее всех здесь':p>50?'намного медленнее':p<9.95?'медленнее на '+String(Math.round(p*10)/10).replace('.',',')+' %':'медленнее на '+Math.round(p)+' %';}
function carRows89(s,rc,e,cars){const moto=cars.length&&isMoto(cars.find(m=>m.id===e.car)||cars[0]),L=cars.filter(m=>isMoto(m)===moto).map(m=>({m,st:carStats(m,e.prep,rc.y),r:rankOf(m,e.prep,rc.y,rc.t)})),best=Math.max(...L.map(x=>x.r));L.forEach(x=>{x.lag=lagPct89(x.r,best);});
  return L.sort((a,b)=>b.r-a.r).concat(cars.filter(m=>isMoto(m)!==moto).map(m=>({m,st:carStats(m,e.prep,rc.y),r:0,lag:-1})));}
function carChips89(s,rc,e,i,cars,md){const L=carRows89(s,rc,e,cars),one=L.filter(x=>x.lag>=0).length<2,n1=v=>v.toFixed(1).replace('.',',');
  const h=L.map(x=>{const a=acc2Of88(x.st),t=x.lag<0?'':lagTxt89(x.lag,one);return `<button class="chip ${x.m.id===md.id?'on':''}" data-act="rset" data-i="${i}" data-k="car" data-v="${x.m.id}">${esc(x.m.name)}<small>${Math.round(x.st.hp)} л.с. · ${fmtN(x.st.kg)} кг${a&&a.t<999?` · ${a.a}–${a.b} за ${n1(a.t)} с`:''}</small>${t?`<small class="${x.lag<.25?'good':''}">${t}</small>`:''}</button>`;}).join('');
  const can=L.filter(x=>x.lag>=0).length>1&&!isMoto(md);
  return `<div class="chips">${h}</div>${can?`<button class="linkbtn" style="margin-top:6px" data-act="rCmp89">${RS&&RS.cmp89?'Скрыть сравнение ▴':'Сравнить машины ▾'}</button>${RS&&RS.cmp89?cmpHTML89(s,rc,e,L.filter(x=>x.lag>=0),md):''}`:''}`;}
// причина простыми словами: A и B — {m, st, r}
function why89(A,B,rc){const out=[],nm=x=>'«'+x.m.name+'»',va=vSurfF89(A.st,rc),vb=vSurfF89(B.st,rc),dv=Math.max(1,Math.round(Math.abs(va-vb))),V=Math.abs(va-vb)>=.5?(va>vb?A:B):null,O=V===A?B:A,dk=Math.abs(A.st.kg-B.st.kg),H=dk>=15?(A.st.kg>B.st.kg?A:B):null,Lt=H===A?B:A;
  if(V){const dh=Math.round(V.st.hp-O.st.hp),ge=(V.st.gb89&&V.st.gb89.eff||0)-(O.st.gb89&&O.st.gb89.eff||0);const c=dh>=2?`: мотор сильнее на ${dh} л.с.`:ge>.009?': её коробка теряет меньше':V.st.kd<O.st.kd*.98?': кузов меньше сопротивляется воздуху':'';
    out.push(H===V?`${nm(V)} быстрее на прямой на ${dv} км/ч${c}. На разгоне и в поворотах проигрывает: тяжелее на ${fmtN(Math.round(dk))} кг.`:H?`${nm(V)} быстрее на прямой на ${dv} км/ч${c} и легче на ${fmtN(Math.round(dk))} кг.`:`${nm(V)} быстрее на прямой на ${dv} км/ч${c}.`);}
  else if(H)out.push(`${nm(Lt)} легче на ${fmtN(Math.round(dk))} кг: выигрывает на разгоне и в поворотах.`);
  for(const x of [A,B]){const g=x.st.gb89,o=x===A?B:A;if(g&&g.hole&&!(o.st.gb89&&o.st.gb89.hole))out.push(`У ${nm(x)} ${g.n===2?'две передачи':gearsTxt89(g)}: между ними мотор теряет тягу.`);}
  const ra=Math.round(A.st.rel*100),rb=Math.round(B.st.rel*100);if(Math.abs(ra-rb)>=3)out.push(`${nm(ra>rb?A:B)} надёжнее: ${Math.max(ra,rb)} % против ${Math.min(ra,rb)} %.`);
  const F=A.r>=B.r?A:B,p=lagPct89(Math.min(A.r,B.r),Math.max(A.r,B.r));out.push(p<.25?'На этой трассе машины почти равны.':`Итог на этой трассе: ${nm(F)} быстрее на ${String(Math.round(p*10)/10).replace('.',',')} %.`);return out.join(' ');}
function cmpHTML89(s,rc,e,L,md){try{const me=L.find(x=>x.m.id===md.id)||L[0],C=[me].concat(L.filter(x=>x!==me).slice(0,2)),n1=v=>v.toFixed(1).replace('.',','),A0=acc2Of88(me.st),rng=A0?[A0.a/3.6,A0.b/3.6]:null;
    const a2=x=>{if(!rng)return 999;const t=accPow88(x.st,x.st.kg,rng[0],rng[1]);return t<999?t*gearQ89(x.st,x.st.gb89,rng[0],rng[1],.75*(x.st.grip||1)):999;};
    const F=[['Мощность',x=>`${Math.round(x.st.hp)} л.с.`,x=>x.st.hp],['Масса',x=>`${fmtN(x.st.kg)} кг`,x=>-x.st.kg],['Л.с. на тонну',x=>String(hpTon88(x.st)),x=>x.st.hp/x.st.kg],['Скорость здесь',x=>`${vSurf89(x.st,rc)} км/ч`,x=>vSurf89(x.st,rc)],
      ['Разгон 0–60',x=>x.st.acc<999?`${n1(x.st.acc)} с`:'—',x=>-x.st.acc],[A0?`Разгон ${A0.a}–${A0.b}`:'Разгон',x=>{const t=a2(x);return t<999?`${n1(t)} с`:'—';},x=>-a2(x)],['Коробка',x=>x.st.gb89?gearsTxt89(x.st.gb89):'—',x=>x.st.gb89?(x.st.gb89.hole?0:1):0],
      ['Надёжность',x=>`${Math.round(x.st.rel*100)} %`,x=>x.st.rel],['Итог здесь',x=>x.lag<.25?'быстрее всех':x.lag>50?'намного медленнее':'+'+String(Math.round(x.lag*10)/10).replace('.',',')+' % времени',x=>-x.lag]];
    const other=me.lag<.25?C[1]:L[0];
    return `<table class="pl" style="margin-top:6px"><tr><th></th>${C.map(x=>`<th class="n">${esc(x.m.name)}</th>`).join('')}</tr>${F.map(f=>{const v=C.map(f[2]),mx=Math.max(...v),eq=v.every(q=>Math.abs(q-mx)<=Math.abs(mx)*.004+1e-9);return `<tr><td>${f[0]}</td>${C.map((x,j)=>`<td class="n ${!eq&&Math.abs(v[j]-mx)<=Math.abs(mx)*.004+1e-9?'good':''}">${f[1](x)}</td>`).join('')}</tr>`;}).join('')}</table>
      ${other?`<p class="small" style="margin-top:6px">${esc(why89(me,other,rc))}</p>`:''}<p class="small muted" style="margin-top:4px">«Итог здесь» — та же мера, что в расчёте гонки: скорость, разгон, масса и надёжность для этого типа трассы.</p>`;}catch(x){errQuiet(x);return '';}}
Object.assign(ACT,{rCmp89:()=>{if(!RS)return;RS.cmp89=!RS.cmp89;renderRaceSetup(true);}});
// совет: двухскоростная коробка — поставить коробку с тремя-четырьмя передачами
{const f0=raceAdvice;raceAdvice=function(rc,e,md,st,s){const a=f0.apply(this,arguments);try{const B=a&&md&&gearBox89(md);if(!B||!B.hole)return a;const pr=e.prep||0,r0=rankOf(md,pr,rc.y,rc.t);
    const best=unlockedP(GEARBOX,s,false).filter(g=>!g.moto&&g.id!==md.g&&gearN89(g)>=3).map(g=>({g,r:rankOf(Object.assign({},md,{g:g.id}),pr,rc.y,rc.t)})).sort((p,q)=>q.r-p.r)[0];
    if(best&&best.r>r0*1.004)a.tips.push(`Коробка: у «${md.name}» две передачи, между ними мотор теряет тягу. ${best.g.name} — быстрее на ${String(Math.round(lagPct89(r0,best.r)*10)/10).replace('.',',')} %: поставьте её на модель в конструкторе.`);}catch(x){errQuiet(x);}return a;};}
// заявка гонщика: скорость — на покрытии гонки, коробка, итог вместо безымянной «силы», причина словами
{const f0=carCmp87;carCmp87=function(s,rc){let h=f0.apply(this,arguments);if(!h)return h;try{const X=s.racer,w=racerWorksIn(rc,s),S=RRS;RRS=Object.assign({},S,{works:w.n});const m0=racerRaceMd(s,rc),p0=aiPrep(rc);RRS=Object.assign({},S,{works:''});const m1=racerRaceMd(s,rc),p1=X.car.prod?(S.works?1:S.prep):2;RRS=S;
    const A={m:{name:'Заводская '+brandShort(w.n)},st:carStats(m0,p0,rc.y),r:rankOf(m0,p0,rc.y,rc.t)},B={m:{name:X.car.name},st:carStats(m1,p1,rc.y),r:rankOf(m1,p1,rc.y,rc.t)},best=Math.max(A.r,B.r),g=(x,y)=>x>y*1.004?'good':'',it=x=>{const p=lagPct89(x.r,best);return p<.25?'быстрее':'+'+String(Math.round(p*10)/10).replace('.',',')+' % времени';};
    h=h.replace(/<tr><td>Скорость<\/td>.*?<\/tr>/,`<tr><td>Скорость здесь</td><td class="n ${g(vSurf89(A.st,rc),vSurf89(B.st,rc))}">${vSurf89(A.st,rc)} км/ч</td><td class="n ${g(vSurf89(B.st,rc),vSurf89(A.st,rc))}">${vSurf89(B.st,rc)} км/ч</td></tr>`)
      .replace(/<tr><td>Сила на этой трассе<\/td>.*?<\/tr>/,`<tr><td>Коробка</td><td class="n">${A.st.gb89?gearsTxt89(A.st.gb89):'—'}</td><td class="n">${B.st.gb89?gearsTxt89(B.st.gb89):'—'}</td></tr><tr><td>Итог здесь</td><td class="n ${g(A.r,B.r)}">${it(A)}</td><td class="n ${g(B.r,A.r)}">${it(B)}</td></tr>`);
    h+=`<p class="small" style="margin-top:6px">${esc(why89(A,B,rc))}</p>`;}catch(e){errQuiet(e);}return h;};}
