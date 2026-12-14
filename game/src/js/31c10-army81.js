/* ===== 0.81 · экономика (ТЗ 81.26): ВОЕННАЯ ТЕХНИКА В КОНСТРУКТОРЕ — ЧТО ХОЧЕТ АРМИЯ, ОДНА МЕРКА, УЗЛЫ ПО БЛОКУ =====
   Слово автора (Первый автозавод, октябрь 1956): «Что-то странное при попытке создать армейский джип — не понимаю, что хотят и где
   спрос. То же самое по БТР». Было: «мерка — день службы», а строкой ниже — «т·км на 23 % дешевле… фирмы выбирают по тонно-километру»
   (армейский вездеход шёл и гражданским «на бездорожье»); «спрос 0/мес», «цена класса» БТР — как у джипа (эталон был на кузове
   грузовика — 81.28); соперник — американские машины 1941 года; «самая прибыльная — менять нечего» при марже −$1 929; заводу КНР
   1956 года доступны мотор Mercedes-Benz, гидропневматическая подвеска и дисковые тормоза. Теперь:
   1. Военную технику покупает армия своей страны — и только она: гражданская работа «бездорожье» армейский вездеход не берёт, строка
      под ценой говорит «день службы … — армия выбирает по цене дня службы».
   2. «Что хочет армия» — вверху расчёта: что ценит (скорость с грузом, надёжность, мощность, комфорт — веса работы), сколько закупает в
      год, по какой цене, с кем сравнивает (эталон своей страны и блока — 81.28), шанс получить заказ и его объём при этой машине.
   3. Цена класса — у каждого вида своя: она уже считается от эталона своего вида (после 81.28 эталон БТР — на кузове БТР).
   4. «Самая прибыльная» при убытке — честно: «прибыльной сборки нет; ближе всего — …» (правка 31-sheets.js).
   5. Узлы по блоку: заводу КНР с 1949 по 1978 год западные узлы, которых в КНР не делали, недоступны (BLOC_LOCK81); после реформы —
      по истории (Шанхай — Volkswagen, 1984). Список — оценка по разделам 8–9 исследования Китая (советская помощь, своё
      производство); на проверку автору. */
const MIL_GRP81=new Set(Object.keys(TRUCK_USE).filter(u=>TRUCK_USE[u].grp==='mil').flatMap(u=>TRUCK_USE[u].kinds||[]));
const MIL81_C=new Map();   // вид по кузову — раз на кузов (jobFits зовут тысячи раз за расчёт рынка)
function milKind81(md){try{if(!md||!md.b)return null;if(MIL81_C.has(md.b))return MIL81_C.get(md.b);const b=byId(BODIES,md.b),k=b&&b.truck?bodyKind(b):null,r=k&&MIL_GRP81.has(k)?k:null;if(b&&String(md.b).slice(0,3)!=='own')MIL81_C.set(md.b,r);return r;}catch(e){return null;}}
// 1. гражданские работы военную технику не берут
{const f0=jobFits;jobFits=function(u,md){if(md&&!md.probe&&md.b&&MIL81_C.get(md.b)!==null){const U=TRUCK_USE[u];if(U&&U.grp!=='mil'&&milKind81(md))return false;}return f0(u,md);};}
{const f0=truckHead;truckHead=function(md){const k=milKind81(md);if(!k)return f0.apply(this,arguments);const keep=TUSE.slice();
  try{for(let i=TUSE.length-1;i>=0;i--)if(TRUCK_USE[TUSE[i]].grp!=='mil'||!(TRUCK_USE[TUSE[i]].kinds||[]).includes(k))TUSE.splice(i,1);const r=f0.apply(this,arguments);if(r)r.army81=1;return r;}finally{TUSE.splice(0,TUSE.length,...keep);}};}
// 2. что хочет армия
const MIL_SC_N81={vT:'скорость с грузом',mtbf:'надёжность',hp:'мощность',comf:'удобство экипажа'};
function armyWantHTML81(md,s){const k=milKind81(md);if(!k||!s)return '';const c=s.country,u=Object.keys(TRUCK_USE).find(x=>TRUCK_USE[x].grp==='mil'&&(TRUCK_USE[x].kinds||[]).includes(k));if(!u)return '';const U=TRUCK_USE[u];
  let pool=0,R=null,ref=null,E=null;try{pool=jobOwnPool(u,c,s)*12;}catch(e){errQuiet(e);}try{R=rivalRef(md,s.y);}catch(e){errQuiet(e);}try{ref=refPrice(md,s);}catch(e){errQuiet(e);}try{E=designEval({...md,id:-11,status:'prod',launched:mi(s)},s,null);}catch(e){errQuiet(e);}
  const sc=U.sc||{},tot=Object.values(sc).reduce((a,b)=>a+b,0)||1,want=Object.keys(sc).sort((a,b)=>sc[b]-sc[a]).map(x=>`${MIL_SC_N81[x]||x} ${Math.round(sc[x]/tot*100)} %`).join(', ');
  const yr=E&&E.d>0?Math.round(E.d*12):0,sh=pool>0?clamp(yr/pool,0,1):0,war=(()=>{try{return econ(s.y,s.m,c).war;}catch(e){return false;}})();
  const chance=pool>0?(yr<1?'заказа не будет: армия выберет соперника':sh>=0.5?`высокий — около ${Math.round(sh*100)} % закупки`:sh>=0.15?`средний — около ${Math.round(sh*100)} % закупки`:`низкий — около ${Math.round(sh*100)} % закупки`):'армия этого вида сейчас не закупает';
  return `<div class="card" style="margin-top:10px;padding:8px 10px"><b>🪖 Что хочет армия · ${esc(COUNTRIES[c].name)}, ${s.y}</b>
    <p class="small" style="margin-top:4px">Покупатель один — армия своей страны, по заказу, а не на рынке. Закупает ${pool>0?`около ${fmtN(Math.round(pool))} в год${war?' (война — больше)':''}`:'сейчас — ничего'}; ценит: ${esc(want)}; мерка — ${esc(U.un||'день службы')}.</p>
    <p class="small" style="margin-top:4px">С чем сравнивает: ${R?`«${esc(R.name||'')}»${R.y?`, ${R.y}`:''}`:'эталон класса'} · цена класса ≈ ${ref?money(Math.round(ref/10)*10):'—'}.</p>
    <p class="small ${yr>0?'':'warn'}" style="margin-top:4px">Шанс получить заказ: <b>${esc(chance)}</b>${yr>0&&E?` · объём ≈ ${fmtN(yr)} в год по ${money(Math.round(E.price/10)*10)}`:''}.</p></div>`;}
// 5. узлы по блоку: завод КНР 1949–1978 — без западных узлов, которых в КНР не делали
const BLOC_LOCK81={cn:{e18:1979,e70:1979,e19:1984,c12:1979,k7:1979,k8:1979,g11:1979,e22:1979,e28:1979}};
function blocLocked81(s,p){if(!s||!p||p.own)return false;const L=BLOC_LOCK81[s.country];if(!L||L[p.id]==null)return false;return s.y>=1949&&s.y<L[p.id];}
{const f0=unlockedP;unlockedP=function(arr,s){const r=f0.apply(this,arguments);try{if(s&&BLOC_LOCK81[s.country]&&Array.isArray(r))return r.filter(p=>!blocLocked81(s,p));}catch(e){errQuiet(e);}return r;};}
