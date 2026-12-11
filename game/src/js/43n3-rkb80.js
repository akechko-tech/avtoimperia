/* ===== 0.80, блок 7 (ТЗ 8.7): ГОНОЧНОЕ КБ — МАШИНА ПО УЗЛАМ =====
   Слово автора: «Сейчас при развитии болидов достаточно примитивно. Ты платишь какую-то сумму денег, и у тебя просто на какие-то
   проценты улучшается твой автомобиль… Было бы правильнее, чтобы была видна карточка узлов в автомобиле, и можно было работать по
   отдельным узлам, их совершенствовать и оплачивать за их развитие. И другие команды могли обращаться и покупать какую-то партию
   этих узлов».
   Было (43n-formula61.js): шесть одинаковых ступеней доводки (lv), каждая +3 % мощности, −2 % веса кузова, −1,5 % сопротивления.
   Стало: у формульной машины семь своих гоночных узлов, у каждого — свой уровень (car.u = {e,g,c,k,w,b,f}). Основа узла (ступень 0) —
   по-прежнему серийная модель-донор; уровни — работа гоночного КБ, принадлежат машине и с донором не меняются.
   В заезд узлы идут через ту же точку, что и прежние ступени, — carBase (16-carstats.js), подготовка 3: rkbK80(md,y).

   ВСЕ ЧИСЛА НИЖЕ — ОЦЕНКА ИГРЫ, на проверку автору.
   1. Что даёт один уровень узла (RKB_U80):
        мотор              +3 % мощности (и к потолку мощности формулы после 1960 года)   — как прежняя ступень
        топливо и наддув   +1,5 % мощности (и к потолку)
        коробка            +0,8 % КПД передачи, −2 % веса коробки
        рама и подвеска    −3 % веса рамы, +1 % сцепления
        тормоза            +4 % замедления
        шины               +1,5 % сцепления
        кузов и аэро       −2 % веса кузова, −1,5 % сопротивления воздуха                  — как прежняя ступень
      Прежняя ступень lv = уровень мотора + уровень кузова: старое сохранение с lv=N переводится в мотор N и кузов N — сила та же.
   2. Цена уровня — доля цены постройки машины (formRdCost), растёт на 20 % с каждым уровнем узла:
        мотор 15 %, кузов 10 %, рама 10 %, коробка 8 %, топливо 8 %, тормоза 5 %, шины 5 %.
      (Мотор + кузов первого уровня = 25 % — столько стоила прежняя ступень.) Работа КБ, очков: мотор 5, кузов 4, рама 4, коробка 3,
      топливо 3, тормоза 2, шины 2 (прежняя ступень — 8). Узлы дорабатываются порознь, каждый — своим проектом КБ.
   3. Потолок узла — техника эпохи: 3 уровня в 1934 году и ещё по одному каждые 12 лет (1946 — 4, 1958 — 5, 1970 — 6, 1982 — 7,
      1994 — 8). Уровни из старых сохранений выше потолка сохраняются. Где формула запрещает наддув, «топливо и наддув» — не выше 2.
   4. Рамки формулы (RKB_RULE80; поле формулы в FORMULAS — minKg, maxKg, boost, eng, ref — главнее этой таблицы):
        наименьший вес машины без пилота и топлива: 1961 — 450 кг, 1966 — 500, 1983 — 540, 1989 — 500, 1995 — 595 (по памяти);
        машина легче — довешивается балластом до минимума, облегчение дальше ничего не даёт;
        1934–1937 — не тяжелее 750 кг (на карточке — предупреждение, заявку не закрывает);
        наддув: разрешён в формулах 1934, 1938, 1947, 1966, 1983; запрещён — 1954, 1961, 1989, 1995.
   5. Новая формула — что переходит на новую машину: шины, тормоза, коробка — целиком; рама и подвеска — половина уровней;
      мотор и «топливо и наддув» — только если объём мотора в формулах тот же (1938 → 1947: 4,5 литра без наддува; 1966 → 1983:
      3 литра); кузов — нет.
   6. Соперники в таблице — оценка: гоночная машина из лучших узлов года в формульной подготовке (как строятся машины заводских
      команд, aiCarMd); если у формулы задан эталон (ref: {hp, kg}), мощность и вес — по нему.
   7. Покупка мотора или коробки на сезон (RKB_SUP80): мотор сразу даёт долю мощности эталона соперников (q), коробка — лучшая
      коробка года плюс lv уровней. Цена сезона моторов в долларах своего года (RKB_P80): 1934 — $12 000; 1950 — $20 000;
      1961 — $25 000; 1968 — $90 000 (пять DFV по £7 500); 1975 — $180 000; 1983 — $1,5 млн; 1989 — $4 млн; 1995 — $8 млн;
      1999 — $15 млн. Мотор слабее лучшего дешевле (цена × (0,5…1) по q); коробка — 15 % цены моторов × lv/4.
      Планка: покупной узел не дешевле двух своих доработок этого узла (у большой фирмы своя доработка дорога — от оборота).
      Купленный мотор не дорабатывается (свой ждёт в цеху и дорабатывается дальше); действует один сезон.
   8. Продажа узлов: команда обращается не чаще раза в 4 месяца, если у машины есть победа и за этот и прошлый год выиграна
      хотя бы одна гонка; шанс 25 % в месяц; предложение ждёт 2 месяца. Просят мотор (60 %), коробку (20 %), раму и подвеску (10 %),
      тормоза (10 %). Цена = 40 % цены поставщика такого узла (мотор — цена сезона моторов, коробка — 15 % от неё, рама — 20 %,
      тормоза — 8 %; не меньше двух своих доработок узла) × (1 + 0,1 × побед, до 5) × (1 + 0,05 × уровень узла).
      Соперник с вашим узлом сильнее в формульных гонках сезона: мотор +3 % и ещё +0,5 % за уровень (не больше +6 %), коробка +1 %,
      рама +1 %, тормоза +0,5 %.
   9. Расчётный круг — условная трасса 5 км: восемь поворотов радиусом 60 м и прямые между ними (для сравнения, не для заезда). */
const RKB_U80=[
  {k:'e',n:'Мотор',need:5,c:0.15,keep:'eng',why:'лошадиные силы'},
  {k:'g',n:'Коробка передач',need:3,c:0.08,keep:1},
  {k:'c',n:'Рама и подвеска',need:4,c:0.10,keep:0.5},
  {k:'k',n:'Тормоза',need:2,c:0.05,keep:1},
  {k:'w',n:'Шины',need:2,c:0.05,keep:1},
  {k:'b',n:'Кузов и аэродинамика',need:4,c:0.10,keep:0},
  {k:'f',n:'Топливо и наддув',need:3,c:0.08,keep:'eng'}];
const RKB_FX80={eHp:0.03,fHp:0.015,gEff:0.008,gKg:0.02,cKg:0.03,cGrip:0.01,kBrk:0.04,wGrip:0.015,bKg:0.02,bCd:0.015};
const RKB_RULE80={f34:{maxKg:750,boost:1,eng:'free'},f38:{boost:1,eng:'4.5'},f47:{boost:1,eng:'4.5'},f54:{boost:0,eng:'2.5'},f61:{minKg:450,boost:0,eng:'1.5'},
  f66:{minKg:500,boost:1,eng:'3.0'},f83:{minKg:540,boost:1,eng:'3.0'},f89:{minKg:500,boost:0,eng:'3.5'},f95:{minKg:595,boost:0,eng:'3.0b'}};
const RKB_P80=[[1934,12000],[1950,20000],[1961,25000],[1968,90000],[1975,180000],[1983,1500000],[1989,4000000],[1995,8000000],[1999,15000000]];
const RKB_SUP80=[
  {k:'e',n:'Maserati',y0:1934,y1:1939,q:0.90},{k:'e',n:'ERA',y0:1934,y1:1939,q:0.85},
  {k:'e',n:'Maserati',y0:1947,y1:1953,q:0.93},{k:'e',n:'Talbot-Lago',y0:1947,y1:1951,q:0.90},{k:'e',n:'Alta',y0:1947,y1:1953,q:0.86},
  {k:'e',n:'Maserati',y0:1954,y1:1960,q:0.95},{k:'e',n:'Coventry Climax',y0:1958,y1:1965,q:1.0},{k:'e',n:'BRM',y0:1961,y1:1972,q:0.95},
  {k:'e',n:'Repco',y0:1966,y1:1967,q:0.95},{k:'e',n:'Ford Cosworth DFV',y0:1968,y1:1982,q:1.0},
  {k:'e',n:'BMW (турбо)',y0:1983,y1:1987,q:0.97},{k:'e',n:'Hart (турбо)',y0:1983,y1:1986,q:0.85},{k:'e',n:'Ford Cosworth DFY',y0:1983,y1:1988,q:0.80},
  {k:'e',n:'Ford Cosworth',y0:1989,y1:1999,q:0.92},{k:'e',n:'Judd',y0:1989,y1:1992,q:0.88},{k:'e',n:'Ilmor',y0:1991,y1:1994,q:0.93},
  {k:'e',n:'Mugen-Honda',y0:1995,y1:1999,q:0.95},{k:'e',n:'Hart',y0:1995,y1:1999,q:0.86},{k:'e',n:'Peugeot',y0:1995,y1:1999,q:0.93},
  {k:'g',n:'ENV (преселектор Вильсона)',y0:1934,y1:1953,lv:2},{k:'g',n:'Colotti',y0:1954,y1:1965,lv:3},{k:'g',n:'ZF',y0:1960,y1:1970,lv:3},
  {k:'g',n:'Hewland',y0:1962,y1:1999,lv:4},{k:'g',n:'Xtrac',y0:1990,y1:1999,lv:5}];
const RKB_SELL80=[['e',0.6],['g',0.2],['c',0.1],['k',0.1]],RKB_SELL_K80={e:0.03,g:0.01,c:0.01,k:0.005},RKB_GAP80=4;
function rkbUnit80(k){return RKB_U80.find(u=>u.k===k)||null;}
function rkbRule80(F){const R=RKB_RULE80[F&&F.id]||{},o={...R};if(F)['minKg','maxKg','boost','eng','ref'].forEach(k=>{if(F[k]!=null)o[k]=F[k];});return o;}
// уровни узлов машины; прежняя доводка (lv) переводится без потерь: ступень = уровень мотора + уровень кузова
function rkbU80(car){if(!car)return null;if(!car.u){const L=Math.max(0,Math.min(6,car.lv||0));car.u={e:L,g:0,c:0,k:0,w:0,b:L,f:0};if(car.lv){car.lv0=car.lv;}delete car.lv;}
  else if(car.lv){const L=Math.max(0,Math.min(6,car.lv));car.u.e=Math.max(car.u.e||0,L);car.u.b=Math.max(car.u.b||0,L);car.lv0=car.lv;delete car.lv;}   // lv, вписанный мимо узлов (старый код, проверки)
  return car.u;}
function rkbLv80(car,k){const u=rkbU80(car);return u?u[k]||0:0;}
function rkbCap80(k,y,F){let c=clamp(3+Math.floor((y-1934)/12),3,8);if(k==='f'&&!rkbRule80(F).boost)c=Math.min(c,2);return c;}
// купленный на сезон узел (мотор, коробка)
function rkbBought80(car,k,y){const b=car&&car.buy&&car.buy[k];return b&&b.y===y?b:null;}
// лучшие соперники формулы и года — оценка: машина из лучших узлов года; эталон формулы (ref) главнее
function rkbRefMd80(y){return aiCarMd(y,'');}
function rkbRef80(y,full){const F=formulaAt(y),R=rkbRule80(F),md=rkbRefMd80(y),st=full?carStats(md,3,y):carBase(md,3,y);
  if(R.ref){if(R.ref.hp){st.P*=R.ref.hp/st.hp;st.hp=R.ref.hp;}if(R.ref.kg){st.kg=R.ref.kg+115;st.fx.car=R.ref.kg;}
    if(full){const g=9.81;let v=20;for(let i=0;i<30;i++){const f=st.kd*v*v*v+st.crr*st.kg*g*v-st.P,df=3*st.kd*v*v+st.crr*st.kg*g;v=Math.max(3,v-f/df);}st.vmax=v;}}
  return st;}
// множители узлов для carBase (16-carstats.js): только машина игрока — у соперников своя сила (pw)
function rkbK80(md,y){const s=typeof G!=='undefined'?G:null;if(!s||!md||md.ai||md.ref)return null;const F=formulaAt(y),car=F&&s.formula&&s.formula[F.id];if(!car)return null;
  const u=rkbU80(car),X=RKB_FX80,R=rkbRule80(F),o={hp:1+X.eHp*(u.e||0)+X.fHp*(u.f||0),bKg:1-X.bKg*(u.b||0),cd:1-X.bCd*(u.b||0),gKg:1-X.gKg*(u.g||0),eff:1+X.gEff*(u.g||0),
    cKg:1-X.cKg*(u.c||0),grip:(1+X.cGrip*(u.c||0))*(1+X.wGrip*(u.w||0)),brk:1+X.kBrk*(u.k||0),minKg:R.minKg||0};
  const be=rkbBought80(car,'e',y),bg=rkbBought80(car,'g',y);
  if(be||bg){const rf=rkbRef80(y);if(be){o.hpAbs=rf.hp*be.q;o.eKgAbs=rf.fx.eKg;}if(bg){o.effAbs=Math.min(0.985,rf.fx.eff*(1+X.gEff*bg.lv));o.gKgAbs=rf.fx.gKg*(1-X.gKg*bg.lv);}}
  return o;}
// всего уровней — для строки «доводок N» в заявке (прежняя formulaLv считала ступени)
formulaLv=function(s,y){const c=formulaCar(s,y);if(!c)return 0;const u=rkbU80(c);return RKB_U80.reduce((a,x)=>a+(u[x.k]||0),0);};
// расчётный круг: условная трасса 5 км — восемь поворотов радиусом 60 м и прямые между ними
function rkbLap80(st){const g=9.81,m=st.kg,mu=0.75*st.grip,R=60,arc=Math.PI*R/2,L=5000/8-arc,vc=Math.sqrt(mu*g*R),dB=Math.min(st.brk,mu)*g,dx=2;
  let v=vc,t=0;for(let x=0;x<L;x+=dx){const a=Math.min(mu*g*0.56,(st.P/Math.max(v,3.5)-st.kd*v*v-st.crr*m*g)/m),vf=Math.sqrt(Math.max(9,v*v+2*a*dx)),vb=Math.sqrt(vc*vc+2*dB*Math.max(0,L-x-dx));
    const v1=Math.min(vf,vb);t+=dx/((v+v1)/2);v=v1;}
  return 8*(t+arc/vc);}
function rkbLapTxt80(t){const mn=Math.floor(t/60),sc=t-mn*60;return mn+':'+(sc<10?'0':'')+sc.toFixed(1).replace('.',',');}
// числа машины игрока: модель-донор (основа узлов) + уровни узлов
function rkbStats80(s,y){y=y||s.y;const d=formulaDonor(s,y);if(!d||!formulaCar(s,y))return null;const st=carStats(d,3,y);st.lap=rkbLap80(st);return st;}
function rkbWith80(s,k,dl,fn){const car=formulaCar(s),u=rkbU80(car),was=u[k]||0;u[k]=was+dl;try{return fn();}finally{u[k]=was;}}
// что даст следующий уровень узла — словами и числами
function rkbGain80(s,k){const a=rkbStats80(s);if(!a)return null;const b=rkbWith80(s,k,1,()=>rkbStats80(s)),dHp=Math.round(b.hp-a.hp),dKg=Math.round(a.fx.car-b.fx.car),dV=Math.round((b.vmax-a.vmax)*3.6),dLap=a.lap-b.lap,X=RKB_FX80,
    R=rkbRule80(formulaAt(s.y)),atMin=R.minKg&&a.fx.bal>0,kg=dKg>0?`−${dKg} кг`:atMin?'вес уже на минимуме формулы':'',pc=x=>String(Math.round(x*1000)/10).replace('.',',');
  const car=formulaCar(s),bought=k==='e'||k==='f'?rkbBought80(car,'e',s.y):k==='g'?rkbBought80(car,'g',s.y):null;
  let t='';
  if(k==='e'||k==='f')t=bought?`+${pc(k==='e'?X.eHp:X.fHp)} % мощности своего мотора (в этом сезоне стоит покупной)`:dHp>0?`+${dHp} л. с.`:`+${pc(k==='e'?X.eHp:X.fHp)} % мощности`;
  else if(k==='g')t=bought?'своя коробка: КПД и вес (в этом сезоне стоит покупная)':[`КПД +${pc(X.gEff)} %`,kg].filter(Boolean).join(', ');
  else if(k==='c')t=[kg,'лучше держит в быстрых поворотах'].filter(Boolean).join(', ');
  else if(k==='k')t=`тормозит позже: +${pc(X.kBrk)} % замедления`;
  else if(k==='w')t=`+${pc(X.wGrip)} % сцепления — быстрее в поворотах`;
  else if(k==='b')t=[kg,`−${pc(X.bCd)} % сопротивления воздуха`,dV>0?`+${dV} км/ч`:''].filter(Boolean).join(', ');
  return {t,dHp,dKg,dV,dLap,lapT:dLap>=0.05?`круг −${dLap.toFixed(1).replace('.',',')} с`:''};}
function rkbBusy80(s,k){return rdActive(s).find(p=>p.kind==='formup'&&(!k||p.u===k||(!p.u&&(k==='e'||k==='b'))))||null;}
function rkbBase80(s){return formRdCost({kind:'form',need:8,yrs:0,pc:3000*cpi(s)},s);}
function rkbUpCost80(s,k,lv){const U=rkbUnit80(k);return Math.max(50,Math.round(rkbBase80(s)*U.c*(1+0.2*lv)/50)*50);}
{const f0=formUpCost;formUpCost=function(pj,s){s=s||G;try{if(pj&&pj.u&&rkbUnit80(pj.u))return rkbUpCost80(s,pj.u,pj.lv0||0);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
function rkbPreview80(s,k){const F=formulaAt(s.y),car=formulaCar(s),U=rkbUnit80(k);if(!F||!car||!U)return null;const lv=rkbLv80(car,k),cap=rkbCap80(k,s.y,F),R=rkbRule80(F),
    pj={kind:'formup',id:'formup-'+F.id+'-'+k+'-'+(lv+1),ck:'c',cat:'Формульная машина',name:`${formulaName(s,F)}: ${U.n.toLowerCase()}, уровень ${lv+1}`,need:U.need,yrs:0,pc:3000*cpi(s),f:F.id,u:k,lv0:lv},cost=rdCost(pj,s);
  let why='';if(lv>=cap)why=k==='f'&&!R.boost?'формула запрещает наддув — остаётся только топливо, и оно доведено':'предел техники этих лет — потолок узла вырастет с годами';
  else if(rkbBusy80(s,k))why='доработка этого узла уже идёт';else if(rdActive(s).length>=rdSlots(s))why='бюро занято — освободите место для проекта';else if(noPay(s,cost))why='не хватает '+money(cost-s.cash);
  return {F,U,pj,cost,lv,cap,mo:Math.max(1,Math.ceil(pj.need/Math.max(0.1,rdPoints(s)))),why};}
function rkbStart80(s,k){const P=rkbPreview80(s,k);if(!P||P.why)return false;return rdBegin(s,P.pj);}
function rkbDone80(s,pj){const car=s.formula&&s.formula[pj.f],F=FORMULAS.find(x=>x.id===pj.f),U=rkbUnit80(pj.u);if(!car||!F)return;const u=rkbU80(car);
  if(!U){u.e=(u.e||0)+1;u.b=(u.b||0)+1;}else u[U.k]=(u[U.k]||0)+1;   // проект прежней доводки (без узла), начатый до обновления, — мотор и кузов, как было
  try{xpAdd(s,pj.u==='b'?'aero':'eng',1);}catch(_){errQuiet(_);}
  let st=null;try{st=F===formulaAt(s.y)?rkbStats80(s):null;}catch(_){errQuiet(_);}
  addLog(`Формульная машина ${formulaName(s,F)}: ${U?U.n.toLowerCase()+' — уровень '+u[U.k]:'доводка — мотор '+u.e+', кузов '+u.b}${st?` — ${Math.round(st.hp)} л. с., ${fmtN(Math.round(st.fx.car))} кг, ${Math.round(st.vmax*3.6)} км/ч`:''}.`,'good');pendingToasts.push('🏎 Гоночное КБ: '+(U?U.n.toLowerCase():'доводка'));}
formUpDone=function(s,pj){rkbDone80(s,pj);};
// прежние имена: «доводка» без узла — мотор
formUpPreview=function(s){return rkbPreview80(s,'e');};formUpStart=function(s){return rkbStart80(s,'e');};formUpBusy=function(s){return rkbBusy80(s);};

/* ---------- новая формула: какие узлы годятся дальше ---------- */
function rkbCarry80(car,F0,F1,y){const u=rkbU80(car),R0=rkbRule80(F0),R1=rkbRule80(F1),same=!!(R0.eng&&R0.eng===R1.eng),o={},L=[];
  RKB_U80.forEach(U=>{const lv=u[U.k]||0,k=U.keep==='eng'?(same?1:0):U.keep,n=Math.min(Math.floor(lv*k),rkbCap80(U.k,y,F1));o[U.k]=n;
    L.push({k:U.k,n:U.n,lv,to:n,how:U.keep==='eng'?(same?'да — объём мотора в новой формуле тот же':'нет — под новую формулу мотор другой'):k===1?'да':k>0?'наполовину — подвеска годится, раму строят заново':'нет — кузов строят под новые правила'});});
  return {u:o,L,same};}
function rkbPrevCar80(s,F){let best=null;FORMULAS.forEach(X=>{if(X.y<F.y&&s.formula&&s.formula[X.id])best=X;});return best?{F:best,car:s.formula[best.id]}:null;}
{const f0=formDone;formDone=function(s,pj){f0.apply(this,arguments);try{const F=FORMULAS.find(x=>x.id===pj.f),car=F&&s.formula&&s.formula[F.id];if(!car||car.u)return;
    const P=rkbPrevCar80(s,F);if(!P){rkbU80(car);return;}const C=rkbCarry80(P.car,P.F,F,Math.max(s.y,F.y));car.u=C.u;const got=C.L.filter(x=>x.to>0);
    if(got.length)addLog(`На новую формульную машину перешли узлы прежней: ${got.map(x=>x.n.toLowerCase()+' — уровень '+x.to).join(', ')}.`,'good');}catch(e){errQuiet(e);}};}
function rkbCarryHTML80(s){const F=formulaAt(s.y),N=formulaNext(s.y),car=formulaCar(s);if(!F||!N||!car||(s.formula&&s.formula[N.id]))return '';const C=rkbCarry80(car,F,N,N.y);
  return `<div class="tech-row"><h3>С ${N.y} года — новая формула: что перейдёт на новую машину</h3><p class="small" style="margin-top:4px">${C.L.map(x=>`${esc(x.n)}: <b>${x.to?'уровень '+x.to:x.lv?'нет':'—'}</b> <span class="muted">(${esc(x.how)})</span>`).join('<br>')}</p></div>`;}

/* ---------- покупка узла на сезон: мотор или коробка поставщика ---------- */
function rkbSeason80(s){const F=formulaAt(s.y),F1=formulaAt(s.y+1);return s.m>=9&&F&&F1&&F1.id===F.id?s.y+1:s.y;}
function rkbEngPrice80(s,y){let a=RKB_P80[0],b=null;for(const x of RKB_P80){if(y>=x[0])a=x;else if(!b)b=x;}
  const usd=b&&y>a[0]?a[1]*Math.pow(b[1]/a[1],(y-a[0])/(b[0]-a[0])):a[1];return usd*cpi(s)/tabAt(CPI,Math.min(y,s.y+1));}
function rkbSupList80(s,k,y){y=y||rkbSeason80(s);return RKB_SUP80.filter(x=>x.k===k&&x.y0<=y&&x.y1>=y);}
function rkbSupPrice80(s,X,y){y=y||rkbSeason80(s);const p=rkbEngPrice80(s,y),v=X.k==='e'?p*clamp(0.5+0.5*(X.q-0.8)/0.2,0.5,1):p*0.15*X.lv/4;
  const v0=Math.round(v/100)*100;return Math.max(v0,Math.min(v0*3,X.k==='e'?rkbUpCost80(s,'e',0)*2:rkbUpCost80(s,'g',0)*2));}   // 0.80 (основной чат): планка «не дешевле двух своих доработок», но не дороже трёх цен эпохи   // покупное — дороже своей доработки
function rkbBuy80(s,k,i){const car=formulaCar(s),y=rkbSeason80(s),X=rkbSupList80(s,k,y)[+i];if(!car||!X||(k!=='e'&&k!=='g'))return false;const F=formulaAt(y);if(!F||s.formula[F.id]!==car)return false;
  const price=rkbSupPrice80(s,X,y);if(noPay(s,price))return false;s.cash-=price;car.buy=car.buy||{};car.buy[k]={who:X.n,y,price,...(k==='e'?{q:X.q}:{lv:X.lv})};
  let hp='';try{if(k==='e')hp=` — ${Math.round(rkbRef80(y).hp*X.q)} л. с.`;}catch(e){errQuiet(e);}
  addLog(`Гоночная команда: ${k==='e'?'моторы':'коробки передач'} ${X.n} на сезон ${y} — ${money(price)}${hp}.`,'');return true;}
function rkbBuyOff80(s,k){const car=formulaCar(s);if(!car||!car.buy||!car.buy[k])return false;const b=car.buy[k];delete car.buy[k];addLog(`Гоночная команда возвращается к своему узлу: ${k==='e'?'мотор':'коробка передач'} ${b.who} снят${k==='e'?'':'а'} с машины (деньги за сезон не возвращаются).`,'');return true;}

/* ---------- продажа узлов: другие команды обращаются сами ---------- */
function rkbWins80(s){return (s.raceLog||[]).filter(r=>r.y>=s.y-1&&r.place===1&&r.cls!=='moto').length;}
function rkbSoldList80(s,y){return (s.rkbSold80&&s.rkbSold80[y])||[];}
function rkbSellPrice80(s,k,y,wins){const car=formulaCar(s),base=rkbEngPrice80(s,y)*(k==='e'?1:k==='g'?0.15:k==='c'?0.2:0.08);   /* 0.80 (основной чат): продажа — по цене эпохи, без планки от оборота */   // та же планка, что у цены поставщика
  return Math.max(100,Math.round(base*0.4*(1+0.1*Math.min(5,wins||0))*(1+0.05*rkbLv80(car,k))/100)*100);}
function rkbTeams80(s,y){const rc=RACES.filter(r=>r.y===y&&formulaRace(r))[0]||RACES.filter(r=>r.y===s.y&&formulaRace(r))[0];if(!rc)return [];
  try{return fieldTeams(rc,s,0).map(t=>t.n).filter(n=>n&&n!=='Частная машина'&&n!==s.company);}catch(e){errQuiet(e);return [];}}
function rkbOffer80(s,force){const car=formulaCar(s);if(!car||s.mode==='racer'||(s.rdept||0)<1)return null;const y=rkbSeason80(s),sold=rkbSoldList80(s,y),T=rkbTeams80(s,y);if(!T.length)return null;
  let r=Math.random(),k='e';for(const x of RKB_SELL80){if(r<x[1]){k=x[0];break;}r-=x[1];}if(force&&typeof force==='string')k=force;
  const free=T.filter(n=>!sold.some(x=>x.who===n&&x.u===k));if(!free.length)return null;const who=free[Math.min(free.length-1,(free.length>1?1:0)+Math.floor(Math.random()*Math.max(1,free.length-1)))];   // чаще не первая команда: сильнейшие строят сами
  return {u:k,who,y,price:rkbSellPrice80(s,k,y,rkbWins80(s)),t:mi(s)};}
function rkbSellTick80(s){if(!s||s.mode==='racer'||(s.rdept||0)<1)return;if(s.rkbOf80){if(mi(s)-s.rkbOf80.t>2){addLog(`${s.rkbOf80.who}: предложение о покупке узла осталось без ответа — команда нашла другого поставщика.`,'');s.rkbOf80=null;}return;}
  const car=formulaCar(s);if(!car||!(car.w>0)||rkbWins80(s)<1||mi(s)-(s.rkbT80??-99)<RKB_GAP80||Math.random()>=0.25)return;
  const D=rkbOffer80(s);if(!D)return;s.rkbOf80=D;s.rkbT80=mi(s);const U=rkbUnit80(D.u);
  pushEvent({kicker:'Гоночное КБ',own:1,loud:1,title:`${D.who} просит продать ${rkbAcc80(D.u)} вашей гоночной машины`,deck:`На сезон ${D.y} — ${money(D.price)}`,
    text:`Команда ${D.who} видела вашу машину в деле и хочет на сезон ${D.y} ${rkbAcc80(D.u)} «${s.company}»: партия узлов и запасные части — за ${money(D.price)}. С вашим узлом соперник поедет быстрее. Ответить — «Гонки» → «Авто», «Формульная машина».`,choices:[['К машине','formula:open'],['Позже','ok']]});}
function rkbAcc80(k){return {e:'моторы',g:'коробки передач',c:'раму и подвеску',k:'тормоза'}[k]||'узлы';}
function rkbSellAct80(s,v){const D=s.rkbOf80;if(!D)return false;s.rkbOf80=null;if(v==='no'){addLog(`Отказ: ${D.who} не получит ${rkbAcc80(D.u)} «${s.company}».`,'');return true;}
  const car=formulaCar(s),lv=rkbLv80(car,D.u),kk=D.u==='e'?Math.min(0.06,RKB_SELL_K80.e+0.005*lv):RKB_SELL_K80[D.u]||0.005;
  s.cash+=D.price;s.rkbSold80=s.rkbSold80||{};(s.rkbSold80[D.y]=s.rkbSold80[D.y]||[]).push({u:D.u,who:D.who,price:D.price,k:kk});
  addLog(`Продано команде ${D.who}: ${rkbAcc80(D.u)} «${s.company}» на сезон ${D.y} — ${money(D.price)} в кассу.`,'good');
  pushEvent({kicker:'Гонки',own:1,title:D.u==='e'?`${D.who} выйдет на старт с мотором «${s.company}»`:`${D.who} ставит на свои машины ${rkbAcc80(D.u)} «${s.company}»`,deck:`Сезон ${D.y}: сделка на ${money(D.price)}`,
    text:`Гоночное КБ «${s.company}» поставит команде ${D.who} ${rkbAcc80(D.u)} на сезон ${D.y}. Так расходятся по стартовому полю лучшие узлы: моторы Cosworth DFV в семидесятые стояли у большинства команд «Формулы-1».\nДеньги — в кассу завода; но соперник с вашим узлом станет быстрее.`,choices:[['Понятно','ok']]},true);return true;}
// соперник с вашим узлом сильнее — в формульных гонках сезона (и в заезде, и в расчёте гонок без вас)
function rkbRivalK80(s,name,y){let k=0;rkbSoldList80(s,y).forEach(x=>{if(x.who===name)k+=x.k||0;});return k;}
{const f0=teamBoost;teamBoost=function(t,rc){let b=f0.apply(this,arguments);try{const s=typeof G!=='undefined'?G:null;if(s&&s.rkbSold80&&t&&rc&&formulaRace(rc))b*=1+rkbRivalK80(s,t.n,rc.y);}catch(e){errQuiet(e);}return b;};}
{const f0=raceField;raceField=function(rc,s){const L=f0.apply(this,arguments);try{if(s&&s.rkbSold80&&formulaRace(rc)){const S=rkbSoldList80(s,rc.y);if(S.length)L.forEach(e=>{if(e.you)return;const m=S.filter(x=>x.who===e.name);if(!m.length)return;
      e.rkb80=m.map(x=>x.u).join('');e.label=e.label+(m.some(x=>x.u==='e')?` · мотор ${s.company}`:` · узлы ${s.company}`);});}}catch(e){errQuiet(e);}return L;};}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length){rkbSellTick80(s);if(s.m===0&&s.rkbSold80)Object.keys(s.rkbSold80).forEach(y=>{if(+y<s.y-1)delete s.rkbSold80[y];});}}catch(e){errQuiet(e);}return r;};}

/* ---------- карточка: таблица узлов, соперники, доработка, покупка и продажа ---------- */
function rkbNum80(k,st,car,y){const f=st.fx||{},n1=x=>String(Math.round(x*10)/10).replace('.',','),n2=x=>x.toFixed(2).replace('.',',');
  if(k==='e')return `${Math.round(st.hp)} л. с. · ${Math.round(f.eKg)} кг`;if(k==='g')return `КПД ${n1(f.eff*100)} % · ${Math.round(f.gKg)} кг`;if(k==='c')return `${Math.round(f.cKg)} кг`;
  if(k==='k')return `замедление ${n2(st.brk)}`;if(k==='w')return `сцепление ${n2(st.grip)}`;if(k==='b')return `${Math.round(f.bKg)} кг · сопротивление ${n2(st.cd)}`;
  if(k==='f'){if(!car)return '—';const lv=rkbLv80(car,'f');return lv?`+${n1(RKB_FX80.fHp*lv*100)} % мощности`:'серийное';}return '';}
function rkbTableHTML80(s){const F=formulaAt(s.y),car=formulaCar(s),st=rkbStats80(s);if(!F||!car||!st)return '';const rf=rkbRef80(s.y,true);rf.lap=rkbLap80(rf);const R=rkbRule80(F),Y=rkbSeason80(s),cmp=(a,b,less)=>Math.abs(a-b)<1e-9?'':(a>b)!==!!less?' good':' warn';
  const rows=RKB_U80.map(U=>{const k=U.k,P=rkbPreview80(s,k),B=rkbBusy80(s,k),G1=rkbGain80(s,k),bk=k==='e'?rkbBought80(car,'e',s.y):k==='g'?rkbBought80(car,'g',s.y):null,
      better=k==='e'?cmp(st.hp,rf.hp):k==='g'?cmp(st.fx.eff,rf.fx.eff):k==='c'?cmp(st.fx.cKg,rf.fx.cKg,1):k==='k'?cmp(st.brk,rf.brk):k==='w'?cmp(st.grip,rf.grip):k==='b'?cmp(st.cd,rf.cd,1):'';
    const btn=B?`<span class="pill warn">КБ: ${Math.round((B.prog||0)/B.need*100)} %</span>`:P.lv>=P.cap?'<span class="pill good">предел</span>':`<button class="btn sm ${P.why?'':'primary'}" data-act="rkbUp80" data-k="${k}" ${P.why?'disabled':''}>Доработать · ${money(P.cost)}</button>`;
    return `<tr><td><b>${esc(U.n)}</b><small style="display:block" class="muted">уровень ${P.lv} из ${Math.max(P.cap,P.lv)}${bk?` · покупной: ${esc(bk.who)}`:''}</small></td><td class="n${better}">${rkbNum80(k,st,car,s.y)}</td><td class="n">${k==='f'?(R.boost?'наддув разрешён':'наддув запрещён'):rkbNum80(k,rf,null,s.y)}</td></tr>
      <tr><td colspan="3" style="padding:0 0 8px;border-bottom:1px solid var(--line-soft)"><div class="row"><p class="small ${P.lv>=P.cap||(P.why&&!B)?'muted':''}" style="flex:1;text-align:left">${P.lv>=P.cap?esc(P.why.charAt(0).toUpperCase()+P.why.slice(1))+'.':`Следующий уровень: ${esc(G1.t)}${G1.lapT?' · '+G1.lapT:''}${B?'':` · около ${P.mo} мес.`}${P.why&&!B?` <span class="warn">${esc(P.why.charAt(0).toUpperCase()+P.why.slice(1))}.</span>`:''}`}</p>${btn}</div></td></tr>`;}).join('');
  const over=R.maxKg&&st.fx.car>R.maxKg,bal=st.fx.bal>0;
  return `<div class="meta" style="margin-top:6px"><div>Мощность<b>${Math.round(st.hp)} л. с.</b><small>у лучших соперников — ${Math.round(rf.hp)}</small></div><div>Вес машины<b>${fmtN(Math.round(st.fx.car))} кг</b><small>${R.minKg?`минимум формулы — ${R.minKg}`:R.maxKg?`формула — не больше ${R.maxKg}`:`у соперников — ${fmtN(Math.round(rf.fx.car))}`}</small></div><div>Скорость<b>${Math.round(st.vmax*3.6)} км/ч</b><small>у соперников — ${Math.round(rf.vmax*3.6)}</small></div><div>Расчётный круг<b>${rkbLapTxt80(st.lap)}</b><small>у соперников — ${rkbLapTxt80(rf.lap)} (5 км)</small></div></div>
    ${bal?`<p class="small muted" style="margin-top:4px">Машина легче минимума формулы — довешена балластом на ${Math.round(st.fx.bal)} кг: облегчать узлы дальше нет смысла.</p>`:''}${over?`<p class="small warn" style="margin-top:4px">Формула — не тяжелее ${R.maxKg} кг, а машина весит ${fmtN(Math.round(st.fx.car))}: облегчайте раму и кузов.</p>`:''}
    <div class="label" style="margin-top:10px">Узлы машины — работа гоночного КБ</div>
    <table class="pl rkb80" style="margin-top:4px"><tr><th>Узел</th><th class="n">У вас</th><th class="n">Лучшие соперники ${s.y}</th></tr>${rows}</table>
    <p class="small muted" style="margin-top:4px">Узлы — свои, гоночные: уровень принадлежит машине. Ступень 0 — мотор и узлы серийной модели-основы. Числа соперников — оценка по лучшей технике ${s.y} года.</p>
    ${rkbCarryHTML80(s)}${rkbBuyHTML80(s,car,Y)}${rkbSellHTML80(s,Y)}`;}
function rkbBuyHTML80(s,car,Y){const F=formulaAt(Y);if(!F||s.formula[F.id]!==car)return '';let h='';
  ['e','g'].forEach(k=>{const L=rkbSupList80(s,k,Y),b=rkbBought80(car,k,Y),b0=Y!==s.y?rkbBought80(car,k,s.y):null;if(!L.length&&!b)return;let rf=null;try{rf=rkbRef80(Y);}catch(e){errQuiet(e);}
    h+=`<div class="label" style="margin-top:8px">${k==='e'?'Мотор':'Коробка'} поставщика на сезон ${Y}</div>${b?`<div class="row"><p class="small" style="flex:1">Куплено: <b>${esc(b.who)}</b>${k==='e'&&rf?` — ${Math.round(rf.hp*b.q)} л. с.`:''}. Свой узел ждёт в цеху и дорабатывается дальше.</p><button class="btn sm" data-act="rkbBuyOff80" data-k="${k}">Вернуть свой</button></div>`:
      `<div class="chips">${L.map((X,i)=>{const p=rkbSupPrice80(s,X,Y);return `<button class="chip" data-act="rkbBuy80" data-k="${k}" data-v="${i}" ${noPay(s,p)?'disabled':''}>${esc(X.n)}<small>${k==='e'&&rf?Math.round(rf.hp*X.q)+' л. с.':'как свой уровень '+X.lv} · ${money(p)}</small></button>`;}).join('')}</div>`}${b0&&!b?`<p class="small muted">В сезоне ${s.y} стоит ${esc(b0.who)}.</p>`:''}`;});
  return h?`<div class="tech-row"><h3>Купить узел у поставщика</h3><p class="small muted">Мотор или коробка гоночной марки — на сезон: узел сразу на уровне поставщика, КБ не занято. Быстрее своей доработки, но дороже — и платить каждый сезон.</p>${h}</div>`:'';}
function rkbSellHTML80(s,Y){const D=s.rkbOf80,S=[...rkbSoldList80(s,s.y),...(Y!==s.y?rkbSoldList80(s,Y):[])];
  return `<div class="tech-row"><h3>Ваши узлы — другим командам</h3>${D?`<p class="small" style="margin-top:4px"><b>${esc(D.who)}</b> просит ${rkbAcc80(D.u)} «${esc(s.company)}» на сезон ${D.y}: даёт <b>${money(D.price)}</b>. Минус — соперник с вашим узлом поедет быстрее.</p><div class="btns"><button class="btn sm primary" data-act="rkbSell80" data-v="ok">Согласиться</button><button class="btn sm" data-act="rkbSell80" data-v="no">Отказать</button></div>`:'<p class="small muted" style="margin-top:4px">Команды обращаются сами — после ваших побед, не чаще раза в несколько месяцев: мотор, коробка, рама, тормоза — на сезон.</p>'}
    ${S.length?`<p class="small" style="margin-top:4px">В сезоне на ваших узлах: ${S.map(x=>`${esc(x.who)} — ${rkbAcc80(x.u)} (${money(x.price)})`).join('; ')}.</p>`:''}</div>`;}
// карточка «Формульная машина»: прежняя строка «Доводка N из 6» заменена таблицей узлов
{const f0=formulaCardHTML;formulaCardHTML=function(s){let h=f0.apply(this,arguments);try{if(!h||!formulaCar(s)||!formulaDonor(s))return h;const a=h.indexOf('<div class="row" style="margin-top:10px"><div><h3>Доводка '),b=h.indexOf('<p class="small" style="margin-top:8px">',a);
    if(a<0||b<0)return h;h=h.slice(0,a)+rkbTableHTML80(s)+h.slice(b);
    return h.replace(/ · доводок [0-9]+ из [0-9]+/,` · уровней узлов: ${formulaLv(s)}`).replace('Лучше мотор и узлы у серийной модели (свои узлы, улучшения КБ) — быстрее и формульная машина.','Серийная модель — основа: с её мотора и узлов гоночное КБ начинает (ступень 0). Дальше машину ведут уровни узлов в таблице.');}catch(e){errQuiet(e);}return h;};}
