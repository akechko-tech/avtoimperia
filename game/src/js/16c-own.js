/* ================= 0.51, этап 4в: СВОЙ АВИАМОТОР И СВОИ УЗЛЫ ИЗ ОПЫТА =================
   Замечания автора (21 ноября): «почему я не могу производить двигатели для самолётов? Если я автомарка — у нас есть
   экспертиза»; «сейчас у нас только исторические узлы, закрафтить что-то своё уникальное невозможно, только улучшать»;
   опыт авиации — чтобы потом создавать узлы, которых не было в истории.
   • Опыт по шести областям копится делом: выпуск машин, мотоциклов, аэропланов и авиамоторов, гонки, рекорды, работы КБ.
   • «Своя разработка» в КБ: основа — свой лучший узел, один-два приёма из накопленного опыта, цель (легче, сильнее, надёжнее,
     дешевле). Получается узел, которого нет в каталоге; ему считается «год по истории» — когда лучшие исторические узлы дошли
     до таких же черт. Опережение стоит по общему правилу 0.51 (×1,6 цены и ×1,4 срока за год, +15 % в серии за год до срока),
     дальше десяти лет вперёд — предел эпохи.
   • Свой авиамотор — из своего лучшего автомобильного мотора: стоит в конструкторе аэроплана без наценки поставщика,
     продаётся другим авиазаводам страны, в войну министерство может заказать выпуск чужого мотора по лицензии.
   • Свои узлы игрока не лежат в каталогах (01-data.js: OWN_MAP) — мир без игрока, соперники и гонки их не видят. Фирма-соперник
     перенимает свой узел игрока вместе с машиной (модель-ответ, 17c-firms.js); патент даёт иск или лицензию.
   Исследование с источниками — claude/issledovanie-svoi-uzly-0.51.md. */
const XP_AREA={eng:{n:'Моторы',ic:'⚙️'},alloy:{n:'Лёгкие сплавы',ic:'🪶'},aero:{n:'Аэродинамика',ic:'💨'},brake:{n:'Тормоза и шины',ic:'🛞'},susp:{n:'Подвеска и рама',ic:'🔩'},mass:{n:'Массовое производство',ic:'🏭'}};
const XP_KEYS=Object.keys(XP_AREA);
const OWN_CAT={e:{n:'Мотор',arr:()=>ENGINES},g:{n:'Коробка передач',arr:()=>GEARBOX},c:{n:'Рама и подвеска',arr:()=>CHASSIS},w:{n:'Колёса и шины',arr:()=>TYRES},k:{n:'Тормоза',arr:()=>BRAKES},b:{n:'Кузов',arr:()=>BODIES}};
// главные черты узла — по ним считается «год по истории» и сравнение с лучшим историческим узлом года
/* 0.60 (отзыв автора 26 ноября: «нет опции доработать экономичность (расход топлива), поэтому прорывные двигатели получаются
   прожорливыми»): у мотора третья черта — экономичность для своей мощности, л.с.^¾ на единицу расхода (у моторов каталога расход
   растёт примерно как мощность в степени ¾: 11 л.с. — 0,32; 50 — 0,9; 185 — 2,6). По ней тоже считается «год по истории»: между
   моторами каталога — по прямой (lin), иначе шаг от 1922 года вёл бы сразу в 1936-й. В таблице сравнения её нет (hide) — там строка
   «расход топлива». */
const OWN_MEAS={e:[['л.с. на кг',x=>x.hp/x.kg,2],['надёжность',x=>x.rel,2],['экономичность',x=>Math.pow(x.hp,0.75)/x.fuel,1,{lin:1,hide:1}]],g:[['КПД',x=>x.eff,3],['лёгкость',x=>x.ease,2]],c:[['л.с. на кг рамы',x=>x.max/x.kg,2],['мягкость хода',x=>x.ride,2]],
  w:[['сцепление',x=>x.grip,2],['ресурс в гонке, км',x=>x.life,0]],k:[['сила',x=>x.brk,2],['лёгкость педали',x=>x.ease,2]],b:[['обтекаемость',x=>1/x.cd,2],['лёгкость',x=>100/x.kg,2]]};
/* Приёмы — переносы опыта между областями. a — область опыта и xp — сколько его нужно; eff — множители черт; yh — год, когда так
   сделали в серийном автомобиле (для статьи; «год по истории» узла считается по чертам). Годы сверены — см. исследование. */
const OWN_TECH=[
  {id:'alu',n:'Алюминиевый блок со стальными гильзами',cat:['e'],a:'alloy',xp:25,eff:{kg:0.78,c:1.22,hp:1.03},d:'легче на пятую часть, дороже на 22 %',h:'Из авиации: так Марк Биркигт построил авиамотор Hispano-Suiza 8 (1915), а в 1919 году — мотор автомобиля H6.',yh:1919},
  {id:'ohc',n:'Верхний распредвал',cat:['e'],a:'eng',xp:30,eff:{hp:1.16,rel:0.985,c:1.12,cx:1.05},d:'мощность +16 %, дороже на 12 %, чуть капризнее',h:'Из гонок и авиации: Peugeot Гран-при (1912), авиамотор Rolls-Royce Eagle (1915), серийный Hispano-Suiza H6 (1919).',yh:1919},
  {id:'sc',n:'Нагнетатель',cat:['e'],a:'eng',xp:45,eff:{hp:1.35,fuel:1.25,rel:0.94,c:1.35,kg:1.06,cx:1.1},d:'мощность +35 %, расход +25 %, надёжность ниже, дороже на треть',h:'Из авиации: нагнетатель возвращал мотору мощность на высоте. Первые серийные автомобили с нагнетателем — Mercedes 6/25 и 10/40 (Берлин, 1921).',yh:1921},
  {id:'mass',n:'Мотор большой серии',cat:['e'],a:'mass',xp:30,eff:{c:0.78,hp:0.97,rel:1.01},d:'дешевле на 22 %, чуть слабее',h:'Из своего потока: блок одной отливкой и одна оснастка на сотни тысяч моторов — как у Ford T (1908).',yh:1908},
  {id:'gear',n:'Шлифованные шестерни',cat:['g'],a:'eng',xp:35,eff:{eff:1.015,relK:1.01,c:1.2},d:'потерь в передаче меньше, дороже на пятую часть',h:'Из авиации: редуктор винта авиамотора (Rolls-Royce Eagle, 1915) требовал точных шестерён.'},
  {id:'tube',n:'Рама из сварных стальных труб',cat:['c'],a:'alloy',xp:20,eff:{kg:0.82,c:1.25,max:0.95,cx:1.1},d:'легче на 18 %, дороже на четверть, держит чуть меньше',h:'Из авиации: сварной фюзеляж из стальных труб — Фоккер и Платц (1914).'},
  {id:'dural',n:'Дюралевые детали',cat:['c','b'],a:'alloy',xp:40,eff:{kg:0.85,c:1.3},d:'легче на 15 %, дороже на 30 %',h:'Из авиации: дюраль (1909) — металл цеппелинов и цельнометаллических «Юнкерсов» (1916–1919).'},
  {id:'ifs',n:'Независимая передняя подвеска',cat:['c'],a:'susp',xp:30,eff:{ride:1.14,c:1.25,cx:1.1},d:'ход мягче на 14 %, дороже на четверть',h:'С плохих дорог и из гонок: Lancia Lambda (1922).',yh:1922},
  {id:'unit',n:'Несущий кузов',cat:['b'],a:'aero',xp:25,eff:{kg:0.82,c:1.15,cx:1.15,cd:0.97},d:'легче на 18 %, дороже на 15 %',h:'Из авиации: фюзеляж-монокок гоночного «Депердюссена» (1912). В автомобиле — Lancia Lambda (1922).',yh:1922},
  {id:'stream',n:'Обтекаемый кузов',cat:['b'],a:'aero',xp:35,eff:{cd:0.72,c:1.2,comf:0.97,cx:1.1},d:'сопротивление воздуха −28 %, дороже на пятую часть, в салоне теснее',h:'Из авиации: «каплю» авиаконструктора Румплера (Берлин, 1921) продували в аэродинамической трубе.',yh:1921},
  {id:'fwb',n:'Тормоза на всех колёсах',cat:['k'],a:'brake',xp:15,eff:{brk:1.25,c:1.5,kg:1.5,ease:0.95},d:'тормозит на четверть сильнее, в полтора раза дороже и тяжелее',h:'Из гонок: Isotta Fraschini (1910), Argyll (1912), Гран-при Франции 1914 года.',yh:1910},
  {id:'hyd',n:'Гидравлический привод тормозов',cat:['k'],a:'brake',xp:35,eff:{brk:1.12,ease:1.35,c:1.25},d:'педаль легче на треть, тормозит сильнее на 12 %, дороже на четверть',h:'Из гонок: Duesenberg выиграл Гран-при Франции 1921 года на гидравлических тормозах и поставил их на серийную машину.',yh:1921},
  {id:'cord',n:'Корд вместо ткани',cat:['w'],a:'brake',xp:20,eff:{life:1.5,punct:0.6,grip:1.04,wear:0.85},d:'шина живёт в полтора раза дольше, проколов меньше',h:'Из долгих гонок: кордовые шины десятых годов.',yh:1912},
  {id:'balloon',n:'Шины низкого давления',cat:['w'],a:'brake',xp:40,eff:{grip:1.07,ride:1.15,life:1.2,punct:0.8},d:'мягче ход, лучше сцепление, дольше ресурс',h:'Баллонные шины Firestone (1923).',yh:1923}];
// цель: шаг первый, второй и третий дают 1 : 0,7 : 0,5 (убывающая полезность)
const OWN_GS=[0,1,1.7,2.2];
const OWN_GOAL={light:{n:'Легче',eff:{e:{kg:-0.08,c:0.05},g:{kg:-0.08,c:0.05},c:{kg:-0.07,c:0.06},w:{kg:-0.06,c:0.05},k:{kg:-0.08,c:0.05},b:{kg:-0.07,c:0.06}}},
  power:{n:'Сильнее',eff:{e:{hp:0.08,fuel:0.05,rel:-0.008,c:0.04},g:{eff:0.007,c:0.06},c:{max:0.12,kg:0.03,c:0.05},w:{grip:0.03,c:0.05},k:{brk:0.06,c:0.06},b:{comf:0.04,kg:0.03,c:0.05}}},
  rel:{n:'Надёжнее',eff:{e:{rel:0.02,kg:0.03,c:0.05},g:{relK:0.006,c:0.05},c:{ride:0.05,max:0.03,c:0.04},w:{life:0.25,punct:-0.15,c:0.05},k:{ease:0.06,c:0.04},b:{cd:-0.05,c:0.04}}},
  cheap:{n:'Дешевле',eff:{e:{c:-0.1},g:{c:-0.1},c:{c:-0.1},w:{c:-0.1},k:{c:-0.1},b:{c:-0.1}}},
  // 0.60: «Экономичнее» — только у мотора: карбюрация, степень сжатия, фазы. Шаг: расход −8 %, мощность −2 %, цена +4 % (оценка игры)
  econ:{n:'Экономичнее',eff:{e:{fuel:-0.08,hp:-0.02,c:0.04}}}};
function ownGoalOk(g,k){return !!(OWN_GOAL[g]&&OWN_GOAL[g].eff[k]);}
const OWN_LIMIT=10;   // лет вперёд истории — дальше материалы эпохи не пускают
const OWN_CAP={rel:0.97,eff:0.96,brk:0.98,ease:0.98,relK:1.03,grip:1.3};
function ownEraEnd(){return typeof ERA_END!=='undefined'?ERA_END:1930;}   // 0.60: эпоха кончается в 1960-м — «такого в истории не было» считается от её конца, а не от 1930 года
/* 0.61 (слово автора 5 декабря: «ты решил сделать везде стандартные возможности по улучшению — надёжность, легче, мощность…
   для каждого типа узла должен быть свой параметр»): цель называется тем, что она меняет у этого узла. Мотор — мощнее, надёжнее,
   экономичнее; коробка — меньше потерь, надёжнее; рама — прочнее (держит больше сил), мягче ход; шины — цепче, долговечнее;
   тормоза — сильнее, легче педаль; кузов — удобнее, обтекаемее. «Легче» и «Дешевле» есть у всех. Шаги — оценка игры. */
const OWN_GOAL_NM={power:{e:'Мощнее',g:'Меньше потерь',c:'Прочнее',w:'Цепче',k:'Сильнее',b:'Удобнее'},
  rel:{e:'Надёжнее',g:'Надёжнее',c:'Мягче ход',w:'Долговечнее',k:'Легче педаль',b:'Обтекаемее'}};
const OWN_GOAL_D={power:{e:'мощность +8 % за шаг, расход +5 %',g:'КПД передачи выше',c:'держит мотор на 12 % сильнее',w:'сцепление +3 %',k:'тормозит на 6 % сильнее',b:'салон удобнее на 4 %'},
  rel:{e:'поломок меньше',g:'поломок меньше',c:'ход мягче на 5 %',w:'ресурс +25 %, проколов меньше',k:'педаль легче на 6 %',b:'сопротивление воздуха −5 %'},
  light:{e:'вес −8 %',g:'вес −8 %',c:'вес −7 %',w:'вес −6 %',k:'вес −8 %',b:'вес −7 %'},cheap:{e:'цена −10 %',g:'цена −10 %',c:'цена −10 %',w:'цена −10 %',k:'цена −10 %',b:'цена −10 %'},econ:{e:'расход −8 %, мощность −2 %'}};
function ownGoalName(g,k){return (OWN_GOAL_NM[g]&&OWN_GOAL_NM[g][k])||OWN_GOAL[g].n;}
function ownGoalDesc(g,k){return (OWN_GOAL_D[g]&&OWN_GOAL_D[g][k])||'';}
/* ---------- реестр: свои узлы партии — в OWN_MAP, чтобы их находил byId ---------- */
let OWN_FOR=null;
function ownSync(s){for(const k in OWN_MAP){delete OWN_MAP[k];delete OWN_ARR[k];}if(!s)return;s.custom=s.custom||[];s.aeng=s.aeng||[];s.xp=s.xp||{};OWN_FOR=s.custom;
  s.custom.forEach(x=>{if(OWN_CAT[x.k]){OWN_MAP[x.id]=x;OWN_ARR[x.id]=OWN_CAT[x.k].arr();}});s.aeng.forEach(x=>{OWN_MAP[x.id]=x;OWN_ARR[x.id]=AIR_ENG;});}
function ownEnsure(s){if(s&&s.rd&&OWN_FOR!==(s.custom||null))ownSync(s);}
function ownParts(s,k){return (s.custom||[]).filter(x=>!k||x.k===k);}
/* ---------- опыт ---------- */
function xpOf(s,k){return (s&&s.xp&&s.xp[k])||0;}
function xpAdd(s,k,v){if(!(v>0)||!s)return;s.xp=s.xp||{};const x=s.xp[k]||0;s.xp[k]=Math.min(100,x+v/(1+x/35));}   // чем больше знаешь, тем дороже следующее
function xpMonth(s,r){const lg=v=>Math.log2(1+Math.max(0,v)),cars=r.made||0,mo=r.mmade||0,air=(r.air&&r.air.made)||0,ae=((r.ae&&r.ae.n)||0)+((r.ae&&r.ae.licN)||0);
  const trucks=(s.models||[]).reduce((a,m)=>a+(m.status==='prod'&&!isMoto(m)&&isTruck(m)?(m.lastMade||0):0),0);
  xpAdd(s,'eng',0.05*lg(cars/20)+0.04*lg(mo/20)+0.5*lg(ae)+0.12*lg(air));
  xpAdd(s,'mass',0.07*lg((cars+mo)/100)+(techLv(s,'line')===2?0.1:0)+0.15*lg(ae/5));
  xpAdd(s,'alloy',0.45*lg(air)+0.4*lg(ae)+(s.tech&&s.tech.foundry?0.05:0));
  xpAdd(s,'aero',0.5*lg(air));
  xpAdd(s,'susp',0.04*lg(cars/20)+0.05*lg(trucks/10));
  xpAdd(s,'brake',0.03*lg(cars/20)+0.03*lg(mo/20));
  // гонки месяца: тормоза, шины, подвеска и мотор на пределе; победа учит больше
  try{RACES.forEach(rc=>{if(rc.y!==s.y||rc.m!==s.m)return;const p=s.raceDone&&s.raceDone[rc.key];if(p===undefined)return;const k=p===1?1.5:1;xpAdd(s,'brake',0.7*k);xpAdd(s,'susp',0.5*k);xpAdd(s,'eng',0.5*k);xpAdd(s,'aero',0.2*k);});}catch(_){errQuiet(_);}
  // опытные работы и рекорды авиацеха
  if(s.air){const nt=Object.keys(s.air.tech||{}).length,nr=Object.keys(s.air.rec||{}).length,X=s.xpA=s.xpA||{t:nt,r:nr};
    if(nt>X.t){xpAdd(s,'aero',3*(nt-X.t));xpAdd(s,'alloy',2*(nt-X.t));}if(nr>X.r){xpAdd(s,'aero',2*(nr-X.r));xpAdd(s,'eng',1*(nr-X.r));}X.t=nt;X.r=nr;}}
const XP_CAT={e:'eng',g:'eng',c:'susp',w:'brake',k:'brake',b:'aero'};
function xpUpg(s,pj){const a=XP_CAT[pj.ck];if(a)xpAdd(s,a,pj.ck==='e'||pj.ck==='k'||pj.ck==='c'?1.5:0.8);}
function xpTechOk(s,t){return xpOf(s,t.a)>=t.xp;}
/* ---------- свой узел: расчёт ---------- */
// свои узлы категории, от которых можно оттолкнуться: стоят на ваших машинах, улучшены в КБ или уже свои
function ownBaseList(s,k,moto){const cat=OWN_CAT[k];if(!cat)return [];const used=new Set();(s.models||[]).forEach(m=>{if(m.status!=='off')used.add(m[k]);});
  const early=(s.rd&&s.rd.early)||[],U=unlockedP(cat.arr(),s,moto),L=U.filter(x=>used.has(x.id)||upgL(x.id)>0||x.own||early.includes(x.id));return (L.length?L:U).slice().sort((a,b)=>(b.q||0)-(a.q||0));}   // 0.60: прототип своего КБ — тоже своя основа (иначе изобретённый мотор нельзя довести, пока он не встал на машину)
function ownPeers(k,x){return OWN_CAT[k].arr().filter(z=>!!z.moto===!!x.moto&&!z.solid&&(k!=='b'||(!!z.truck===!!x.truck&&!!z.closed===!!x.closed)));}
// «год по истории»: когда лучшие узлы каталога дошли до таких же черт (дальше каталога — темпом последних пятнадцати лет)
function ownHistYear(k,x){const P=ownPeers(k,x);let Y=1885;
  OWN_MEAS[k].forEach(([n,f,dg,opt])=>{const v=f(x),L=P.map(z=>({y:z.y||1895,v:f(z)})).filter(o=>isFinite(o.v)).sort((a,b)=>a.y-b.y);if(!L.length||!isFinite(v))return;
    let best=-1e9,yr=null,py=null;const last=L[L.length-1].y;for(const o of L){const nb=Math.max(best,o.v);
      if(nb>=v*0.995){yr=o.y;if(opt&&opt.lin&&py!=null&&o.y>py&&nb>best)yr=Math.ceil(py+(o.y-py)*clamp((v*0.995-best)/(nb-best),0,1)-1e-9);best=nb;break;}
      if(nb>best){best=nb;py=o.y;}}
    if(yr==null){const f0=L.filter(o=>o.y<=last-15).reduce((a,o)=>Math.max(a,o.v),-1e9),g=f0>0&&best>f0?clamp(Math.pow(best/f0,1/15)-1,0.008,0.06):0.02;yr=last+Math.ceil(Math.log(v/best)/Math.log(1+g));}
    Y=Math.max(Y,yr);});return Y;}
function ownBaseY83(x0){return x0?(x0.own&&x0.yh!=null?x0.yh:x0.y||1885):1885;}
function ownBest(s,k,x){const f=OWN_MEAS[k][0][1];return ownPeers(k,x).filter(z=>(z.y||1895)<=s.y).reduce((a,z)=>!a||f(z)>f(a)?z:a,null);}
// узел по заданию: основа × приёмы (второй — на 60 %) × цель; цена основы — с её нынешней скидкой за годы у поставщиков
function ownBuild(s,sp){const cat=OWN_CAT[sp.k],x0=cat&&byId(cat.arr(),sp.base);if(!x0)return null;const x={...x0};['note','wiki','own','yh','base','tech','goal','gl','art','pat','ser','cp','made'].forEach(f=>delete x[f]);
  const lk=y=>Math.max(0.5,1-0.025*Math.max(0,yf(s)-Math.max(1895,y)));x.c=x0.c*lk(x0.y);
  (sp.tech||[]).map(id=>OWN_TECH.find(t=>t.id===id)).filter(t=>t&&t.cat.includes(sp.k)).forEach((t,i)=>{const w=i===0?1:0.6;for(const f in t.eff)if(x[f]!=null)x[f]*=1+(t.eff[f]-1)*w;});
  const G1=OWN_GOAL[sp.goal],E=G1&&G1.eff[sp.k],S=OWN_GS[clamp(sp.gl||1,1,3)]*(sp.goal==='cheap'&&typeof cheapK83==='function'?cheapK83(x0):1);if(E)for(const f in E)if(x[f]!=null)x[f]*=1+E[f]*S;
  if(sp.goal==='cheap'&&typeof cheapFloor83==='function')x.c=Math.max(x.c,Math.min(x0.c*lk(x0.y),cheapFloor83(s,sp.k,x0)));   // 0.83 (83.31 п. 6): у «Дешевле» есть дно
  for(const f in OWN_CAP)if(x[f]!=null)x[f]=Math.min(Math.max(typeof ownCap83==='function'?ownCap83(f,s,sp.k,x0):OWN_CAP[f],x0[f]),x[f]);if(x.punct!=null)x.punct=Math.max(0.08,x.punct);
  // оценка «качества» для сроков КБ и разработки — по главным чертам
  const gain=OWN_MEAS[sp.k].reduce((a,[n,f,dg,opt])=>opt&&opt.hide&&sp.goal!=='econ'?a:a*Math.pow(Math.max(0.2,f(x)/Math.max(1e-9,f(x0))),0.5),1);x.q=Math.max(1,Math.round((x0.q||10)*gain));
  ['hp','kg','life'].forEach(f=>{if(x[f]!=null)x[f]=Math.round(x[f]*(f==='hp'&&x[f]<20?10:1))/(f==='hp'&&x[f]<20?10:1);});x.c=Math.round(x.c);
  ['rel','eff','ease','ride','grip','brk','relK','punct','wear','cd','comf','fuel','cx','max'].forEach(f=>{if(x[f]!=null)x[f]=+x[f].toFixed(3);});
  let hist=ownHistYear(sp.k,x);
  // 0.61 (снимок автора: тормоза, цель «Дешевле» — черты те же, а узел в серии +90 %): у доводки своего узла год по истории сдвигается
  // только на то, что прибавили черты. Раньше год пересчитывался заново, и узел, записанный по старой формуле, «улетал» в будущее.
  if(sp.into&&x0.own&&x0.yh!=null){const h0=ownHistYear(sp.k,x0);hist=x0.yh+Math.max(0,hist-h0);}
  hist=Math.max(hist,ownBaseY83(x0),...(sp.tech||[]).map(id=>OWN_TECH.find(t=>t.id===id)).filter(t=>t&&t.yh>=1928&&t.cat.includes(sp.k)).map(t=>t.yh));   // 0.83 (83.32): доработка — не раньше своей основы: кузов 1970 года становился «1934-м» — без 🔬, со слабым патентом и без наценки
  x.own=1;x.k=sp.k;x.yh=hist;x.y=Math.max(s.y,hist);x.base=x0.id;x.tech=(sp.tech||[]).slice();x.goal=sp.goal;x.gl=sp.gl||1;x.chN83=(x0.own&&x0.chN83||0)+(sp.goal==='cheap'?1:0);if(typeof ownMature83==='function')ownMature83(s,x,x0,sp);return x;}
/* 0.51 (отзыв автора: «хотелось бы дорабатывать свой мотор до выпуска и дальше улучшать его характеристики, не плодя бесконечные
   недоверсии»): доводка — тот же узел. Проект меняет черты уже существующего узла: имя, патент, машины, лицензии остаются;
   у узла растёт номер доводки. Приём, уже применённый к узлу, второй раз не берётся. */
function ownIntoOf(s,sp){const x=sp&&sp.into?ownGet(s,sp.base):null;return x&&x.k===sp.k?x:null;}
function ownIntoBusy(s,id){return rdActive(s).some(p=>p.kind==='own'&&p.sp&&p.sp.into&&p.sp.base===id);}
function ownRefine(s,o,x,pj){const keep={id:1,name:1,base:1,made:1,pat:1,ser:1,cp:1,note:1,art:1,own:1,k:1,rev:1,tech:1};for(const f in x)if(!keep[f])o[f]=x[f];
  o.tech=[...new Set([...(o.tech||[]),...(x.tech||[])])];o.rev=(o.rev||1)+1;o.revY=s.y;if(o.pat)o.pat.nov=Math.max(ownPatNov(o),Math.max(0,(o.yh||0)-s.y));/* 0.60: доведённый узел ушёл дальше от истории — патент крепче */const T2=(pj.sp.tech||[]).map(id=>OWN_TECH.find(t=>t.id===id)).filter(Boolean);
  o.art=(o.art||'')+` Доводка ${s.y} года${T2.length?' ('+T2.map(t=>t.n.toLowerCase()).join(' и ')+')':''}: цель — ${ownGoalName(x.goal,x.k).toLowerCase()}.`;return o;}
function ownNeed(sp,x0,yrs){return Math.max(4,Math.round((8+(x0.q||10)/8)*(1+0.45*(sp.tech||[]).length+0.2*OWN_GS[clamp(sp.gl||1,1,3)])*aheadTimeK(yrs)));}
// цена проекта — как у прототипа КБ: опыты и образцы, цена самого узла ×3, каждый год опережения ×1,6; планка от оборота
function ownRdCost(pj,s){s=s||G;const yrs=pj.yrs||0,era=Math.min(1,0.25+0.05*Math.max(0,yf(s)-1895));
  const base=Math.max(50,Math.round(((80+25*(pj.need0||pj.need||10))*cpi(s)*(1+0.03*T(s))*bn('rdCost')+(pj.pc||250*cpi(s))*3*aheadCostK(yrs))*era/50)*50);
  return Math.max(base,Math.round(bizRev(s)*AHEAD_REV*aheadCostK(yrs)/50)*50);}   // планка — тысячная годового оборота: своя разработка большой фирмы не бывает «за копейки»
// что получится: узел, год по истории, цена, срок, риск, сравнение с лучшим историческим узлом года и почему нельзя (если нельзя)
function ownPreview(s,sp){const x=ownBuild(s,sp);if(!x)return null;const x0=byId(OWN_CAT[sp.k].arr(),sp.base),yrs=Math.max(0,x.yh-s.y),need=ownNeed(sp,x0,yrs),best=ownBest(s,sp.k,x)||x0;
  const into=ownIntoOf(s,sp);
  const pj={kind:'own',id:'own',ck:sp.k,cat:OWN_CAT[sp.k].n,name:into?into.name:sp.name||'',need,yrs,pc:partCost(x,s),moto:!!x.moto,sp:{k:sp.k,base:sp.base,tech:(sp.tech||[]).slice(),goal:sp.goal,gl:sp.gl||1,name:into?into.name:sp.name||'',into:into?1:0}};
  const cost=ownRdCost(pj,s),T2=(sp.tech||[]).map(id=>OWN_TECH.find(t=>t.id===id)).filter(Boolean);let why='';
  if(into){const rep=T2.find(t=>(into.tech||[]).includes(t.id));if(rep)why=`Приём «${rep.n.toLowerCase()}» к этому узлу уже применён`;else if(ownIntoBusy(s,into.id))why='Этот узел уже дорабатывают';}
  if(!OWN_GOAL[sp.goal])why='Выберите цель';else if(!ownGoalOk(sp.goal,sp.k))why='У этого узла такой цели нет — экономичность дорабатывают у мотора';else if(T2.some(t=>!xpTechOk(s,t))){const t=T2.find(t=>!xpTechOk(s,t));why=`Мало опыта: «${XP_AREA[t.a].n}» ${Math.floor(xpOf(s,t.a))} из ${t.xp}`;}
  else if(yrs>OWN_LIMIT)why=`Предел эпохи: такой узел история освоит только в ${x.yh} году — материалы и станки ${s.y} года этого не дадут`;
  else if(rdActive(s).length>=rdSlots(s))why='В КБ нет свободного места для проекта';else if(noPay(s,cost))why='Не хватает денег';
  const cmp=OWN_MEAS[sp.k].filter(m=>!(m[3]&&m[3].hide)).map(([n,f,d])=>({n,d,mine:f(x),base:f(x0),best:f(best)}));
  // 0.61: цель должна давать то, что обещает — иначе проект не начать, и сказано почему
  if(!why||why==='Не хватает денег'||why==='В КБ нет свободного места для проекта'){const pc0=partCost(x0,s),pc1=partCost(x,s),E=(OWN_GOAL[sp.goal]||{eff:{}}).eff[sp.k]||{},noTech=!T2.length;
    if(sp.goal==='cheap'&&pc1>=pc0*0.995)why=yrs>0?`Дешевле не выйдет: узел на ${yrs} ${plural(yrs,'год','года','лет')} впереди истории, надбавка за опережение съедает удешевление (${money(pc0)} → ${money(pc1)})`:T2.length?`Дешевле не выйдет: приём стоит дороже, чем экономия (${money(pc0)} → ${money(pc1)})`:`Дешевле уже некуда: узел и так стоит меньше покупных`;
    else if(noTech&&sp.goal!=='cheap'){const main=Object.keys(E).filter(f=>f!=='c'&&x0[f]!=null&&((E[f]>0)===(f!=='kg'&&f!=='fuel'&&f!=='punct'&&f!=='cd')||E[f]<0&&(f==='kg'||f==='fuel'||f==='punct'||f==='cd')));
      if(main.length&&main.every(f=>Math.abs(x[f]-x0[f])<=Math.abs(x0[f])*0.0015))why=`Предел эпохи: «${ownGoalName(sp.goal,sp.k).toLowerCase()}» этому узлу уже ничего не даёт`;}}
  if(typeof techWhy83==='function')why=techWhy83(s,T2,sp.k,x0)||why;
  return {x,x0,best,yrs,need,cost,pj,why,cmp,months:Math.max(1,Math.ceil(need/Math.max(0.01,rdTotal(s)/(rdActive(s).length+1)))),rework:protoRisk({kind:'own',yrs}),risk:partRisk(x,s.y)};}
function ownNextName(s,k){const n=ownParts(s,k).length+1,w={e:'мотор',g:'коробка',c:'рама',w:'шины',k:'тормоза',b:'кузов'}[k];return `${s.company}: ${w} №${n}`.slice(0,40);}
function ownStart(s,sp){const P=ownPreview(s,sp);if(!P||P.why)return false;const into=ownIntoOf(s,sp);if(into&&ownIntoBusy(s,into.id))return false;P.pj.name=into?into.name:(sp.name||'').trim()||ownNextName(s,sp.k);P.pj.sp.name=P.pj.name;s.ownN=(s.ownN||0)+1;P.pj.id='own'+s.ownN;return rdBegin(s,P.pj);}
// статья «Зачем и откуда»
function ownArticle(s,x){const x0=byId(OWN_CAT[x.k].arr(),x.base),T2=(x.tech||[]).map(id=>OWN_TECH.find(t=>t.id===id)).filter(Boolean),yrs=x.yh-(x.made?x.made.y:s.y);
  return `Основа — ${String(x0?x0.name:'свой узел').replace(/\.$/,'')}. `+(T2.length?`Приёмы: ${T2.map(t=>t.n.toLowerCase()).join(' и ')}. ${T2.map(t=>t.h).join(' ')} `:'')+`Цель — ${ownGoalName(x.goal,x.k).toLowerCase()}. `
    +(x.yh>ownEraEnd()?`В истории до ${ownEraEnd()} года такого узла не было: по чертам он соответствует ${x.yh} году.`:yrs>0?`По чертам это ${x.yh} год: история пришла к такому узлу на ${yrs} ${plural(yrs,'год','года','лет')} позже.`:`По чертам это ${x.yh} год: в истории такие узлы уже делали — но этот ваш, и доводить его вам.`);}
function ownDone(s,pj){const x=ownBuild(s,pj.sp);if(!x){addLog(`КБ не смогло закончить «${pj.name}»: основы больше нет.`,'bad');return;}s.custom=s.custom||[];
  {const o=ownIntoOf(s,pj.sp);if(o){ownRefine(s,o,x,pj);ownSync(s);xpAdd(s,XP_CAT[o.k],2);addLog(`КБ закончило доводку: ${o.name} — доводка №${o.rev-1}, узел тот же.`,'good');pendingToasts.push('🧪 Доводка: '+o.name);return;}}s.ownId=(s.ownId||0)+1;x.id='x'+x.k+s.ownId;x.name=pj.name;x.made={y:s.y,m:s.m};
  x.note=ownNote83(s,x);x.art=ownArticle(s,x);s.custom.push(x);ownSync(s);s.rd.upg[x.id]=Math.floor(upgL(x.base)/2);xpAdd(s,XP_CAT[x.k],3);
  const yrs=Math.max(0,x.yh-s.y),pc=ownPatCost(s);addLog(`КБ закончило свою разработку: ${x.name}${yrs>0?` — на ${yrs} ${plural(yrs,'год','года','лет')} раньше истории`:''}.`,'good');pendingToasts.push('🧪 Свой узел: '+x.name);
  if(yrs>0)try{recordFirst(s,'own_'+x.id,x.name,x.yh,'отрасль пришла к такому узлу',null,{noArt:1});}catch(_){errQuiet(_);}
  pushEvent({own:1,noArt:1,kicker:'КБ · своя разработка',title:`«${s.company}»: ${x.name}`,deck:yrs>0?`На ${yrs} ${plural(yrs,'год','года','лет')} раньше истории`:'Узел, которого нет у поставщиков',
    text:`${x.art}\nПоставьте узел на новую модель: в конструкторе он стоит рядом с покупными. ${yrs>0?`Пока история до него не дошла, он дороже в серии и может выйти не таким, как задумано. `:''}Соперники разберут вашу машину и через год-два сделают похожий — патент даст право на иск или на лицензию.`,
    choices:[[`Запатентовать · ${money(pc)}`,'own:pat:'+x.id],['Без патента','ok']]},true);}
/* ---------- патент, копии соперников, иск и лицензия ---------- */
const OWN_PAT_Y=15;
function ownPatCost(s){return Math.round(1500*cpi(s)/100)*100;}
function ownGet(s,id){return (s.custom||[]).find(x=>x.id===id)||(s.aeng||[]).find(x=>x.id===id)||null;}
function ownPatent(s,id){const x=ownGet(s,id),c=ownPatCost(s);if(!x||x.pat||noPay(s,c))return false;s.cash-=c;x.pat={until:mi(s)+OWN_PAT_Y*12,y:s.y,nov:Math.max(0,(x.yh||0)-s.y)};
  addLog(`Патент на «${x.name}» получен (${money(c)}), действует ${OWN_PAT_Y} лет.${x.pat.nov>0?` Узел на ${x.pat.nov} ${plural(x.pat.nov,'год','года','лет')} впереди истории — такой патент в суде не оспорить.`:' Такие узлы отрасль уже делает — в суде патент могут оспорить.'}`,'good');return true;}
/* 0.60 (отзыв автора 26 ноября: «если я 100 % прав, то буду выигрывать и получать компенсацию; обратная сторона может делать
   предложения по урегулированию — по аналогии с историческими примерами»). Раньше исход иска был жребием (40–85 %): суд можно было
   проиграть и тогда, когда копия — установленный факт. Теперь сила дела считается из фактов, которые игра знает:
   • копия — факт: фирма-соперник сняла узел с вашей машины (ownCopied); спорить в суде можно только о новизне патента;
   • новизна — на сколько лет узел был впереди истории в день патента (pat.nov). Впереди хотя бы на год — прежних образцов у
     отрасли нет: дело бесспорное, суд выигран всегда — компенсация, расходы на юристов с ответчика, копия снята;
   • патент на узел, какие отрасль уже делала (nov = 0), — спорный: ответчик сошлётся на прежние образцы, шансы 50 % и ниже.
   Мировая: через четыре месяца после иска ответчик, у которого дело плохо (шансы истца от 50 %), предлагает деньги сразу и
   лицензию — меньше, чем присудит суд, зато без года ожидания. Образцы — мировая Фергюсона с Фордом (1952), пул патентов Райтов и
   Кёртисса (1917), отчисления по патенту Селдена; источники — claude/issledovanie-sudy-0.60.md. */
const OWN_SUIT_M=12,OWN_SETTLE_M=4,OWN_SETTLE_K=0.7;
function ownPatNov(x){const P=x&&x.pat;if(!P)return 0;if(P.nov!=null)return P.nov;const y0=x.made?x.made.y:null;return y0==null?0:Math.max(0,(x.yh||0)-y0);}   // старые сохранения: по году создания
function ownClaim(s,x){const nov=ownPatNov(x);if(nov>=1)return {p:1,sure:true,nov,late:0};
  const P=x&&x.pat,py=P&&P.y!=null?P.y:(x&&x.made?x.made.y:s.y),late=Math.max(0,py-((x&&x.yh)||py));return {p:clamp(0.5-0.1*late,0.15,0.5),sure:false,nov:0,late};}
function ownAward(s,F){return Math.round(Math.max(2000*cpi(s),((F&&F.r12)||0)*0.03)/100)*100;}   // прежнее правило — только для узла, которого уже нет
/* 0.61 (слово автора 6 декабря 2026: «пусть компенсируют и за выпущенные узлы без моего разрешения по справедливому расчёту
   (согласно праву), сейчас расчёт непонятен»). Было: 3 % годового оборота ответчика или двойная лицензионная плата за год суда —
   машины, сделанные до иска, в счёт не шли, а из чего сложилась сумма, газета не говорила.
   Стало — как в законе США о патентах (35 U.S.C. § 284 и § 286; правило идёт от R.S. 4921 в редакциях 1897, 1922 и 1946 годов):
   возмещение — не меньше разумных отчислений за всё, что нарушитель сделал с изобретением, с процентами и издержками; суд вправе
   увеличить его до трёхкратного; взыскать можно за шесть лет до иска.
   • машины с копией считаются с первого месяца копии: продажи ответчика в том классе, куда он её поставил (ownTally — каждый месяц);
   • отчисление с машины — доля её цены по узлу: мотор 1,2 %, рама 0,86 %, кузов 0,69 %, коробка 0,34 %, тормоза и шины 0,17 %
     (те же доли, что у лицензии; для сравнения: мировая Фергюсона с Фордом — около 21 доллара с трактора);
   • иск о запрете — отчисления за все машины, столько же сверху за умышленное нарушение (удвоение — выбор автора в пределах
     трёхкратного), проценты по ставке банка за время нарушения и расходы на юристов; иск об отчислениях — отчисления и проценты. */
const OWN_ROY=0.012,OWN_BACK_M=72,OWN_TREBLE=2;   // слово автора 6 декабря («поменяй»): иск о запрете — трёхкратное возмещение, предел закона (отчисления и вдвое сверху)
function ownRoyK(x){return OWN_ROY*(x&&OWN_LIC_W[x.k]!=null?OWN_LIC_W[x.k]:1);}
function ownCopySeg(F,x,key){const g=x&&x.cpg&&x.cpg[key];if(g)return g;return F&&F.md?Object.keys(F.md)[0]||null:null;}
// сколько машин с копией ответчик продаёт в месяц и по какой цене
function ownCopyRate(s,F,x,key){const cp=firmCp(F),g=ownCopySeg(F,x,key),mix=cp&&cp.mix&&g&&cp.mix[g]>0?Math.min(1,cp.mix[g]):1,u=Math.max(0,(F.u12||0)/12*mix),pr=F.u12>0?(F.r12||0)/F.u12:0;return {u,pr,roy:pr*ownRoyK(x),g};}
function ownCopyLic(s,x,key){const O=(s.legal&&s.legal.own)||[],t=mi(s);return O.some(o=>o.k==='lic'&&o.id===x.id&&o.f===key&&o.until>t);}
// счёт машин с копией; в старом сохранении — по нынешним продажам за прошедшие месяцы
function ownTallyGet(s,x,key){x.cpn=x.cpn||{};let N=x.cpn[key];if(!N){const F=s.firms&&s.firms[key],mon=Math.min(OWN_BACK_M,Math.max(0,mi(s)-((x.cp&&x.cp[key])??mi(s)))),R=F?ownCopyRate(s,F,x,key):{u:0,roy:0};N=x.cpn[key]={u:R.u*mon,v:R.u*R.roy*mon,m:mon};}return N;}
function ownTally(s){(s.custom||[]).forEach(x=>{if(!x.cp||!ownPatOn(s,x))return;for(const key in x.cp){if(x.cpx&&x.cpx[key])continue;const F=s.firms&&s.firms[key];if(!F||F.st==='dead')continue;const N=ownTallyGet(s,x,key);if(ownCopyLic(s,x,key))continue;
      const R=ownCopyRate(s,F,x,key);N.u+=R.u;N.v+=R.u*R.roy;N.m=(N.m||0)+1;}});}
// что присудит суд: ahead — сколько месяцев ещё пройдёт до решения (для оценок в газетах)
function ownDamages(s,F,x,key,want,ahead){const N=ownTallyGet(s,x,key),R=ownCopyRate(s,F,x,key),a=Math.max(0,ahead||0);let u=N.u+R.u*a,v=N.v+R.u*R.roy*a,m=(N.m||0)+a;
  const lim=OWN_BACK_M+OWN_SUIT_M;if(m>lim){u*=lim/m;v*=lim/m;m=lim;}   // не дальше шести лет до иска
  const roy=Math.round(v/100)*100,int=Math.round(roy*loanRate(s)*(m/2)/12/100)*100,extra=want==='roy'?0:roy*OWN_TREBLE,floor=Math.round(2000*cpi(s)/100)*100,raw=roy+extra+int,sum=Math.max(floor,raw);
  return {u:Math.round(u),m,roy,extra,int,sum,floor:sum>raw?sum-raw:0,per:u>0?v/u:R.roy,pr:R.pr,k:ownRoyK(x),from:(x.cp&&x.cp[key])??mi(s)};}
function ownDamRows(D){return [[`Машин с копией за ${D.m} мес.`,fmtN(D.u)+' шт.'],['Отчисление с машины',`${String(Math.round(D.k*10000)/100).replace('.',',')} % цены — ${money(Math.round(D.per*100)/100)}`],['Отчисления за все машины',D.roy],D.extra?['Вдвое сверху — за умышленное нарушение (всего втрое)',D.extra]:null,D.int?['Проценты за время нарушения',D.int]:null,D.floor?['Доплата до наименьшего возмещения',D.floor]:null];}
function ownSettleSum(s,o,F,x){const D=x?ownDamages(s,F,x,o.f,o.want,Math.max(0,o.until-mi(s))):null;return Math.round((D?D.sum:ownAward(s,F))*OWN_SETTLE_K*(o.p||0)/100)*100;}
function ownClaimText(s,x,C){return C.sure?`Дело бесспорное: в день патента узел был на ${C.nov} ${plural(C.nov,'год','года','лет')} впереди истории — прежних образцов у отрасли нет, а копия снята с вашей машины. Суд присудит компенсацию, расходы на юристов и запретит копию.`
  :`Дело спорное: в день патента такие узлы отрасль уже делала (год по истории — ${x.yh}). Ответчик сошлётся на прежние образцы: шансы около ${Math.round(C.p*100)} %.`;}
// как это бывало в истории — по году партии, без событий, которых ещё не было
function ownSettleHist(s){const y=s.y;
  if(y>=1952)return 'Так в истории кончилось дело Гарри Фергюсона против Форда: иск на 251 миллион долларов, а в апреле 1952 года — мировая: 9,25 миллиона отчислений за патенты и обещание Форда снять спорные узлы с трактора.';
  if(y>=1917)return 'Так в истории кончилась патентная война Райтов и Кёртисса: в июле 1917 года патенты сложили в общий пул — по 200 долларов с аэроплана вместо прежних пяти процентов цены и не больше двух миллионов каждой стороне.';
  if(y>=1911)return 'Так в истории было с патентом Селдена: почти все фабриканты Америки платили отчисления, а не судились; Форд судился восемь лет — и в 1911 году выиграл.';
  if(y>=1903)return 'Так в истории было с патентом Селдена: почти все фабриканты Америки предпочли платить отчисления, а не судиться; Форд платить отказался и пошёл в суд.';
  return '';}
function ownSettleOffer(s,o,F,x){const nm=firmName(s,F),sum=ownSettleSum(s,o,F,x),fee=ownLicFee(s,F,x),left=Math.max(1,o.until-mi(s)),D=ownDamages(s,F,x,o.f,o.want,left),aw=D.sum,h=ownSettleHist(s);
  pushEvent({own:1,noArt:1,kicker:'Патенты и суды',title:`${nm} предлагает мировую`,deck:`Дело о «${x.name}»: до суда ${left} мес.`,
    text:`Юристы ${nm} не хотят доводить дело до решения. Предложение: ${money(sum)} сразу и лицензия — ${money(fee)} в месяц на пять лет. Иск вы отзываете, копия остаётся на их машинах.\nСчёт суда на сегодня: ${fmtN(ownDamages(s,F,x,o.f,o.want,0).u)} ${word82(ownDamages(s,F,x,o.f,o.want,0).u,'машин')} с копией, к решению — около ${fmtN(D.u)}; отчисление с машины — ${money(Math.round(D.per*100)/100)}.\n${o.sure?`Ваше дело бесспорное: через ${left} мес. суд присудит около ${money(aw)}, вернёт расходы на юристов и запретит копию — но лицензионных денег тогда не будет.`:`Через ${left} мес. суд: шансы около ${Math.round(o.p*100)} %. При победе — около ${money(aw)} и запрет копии, при проигрыше — ничего, а юристы уже оплачены.`}${h?'\n'+h:''}`,
    choices:[[`Принять мировую · ${money(sum)} и ${money(fee)}/мес.`,`own:settle:${x.id}:${o.f}`],['Отказать — до суда',`own:nosettle:${x.id}:${o.f}`]]},true);}
function ownPatOn(s,x){return !!(x&&x.pat&&x.pat.until>mi(s));}
// узел пошёл в серию — с этого месяца его могут разобрать соперники
function ownSeries(s){const t=mi(s);(s.custom||[]).forEach(x=>{if(x.ser==null&&(s.models||[]).some(m=>m.status==='prod'&&m[x.k]===x.id))x.ser=t;});}
/* Фирма-соперник выпустила модель-ответ игроку (17c-firms.js: firmDone): вместе с машиной она перенимает и один его свой узел,
   если тот в серии больше года. Без патента — заметка; с патентом — выбор: иск, лицензия или промолчать. */
// марка героя и её заграничные отделения в истории: «Ford France», «Ford (Кёльн)» у Форда — не чужие (слово автора: «Ford France скопировал
// Ford Motor… сужусь сам с собой»). Узел головной фирмы они не «перенимают», лицензий у неё не покупают, в суд с ней не идут.
function ownKinRoot(s){if(!s)return '';if(s.brandRef&&s.brandRef.n)return s.brandRef.n;let r='';if(s.pioneer&&s.pioneer!=='custom')for(const c in COMPS){const cp=(COMPS[c]||[]).find(q=>q.pk===s.pioneer);if(cp){r=cp.bn||cp.n;break;}}return r;}
function ownKin(s,cp){const r=ownKinRoot(s),n=cp&&(cp.bn||cp.n)||'';if(!r||!n||r.length<3)return false;if(cp.pk&&cp.pk===s.pioneer)return true;return n.indexOf(r)===0&&!/[A-Za-zА-Яа-яЁё0-9]/.test(n.charAt(r.length)||' ');}
function ownCopied(s,r,F,g){const t=mi(s),key=F.c+':'+F.i,nm=firmName(s,F);if(ownKin(s,firmCp(F)))return null;
  const L=(s.models||[]).filter(m=>m.status==='prod'&&!isMoto(m)&&segOf(m)===g).sort((a,b)=>(b.lastSold||0)-(a.lastSold||0));let x=null;
  for(const m of L){x=(s.custom||[]).find(z=>m[z.k]===z.id&&z.ser!=null&&t-z.ser>=12&&!(z.cp&&z.cp[key]));if(x)break;}if(!x)return null;
  // 0.61: соперник взвешивает риск (слово автора): бесспорный патент перенимают втрое реже, а фирма, уже проигравшая вам суд, —
  // десять лет не трогает ваши патенты вовсе; спорный патент и узел без патента берут, как раньше. Доли — оценка игры.
  if(ownPatOn(s,x)){const C0=ownClaim(s,x,key),burnt=F.suitLost!=null&&t-F.suitLost<120,pC=C0.sure?(burnt?0:0.35):(burnt?0.4:1);
    if(Math.random()>=pC){if(!(x.shy&&x.shy[key])){x.shy=x.shy||{};x.shy[key]=t;addLog(`${nm} не решилась перенять ваш «${x.name}»: патент ${C0.sure?'бесспорный':'действует'}${burnt?', а суд с вами она уже проигрывала':''}.`,'good');}return null;}}
  x.cp=x.cp||{};x.cp[key]=t;x.cpg=x.cpg||{};x.cpg[key]=g;if(x.cpx)delete x.cpx[key];if(x.cpn)delete x.cpn[key];x.cpv=x.cpv||{};x.cpv[key]=x.rev||1;const M=F.md&&F.md[g];if(M)M.q=clamp((M.q||0)+0.04,0.05,1.25);
  if(!ownPatOn(s,x)){addLog(`${nm} переняла ваш узел «${x.name}»: патента нет — возразить нечем.`,'bad');return x;}
  const fee=ownLicFee(s,F,x),law=ownSuitCost(s),C=ownClaim(s,x,key),pT=C.sure?'':` · шанс ≈ ${Math.round(C.p*100)} %`,DD=ownDamages(s,F,x,key,'ban',OWN_SUIT_M),aw=DD.sum,left=Math.max(0,x.pat.until-t-OWN_SUIT_M),roy=fee*OWN_SUIT_M+fee*left;
  pushEvent({own:1,noArt:1,kicker:'Патенты и суды',title:`${nm} скопировала «${x.name}»`,deck:C.sure?'Ваш патент нарушен — дело бесспорное':'Ваш патент нарушен — дело спорное',
    text:`В новой модели ${nm} — узел, повторяющий ваш «${x.name}». Патент действует до ${1895+Math.floor(x.pat.until/12)} года.\n${ownClaimText(s,x,C)}\nСкопирована версия ${x.rev||1}: ваши следующие доводки к ${nm} не перейдут.\nИск — это юристы на год (${money(law)} в месяц) и суд. О чём судиться — решать вам:\n• запрет и тройная компенсация: копию снимут с модели, ${nm} заплатит отчисления за каждую машину с копией (${money(Math.round(DD.per*100)/100)} с машины, за год суда — около ${fmtN(DD.u)} ${word82(DD.u,'машин','g')}), вдвое сверху за умышленное нарушение и проценты — около ${money(aw)}${C.sure?', и вернёт расходы на юристов':''};\n• отчисления до конца патента: копия останется, ${nm} заплатит за все машины с копией и будет платить ${money(fee)} в месяц до ${1895+Math.floor(x.pat.until/12)} года — всего около ${money(roy)}.\n${C.p>=0.5?'Через несколько месяцев ответчик может предложить мировую. ':''}Лицензия без суда — ${money(fee)} в месяц пять лет: деньги верные, но копия останется.`,
    choices:[[`Продать лицензию · ${money(fee)}/мес.`,`own:lic:${x.id}:${key}`],[`Иск: запрет и тройная компенсация${pT}`,`own:sue:${x.id}:${key}`],[`Иск: отчисления до конца патента${pT}`,`own:sueroy:${x.id}:${key}`],['Не замечать','ok']]},true);return x;}
// компенсация по иску о запрете: 3 % годового оборота ответчика, но не меньше двойных отчислений за всё время нарушения
// (закон США: возмещение — не меньше разумных отчислений, суд вправе увеличить его до трёхкратного; двойное — пример автора)
function ownBanSum(s,F,x,months){return Math.round(Math.max(ownAward(s,F),2*ownLicFee(s,F,x)*Math.max(1,months||OWN_SUIT_M))/100)*100;}
// 0.60, правки 28.11: плата по узлу — мотор дороже шин. Доля узла — как в новизне оснастки (10-model.js): мотор 35 %, рама 25 %,
// кузов 20 %, коробка 10 %, тормоза и колёса по 5 %; мотор — прежние 1,2 % оборота покупателя, остальные — в той же пропорции
const OWN_LIC_W={e:1,c:25/35,b:20/35,g:10/35,k:5/35,w:5/35};
function ownLicFee(s,F,x){const w=x&&OWN_LIC_W[x.k]!=null?OWN_LIC_W[x.k]:1;return Math.max(100,Math.round((F.r12||0)/12*0.012*w/50)*50);}
function ownSuitCost(s){return Math.round(400*cpi(s)/50)*50;}
function ownResolve(s,key){const a=key.split(':');if(a[1]==='pat'){if(!ownPatent(s,a[2]))toast('Не хватает денег на патент');return;}
  const x=ownGet(s,a[2]),fk=a[3]+':'+a[4],F=s.firms&&s.firms[fk];if(!x||!F)return;s.legal=s.legal||{};const O=s.legal.own=s.legal.own||[],t=mi(s),nm=firmName(s,F);
  if(a[1]==='lic'){const amt=ownLicFee(s,F,x);O.push({k:'lic',id:x.id,f:fk,amt,until:t+60});addLog(`${nm} купила лицензию на «${x.name}»: ${money(amt)} в месяц, пять лет.`,'good');}
  if(a[1]==='sue'||a[1]==='sueroy'){const C=ownClaim(s,x,fk),roy=a[1]==='sueroy';O.push({k:'suit',id:x.id,f:fk,amt:ownSuitCost(s),t0:t,until:t+OWN_SUIT_M,p:C.p,sure:C.sure?1:0,paid:0,want:roy?'roy':'ban',p82:1});F.gr=Math.min(1,(F.gr||0)+0.4);F.grWhy=`иск за «${x.name}», ${s.y}`;
    addLog(`Иск к ${nm} за «${x.name}» подан (${roy?'отчисления до конца патента':'запрет и тройная компенсация'}): суд через год. ${C.sure?'Дело бесспорное — суд решит в вашу пользу.':`Дело спорное: шансы около ${Math.round(C.p*100)} %.`}`);}
  if(a[1]==='settle'){const i=O.findIndex(o=>o.k==='suit'&&o.id===x.id&&o.f===fk);if(i<0)return;const o=O[i],sum=ownSettleSum(s,o,F,x),amt=ownLicFee(s,F,x),till=Math.min(t+60,x.pat&&x.pat.until>t?x.pat.until:t+60);
    O.splice(i,1);s.legal.due=(s.legal.due||0)+sum;F.cash=(F.cash||0)-sum;if(till>t)O.push({k:'lic',id:x.id,f:fk,amt,until:till});F.gr=Math.max(0,(F.gr||0)-0.25);
    addLog(`Мировая с ${nm} по делу о «${x.name}»: ${money(sum)} сразу и лицензия ${money(amt)} в месяц${till-t>=60?' на пять лет':' до конца патента'}. Иск отозван.`,'good');pendingToasts.push('⚖️ Мировая: '+money(sum)+' — в отчёте месяца');}
  if(a[1]==='nosettle')addLog(`Мировая с ${nm} отклонена: дело о «${x.name}» идёт к суду.`);}
// 0.51, этап 5б: продать лицензию по своей воле — крупнейшей фирме своей страны, у которой её ещё нет и которая не в обиде.
// Деньги — пять лет, но её машины станут лучше: это ход против себя ради кассы (ход соперника — ownCopied).
function ownLicBuyer(s,x){if(!s.firms||!firmsOn(s)||!x||x.k==='ae')return null;const t=mi(s),O=(s.legal&&s.legal.own)||[];let B=null;
  (COMPS[s.country]||[]).forEach((cp,i)=>{if(ownKin(s,cp))return;const F=firmGet(s,s.country,i);if(!F||F.st!=='ok'||!(F.h12>0)||F.gr>0.2||acqHas(s,s.country,i))return;const key=s.country+':'+i;if(O.some(o=>o.id===x.id&&o.f===key&&o.until>t))return;if(!B||(F.r12||0)>(B.F.r12||0))B={F,key,i};});return B;}
function ownLicSell(s,id){const x=ownGet(s,id);if(!x||!ownPatOn(s,x)||x.ser==null)return false;const B=ownLicBuyer(s,x);if(!B)return false;const F=B.F,t=mi(s),amt=ownLicFee(s,F,x),nm=firmName(s,F),cp=firmCp(F),g=firmSegs(cp).sort((a,b)=>cp.mix[b]-cp.mix[a])[0];
  s.legal=s.legal||{};(s.legal.own=s.legal.own||[]).push({k:'lic',id:x.id,f:B.key,amt,until:t+60});x.cp=x.cp||{};x.cp[B.key]=t;
  const M=F.md&&F.md[g];if(M&&t<M.till)M.q=clamp((M.q||0)+0.06,0.05,1.25);else F.md[g]={q:0.08,from:t,till:t+60,name:'',lic:1};
  addLog(`${nm} купила лицензию на «${x.name}»: ${money(amt)} в месяц, пять лет. Её машины ${SEG_LOC[g]||''} станут лучше.`,'good');return true;}
function ownLegalMonth(s,r){const O=s.legal&&s.legal.own;if(!s.legal||((!O||!O.length)&&!(s.legal.due>0)))return;if(!O){if(s.legal.due>0){r.suitIn=(r.suitIn||0)+Math.round(s.legal.due);s.legal.due=0;}return;}const t=mi(s);let inc=0,out=0,won=0;const add=[];
  s.legal.own=O.filter(o=>{if(o.k==='lic'){if(o.until<=t)return false;inc+=o.amt;return true;}
    if(o.k==='suit'){const F=s.firms&&s.firms[o.f],x=ownGet(s,o.id),nm=F?firmName(s,F):'соперник',g=F&&F.md?Object.keys(F.md)[0]:null;
      if(o.until>t){out+=o.amt;o.paid=(o.paid||0)+o.amt;
        // мировая — один раз, через OWN_SETTLE_M месяцев после иска: ответчик, у которого дело плохо, предлагает деньги и лицензию
        if(!o.off&&o.t0!=null&&t-o.t0>=OWN_SETTLE_M&&(o.p||0)>=0.5&&F&&x&&ownPatOn(s,x)){o.off=1;try{ownSettleOffer(s,o,F,x);}catch(e){console.warn('settle',e);}}
        return true;}
      // суд: бесспорное дело выигрывается всегда, спорное — по шансам
      const xn=x?x.name:'узел',paid=Math.round(o.paid||0);
      if(o.sure||Math.random()<o.p){const fees=o.sure?paid:0,fee=F&&x?ownLicFee(s,F,x):0,mon=Math.max(1,t-(o.t0!=null?o.t0:t-OWN_SUIT_M));if(F)F.suitLost=t;
        if(o.want==='roy'){// отчисления: за прошедшее время разом и дальше — до конца патента; копия остаётся
          const D=F&&x?ownDamages(s,F,x,o.f,'roy',0):null,back=D?D.sum:Math.round(fee*mon/100)*100,sum=back+fees,till=x&&x.pat?x.pat.until:t;won+=sum;if(F)F.cash=(F.cash||0)-sum;if(till>t&&fee>0)add.push({k:'lic',id:x.id,f:o.f,amt:fee,until:till,court:1});
          addLog(`Суд за «${xn}» выигран: ${nm} платит ${money(back)} отчислений за все машины с копией${fees?`, ${money(fees)} за ваших юристов`:''} и дальше — ${money(fee)} в месяц до ${1895+Math.floor(till/12)} года. Копия остаётся на её машинах.`,'good');
          ownVerdict(s,{win:1,nm,xn,title:`Суд: ${nm} будет платить вам до ${1895+Math.floor(till/12)} года`,deck:`Дело о «${xn}» выиграно`,L:[...(D?ownDamRows(D):[['Отчисления за прошедший год',back]]),fees?['Ваши расходы на юристов — с ответчика',fees]:null,['Итого в этом месяце',sum],['Дальше — в месяц, до конца патента',fee]],tail:`${OWN_LAW_T}\nКопия остаётся на машинах ${nm} — теперь по решению суда и за деньги. Юристы за год стоили вам ${money(paid)}${fees?' — их вернул ответчик':''}.`});}
        else{const D=F&&x?ownDamages(s,F,x,o.f,'ban',0):null,dmg=D?D.sum:ownAward(s,F),sum=dmg+fees;won+=sum;if(x){x.cpx=x.cpx||{};x.cpx[o.f]=t;}if(F){F.cash=(F.cash||0)-sum;if(g&&F.md[g])F.md[g].q=Math.max(0.05,F.md[g].q*0.6);}
          addLog(`Суд за «${xn}» выигран: ${nm} платит ${money(dmg)} компенсации${fees?` и ${money(fees)} за ваших юристов`:''} и снимает копию с новой модели.`,'good');
          ownVerdict(s,{win:1,nm,xn,title:`Суд: ${nm} платит ${money(sum)} и снимает копию`,deck:`Дело о «${xn}» выиграно`,L:[...(D?ownDamRows(D):[]),['Компенсация',dmg],fees?['Ваши расходы на юристов — с ответчика',fees]:null,['Итого в этом месяце',sum]],tail:`${OWN_LAW_T}\nКопию «${xn}» ${nm} снимает с модели: её машины теряют то, что взяли у вас. Юристы за год стоили вам ${money(paid)}${fees?' — их вернул ответчик':''}.`});}
        pendingToasts.push('⚖️ Суд выигран');}
      else suitLost82(s,o,F,x,nm,paid);/* 0.82 (82.22): почему проигран и что дальше — 16c4-suit82.js */return false;}return false;});
  if(add.length)s.legal.own=s.legal.own.concat(add);
  if(s.legal.due>0){won+=s.legal.due;s.legal.due=0;}
  r.licIn=(r.licIn||0)+Math.round(inc);r.legal=(r.legal||0)+Math.round(out);if(won>0)r.suitIn=(r.suitIn||0)+Math.round(won);}
// решение суда — газетой: кто, за что, сколько (слово автора: «я сужусь, но ничего за это не получаю, не понимаю решения судов»)
const OWN_LAW_T='Расчёт — по патентному закону США: возмещение не меньше разумных отчислений за всё, что нарушитель сделал с изобретением, с процентами и издержками; суд вправе увеличить его до трёхкратного. В счёт идут машины с первого месяца копии, но не дальше шести лет до иска.';
function ownVerdict(s,V){try{const rows=V.L.filter(Boolean).map(([l,v])=>typeof v==='string'?`${l}: ${v}`:`${l}: ${v<0?'−':''}${money(Math.abs(v))}`).join('\n');
  pushEvent({own:1,noArt:1,kicker:'Патенты и суды',title:V.title,deck:V.deck,text:`${rows}\n${V.tail}\n${V.win?'Деньги — в отчёте этого месяца, строка «Суды: присуждено вам».':'Присуждать нечего; юристы уже оплачены по месяцам — строка «Патенты и суды».'}`,choices:[['Понятно','ok']]},true);}catch(e){console.warn('verdict',e);}}
/* ---------- свой авиамотор ---------- */
// тип — по году и опыту: k — во сколько раз авиамотор мощнее автомобильной основы, w — вес против лучших моторов года
const AE_TYPE={inline:{n:'Рядный, водяного охлаждения',y:1908,k:2.2,cool:'w',w:1.12,xp:0,h:'Так начинали Austro-Daimler (1910) и Mercedes: рядная «шестёрка», надёжная, как автомобильный мотор.'},
  v:{n:'V-образный, водяного охлаждения',y:1913,k:4,cool:'w',w:1,xp:25,h:'Так Rolls-Royce сделал Eagle (1915) из мотора Silver Ghost, удвоив число цилиндров, а Hispano-Suiza — свою «восьмёрку».'},
  radial:{n:'Звезда воздушного охлаждения',y:1922,k:3.4,cool:'a',w:0.92,xp:45,h:'Двадцатые годы: Bristol Jupiter и Wright Whirlwind — без воды и радиатора.'}};
// авиамотор — не узел: проект стоит как десяток опытных моторов и вдвое дольше; торговля моторами держит испытательную станцию
const AE_PC=3.3,AE_NEED=24,AE_FIX=600;
const AE_GOAL={light:{n:'Легче',kg:-0.07,c:0.05},power:{n:'Мощнее',hp:0.08,sfc:0.03,rel:-0.01},rel:{n:'Надёжнее',rel:0.03,kg:0.03},cheap:{n:'Дешевле',c:-0.12}};
function aeCan(s){return !!(s&&s.rd&&(lineOn(s,'car')||lineOn(s,'moto'))&&tNow(s)>=1907);}
function aeTypeOk(s,k){const T1=AE_TYPE[k];return tNow(s)>=T1.y||xpOf(s,'eng')>=T1.xp+20;}
// основа — свой самый сильный мотор (со звёздами КБ)
function aeBase(s){const used=new Set();(s.models||[]).forEach(m=>{if(m.status!=='off')used.add(m.e);});const hp=x=>x.hp*(1+0.08*Math.min(5,upgL(x.id)));
  const car=unlockedP(ENGINES,s,false),mo=unlockedP(ENGINES,s,true),pick=L=>{const U=L.filter(x=>used.has(x.id)||upgL(x.id)>0||x.own);return (U.length?U:[]).slice().sort((a,b)=>hp(b)-hp(a))[0]||null;};
  return pick(car)||pick(mo)||car.slice().sort((a,b)=>hp(b)-hp(a))[0]||null;}
function aePeers(t){return AIR_ENG.filter(e=>!e.own&&e.y<=t&&!e.race);}
function aeBuild(s,sp){const T1=AE_TYPE[sp.type],b=aeBase(s);if(!T1||!b)return null;const t=tNow(s),up=Math.min(5,upgL(b.id)),sE=clamp(xpOf(s,'eng')/60,0,1),sA=clamp((xpOf(s,'alloy')*0.6+xpOf(s,'eng')*0.4)/50,0,1),sM=clamp(xpOf(s,'mass')/50,0,1);
  let hp=b.hp*(1+0.08*up)*T1.k*(b.moto?0.6:1)*(1+0.15*sE);const P=aePeers(t),band=P.filter(e=>e.hp>=hp*0.4&&e.hp<=hp*2.5),B=band.length?band:P,same=B.filter(e=>(e.cool==='w')===(T1.cool==='w'));
  const Q=same.length?same:B,sw=Q.reduce((a,e)=>Math.min(a,e.kg/e.hp),9)||2,sfc=Q.reduce((a,e)=>Math.min(a,e.sfc||0.35),9)||0.32,rl=Q.reduce((a,e)=>Math.max(a,e.rel||0.7),0)||0.8;
  const near=P.filter(e=>e.y>=t-5),cph=(near.length?near:P).map(e=>e.c*tabAt(CPI,t)/tabAt(CPI,Math.max(1895,e.y))/e.hp).sort((a,b)=>a-b),med=cph.length?cph[Math.floor(cph.length/2)]:20;
  let kg=hp*sw*T1.w*(1.4-0.4*sA),rel=clamp((b.rel+0.01*up)*(0.87+0.13*sE),0.4,Math.min(0.96,rl+0.03)),sf=sfc*(1.2-0.2*sE),c=hp*med*(1.15-0.25*sM)/(tabAt(CPI,t)/tabAt(CPI,Math.max(1895,Math.floor(t))));
  const G1=AE_GOAL[sp.goal],S=OWN_GS[clamp(sp.gl||1,1,3)];if(G1){if(G1.kg)kg*=1+G1.kg*S;if(G1.hp)hp*=1+G1.hp*S;if(G1.rel)rel=clamp(rel*(1+G1.rel*S),0.4,0.96);if(G1.sfc)sf*=1+G1.sfc*S;if(G1.c)c*=1+G1.c*S;}
  const x={own:1,k:'ae',type:sp.type,name:sp.name||'',hp:Math.round(hp),kg:Math.round(kg),cool:T1.cool,rel:+rel.toFixed(3),sfc:+sf.toFixed(3),c:Math.round(c/10)*10,cty:s.country,base:b.id,goal:sp.goal,gl:sp.gl||1};
  x.yh=aeYh(x);x.y=Math.max(Math.floor(t),x.yh);return x;}
// год по истории: когда каталог дошёл до такой удельной мощности и до такой мощности
function aeYh(x){let yh=1905;[e=>e.hp/e.kg,e=>e.hp].forEach(f=>{const v=f(x),L=AIR_ENG.filter(e=>!e.own&&!e.race).map(e=>({y:e.y,v:f(e)})).sort((a,b)=>a.y-b.y);let best=-1,yr=null;for(const o of L){best=Math.max(best,o.v);if(best>=v*0.995){yr=o.y;break;}}
    if(yr==null){const last=L[L.length-1].y,f0=L.filter(o=>o.y<=last-10).reduce((a,o)=>Math.max(a,o.v),-1),g=f0>0&&best>f0?clamp(Math.pow(best/f0,1/10)-1,0.01,0.08):0.03;yr=last+Math.ceil(Math.log(v/best)/Math.log(1+g));}yh=Math.max(yh,yr);});return yh;}
/* 0.60, правка автора 23 ноября: «авиамоторы — почему нельзя их дорабатывать, улучшать? Поменяй».
   Доводка — тот же мотор (как у узлов автомобиля, этап 4в 0.51): имя, патент, продажи и аэропланы остаются, числа меняются на шаг
   к выбранной цели от НЫНЕШНИХ чисел мотора, растёт номер доводки. Проект вдвое короче и дешевле нового мотора; год по истории
   считается заново — мотор, ушедший вперёд истории, дорожает и упирается в тот же предел эпохи (OWN_LIMIT лет).
   «Дешевле» не опускает цену ниже половины цены первого образца. */
const AE_REF=0.5;
function aeIntoOf(s,sp){return sp&&sp.into?(s.aeng||[]).find(x=>x.id===sp.into)||null:null;}
function aeIntoBusy(s,id){return rdActive(s).some(p=>p.kind==='aeng'&&p.sp&&p.sp.into===id);}
function aeRefineBuild(s,o,sp){const G1=AE_GOAL[sp.goal],S=OWN_GS[clamp(sp.gl||1,1,3)];if(!o||!G1)return null;let hp=o.hp,kg=o.kg,rel=o.rel,sf=o.sfc,c=o.c;const c0=o.c0||o.c;
  if(G1.kg)kg*=1+G1.kg*S;if(G1.hp){hp*=1+G1.hp*S;kg*=1+0.25*G1.hp*S;/* форсировка того же мотора прибавляет и вес: четверть от прибавки мощности */}if(G1.rel)rel=clamp(rel*(1+G1.rel*S),0.4,0.96);if(G1.sfc)sf*=1+G1.sfc*S;if(G1.c)c=Math.max(c0*0.5,c*(1+G1.c*S));
  const x={...o,hp:Math.round(hp),kg:Math.round(kg),rel:+rel.toFixed(3),sfc:+sf.toFixed(3),c:Math.round(c/10)*10,c0,goal:sp.goal,gl:sp.gl||1};x.yh=Math.max(o.yh||1905,aeYh(x));return x;}
function aeRefPreview(s,sp){const o=aeIntoOf(s,sp),x=aeRefineBuild(s,o,sp);if(!x)return null;const t=tNow(s),yrs=Math.max(0,x.yh-s.y),need=Math.max(4,Math.round(AE_NEED*AE_REF*(1+0.2*OWN_GS[clamp(sp.gl||1,1,3)])*aheadTimeK(yrs)));
  const pj={kind:'aeng',id:'aeng',ck:'e',cat:'Авиамотор',name:o.name,need,yrs,pc:airEngCost(x,t,s)*AE_PC*AE_REF,sp:{type:o.type,goal:sp.goal,gl:sp.gl||1,name:o.name,into:o.id}},cost=ownRdCost(pj,s);let why='';
  const same=sp.goal==='rel'?x.rel<=o.rel:sp.goal==='cheap'?x.c>=o.c:(x.hp===o.hp&&x.kg===o.kg);
  if(!AE_GOAL[sp.goal])why='Выберите цель';else if(aeIntoBusy(s,o.id))why='Этот мотор уже дорабатывают';else if(same)why=sp.goal==='rel'?'Надёжнее этот мотор уже не сделать':sp.goal==='cheap'?'Дешевле этот мотор уже не сделать':'Доводка ничего не изменит';
  else if(yrs>OWN_LIMIT)why=`Предел эпохи: такой мотор история освоит только в ${x.yh} году`;
  else if(rdActive(s).length>=rdSlots(s))why='В КБ нет свободного места для проекта';else if(noPay(s,cost))why='Не хватает денег';
  return {x,o,into:o,best:o,yrs,need,cost,pj,why,price:airEngCost(x,t,s),bestPrice:airEngCost(o,t,s),months:Math.max(1,Math.ceil(need/Math.max(0.01,rdTotal(s)/(rdActive(s).length+1)))),rework:protoRisk({kind:'aeng',yrs}),base:null};}
function aeRefineDone(s,pj){const o=aeIntoOf(s,pj.sp),x=aeRefineBuild(s,o,pj.sp);if(!o||!x){addLog(`КБ не смогло закончить доводку «${pj.name}».`,'bad');return;}const was={hp:o.hp,kg:o.kg,rel:o.rel,c:o.c};
  ['hp','kg','rel','sfc','c','c0','goal','gl','yh'].forEach(f=>{o[f]=x[f];});o.rev=(o.rev||1)+1;o.revY=s.y;
  o.note=`${o.note||''} Доводка ${s.y} года: цель — ${AE_GOAL[x.goal].n.toLowerCase()}; ${o.hp} л.с., ${o.kg} кг.`.trim();ownSync(s);xpAdd(s,'eng',2);
  {const re=/, [0-9]+ л\.с\.$/;if(re.test(o.name)&&was.hp!==o.hp)o.name=o.name.replace(re,', '+o.hp+' л.с.');}/* 0.61: «Форд Мотор, 460 л.с.» с 654 силами — название шло за первой версией */addLog(`КБ закончило доводку авиамотора: ${o.name} — ${was.hp}→${o.hp} л.с., ${was.kg}→${o.kg} кг, доводка №${o.rev-1}; мотор тот же.`,'good');pendingToasts.push('✈ Доводка: '+o.name);}
function aePreview(s,sp){if(sp&&sp.into)return aeRefPreview(s,sp);const x=aeBuild(s,sp);if(!x)return null;const t=tNow(s),yrs=Math.max(0,x.yh-s.y),need=Math.max(6,Math.round(AE_NEED*(1+0.2*OWN_GS[clamp(sp.gl||1,1,3)])*aheadTimeK(yrs)));
  const pj={kind:'aeng',id:'aeng',ck:'e',cat:'Авиамотор',name:sp.name||'',need,yrs,pc:airEngCost(x,t,s)*AE_PC,sp:{type:sp.type,goal:sp.goal,gl:sp.gl||1,name:sp.name||''}},cost=ownRdCost(pj,s);
  const P=aePeers(t).filter(e=>airPartOk(s,e,'e')),band=P.filter(e=>e.hp>=x.hp*0.6&&e.hp<=x.hp*1.6),best=(band.length?band:P).reduce((a,e)=>!a||e.hp/e.kg>a.hp/a.kg?e:a,null);let why='';
  if(!aeCan(s))why='Авиамотор — дело марки с автомобилями или мотоциклами';else if(!aeTypeOk(s,sp.type))why=`Такой мотор — с ${AE_TYPE[sp.type].y} года или с опытом «Моторы» ${AE_TYPE[sp.type].xp+20}`;
  else if(!AE_GOAL[sp.goal])why='Выберите цель';else if(yrs>OWN_LIMIT)why=`Предел эпохи: такой мотор история освоит только в ${x.yh} году`;
  else if(rdActive(s).length>=rdSlots(s))why='В КБ нет свободного места для проекта';else if(noPay(s,cost))why='Не хватает денег';
  return {x,best,yrs,need,cost,pj,why,price:airEngCost(x,t,s),bestPrice:best?airEngCost(best,t,s):0,months:Math.max(1,Math.ceil(need/Math.max(0.01,rdTotal(s)/(rdActive(s).length+1)))),rework:protoRisk({kind:'aeng',yrs}),base:aeBase(s)};}
function aeStart(s,sp){const P=aePreview(s,sp);if(!P||P.why)return false;if(P.into){s.ownN=(s.ownN||0)+1;P.pj.id='aeng'+s.ownN;return rdBegin(s,P.pj);}P.pj.name=(sp.name||'').trim()||`${s.company}, ${P.x.hp} л.с.`.slice(0,40);P.pj.sp.name=P.pj.name;s.ownN=(s.ownN||0)+1;P.pj.id='aeng'+s.ownN;return rdBegin(s,P.pj);}
function aeDone(s,pj){if(pj.sp&&pj.sp.into){aeRefineDone(s,pj);return;}const x=aeBuild(s,pj.sp);if(!x){addLog(`КБ не смогло закончить «${pj.name}».`,'bad');return;}s.aeng=s.aeng||[];s.ownId=(s.ownId||0)+1;x.id='xa'+s.ownId;x.name=pj.name;x.made={y:s.y,m:s.m};x.sale=1;
  const T1=AE_TYPE[x.type],yrs=Math.max(0,x.yh-s.y);x.note=`Свой авиамотор ${s.y} года: ${T1.n.toLowerCase()}, ${x.hp} л.с., ${x.kg} кг.`;s.aeng.push(x);ownSync(s);xpAdd(s,'eng',4);xpAdd(s,'alloy',2);
  addLog(`КБ закончило авиамотор: ${x.name} — ${x.hp} л.с., ${x.kg} кг${yrs>0?`, на ${yrs} ${plural(yrs,'год','года','лет')} раньше истории`:''}.`,'good');pendingToasts.push('✈ Авиамотор: '+x.name);
  if(yrs>0)try{recordFirst(s,'own_'+x.id,x.name,x.yh,'отрасль пришла к такому мотору',null,{noArt:1});}catch(_){errQuiet(_);}
  const b=byId(ENGINES,x.base);
  pushEvent({own:1,noArt:1,kicker:'КБ · авиамотор',title:`«${s.company}» строит авиамоторы`,deck:`${x.hp} л.с., ${x.kg} кг`,
    text:`${x.name}: ${T1.n.toLowerCase()}. Основа — ${String(b?b.name:'свой автомобильный мотор').replace(/\.$/,'')}. ${T1.h}\nМотор стоит в конструкторе аэроплана рядом с покупными — без наценки поставщика${s.tech&&s.tech.foundry?' и со своей литейкой':''}, и в войну его у вас никто не отнимет. Авиазаводы страны уже спрашивают цену: продажа моторов пойдёт отдельной строкой в отчёте.`,
    choices:[[`Запатентовать · ${money(ownPatCost(s))}`,'own:pat:'+x.id],['Дальше','ok']]},true);}
/* Продажа авиамоторов: рынок — моторы для аэропланов страны (по истории, AIR_MKT), против исторических моторов того же
   класса мощности по удельной мощности, надёжности и цене. Делаются в моторном цехе: занимают свободные места завода. */
function aeMarketYear(c,t){let v=0;['sport','train','mail','pax','sea'].forEach(r=>{v+=airMktRole(c,r,t,'civ');});['recon','fight','bomb','train','sea'].forEach(r=>{v+=airMktRole(c,r,t,'mil')*(r==='bomb'?1.6:1);});return v*1.15;}
// выбор авиазавода: удельная мощность, надёжность и цена лошадиной силы; мотор заметно хуже лучших своего класса почти не берут
function aeU(e,p){return 2*Math.log(e.hp/e.kg)+4*Math.log(e.rel||0.7)-1.5*Math.log(Math.max(1,p)/e.hp);}
function aePlaces(e){return Math.max(0.5,e.kg/200);}
function aeSaleCalc(s,x){const c=s.country,t=tNow(s),cost=airEngCost(x,t,s),P=aePeers(t).filter(e=>e.y>=t-10&&(e.cty===c||e.cty==='intl'||(e.lic&&e.lic[c]<=t))),all=aePeers(t).filter(e=>e.y>=t-10);
  // какая мощность нужна авиазаводам сейчас: вокруг середины моторов последних пяти лет; мотор не того класса некуда ставить
  const rec=all.filter(e=>e.y>=t-5),hs=(rec.length?rec:all).map(e=>e.hp).sort((a,b)=>a-b),med=hs.length?hs[Math.floor(hs.length/2)]:x.hp,lr=Math.log(x.hp/Math.max(1,med));
  const inB=e=>e.hp>=x.hp*0.6&&e.hp<=x.hp*1.6,band=P.filter(inB),bandSh=0.35*Math.exp(-lr*lr/(2*0.5*0.5));
  const pr=e=>airEngCost(e,t,{country:c,tech:{}})*1.15,ref=band.length?band.map(pr).sort((a,b)=>a-b)[Math.floor(band.length/2)]:cost*1.3,price=Math.round(Math.max(cost*1.12,Math.min(cost*1.3,ref*0.95))/10)*10;
  const u=aeU(x,price),W=band.reduce((a,e)=>a+Math.exp(2.5*(aeU(e,pr(e))-u)),0),age=x.made?(s.y-x.made.y)*12+s.m-x.made.m:0,aw=clamp(age/24,0.1,1)*(0.5+0.5*clamp(xpOf(s,'eng')/50,0,1))*Math.max(0.5,partMat(x,s.y));
  const share=1/(1+W)*aw*(band.length?1:0.5),dem=aeMarketYear(c,t)/12*bandSh*share;return {cost,price,share,dem,bandSh,n:band.length};}
function aeMonth(s,r){const R=r.ae={n:0,rev:0,cost:0,fix:0,licN:0,licRev:0,licCost:0};r.aeP=0;const L=(s.aeng||[]).filter(x=>x.sale);if(!L.length&&!s.aeLic)return;
  let free=Math.max(0,capEff(s)-(r.capUsed||0));const t=tNow(s);
  // заказ министерства: чужой мотор по лицензии — сначала он, потом своя торговля
  const O=s.aeLic;if(O){const e=byId(AIR_ENG,O.id);if(!e||mi(s)>=O.until||!airWarOn(s.country,t)){s.aeLic=null;addLog('Заказ министерства на авиамоторы закрыт: война кончилась, станки возвращаются автомобилям.');}
    else{const pl=aePlaces(e),n=Math.floor(Math.min(O.n,free/pl));if(n>0){const c=airEngCost(e,t,s)*0.9;free-=n*pl;R.licN=n;R.licRev=n*c*1.12;R.licCost=n*c;O.made=(O.made||0)+n;}}}
  R.fix=Math.round(L.length*AE_FIX*cpi(s));
  L.forEach(x=>{const C=aeSaleCalc(s,x),pl=aePlaces(x),n0=C.dem,n=Math.floor(Math.min(n0,free/pl)+(Math.random()<(Math.min(n0,free/pl)%1)?1:0));x.lastDem=n0;x.lastSold=n;if(n<=0)return;free-=n*pl;x.sold=(x.sold||0)+n;R.n+=n;R.rev+=n*C.price;R.cost+=n*C.cost;});
  r.aeP=Math.round(R.rev-R.cost-R.fix+R.licRev-R.licCost);r.capUsed=(r.capUsed||0)+Math.max(0,capEff(s)-(r.capUsed||0)-free);}
/* Заказ министерства в войну: выпуск чужого мотора по лицензии — как «Либерти» у Ford, Lincoln, Packard, Buick и Marmon (1917–1918). */
function aeLicOffer(s){const c=s.country,t=tNow(s);if(s.aeLic||s.aeLicNo||s.aeLicAsk||!airWarOn(c,t)||!lineOn(s,'car')||capEff(s)<150)return false;s.aeWar=(s.aeWar||0)+1;if(s.aeWar<4)return false;   // на четвёртый месяц войны для завода — без жребия
  const P=AIR_ENG.filter(e=>!e.own&&!e.race&&e.y<=t+0.3&&e.y>=t-4&&(e.cty===c||(e.lic&&e.lic[c]<=t+0.5))&&!airFoe(c,e.cty,t)),e=P.sort((a,b)=>b.hp-a.hp)[0];if(!e)return false;
  const n=Math.max(3,Math.min(400,Math.floor(capEff(s)*0.12/aePlaces(e)))),c1=airEngCost(e,t,s)*0.9,pm=Math.round(n*c1*0.12/100)*100;s.aeLicAsk={id:e.id,n};
  pushEvent({own:1,noArt:1,kicker:'Военное министерство',title:'Заказ на авиамоторы',deck:`${e.name}: до ${fmtN(n)} в месяц`,
    text:`Фронту не хватает моторов. Министерство предлагает вашему заводу выпуск по лицензии: ${e.name} — до ${fmtN(n)} штук в месяц, пока идёт война. Чертежи и оснастку даёт казна; платят себестоимость и 12 % сверху — около ${money(pm)} в месяц. Моторы займут часть мест завода.\nТак в 1917–1918 годах мотор «Либерти» строили Ford, Lincoln, Packard, Buick и Marmon — больше двадцати тысяч штук. Своего авиационного КБ для этого не нужно, а опыт останется у вас.`,
    choices:[['Принять заказ','own:aelic:yes'],['Отказаться','own:aelic:no']]},true);return true;}
function aeLicResolve(s,yes){const A=s.aeLicAsk;s.aeLicAsk=null;if(!A)return;if(!yes){s.aeLicNo=1;addLog('Заказ министерства на авиамоторы отклонён.');return;}
  const e=byId(AIR_ENG,A.id);s.aeLic={id:A.id,n:A.n,until:mi(s)+30,made:0};addLog(`Заказ министерства принят: ${e?e.name:'авиамотор'} по лицензии, до ${fmtN(A.n)} в месяц.`,'good');}
/* ---------- месяц: опыт, моторы, суды ---------- */
function ownMonth(s,r){ownEnsure(s);try{ownTally(s);}catch(e){console.warn('tally',e);}try{aeMonth(s,r);}catch(e){console.warn('ae',e);r.aeP=0;}try{xpMonth(s,r);}catch(e){console.warn('xp',e);}try{ownSeries(s);}catch(_){errQuiet(_);}try{ownLegalMonth(s,r);}catch(e){console.warn('own legal',e);}try{aeLicOffer(s);}catch(e){console.warn('ae lic',e);}}
function ownEvent(s,key){if(key==='own:aelic:yes')return aeLicResolve(s,true);if(key==='own:aelic:no')return aeLicResolve(s,false);return ownResolve(s,key);}
/* ---------- что видит игрок ---------- */
function xpLineHTML(s){const L=XP_KEYS.filter(k=>xpOf(s,k)>=1);return L.length?L.map(k=>`${XP_AREA[k].ic} ${XP_AREA[k].n.toLowerCase()} <b class="num">${Math.floor(xpOf(s,k))}</b>`).join(' · '):'пока нет — он копится выпуском, гонками и работами КБ';}
// строка в карточке КБ
function ownCardHTML(s){if(s.mode==='racer')return '';const n=ownParts(s).length+(s.aeng||[]).length;
  return `<div class="row" style="margin-top:10px;align-items:center;gap:8px"><p class="small" style="flex:1">🧪 Опыт: ${xpLineHTML(s)}${n?` · своих узлов — ${n}`:''}</p><button class="btn sm" data-act="ownOpen">Своя разработка</button></div>`;}
// что опыт уже открывает и что откроет дальше
function xpRowsHTML(s){return XP_KEYS.map(k=>{const v=xpOf(s,k),T2=OWN_TECH.filter(t=>t.a===k&&(techY83(t)>=s.y-45&&techY83(t)<=s.y+OWN_LIMIT)).sort((a,b)=>a.xp-b.xp),has=T2.filter(t=>v>=t.xp),nx=T2.find(t=>v<t.xp),ae=k==='eng'?Object.keys(AE_TYPE).filter(q=>AE_TYPE[q].xp>0&&v>=AE_TYPE[q].xp+20).map(q=>'авиамотор: '+AE_TYPE[q].n.toLowerCase()):[];
    return `<div class="row small" style="margin-top:6px;gap:8px"><span style="flex:1">${XP_AREA[k].ic} <b>${XP_AREA[k].n}</b> <span class="muted">· ${has.length||ae.length?'открыто: '+esc(has.map(t=>t.n.toLowerCase()).concat(ae).join(', ')):'пока ничего'}${nx?` · дальше — ${esc(nx.n.toLowerCase())} (${nx.xp})`:''}</span></span><span class="num">${Math.floor(v)}</span></div>
      <div class="bar" style="margin-top:3px"><i style="width:${Math.max(2,Math.min(100,v))}%;background:var(--brass)"></i></div>`;}).join('');}
let ownDraft=null;
// название из поля ввода — в черновик (лист перерисовывается при каждом выборе)
function ownKeep(){try{const e=document.getElementById('ownname');if(e&&ownDraft&&typeof e.value==='string'&&e.value.trim()&&e.value!==ownNextName(G,ownDraft.k))ownDraft.name=e.value.trim().slice(0,40);}catch(_){errQuiet(_);}}
// перерисовать лист, не теряя место прокрутки и введённое название
function ownRe(){ownKeep();let top=0;try{top=sb.scrollTop;}catch(_){errQuiet(_);}openOwn(ownDraft.k,ownDraft.moto);try{sb.scrollTop=top;}catch(_){errQuiet(_);}}
function aeRe(){let top=0;try{top=sb.scrollTop;}catch(_){errQuiet(_);}openAeng();try{sb.scrollTop=top;}catch(_){errQuiet(_);}}
function aeKeep(){try{const e=document.getElementById('aename');if(e&&aeDraft&&typeof e.value==='string')aeDraft.name=e.value.trim().slice(0,40);}catch(_){errQuiet(_);}}
/* 0.80 (ТЗ 6.5, слово автора: «Он сразу же сам выбирает… не даёт мне перечень всех этих узлов, не сортирует… Я бы сам хотел сделать
   этот выбор»): основу выбирает игрок. Заранее она стоит, только когда игрок пришёл от модели или от своего узла. */
function ownDraftInit(s,k,moto,base){const U=unlockedP(OWN_CAT[k].arr(),s,moto),b0=base&&U.some(x=>x.id===base)?base:null;ownDraft={k,moto:!!moto,base:b0,tech:[],goal:'power',gl:1,name:'',into:1};return ownDraft;}
function ownFuel(x){const v=x.fuel*100;return v<20?v.toFixed(1).replace('.',','):String(Math.round(v));}   // как в конструкторе: «расход 95»
function ownFmt(v,d){return d===0?fmtN(Math.round(v)):v.toFixed(d).replace('.',',');}
function ownPreviewHTML(s,P){if(!P)return '';const x=P.x,rows=P.cmp.map(c=>`<tr><td>${esc(c.n)}</td><td class="num">${ownFmt(c.base,c.d)}</td><td class="num ${c.mine>c.base*1.005?'good':c.mine<c.base*0.995?'bad':''}"><b>${ownFmt(c.mine,c.d)}</b></td><td class="num muted">${ownFmt(c.best,c.d)}</td></tr>`).join('');
  const pc0=partCost(P.x0,s),pc1=partCost(x,s);
  return `<table class="pl" style="margin-top:8px"><tr><th></th><th class="n">основа</th><th class="n">свой</th><th class="n">лучший ${s.y} г.</th></tr>${rows}
    ${x.k==='e'&&x.fuel!=null?`<tr><td>расход топлива</td><td class="num">${ownFuel(P.x0)}</td><td class="num ${x.fuel<P.x0.fuel*0.995?'good':x.fuel>P.x0.fuel*1.005?'bad':''}"><b>${ownFuel(x)}</b></td><td class="num muted">${ownFuel(P.best)}</td></tr>`:''}
    <tr><td>вес, кг</td><td class="num">${fmtN(Math.round(P.x0.kg))}</td><td class="num ${x.kg<P.x0.kg*0.995?'good':x.kg>P.x0.kg*1.005?'bad':''}"><b>${fmtN(Math.round(x.kg))}</b></td><td class="num muted">${fmtN(Math.round(P.best.kg))}</td></tr>
    <tr><td>цена в серии</td><td class="num">${money(pc0)}</td><td class="num ${pc1<pc0*0.995?'good':pc1>pc0*1.005?'bad':''}"><b>${money(pc1)}</b></td><td class="num muted">${money(partCost(P.best,s))}</td></tr></table>
    <p class="small" style="margin-top:8px">Год по истории: <b class="num">${x.yh>ownEraEnd()?x.yh+' — в истории эпохи такого не было':x.yh}</b>${P.yrs>0?` <span class="warn">· на ${P.yrs} ${plural(P.yrs,'год','года','лет')} раньше: проект дороже в ${(aheadCostK(P.yrs)).toFixed(1).replace('.',',')} раза, узел в серии +${Math.round((aheadPartK(x,s)-1)*100)}%</span>`:' <span class="muted">· не опережает историю</span>'}</p>
    <p class="small muted" style="margin-top:4px">Срок ~${P.months} мес. · риск доработки на испытаниях ${Math.round(P.rework*100)}% · риск «не так, как задумано» в серии ${Math.round(P.risk*100)}%</p>`;}
/* 0.60, правки 28.11 (автор: «сначала выбрать тип узла, потом — какой из существующих узлов улучшаем, потом — что с ним делаем;
   сейчас иногда невозможно найти узлы»): один лист в три шага. Шаг 1 — тип (плитки), шаг 2 — любой доступный узел этого типа
   (свои, на ваших моделях, прототипы КБ, у поставщиков), шаг 3 — доработать свой или новый на основе, приёмы, цель. Выбранный шаг
   сворачивается в строку. Опыт компании — строкой, раскрывается по нажатию. Свои узлы — коротким списком. */
const OWN_UI={xp:false,pick:false,all:false,md:null};
function ownTypeTiles(s){const mv=lineOn(s,'moto')||s.mshopB,cv=lineOn(s,'car')||s.carShopB||!lineOn(s,'moto'),busy=new Set(rdActive(s).filter(p=>p.kind==='own'&&p.sp).map(p=>(p.sp.moto?'m':'')+p.sp.k)),d=ownDraft;
  const tile=(q,mo)=>{if(!unlockedP(OWN_CAT[q].arr(),s,mo).length)return '';const n=ownParts(s,q).filter(x=>!!x.moto===!!mo).length,on=d&&d.k===q&&!!d.moto===!!mo;
    return `<button class="chip${on?' on':''}" data-act="ownCat" data-k="${q}" data-mo="${mo?1:0}">${mo?'🏍 ':''}${OWN_CAT[q].n}<small>${n?`своих: ${n}`:'своих нет'}${busy.has((mo?'m':'')+q)?' · в работе':''}</small></button>`;};
  const car=cv?Object.keys(OWN_CAT).map(q=>tile(q,false)).join(''):'',mot=mv?['e','c','w','k'].map(q=>tile(q,true)).join(''):'',ae=aeCan(s)?`<button class="chip" data-act="aeOpen">✈ Авиамотор<small>своих: ${(s.aeng||[]).length}</small></button>`:'';
  return `${car?`<div class="chips">${car}</div>`:''}${mot?`<div class="chips" style="margin-top:4px">${mot}</div>`:''}${ae?`<div class="chips" style="margin-top:4px">${ae}</div>`:''}`;}
// все узлы типа, к которым у фирмы есть доступ, — группами (раньше — только стоящие на моделях, и не больше пяти)
// сортировки шага 2: главные черты узла, вес, цена в серии, год; dir −1 — «больше — выше», 1 — «меньше — выше»
function ownSorts(k){const M=k==='e'?[['hp','мощность',x=>x.hp,-1],['rel','надёжность',x=>x.rel,-1]]:(OWN_MEAS[k]||[]).filter(m=>!(m[3]&&m[3].hide)).slice(0,2).map((m,i)=>['m'+i,m[0],x=>m[1](x),-1]);
  return M.concat([['kg','вес',x=>x.kg,1],['c','цена',(x,s)=>partCost(x,s),1],['y','год',x=>x.y||1895,-1]]);}
function ownSortOf(k){const L=ownSorts(k);return L.find(o=>o[0]===OWN_UI.sort)||L[L.length-1];}
function ownBestId(s,k,moto){return (ownBaseList(s,k,moto)[0]||{}).id||null;}
function ownBaseGroups(s,k,moto){const cat=OWN_CAT[k];if(!cat)return [];const U=unlockedP(cat.arr(),s,moto),used=new Set();(s.models||[]).forEach(m=>{if(m.status!=='off')used.add(m[k]);});
  const early=(s.rd&&s.rd.early)||[],G2=[['Свои узлы',x=>x.own],['На ваших моделях',x=>!x.own&&used.has(x.id)],['Прототипы КБ',x=>!x.own&&!used.has(x.id)&&early.includes(x.id)],['У поставщиков',x=>!x.own&&!used.has(x.id)&&!early.includes(x.id)]];
  const kindN=x=>{if(k!=='b')return '';const kd=bodyKind(x);return !kd?'легковой':(KIND_NEW[kd]&&KIND_NEW[kd].n)||(kd==='truck'||kd==='van'?'грузовой':kd);};
  const so=ownSortOf(k),val=x=>{const v=so[2](x,s);return Number.isFinite(v)?v:0;};
  // у кузовов сначала вид техники (легковой, грузовой, автобус…), внутри — выбранная сортировка
  return G2.map(([n,f])=>({n,L:U.filter(f).map(x=>({x,kn:kindN(x)})).sort((a,b)=>(k==='b'?a.kn.localeCompare(b.kn,'ru'):0)||so[3]*(val(a.x)-val(b.x))||(b.x.y||0)-(a.x.y||0)||(b.x.q||0)-(a.x.q||0))})).filter(g=>g.L.length);}
function ownNums(k,x){const M=OWN_MEAS[k]||[];const L=k==='e'?[`${Math.round(x.hp)} л.с.`,`${fmtN(Math.round(x.kg))} кг`,`надёжность ${(x.rel||0).toFixed(2).replace('.',',')}`]:M.filter(m=>!(m[3]&&m[3].hide)).slice(0,2).map(m=>`${m[0]} ${ownFmt(m[1](x),m[2])}`);
  return L.concat(x.y?[`${x.y} г.`]:[]).join(' · ');}
// строка узла в списке шага 2: главные числа, вес, цена в серии, год
function ownRowNums(s,k,x){const L=k==='e'?[`${Math.round(x.hp)} л.с.`,`надёжность ${(x.rel||0).toFixed(2).replace('.',',')}`]:(OWN_MEAS[k]||[]).filter(m=>!(m[3]&&m[3].hide)).slice(0,2).map(m=>`${m[0]} ${ownFmt(m[1](x),m[2])}`);
  return L.concat([`${fmtN(Math.round(x.kg))} кг`,`${money(Math.round(partCost(x,s)))} в серии`]).concat(x.y?[`${x.y} г.`]:[]).join(' · ');}
function ownBaseRows(s,k,moto,d){const best=ownBestId(s,k,moto),GR=ownBaseGroups(s,k,moto),so=ownSortOf(k);
  let out=`<div class="chips" id="ownsort" style="margin-top:6px"><span class="small muted" style="align-self:center">Сортировать:</span>${ownSorts(k).map(o=>`<button class="chip${o[0]===so[0]?' on':''}" data-act="ownSort" data-k="${o[0]}">${esc(o[1])}</button>`).join('')}</div>`;
  GR.forEach(g=>{let lastKn=null;
    out+=`<div class="label" style="margin-top:8px">${g.n} · ${g.L.length}</div>`+g.L.map(o=>{const x=o.x,on=d.base===x.id,kn=k==='b'&&o.kn!==lastKn?(lastKn=o.kn,`<p class="small muted" style="margin-top:4px">${esc(o.kn)}</p>`):'';
      return `${kn}<button class="race-item${on?' on':''}" data-act="ownBase" data-id="${x.id}" style="display:block;width:100%;text-align:left;margin-top:4px${on?';outline:1px solid var(--brass)':''}"><h3 style="margin:0">${x.own?'🧪 ':''}${esc(x.name)}${upgL(x.id)?' ★'+upgL(x.id):''}${x.id===best?' <small class="good">лучший</small>':''}</h3><p class="small muted">${ownRowNums(s,k,x)}</p></button>`;}).join('');});
  return out;}
function ownMineHTML(s){const mine=ownParts(s).concat(s.aeng||[]);if(!mine.length)return '';
  return `<div class="label" style="margin-top:14px">Свои узлы</div>${mine.map(x=>ownItemHTML(s,x)).join('')}`;}
function openOwn(k,moto){const s=G;ownEnsure(s);
  const xp=`<button class="linkbtn" data-act="ownXp" style="margin-top:8px;display:block">Опыт компании: ${XP_KEYS.map(q=>`${XP_AREA[q].n.toLowerCase()} ${Math.floor(xpOf(s,q))}`).join(', ')} ${OWN_UI.xp?'▴':'▾'}</button>${OWN_UI.xp?`<div class="card" style="margin-top:6px;background:var(--panel2)"><p class="small muted">Опыт открывает приёмы — готовые решения, которые можно вложить в свой узел на шаге 3 (число в скобках — сколько опыта нужно для следующего). Копится выпуском машин, гонками, своими разработками и доводками, работами авиацеха; предел направления — 100. На цену и срок работ опыт не влияет.</p>${xpRowsHTML(s)}</div>`:''}`;
  const head=`<div class="row"><h2>Своя разработка</h2>${X}</div><p class="small muted" style="margin-top:6px">Узел, которого нет у поставщиков. Чем дальше он от того, что умеет история, тем дороже и рискованнее.</p>${xp}`;
  const fromMd=OWN_UI.md!=null?(s.models||[]).find(m=>m.id===OWN_UI.md):null;
  if(!k){ownDraft=null;OWN_UI.pick=false;
    return openSheet(`${head}<div class="label" style="margin-top:14px">Шаг 1. Тип узла${fromMd?` — для «${esc(fromMd.name)}»`:''}</div>${ownTypeTiles(s)}${ownMineHTML(s)}`);}
  if(!ownDraft||ownDraft.k!==k||ownDraft.moto!==!!moto){ownDraftInit(s,k,moto,fromMd&&!!isMoto(fromMd)===!!moto?fromMd[k]:null);OWN_UI.pick=false;OWN_UI.all=false;}
  const d=ownDraft,bx=d.base?byId(OWN_CAT[k].arr(),d.base):null;
  const bo=ownGet(s,d.base),into=bo&&d.into?bo:null;if(into)d.tech=d.tech.filter(t=>!(into.tech||[]).includes(t));const P=d.base?ownPreview(s,d):null;
  const techs=OWN_TECH.filter(t=>techShow83(s,t,k,bx)),chip=(on,act,attrs,txt,dis)=>`<button class="chip${on?' on':''}" data-act="${act}" ${attrs} ${dis?'disabled':''}>${txt}</button>`;
  const step1=`<div class="row" style="margin-top:12px"><span class="small"><b>Шаг 1.</b> ${d.moto?'🏍 ':''}${OWN_CAT[k].n}</span><button class="btn sm" data-act="ownOpen">Другой тип</button></div>`;
  const step2=OWN_UI.pick||!bx?`<div class="label" style="margin-top:12px">Шаг 2. Какой узел берём за основу</div>${ownBaseRows(s,k,d.moto,d)}`
    :`<div class="row" style="margin-top:8px"><span class="small"><b>Шаг 2.</b> ${bx.own?'🧪 ':''}${esc(bx.name)}${upgL(bx.id)?' ★'+upgL(bx.id):''} <span class="muted">· ${ownNums(k,bx)}</span></span><button class="btn sm" data-act="ownPick">Другой узел</button></div>`;
  if(!bx)return openSheet(`${head}${step1}${step2}<p class="small muted" style="margin-top:12px">Шаг 3 — что делаем с узлом — откроется, когда выберете основу.</p>`);
  openSheet(`${head}${step1}${step2}
    <div class="label" style="margin-top:12px">Шаг 3. Что делаем</div>
    ${bo?`<div class="chips" id="owninto">${chip(!!d.into,'ownInto','data-v="1"','Доработать этот узел<small>тот же узел: имя, патент и машины остаются</small>')}${chip(!d.into,'ownInto','data-v="0"','Новый узел на его основе<small>отдельное имя и отдельный патент</small>')}</div>`:''}
    <p class="small muted" style="margin-top:6px">Приёмы из опыта — один или два (второй даёт меньше):</p>
    ${techs.length?`<div class="chips">${techs.map(t=>{const used=!!(into&&(into.tech||[]).includes(t.id)),ok=xpTechOk(s,t)&&!used,on=d.tech.includes(t.id)&&!used;return `<button class="chip${on?' on':''}" data-act="ownTech" data-id="${t.id}" ${ok?'':'disabled'}>${esc(t.n)}<small>${used?'уже применён к этому узлу':ok?esc(t.d)+(t.yh>s.y?` · в истории — ${t.yh} год`:''):`нужен опыт: ${XP_AREA[t.a].n.toLowerCase()} ${Math.floor(xpOf(s,t.a))} из ${t.xp}`}</small></button>`;}).join('')}</div>`:'<p class="small muted" style="margin-top:4px">Для этого узла приёмов из опыта нет — только цель.</p>'}
    <p class="small muted" style="margin-top:6px">Цель:</p><div class="chips">${Object.keys(OWN_GOAL).filter(g=>ownGoalOk(g,k)).map(g=>{const N=goalNow83(s,d,g);return chip(d.goal===g,'ownGoal',`data-g="${g}"`,ownGoalName(g,k)+(N.t?'<small>'+esc(N.t)+'</small>':''),N.off&&d.goal!==g);}).join('')}</div>
    <div class="chips">${[1,2,3].map(n=>chip(d.gl===n,'ownGl',`data-n="${n}"`,['Шаг','Два шага','Три шага'][n-1])).join('')}<span class="small muted" style="align-self:center">каждый следующий шаг даёт меньше и стоит дольше</span></div>
    ${into?`<p class="small" style="margin-top:12px">Узел: <b>${esc(into.name)}</b> — доводка №${into.rev||1}. Название не меняется.</p>`:`<label class="label" for="ownname" style="display:block;margin-top:12px">Название</label><input type="text" id="ownname" value="${esc(d.name||ownNextName(s,k))}" maxlength="40" style="margin-top:6px">`}
    <div class="card" style="margin-top:12px;background:var(--panel2)"><div class="label">Что получится</div>${ownPreviewHTML(s,P)}${ownGain83(s,P,d)}</div>
    ${P&&P.why?`<p class="small warn" style="margin-top:8px">${esc(P.why)}.</p>`:''}
    <button class="btn primary block" style="margin-top:12px" data-act="ownStart" ${!P||P.why?'disabled':''}>${into?'Доработать':'Начать'} · ${P?money(P.cost):''}</button>`);}
let aeDraft=null;
function openAengRefine(){const s=G,d=aeDraft,o=aeIntoOf(s,d);if(!o){aeDraft=null;openOwn();return;}const P=aePreview(s,d),x=P&&P.x;
  const chip=(on,act,attrs,txt)=>`<button class="chip${on?' on':''}" data-act="${act}" ${attrs}>${txt}</button>`,num=(a,b,f,up)=>`<td class="num muted">${f(a)}</td><td class="num ${a===b?'':(b>a)===up?'good':'bad'}"><b>${f(b)}</b></td>`,f0=v=>fmtN(v),f2=v=>v.toFixed(2).replace('.',',');
  openSheet(`<div class="row"><h2>✈ Доводка авиамотора</h2>${X}</div>
    <p class="small" style="margin-top:6px">Мотор: <b>${esc(o.name)}</b>${o.rev>1?` — доводка №${o.rev-1}`:''}. Мотор тот же: название, патент, продажи и ваши аэропланы остаются, меняются числа — сразу во всех аэропланах с этим мотором.</p>
    <div class="label" style="margin-top:12px">Цель</div><div class="chips">${Object.keys(AE_GOAL).map(g=>chip(d.goal===g,'aeGoal',`data-g="${g}"`,AE_GOAL[g].n)).join('')}</div>
    <div class="chips">${[1,2,3].map(n=>chip(d.gl===n,'aeGl',`data-n="${n}"`,['Шаг','Два шага','Три шага'][n-1])).join('')}</div>
    ${x?`<div class="card" style="margin-top:12px;background:var(--panel2)"><div class="label">Что получится</div>
      <table class="pl" style="margin-top:8px"><tr><th></th><th class="n">сейчас</th><th class="n">станет</th></tr>
      <tr><td>мощность, л.с.</td>${num(o.hp,x.hp,f0,true)}</tr><tr><td>вес, кг</td>${num(o.kg,x.kg,f0,false)}</tr>
      <tr><td>л.с. на кг</td>${num(o.hp/o.kg,x.hp/x.kg,f2,true)}</tr><tr><td>надёжность</td>${num(o.rel,x.rel,f2,true)}</tr>
      <tr><td>цена мотора</td>${num(P.bestPrice,P.price,v=>money(v),false)}</tr></table>
      <p class="small" style="margin-top:8px">Год по истории: <b class="num">${x.yh}</b>${P.yrs>0?` <span class="warn">· на ${P.yrs} ${plural(P.yrs,'год','года','лет')} раньше: проект дороже в ${aheadCostK(P.yrs).toFixed(1).replace('.',',')} раза</span>`:' <span class="muted">· не опережает историю</span>'}</p>
      <p class="small muted" style="margin-top:4px">Срок ~${P.months} мес. · риск доработки ${Math.round(P.rework*100)}% · доводка вдвое короче и дешевле нового мотора</p></div>`:''}
    ${P&&P.why?`<p class="small warn" style="margin-top:8px">${esc(P.why)}.</p>`:''}
    <button class="btn primary block" style="margin-top:12px" data-act="aeStart" ${!P||P.why?'disabled':''}>Доработать · ${P?money(P.cost):''}</button>`);}
function openAeng(){const s=G;ownEnsure(s);if(aeDraft&&aeDraft.into){openAengRefine();return;}if(!aeDraft){const ks=Object.keys(AE_TYPE).filter(k=>aeTypeOk(s,k));aeDraft={type:ks[ks.length-1]||'inline',goal:'power',gl:1,name:''};}const d=aeDraft,P=aePreview(s,d),x=P&&P.x,b=P&&P.best;
  const chip=(on,act,attrs,txt,dis)=>`<button class="chip${on?' on':''}" data-act="${act}" ${attrs} ${dis?'disabled':''}>${txt}</button>`,C=x?aeSaleCalc(s,{...x,made:{y:s.y-2,m:s.m}}):null;
  openSheet(`<div class="row"><h2>✈ Свой авиамотор</h2>${X}</div>
    <p class="small muted" style="margin-top:6px">Основа — ваш самый сильный мотор: ${esc(P&&P.base?P.base.name:'—')}${P&&P.base&&upgL(P.base.id)?' ★'+upgL(P.base.id):''}. Чем больше опыта в моторах и сплавах, тем легче и надёжнее выйдет авиамотор.</p>
    <div class="label" style="margin-top:12px">Тип</div>${Object.keys(AE_TYPE).map(k=>{const T1=AE_TYPE[k],ok=aeTypeOk(s,k);return `<button class="race-item${ok?'':' off'}" data-act="aeType" data-k="${k}" ${ok?'':'disabled'} style="display:block;width:100%;text-align:left"><span class="mo">${d.type===k?'<b class="good">● выбран</b> · ':''}${ok?'доступен':`с ${T1.y} года или с опытом «Моторы» ${T1.xp+20}`}</span><h3 style="margin-top:2px">${esc(T1.n)}</h3><p class="small muted">${esc(T1.h)}</p></button>`;}).join('')}
    <div class="label" style="margin-top:12px">Цель</div><div class="chips">${Object.keys(AE_GOAL).map(g=>chip(d.goal===g,'aeGoal',`data-g="${g}"`,AE_GOAL[g].n)).join('')}</div>
    <div class="chips">${[1,2,3].map(n=>chip(d.gl===n,'aeGl',`data-n="${n}"`,['Шаг','Два шага','Три шага'][n-1])).join('')}</div>
    <label class="label" for="aename" style="display:block;margin-top:12px">Название</label><input type="text" id="aename" value="${esc(d.name||(x?`${s.company}, ${x.hp} л.с.`:''))}" maxlength="40" style="margin-top:6px">
    ${x?`<div class="card" style="margin-top:12px;background:var(--panel2)"><div class="label">Что получится</div>
      <table class="pl" style="margin-top:8px"><tr><th></th><th class="n">свой</th><th class="n">${b?esc(b.name.split(',')[0]):'—'}</th></tr>
      <tr><td>мощность, л.с.</td><td class="num"><b>${x.hp}</b></td><td class="num muted">${b?b.hp:'—'}</td></tr><tr><td>вес, кг</td><td class="num"><b>${x.kg}</b></td><td class="num muted">${b?b.kg:'—'}</td></tr>
      <tr><td>л.с. на кг</td><td class="num ${b&&x.hp/x.kg>b.hp/b.kg?'good':'bad'}"><b>${(x.hp/x.kg).toFixed(2).replace('.',',')}</b></td><td class="num muted">${b?(b.hp/b.kg).toFixed(2).replace('.',','):'—'}</td></tr>
      <tr><td>надёжность</td><td class="num ${b&&x.rel>=b.rel?'good':'bad'}"><b>${x.rel.toFixed(2).replace('.',',')}</b></td><td class="num muted">${b?(b.rel||0.7).toFixed(2).replace('.',','):'—'}</td></tr>
      <tr><td>цена мотора</td><td class="num ${P.price<P.bestPrice?'good':'bad'}"><b>${money(P.price)}</b></td><td class="num muted">${b?money(P.bestPrice):'—'}</td></tr></table>
      <p class="small" style="margin-top:8px">Год по истории: <b class="num">${x.yh}</b>${P.yrs>0?` <span class="warn">· на ${P.yrs} ${plural(P.yrs,'год','года','лет')} раньше: проект дороже в ${aheadCostK(P.yrs).toFixed(1).replace('.',',')} раза</span>`:' <span class="muted">· не опережает историю</span>'}</p>
      <p class="small muted" style="margin-top:4px">Срок ~${P.months} мес. · риск доработки ${Math.round(P.rework*100)}%${C?` · продажа авиазаводам: около ${fmtN(Math.round(C.dem))} в месяц по ${money(C.price)}, с мотора ${money(C.price-C.cost)}`:''}</p></div>`:''}
    ${P&&P.why?`<p class="small warn" style="margin-top:8px">${esc(P.why)}.</p>`:''}
    <button class="btn primary block" style="margin-top:12px" data-act="aeStart" ${!P||P.why?'disabled':''}>Начать · ${P?money(P.cost):''}</button>`);}
function ownSuitLine(s,x){const O=(s.legal&&s.legal.own)||[],t=mi(s);return O.filter(o=>o.k==='suit'&&o.id===x.id&&o.until>t).map(o=>{const F=s.firms&&s.firms[o.f];return ` · ⚖️ иск${F?' к '+esc(firmName(s,F)):''}: суд через ${o.until-t} мес., ${o.sure?'дело бесспорное':'шансы '+Math.round((o.p||0)*100)+' %'}`;}).join('');}
// 0.60, правки 28.11: история доводок — одной строкой («5 доводок, 1924–1927: 3 — дешевле, 2 — мощнее») вместо абзаца повторов
function ownArtShort(t){const re=/\s*Доводка (\d{4}) года(?: \([^)]*\))?: цель — ([^.]+)\./g,L=[];let m;while((m=re.exec(t)))L.push({y:+m[1],g:m[2].trim()});if(L.length<2)return t;
  const C={},y0=Math.min(...L.map(o=>o.y)),y1=Math.max(...L.map(o=>o.y));L.forEach(o=>{C[o.g]=(C[o.g]||0)+1;});
  return t.replace(re,'').trim()+` ${L.length} ${plural(L.length,'доводка','доводки','доводок')}${y0===y1?` (${y0})`:` (${y0}–${y1})`}: ${Object.entries(C).sort((a,b)=>b[1]-a[1]).map(([g,n])=>`${n} — ${g}`).join(', ')}.`;}
// кто какую версию перенял: доводки после копии к сопернику не переходят (слово автора: «копируют именно ту версию, которую скопировали»)
function ownCopiesTxt(s,x){const K=Object.keys(x.cp||{});if(!K.length)return '';const L=K.map(k=>{const F=s.firms&&s.firms[k],v=x.cpv&&x.cpv[k];return (F?esc(firmName(s,F)):'соперник')+(v?` — вер. ${v}`:'');});
  return L.length<=3?L.join(', '):L.slice(0,3).join(', ')+` и ещё ${L.length-3}`;}
function ownItemHTML(s,x){const ae=x.k==='ae',pat=ownPatOn(s,x),cp=x.cp?Object.keys(x.cp).length:0,lb=pat&&x.ser!=null?ownLicBuyer(s,x):null,busy=!ae&&ownIntoBusy(s,x.id);
  return `<div class="race-item"><div class="row"><div><span class="mo">${ae?'✈ авиамотор':esc(OWN_CAT[x.k].n)} · ${x.made?x.made.y:''}${x.rev>1?' · версия '+x.rev+' ('+x.revY+')':' · версия 1'}${!ae&&upgL(x.id)?' · ★'+upgL(x.id):''} · год по истории ${x.yh}${pat?' · <b class="good">патент до '+(1895+Math.floor(x.pat.until/12))+'</b>':''}${cp?` · скопировали: ${ownCopiesTxt(s,x)}`:''}${ownSuitLine(s,x)}</span><h3 style="margin-top:2px">${esc(x.name)} <small class="muted" style="font-weight:400">вер. ${x.rev||1}</small></h3></div>${pat?(lb?`<button class="btn sm" data-act="ownLic" data-id="${x.id}">Лицензия: ${esc(firmName(s,lb.F))} · ${money(ownLicFee(s,lb.F,x))}/мес.</button>`:''):`<button class="btn sm" data-act="ownPat" data-id="${x.id}" ${noPay(s,ownPatCost(s))?'disabled':''} ${crAttr(s,ownPatCost(s))}>Патент · ${money(ownPatCost(s))}</button>`}</div>
    <p class="small muted" style="margin-top:4px">${ae?`${x.hp} л.с., ${x.kg} кг · продано авиазаводам ${fmtN(x.sold||0)}${x.lastDem!=null?` · спрос ${fmtN(Math.round(x.lastDem))} в месяц`:''} <button class="link" data-act="aeSale" data-id="${x.id}">${x.sale?'не продавать на сторону':'продавать авиазаводам'}</button>`:esc(ownArtShort(String(x.art||x.note||'').replace(/л\.с\.\./g,'л.с.')))}</p>${ae?`<div class="row" style="margin-top:6px;gap:8px;justify-content:flex-start"><button class="btn sm" data-act="aeRefine" data-id="${x.id}" ${aeIntoBusy(s,x.id)?'disabled':''}>${aeIntoBusy(s,x.id)?'Дорабатывается…':'Доработать'}</button><span class="small muted">тот же мотор станет лучше во всех ваших аэропланах</span></div>`:`<div class="row" style="margin-top:6px;gap:8px;justify-content:flex-start"><button class="btn sm" data-act="ownRefine" data-id="${x.id}" ${busy?'disabled':''}>${busy?'Дорабатывается…':'Доработать'}</button><span class="small muted">${x.ser==null?'ещё не в серии — можно довести до выпуска':'тот же узел станет лучше во всех ваших машинах'}</span></div>`}</div>`;}
// «Как посчитано» и карточка модели: что свой узел дал против своей основы
function ownGain(md,s,x){const b=byId(OWN_CAT[x.k].arr(),x.base);if(!b)return null;const m0={...md,[x.k]:b.id};let S1=1,S0=1;try{S1=classCompare(md,s,s.country).S;S0=classCompare(m0,s,s.country).S;}catch(_){return null;}return {b,dS:S1/Math.max(1e-6,S0),dC:unitCost(md,s)-unitCost(m0,s),op:overpower(m0)&&!overpower(md)};}
function ownXpHTML(md,s){if(!md||!s||!(s.custom||[]).length)return '';const L=(s.custom||[]).filter(x=>md[x.k]===x.id).map(x=>({x,G:ownGain(md,s,x)})).filter(o=>o.G);if(!L.length)return '';
  return `<p class="xp-w" style="margin-top:8px">${L.map(o=>`🧪 Свой узел «${esc(o.x.name)}» вместо покупного «${esc(o.G.b.name)}»: ${Math.abs(o.G.dS-1)<0.0005?'покупатель разницы не видит':`покупатель ценит машину <b class="${o.G.dS>1.002?'good':o.G.dS<0.998?'bad':''}">на ${Math.abs((o.G.dS-1)*100).toFixed(1).replace('.',',')}% ${o.G.dS>=1?'выше':'ниже'}</b>`}, заводу она обходится ${Math.abs(o.G.dC)<0.5?'во столько же':`<b class="${o.G.dC<-0.5?'good':'bad'}">на ${money(Math.abs(Math.round(o.G.dC)))} ${o.G.dC>0?'дороже':'дешевле'}</b>`}.${o.G.op?' <span class="muted">Основа не держит мотор этой машины — поэтому разница так велика.</span>':''}`).join('<br>')}</p>`;}
function ownModelLine(md,s){const h=ownXpHTML(md,s);/* 0.60, правки 28.11: вход в свою разработку из карточки модели */
  const btn=s.rd&&(md.status==='prod'||md.status==='dev')?`<p class="small" style="margin-top:6px"><button class="btn sm" data-act="ownFromMd" data-id="${md.id}">🧪 Улучшить узел этой модели</button></p>`:'';
  return (h?h.replace('class="xp-w"','class="small"'):'')+btn;}
function aePLRow(L){const R=L&&L.ae;if(!R||!(R.n||R.licN||R.fix))return '';return `<tr><td>Авиамоторы: ${R.n?`продано ${fmtN(R.n)}`:''}${R.n&&R.licN?', ':''}${R.licN?`по заказу министерства ${fmtN(R.licN)}`:''}</td><td class="n">${money(Math.round(R.rev+R.licRev))}</td></tr><tr><td>Себестоимость авиамоторов и испытательная станция</td><td class="n">−${money(Math.round(R.cost+R.licCost+(R.fix||0)))}</td></tr>`;}
