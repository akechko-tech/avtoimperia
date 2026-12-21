/* ===== 0.82 · 3D (82.33): машина сценария — именная машина, а не автоподбор =====
   Слово автора 20 декабря (снимок газеты «чемпион мира среди марок»): «Совсем не похоже на GT40». legRaceDesign подбирал «GT40» из
   серийных деталей апреля 1964 года: рама тяжёлого грузовика и «Спортивный родстер» 1948 года. Теперь у гоночной машины сценария —
   свой паспорт (RCAR82): узлы заводской гоночной программы (свои узлы марки в s.custom — своими машинами и только у неё) и облик
   (md.look82 → 46n1-gtrace82.js, 46n2-gt82.js). К своему году выходит следующая машина программы (Mk II — к «Дайтоне» 1966 года).
   У серийных машин сценариев с историческим именем («275 GTB», «Жигули») узлы прежние (по ним сценарии выверены), облик — свой.
   Числа — общеизвестные паспортные данные машин, мощность и вес — округлённо (оценка: гоночные паспорта расходятся). */

/* ---------- облик модели: md.look82 — ключ облика, md.l82b — кузов, при котором он верен (сменили кузов — облик уходит) ---------- */
// b, style — чьей формой рисовать, если кузов модели другой (ВАЗ-2101 собирается на «лёгком несущем кузове», а рисуется седаном)
const LOOK82={sc_vaz2101:{lg:'fiat_124',b:'b70',style:'sedan'},sc_vw45:{b:'b30',style:'sedan'}};
if(typeof LEGEND_LOOK80!=='undefined')LEGEND_LOOK80.sc_vw45={y:1945,len:4070,wid:1540,hgt:1500,wb:2400};
if(typeof LEGEND_TRAITS81!=='undefined'){LEGEND_TRAITS81.sc_vw45={b:'fastback',d:'2',e:'rear',dr:'rwd',f:'separate',g:'none',l:'2round',fi:'none',r:'fast',c:'low',t2:'0',tl:'small',tr:'none',bu:'blade',w:'hubcap',ok:1};
  // фары по снимкам: у 350 GT — овальные в крыльях, у GT40 — под прозрачным колпаком (в паспорте стояло «поднимающиеся»)
  if(LEGEND_TRAITS81.lb_350)LEGEND_TRAITS81.lb_350.l='2round';if(LEGEND_TRAITS81.fd_gt40)LEGEND_TRAITS81.fd_gt40.l='covered';}
// легенды, добавленные после сборки LEGEND_BY (Mini 1959 года): без записи терялись и облик, и свойства легенды
Object.values(LEGENDS).flat().forEach(L=>{if(L&&L.id&&!LEGEND_BY[L.id]){L.d.t=L.d.t||KIND_TRIM[L.kind];LEGEND_BY[L.id]=L;}});
if(typeof LEGEND_LOOK80!=='undefined'&&LEGEND_LOOK80.au_mini&&!LEGEND_LOOK80.au_mini59)LEGEND_LOOK80.au_mini59=Object.assign({},LEGEND_LOOK80.au_mini,{y:1959,ph:0});
if(typeof LEGEND_TRAITS81!=='undefined'&&LEGEND_TRAITS81.au_mini&&!LEGEND_TRAITS81.au_mini59)LEGEND_TRAITS81.au_mini59=Object.assign({},LEGEND_TRAITS81.au_mini,{t2:'0'});
function look82Of(md){return md&&md.look82&&(!md.l82b||md.l82b===md.b)?md.look82:'';}
{const f0=legendLookOf;legendLookOf=function(md,p){return look82Of(md)||f0(md,p);};}
// гоночная подготовка (1 и 2) не снимает с машины её кузов: у купе с паспортом облика — тот же кузов с номером (350 GT в гонке был родстером)
{const f0=modelSpec;modelSpec=function(md,prep,y,o){const r=f0.apply(this,arguments);try{
    if(prep&&prep!==3&&!r.lg&&r.style!=='moto'&&!/^gp/.test(r.style)&&!parts(md).b.truck){const lg=legendLookOf(md);if(lg&&(y>=1946||look82Of(md))){r.lg=lg;r.bs='';r.key+='|lg'+lg;}}
    const Q=r.lg&&LOOK82[r.lg];if(Q){r.key+='|l82'+r.lg;if(Q.b)r.b=Q.b;if(Q.style)r.style=Q.style;if(Q.lg)r.lg=Q.lg;}
  }catch(e){errQuiet(e);}return r;};}

/* ---------- гоночные машины программ «Форд против Феррари» ---------- */
// own — свои узлы: base — от какого узла каталога (сведения о виде и мерках), остальное — свои числа; look, paint — облик
const RPART82={
  ford_b:{k:'b',base:'b73',name:'Среднемоторное гоночное купе',y:1964,q:60,c:2600,kg:240,cd:0.52,cg:0.46,cx:2.2,comf:0.8,note:'Гоночное купе высотой около метра (1964): мотор за сиденьями, двери врезаны в крышу, корпус из стеклопластика'},
  ford_c:{k:'c',base:'c18',name:'Стальной монокок со средним мотором',y:1964,max:560,q:80,c:1900,kg:190,wb:2.41,cx:2.0,note:'Гоночный монокок из листовой стали (1964): баки — в порогах, мотор — между кабиной и задней осью'},
  ford_e64:{k:'e',base:'e30',name:'Гоночный V8 4,2 л, 350 л.с.',y:1964,hp:350,q:92,c:2400,kg:180,rel:0.8,fuel:2.1,cx:1.8,note:'Гоночный V8 с алюминиевым блоком (1964): четыре карбюратора, сухой картер; в 1964 и 1965 годах коробка и прокладки не держали сутки'},
  ford_e66:{k:'e',base:'e30',name:'Гоночный V8 7 л, 485 л.с.',y:1966,hp:485,q:98,c:3000,kg:275,rel:0.9,fuel:2.9,cx:1.9,note:'Семилитровый V8 (1965–1966): большой мотор работает вполсилы — и держит 24 часа'},
  ford_e67:{k:'e',base:'e30',name:'Гоночный V8 7 л, 500 л.с.',y:1967,hp:500,q:100,c:3200,kg:265,rel:0.92,fuel:2.9,cx:1.9,note:'Семилитровый V8 1967 года: два четырёхкамерных карбюратора, лёгкие головки'},
  ford_b67:{k:'b',base:'b73',name:'Гоночное купе с сотовым монококом',y:1967,q:72,c:3400,kg:130,cd:0.47,cg:0.45,cx:2.4,comf:0.8,note:'Корпус 1967 года: алюминиевые соты вместо стали, длинный хвост'},
  fer_b:{k:'b',base:'b35',name:'Открытый гоночный прототип',y:1963,q:56,c:2400,kg:110,cd:0.6,cg:0.44,cx:2.0,comf:0.6,mid82:1,note:'Открытый прототип (1963): алюминиевый кузов, дуга безопасности с обтекателем, мотор за спиной'},
  fer_b66:{k:'b',base:'b73',name:'Закрытый гоночный прототип',y:1966,q:66,c:3000,kg:120,cd:0.5,cg:0.44,cx:2.2,comf:0.7,note:'Закрытый прототип 1966 года: низкая кабина-«капля», круглые крылья'},
  fer_c:{k:'c',base:'c18',name:'Трубчатая рама со средним мотором',y:1963,max:520,q:82,c:1800,kg:135,wb:2.4,cx:1.9,note:'Лёгкая рама из стальных труб с приваренными панелями (1963)'},
  fer_e64:{k:'e',base:'e34',name:'Гоночный V12 3,3 л, 320 л.с.',y:1963,hp:320,q:100,c:2600,kg:175,rel:0.89,fuel:2.1,cx:2.2,note:'V12 с шестью двойными карбюраторами (1963–1964): побеждал в Ле-Мане'},
  fer_e65:{k:'e',base:'e34',name:'Гоночный V12 4 л, 410 л.с.',y:1965,hp:410,q:104,c:2900,kg:185,rel:0.86,fuel:2.4,cx:2.3,note:'Четырёхлитровый V12 (1965): два распредвала в каждой головке'},
  fer_e66:{k:'e',base:'e34',name:'Гоночный V12 4 л с впрыском, 420 л.с.',y:1966,hp:420,q:106,c:3100,kg:185,rel:0.86,fuel:2.4,cx:2.4,note:'V12 1966 года: впрыск вместо карбюраторов'},
  fer_e67:{k:'e',base:'e34',name:'Гоночный V12 4 л, три клапана, 450 л.с.',y:1967,hp:450,q:110,c:3300,kg:185,rel:0.88,fuel:2.4,cx:2.4,note:'V12 1967 года: три клапана на цилиндр'}};
// d — узлы: '@ключ' — свой узел из RPART82; y, m — когда машина выходит (первая — на старте сценария)
const RCAR82={
  gt40:[{name:'GT40',look:'sc_gt40_64',paint:'#1d3f8f',y:1964,m:3,d:{e:'@ford_e64',g:'g10',c:'@ford_c',k:'k8',b:'@ford_b',w:'w12',t:'t3'}},
    {name:'GT40 Mk II',look:'sc_gt40_66',paint:'#17191d',y:1966,m:0,d:{e:'@ford_e66',g:'g10',c:'@ford_c',k:'k9',b:'@ford_b',w:'w12',t:'t3'},t:'Гоночный отдел построил «GT40 Mk II»: семилитровый мотор вместо 4,2-литрового, усиленная коробка, шире шины. К «24 часам Дайтоны» — готова.'},
    {name:'GT40 Mk IV',look:'sc_gt40_67',paint:'#a3161c',y:1967,m:3,d:{e:'@ford_e67',g:'g10',c:'@ford_c',k:'k9',b:'@ford_b67',w:'w12',t:'t3'},t:'Гоночный отдел построил «GT40 Mk IV»: корпус из алюминиевых сот, длинный хвост. К Ле-Ману 1967 года — готова.'}],
  fer64:[{name:'275 P',look:'sc_275p',paint:'#b8161a',y:1964,m:3,d:{e:'@fer_e64',g:'g10',c:'@fer_c',k:'k8',b:'@fer_b',w:'w12',t:'t3'}},
    {name:'330 P2',look:'sc_330p2',paint:'#b8161a',y:1965,m:3,d:{e:'@fer_e65',g:'g10',c:'@fer_c',k:'k8',b:'@fer_b',w:'w12',t:'t3'},t:'Гоночный отдел построил «330 P2»: четырёхлитровый V12 с двумя распредвалами в головке.'},
    {name:'330 P3',look:'sc_330p3',paint:'#b8161a',y:1966,m:2,d:{e:'@fer_e66',g:'g10',c:'@fer_c',k:'k9',b:'@fer_b66',w:'w12',t:'t3'},t:'Гоночный отдел построил «330 P3»: закрытый кузов, впрыск вместо карбюраторов.'},
    {name:'330 P4',look:'sc_330p4',paint:'#b8161a',y:1967,m:0,d:{e:'@fer_e67',g:'g10',c:'@fer_c',k:'k9',b:'@fer_b66',w:'w12',t:'t3'},t:'Гоночный отдел построил «330 P4»: три клапана на цилиндр, 450 л. с. К «24 часам Дайтоны» — готова.'}]};
function rpart82(s,key){const P=RPART82[key];s.custom=s.custom||[];const id='xr82_'+key;if(s.custom.some(x=>x.id===id))return id;
  const x0=byId(OWN_CAT[P.k].arr(),P.base);if(!x0)return null;const x={...x0};['note','wiki','art','pat','ser','cp','made','mid82'].forEach(f=>delete x[f]);
  Object.assign(x,P,{id,own:1,yh:P.y,tech:[],goal:'power',gl:1,made:{y:P.y,m:0},race82:1});delete x.mid82;x.art=P.note+' Построено для гоночной команды: в серийной машине — дорого.';
  s.custom.push(x);ownSync(s);if(s.rd&&s.rd.upg)s.rd.upg[id]=0;return id;}
function rcar82Design(s,C){const d={};for(const k in C.d){const v=C.d[k];d[k]=v[0]==='@'?rpart82(s,v.slice(1)):v;if(!d[k])return null;}return d;}
function rcar82Add(s,C){const d=rcar82Design(s,C);if(!d)return null;const m=legRaceCarAdd(s,d,C.name);m.paint=C.paint||m.paint;m.look82=C.look;m.l82b=m.b;m.rc82=C.look;m.eq=[];
  // цена — по себестоимости штучной сборки, а не по классу: гоночная машина — не серийный товар
  try{m.vol=2;m.price=Math.max(m.price,Math.round(unitCost(m,s)*1.35/100)*100);}catch(e){errQuiet(e);}return m;}
function rcar82List(s){return s&&s.leg&&RCAR82[s.leg.id]||null;}
{const f0=legRaceStart;legRaceStart=function(s,L){const C=L&&RCAR82[L.id];if(!C)return f0.apply(this,arguments);
  const R=L.race;try{L.race=Object.assign({},R,{car:null});f0.apply(this,arguments);}finally{L.race=R;}
  if(!rcar82Add(s,C[0]))legRaceCarAdd(s,legRaceDesign(s),R.car);};}
// следующая машина программы — в свой месяц, пока сценарий идёт; прежняя остаётся в выпуске, гоночный отдел сам берёт лучшую
function rcar82Month(s){const L=rcar82List(s);if(!L||s.leg.done)return;const t=s.y*12+s.m;
  for(const C of L.slice(1)){if(t<C.y*12+C.m||(s.models||[]).some(m=>m.rc82===C.look)||(s.rc82||[]).includes(C.look))continue;
    (s.rc82=s.rc82||[]).push(C.look);const old=(s.models||[]).filter(m=>m.legRace&&m.status==='prod');const m=rcar82Add(s,C);if(m){old.forEach(q=>{if(q.rc82)q.plan='auto';});addLog(C.t,'good');}}}
{const f0=leg80Month;leg80Month=function(s){const r=f0.apply(this,arguments);try{rcar82Month(s);}catch(e){errQuiet(e);}return r;};}

/* ---------- серийные машины сценариев с историческим именем: облик ---------- */
const SLOOK82={gt40:{'Mustang':'fd_mustang'},vaz66:{'ВАЗ-2101 «Жигули»':'sc_vaz2101'},vw45:{'Тип 1':'sc_vw45'},
  ford21:{'Improved Model T':'ford_t'},fer63:{'250 GT Lusso':'sc_lusso','275 GTB':'sc_275gtb','275 GTB/4':'sc_275gtb','365 GTC/4':'sc_365gtc4'},
  fer64:{'275 GTB':'sc_275gtb','330 GTC':'sc_330gtc','275 GTB/4':'sc_275gtb'}};
const FERPAINT82='#b8161a';const SPAINT82={'Mustang':'#a8231f'};// чёрный по умолчанию на снимке газеты сливается: первые годы «пони-кара» — яркие краски
function slook82(s){const T=s&&s.leg&&SLOOK82[s.leg.id];if(!T)return;for(const m of s.models||[]){const k=T[m.name];if(!k||m.look82&&m.l82b===m.b)continue;if(isTruck(m)||isMoto(m))continue;m.look82=k;m.l82b=m.b;if(SPAINT82[m.name]&&!m.p82&&(!m.paint||m.paint==='#1b1d22')){m.p82=1;m.paint=SPAINT82[m.name];}if(/^sc_(lusso|275|365)/.test(k)&&!m.p82){m.p82=1;m.paint=FERPAINT82;}}}
{const f0=legMake;legMake=function(){const s=f0.apply(this,arguments);try{slook82(G);}catch(e){errQuiet(e);}return s;};}
// модель «в разработке» получает узлы своего года в месяц выхода — кузов может смениться, имя и облик остаются
{const f0=leg81DevMonth;leg81DevMonth=function(s){const a=(s.models||[]).filter(m=>m.look82&&m.dev81&&!m.dev81ok);const r=f0.apply(this,arguments);try{a.forEach(m=>{if(m.dev81ok)m.l82b=m.b;});slook82(s);}catch(e){errQuiet(e);}return r;};}

/* ---------- старые партии: «GT40» и «275 P» из автоподбора получают свой паспорт ---------- */
function rcar82Migrate(s){const L=rcar82List(s);if(L&&!s.rc82m){s.rc82m=1;const m=(s.models||[]).find(q=>q.legRace&&!q.look82&&q.name===L[0].name);
    if(m){const d=rcar82Design(s,L[0]);if(d){Object.assign(m,d,{look82:L[0].look,rc82:L[0].look,paint:L[0].paint});m.l82b=m.b;addLog(`«${m.name}» — гоночная машина со средним мотором и своим кузовом (облик и узлы — по паспорту машины).`,'');}}}
  slook82(s);}
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{if(s)rcar82Migrate(s);}catch(e){errQuiet(e);}return s;};}
