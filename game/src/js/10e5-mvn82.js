/* ===== 0.82 · экономика, ТЗ 82.29: КЛАСС «МИНИВЭН» — ПО КУЗОВУ, КАК «ВНЕДОРОЖНИК» =====
   Слово автора (18 декабря, снимок «Новая модель», июнь 1984 года): «Непонятно, в какой класс совать минивэн — явно должен идти отдельно».
   Было: кузов «Минивэн» (b76, 1983) продавался как «Народный», «Средний» или «Люкс» и сравнивался с седанами и хэтчбеками.
   1. Класс по кузову: b76 и свои кузова на его основе — всегда «Минивэн». Внутри три уровня по отделке, как у «Внедорожника» (81.48):
      «Базовая» — народный, «Люкс» — роскошный, остальное — средний. Цена уровня к «Среднему»: 0,9 / 1,15 / 1,8 — по ценам Voyager 1984 года
      ($9 076), Espace 1984-го (96 000 франков) и Chrysler Town & Country (оценка).
   2. Свой рынок (research/0.82/econ/minivan-shares82.tsv). США — в штуках: 1984 — 1,8 % лёгких машин, 1985 — 3,1, 1988 — 4,5, 1990 — 6,4
      (газеты того времени), 1992–2000 — 967 тыс. … 1,37 млн (Wards); 1986, 1987, 1989, 1991 — по продажам Chrysler, Ford и GM. Франция —
      CCFA: 1990 — 1,2 %, 1995 — 3, 1999 — 9 (в 2000-м — 17,3 % по новому счёту, с компактными: не брали). ФРГ: 1993 — 1,1 %, 1999 — 5,9,
      2000 — 6,8 (KBA). Британия: 1997–1998 — 2,1 %, 1999 — 2,4, 2000 — 3,8. Италия 1999 — 6 %, Швеция 1999 — 4 % (CCFA). Начало рядов в Европе —
      с первого Espace (1984), до первой точки — по прямой. Япония (в статистике — только «RV»: минивэны, универсалы и вездеходы вместе), Корея,
      Индия, СССР, КНР, Чехия — ряда нет: класс не отделён, модель продаётся внутри соседнего класса по отделке.
      В США минивэн в статистике — лёгкий грузовик: спрос добавляется к рынку легковых (как у «Внедорожника»), в Европе — из «Среднего».
   3. Что ценит покупатель: вместимость — главное, затем комфорт, надёжность, экономичность, безопасность; мощность почти не весит.
   4. Эталоны по странам и годам — 44h-mvn82-late.js. 5. Конструктор — строка «Класс по кузову» и уровни (bodyClassSib82).
   Доли уровней (25 / 68 / 7 % в США, 35 / 60 / 5 % в Европе) — оценка. */
const MVN82_G=['mvnp','mvn','mvnl'],MVN82_I={mvnp:0,mvn:1,mvnl:2},MVN82_P={mvnp:0.9,mvn:1.15,mvnl:1.8},MVN82_OUT={mvnp:'people',mvn:'middle',mvnl:'lux'};
const MVN82_B=new Set(['b76']),MVN82_BC=new Map();
function mvnBody82(id){if(!id)return false;if(MVN82_B.has(id))return true;const c=MVN82_BC.get(id);if(c!==undefined)return c;let v=false;try{v=MVN82_B.has(typeof bodyRoot==='function'?bodyRoot(id):id);}catch(e){return false;}if(String(id).slice(0,3)!=='own')MVN82_BC.set(id,v);return v;}
{const f0=segSuv81;segSuv81=function(md){const g=f0(md);if(g)return g;if(!(md&&!md.probe&&mvnBody82(md.b)))return null;return md.t==='t0'?'mvnp':md.t==='t2'?'mvnl':'mvn';};}
const MVN82_US={1983:0,1984:260e3,1985:480e3,1986:510e3,1987:600e3,1988:700e3,1989:740e3,1990:890e3,1991:820e3,1992:967e3,1993:1130e3,1994:1250e3,1995:1230e3,1996:1200e3,1997:1200e3,1998:1150e3,1999:1320e3,2000:1370e3};
const MVN82_SH={fr:{1984:0,1985:.004,1990:.012,1995:.03,1999:.09},de:{1984:0,1993:.011,1999:.059,2000:.068},uk:{1984:0,1997:.021,1998:.021,1999:.024,2000:.038},it:{1984:0,1993:.011,1999:.06},se:{1984:0,1993:.011,1999:.04}};
const MVN82_TIER={us:[.25,.68,.07],def:[.35,.6,.05]},MVN82_AC={};
function mvnAnnual82(c,t){const C=MVN82_AC[c];if(C&&C.t===t)return C.v;const v=c==='us'?(t>1983?tabAt(MVN82_US,t):0):MVN82_SH[c]&&t>1984?mktAt(MKT[c],t)*tabAt(MVN82_SH[c],t):0;MVN82_AC[c]={t,v};return v;}
for(const g of MVN82_G){SEGK.push(g);CARSEG.push(g);if(!ALLSEG.includes(g))ALLSEG.push(g);KC81_G.add(g);KCAL81_G.push(g);KCAL81_REF[g]='middle';BK81_REF[g]='middle';}
Object.assign(KIND_NAME,{mvnp:'Минивэн народный',mvn:'Минивэн',mvnl:'Минивэн роскошный'});for(const g of MVN82_G)SEG[g]={name:KIND_NAME[g]};Object.assign(KIND_TRIM,{mvnp:'t0',mvn:'t1',mvnl:'t2'});
CHAR_W.mvn={perf:0.03,rel:0.17,comf:0.2,ease:0.05,safe:0.1,econ:0.12,cap:0.33};CHAR_W.mvnp={...CHAR_W.mvn,comf:0.13,econ:0.19};CHAR_W.mvnl={...CHAR_W.mvn,comf:0.3,econ:0.05,perf:0.05,cap:0.28};
for(const T of [QG,ALPHA_P,typeof TASTE_US!=='undefined'?TASTE_US:null])if(T&&T.middle!==undefined)for(const g of MVN82_G)if(T[g]===undefined)T[g]=T.middle;
for(const c in PREF_C)for(const g of MVN82_G)if(PREF_C[c][g]===undefined)PREF_C[c][g]=PREF_C[c].middle;
if(typeof EXT_ADJ!=='undefined'){EXT_ADJ.mvnp=['people'];EXT_ADJ.mvn=['middle'];EXT_ADJ.mvnl=['lux'];}
if(typeof SEG_INTO!=='undefined'){SEG_INTO.mvnp='в класс «Минивэн народный»';SEG_INTO.mvn='в класс «Минивэн»';SEG_INTO.mvnl='в класс «Минивэн роскошный»';}
{const f0=segAnnual;segAnnual=function(c,g,s){const i=MVN82_I[g];if(i!==undefined)return mvnAnnual82(c,yf(s))*(MVN82_TIER[c]||MVN82_TIER.def)[i];
  const v=f0(c,g,s);if(g!=='middle'||c==='us')return v;const t=yf(s);if(t<=1984)return v;return Math.max(v*0.3,v-mvnAnnual82(c,t));};}
{const f0=prefP;prefP=function(g,c,s){const k=MVN82_P[g];return k!==undefined?k*f0('middle',c,s):f0(g,c,s);};}
{const f0=kappa81base;kappa81base=function(k0,c,g,s){if(MVN82_I[g]===undefined)return f0(k0,c,g,s);const S=segAnnual(c,g,s),M=segAnnual(c,'middle',s);if(!(S>0)||!(M>0))return -99;return k0(c,'middle',s)+Math.log(S/M);};}
{const f0=segIn80;segIn80=function(md,c,s){const g=f0(md,c,s);return MVN82_I[g]!==undefined&&!(segAnnual(c,g,s)>0)?MVN82_OUT[g]:g;};}
/* ---------- вид в конструкторе: кузов задаёт класс ---------- */
function bodyClass82(id){return mvnBody82(id)?'mvn':suvBody81(id)?'suv':'';}
const BODY_LV82={mvn:MVN82_G,suv:['suvp','suv','suvl']},BODY_LVN82=['Народный','Средний','Роскошный'],BODY_CN82={mvn:'Минивэн',suv:'Внедорожник'};
let AUTO_KB82=0;   // подбор «Среднего» не должен незаметно уйти в минивэн или вездеход (класс — по кузову)
{const f0=kindBodyOk;kindBodyOk=function(kind,b){if(MVN82_I[kind]!==undefined)return !!b&&!b.truck&&!b.moto&&mvnBody82(b.id);if(kind==='suv'||kind==='suvp'||kind==='suvl')return !!b&&!b.truck&&!b.moto&&suvBody81(b.id);
  const v=f0(kind,b);return v&&AUTO_KB82&&kind!=='taxi'&&!isMotoSeg(kind)&&!kindIsTruck(kind)&&b&&bodyClass82(b.id)?false:v;};}
{const f0=autoDesignRun;autoDesignRun=function(){AUTO_KB82++;try{return f0.apply(this,arguments);}finally{AUTO_KB82--;}};}
{const K=KIND_GRP.car.kinds,i=K.indexOf('taxi'),add=['mvn','suv'].filter(k=>!K.includes(k));K.splice(i<0?K.length:i,0,...add);}
{const f0=kindWho;kindWho=function(k){return k==='mvn'?'большая семья — места и багаж, мощность почти не важна':k==='suv'?'загород, буксир, плохая дорога — вместимость и проходимость':f0.apply(this,arguments);};}
function bodyClassSib82(d,s,kind){const g=d&&bodyClass82(d.b);if(!g||kindGroup(kind)!=='car'||kind==='taxi')return '';
  return `<p class="small" style="width:100%;margin:0 0 4px">Класс по кузову: <b>${BODY_CN82[g]}</b>. Уровень — по отделке:</p>`+BODY_LV82[g].map((k,i)=>`<button class="chip ${kind===k?'on':''}" data-act="dclass" data-v="${k}">${BODY_LVN82[i]}<small>${money(prefP(k,s.country,s))}</small></button>`).join('')
    +(segIn80({b:d.b,t:d.t},s.country,s)!==kind?`<p class="small muted" style="width:100%;margin:4px 0 0">${s.y} год: отдельного рынка «${BODY_CN82[g]}» в стране ещё нет (или статистика его не отделяет) — машину покупают в классе «${esc(KIND_NAME[segIn80({b:d.b,t:d.t},s.country,s)]||'')}».</p>`:'');}
// легенды Voyager и Espace — минивэны
for(const id of ['ch_minivan','rn_espace'])if(typeof LEGEND_BY!=='undefined'&&LEGEND_BY[id])LEGEND_BY[id].kind='mvn';
// старые партии — один раз, строкой в журнале
{const f0=migrate;migrate=function(x){const s=f0.apply(this,arguments);try{if(s&&!s.mvn82){s.mvn82=1;const L=(s.models||[]).filter(m=>mvnBody82(m.b)&&!isTruck(m)&&!isMoto(m));if(L.length&&s.log)s.log.push({t:mi(s),d:typeof dstr==='function'?dstr(s):undefined,text:`0.82: класс «Минивэн» — ${L.map(m=>'«'+m.name+'»').join(', ')} теперь в нём (класс по кузову).`,kind:'hist',c:'hist'});}}catch(e){errQuiet(e);}return s;};}
/* Оснащение (10d-equip.js) у классов, которых в его таблице нет: «Внедорожник», «Суперкар» (0.81) и «Минивэн» — как у соседнего класса той же цены.
   Было: у этих классов отопитель, ремни и электростартер «не нужны классу» — покупатель их не ценил и не ждал. */
for(const e of EQUIP){const A={suvp:'people',suv:'middle',suvl:'lux',exo:'sport',mvnp:'people',mvn:'middle',mvnl:'lux'};for(const g in A){const r=A[g];if(e.u&&e.u[g]===undefined&&e.u[r]!==undefined)e.u[g]=e.u[r];if(e.need&&e.need[g]===undefined&&e.need[r]!==undefined)e.need[g]=e.need[r];}}
