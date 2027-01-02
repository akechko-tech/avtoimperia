/* ================= 0.89 · 89.17: ПОКУПКА МАРКИ — ЧТО ИМЕННО Я ПОЛУЧУ =================
   Слово автора: «При обсуждении важно понимать класс модели, её уровень в процентах, узлы, количество новых дилеров, присутствие в других
   странах, прямо выделить отдельно, что изменится в плюс к моим текущим возможностям. Без этого сложно принять решение».
   Было: модель купленной марки собирал autoDesign из деталей, которые у игрока уже есть, а «технологии — ваши» означало разбор лучшей машины
   класса (Rolls-Royce при покупке Pierce-Arrow). Стало:
     • у марки своя машина (BRAND89, 77d0): мотор, коробка, рама, кузов и цена своего года; узлы, которых у игрока нет, приходят с ней в конструктор;
       марка без данных — машина по её классу и характеру (премиальная сильнее, дешёвая слабее), от деталей игрока не зависит;
     • лист переговоров начинается с блока «Что вы получите»: сделка целиком проводится на копии партии (preview89), и снимок «до» сравнивается
       со снимком «после» — поэтому обещанное и то, что придёт, считает одна и та же функция maClose;
     • «Стоит ли своих денег»: прибавка к прибыли на той же копии — в первый год, через три года, долги и убытки первых лет;
     • цена марки (maStat): прибыль умножалась на 5–12 в любом году. По истории до 1910 года платили 2–3 годовых прибыли: Cadillac — $4,5 млн при
       прибыли $1,97 млн за год (A. Pound, The Turning Wheel, 1934), Buick — $3,75 млн при $1,7 млн за 1908 год (A. Sloan, My Years with General Motors).
       Теперь 3 до 1910 года и ровный рост до прежних 8 к 1925-му (Dodge Brothers, $146 млн, при 8 сходится). */

/* ---------- цена марки: во сколько годовых прибылей ---------- */
const PE89=[[1910,3],[1925,8]];
function pe89(y){const [a,b]=PE89;return y<=a[0]?a[1]:y>=b[0]?b[1]:a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);}

/* ---------- машина марки ---------- */
const CARC89=new Map();
function row89(a){return a&&{y0:a[0],y1:a[1],name:a[2],cls:a[3],hp:a[4],cyl:a[5],gears:a[6],frame:a[7],body:a[8],price:a[9],ab:a[10]?a[10].split(' '):[],src:a[11]};}
function rows89(c,cp){return ((typeof BRAND89!=='undefined'&&BRAND89[c+'|'+cp.n])||[]).map(row89);}
// что марка делает сейчас: модель, которая ещё выпускается; если таких несколько — в её главном классе и новее; снятая с выпуска и старая — уже нет
function rowNow89(s,c,cp){const g=maMainClass(cp,s,c),y=s.y;let b=null,bv=-1e9;for(const r of rows89(c,cp)){if(r.y0>y)continue;const end=Math.max(r.y1||0,r.y0),late=Math.max(0,y-end);if(late>8||late>0&&y-r.y0>(y<1945?6:12))continue;
    const v=(r.cls===g?3:0)-late*1.5-(y-r.y0)*0.15+(r.hp?0.5:0);if(v>bv){bv=v;b=r;}}return b;}
function kind89(s,c,cp,r){let g=r?r.cls:maMainClass(cp,s,c);
  // малая спортивная (MG Midget, Amilcar) большим спортивным не ровня: её покупают как лёгкую машину своего размера
  if(g==='sport'&&r&&r.hp){const e=byId(ENGINES,rivalCar('sport',r.y0)[2].e);if(e&&r.hp<e.hp*0.5)g=Math.abs(Math.log(r.hp/eraHp89('people',r.y0)))<=Math.abs(Math.log(r.hp/eraHp89('middle',r.y0)))?'people':'middle';}if(g==='sport'&&!sportOpen(s,c))g=s.y>=1901?'lux':'middle';if(g==='truck')g=s.y>=1910?'truck':'van';return g;}
function eraHp89(g,y){const k=g==='van'||g==='truck'?'truck':g==='sport'?'lux':g;if(y<1930&&ERA_HP[k])return tabAt(ERA_HP[k],y);const e=byId(ENGINES,rivalCar(g,y)[2].e);return e?e.hp:40;}
const CAT89={e:()=>ENGINES,g:()=>GEARBOX,c:()=>CHASSIS,w:()=>TYRES,k:()=>BRAKES,b:()=>BODIES};
const ordin89=(k,x)=>!x.moto&&!x.heavy&&!x.tri81&&!x.trk&&!x.own;
// марка без своих данных на этот год: её ровесница той же страны и класса (британская малолитражка 1957 года — не американская с V8)
function peer89(c,cp,g,y){const L=[];if(typeof BRAND89!=='undefined')for(const k in BRAND89)if(k.startsWith(c+'|')&&k!==c+'|'+cp.n)for(const a of BRAND89[k])if(a[3]===g&&a[4]>0&&a[0]<=y&&y-a[0]<=(y<1915?3:7))L.push(row89(a));if(!L.length)return null;L.sort((a,b)=>b.y0-a.y0||(a.name<b.name?-1:1));const M=L.slice(0,5);return M[Math.floor(maRnd('peer89|'+cp.n)*M.length)];}
// мотор: подходящий из каталога своего года или такой же по цилиндрам и силе — на основе ближайшего (масса, расход и цена — по мощности)
function eng89(y,hp,cyl,id,nm){const L=ENGINES.filter(x=>ordin89('e',x)&&x.y<=y+6&&!x.hybrid&&!x.rotary&&!x.diesel);
  const ex=L.filter(x=>x.cyl===cyl&&x.y<=y+1&&Math.abs(Math.log(hp/x.hp))<=0.12&&!x.sleeve).sort((a,b)=>Math.abs(a.hp-hp)-Math.abs(b.hp-hp)||b.y-a.y)[0];if(ex)return {id:ex.id};
  const q=x=>Math.abs(Math.log(hp/x.hp))+0.12*Math.abs(cyl-(x.cyl||4))+0.03*Math.abs(y-x.y)+(x.sleeve?0.5:0)+(x.turbo||x.inj?0.3:0),b=L.slice().sort((a,z)=>q(a)-q(z))[0],r=hp/b.hp,d=cyl-(b.cyl||4);
  const x={...b,id,hp,cyl,name:`${nm}, ${cyl} цил. ${String(hp).replace('.',',')} л.с.`,kg:Math.round(b.kg*Math.pow(r,0.6)*(1+0.03*d)),fuel:+(b.fuel*Math.pow(r,0.75)).toFixed(3),c:Math.round(b.c*Math.pow(r,0.7)*Math.max(0.6,1+0.06*d)),
    cx:+(b.cx*Math.max(0.8,1+0.03*d)).toFixed(3),rel:+Math.max(0.7,b.rel-0.004*Math.max(0,d)).toFixed(3),q:Math.max(4,Math.round(b.q*Math.pow(r,0.5))),base:b.id};['sleeve','cc','note','wiki'].forEach(f=>delete x[f]);return {id,x};}
function gear89(y,n,ref,g){const auto=byId(GEARBOX,ref.g),pick=id=>{const x=byId(GEARBOX,id);return x&&x.y<=y+1?id:ref.g;};
  if(!n||auto&&auto.ease>=1)return ref.g;/* автомат соперников класса — и у марки */
  if(n===2)return y>=1901&&y<1930?'g4':y<1901?'g1':ref.g;if(n===3)return y<1899?'g2':y<1914?'g3':y<(g==='lux'?1929:1931)?'g6':'g7';if(n===4)return y<1906?'g2':y<1931?'g5':'g7';return n>=6?pick('g18'):pick('g10');}
// рама: первая по новизне из тех, что держат мотор; нет такой — усиленная, своя
function frame89(y,hp,ref,txt,id,nm){const own=byId(CHASSIS,ref.c),unit=/несущ/i.test(txt),wood=/деревян/i.test(txt)&&hp<=6,ok=x=>ordin89('c',x)&&x.y<=y+1&&!x.awd&&!x.rear&&!x.mid;
  if(wood)return {id:'c1'};if(unit){const u=CHASSIS.filter(x=>ok(x)&&x.unit&&!x.fwd&&x.max>=hp).sort((a,b)=>b.y-a.y)[0];if(u)return {id:u.id};}
  if(own&&own.max>=hp&&own.y<=y+1)return {id:own.id};
  const f=CHASSIS.filter(x=>ok(x)&&!x.fwd&&x.max>=hp).sort((a,b)=>b.y-a.y||a.c-b.c)[0];if(f)return {id:f.id};
  const b=CHASSIS.filter(x=>ok(x)&&!x.fwd).sort((a,z)=>z.max-a.max||z.y-a.y)[0],max=Math.ceil(hp*1.2/5)*5,r=max/b.max;
  const x={...b,id,max,name:`Рама ${nm}, до ${max} л.с.`,kg:Math.round(b.kg*Math.pow(r,0.35)),c:Math.round(b.c*Math.pow(r,0.6)),q:Math.round(b.q*Math.pow(r,0.5)),base:b.id};['note','wiki'].forEach(f=>delete x[f]);return {id,x};}
function body89(y,kind,txt,ref){const t=String(txt||'').split(/\s*\/\s*/)[0].toLowerCase(),has=w=>t.includes(w),y2=id=>{const b=byId(BODIES,id);return b&&b.y<=y+1?id:null;};let id=null;
  if(kind==='truck'||kind==='van')return ref.b;
  if(has('минивэн'))id=y2('b76');else if(has('хэтчбек')||has('лифтбек'))id=y2('b84')||y2('b72');else if(has('хардтоп'))id=y2('b33');
  else if(has('кабриолет')||has('спайдер')||has('родстер')||has('рейсэбаут'))id=y2('b80')||y2('b35')||y2('b10')||'b1';
  else if(has('двухмест')||has('раннэбаут')||has('вуатюретка')||has('визави')||has('2-местн'))id=y<1946?(y2('b10')||'b1'):y2('b35');
  else if(has('тонно'))id='b2';else if(has('туринг')||has('торпедо')||has('фаэтон')||has('открыт'))id=y<1946?(y2('b3')||'b2'):null;
  else if(has('лимузин')&&kind==='lux')id=y<1930?y2('b11'):null;else if(has('коуч'))id=y<1930?y2('b9'):null;else if(has('седан')||has('берлина')||has('лимузин'))id=y<1930?(y2('b5')||y2('b4')||y2('b11')):null;
  const b=id&&byId(BODIES,id);return b&&kindBodyOk(kind,b)?id:ref.b;}
// характер марки без данных: премия к цене (pm в COMPS) и постоянная поправка по имени — свой мотор у каждой, год от года один и тот же
function char89(cp,y){return Math.pow(cp.pm||1,0.6)*(0.9+0.22*maRnd('car89|'+cp.n+'|'+Math.floor(y/5)));}
// своя машина марки: узлы {k: id}, новые узлы (в каталоге их нет) и откуда взято. От игрока и его деталей не зависит
function carBuild89(s,c,i){const cp=(COMPS[c]||[])[i];if(!cp)return null;const key=[c,i,s.y,s.country].join('|');if(CARC89.has(key))return CARC89.get(key);
  const nm=compName(cp,s),r=rowNow89(s,c,cp),kind=kind89(s,c,cp,r),ym=r?r.y0:s.y-s.y%2,yk=Math.max(ym,Math.min(s.y,r?Math.max(r.y1||0,r.y0):s.y)),ref={...rivalCar(kind,yk)[2]},re=byId(ENGINES,ref.e),pr=r&&r.hp||kind==='truck'||kind==='van'?null:peer89(c,cp,kind,ym);
  const cyl=r?r.cyl:pr?pr.cyl:re.cyl,hp=r&&r.hp?r.hp:Math.max(2,Math.round(pr?pr.hp*(r?1:char89(cp,ym)):eraHp89(kind,ym)*(r?Math.min(1,0.5+0.125*cyl):char89(cp,ym)))),sl='_'+c+i+'_'+ym,x={},nodes=[];
  const put=(k,o)=>{x[k]=o.id;if(o.x){const b=byId(CAT89[k](),o.x.base);Object.assign(o.x,{own:1,k,y:ym,yh:ym,ym83:Math.min(ym,s.y-4),brand89:nm,tech:[],goal:'rel',gl:1,note:`Узел марки «${nm}», ${ym} год.`,art:`Пришёл вместе с маркой «${nm}»: стоит на её машине ${ym} года. Ближе всего к нему у поставщиков — ${b.name}.`});nodes.push(o.x);}};
  const truck=kind==='truck'||kind==='van';
  if(truck&&!(r&&r.hp))x.e=ref.e;else put('e',eng89(ym,hp,cyl,'m89e'+sl,nm));const E=nodes[0]||byId(ENGINES,x.e);
  x.g=gear89(yk,r&&r.gears?r.gears:pr?pr.gears:0,ref,kind);put('c',truck&&byId(CHASSIS,ref.c).max>=E.hp?{id:ref.c}:frame89(yk,E.hp,ref,r?r.frame:'','m89c'+sl,nm));x.k=ref.k;x.w=ref.w;x.b=body89(ym,kind,r?r.body:'',ref);
  // люкс с 1906 года покупают закрытым (эталон класса — лимузин): марка с открытой машиной в данных делала и закрытые кузова на том же шасси
  const shut=kind==='lux'&&(byId(BODIES,ref.b)||{}).closed&&!(byId(BODIES,x.b)||{}).closed;if(shut)x.b=ref.b;
  const up=Math.min(2,Math.floor(0.3*Math.max(0,s.y-ym))+((cp.pm||1)>=1.15?1:0));/* доводка своих узлов: за годы выпуска и у дорогих марок */
  const o={c,i,nm,kind,x,nodes,up,row:r,shut,y:ym,hp:E.hp,cyl:E.cyl,name:r?r.name:''};if(CARC89.size>400)CARC89.clear();CARC89.set(key,o);return o;}
// узел машины марки — из каталога или её собственный
function node89(B,k){return B.nodes.find(x=>x.k===k)||byId(CAT89[k](),B.x[k]);}
// на время расчёта узлы марки видны игре, как будто уже куплены
function with89(s,B,fn){ownEnsure(s);const A=B.nodes.filter(x=>!OWN_MAP[x.id]),U=G.rd.upg;A.forEach(x=>{OWN_MAP[x.id]=x;OWN_ARR[x.id]=CAT89[x.k]();});if(A.length&&B.up){G.rd.upg={...U};A.forEach(x=>{G.rd.upg[x.id]=B.up;});}try{return fn();}finally{G.rd.upg=U;A.forEach(x=>{delete OWN_MAP[x.id];delete OWN_ARR[x.id];});}}
function hasNode89(s,k,id,moto){return unlockedP(CAT89[k](),s,!!moto).some(x=>x.id===id);}
function newNodes89(s,B){return PART_KEYS.filter(k=>!hasNode89(s,k,B.x[k]));}
function modelName89(B,cm){const n=B.row?B.row.name.split(/\s+\/\s+/)[0].replace(/\s*\(.*?\)/g,'').trim():'';return maModelName(B.nm,n?[0,n]:cm);}
function modelOf89(s,B){const md={id:-1,e:B.x.e,g:B.x.g,c:B.x.c,k:B.x.k,b:B.x.b,w:B.x.w,t:KIND_TRIM[B.kind],eq:[],status:'prod',made:0,launched:mi(s),price:0,vol:20};try{md.eq=eqAuto(md,kindSeg(B.kind),s);}catch(e){errQuiet(e);}return md;}
function price89(s,B,md){const ref=refPrice(md,s),p=B.row&&B.row.price&&!B.shut?B.row.price*cpi(s)/cpiAt89(B.row.y0):0;if(!(p>ref*0.6&&p<ref*1.5))return Math.round(ref/10)*10;
  const uc=unitCost({...md,vol:Math.max(20,maVol89(s,B)/12)},s);return Math.round((p*(1-dMargin(s))-uc<p*0.12?Math.max(p,Math.min(ref,uc*1.15/(1-dMargin(s)))):p)/10)*10;/* своя цена марки в убыток вашему заводу — берём обычную для класса */}
function maVol89(s,B){const M=maStat(s,B.c,B.i);return M?M.v:240;}
function cpiAt89(y){return tabAt(CPI,y);}

/* ---------- сделка: машина, узлы, разбор, зарубежные дилеры ---------- */
// модель, которая приходит с маркой, — её собственная; новые узлы встают в каталог игрока
{const f0=maTakeModel;maTakeModel=function(s,c,cp,v){try{const i=(COMPS[c]||[]).indexOf(cp),B=i>=0&&carBuild89(s,c,i);if(!B)return f0.apply(this,arguments);
    s.custom=s.custom||[];const nw=newNodes89(s,B),add=[];
    B.nodes.forEach(x=>{if(!s.custom.some(z=>z.id===x.id)){s.custom.push({...x,tech:[],made:{y:s.y,m:s.m}});if(B.up)s.rd.upg[x.id]=B.up;add.push(x.id);}});ownSync(s);
    nw.forEach(k=>{const id=B.x[k];if(add.includes(id))return;if(!s.rd.early.includes(id))s.rd.early.push(id);(s.rd.copied=s.rd.copied||{})[id]=1;add.push(id);});
    const t=modelOf89(s,B),n=Math.max(1,v/12),md={...t,id:s.nextId++,name:modelName89(B,compModel(cp,s)),paint:PAINTS[s.models.length%PAINTS.length].id,price:0,plan:'auto',devLeft:0,stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,fc:Math.round(n),vol:Math.round(n*10)/10,from:B.nm};
    md.price=price89(s,B,md);md.n89=add;s.models.push(md);return md;}catch(e){errNote(e,'модель купленной марки');return f0.apply(this,arguments);}};}
// разобрана её собственная машина: изучены её узлы, доводка — до двух ступеней, новая модель этого класса три года дешевле и быстрее
function study89(s,B,md){const rd=s.rd;rd.studied=rd.studied||[];rd.know=rd.know||{};rd.ins=rd.ins||{};const nm=md.name,key=nm+'|'+B.y;if(!rd.studied.includes(key))rd.studied.push(key);
  let ups=[];try{ups=studyGain({kind:B.kind,y:B.y,name:nm,md:B.x},s).ups.filter(x=>!x.own);}catch(e){errQuiet(e);}ups.forEach(x=>{rd.upg[x.id]=(rd.upg[x.id]||0)+1;});PART_KEYS.forEach(k=>{rd.know[B.x[k]]=1;});rd.ins[B.kind]=mi(s)+36;return ups.map(x=>x.id);}
// где марка продавалась за границей по истории (строки с источником): страны игры, куда сейчас можно ввозить
function abroad89(s,c,i){const cp=(COMPS[c]||[])[i],S=new Set();if(!cp)return [];rows89(c,cp).forEach(r=>{if(r.y0<=s.y&&s.y-Math.max(r.y1,r.y0)<=8)r.ab.forEach(a=>S.add(a));});return [...S].filter(a=>COUNTRIES[a]&&a!==c);}
function abroadAdd89(s,c,i,M){const o={};if(s.plan80||s.soviet)return o;for(const a of abroad89(s,c,i)){if(a===s.country||tradeBan(s,a)||!(dealerNeed(a,s)>0))continue;const lv=Math.max(1,impLv(s,a)),mx=Math.max(3,Math.ceil(dealerNeed(a,s)*IMP_LV[Math.min(4,lv)].cap)),n=Math.min(Math.max(1,Math.round(M.dl*0.08)),mx-dealerCount(s,a));if(n>0)o[a]=n;}return o;}
{const f0=maIntegrate;maIntegrate=function(s,h,M){const r=f0.apply(this,arguments);try{const B=carBuild89(s,h.c,h.i),md=s.models.find(m=>m.id===h.model);if(!B||!md||!md.n89)return r;
    h.nd89=md.n89;delete md.n89;h.up89=study89(s,B,md);const A=abroadAdd89(s,h.c,h.i,M);for(const a in A){s.imp=s.imp||{};s.imp[a]=Math.max(1,impLv(s,a));(s.impSince=s.impSince||{})[a]=s.impSince[a]??mi(s);s.dealers[a]=dealerCount(s,a)+A[a];if(s.aw)s.aw[a]=Math.max(s.aw[a]||0,0.2);}
    if(Object.keys(A).length)h.ab89=A;}catch(e){errNote(e,'сделка: узлы и страны');}return r;};}
// что сказать о технологиях после сделки: только то, что правда пришло
function techTxt89(h){if(!h||!h.nd89)return '';const A=h.nd89.map(id=>ALL_PARTS().find(x=>x.id===id)).filter(Boolean);return A.length?`, новые узлы в конструкторе: ${A.map(x=>x.name).join('; ')}`:'';}
function abTxt89(h){const A=h&&h.ab89;return A?`. Её дилеры за границей — теперь ваши: ${Object.keys(A).map(a=>`${COUNTRIES[a].name} — ${fmtN(A[a])}`).join(', ')}`:'';}

/* ---------- копия партии ---------- */
// снимок того, что есть у фирмы, — одинаково для партии и для копии
function snap89(s){const P={};for(const k of PART_KEYS)P[k]=unlockedP(CAT89[k](),s,false).map(x=>x.id);const dl={};for(const c in COUNTRIES){const n=dealerCount(s,c);if(n>0)dl[c]=n;}
  return {cap:Math.round(capEff(s)),seats:s.cap,dl,local:Object.keys(COUNTRIES).filter(c=>c!==s.country&&localMade(s,c)),parts:P,models:s.models.filter(m=>m.status==='prod').map(m=>m.id),kinds:[...new Set(s.models.filter(m=>m.status==='prod'&&!isMoto(m)).map(m=>rivalKind(m)))],part:partnersShare(s),cash:s.cash,up:{...s.rd.upg}};}
// партия подменяется копией на время расчёта; снаружи ничего не меняется
function onCopy89(s,fn){const G0=G,T0=pendingToasts,F0=auFanfare,R0=Math.random,cl=JSON.parse(JSON.stringify(s));cl.pending=[];let k=0;try{pendingToasts=[];auFanfare=()=>{};Math.random=()=>maRnd('copy89|'+(k++));G=cl;ownSync(cl);return fn(cl);}
  finally{G=G0;pendingToasts=T0;auFanfare=F0;Math.random=R0;ownSync(G0);BFC.clear();}}
/* ---------- прогноз по годам ----------
   Две честные цифры вместо одной (проверка 2 января: лист обещал «окупится за 4 года», а партия, где цены и модели не трогали, не возвращала денег никогда):
     • «цены не трогать» — модели и цены остаются как сегодня, а время идёт: соперники обновляются, покупатели марки расходятся;
     • «следить за ценами» — раз в год цены всех моделей подгоняются под рынок (то же делает помощник); моделей по-прежнему никто не обновляет.
   Считается на двух копиях партии — без сделки и со сделкой — на середину 1-го, 3-го и 5-го года: дата сдвинута, заложенные цеха построены, сезон — средний.
   В первый год завод набирает выпуск не сразу (автоплан — примерно в 1,6 раза в месяц). Расчёт разбит на мелкие части — по одной стране за раз (fcRun89), чтобы экран не замирал. */
const FY89=[1,3,5],RAMP89=1.6,FC89=new Map(),FCB89={k:'',v:null};let DEFER89=typeof global==='undefined',FJ89=null;
const fcKeyS89=s=>[mi(s),s.company,(s.hold||[]).map(h=>h.c+h.i+h.mode+h.st).join(),s.models.map(m=>m.id+m.status+m.price+PART_KEYS.map(k=>m[k]).join('')).join(),JSON.stringify(s.dealers),s.cap,s.ad].join('|');
function fcKey89(s,c,i){return [fcKeyS89(s),c,i].join('|');}
// одна малая часть расчёта: партия подменяется копией и сразу возвращается
function fcSlice89(J){const G0=G,T0=pendingToasts,F0=auFanfare,R0=Math.random,S0=SEASON.slice();try{pendingToasts=[];auFanfare=()=>{};Math.random=()=>maRnd('fc89|'+(J.r++));SEASON.fill(S0.reduce((a,x)=>a+x,0)/12);if(J.cl){G=J.cl;ownSync(J.cl);}BFC.clear();return J.it.next();}
  finally{G=G0;pendingToasts=T0;auFanfare=F0;Math.random=R0;S0.forEach((x,i)=>{SEASON[i]=x;});ownSync(G0);BFC.clear();}}
const fcUse89=(J,cl)=>{J.cl=cl;G=cl;ownSync(cl);BFC.clear();};
// месяц фирмы при нынешних ценах копии: спрос по странам — по одной за часть, дальше те же функции, что в карточке модели
function* fcMonth89(s,C){const act=s.models.filter(m=>m.status==='prod'||m.status==='sale'),md=act.find(m=>m.status==='prod');if(!md)return {pre:0,g:0,n:0};const pre={};
  for(const c in COUNTRIES){if(!(c===s.country||dealerCount(s,c)>0)||tradeBan(s,c))continue;pre[c]=mkCountry(c,s,act.filter(m=>!m.only||m.only===c),{id:md.id,price:md.price});yield;}
  const P=act.filter(m=>m.status==='prod'),q={};for(const c in pre){let a=0,b=0;act.forEach(m=>{const v=pre[c].by[m.id]||0;if(isMoto(m))b+=v;else a+=v;});const ca=a>0?dealerCapOf(s,c):1,cb=b>0?motoDealerCap(s,c):1;q[c]=[a>ca?ca/a:1,b>cb?cb/b:1];}
  const w=P.map(m=>{let d=0;for(const c in pre)d+=(pre[c].by[m.id]||0)*q[c][isMoto(m)?1:0];return d;}),cx=P.map(m=>complexity(m)*(isMoto(m)?motoCxK(s):1)),cap=capEff(s),need=P.reduce((a,m,i)=>a+w[i]*cx[i],0),k=Math.min(1,cap/Math.max(1,need));
  P.forEach((m,i)=>{m.vol=Math.max(1,w[i]*k);if(C)m.made=(C.md[m.id]||0)+m.vol*Math.min(36,mi(s)-C.t);/* за это время завод набил руку */});
  const f0=mkCountry;let f,A;mkCountry=c=>pre[c]||{by:{},segs:{}};try{f=brandFc(md,s,md.price);A=fcAfter(s,f);}finally{mkCountry=f0;}
  const mg=P.map(m=>m.price*(1-dMargin(s))-unitCost(m,s));yield;return {pre:A.pre,g:f.brand||0,n:f.cars||0,w,mg,cx,cap,home:pre[s.country]?P.reduce((a,m)=>a+(pre[s.country].by[m.id]||0)*q[s.country][isMoto(m)?1:0],0)*k:0};}
// копия на середину года y: дата, построенные цеха, цены
function fcAt89(cl,C,y){const t=Math.round((y-0.5)*12),q=C.t+t;cl.y=1895+Math.floor(q/12);cl.m=q%12;cl.capBuild=C.cb.filter(b=>b.left>t);cl.cap=C.cap+C.cb.filter(b=>b.left<=t).reduce((a,b)=>a+b.units,0);cl.models.forEach(m=>{if(C.p[m.id]!=null)m.price=C.p[m.id];});}
const fcKeep89=cl=>({t:mi(cl),cap:cl.cap,cb:cl.capBuild||[],p:Object.fromEntries(cl.models.map(m=>[m.id,m.price])),md:Object.fromEntries(cl.models.map(m=>[m.id,m.made||0]))});
// цены по рынку: общая наценка к обычной цене класса — четыре пробы, потом каждой модели — своя лучшая из проб (в пределах мощности завода)
const FK89=[1,0.82,0.67,1.22];
function* fcCare89(cl,C,f){const L=cl.models.filter(m=>m.status==='prod'),rf=L.map(m=>refPrice(m,cl)),pr=(m,i,k)=>k?Math.max(1,Math.round(rf[i]*k)):C.p[m.id]??m.price,set=g=>L.forEach((m,i)=>{m.price=pr(m,i,g(m,i));});let b=f;
  const tr=function*(g){set(g);const r=yield* fcMonth89(cl,C);if(!b||r.pre>b.pre)b=r;return r;};
  const T=[[0,f]];for(const k of FK89)T.push([k,yield* tr(()=>k)]);
  const pick=u=>L.map((m,i)=>{let j=0,v=-1e99;T.forEach(([k,r],n)=>{const x=r.w[i]*(r.mg[i]-u*r.cx[i]);if(x>v){v=x;j=n;}});return j;}),load=J=>J.reduce((a,j,i)=>a+T[j][1].w[i]*T[j][1].cx[i],0);
  let J=pick(0);if(load(J)>f.cap){let lo=0,hi=Math.max(...L.map(m=>m.price));for(let n=0;n<24;n++){const u=(lo+hi)/2;if(load(pick(u))>f.cap)lo=u;else hi=u;}J=pick(hi);}
  yield* tr((m,i)=>T[J[i]][0]);return b;}
// реклама сама («Эффективная», «Максимальная», помощник): из трёх бюджетов — лучший
function* fcAd89(cl,C,f){if(adPol80(cl)==='own'&&!helperOn(cl))return f;const R=adRef(cl);let b=f,a=cl.ad||0;for(const k of [0.3,1]){const x=Math.round(R*k);cl.ad=x;const r=yield* fcMonth89(cl,C);if(r.g-x>b.g-a){b=r;a=x;}}cl.ad=a;return b;}
// сеть дома живёт сама: марку, которая хорошо продаётся, просят новые города, плохо — дилеры уходят (dealersMonth и dealersLeave за n месяцев)
function fcDlr89(cl,d,S,n){const v=dealerLive(cl);if(cl.soviet)return d;const sg=Math.max(10,Math.ceil(S/(2*v))),room=Math.min(sg-d,dealerNeed(cl.country,cl)*1.3-d),keep=Math.max(10,Math.ceil(S/v));return Math.round(room>0?d+room*(1-Math.pow(0.99,n)):d>keep?keep+(d-keep)*Math.pow(0.97,n):d);}
function* fcArm89(J,cl){const C=fcKeep89(cl),o={fix:[],care:[]},h=cl.country;const d0=dealerCount(cl,h);let df=d0;for(let j=0;j<FY89.length;j++){const n=j?12*(FY89[j]-FY89[j-1]):6;
    fcUse89(J,cl);fcAt89(cl,C,FY89[j]);cl.dealers[h]=df;const f=yield* fcAd89(cl,C,yield* fcMonth89(cl,C));o.fix.push(f);df=fcDlr89(cl,df,f.home,n+(j?0:12));
    /* «следить за ценами» — осторожно, с нынешней сетью: с растущей прогноз крупных сделок был выше прогона партии в полтора-два раза */cl.dealers[h]=d0;o.care.push(yield* fcCare89(cl,C,f));}return o;}
function* fcGen89(J,s,c,i){const bk=fcKeyS89(s);if(FCB89.k!==bk){const cl=JSON.parse(JSON.stringify(s));cl.pending=[];yield;fcUse89(J,cl);const v=yield* fcArm89(J,cl);FCB89.k=bk;FCB89.v=v;}const B=FCB89.v;J.half=1;
  const cl=JSON.parse(JSON.stringify(s));cl.pending=[];yield;fcUse89(J,cl);const M=maStat(cl,c,i);cl.cash+=M.V*9+1e7;const c1=cl.cash,h=maClose(cl,c,i,{st:1,mode:'int',pay:'cash',had:0},M.V);if(!h)return null;cl.cash+=s.cash-c1;yield;
  // с её моделью фирма зарабатывает меньше, чем без неё, — она отбирает покупателей у более выгодных ваших: считаем, что её сразу снимут
  let drop=0;const mm=cl.models.find(m=>m.id===h.model);if(mm){const C=fcKeep89(cl);fcAt89(cl,C,1);const a=yield* fcMonth89(cl,C);if(a.pre<B.fix[0].pre){mm.status='off';const b=yield* fcMonth89(cl,C);if(b.pre>a.pre)drop=1;else mm.status='prod';}fcAt89(cl,C,0.5);cl.cap=C.cap;cl.capBuild=C.cb;}
  const D=yield* fcArm89(J,cl);return {B,D,drop,m0:(s.last&&s.last.made)||0};}
function fcJob89(s,c,i){const J={r:0,cl:null,k:fcKey89(s,c,i),s,n:0};J.it=fcGen89(J,s,c,i);return J;}
function fcDone89(J,r){if(FC89.size>200)FC89.clear();FC89.set(J.k,r.value||{bad:1});return r.value;}
function fcSync89(s,c,i){const k=fcKey89(s,c,i);if(FC89.has(k))return FC89.get(k);const J=fcJob89(s,c,i);let r;do r=fcSlice89(J);while(!r.done);fcDone89(J,r);return FC89.get(k);}
// частями: не дольше ~30 мс подряд (одна страна большой партии на телефоне — до 0,1 с), между частями экран живёт. live — нужен ли ещё ответ
function fcRun89(J,live,end){FJ89=J;J.live=live;J.end=end;const go=()=>{if(FJ89!==J)return;try{if(G!==J.s||!J.live()){FJ89=null;return;}const t=Date.now();let r;do{r=fcSlice89(J);J.n++;}while(!r.done&&Date.now()-t<30);
    if(r.done){FJ89=null;fcDone89(J,r);J.end();return;}const e=document.getElementById('fcp89');if(e)e.textContent=' '+'.'.repeat(1+Math.floor(J.n/12)%3);setTimeout(go,J.gap||12);}catch(e){FJ89=null;errNote(e,'покупка марки: прогноз');FC89.set(J.k,{bad:1});J.end();}};setTimeout(go,40);}
// лист открыт без прогноза — он считается частями и встаёт на место, когда готов
function fcWait89(s,c,i,V,live,end){const k=fcKey89(s,c,i);if(FC89.has(k)){V.nofc=1;return;}if(FJ89&&FJ89.k===k){FJ89.live=live;FJ89.end=end;return;}fcRun89(fcJob89(s,c,i),live,end);}
let PV89={k:'',v:null,s:null};
function preview89(s,c,i,d,price,how,soon){const F=firmGet(s,c,i),key=[fcKeyS89(s),c,i,d.st,d.mode,d.pay,price,Math.round(s.cash),F&&F.gr].join('|');
  if(PV89.k!==key||PV89.s!==s)PV89={k:key,v:pv89(s,c,i,d,price,how),s};const v=PV89.v;if(v&&!v.fc){if(v.int){const k=fcKey89(s,c,i);if(!soon||FC89.has(k)){const R=fcSync89(s,c,i);if(R.bad)v.nofc=1;else fcFin89(s,v,R);}}else fcFin89(s,v);}return v;}
// сделка на копии партии: что придёт (мощность, дилеры, страны, узлы, модель)
function pv89(s,c,i,d,price,how,light){const M=maStat(s,c,i);if(!M)return null;const B=carBuild89(s,c,i),int=d.mode==='int'&&d.st>=1,nw=int?newNodes89(s,B):[];
  return onCopy89(s,cl=>{const was=snap89(cl),cr=Math.max(0,price+maIntCost(cl,M))*2+1e6;cl.cash+=cr;const c0=cl.cash,h=maClose(cl,c,i,d,price,how);if(!h)return null;
    const now=snap89(cl),out={M,B,int,c,i,d:{...d},was,now,nw,h:{capAdd:h.capAdd||0,dlAdd:h.dlAdd||0,dlSold:h.dlSold||0,dlSoldV:h.dlSoldV||0,ab:h.ab89||null,up:h.up89||[],debt:h.debt?h.debt.tot:0,il:h.il?{...h.il}:null,st:h.st,duty0:int?Math.round(acqOut80(cl,h)):0},spent:c0-cl.cash,inv:(d.pay==='cash'?0:price)+c0-cl.cash,part:now.part-was.part};now.cash-=cr;
    const md=h.model!=null&&cl.models.find(m=>m.id===h.model);
    if(md&&!light){out.md=md;out.sc=classScore(md,cl,cl.country);out.nodes=PART_KEYS.map(k=>({k,x:parts(md)[k],nw:nw.includes(k)}));const C=classCompare(md,cl,cl.country);out.ref=C.ref&&C.ref.name;if(isOpen('nd89',false)||!DEFER89)nodeLv89(out,md,cl,C);
      out.stat=carStats(md,0,cl.y);out.uc=unitCost(md,cl);out.art=carArt(md,{thumb:1});
      const mine=s.models.filter(m=>m.status==='prod'&&!isMoto(m)&&segOf(m)===segOf(md)).sort((a,b)=>(b.lastSold||0)-(a.lastSold||0))[0];out.mine=mine?mine.id:null;out.seg=segOf(md);}
    out.same=int?Math.round((out.h.capAdd*capUnitCost(s)+(out.h.dlAdd+Object.values(out.h.ab||{}).reduce((x,y)=>x+y,0))*dealerCost(s))/1000)*1000:0;out.sameM=int?capMonths(s,out.h.capAdd):0;return out;});}
function nodeLv89(out,md,s,C){out.lv=1;out.nodes.forEach(n=>{try{n.r=comp81Row(md,s,n.k,C).rv;}catch(e){errQuiet(e);}});}
// доля узлов считается, когда список узлов раскрыли
function nodesOpen89(s,P){if(!P||!P.md||P.lv)return;with89(s,P.B,()=>nodeLv89(P,P.md,s,classCompare(P.md,s,s.country)));}
// чистая прибыль года: до налога → налог, доля инвестора, дивиденды совладельцам
function fcNet89(s,y,pre,part){if(pre<=0)return pre;const t=mi(s)+Math.round((y-0.5)*12),c={y:1895+Math.floor(t/12)};let v=pre*(1-taxRate(c.y));if(s.investor&&t<s.investor.until)v*=1-s.investor.sh;return v*(1-part*divPayout(c));}
const fcBur89=(h,y)=>{let a=0;for(let m=(y-1)*12;m<y*12;m++){if(h.debt&&m<MA_DEBT_M)a+=h.debt/MA_DEBT_M;if(h.il&&m<MA_LOSS_M)a+=h.il.m0*(MA_LOSS_M-m)/MA_LOSS_M;}return a;};
// деньги по годам: прибавка к прибыли, срок окупаемости; между посчитанными годами — по прямой, после пятого — с тем же спадом
function fcFin89(s,P,R){if(P.int){P.drop=R.drop;
      // недобор первого года: пока выпуск не дорос до спроса, теряется наценка непроданных машин
      const up=f=>{let q=0;for(let k=1;k<=12;k++)q+=Math.max(0,1-Math.max(1,R.m0)*Math.pow(RAMP89,k)/Math.max(1,f.n));return f.g*q;};
      for(const q of ['fix','care']){const L=R.D[q],B=R.B[q],N=L.map((f,j)=>f.n-B[j].n);
        const val=(j,y,ramp)=>fcNet89(s,y,L[j].pre*12-(ramp?up(L[j]):0)-fcBur89(P.h,y),P.now.part)-fcNet89(s,y,B[j].pre*12-(ramp?up(B[j]):0),P.was.part),n=L.length,e=n-1,a=val(e-1,9),z=val(e,9),fade=a>0&&z>0?clamp(Math.sqrt(z/a),0.5,1):1;
        // между посчитанными годами — по прямой, дальше — с тем же спадом; долги и убытки первых лет — в своём году
        const yr=y=>{if(y<=1)return val(0,1,1);const j=FY89.findIndex(v=>v>=y);if(j>=0&&j<n){if(FY89[j]===y)return val(j,y);return (val(j-1,y)+val(j,y))/2;}const x=val(e,y);return x>0?x*Math.pow(fade,y-FY89[e]):x;};
        P[q]={yr,y1:yr(1),y3:yr(3),n1:N[0],n3:N[1],pay:fcPay89(yr,P.inv)};}
      P.fc=1;Object.assign(P,{yr:P.care.yr,y1:P.care.y1,y3:P.care.y3,pay:P.care.pay});return P;}
  // дочерняя: дивиденды — из прибыли марки; её продажи идут по истории, закроется — платить перестанет
  const M=P.M,t0=mi(s),vol=t=>{const q={...s,y:1895+Math.floor(t/12),m:t%12};try{if(!compAlive(M.cp,q))return 0;let p=0,w=0;for(const g in (M.cp.mix||{})){const k=M.cp.mix[g]||0;p+=k*prefP(g,P.c,q);w+=k;}return compVol(M.cp,q)*(w?p/w:1);}catch(e){errQuiet(e);return 1;}},v0=vol(t0)||1;
  const yr=y=>{const t=Math.round((y-0.5)*12);return Math.max(0,M.profit)*clamp(vol(t0+t)/v0,0,4)*(P.h.st-(P.d.had||0))*0.6*(P.h.st>=0.5?clamp(0.25+0.75*t/MA_YOUNG,0.25,1):1)-fcBur89(P.h,y);};P.fc=1;P.yr=yr;P.y1=yr(1);P.y3=yr(3);P.pay=fcPay89(yr,P.inv);return P;}
function fcPay89(yr,inv){let a=0;for(let y=1;y<=25;y++){const g=yr(y);if(a+g>=inv&&g>0)return y-1+(inv-a)/g;a+=g;}return null;}
const LONG89=15;   // дольше — «не окупится»; дочерняя — вложение, которое можно продать: до 25 лет дивидендами
function yrs89(x){const n=Math.max(1,Math.round(x));return `${n} ${plural(n,'год','года','лет')}`;}
function payTxt89(P){if(P.int===false)return P.pay==null?'дивиденды этих денег не вернут':`дивиденды вернут деньги за ${yrs89(P.pay)}`;return P.pay==null||P.pay>LONG89?'не окупится':P.pay<1?'окупится меньше чем за год':`окупится за ${yrs89(P.pay)}`;}
function inv89(c){return typeof IN_C!=='undefined'&&IN_C[c]?IN_C[c]:`В стране «${COUNTRIES[c].name}»`;}

/* ---------- блок «Что вы получите» ---------- */
function li89(t,cls){return `<li class="${cls==null?'good':cls}">${t}</li>`;}
const NEW89={e:x=>`Новый мотор: ${x.cyl} ${plural(x.cyl,'цилиндр','цилиндра','цилиндров')}, ${hp89(x.hp)} л. с.`,g:x=>`Новая коробка: ${low89(x.name)}`,c:x=>`Новая рама: держит мотор до ${x.max} л. с.`,w:x=>`Новые шины: ${low89(x.name)}`,k:x=>`Новые тормоза: ${low89(x.name)}`,b:x=>`Новый кузов: ${low89(x.name)}`};
function hp89(v){return String(Math.round(v*10)/10).replace('.',',');}
function low89(t){return /^[А-ЯЁ][а-яё]/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;}
function nodeNew89(B,k){return NEW89[k](node89(B,k))+'; у вас '+(k==='e'||k==='b'?'такого':k==='g'||k==='c'?'такой':'таких')+' нет';}
function gets89(s,c,i,d,P){const M=P.M,nm=M.nm,G1=[],N1=[],W=[],h=P.h,cn=a=>COUNTRIES[a].name;
  if(P.int){
    {const d=P.now.cap-P.was.cap,A=fmtN(P.was.cap),B=fmtN(P.now.cap);G1.push(li89(A===B?`Завод: <b>+${fmtN(d)}</b> ${word82(d,'машин')} в месяц к вашим ${A}`:`Завод: <b>${A} → ${B}</b> ${word82(P.now.cap,'машин')} в месяц`));}
    const dh=P.now.dl[c]||0,d0=P.was.dl[c]||0;if(h.dlAdd>0)G1.push(li89(`Дилеры${c===s.country?'':' · '+esc(cn(c))}: <b>${fmtN(d0)} → ${fmtN(dh)}</b>${h.dlSold?`, ещё ${fmtN(h.dlSold)} ${plural(h.dlSold,'салон','салона','салонов')} продадут за ${money(h.dlSoldV)}`:', все в новых городах'}`));
    else N1.push(`новых дилеров нет${h.dlSold?`: ${fmtN(h.dlSold)} ${plural(h.dlSold,'салон','салона','салонов')} продадут за ${money(h.dlSoldV)}`:''}`);
    const nc=[];if(c!==s.country&&!P.was.local.includes(c))nc.push(`${esc(cn(c))} — ${d0?'местный выпуск':'новая: сеть и местный выпуск'}, без пошлины до ${fmtN(h.duty0)} ${word82(h.duty0,'машин','g')} в месяц`);for(const a in h.ab||{})nc.push(`${esc(cn(a))} — ${P.was.dl[a]?`дилеров ${fmtN(P.was.dl[a])} → ${fmtN(P.now.dl[a])}`:`новая: ${fmtN(h.ab[a])} ${pluralT(h.ab[a],'дилер','дилера','дилеров')}`}`);
    if(nc.length)G1.push(li89('Страны: '+nc.join('; ')));else N1.push('новых стран нет');
    if(P.nw.length)P.nw.forEach(k=>G1.push(li89(nodeNew89(P.B,k))));else N1.push('новых узлов нет');
    if(P.md){const mine=P.mine!=null&&s.models.find(m=>m.id===P.mine),K=KIND_NAME[rivalKind(P.md)].toLowerCase(),pc=Math.round(P.sc*100),own=mine?Math.round(classScore(mine,s,s.country)*100):0,nm1=esc(P.md.name);
      if(!mine)G1.push(li89(`Модель: «${nm1}» — <b>${pc} %</b> соперника; первая ваша в классе «${K}»`));else{const t=`«${nm1}» — ${K}, <b>${pc} %</b> соперника; у вашей «${esc(mine.name)}» — ${own} %`;if(pc>own)G1.push(li89('Модель сильнее вашей: '+t));else N1.push('модель не сильнее вашей: '+t);N1.push('она и ваша машина будут делить покупателей класса');}}
    const a=P.fc?Math.round(P.care.n1):0,z=P.fc?Math.round(P.care.n3):0;if(!P.fc)G1.push(li89(P.nofc?'Покупатели марки — часть перейдёт к вам':'Покупатели: считаем…'));else if(a>0)G1.push(li89(`Покупатели: <b>+${fmtN(a)}</b> ${word82(a,'машин')} в месяц в первый год${z>0?`, на третий — +${fmtN(z)}`:', к третьему разойдутся'}, если следить за ценами`));else N1.push('продажи не вырастут: не хватает мест или дилеров');
    if(P.drop)N1.push(`«${esc(P.md.name)}» отбирает покупателей у более выгодных ваших машин: её лучше сразу снять с производства — так и посчитано`);
    if(h.debt)W.push(`Долги марки — <b>${money(h.debt)}</b>, гасятся два года`);if(h.il)W.push(`Первые два с половиной года завод притирается: убыток около <b>${money(maLossYear1(M))}</b> в первый год`);W.push(`Марки «${esc(nm)}» больше не будет`);
  }else{const y=Math.max(0,M.profit)*P.h.st*0.6;G1.push(li89(`Дивиденды: <b>${money(Math.round(y/1000)*1000)}</b> в год${P.h.st>=0.5?`, в первый — около ${money(Math.round(Math.max(0,P.y1)/1000)*1000)}`:''}`));
    if(P.h.st>=0.5)G1.push(li89('Можно запретить ей на два года выходить в ваш класс'));G1.push(li89(`Деньги не пропадают: долю можно продать — сегодня за ${money(Math.round(M.V*P.h.st*0.9/1000)*1000)}`));G1.push(li89('Можно вложить деньги в её цеха'+(P.h.st>=1?', позже — взять под ваш бренд':', докупить')));
    N1.push('завод, дилеры, узлы и модель вашими не станут');if(P.h.st<0.5)N1.push('запретить ей спорить с вашими моделями нельзя: доля меньше половины');
    if(P.h.debt)W.push(`Долг марки — <b>${money(P.h.debt)}</b>, закрыть за два года`);if(P.h.st>=0.5)W.push('Первые два года она перестраивается и платит меньше');}
  if(P.part>0.001)W.push(`Владельцы «${esc(nm)}» станут вашими совладельцами: <b>${Math.round(P.part*100)} %</b> дела, дивидендами — около ${divPct(s,P.part)} % прибыли`);
  return {G1,N1,W};}
// обида — всегда с причиной
function grudge89(s,c,i){const F=firmGet(s,c,i),cp=(COMPS[c]||[])[i];if(F&&F.grWhy)return F.grWhy;let p=0;try{p=F&&cp?press81(s,F,cp):0;}catch(e){errQuiet(e);}return p>0?`вы отбираете её покупателей: ${Math.round(p*100)} % её класса — ваши`:'вы теснили её на рынке';}
function warn89(s,c,i,d,M,Q,W){const L=W.slice(),h=holdOf(s,c,i),have=h?h.st:0,tot=Math.min(1,d.st),O=s.maOffer&&s.maOffer.cred&&s.maOffer.c===c&&s.maOffer.i===i&&s.maOffer.until>mi(s);
  if(O)L.unshift('Продают кредиторы: цена ниже оценки, но долги марки переходят к вам');
  if(Q&&Q.ser>0)L.push(`Это ваша ${maSerial(s)+1}-я покупка за десять лет: просят на <b>${Math.round(Q.ser*100)} %</b> больше`);if(Q&&Q.gr>0)L.push(`Здесь помнят обиду (${esc(grudge89(s,c,i))}): просят ещё на <b>${Math.round(Q.gr*100)} %</b> больше`);return L;}
// совладельцы (доля игрока меньше 75 %) поглощать не дают — это видно сразу, а не после нажатия (30q-fin80.js)
function coVeto89(s){try{return coBlock80(s,'int')||'';}catch(e){errQuiet(e);return '';}}
function getsHTML89(s,c,i,d,P,Q,co){const X=gets89(s,c,i,d,P),W=warn89(s,c,i,d,P.M,Q,X.W);if(co)W.unshift(esc(co));
  return `<div class="get89"><h3>Что вы получите</h3><ul>${X.G1.join('')}${X.N1.length?li89(X.N1.map((t,i)=>i?t:capF(t)).join('; ')+'.','muted'):''}</ul></div>${W.length?`<div class="warn89"><b>Чего это стоит</b><ul>${W.map(t=>li89(t,'')).join('')}</ul></div>`:''}`;}

/* ---------- карточка её модели, рядом — ваша того же класса ---------- */
function mini89(md,s,o){const st=o.st,km=Math.round(st.vmax*3.6),m=md.price*(1-dMargin(s))-o.uc,r=o.sc,tone=r>=1.08?'good':r>=0.9?'warn':'bad';
  return `<div class="mc89"><small class="muted">${o.lab}</small><span class="mthumb">${o.art}</span><b>${esc(md.name)}</b><small>${KIND_NAME[rivalKind(md)]}</small><b class="${tone}">${Math.round(r*100)} % соперника</b>
    <table class="pl"><tr><td>Цена</td><td class="n">${money(md.price)}</td></tr><tr><td>Маржа</td><td class="n ${m<0?'bad':'good'}">${m<0?'−':''}${money(Math.abs(Math.round(m)))}</td></tr><tr><td>Мощность</td><td class="n">${Math.round(st.hp)} л. с.</td></tr><tr><td>Скорость</td><td class="n">${km} км/ч</td></tr></table></div>`;}
function modelHTML89(s,c,i,P){if(!P.md)return '';const B=P.B,r=B.row,mine=P.mine!=null&&s.models.find(m=>m.id===P.mine);let a='';
  try{a=with89(s,B,()=>mini89(P.md,s,{st:P.stat,uc:P.uc,sc:P.sc,art:carArt(P.md,{thumb:1})/* заново: готовый портрет — сразу, иначе <img> ждёт очередь */,lab:'Придёт с маркой'}));}catch(e){errQuiet(e);}
  const b=mine?mini89(mine,s,{st:carStats(mine,0,s.y),uc:unitCost(mine,s),sc:classScore(mine,s,s.country),art:carArt(mine,{thumb:1}),lab:'Ваша в этом классе'}):'<div class="mc89"><small class="muted">В этом классе у вас моделей нет</small></div>';
  const nd=isOpen('nd89',false)?P.nodes.map(n=>{const rv=n.r,q=rv?1+rv.p:1,tone=!rv||rv.same||Math.abs(rv.p)<0.005?'muted':rv.p>0?'good':'bad';return `<div class="nd83"><div class="nd83-h"><span><b>${{e:'Мотор',g:'Коробка',c:'Рама',w:'Шины',k:'Тормоза',b:'Кузов'}[n.k]}</b> ${esc(n.x.name)}</span><span class="num ${tone}">${rv?Math.round(q*100)+' %':'—'}</span></div>${mc83Bar(q,tone,50+(q-1)*250)}<div class="nd83-f"><span class="pill ${n.nw?'good':'muted'}">${n.nw?'новый для вас':'есть у вас'}</span></div></div>`;}).join('')+`<p class="small muted" style="margin-top:4px">100 % — как у соперника: ${esc(P.ref||'—')}.</p>`:'';
  const fact=r?`<p class="small muted" style="margin-top:6px">По истории: ${esc(B.nm)} ${esc(r.name)}, ${r.y0} год${r.hp?`, ${String(r.hp).replace('.',',')} л. с.`:''}${r.price?`, $${fmtN(r.price)}`:''}. <a class="credit" href="${esc(r.src)}" target="_blank" rel="noopener">Источник: ${esc(r.src.replace(/^https?:\/\/(www\.)?/,'').split('/')[0])}</a>${B.shut?' Кузов и цена — закрытой машины: в люксе берут такие.':''}</p>`:'<p class="small muted" style="margin-top:6px">Машина — по классу и характеру марки.</p>';
  return `<div class="label" style="margin-top:12px">Её модель</div><div class="pair89">${a}${b}</div>${fold('nd89','Узлы её машины',nd,false,P.nw.length?`${P.nw.length} ${plural(P.nw.length,'новый','новых','новых')} для вас`:'все такие у вас уже есть')}${fact}`;}

/* ---------- стоит ли своих денег ---------- */
function advice89(s,P,need,co){if(co)return 'Помощник: под ваш бренд её взять не дадут совладельцы. Купите её дочерней компанией или сначала выкупите их доли — в «Финансах».';const bad=P.pay==null||P.pay>LONG89,lack=need>0&&noPay(s,need);
  const same=P.same?` Такой же завод и дилеров вы построите за ${money(P.same)}.`:'',hold=P.int&&(P.fix.pay==null||P.fix.pay>LONG89)?' Но цены придётся держать по рынку: бросите — деньги не вернутся.':'';
  if(lack&&P.int&&!bad&&P.pay<=8)return 'Помощник: сделка хорошая, но денег сейчас не хватит. Можно платить акциями или подождать.'+hold;
  if(P.int){if(bad)return 'Помощник: не советую. Покупатели разойдутся раньше, чем вернутся деньги.'+same;if(P.pay<=5)return 'Помощник: советую.'+hold;return 'Помощник: можно, если сбить цену: деньги вернутся нескоро.'+hold+same;}
  const k=P.y3/Math.max(1,P.inv),q=`${String(Math.round(k*1000)/10).replace('.',',')} % в год`;return k>=0.07?`Помощник: советую. Доход ${q}, и долю всегда можно продать.`:k>=0.035?`Помощник: спокойное вложение, ${q}. Долю можно продать, но сильнее вы от неё не станете.`:`Помощник: не советую. Доход всего ${q}.`;}
function worthHTML89(s,P,need,co){const hd='<div class="label" style="margin-top:12px">Стоит ли своих денег</div>';if(!P.fc)return `${hd}<p class="small muted">Вложите всего ${money(Math.round(P.inv))}. ${P.nofc?'Прибыль по этой сделке посчитать не удалось.':'Считаем прибыль на копии вашей партии<span id="fcp89"> …</span>'}</p>`;
  const sg=v=>`<b class="${v<0?'bad':'good'}">${v<0?'−':'+'}${moneyC(Math.abs(Math.round(v/1000)*1000))}</b>`,row=(a,b)=>`<tr><td>${a}</td><td class="n">${b}</td></tr>`,
    top=`${row('Вложите всего',money(Math.round(P.inv)))}${P.same?row(`Построить такой же завод и сеть самому<small class="muted">${P.sameM} ${plural(P.sameM,'месяц','месяца','месяцев')}, без покупателей${P.nw.length?', узлов':''} и модели</small>`,money(P.same)):''}`,
    crisis=econ(s.y,s.m,P.B.c).f<0.9?'Посчитано по нынешнему, кризисному спросу: в обычный год прибавка больше. ':'';
  if(!P.int)return `${hd}<table class="pl">${top}${row('Дивиденды за первый год',sg(P.y1))}${row('За третий год',sg(P.y3))}</table><p class="small" style="margin-top:4px"><b>${capF(payTxt89(P))}.</b> ${crisis}${advice89(s,P,need,co)}</p>`;
  const bk=q=>q.pay==null||q.pay>LONG89?'<b class="bad">не вернутся</b>':`<b class="${q.pay<=5?'good':'warn'}">${q.pay<1?'меньше чем за год':'за '+yrs89(q.pay)}</b>`,r3=(a,f)=>`<tr><td>${a}</td><td class="n">${f(P.care)}</td><td class="n">${f(P.fix)}</td></tr>`;
  return `${hd}<table class="pl">${top}</table><table class="pl worth89"><tr><th>Прибавка к прибыли</th><th class="n">если следить за ценами</th><th class="n">если цены не трогать</th></tr>${r3('За первый год',q=>sg(q.y1))}${r3('За третий год',q=>sg(q.y3))}${r3('Деньги вернутся',bk)}</table>
    <p class="small muted" style="margin-top:4px">Посчитано на копии вашей партии: соперники обновляются, новых моделей вы не выпускаете. За ценами может следить помощник.</p>
    <p class="small" style="margin-top:4px">${crisis}${advice89(s,P,need,co)}</p>`;}
function where89(s,c,i,M){const A=abroad89(s,c,i),t=(a,n)=>`<tr><td>${esc(COUNTRIES[a].name)}</td><td class="n">${n}</td><td class="n muted">${a===s.country||dealerCount(s,a)>0?`вы есть: ${fmtN(dealerCount(s,a))}`:'вас нет'}</td></tr>`;
  return `<div class="label" style="margin-top:12px">Где продаётся</div><table class="pl"><tr><th>Страна</th><th class="n">Её дилеры</th><th class="n">Ваши</th></tr>${t(c,fmtN(M.dl))}${A.map(a=>t(a,'≈ '+fmtN(Math.max(1,Math.round(M.dl*0.08))))).join('')}</table>`;}

/* ---------- лист переговоров ---------- */
renderDeal=function(){const s=G;if(!NEG)return;const {c,i,d}=NEG,M=maStat(s,c,i);if(!M)return;const nm=M.nm,h=holdOf(s,c,i),have=h?h.st:0,m=compModel(M.cp,s),ph=m&&m[2]&&IMG[m[2]];
  if(d.mode==='int'&&d.st<1)d.mode='sub';d.had=have;const P=negPrice(s),icost=d.mode==='int'?maIntCost(s,M):0,Q=maAsk(s,c,i,d),add=Math.max(0,Math.min(1,d.st)-have);
  const chip=(k,v,lab,on,dis)=>`<button class="chip ${on?'on':''}" data-act="negSet" data-k="${k}" data-v="${v}" ${dis?'disabled':''}>${lab}</button>`;
  const stakes=[0.25,0.51,1].filter(x=>x>have+0.001).map(x=>chip('st',x,Math.round(x*100)+'%',Math.abs(d.st-x)<0.001)).join('');
  const ks=[[0.8,'−20%'],[0.9,'−10%'],[1,'оценка'],[1.1,'+10%'],[1.2,'+20%'],[1.4,'+40%']].map(([k,lab])=>`<button class="chip ${Math.abs(NEG.k-k)<0.001?'on':''}" data-act="negK" data-v="${k}">${lab}</button>`).join('');
  const log=NEG.log.map(x=>`<div class="neg-say ${x.k}"><b>${x.who}:</b> ${esc(x.t)}</div>`).join('');
  const over=NEG.done,need=(d.pay==='cash'?P:0)+icost,co=d.mode==='int'?coVeto89(s):'',can=!over&&!co&&!s.pending.length&&canPay(s,need)&&NEG.round<3;
  let V=null;if(!over)try{V=preview89(s,c,i,{...d},NEG.ask||P,null,DEFER89);if(V&&!V.fc&&!V.nofc){const N=NEG;fcWait89(s,c,i,V,()=>NEG===N&&!N.done&&!sheet.hidden,()=>{const b=document.getElementById('sheetBody');if(b)N.top=b.scrollTop;renderDeal();});}if(V&&isOpen('nd89',false))nodesOpen89(s,V);}catch(e){errNote(e,'покупка марки: расчёт на копии');}
  const head=`<div class="row"><div><span class="label">Переговоры · ${esc(COUNTRIES[c].name)}</span><h2 style="margin-top:2px">«${esc(nm)}»</h2></div><button class="iconbtn" data-act="negEnd" aria-label="Закрыть">×</button></div>`;
  const mode=`<div class="chips sm" style="margin-top:8px">${chip('mode','int','Под ваш бренд',d.mode==='int',d.st<1||have>=1)}${chip('mode','sub','Дочерняя компания',d.mode==='sub')}</div>`;
  const deal=over?`${log?`<div class="neg-log" style="margin-top:10px">${log}</div>`:''}${over==='yes'?`<p class="small good" style="margin-top:10px">Сделка закрыта.</p><button class="btn primary block" style="margin-top:8px" data-act="negEnd">Готово</button>`:`<p class="small warn" style="margin-top:10px">${esc(over)}</p><button class="btn block" style="margin-top:8px" data-act="negEnd">Закрыть</button>`}`
    :`<div class="label" style="margin-top:12px">Какая доля будет у вас</div><div class="chips sm">${stakes}</div><div class="label" style="margin-top:8px">Чем платить</div><div class="chips sm">${chip('pay','cash','Деньгами',d.pay==='cash')}${chip('pay','swap','Акциями',d.pay==='swap')}</div>
    <div class="label" style="margin-top:8px">Ваше предложение за ${Math.round(add*100)} %</div><div class="chips sm">${ks}</div>${log?`<div class="neg-log" style="margin-top:10px">${log}</div>`:''}
    ${NEG.ask?`<button class="btn primary block" style="margin-top:10px" data-act="negAsk" ${noPay(s,(d.pay==='cash'?NEG.ask:0)+icost)||s.pending.length?'disabled':''} ${crAttr(s,(d.pay==='cash'?NEG.ask:0)+icost)}>Согласиться на ${money(NEG.ask)}</button>`:''}
    <button class="btn ${NEG.ask?'':'primary'} block" style="margin-top:8px" data-act="negGo" ${can?'':'disabled'}>${co?'Совладельцы против поглощения':noPay(s,need)&&d.pay==='cash'?`Не хватает денег: нужно ${money(need)}`:`Предложить ${money(P)}${icost?` (+${money(icost)} переоформление)`:''}`}</button>
    <p class="small muted" style="margin-top:6px">Предложений — не больше трёх. Уйдёте после встречной цены — она будет ждать вас полгода.</p>`;
  const val=`<table class="pl"><tr><td>Выпуск</td><td class="n">${fmtN(Math.round(M.v))} ${word82(Math.round(M.v),'машин')} в год</td></tr><tr><td>Доля рынка</td><td class="n">${pct(M.sh,1)}${M.tr?`, за год ${M.tr>0?'+':'−'}${Math.round(Math.abs(M.tr)*100)} %`:''}</td></tr><tr><td>Выручка</td><td class="n">${money(M.rev)}</td></tr><tr><td>Прибыль, ${pct(M.m,0)} выручки</td><td class="n">${money(M.profit)}</td></tr><tr><td>Оценка: прибыль × ${M.PE.toFixed(1).replace('.',',')}<small class="muted">${M.tr>0.05?'растёт — дороже':M.tr<-0.05?'падает — дешевле':'продажи ровные'}; плюс завод и дилеры</small></td><td class="n"><b>${money(M.V)}</b></td></tr></table>`;
  openSheet(`${head}${over?'':`${V?getsHTML89(s,c,i,d,V,Q,co):''}${mode}`}${V?worthHTML89(s,V,need,co):''}${deal}${V&&V.md?modelHTML89(s,c,i,V):''}${over?'':where89(s,c,i,M)}
    ${over?'':`<div class="label" style="margin-top:12px">О марке</div>${val}${ph?`<img class="ph89" src="${ph.src}" alt="${esc(nm)}" referrerpolicy="no-referrer">`:''}`}`);
  if(NEG.top!==undefined){const b=document.getElementById('sheetBody');if(b)b.scrollTop=NEG.top;}};
// нажатие на кнопку листа не сбрасывает прокрутку; способ управления запоминается
function keepTop89(f){return function(d){const b=typeof document!=='undefined'&&document.getElementById('sheetBody');if(NEG&&b&&b.scrollTop>=0)NEG.top=b.scrollTop;return f.call(this,d);};}
['negSet','negK'].forEach(k=>{ACT[k]=keepTop89(ACT[k]);});
{const f0=ACT.negSet;ACT.negSet=function(d){const r=f0.call(this,d);if(d.k==='mode'&&G){G.ui=G.ui||{};G.ui.neg89=d.v;}return r;};}
{const f0=ACT.fold;ACT.fold=function(d){if(!d||d.k!=='nd89')return f0.apply(this,arguments);/* складка узлов живёт в листе сделки: лист перерисовывается сам */const b=document.getElementById('sheetBody'),y=b?b.scrollTop:0;setOpen('nd89',!isOpen('nd89',false));if(AU89)openAuction();else if(NEG){NEG.top=y;renderDeal();}if(b)b.scrollTop=y;};}
{const f0=openDeal;openDeal=function(c,i,pre){pre=pre||{};const u=G&&G.ui&&G.ui.neg89,h=G&&holdOf(G,c,i);AU89=0;if(!pre.mode&&u&&(!pre.st||pre.st>=1)&&!(h&&h.st>0))pre={...pre,mode:u};return f0.call(this,c,i,pre);};}

/* ---------- список марок: класс, уровень, метки; сверху — выгоднее для вас ---------- */
const QK89=new Map();let QT89='';
function quick89(s,c,i){const t=[mi(s),s.company,s.models.map(m=>m.id+m.status).join(),s.custom&&s.custom.length,s.rd.early.length,(s.hold||[]).length].join('|');if(QT89!==t){QK89.clear();QT89=t;}const k=c+'|'+i;if(QK89.has(k))return QK89.get(k);
  const B=carBuild89(s,c,i),M=maStat(s,c,i);let q=null;if(B&&M)q=with89(s,B,()=>{const md=modelOf89(s,B);md.price=price89(s,B,md);const sc=classScore(md,s,s.country),nw=newNodes89(s,B),seg=segOf(md),isNew=!s.models.some(m=>m.status==='prod'&&!isMoto(m)&&segOf(m)===seg),land=(c!==s.country&&!localMade(s,c)&&!dealerCount(s,c))||abroad89(s,c,i).some(a=>a!==s.country&&!dealerCount(s,a)&&!tradeBan(s,a));
      const uc=unitCost({...md,vol:Math.max(5,M.v/12)},s),mg=Math.max(0,md.price*(1-dMargin(s))-uc),price=M.V*1.3+maIntCost(s,M)+maDebtOf(s,c,i,M);
      return {B,sc,nw:nw.length,isNew,land,kind:B.kind,v:M.v*mg*0.4/Math.max(1,price)*(isNew?1.25:1)*(nw.length?1.1:1)*(land?1.1:1)};});QK89.set(k,q);return q;}
function tags89(s,c,i){const q=quick89(s,c,i);if(!q)return '';const p=(t,k)=>`<span class="pill ${k||'good'}">${t}</span>`,R=rank89(s,c,i);return `<small>${KIND_NAME[q.kind]} · <b class="${q.sc>=1.08?'good':q.sc>=0.9?'warn':'bad'}">${Math.round(q.sc*100)} % соперника</b> ${q.nw?p('новый узел'):''}${q.land?p('новая страна'):''}${q.isNew?p('новый класс'):''}${R?p(R.int===false?(R.pay==null?'дивиденды малы':`дивидендами — ${yrs89(R.pay)}`):payTxt89(R),R.pay!=null&&R.pay<=(R.int===false?12:8)?'good':'muted'):''}</small>`;}
// окупаемость каждой марки — на копии партии, частями, по одной марке за раз; готово — список встаёт по порядку
const RK89=new Map();let RKT89='',RKR89=0;
function rkKey89(s){const t=mi(s)+'|'+s.company+'|'+(s.hold||[]).length+'|'+s.models.map(m=>m.id+m.status).join();if(RKT89!==t){RK89.clear();RKT89=t;}return t;}
function rank89(s,c,i){rkKey89(s);return RK89.get(c+'|'+i);}
function rankPut89(s,c,i,R){rkKey89(s);let r={pay:null,g:0};try{const sub=!!coVeto89(s),d={st:1,mode:sub?'sub':'int',pay:'cash',had:0},Q=maAsk(s,c,i,d),price=Q.R||Math.round(Q.M.V*1.3),P=pv89(s,c,i,d,price,null,1);if(P&&(sub||R&&!R.bad)){fcFin89(s,P,R);r={pay:P.pay,int:P.int,g:P.y3/Math.max(1,P.inv)};}}catch(e){errQuiet(e);}RK89.set(c+'|'+i,r);return r;}
function rankOne89(s,c,i){return rankPut89(s,c,i,coVeto89(s)?null:fcSync89(s,c,i));}
function dealsOn89(){return tab==='market'&&(isOpen('deals',false)||typeof subForce==='function'&&subForce('deals'));}
function rankRun89(s,c,L){if(RKR89)return;RKR89=1;const live=()=>G===s&&dealsOn89()&&!s.pending.length,go=()=>{try{if(!live()){RKR89=0;return;}if(!sheet.hidden||FJ89){setTimeout(go,400);return;}
      const i=L.find(i=>!rank89(s,c,i));if(i==null){RKR89=0;rerender();return;}if(coVeto89(s)){rankPut89(s,c,i);setTimeout(go,30);return;}
      const k=fcKey89(s,c,i),fin=()=>{rankPut89(s,c,i,FC89.get(k));setTimeout(go,30);};if(FC89.has(k)){fin();return;}const J=fcJob89(s,c,i);J.gap=45;fcRun89(J,()=>live()&&sheet.hidden,fin);
      const w=()=>{if(FJ89===J)setTimeout(w,300);else if(!FC89.has(k))setTimeout(go,300);};setTimeout(w,300);/* прервали (открыли лист) — продолжим, когда закроют */}catch(e){RKR89=0;errQuiet(e);}};setTimeout(go,120);}
{const f0=dealsCard;dealsCard=function(s){let h=f0.apply(this,arguments);try{if(s.mode==='racer'||h.indexOf('data-act="dealOpen"')<0)return h;const sel=(s.ui&&s.ui.dealC)||s.country,re=/<div class="deal-row"><div style="flex:1">(?:(?!<div class="deal-row">)[^])*?<button class="btn sm" data-act="dealOpen" data-c="([a-z]+)" data-i="(\d+)">Переговоры<\/button><\/div>/g,L=[];
    let x=h.replace(re,(m,c,i)=>{if(c!==sel)return m;i=+i;const q=quick89(s,c,i);L.push({i,q:q?q.v:0,R:rank89(s,c,i),t:m.replace('</small></div><button',`</small>${tags89(s,c,i)}</div><button`)});return '@@89@@';});
    if(L.length){L.sort((a,b)=>b.q-a.q);const N=s.models.filter(m=>m.status==='prod').length>12?6:99,full=L.every((o,j)=>o.R||j>=N);if(full)L.sort((a,b)=>(b.R?1:0)-(a.R?1:0)||(a.R&&b.R?(a.R.pay??99)-(b.R.pay??99)||b.R.g-a.R.g:b.q-a.q));else if(dealsOn89())rankRun89(s,sel,L.slice(0,N).map(o=>o.i));
      x=x.replace('@@89@@',()=>`<p class="small muted" style="margin:2px 0 4px">${full?'Сверху — выгоднее для вас: '+(coVeto89(s)?'быстрее вернёт деньги дивидендами (поглощать не дают совладельцы).':'быстрее вернёт деньги, если взять под ваш бренд и следить за ценами.'):'Считаем, какая марка вам выгоднее…'}</p>`+L.map(o=>o.t).join('')).replace(/@@89@@/g,'');h=x;}}catch(e){errNote(e,'список марок');}return h;};}

/* ---------- торги и письма ---------- */
let AU89=0;
// одной-двумя фразами: что за машина у марки и что в ней нового
function dealLine89(s,c,i){const q=quick89(s,c,i);if(!q)return '';const B=q.B,t=[`Её машина — ${modelName89(B,compModel(COMPS[c][i],s))}: ${KIND_NAME[B.kind].toLowerCase()}, ${String(B.hp).replace('.',',')} л. с., ${Math.round(q.sc*100)} % соперника.`];
  t.push(q.nw?newNodes89(s,B).map(k=>NEW89[k](node89(B,k))+'.').join(' '):'Новых узлов для вас нет.');if(q.isNew)t.push('В этом классе у вас моделей ещё нет.');if(q.land)t.push('С маркой откроется новая страна.');return t.join(' ');}
{const f0=pushEvent;pushEvent=function(e){try{const s=G;if(s&&e&&!e.b89&&s.mode!=='racer'&&e.choices){const k=e.choices.map(x=>String(x[1])).find(k=>/^ma:(talk:|auc$)/.test(k));let c,i;if(k==='ma:auc'&&s.auc){c=s.auc.c;i=s.auc.i;}else if(k){const a=k.split(':')[2].split('|');c=a[0];i=+a[1];}
      if(c&&(COMPS[c]||[])[i]){const t=dealLine89(s,c,i);if(t)e={...e,b89:1,text:e.text+'\n'+t};}}}catch(x){errQuiet(x);}const a=[].slice.call(arguments);a[0]=e;return f0.apply(this,a);};}
{const f0=openAuction;openAuction=function(){const s=G,A=s&&s.auc;f0.apply(this,arguments);if(!A||!s.auc)return;AU89=1;NEG=null;try{const b=document.getElementById('sheetBody');if(!b||!b.querySelector)return;const d={st:1,mode:(s.ui&&s.ui.aucMode)||'int',pay:'cash'},bid=Math.round(A.V*0.9/1000)*1000,P=preview89(s,A.c,A.i,d,bid,'auction',DEFER89);if(!P)return;if(isOpen('nd89',false))nodesOpen89(s,P);if(!P.fc&&!P.nofc)fcWait89(s,A.c,A.i,P,()=>!!(AU89&&s.auc===A&&!sheet.hidden),()=>{const y=b.scrollTop;openAuction();b.scrollTop=y;});
    const at=b.querySelector('.deal-offers'),box=document.createElement('div');box.innerHTML=getsHTML89(s,A.c,A.i,d,P,null)+worthHTML89(s,P,0)+`<p class="small muted">Посчитано при ставке ${money(bid)}.</p>`;const h=b.querySelector('.row');h.after(box);
    const md=document.createElement('div');md.innerHTML=modelHTML89(s,A.c,A.i,P)+where89(s,A.c,A.i,P.M);b.appendChild(md);}catch(e){errNote(e,'торги: что вы получите');}};}
// гонщику на торгах — какая машина у марки
{const f0=aucRacer88;aucRacer88=function(s){const X=s.racer,a0=X&&X.auc88,r=f0.apply(this,arguments);try{const A=X&&X.auc88;if(A&&A!==a0&&A.k==='car'){const B=carBuild89(s,A.c,A.i);if(B){A.what+=`; её машина — ${modelName89(B,compModel(COMPS[A.c][A.i],s))}, ${KIND_NAME[B.kind].toLowerCase()}, ${String(B.hp).replace('.',',')} л. с.`;}}}catch(e){errQuiet(e);}return r;};}

if(typeof document!=='undefined'&&document.head&&document.head.appendChild){try{const st=document.createElement('style');st.textContent=`
.get89{margin-top:8px;padding:10px 12px;border:1px solid var(--good);border-radius:8px}.get89 h3{margin:0 0 4px;font-size:15px}.get89 ul,.warn89 ul{list-style:none;margin:0;padding:0}.get89 li{font-size:13px;line-height:1.35;padding:2px 0 2px 16px;position:relative}.get89 li.good{color:var(--text)}.get89 li.good::before{content:'+';position:absolute;left:2px;color:var(--good);font-weight:700}.get89 li.good b{color:var(--good)}.get89 li.muted{color:var(--muted)}
.warn89{margin-top:8px;padding:8px 12px;border:1px solid var(--warn,var(--brass));border-radius:8px;font-size:13px;line-height:1.35}.warn89>b{color:var(--warn,var(--brass))}.warn89 li{padding:2px 0}
.pair89{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}.mc89{min-width:0;display:flex;flex-direction:column;gap:3px;font-size:13px}.mc89 .mthumb{width:100%;height:auto}.mc89 .mthumb svg,.mc89 .mthumb img,.mc89 .mthumb canvas{max-width:100%;height:auto}.mc89 table td{font-size:12px;padding:3px 0}
.mc89 .mthumb{aspect-ratio:16/10}#sheetBody .nd83-f>.pill{flex:none}
.worth89 th{font-weight:400;font-size:12px;vertical-align:bottom}.worth89 th.n{width:31%;white-space:normal}.worth89 td{padding-right:4px}
.ph89{display:block;width:100%;height:auto;margin-top:10px;border-radius:6px;filter:sepia(.25)}`;document.head.appendChild(st);}catch(e){errQuiet(e);}}
