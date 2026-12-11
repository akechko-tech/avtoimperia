/* ================= 0.80, блок 4 (ТЗ 8.27): «УЛУЧШИТЬ УЗЕЛ ЭТОЙ МОДЕЛИ» — И МОДЕЛЬ ПОЛУЧАЕТ УЗЕЛ =================
   Слово автора: «Предложил улучшить узел — нажал кнопки — улучшил экономичность, но это не мой двигатель на этом мото…
   11 месяцев и деньги потрачены зря».
   Было: кнопка в карточке модели открывала свою разработку — на выходе НОВЫЙ узел, а модель оставалась с прежним; поставить
   узел на модель в выпуске было нельзя вовсе, газета предлагала только новую модель.
   Стало:
     • свой узел ставится на модель в выпуске: переналадка стоит денег, и выпуск встаёт на недели. Цена — та же оснастка,
       что у новой модели, но только за этот узел (его доля в оснастке — RETOOL_W: мотор 35 %, рама 25 %, кузов 20 %, коробка 10 %,
       тормоза и колёса по 5 %). Простой: мотор и рама — 4 недели, кузов — 3, коробка — 2, тормоза и шины — без простоя
       (оценка: источника по простою на замену одного узла нет — «на проверку автору»). У модели в КБ узел меняется без денег;
     • проект, начатый из карточки модели, помнит модель: когда КБ закончит, газета спрашивает — «Поставить на „…“» (цена
       и простой) или «Оставить для новой модели»; патент — своей газетой, установке он не мешает;
     • до старта в окне своей разработки сказано, что получит модель: когда, за сколько, на сколько встанет выпуск и как это
       оценит покупатель;
     • в карточке модели — готовые свои узлы, которые ей подходят, с кнопкой «Поставить»; совет в «Делах», если готовый узел
       не стоит ни на одной модели (так ставятся и узлы, сделанные «для модели» в партиях 0.77);
     • разные слова: «Улучшить узел» (★) — прибавка сразу у всех машин с этим узлом; «Свой узел» (🧪) — новая деталь.
   Свой мотор Хонды Dream D вместо DKW — со стартовым пакетом героя (8.19, 8.23, блок 5). */
const SWAP_WEEKS={e:4,c:4,b:3,g:2,k:0,w:0};
function swapWeeks(k){return SWAP_WEEKS[k]||0;}
function swapWord(k,mo){return (mo?{e:'мотор',g:'передача',c:'рама',w:'шины',k:'тормоз',b:'седло'}:{e:'мотор',g:'коробка',c:'рама',w:'шины',k:'тормоза',b:'кузов'})[k]||'узел';}
function swapCost(s,md,k,id){const m2={...md,[k]:id},sh=RETOOL_W[k]||0.05;let c=toolingBase(m2,s)*sh;
  try{if(s.plantVal>0&&!md.legend)c=Math.max(c,RETOOL_K*retoolTechK(s)*capUnitCost(s)*toolingUnits(m2,s)*sh);}catch(e){errQuiet(e);}
  return Math.max(50,Math.round(c/50)*50);}
function swapWhy(s,md,k,id,free){if(!md||!OWN_CAT[k])return 'нет модели';if(md.status!=='prod'&&md.status!=='dev')return 'модель не в выпуске и не в КБ';if(md[k]===id)return 'этот узел уже стоит на модели';
  const mo=isMoto(md),x=byId(OWN_CAT[k].arr(),id);if(!x)return 'такого узла нет';if(!!x.moto!==mo)return mo?'узел автомобильный':'узел мотоциклетный';
  if(!partsFor(k,s,mo,md).some(z=>z.id===id))return 'узел ещё не открыт';
  if(k==='b'){const b0=byId(BODIES,md.b);if(bodyKind(x)!==bodyKind(b0)||!!x.truck!==!!(b0&&b0.truck))return 'кузов другого вида техники';try{if(kindKey({...md,b:id})!==kindKey(md))return 'с этим кузовом машина уйдёт в другой класс';}catch(e){errQuiet(e);}}
  if(k==='w'&&bodyTrk(md)!==!!x.trk)return bodyTrk(md)?'гусеничной машине нужны гусеницы':'колёсной машине нужны шины';
  if(md.halt>0)return 'переналадка уже идёт';
  if(!free&&md.status==='prod'&&noPay(s,swapCost(s,md,k,id)))return 'не хватает денег на переналадку';return '';}
// что замена даст: оценка покупателя и себестоимость
function swapGain(s,md,k,id){const m2={...md,[k]:id};let S1=1,S0=1,dC=0;try{S1=classCompare(m2,s,s.country).S;S0=classCompare(md,s,s.country).S;dC=unitCost(m2,s)-unitCost(md,s);}catch(e){errQuiet(e);return null;}
  return {dS:S1/Math.max(1e-6,S0),dC,op:overpower(m2)&&!overpower(md)};}
function swapGainTxt(G2){if(!G2)return '';const p=(G2.dS-1)*100;
  return `${Math.abs(p)<0.05?'покупатель разницы не увидит':`покупатель оценит машину на ${Math.abs(p).toFixed(1).replace('.',',')} % ${p>0?'выше':'ниже'}`}, заводу она обойдётся ${Math.abs(G2.dC)<0.5?'во столько же':`на ${money(Math.abs(Math.round(G2.dC)))} ${G2.dC>0?'дороже':'дешевле'}`}${G2.op?'; рама этот мотор не держит':''}`;}
function swapDo(s,md,k,id){if(swapWhy(s,md,k,id))return false;const arr=OWN_CAT[k].arr(),old=byId(arr,md[k]),x=byId(arr,id),mo=isMoto(md),wd=swapWord(k,mo);
  if(md.status==='dev'){md[k]=id;addLog(`В проекте «${md.name}» теперь ${wd}: ${x.name}.`,'good');return true;}
  const c=swapCost(s,md,k,id),w=swapWeeks(k);s.cash-=c;md[k]=id;if(w>0)md.halt=Math.min(1,w/4.33);(md.swaps=md.swaps||[]).push({t:mi(s),k,from:old?old.id:'',to:id,c});if(md.swaps.length>8)md.swaps.shift();
  addLog(`«${md.name}»: ${wd} — теперь ${x.name}${old?` вместо «${old.name}»`:''}. Переналадка — ${money(c)}${w?`, выпуск встанет на ${w} ${plural(w,'неделю','недели','недель')}`:', без простоя'}. Машины на складе остаются с прежним узлом.`,'good');return true;}
// готовые свои узлы, которые можно поставить на эту модель
function swapReady(s,md){if(!md||!(s.custom||[]).length||(md.status!=='prod'&&md.status!=='dev'))return [];const mo=isMoto(md);
  return (s.custom||[]).filter(x=>OWN_CAT[x.k]&&!!x.moto===mo&&md[x.k]!==x.id&&!swapWhy(s,md,x.k,x.id,true)).map(x=>({x,G:swapGain(s,md,x.k,x.id),c:md.status==='prod'?swapCost(s,md,x.k,x.id):0,w:md.status==='prod'?swapWeeks(x.k):0}));}
function swapBtnTxt(o){return `Поставить${o.c?` · ${money(o.c)}`:''}${o.w?`, ${o.w} нед. простоя`:''}`;}
// карточка модели: готовые узлы и честные названия двух разных дел
{const f0=ownModelLine;ownModelLine=function(md,s){let h=f0(md,s);
    h=h.replace('🧪 Улучшить узел этой модели','🧪 Свой узел для этой модели');
    try{const L=swapReady(s,md);if(L.length)h+=`<div class="swap80" id="swap-${md.id}">${L.slice(0,4).map(o=>`<p class="small" style="margin-top:6px">🧪 Готов свой узел: <b>${esc(o.x.name)}</b> (${swapWord(o.x.k,isMoto(md))}) — ${swapGainTxt(o.G)}. <button class="btn sm" data-act="mdSwap" data-id="${md.id}" data-k="${o.x.k}" data-x="${o.x.id}" ${md.status==='prod'&&noPay(s,o.c)?'disabled':''} ${md.status==='prod'?crAttr(s,o.c):''}>${swapBtnTxt(o)}</button></p>`).join('')}</div>`;
      if(/data-act="ownFromMd"/.test(h))h+=`<p class="small muted" style="margin-top:4px">Свой узел — новая деталь: когда КБ её закончит, её можно поставить на эту модель (переналадка) или оставить для новой. Улучшение узла (★, в карточке КБ) — прибавка сразу у всех машин с этим узлом.</p>`;}catch(e){errQuiet(e);}
    return h;};}
// окно своей разработки, пришли от модели: что получит модель
function swapPlanHTML(s,md,P,d){if(!md||!P||!P.x||!d)return '';const k=d.k,mo=isMoto(md);if(!!d.moto!==mo)return '';
  const into=typeof ownIntoOf==='function'?ownIntoOf(s,d):null;
  if(into&&md[k]===into.id)return `<p class="small" style="margin-top:8px">«${esc(md.name)}» уже ездит с этим узлом: доводка придёт на неё сама, без переналадки, — около ${P.months} мес.</p>`;
  if(md.status!=='prod'&&md.status!=='dev')return '';
  // оценка: черты будущего узла на этой модели (узел ещё не существует — ставим его временно)
  const id='__sw'+((swapPlanHTML.n=(swapPlanHTML.n||0)+1)),x={...P.x,id},arr=OWN_CAT[k].arr();let G2=null,c=0;
  try{OWN_MAP[id]=x;OWN_ARR[id]=arr;G2=swapGain(s,md,k,id);c=md.status==='prod'?swapCost(s,md,k,id):0;}catch(e){errQuiet(e);}finally{delete OWN_MAP[id];delete OWN_ARR[id];}
  const w=md.status==='prod'?swapWeeks(k):0,when=typeof miDateIn==='function'?miDateIn(mi(s)+P.months):`через ${P.months} мес.`;
  return `<div class="card" style="margin-top:10px;background:var(--panel2)"><div class="label">Что получит «${esc(md.name)}»</div><p class="small" style="margin-top:6px">КБ закончит узел ${esc(when)} (около ${P.months} мес., ${money(P.cost)}). Тогда газета спросит: поставить его на «${esc(md.name)}» или оставить для новой модели.${md.status==='prod'?` Переналадка — около <b>${money(c)}</b>${w?`, выпуск встанет на ${w} ${plural(w,'неделю','недели','недель')}`:', без простоя'}.`:' Модель ещё в КБ — узел встанет без переналадки.'}${G2?` По расчёту ${swapGainTxt(G2)}.`:''}</p></div>`;}
{const o0=openSheet;let busy=false;
  // вставка в лист своей разработки: перед кнопкой «Начать» (лист собирает 16c-own.js одной строкой)
  const o1=openOwn;openOwn=function(k,moto){if(busy)return o1.apply(this,arguments);busy=true;const os=openSheet;
    openSheet=function(h){try{const s=G,md=OWN_UI.md!=null?(s.models||[]).find(m=>m.id===OWN_UI.md):null;
        if(md&&ownDraft&&ownDraft.base&&typeof h==='string'&&/data-act="ownStart"/.test(h)){const P=ownPreview(s,ownDraft),add=P&&!P.why?swapPlanHTML(s,md,P,ownDraft):'';if(add)h=h.replace(/<button class="btn primary block"[^>]*data-act="ownStart"/,m=>add+m);}}catch(e){errQuiet(e);}
      return os.call(this,h);};
    try{return o1.apply(this,arguments);}finally{openSheet=os;busy=false;}};}
// действия (ACT.ownStart, ACT.mdSwap) — в 61b-swap80.js: таблица действий создаётся позже этого файла
// КБ закончило узел «для модели»: поставить или оставить
function swapOffer(s,md,x){const why=swapWhy(s,md,x.k,x.id,true);if(why)return false;const G2=swapGain(s,md,x.k,x.id),c=md.status==='prod'?swapCost(s,md,x.k,x.id):0,w=md.status==='prod'?swapWeeks(x.k):0,mo=isMoto(md);
  pushEvent({own:1,noArt:1,loud:1,carId:md.id,kicker:'КБ · свой узел',title:`«${x.name}» — на «${md.name}»?`,deck:md.status==='prod'?`Переналадка ${money(c)}${w?` · простой ${w} нед.`:''}`:'Модель ещё в КБ',
    text:`Узел готов — ${swapWord(x.k,mo)} «${x.name}». Вы начинали его для «${md.name}».\n${md.status==='prod'?`Поставить на «${md.name}»: переналадка — ${money(c)}${w?`, выпуск встанет на ${w} ${plural(w,'неделю','недели','недель')}`:', без простоя'}. `:'Модель ещё в КБ — узел встанет без переналадки. '}${G2?capF(swapGainTxt(G2))+'.':''}\nМожно и оставить узел для новой модели: в конструкторе он стоит рядом с покупными. Поставить позже — кнопкой в карточке модели.`,
    choices:[[`Поставить на «${md.name}»${c?` · ${money(c)}`:''}`,`swap80:${md.id}:${x.k}:${x.id}`],['Оставить для новой модели','ok']]},true);return true;}
{const d0=ownDone;ownDone=function(s,pj){const n0=(s.custom||[]).length,into=typeof ownIntoOf==='function'&&pj&&pj.sp?ownIntoOf(s,pj.sp):null;d0.apply(this,arguments);
    try{const md=pj&&pj.forMd!=null?(s.models||[]).find(m=>m.id===pj.forMd):null,x=into||((s.custom||[]).length>n0?s.custom[s.custom.length-1]:null);
      // газета о готовом узле говорила только о новой модели — теперь и о модели в выпуске
      const ev=(s.pending||[]).slice().reverse().find(e=>e&&e.kicker==='КБ · своя разработка');if(ev&&typeof ev.text==='string')ev.text=ev.text.replace('Поставьте узел на новую модель: в конструкторе он стоит рядом с покупными.','Поставьте узел на новую модель — в конструкторе он стоит рядом с покупными — или на модель в выпуске: кнопка «Поставить» в её карточке.');
      if(md&&x&&md[x.k]!==x.id)swapOffer(s,md,x);}catch(e){errQuiet(e);}};}
{const r0=resolve;resolve=function(key){if(typeof key==='string'&&/^swap80:/.test(key)){const s=G,[,mdId,k,id]=key.split(':'),md=(s.models||[]).find(m=>String(m.id)===mdId);s.pending.shift();
      if(md){const why=swapWhy(s,md,k,id);if(why)addLog(`«${md.name}»: узел не поставлен — ${why}. Поставить позже — кнопкой в карточке модели.`,'bad');else swapDo(s,md,k,id);}
      try{save();render();flushToasts();}catch(e){errQuiet(e);}return;}
    return r0.apply(this,arguments);};}
// совет: готовый свой узел не стоит ни на одной модели, а модели в выпуске он подходит и нужен
function swapAdvice(s,add){if(!s||s.mode==='racer'||!(s.custom||[]).length)return;const used=new Set();(s.models||[]).forEach(m=>{if(m.status!=='off')PART_KEYS.forEach(k=>used.add(m[k]));});
  let best=null;(s.custom||[]).filter(x=>OWN_CAT[x.k]&&!used.has(x.id)).forEach(x=>{(s.models||[]).filter(m=>m.status==='prod').forEach(md=>{if(swapWhy(s,md,x.k,x.id))return;const G2=swapGain(s,md,x.k,x.id);if(!G2||G2.dS<1.01||G2.op)return;
      if(!best||G2.dS>best.G.dS)best={x,md,G:G2,c:swapCost(s,md,x.k,x.id),w:swapWeeks(x.k)};});});
  if(best&&s.cash>best.c*2)add(50,'🧪',`Свой узел «${best.x.name}» готов, но не стоит ни на одной модели. На «${best.md.name}»: ${swapGainTxt(best.G)}.`,swapBtnTxt(best),()=>{swapDo(s,best.md,best.x.k,best.x.id);return 'mdc'+best.md.id;},'models');}
{const a0=adviceList;const w=function(s){const L=a0.apply(this,arguments);try{const X=[];swapAdvice(s,(p,icon,text,btn,run,tab)=>X.push({p,icon,text,btn,run,tab}));if(X.length){X.forEach(t=>L.push(t));L.sort((a,b)=>(b.p||0)-(a.p||0));}}catch(e){errQuiet(e);}return L;};w.orig=a0.orig||a0;adviceList=w;}
