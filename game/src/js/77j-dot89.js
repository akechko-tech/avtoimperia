/* ================= 0.89 (89.13): ЦВЕТНОЙ ЗНАЧОК МАШИНЫ — итоги, табло, список заявленных, таблицы сезона =================
   Цвет берётся из самой машины заезда (spec3 после mark88Car) и едет в строке итогов: r.col89 = [кузов, полоса, вид, ключ].
   Расчёт без заезда собирает такую же машину теми же функциями. Для таблиц сезона цвет последней гонки марки и гонщика — в s.col89
   (в старых сохранениях его нет: тогда цвет считается по марке и стране). Пояснение — по нажатию на значок. */
/* ---------- раскраски марок 1895–1914, у которых нашёлся источник; остальные — в цвете страны ---------- */
{const V='https://www.vanderbiltcupraces.com/',GB05='https://www.goldenera.fi/gb05.htm',I12=MK88W+'1912_Indianapolis_500',I13=MK88W+'1913_Indianapolis_500',add=a=>MARKS88.push(a);
[['Darracq',1904,1908,'#2a62b0','Синяя Darracq на Кубке Вандербильта 1906 года.',V+'cars/story/darracq_10_19061'],
 ['De Dietrich',1904,1905,'#74a9d8','Голубая De Dietrich Кубка Гордона Беннетта 1905 года.',GB05],
 ['De Dietrich',1906,1908,'#1f4e9c','На Гран-при Франции 1906 года машины Lorraine-Dietrich были синими.','https://www.goldenera.fi/gp0601.htm'],
 ['Brasier',1904,1905,'#74a9d8','Голубой Richard-Brasier — победитель Кубка Гордона Беннетта 1904 и 1905 годов.',GB05],
 ['Clément-Bayard',1904,1906,'#24589e','Синий Clément на Кубке Вандербильта 1904 года.','https://motorracinghistory.com/how-the-vanderbilt-cup-race-was-won-the-automobile-15-oct-1904'],
 ['Locomobile',1905,1905,'#a8231d','Красный Locomobile Кубка Гордона Беннетта 1905 года.',GB05],
 ['Locomobile',1906,1908,'#9da1a5;line/S .1 .12 #17181b','Серый Locomobile № 16 — победитель Кубка Вандербильта 1908 года.','https://www.thehenryford.org/collections-and-research/digital-collections/artifact/20463'],
 ['ALCO',1909,1911,'#17181b','Угольно-чёрный ALCO по прозвищу «Чёрный зверь».',V+'blog/article/why_the_alco_racer_is_called_the_black_beast'],
 ['Lozier',1910,1911,'#f4f3ee','Большой белый Lozier Ральфа Малфорда.',V+'races/story/1911_vanderbilt_cup_race'],
 ['Lozier',1912,1912,'#f4f3ee;line/S .14 .12 #b3171a','Бело-красный Lozier на «Индианаполис-500» 1912 года.',I12],
 /* 1907–1914: «Fiat» — то же написание марки, что в части гонок */
 ['Fiat',1907,1914,'#b3171a','С 1907 года итальянские машины стали красными.',MK88P],
 ['National',1912,1912,'#2456a8;line/T .5 .14 #f4f3ee','Сине-белый National — победитель «Индианаполис-500» 1912 года.',I12],
 ['Mercer',1912,1914,'#e8b91e','Жёлтые Mercer на «Индианаполис-500» 1912 и 1913 годов.',I12],
 ['Knox',1912,1912,'#f4f3ee;line/T .5 .14 #b3171a','Бело-красный Knox на «Индианаполис-500» 1912 года.',I12],
 ['Simplex',1912,1912,'#b3231d;line/T .5 .14 #f4f3ee','Красно-белый Simplex на «Индианаполис-500» 1912 года.',I12],
 ['Case',1912,1912,'#f4f3ee;line/T .5 .14 #b3171a','Бело-красный Case на «Индианаполис-500» 1912 года.',I12],
 ['Case',1913,1913,'#8c9196;line/T .5 .14 #b3171a','Серо-красный Case на «Индианаполис-500» 1913 года.',I13],
 ['Cutting',1912,1912,'#f4f3ee;line/T .5 .14 #b3171a','Бело-красный Cutting на «Индианаполис-500» 1912 года.',I12],
 ['Schacht',1912,1912,'#b3231d','Красный Schacht на «Индианаполис-500» 1912 года.',I12],
 ['Schacht',1913,1913,'#b3231d;line/T .5 .14 #f4f3ee','Красно-белый Schacht на «Индианаполис-500» 1913 года.',I13],
 ['White',1912,1912,'#f4f3ee','Белый White на «Индианаполис-500» 1912 года.',I12],
 ['Peugeot',1913,1914,'#1f4e9c;band/A .93 .09 #f4f3ee','Сине-белый Peugeot на «Индианаполис-500» 1913 года.',I13,'indy'],
 ['Sunbeam',1913,1913,'#8c9196','Серый Sunbeam на «Индианаполис-500» 1913 года.',I13,'indy'],
 ['Isotta Fraschini',1913,1913,'#b3171a;line/T .5 .14 #1f7a45','Красно-зелёная Isotta Fraschini на «Индианаполис-500» 1913 года.',I13,'indy'],
 ['Buick',1913,1913,'#d9701e;line/T .5 .14 #17181b','Оранжево-чёрный Buick на «Индианаполис-500» 1913 года.',I13],
 ['Duesenberg',1913,1913,'#8a6a42','Тёмно-песочная машина братьев Дюзенбергов (Mason) в 1913 году.',I13],
 ['Keeton',1913,1913,'#1f6a3a;line/T .5 .14 #f4f3ee','Зелёно-белый Keeton на «Индианаполис-500» 1913 года.',I13],
 ['Tulsa',1913,1913,'#b3231d;line/T .5 .14 #17181b','Красно-чёрная Tulsa на «Индианаполис-500» 1913 года.',I13],
 ['Pope-Hartford',1913,1913,'#8c9196','Серый Pope-Hartford на «Индианаполис-500» 1913 года.',I13],
 ['Руссо-Балт',1912,1912,'#7d8c78','Серо-зелёный «Руссо-Балт» Нагеля в ралли Монте-Карло 1912 года.','https://auto.ru/mag/article/russobalt-v-montekarlo-istoriya-v-osnovu-filma-bitva-motorov-s-yuroy-borisovym'],
 ['Руссо-Балт',1913,1914,'#2f5b38','Зелёный «Руссо-Балт» с обтекаемым кузовом — «Русский огурец».','http://uncle-vova.com/card/russo-balt-s24-60-variacija-4-gonochnyj-avtomobil-na-shassi-russo-balt-s24-30-serii-iii-9']].forEach(add);}
/* ---------- значок ---------- */
const D89_DARK=['#2b2320','#3a2a1c','#1f2b3a','#4a1f1a'];
const D89_NOTE={m:'Цвет вашей модели.',L:'Ваша раскраска.',y:'Частник на вашей машине: она в цвете вашей модели.',p:'Частник: машина своей окраски.',i:'Команда без одной страны — оранжевый цвет.',
  o:'Обычная тёмная краска: цвета стран в игре — с 1903 года.',u:'Эта марка ещё не выходила с вами на старт — цвет неизвестен.',x:'Цвет машины в этом заезде.'};
// «Цвет страны» — целой фразой на каждую страну
const D89_NAT={de:'Белый — цвет Германии.',fr:'Синий — цвет Франции.',uk:'Зелёный — цвет Великобритании.',us:'Белый с синим — цвета США.',it:'Красный — цвет Италии.',ru:'Белый — цвет России.',
  jp:'Белый с красным — цвета Японии.',se:'Синий с жёлтым — цвета Швеции.',cz:'Белый с синим и красным — цвета Чехословакии.',kr:'Белый с синим и красным — цвета Южной Кореи.',cn:'Красный — цвет Китая.',in:'Белый с шафрановым и зелёным — цвета Индии.'};
const d89Hex=c=>/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c||'')?c.toLowerCase():'';
const d89Rec=x=>{const [n,y]=String(x).split('|');return MARKS88.find(r=>r[0]===n&&r[1]===+y)||null;};
function d89Stripe(L,a){const f=T=>(L||[]).find(l=>T.includes(l.t)&&d89Hex(l.c)&&d89Hex(l.c)!==a),l=f(['line','band','diag','chk'])||f(['shp']);return l?d89Hex(l.c):'';}
// машина заезда → [кузов, полоса, вид, ключ]
function d89Of(c,rc){const S=c.spec3||{},a=d89Hex(S.color)||d89Hex(c.color)||d89Hex(c.md&&c.md.paint)||'#888888',acc=d89Hex(S.acc),l84=d89Hex(S.liv84&&S.liv84.c2);
  const b=d89Stripe(S.liv88,a)||(l84&&l84!==a?l84:'')||(acc&&acc!==a&&!/closed|sedan/.test(S.style||'')?acc:'')||a;
  const C=COUNTRIES[c.tc],nat=!!C&&a===C.race.toLowerCase(),M=c.mk88!==undefined&&MARKS88[c.mk88];let k='x',x='';
  if(M){k='h';x=M[0]+'|'+M[1];}
  else if(c.you||c.tm84){if(S.liv88||c.tm84||(c.md&&c.md.liv84))k='L';else if(nat){k='n';x=c.tc;}else k='m';}
  else if(c.pmy)k='y';else if(nat){k='n';x=c.tc;}else if(c.priv)k='p';else if(a==='#f28c00')k='i';else if(rc&&rc.y<1903&&D89_DARK.includes(a))k='o';
  return [a,b,k,x];}
function d89Note(t){const k=t[2],x=t[3];if(k==='h'){const r=d89Rec(x);if(r)return r[4];}if(k==='n'&&D89_NAT[x])return D89_NAT[x];return D89_NOTE[k]||D89_NOTE.x;}
function d89Tag(t,cls){if(!t)return '';const a=d89Hex(t[0])||'#888888',b=d89Hex(t[1])||a;
  return `<i class="d89${t[2]==='h'?' h89':''}${cls?' '+cls:''}" data-d89="${esc([a,b,t[2]||'x',t[3]||''].join('~'))}" style="background:linear-gradient(90deg,${a} 60%,${b} 60%)" role="button" aria-label="Цвет машины"></i>`;}
// табло гонки: значок прямо из машины заезда
function d89Car(o){try{if(!o.col89)o.col89=d89Of(o,R&&R.rc);return d89Tag(o.col89,'rb');}catch(e){errQuiet(e);return '<i></i>';}}
/* ---------- расчёт без заезда: та же машина, что собрал бы startRace ---------- */
function d89Pseudo(e,rc){const s=G;let c={spec3:{key:'',color:e.color},color:e.color};
  if(e.you||e.spec){const fdrv=e.drvId==='me'?(s.racer&&s.racer.id&&s.racer.id!=='custom'?s.racer.id:((PIONEERS[s.pioneer]||{}).drv||'')):e.drvId;
    const sp=modelSpec(e.md,e.prep,rc.y,{country:e.you&&!e.works?s.country:e.tc,num:e.num||7,drv:fdrv,me88:e.drvId==='me'});c={spec3:sp,color:e.color,style:sp.style};}
  Object.assign(c,{you:!!e.you,priv:e.priv,pmy:e.pmy,name:e.name,drvId:e.drvId,drvName:e.drvName,tc:e.tc,cls:e.cls||'car',md:e.md,tm84:e.tm84});
  mark88Car(c,rc);return c;}
// ваши машины заявки — как их видит startRace (у гонщика — racerEntryCar)
function d89Mine(s,rc,setup){if(s.mode==='racer'){const E=setup.entries[0];return [racerEntryCar(s,Object.assign({},setup,{entries:[Object.assign({},E,{md:Object.assign({},E.md)})]}))];}
  return setup.entries.map((e,i)=>({you:true,name:s.company,drvId:e.drv,md:e.md,prep:e.prep,color:e.md&&e.md.paint,num:i+1,tc:s.country}));}
function d89Calc(res,setup,field){const s=G,rc=setup.rc;let mine=null;
  res.forEach(r=>{if(r.col89)return;let e=null;if(r.you){mine=mine||d89Mine(s,rc,setup);e=mine[s.mode==='racer'?0:(r.num||1)-1]||mine[0];}
    else e=field.find(o=>o.name===r.name&&o.drvName===r.drv&&o.label===r.label);
    if(e&&(e.md||!e.spec))r.col89=d89Of(d89Pseudo(e,rc),rc);});}
let D89CAP=null,D89F=null;const D89SEED=new Map();
// список заявленных = поле на старте: после показа списка поле этой гонки в этом месяце собирается тем же жребием
{const f0=raceField;raceField=function(rc,s){const q=rc&&s?D89SEED.get(rc.key+'|'+mi(s)):undefined;let L;
  if(q===undefined)L=f0.apply(this,arguments);else{const r0=Math.random;Math.random=mulberry32(q);try{L=f0.apply(this,arguments);}finally{Math.random=r0;}}
  if(D89CAP&&L)D89CAP.push(...L);return L;};}
const d89Wrap=(f0,self,args,setup)=>{const p=D89CAP;D89CAP=[];let C,L;try{C=f0.apply(self,args);}finally{L=D89CAP;D89CAP=p;}try{d89Calc(C.res,setup,L);}catch(e){errQuiet(e);}return C;};
{const f0=raceCalc;raceCalc=function(setup){return d89Wrap(f0,this,arguments,setup);};}
{const f0=calc84;calc84=function(setup){return d89Wrap(f0,this,arguments,setup);};}
{const f0=finishRace;finishRace=function(quit){const p=D89F;try{if(R&&!R.done)D89F={cars:R.cars.slice(),rc:R.rc};}catch(e){errQuiet(e);}try{return f0.apply(this,arguments);}finally{D89F=p;}};}
/* ---------- строки итогов и память для таблиц сезона ---------- */
function d89Annot(res,rc){const F=D89F;if(!F||F.rc!==rc||!res)return;res.forEach(r=>{if(r.col89)return;
  const o=F.cars.find(o=>!!o.you===!!r.you&&o.num===r.num&&o.name===r.name&&o.drvName===r.drv);if(o)r.col89=o.col89=o.col89||d89Of(o,rc);});}
const d89Own=(s,r)=>s.mode!=='racer'?s.company:r.works?r.works:(s.racer.car&&s.racer.car.mq?s.racer.car.mq:s.racer.name);
function d89Trim(o,max){const k=Object.keys(o);if(k.length>max)k.slice(0,k.length-max/2).forEach(x=>delete o[x]);}
function d89Keep(res,rc){const s=G;if(!s||!rc||!res||rc.match)return;const K=s.col89=s.col89||{m:{},d:{}},put=(o,k,t)=>{delete o[k];o[k]=t;},seen=new Set();
  res.forEach(r=>{if(!r.col89)return;const t=r.col89.concat(rc.y),n=r.you?d89Own(s,r):r.name;
    if(n&&!r.priv&&!seen.has(n)){seen.add(n);put(K.m,n,t);}   // частник на машине марки цвет марки в таблице не меняет; две машины марки — цвет лучшей
    [r.drvId,r.drv,r.you&&s.mode==='racer'?racerKey(s):''].forEach(k=>{if(k)put(K.d,k,t);});});
  d89Trim(K.m,400);d89Trim(K.d,800);}
{const f0=raceResults;raceResults=function(rc,res,mode,info){try{d89Annot(res,rc);d89Keep(res,rc);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=racerResults;racerResults=function(rc,res,mode,info){try{d89Annot(res,rc);d89Keep(res,rc);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// цвет марки в таблице года y: из последней гонки этого года, иначе — по отличию марки или цвету страны
function d89Mq(s,n,y){const K=s.col89&&s.col89.m[n];if(K&&K[4]===y)return K;
  const own=n===s.company,t=!own&&RACE_TEAMS.find(t=>t.n===n),c=own?s.country:t?t.c:Object.keys(COMPS).find(c=>COMPS[c].some(b=>b.n===n)),C=COUNTRIES[c];
  const M=!own&&mark88Of(y,6,n,'','',null);
  if(M&&M.q.c1){const a=M.q.c1.toLowerCase();return [a,d89Stripe(M.q.L,a)||a,'h',M.r[0]+'|'+M.r[1]];}
  if(K)return K;
  if(C&&y>=1903){const a=C.race.toLowerCase();return [a,a,'n',c];}
  return C?[D89_DARK[0],D89_DARK[0],'o','']:['#888888','#888888','u',''];}
function d89Dr(s,id,n,mq,y){const D=s.col89&&s.col89.d,K=D&&(id&&D[id]||D[n]);return K&&K[4]===y?K:mq?d89Mq(s,mq,y):K||['#888888','#888888','u',''];}
const d89M=(s,n,y)=>{try{return d89Tag(d89Mq(s,n,y));}catch(e){errQuiet(e);return '';}};
const d89D=(s,id,n,mq,y)=>{try{return d89Tag(d89Dr(s,id,n,mq,y));}catch(e){errQuiet(e);return '';}};
const d89Row=r=>r&&r.col89?d89Tag(r.col89):'';
/* ---------- список заявленных ---------- */
function d89List(s,rc,setup){const k=rc.key+'|'+mi(s);if(!D89SEED.has(k))D89SEED.set(k,hashStr(k+'|'+Math.random()));
  // поле — как в заезде: на трассе машин меньше, чем в расчёте (44zo-field82.js, LIVE82)
  let F;const p=LIVE82;LIVE82=1;try{F=raceField(rc,s,setup.entries.length,setup.entries.map(e=>e.drv));}finally{LIVE82=p;}
  const nm=id=>id==='me'?(s.mode==='racer'?s.racer.name:meHead82(s)):((DRIVERS.find(d=>d.id===id)||{}).n||'—');
  const mine=d89Mine(s,rc,setup).map((e,i)=>({e:Object.assign(e,{drvName:nm(e.drvId)}),car:s.mode==='racer'?e.label:setup.entries[i].md.name}));
  const L=mine.concat(F.map(e=>({e,car:e.pmy?`«${e.label}» · частник на вашей машине`:e.priv?`${e.label} · частник`:e.cls==='moto'?e.label:e.name})));
  return {n:L.length,html:L.map(({e,car})=>`<tr class="${e.you?'you':e.pmy?'mine':''}"><td>${d89Tag(d89Of(d89Pseudo(e,rc),rc))}${esc(e.drvName||'—')}<small>${esc(car)}</small></td></tr>`).join('')};}
function d89ListPut(s,rc,setup,at,open){const el=typeof sb!=='undefined'&&sb&&sb.querySelector(at);if(!el||rc.match||rc.dx||rc.rec)return;const L=d89List(s,rc,setup);
  el.insertAdjacentHTML('afterend',`<details class="d89-list"${open?' open':''}><summary>🏁 Кто на старте: ${L.n} ${plural(L.n,'машина','машины','машин')}</summary><table class="pl" style="margin-top:6px">${L.html}</table></details>`);}
const d89Open=()=>!!(typeof sb!=='undefined'&&sb&&sb.querySelector('.d89-list[open]'));
{const f0=renderRaceSetup;renderRaceSetup=function(){const o=d89Open(),r=f0.apply(this,arguments);try{const s=G,rc=raceByKey(RS.key),cars=raceCarsFor(s,rc);
  const E=RS.entries.filter(e=>e.drv).map(e=>Object.assign({},e,{md:cars.find(m=>m.id===e.car)||cars[0]}));d89ListPut(s,rc,{rc,mode:'sim',entries:E},'.entries',o);}catch(e){errQuiet(e);}return r;};renderRaceSetup.orig=f0.orig||f0;}
{const f0=racerRaceSheet;racerRaceSheet=function(){const o=d89Open(),r=f0.apply(this,arguments);try{const s=G,rc=raceByKey(RRS.key),md=racerRaceMd(s,rc);
  d89ListPut(s,rc,{rc,mode:'sim',racer:1,entries:[{drv:'me',md,prep:RRS.works?aiPrep(rc):RRS.prep,tyre:RRS.tyre,gear:RRS.gear,works:RRS.works}]},'.entry',o);}catch(e){errQuiet(e);}return r;};}
/* ---------- пояснение по нажатию ---------- */
if(typeof document!=='undefined'&&document.addEventListener&&document.head&&document.head.appendChild){let at=0;
  const open=el=>{try{const t=el.getAttribute('data-d89').split('~');let p=document.getElementById('pop89');if(!p){p=document.createElement('div');p.id='pop89';p.setAttribute('role','status');document.body.appendChild(p);}
    p.innerHTML=`${d89Tag(t,'big')}<span>${t[2]==='h'?'<b>Историческая раскраска</b>':''}${esc(d89Note(t))}</span>`;p.hidden=false;clearTimeout(p._t);p._t=setTimeout(()=>{p.hidden=true;},7000);}catch(e){errQuiet(e);}};
  const near=(e,q)=>e.target&&e.target.closest?e.target.closest(q):null;
  // табло перерисовывается два раза в секунду: открываем по касанию, не дожидаясь «щелчка»
  document.addEventListener('pointerdown',e=>{const el=near(e,'#rBoard .d89');if(el){e.stopPropagation();at=Date.now();open(el);}},true);
  // в таблицах — нажатие по всей строке; кнопки и ссылки в строке работают как работали
  const row=e=>{if(near(e,'button,a,input,select,[data-act]'))return null;const tr=near(e,'tr');return tr&&tr.querySelector('.d89');};
  document.addEventListener('click',e=>{const el=near(e,'.d89'),fresh=Date.now()-at<500,r=el?null:row(e);
    if(el||fresh&&near(e,'#rBoard')){e.stopPropagation();e.preventDefault();if(el&&!fresh&&!el.closest('#pop89'))open(el);return;}
    if(r){open(r);return;}
    const p=document.getElementById('pop89');if(p&&!p.hidden&&!near(e,'#pop89'))p.hidden=true;},true);
  const st=document.createElement('style');st.textContent=`.d89{display:inline-block;position:relative;box-sizing:border-box;width:15px;height:11px;margin-right:6px;border:1px solid rgba(255,255,255,.45);border-radius:3px;box-shadow:0 0 0 1px rgba(0,0,0,.45);vertical-align:-1px;cursor:pointer}
.d89::after{content:'';position:absolute;left:-7px;right:-5px;top:-8px;bottom:-8px}.d89.h89{border-color:#e3bd5e}table.pl td:has(>.d89){padding-left:21px;text-indent:-21px}td:has(>.d89)>*{text-indent:0}tr:has(.d89){cursor:pointer}
.r-board div{grid-template-columns:13px 9px minmax(0,1fr) auto 38px}.r-board div>s.tyd89{grid-column:4}.r-board div>em{grid-column:5}.r-board div>i.d89{display:block;width:9px;height:12px;margin:0;border-radius:2px;pointer-events:auto}
#pop89{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:60;display:flex;gap:10px;align-items:center;max-width:420px;margin:0 auto;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:#1d1f25;color:#f2efe6;font-size:14px;line-height:1.35;box-shadow:0 6px 24px rgba(0,0,0,.5)}
#pop89[hidden]{display:none}#pop89 .d89{flex:none;width:34px;height:24px;margin:0;cursor:default}#pop89 b{display:block;color:#e3bd5e;font-size:12px}
.d89-list{margin-top:10px}.d89-list summary{cursor:pointer;padding:6px 0}.d89-list table.pl td{text-align:left}.d89-list td small{display:block}`;document.head.appendChild(st);}
