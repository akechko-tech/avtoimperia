/* ================= 0.82 · экономика, ТЗ 82.12: «СВЕРХБОГАТ С „ЛАМБОЙ“» — МОДЕЛЬ СТАРЕЕТ, ОБРАЗ МАРКИ — ОТ ЦЕНЫ, МОТОР — ПО ВЕКУ =================
   Слово автора: «Я сверхбогат с „Ламбой“». Сохранение апреля 1980 года: «350 GT» 1964 года продаёт 8 900 машин в месяц по $8 840,
   Espada 1966 года — 7 000 по $12 450. Причины по коду: (1) покупатель снимал со старой модели не больше 0,6 (вдвое меньше спроса) за любой
   возраст, а у «Спортивного» возраст кузова не считался вовсе; (2) мощность своего мотора пределом эпохи не ограничена: год узла считался по л. с. на килограмм, а не по самой мощности;
   (3) низкая цена в дорогом классе только помогала.
   1. СТАРЕНИЕ. Срок модели идёт от последнего обновления: облик (кузов) — 60 %, мотор — 30 %, рама — 10 % (у массовых классов 50/30/20).
      Свежий кузов, свой новый мотор, рестайлинг — срок назад. «Спортивный» и «Суперкар» — первые пять с половиной лет без потерь, дальше быстро; «Люкс» — 7 лет,
      медленнее; массовые — 9 лет, ещё медленнее. По выпуску старых моделей (research/0.82/econ/exotic82.tsv): без обновления спрос падает до
      3–8 % пика (Lotus Europa к 8-му году, Pantera, Fiat 124 Spider к 19-му); с обновлениями живут долго (MGB — пик на 11-м году, Corvette C3 —
      на 12-м, Countach — больше половины выпуска за последние пять лет из шестнадцати). Правило — с 1961 года (входит до 1966-го), прежние эпохи не тронуты.
   2. РЕСТАЙЛИНГ — кнопка в карточке модели: оснастка на облик (шестая часть оснастки модели, не меньше 2,5 % её годовой выручки), две недели простоя, облик моложе на две трети
      своего возраста (второй раз на том же кузове — на половину, третий — на треть); не чаще раза в 3 года. Кузов другой эпохи рестайлинг не спрячет: вид кузова у дорогих классов стареет сам (после 18 лет).
   3. ОБРАЗ МАРКИ. В «Люксе», «Суперкаре» и (вполовину) «Спортивном» цена заметно ниже цены класса стоит марке образа: память — три года продаж.
      Суперкар, которого делают больше трети мирового рынка таких машин, перестаёт быть редкостью (сценарий «GT40»: 3 000 в месяц).
   4. МОТОР ПО ВЕКУ. Год узла у мотора — ещё и по мощности: сильнее всех серийных моторов истории — значит, впереди её. И на дороге: легковой мотор
      не даёт больше, чем лучший серийный мотор ближайших десяти лет (+5 %): 1980 год — около 500 л. с. (Ferrari F40, 1987 — 478).
   Все числа — оценка игры, на проверку автору. */
const AGE82={y0:1961,rampY:5,W:{dear:{b:.6,e:.3,c:.1},mass:{b:.5,e:.3,c:.2}},
  L:{sport:[5.5,.42,5],exo:[5.5,.42,5],lux:[7,.22,3],suvl:[9,.14,2],mvnl:[8,.14,2],mini:[10,.09,1.3],people:[9,.09,1.3],middle:[9,.1,1.4],suv:[11,.09,1.3],suvp:[12,.08,1.2],mvn:[9,.1,1.4],mvnp:[9,.1,1.4]},
  look:{sport:1,exo:1,lux:1},lookY:18,lookK:1.2,lookM:1.2,
  rest:{gap:36,k:.35,k2:.15,cost:.16,rev:.025,weeks:2},img:{sport:.6,exo:1.6,lux:1.4,at:.85,mem:36},rare:{sh:.35,w:1.6}};
const dear82=g=>g==='sport'||g==='exo'||g==='lux';
function partDate82(md,k){let t=md.launched||0;const u=md.upd82&&md.upd82[k];if(u!=null)t=Math.max(t,u);
  const x=typeof OWN_MAP!=='undefined'?OWN_MAP[md[k]]:null;if(x&&x.made){const m=x.revY?(x.revY-1895)*12+6:(x.made.y-1895)*12+(x.made.m||0);t=Math.max(t,m);}
  (md.swaps||[]).forEach(w=>{if(w.k===k&&w.t>t)t=w.t;});return t;}
// сколько лет модели в глазах покупателя
function lifeAge82(md,s,g){const now=mi(s),W=dear82(g)?AGE82.W.dear:AGE82.W.mass;let a=0;for(const k in W)a+=W[k]*Math.max(0,now-partDate82(md,k))/12;return a;}
// старая партия: правила входят за два года, а не разом (s.age82 — месяц, когда партия впервые открыта в 0.82)
function ageIn82(s){return s.age82>0?clamp((mi(s)-s.age82)/24,0,1):1;}
{const f0=migrate;migrate=function(x){const old=!!(x&&x.age82==null&&x.models&&x.y>=1950);/* с 1950 года — и рынок грузовиков, и предел класса (17j, 17k) */const s=f0.apply(this,arguments);try{if(s&&s.age82==null){s.age82=old?mi(s):0;
    if(old){const L=(s.models||[]).filter(m=>m.status==='prod'&&!isTruck(m)&&!isMoto(m)&&lifeRaw82(m,s)>0.5);if(L.length&&s.log)s.log.push({t:mi(s),d:typeof dstr==='function'?dstr(s):undefined,text:`0.82: модели стареют — ${L.map(m=>'«'+m.name+'»').join(', ')} давно без обновления, за два года спрос на них сойдёт. Помогут рестайлинг, новый кузов или новая модель.`,kind:'hist',c:'hist'});}}}catch(e){errQuiet(e);}return s;};}
function lifeU82(md,s){const f=ageIn82(s);return f>0?f*lifeRaw82(md,s):0;}
function lifeRaw82(md,s){const t=yf(s);if(t<=AGE82.y0||md.probe||md.ai||!(md.id>0))return 0;const g=segOf(md),L=AGE82.L[g];if(!L)return 0;return clamp((t-AGE82.y0)/AGE82.rampY,0,1)*Math.min(L[2],L[1]*Math.max(0,lifeAge82(md,s,g)-L[0]));}
// облик другой эпохи: год кузова (своего — год проекта, но не моложе на четверть века, чем основа)
function lookYear82(md){const b=byId(BODIES,md.b);if(!b)return 1960;const r=byId(BODIES,bodyRoot(md.b))||b,y0=r.y||1900,own=b.own&&b.made?(b.revY||b.made.y):0;return own?Math.min(own,y0+25):y0;}
function lookOldU82(md,s,g){const t=yf(s);if(t<=AGE82.y0||!AGE82.look[g])return 0;return ageIn82(s)*clamp((t-AGE82.y0)/AGE82.rampY,0,1)*AGE82.lookK*clamp((t-lookYear82(md)-AGE82.lookY)/15,0,AGE82.lookM);}
// образ марки в дорогом классе: цена к цене класса, память — три года
function imgU82(md,s,g){const w=AGE82.img[g];if(!w||yf(s)<=AGE82.y0||!s.img82)return 0;const r=s.img82[g];return r>0&&r<AGE82.img.at?ageIn82(s)*w*Math.log(AGE82.img.at/Math.max(.2,r)):0;}
// редкость: суперкар, которого делают больше трети мирового рынка таких машин, уже не редкость (E-Type и 911 — около трети, Ferrari — восьмая часть)
function rareU82(s,g){if(g!=='exo'||yf(s)<=AGE82.y0||!s.img82||!(s.img82.exoV>0))return 0;const W=tabAt(EXO_W81,yf(s))*AGE82.rare.sh;return W>0&&s.img82.exoV>W?ageIn82(s)*AGE82.rare.w*Math.log(s.img82.exoV/W):0;}
function imgTick82(s){if(yf(s)<=AGE82.y0||s.mode==='racer')return;const A={};(s.models||[]).forEach(m=>{if(m.status!=='prod'||isTruck(m)||isMoto(m))return;const g=segOf(m);if(!AGE82.img[g])return;const v=m.lastSold||0,p=prefP(g,s.country,s);if(!(v>0)||!(p>0))return;const a=A[g]=A[g]||{v:0,r:0};a.v+=v;a.r+=v*m.price/p;});
  const I=s.img82=s.img82||{};{const v=(A.exo?A.exo.v:0)*12;I.exoV=I.exoV!=null?I.exoV+(v-I.exoV)/12:v;}/* суперкары марки за год, скользящим */for(const g in A){const r=A[g].r/A[g].v;I[g]=I[g]>0?I[g]+(r-I[g])/AGE82.img.mem:r;}for(const g in I)if(AGE82.img[g]&&!A[g]&&I[g]<1)I[g]+=(1-I[g])/AGE82.img.mem;}
{const f0=step;step=function(){const s=G,r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length)imgTick82(s);}catch(e){errQuiet(e);}return r;};}
function ageTerms82(md,s){const g=segOf(md),L=[];if(isTruck(md)||isMoto(md))return L;const u=lifeU82(md,s),o=lookOldU82(md,s,g),i=imgU82(md,s,g),q=rareU82(s,g);
  if(q>0)L.push({id:'rare82',d:-q,txt:`Суперкар не редкость: ваших — ${fmtN(Math.round(s.img82.exoV))} в год при мировом рынке около ${fmtN(Math.round(tabAt(EXO_W81,yf(s))/1000)*1000)}`});
  if(u>0)L.push({id:'life82',d:-u,txt:`Модель не обновлялась: в глазах покупателя ей ${Math.round(lifeAge82(md,s,g))} ${plural(Math.round(lifeAge82(md,s,g)),'год','года','лет')} — ${dear82(g)?'дорогую машину берут новой':'берут новее'}`});
  if(o>0)L.push({id:'look82',d:-o,txt:`Облик ${lookYear82(md)} года: для класса «${(SEG[g].name||'').toLowerCase()}» — вчерашний`});
  if(i>0)L.push({id:'img82',d:-i,txt:`Образ марки: в этом классе вы продаёте по ${Math.round(s.img82[g]*100)} % цены класса — дорогая машина дёшево перестаёт быть дорогой`});return L;}
{const f0=modelExtrasP;modelExtrasP=function(md,c,s){let v=f0.apply(this,arguments);try{if(yf(s)>AGE82.y0&&!md.probe&&!isTruck(md)&&!isMoto(md)){const g=segOf(md);v-=lifeU82(md,s)+lookOldU82(md,s,g)+imgU82(md,s,g)+rareU82(s,g);}}catch(e){errQuiet(e);}return v;};}
{const f0=hiddenTerms;hiddenTerms=function(md,s){const H=f0.apply(this,arguments);try{if(yf(s)>AGE82.y0){const T=ageTerms82(md,s);if(T.length){T.forEach(x=>H.L.push({...x,mul:Math.exp(x.d)}));H.D+=T.reduce((a,x)=>a+x.d,0);H.mul=Math.exp(H.D);}}}catch(e){errQuiet(e);}return H;};}
// закрытая спортивная машина после середины 1950-х — норма (300 SL, E-Type, 911), а не недостаток; строка о закрытом кузове — только там, где она верна
{const f0=eraParts;eraParts=function(md,c,s){const E=f0.apply(this,arguments);try{if(E.body>0&&segOf(md)==='sport'){const t=yf(s);if(t>1955)E.body*=1-clamp((t-1955)/8,0,1);}}catch(e){errQuiet(e);}return E;};}
/* Кузов спортивной машины. Было: «Спортивный» — только открытый кузов, поэтому подбор и в 1985 году ставил родстер 1948 года или двухместный 1885-го.
   С 1955 года (300 SL — 1954, 911 — 1963, Miura — 1966) — и купе: «пони-кар», клиновидное, композитный суперкар, и кузова с пометкой sport82. */
const SPORT_B82=new Set(['b71','b73','b81']);
function sportBody82(id){if(bodyOpen(id))return true;const y=typeof G!=='undefined'&&G?G.y:0;if(y<1955)return false;const b=typeof BODIES!=='undefined'?byId(BODIES,id):null;if(!b||b.truck||b.moto||b.kind)return false;if(b.sport82||SPORT_B82.has(id))return true;try{return SPORT_B82.has(bodyRoot(id));}catch(e){return false;}}
// подбор: «Среднему», «Люксу» и «Спортивному» — не микролитражный кузов, «Люксу» — не хэтчбек и не компактный седан
const KB82_NEW=new Set(['people','middle','lux','sport','exo']);
const NOLUX82=new Set(['b70','b71','b72','b84','b91','b34','b41']);
{const f0=kindBodyOk;kindBodyOk=function(kind,b){const v=f0.apply(this,arguments);if(!v||!AUTO_KB82||typeof G==='undefined'||!G||G.y<1948||!b||b.truck||b.moto)return v;
  if(b.y<1930&&KB82_NEW.has(kind))return false;if(kind==='exo'&&!sportBody82(b.id))return false;if(kind==='people'&&b.id==='b31'&&G.y>=1955)return false;   // после войны — не «коуч» 1922 года и не двухместный 1885-го; суперкар — не на кузове микролитражки
  if(G.y<1961)return v;if((kind==='middle'||kind==='lux'||kind==='sport')&&(b.mini||b.id==='b75'||b.id==='b31'))return false;if(kind==='lux'&&NOLUX82.has(b.id))return false;return v;};}
/* ---------- рестайлинг ---------- */
function restyleWhy82(s,md){if(!md||md.status!=='prod')return 'модель не в выпуске';if(isMoto(md)||isTruck(md))return 'рестайлинг — у легковых';if(yf(s)<1946)return 'рестайлинг ещё не в ходу';if(md.halt>0)return 'переналадка уже идёт';
  const a=mi(s)-Math.max(partDate82(md,'b'),md.restT82||0);return a<AGE82.rest.gap?`облик свежий — рестайлинг через ${AGE82.rest.gap-a} мес.`:'';}
function restyleCost82(s,md){let c=toolingBase(md,s)*AGE82.rest.cost;try{if(s.plantVal>0&&!md.legend)c=Math.max(c,RETOOL_K*retoolTechK(s)*capUnitCost(s)*toolingUnits(md,s)*AGE82.rest.cost);}catch(e){errQuiet(e);}c=Math.max(c,(md.lastSold||0)*12*(md.price||0)*AGE82.rest.rev);/* у массовой модели — доля её годовой выручки */return Math.max(100,Math.round(c/100)*100);}
function restyle82(s,md){if(restyleWhy82(s,md))return false;const c=restyleCost82(s,md);if(noPay(s,c))return false;const now=mi(s),u=Math.exp(lifeU82(md,s));s.cash-=c;(md.upd82=md.upd82||{}).b=Math.round(now-(now-partDate82(md,'b'))*Math.min(.9,AGE82.rest.k+AGE82.rest.k2*(md.restB82===md.b?md.rest82||0:0)));if(md.restB82!==md.b){md.restB82=md.b;md.rest82=0;}md.halt=Math.max(md.halt||0,AGE82.rest.weeks/4.33);md.rest82=(md.rest82||0)+1;md.restT82=now;
  addLog(`«${md.name}»: рестайлинг — ${money(c)}, ${AGE82.rest.weeks} недели простоя. Облик моложе${u/Math.exp(lifeU82(md,s))>1.05?`, спрос ×${(u/Math.exp(lifeU82(md,s))).toFixed(1).replace('.',',')}`:''}.`,'good');return true;}
// строка в карточке модели, под ценой: сколько лет модели и кнопка рестайлинга (точка подключения — 30-views.js)
function restyleLine82(md,s){try{if(!md||md.status!=='prod'||isMoto(md)||isTruck(md)||yf(s)<1946)return '';const w=restyleWhy82(s,md),a=lifeAge82(md,s,segOf(md)),u=lifeU82(md,s);if(a<3)return '';const c=restyleCost82(s,md);
    return `<p class="small ${u>0.35?'warn':'muted'}" style="margin-top:6px">В глазах покупателя модели ${Math.round(a)} ${plural(Math.round(a),'год','года','лет')}${u>0.05?` — спрос ×${Math.exp(-u).toFixed(2).replace('.',',')}`:''}. ${w?`${esc(capFirst80(w))}.`:`<button class="btn sm" data-act="restyle82" data-id="${md.id}" ${noPay(s,c)?'disabled':''} ${crAttr(s,c)}>Рестайлинг · ${money(c)}, ${AGE82.rest.weeks} нед. простоя</button>`}</p>`;}catch(e){errQuiet(e);return '';}}
// совет и помощник: старая модель теряет покупателя — рестайлинг
{const a0=adviceList;const w=function(s){const L=a0.apply(this,arguments);try{let B=null;if(yf(s)>1961&&s.mode!=='racer')(s.models||[]).forEach(m=>{if(m.status!=='prod'||isTruck(m)||isMoto(m)||restyleWhy82(s,m))return;const u=lifeU82(m,s);if(u>0.35&&(!B||u>B.u))B={m,u};});
    if(B&&s.cash>restyleCost82(s,B.m)*2)L.push({p:73,icon:'🎨',text:`«${B.m.name}» давно не обновлялась — покупателей ×${Math.exp(-B.u).toFixed(2).replace('.',',')}. Рестайлинг вернёт часть; надолго — новая модель.`,btn:`Рестайлинг · ${money(restyleCost82(s,B.m))}`,tab:'models',run:()=>{restyle82(s,B.m);return 'mdc'+B.m.id;}});L.sort((a,b)=>(b.p||0)-(a.p||0));}catch(e){errQuiet(e);}return L;};w.orig=a0.orig||a0;adviceList=w;}
{const f0=step;step=function(){const s=G,r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length&&s.helper&&s.helper.on&&yf(s)>1961&&s.last&&s.last.profit>0){const M=(s.models||[]).filter(m=>m.status==='prod'&&!restyleWhy82(s,m)&&lifeU82(m,s)>0.3&&(m.lastSold||0)>0).sort((a,b)=>(b.lastSold*b.price)-(a.lastSold*a.price))[0];
      if(M){const c=restyleCost82(s,M);if(s.cash>c*4&&M.lastSold*M.price*6>c)restyle82(s,M);}}}catch(e){errQuiet(e);}return r;};}
/* ---------- мотор по веку ---------- */
OWN_MEAS.e.push(['мощность',x=>typeof G!=='undefined'&&G&&G.y>=AGE82.y0?x.hp:1,2,{hide:1}]);   // до 1961 года каталог моторов редкий — правила нет
// сильнее всех серийных моторов — впереди истории
const HPCAP82={};
function hpCap82(t){const y=Math.floor(t);if(HPCAP82[y])return HPCAP82[y];let m=0;ENGINES.forEach(e=>{if(!e.moto&&!e.own&&!e.heavy&&!e.race&&!e.tri81&&(e.y||1895)<=y+10)m=Math.max(m,e.hp);});return HPCAP82[y]=Math.round(m*1.05);}
{const f0=engineHp;engineHp=function(e,md){const h=f0.apply(this,arguments);if(!e||e.moto||e.heavy||!(h>0)||typeof G==='undefined'||!G||!(G.y>=AGE82.y0))return h;if(!(e.own||h>e.hp))return h;const c=hpCap82(yf(G));return h>c?Math.max(c,Math.min(h,e.own?0:e.hp)):h;};}
/* ---------- тяжёлый грузовик: детали ----------
   Замер бота «Ламборгини» 1963–1980 (помощник): к 1980 году малая фирма богатела не на машинах, а на седельных тягачах — 4–5 тыс. в год по $19 тыс. при
   себестоимости $5–8 тыс. Тягач в игре собирался из легковых и средних узлов: детали — 33–36 % цены (1979–1990), у массовой легковой — 60–80 %.
   Теперь у машин от 12 тонн груза детали не дешевле 58 % обычной цены такого грузовика (мосты, рама, дизель, шины — покупные). С 1961 года, входит до 1966-го.
   Доля — оценка: валовая прибыль изготовителей тяжёлых грузовиков — 10–20 % выручки. */
const HEAVY82={pay:12,k:.68,k1:.6,p:.25};   // лёгкие и средние грузовики и фургоны — не дешевле половины обычной цены: четырёхтонка на узлах 1950 года в 1980-м обходилась в 17 % цены
let matRaw82=null;function heavyK82(md,s){try{const v=matRaw82(md,s);return v>0?matCost(md,s)/v:1;}catch(e){errQuiet(e);return 1;}}   // во сколько раз — строкой в «Как посчитано»
{const f0=matCost;matRaw82=f0;matCost=function(md,s){const v=f0.apply(this,arguments);try{const b=md&&byId(BODIES,md.b);if(!b||!b.truck||!(b.pay>0)||md.ai||!['truck','van','dump','tank','mail','refuse'].includes(bodyKind(b)))return v;s=s||G;const t=yf(s);if(t<=AGE82.y0)return v;const f=clamp((t-AGE82.y0)/AGE82.rampY,0,1)*ageIn82(s),lo=softLo82(v,(b.pay>=HEAVY82.pay?HEAVY82.k:HEAVY82.k1)*prefP('truck',s.country,s)*payK(md),HEAVY82.p);return v<lo?v+(lo-v)*f:v;}catch(e){errQuiet(e);return v;}};}
/* ---------- заказы выставки — по спросу и цене ----------
   Тот же замер: 60 % выручки давали «Покупатели выставки» — по 1 300–1 800 грузовиков с каждого салона по любой цене: число заказов считалось от
   размера рынка страны, а цена в нём не участвовала. Теперь салон показывает машину всем покупателям страны: заказов — не больше их месячного спроса
   по нынешней цене (при полной сети дилеров) × размер стенда и вес салона. С 1946 года. */
function showDem82(s,md,c,fx,w){try{if(yf(s)<1946)return 1e9;const D=mkCountry(c,s,[md],null,null,1).by[md.id]||0;return Math.max(1,Math.round(D*.6*(fx||1)*(w||3)/3));}catch(e){errQuiet(e);return 1e9;}}
