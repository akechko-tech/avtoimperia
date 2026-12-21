/* ===== 0.82: ПОДБОР ЦЕНЫ БЕЗ ДОЛГИХ ПАУЗ =====
   Замер на сохранениях автора (настольный Chromium): «Следующий месяц» на вкладке «Завод» — 3–4 с у Хонды 1971 года, 1–1,5 с у других.
   Совет «прибыль с модели будет выше при цене …» пробует 10–11 цен каждой модели во всех странах и каждый раз заново считает то, что от
   цены не зависит: силу классов и марок, доходы, охват, условия фирм. На время одного подбора эти величины запоминаются (итог тот же до
   последнего знака — memo82.js), а в игре подбор для «Дел» идёт не посреди хода, а после него, по модели за раз. */
const MEMO82={on:0,m:null,s:null};
function memo82On(s,fn){if(MEMO82.on)return fn();MEMO82.on=1;MEMO82.m=new Map();MEMO82.s=s;try{return fn();}finally{MEMO82.on=0;MEMO82.m=null;MEMO82.s=null;}}
// ключ — имя и простые доводы; партия — та же, модель — по номеру; незнакомый довод — считаем как обычно
function memo82Wrap(n,f){return function(){if(!MEMO82.on)return f.apply(this,arguments);let k=n;for(let i=0;i<arguments.length;i++){const a=arguments[i],t=typeof a;
      if(a===MEMO82.s)k+='|s';else if(t==='string'||t==='number'||a==null||t==='boolean')k+='|'+a;else if(t==='object'&&a.id!=null&&a.status&&!a.probe)k+='|m'+a.id;else return f.apply(this,arguments);}
    k+='|'+(typeof REFC!=='undefined'?REFC:'')+(AD82_F.has(n)&&MEMO82.s?'|'+MEMO82.s.ad:'');const M=MEMO82.m;if(M.has(k))return M.get(k);const v=f.apply(this,arguments);if(MEMO82.m)MEMO82.m.set(k,v);return v;};}
// не берутся: modelExtrasB, modelExtrasP, foreignCeil80, tariffOf, unitCost — от пробной цены зависят
const MEMO82_F=['econ','households','incomeOf','affordK','appeal','reachOf','bikeReach','kappa','firmTerms','brandK','fleetOf','prefP','segAnnual','ghostShare','brandsN','compWeights','motoSplit80','mq','modelCap80','homeNew80','adEff80','truckPool','rivalRef','shipCostTo','refPrice'];
MEMO82_F.forEach(n=>{try{const f=eval(n);if(typeof f==='function')eval(n+'=memo82Wrap("'+n+'",f)');}catch(e){errQuiet(e);}});
// реклама (31z4-ad80.js) перебирает 11 бюджетов каждый ход: от бюджета зависят только условия фирмы и охват — остальное одно на весь перебор
const AD82_F=new Set(['firmTerms','reachOf','bikeReach','mq','brandK']);
{const f0=adEff80;adEff80=function(s){return memo82On(s,()=>f0.call(this,s));};}
{const f0=bestPriceFor;bestPriceFor=function(md,s){return memo82On(s,()=>f0.call(this,md,s));};}
/* ---------- в игре подбор для «Дел» — после хода, по модели за раз, когда игрок ничего не делает ---------- */
const BP82={q:[],t:0,m:-1,hit:0,busy:0};
function bp82Key(md,s){return md.id+'|'+mi(s)+'|'+md.price+'|'+PART_KEYS.map(k=>md[k]).join('');}   // тот же ключ, что у BP_CACHE в 17-advisor.js
function bp82(md,s){const k=bp82Key(md,s);if(BP_CACHE.has(k))return BP_CACHE.get(k);if(BP82.m!==mi(s)){BP82.m=mi(s);BP82.q=[];BP82.hit=0;}if(!BP82.q.includes(md.id))BP82.q.push(md.id);bp82Plan(900);return {gain:0,price:md.price,v:0,wait:1};}
function bp82Plan(ms){if(BP82.t)return;BP82.t=setTimeout(()=>{BP82.t=0;try{bp82Run();}catch(e){errQuiet(e);BP82.q=[];}},ms);}
function bp82Free(){return !!G&&!R&&!auto&&!(typeof FL!=='undefined'&&FL.on)&&!(typeof REEL!=='undefined'&&REEL)&&MS.hidden&&!(typeof SAGAP!=='undefined'&&SAGAP);}
function bp82Run(){const s=G;if(!s||BP82.m!==mi(s)||!BP82.q.length)return;if(!bp82Free()){bp82Plan(2500);return;}
  const md=s.models.find(m=>m.id===BP82.q[0]);BP82.q.shift();if(md&&md.status==='prod'){const b=bestPriceFor(md,s);if(b.gain>0.12&&b.price!==md.price)BP82.hit=1;}
  if(BP82.q.length){bp82Plan(250);return;}
  if(BP82.hit&&tab==='plant'&&sheet.hidden&&PW.hidden&&!s.pending.length&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))){BP82.hit=0;const y=window.scrollY;render();window.scrollTo(0,y);}}
