/* ================= 0.82 · календарь и серии (82.19 п. 2, 82.25): КТО ЧТО ВОДИТ — ДИСЦИПЛИНА ПИЛОТА, ГОДЫ КАРЬЕРЫ, НОВЫЕ УЧАСТНИКИ СЕРИЙ =================
   Данные — 02l-series82-data.js (tools/gen_series82.py ← research/0.82/series: таблицы сезонов Racing-Reference, champcarstats, racingsportscars,
   Википедия; ussr-autosport.ru). Дисциплина: f1 (Гран-при и «Формула-1»), champ (чемпионат США, «Инди»), nascar, rally, endurance, touring, formula
   (младшие формулы), hill, truck. Основная — полная сила; другая — слабее (PEN82, оценка — на проверку автору); дисциплина, в которой пилот
   по источнику в те же годы гонялся, — почти без потерь. До 1950 года гонщики ездили на всём — разницы нет. */
const RU82_WAS={};   // прежнее имя → новое: журналы и зачёты старых партий (dcMigrate82)
(function(){const have=new Set(DRIVERS.map(d=>d.id));NEW82.forEach(n=>{if(have.has(n[0]))return;
    DRIVERS.push({id:n[0],n:n[1],nat:n[2],from:n[3]-1,to:Math.min(2000,n[4]+1),sk:n[5],mq:[],note:'гонялся в эти годы — по таблицам сезонов серии',loc80:1,d82:1});
    try{if(typeof LIC81_LAT!=='undefined'&&!LIC81_LAT[n[0]])LIC81_LAT[n[0]]=n[6];}catch(e){errQuiet(e);}});})();
// имена из протоколов, записанные латиницей, — в принятом русском написании (латиница остаётся на карточке-лицензии)
(function(){const by=new Map(DRIVERS.map(d=>[d.id,d])),was=new Set(DRIVERS.map(d=>d.n));Object.keys(RU82).forEach(id=>{const d=by.get(id);if(!d||!/[A-Za-z]/.test(d.n)||was.has(RU82[id]))return;
    try{if(typeof LIC81_LAT!=='undefined'&&!LIC81_LAT[id])LIC81_LAT[id]=d.n;}catch(e){errQuiet(e);}RU82_WAS[d.n]=RU82[id];d.n=RU82[id];});})();
const DRVID82=new Map(DRIVERS.map(d=>[d.id,d]));
function drv82(id){let d=DRVID82.get(id);if(!d&&id&&id!=='me'){d=DRIVERS.find(x=>x.id===id)||null;if(d)DRVID82.set(id,d);}return d||null;}
// 82.25: годы карьеры — по источнику (последний сезон на уровне больших гонок)
Object.keys(CAR82).forEach(id=>{const d=drv82(id),C=CAR82[id];if(!d)return;if(C[0]<d.from)d.from=C[0];if(C[1]>d.to)d.to=C[1];});
const CAR_DISC82={oval:'champ',can:'endurance',interserie:'endurance',gt:'endurance',f2:'formula',tasman:'formula',irl:'champ',gp:'f1'};
const SER_DISC82={nascar:'nascar',champ:'champ',irl:'champ',transam:'touring',canam:'endurance',imsa:'endurance',wrc:'rally',imc:'rally',n_bric:'rally',etrc:'truck',
  n_drm:'endurance',n_frpr:'endurance',n_su_f:'formula',n_jp_f2:'formula',n_jp_f3k:'formula',n_jp_fn:'formula',n_za_f:'formula',n_cs_h:'hill'};
function serDisc82(id){return SER_DISC82[id]||'touring';}
const DISC_N82={f1:'«Формула-1»',champ:'чемпионат США',nascar:'NASCAR',rally:'ралли',endurance:'гонки на выносливость',touring:'легковые машины (туринг)',formula:'младшие формулы',hill:'гонки в гору',truck:'грузовики'};
// дисциплина гонки
function rdisc82(rc){if(!rc)return '';if(rc.ser81)return serDisc82(rc.ser81);if(rc.t==='rally')return 'rally';if(rc.t==='endurance')return 'endurance';if(rc.t==='hill')return 'hill';
  if(/^(indy|board)/.test(rc.id||'')||rc.t==='oval'&&(rc.host||rc.c)==='us')return 'champ';if(/^(mille|targa|nurb1000|sebring|daytona24|lemans)/.test(rc.id||''))return 'endurance';
  try{if(typeof formulaRace==='function'&&formulaRace(rc))return 'f1';}catch(e){errQuiet(e);}
  if(/макао|macau/i.test(rc.name||''))return 'formula';return rc.y<1950?'f1':'touring';}
// в каких дисциплинах гонялся: {disc:[[с, по]]}; main — основная
const DD82=new Map();let DD82_IDX=null;
function dd82Idx(){if(DD82_IDX)return DD82_IDX;const M=DD82_IDX=new Map(),add=(id,k,a,b,w)=>{if(!id)return;let o=M.get(id);if(!o)M.set(id,o={r:{},w:{}});(o.r[k]=o.r[k]||[]).push([a,b]);o.w[k]=(o.w[k]||0)+w;};
  ROST82.forEach(r=>add(r[3],serDisc82(r[0]),r[1],r[2],(r[2]-r[1]+1)*(4-r[5])));
  for(const y in F1L82)F1L82[y].forEach(r=>add(r[1],'f1',+y,+y,r[2]?4:1));
  Object.keys(CAR82).forEach(id=>{const C=CAR82[id];add(id,CAR_DISC82[C[3]]||C[3],C[0],C[1],1000);for(const k in C[4]){const kk=CAR_DISC82[k]||k;if(DISC_N82[kk])C[4][k].forEach(x=>add(id,kk,x[0],x[1],0));}});
  return M;}
function dd82(d){if(!d)return null;let o=DD82.get(d.id);if(o)return o;const x=dd82Idx().get(d.id);
  if(x){let m='',w=-1;for(const k in x.w)if(x.w[k]>w){w=x.w[k];m=k;}o={main:m,r:x.r};}
  else{const t=String(d.note||'')+' '+(d.mq||[]).join(' ');let m='';
    if(/NASCAR/i.test(t))m='nascar';else if(/ралли|Rall(y|ye)|Монте-Карло|Дакар|Сафари|WRC/i.test(t))m='rally';else if(/USAC|CART|Индианаполис|Инди-500|\bAAA\b|Indy/i.test(t))m='champ';
    else if(/24 час|1000 км|12 час|Ле-Ман|Себринг|выносливост|IMSA|Can-Am|прототип/i.test(t))m='endurance';else if(/BTCC|BSCC|DTM|DRM|Trans-Am|туринг|легковых|серийных/i.test(t))m='touring';
    else if(/Формул[аы]-[23]|Формула-3000|Ниппон|F2/i.test(t))m='formula';else if(/в гору|подъ[её]м/i.test(t))m='hill';else if(/Гран-при|Формул/i.test(t))m='f1';
    o={main:m,r:{}};}
  DD82.set(d.id,o);return o;}
// потери мастерства вне своей дисциплины (оценка)
const PEN82={f1:{formula:0,endurance:.01,touring:.02,hill:.02,champ:.03,nascar:.1,rally:.12,truck:.08},champ:{f1:.04,formula:.03,nascar:.05,endurance:.03,touring:.04,hill:.05,rally:.14,truck:.08},
  nascar:{champ:.06,touring:.05,endurance:.07,f1:.14,formula:.12,rally:.15,hill:.1,truck:.05},rally:{hill:.02,touring:.05,endurance:.07,f1:.14,formula:.1,champ:.15,nascar:.14,truck:.07},
  endurance:{touring:.01,f1:.05,formula:.03,hill:.03,champ:.06,nascar:.08,rally:.1,truck:.07},touring:{endurance:.02,formula:.04,hill:.03,f1:.08,champ:.08,nascar:.07,rally:.08,truck:.05},
  formula:{f1:.03,endurance:.02,touring:.02,hill:.03,champ:.05,nascar:.1,rally:.12,truck:.08},hill:{touring:.03,rally:.04,endurance:.04,formula:.05,f1:.09,champ:.1,nascar:.12,truck:.08},
  truck:{touring:.05,endurance:.08,rally:.08,hill:.08,f1:.15,formula:.12,champ:.15,nascar:.1}};
function discIn82(d,k,y){const o=dd82(d);if(!o)return false;return (o.r[k]||[]).some(a=>y>=a[0]-1&&y<=a[1]+1);}
function discPen82(d,rc){if(!d||!rc||rc.y<1950||rc.match||rc.dx||d.tester)return 0;const k=rdisc82(rc),o=dd82(d);if(!o||!o.main||o.main===k)return 0;const p=(PEN82[o.main]||{})[k]||0;return discIn82(d,k,rc.y)?Math.min(p,.01):p;}
// в расчёте гонки и в выборе состава — сила пилота в этой дисциплине
// усталость (82.19, раздел 2, п. 4): больше трёх стартов за пять недель до гонки (в NASCAR — больше пяти) — форма ниже на 1 % за каждый лишний, не больше 4 % (оценка);
// вместе с мастерством растёт и риск ошибки — сходы и травмы считаются от него
function tired82(s,id,rc){if(!s||!rc||s.mode==='racer'||rc.match||rc.dx||!(s.dc82&&s.dc82[id]))return 0;const D=rcDays82(rc);if(!D)return 0;const n=s.dc82[id].filter(x=>x[0]!==rc.key&&x[2]<=D.a&&x[1]>D.a-35).length,d=drv82(id),o=d&&dd82(d);
  return clamp(n-(o&&o.main==='nascar'?5:3),0,4)*.01;}
{const f0=mgrDrv;mgrDrv=function(s,id){const r=f0.apply(this,arguments);try{const rc=CTX81.rc;if(!rc||!r||id==='me')return r;const p=discPen82(drv82(id),rc)+tired82(s,id,rc);return p?Object.assign({},r,{sk:Math.max(.3,r.sk-p)}):r;}catch(e){errQuiet(e);return r;}};}
{const f0=startRace;startRace=function(setup){let L=null;try{const rc=setup&&setup.rc;if(rc&&G&&G.mode!=='racer'&&!rc.match&&!rc.dx&&setup.mode!=='calc')(setup.entries||[]).forEach(e=>{const d=e&&e.drv!=='me'&&drv82(e.drv),p=d?discPen82(d,rc)+tired82(G,e.drv,rc):0;if(p){(L=L||[]).push([d,d.sk]);d.sk=Math.max(.3,d.sk-p);}});}catch(e){errQuiet(e);}
  try{return f0.apply(this,arguments);}finally{if(L)L.forEach(x=>{x[0].sk=x[1];});}};}
// строка на карточке пилота
function discLine82(d,y){const o=dd82(d);if(!o||!o.main)return '';const L=Object.keys(o.r).filter(k=>k!==o.main&&DISC_N82[k]&&discIn82(d,k,y));return `дисциплина — ${DISC_N82[o.main]}${L.length?`; гонялся и в: ${L.map(k=>DISC_N82[k]).join(', ')}`:''}`;}

/* ---------- 82.25: ранние «пенсии» ----------
   В старых партиях (0.80 и раньше) случайная травма закрывала карьеру звезды навсегда: Икс — 1971, Андретти — 1968, Пике — 1978 и т. д.
   С 0.81 звёзды уходят по своей настоящей карьере (43b4-stars81.js); здесь — чистка сохранений: чья карьера в истории шла дольше и кто
   не погиб и не покалечен по истории, тот возвращается. Пилот без таблицы карьеры — тоже, если по списку он ещё гоняется: случайная травма
   карьеру закрывает редко (как в истории), и вот тогда — с газетой. */
function unretire82(s){if(!s||!s.retired||s.ret82)return [];s.ret82=1;const back=[];Object.keys(s.retired).forEach(id=>{if(id==='me')return;const d=drv82(id);if(!d)return;const y=s.retired[id];if(d.to<=y)return;
    delete s.retired[id];try{if(typeof star81Gone==='function'&&star81Gone(s,id))return;}catch(e){errQuiet(e);}if(d.to>=s.y)back.push(d);});
  if(back.length){const own=back.filter(d=>(s.drivers||[]).includes(d.id)),oth=back.filter(d=>!own.includes(d)).sort((a,b)=>b.sk-a.sk).slice(0,6);
    try{const was=G;G=s;try{own.forEach(d=>addLog(`${d.n} снова в строю: по истории он гонялся до ${d.to} года — «пенсия» после давней травмы снята, его можно ставить в заявку.`,'good'));
      if(oth.length)addLog(`В гонки вернулись: ${oth.map(d=>d.n).join(', ')} — карьеры идут по истории.`,'hist');}finally{G=was;}}catch(e){errQuiet(e);}}
  return back;}
// ушедший пилот не висит в составе: контракт закрывается, жалованье прекращается (82.25 п. 2)
function retireDrop82(s){if(!s||s.mode==='racer')return;(s.drivers||[]).slice().forEach(id=>{const d=drv82(id);if(!d)return;const gone=drvRetired(s,id)&&!injOf(s,id);if(!gone&&d.to>=s.y)return;
    s.drivers=s.drivers.filter(x=>x!==id);const why=gone?(injNote(s,id)||'карьера закончена'):`последний сезон — ${d.to}`;const tx=typeof STAR81_RET!=='undefined'&&STAR81_RET[id]?' '+STAR81_RET[id]:'';
    addLog(`${d.n} завершает карьеру: ${why}. Контракт закрыт, жалованье больше не платится.`,'');
    pushEvent({kicker:'Команда',own:1,title:`${d.n} завершает карьеру`,deck:why.replace(/^🏥\s*/,''),text:`${d.n} больше не выходит на старт за «${s.company}».${tx} Место в команде свободно — «Гонки» → «Команда».`});});}
