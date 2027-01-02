/* ================= 0.89 (89.8): ОДИН ЛИСТ «ПЕРЕОСНАСТИТЬ» — НЕСКОЛЬКО УЗЛОВ, ОДИН ПРОСТОЙ =================
   Было: лист замены показывал один узел; после мотора линия вставала, и раму, коробку, второй свой узел поставить было нельзя
   («переналадка уже идёт») — каждая замена ждала своего месяца и своей остановки.
   Стало:
     • один лист на всю машину: сверху узлы (что стоит и что ставим; нажали — список замен), внизу закреплены итог и кнопка.
       Итог — по новой машине целиком, а не суммой строк: оценка, себестоимость, мощность, масса, скорость, разгон, прибыль;
       до общей кнопки выбор ничего не тратит;
     • деньги — сумма оснасток выбранных узлов (16c2-swap80.js), простой — один, по самому долгому узлу;
     • мотор сильнее рамы — в строке рамы сказано, сколько она держит, там же «Добавить раму»; список рам — только те, что держат.
       Без новой рамы можно, но кнопка предупреждает;
     • линия уже стоит — узел добавляется в ту же остановку: платите за узел, простой растёт, только если новый узел дольше;
     • газета о готовом своём узле: «Поставить на …», «Поставить вместе с другими узлами» (тот же лист, узел уже выбран) или «Оставить».
       Второй готовый узел в том же месяце — в ту же остановку;
     • модель в КБ — тот же лист, без денег и простоя; кузов меняется только там;
     • совет в «Делах» ставит все готовые свои узлы модели разом.
   Простой хранит md.halt (доля месяца): ставят его этот файл и рестайлинг (17i-age82.js), снимает ход месяца (13-turn.js). */
// ---------- расчёт ----------
function refitNm89(md,k){return (isMoto(md)?{e:'Мотор',g:'Передача',c:'Рама',w:'Шины',k:'Тормоз',b:'Седло'}:{e:'Мотор',g:'Коробка',c:'Рама',w:bodyTrk(md)?'Гусеницы':'Шины',k:'Тормоза',b:'Кузов'})[k]||'Узел';}
const refitKeys89=(md,ch)=>PART_KEYS.filter(k=>ch&&ch[k]&&ch[k]!==md[k]);
const refitMd89=(md,ch)=>({...md,...ch});
function refitCost89(s,md,ch){if(md.status!=='prod')return 0;return refitKeys89(md,ch).reduce((a,k)=>a+swapCost(s,md,k,ch[k]),0);}
// простой: w — всего по самому долгому узлу, add — сколько недель прибавится к уже идущей остановке, n и m — машины и прибыль за add
function refitHalt89(s,md,ch){if(md.status!=='prod')return {w:0,add:0,n:0,m:0,on:0};const on=Math.round((md.halt||0)*4.33),w=refitKeys89(md,ch).reduce((a,k)=>Math.max(a,swapWeeks(k)),0),add=Math.max(0,w-on);
  const n=Math.round(Math.max(0,md.lastMade||md.vol||0)*Math.min(1,add/4.33));let u=0;try{u=Math.max(0,(md.price||0)*(1-dMargin(s))-unitCost(md,s));}catch(e){errQuiet(e);}return {w,add,n,m:Math.round(n*u),on};}
function refitGain89(s,md,ch){const m2=refitMd89(md,ch);try{return {dS:classCompare(m2,s,s.country).S/Math.max(1e-6,classCompare(md,s,s.country).S),dC:unitCost(m2,s)-unitCost(md,s),op:overpower(m2)&&!overpower(md)};}catch(e){errQuiet(e);return null;}}
// узел k=id при остальных выбранных узлах
function refitNodeWhy89(s,md,ch,k,id){return swapWhy(s,{...refitMd89(md,ch),[k]:md[k]},k,id,true);}
function refitWhy89(s,md,ch){const K=refitKeys89(md,ch);if(!K.length)return 'ничего не выбрано';for(const k of K){const w=refitNodeWhy89(s,md,ch,k,ch[k]);if(w)return refitNm89(md,k).toLowerCase()+': '+w;}
  if(md.status==='prod'&&noPay(s,refitCost89(s,md,ch)))return 'не хватает денег на переналадку';return '';}
// рама под мотор: из тех, что держат, — лучшая для покупателя, при равенстве дешевле
function refitFrame89(s,md,ch){const m2=refitMd89(md,ch);if(!overpower(m2))return null;let best=null;
  try{partsFor('c',s,isMoto(md),md).forEach(x=>{if(x.id===m2.c||!!x.moto!==isMoto(md))return;const t={...m2,c:x.id};if(overpower(t)||x.id!==md.c&&refitNodeWhy89(s,md,ch,'c',x.id))return;
    const S=classCompare(t,s,s.country).S,c=partCost(x,s);if(!best||S>best.S*1.0005||S>best.S*0.9995&&c<best.c)best={x,S,c};});}catch(e){errQuiet(e);}return best&&best.x;}
// мотор вместе с рамой, если прежняя его не держит (только когда беда новая, а не была и до замены): для оценки в списке и для совета
function refitPair89(s,md,ch){if(!ch.e||ch.e===md.e||!overpower(refitMd89(md,ch))||overpower(md))return ch;const f=refitFrame89(s,md,ch);return f?{...ch,c:f.id}:ch;}
function refitDo89(s,md,ch){const why=refitWhy89(s,md,ch);if(why)return false;const K=refitKeys89(md,ch),nm=k=>byId(OWN_CAT[k].arr(),ch[k]).name,mo=isMoto(md);
  if(md.status==='dev'){K.forEach(k=>{md[k]=ch[k];});addLog(`В проекте «${md.name}» теперь ${K.map(k=>`${swapWord(k,mo)}: ${nm(k)}`).join('; ')}.`,'good');refitNews89(s,md);return true;}
  const c=refitCost89(s,md,ch),H=refitHalt89(s,md,ch),cs=K.map(k=>swapCost(s,md,k,ch[k]));
  const what=K.map(k=>{const o=byId(OWN_CAT[k].arr(),md[k]);return `${swapWord(k,mo)} — теперь ${nm(k)}${o?` вместо «${o.name}»`:''}`;}).join('; ');
  s.cash-=c;md.swaps=md.swaps||[];K.forEach((k,i)=>{md.swaps.push({t:mi(s),k,from:md[k]||'',to:ch[k],c:cs[i]});md[k]=ch[k];});if(md.swaps.length>16)md.swaps=md.swaps.slice(-16);
  if(H.w>0)md.halt=Math.max(md.halt||0,Math.min(1,H.w/4.33));
  try{BFC.clear();BP_CACHE.clear();}catch(e){errQuiet(e);}   // прогноз прибыли и лучшая цена помнят прежние узлы
  addLog(`«${md.name}»: ${what}. Переналадка — ${money(c)}, ${H.add?(H.on?`простой вырастет до ${H.w} ${plural(H.w,'недели','недель','недель')}`:`выпуск встанет на ${H.w} ${plural(H.w,'неделю','недели','недель')}`):H.w?'в ту же остановку, простой не растёт':'без простоя'}. Машины на складе остаются с прежними узлами.`,'good');refitNews89(s,md);return true;}
// ---------- газета о готовом своём узле ----------
function swapOfferEv89(s,md,x){if(swapWhy(s,md,x.k,x.id,true))return null;const ch={[x.k]:x.id},G2=refitGain89(s,md,ch),prod=md.status==='prod',c=refitCost89(s,md,ch),H=refitHalt89(s,md,ch),mo=isMoto(md);
  const stop=H.add?(H.on?`простой вырастет до ${H.w} ${plural(H.w,'недели','недель','недель')}`:`выпуск встанет на ${H.w} ${plural(H.w,'неделю','недели','недель')}`):H.w?'линия уже стоит, узел встанет в ту же остановку':'без простоя';
  return {own:1,noArt:1,loud:1,carId:md.id,kicker:'КБ · свой узел',title:`«${x.name}» — на «${md.name}»?`,deck:prod?`Переналадка ${money(c)}${H.add?` · простой ${H.w} нед.`:''}`:'Модель ещё в КБ',
    text:`Узел готов — ${swapWord(x.k,mo)} «${x.name}». Вы начинали его для «${md.name}».\n${prod?`Поставить на «${md.name}»: переналадка — ${money(c)}, ${stop}. `:'Модель ещё в КБ — узел встанет без переналадки. '}${G2?capF(swapGainTxt(G2))+'.':''}\n${G2&&G2.op?'Раму прочнее можно поставить вместе с мотором. ':''}${prod?'Если менять и другие узлы — лучше сразу: простой один на всех. ':''}Можно и оставить узел для новой модели: в конструкторе он стоит рядом с покупными. Поставить позже — кнопкой в карточке модели.`,
    choices:[[`Поставить на «${md.name}»${c?` · ${money(c)}`:''}`,`swap80:${md.id}:${x.k}:${x.id}`],['Поставить вместе с другими узлами',`refit89:${md.id}:${x.k}:${x.id}`],['Оставить для новой модели','ok']]};}
const refitKey89=ev=>{const c=ev&&(ev.choices||[]).find(c=>/^refit89:/.test(c[1]));return c?c[1].split(':'):null;};
// узел уже поставили — газета о нём не нужна; поставили другой — цена и простой в ней другие
function refitNews89(s,md){try{if(!(s.pending||[]).length)return;s.pending=s.pending.filter(ev=>{const q=refitKey89(ev);if(!q||q[1]!==String(md.id))return true;if(md[q[2]]===q[3])return false;
    const x=byId(OWN_CAT[q[2]].arr(),q[3]),n=x&&swapOfferEv89(s,md,x);if(n)['deck','text','choices'].forEach(k=>{ev[k]=n[k];});return true;});}catch(e){errQuiet(e);}}
{const r0=resolve;resolve=function(key){const s=G;
    if(typeof key==='string'&&/^refit89:/.test(key)){const [,id,k,x]=key.split(':'),md=(s.models||[]).find(m=>String(m.id)===id);
      // газета ждёт под листом: закрыли лист, ничего не поставив, — она вернётся
      if(md&&!swapWhy(s,md,k,x,true)){evHold=1;refitOpen89(s,md,{ch:{[k]:x}});return;}
      s.pending.shift();try{save();render();}catch(e){errQuiet(e);}return;}
    return r0.apply(this,arguments);};}
// ---------- совет в «Делах»: все готовые свои узлы модели — одной переналадкой ----------
function swapAdvice(s,add){if(!s||s.mode==='racer'||!(s.custom||[]).length)return;const used=new Set();(s.models||[]).forEach(m=>{if(m.status!=='off')PART_KEYS.forEach(k=>used.add(m[k]));});
  const free=(s.custom||[]).filter(x=>OWN_CAT[x.k]&&!used.has(x.id));if(!free.length)return;let best=null;
  (s.models||[]).filter(m=>m.status==='prod').forEach(md=>{const L=free.filter(x=>!swapWhy(s,md,x.k,x.id)).map(x=>{const ch=refitPair89(s,md,{[x.k]:x.id});return {x,ch,G:refitGain89(s,md,ch)};}).filter(o=>o.G&&o.G.dS>=1.01&&!o.G.op).sort((a,b)=>b.G.dS-a.G.dS);
    if(!L.length)return;let ch=L[0].ch,G1=L[0].G;const X=[L[0].x];
    L.slice(1).forEach(o=>{if(refitKeys89(md,ch).some(k=>o.ch[k]))return;const c2={...ch,...o.ch},g=refitGain89(s,md,c2);if(g&&!g.op&&g.dS>G1.dS*1.005&&!refitWhy89(s,md,c2)){ch=c2;G1=g;X.push(o.x);}});
    if(!best||G1.dS>best.G.dS)best={md,ch,G:G1,X};});
  if(!best)return;const c=refitCost89(s,best.md,best.ch),H=refitHalt89(s,best.md,best.ch);if(!(s.cash>c*2)||refitWhy89(s,best.md,best.ch))return;
  const nx=best.ch.c&&!best.X.some(x=>x.k==='c')?byId(OWN_CAT.c.arr(),best.ch.c):null,fr=nx?` Вместе с рамой «${nx.name}»: прежняя мотор не держит.`:'';
  add(50,'🧪',best.X.length===1?`Свой узел «${best.X[0].name}» готов, но не стоит ни на одной модели. На «${best.md.name}»: ${swapGainTxt(best.G)}.${fr}`
    :`Готовы свои узлы — ${best.X.map(x=>`«${x.name}»`).join(', ')}, — но не стоят ни на одной модели. На «${best.md.name}» все сразу, за один простой: ${swapGainTxt(best.G)}.${fr}`,swapBtnTxt({c,w:H.add}),()=>{refitDo89(s,best.md,best.ch);return 'mdc'+best.md.id;},'models');}
// ---------- лист ----------
let RF89=null;
const rfPc89=(r,z)=>{const p=(r-1)*100;return Math.abs(p)<0.05?`<span class="muted">${z||'как сейчас'}</span>`:`<b class="${p>0?'good':'bad'}">${p>0?'+':'−'}${Math.abs(p).toFixed(1).replace('.',',')} %</b>`;};
const rfDc89=v=>Math.abs(v)<0.5?'та же':`${v>0?'+':'−'}${money(Math.abs(Math.round(v)))}`;
// уровень узла против узла соперника — как в карточке модели: 100 % — так же, как у него
function rfLvl89(s,m,k,C){try{const rp=C.ref&&C.ref.md?parts(C.ref.md)[k]:null;if(!rp)return null;if(rp.id===m[k])return 1;const q=swapGain(s,m,k,rp.id);return q?1/Math.max(1e-6,q.dS):null;}catch(e){errQuiet(e);return null;}}
const rfM89=v=>(v<0?'−':'')+(Math.abs(v)>=1e6?moneyC(Math.abs(v)):money(Math.abs(Math.round(v))));
// прибыль модели в месяц с выбранными узлами при нынешней цене (узлы ставятся на время расчёта)
function refitProfit89(s,md,ch){if(md.status!=='prod')return null;const sv={};PART_KEYS.forEach(k=>{sv[k]=md[k];});try{const a=modelNet(md,s,brandFc(md,s,md.price)).net;Object.assign(md,ch);const b=modelNet(md,s,brandFc(md,s,md.price)).net;return isFinite(a)&&isFinite(b)?{a,b}:null;}catch(e){errQuiet(e);return null;}finally{Object.assign(md,sv);}}
// замены узла k при остальных выбранных: мотор, которому нужна рама прочнее, оценивается вместе с ней; мотор не по раме — рамы только те, что держат
function rfList89(s,md,ch,k){const mo=isMoto(md),b={...refitMd89(md,ch),[k]:md[k]},c0={...ch};delete c0[k];let L=[];
  try{const S0=classCompare(b,s,s.country).S,U0=unitCost(b,s);L=partsFor(k,s,mo,md).filter(x=>x&&x.id!==md[k]&&!!x.moto===mo&&!refitNodeWhy89(s,md,ch,k,x.id)).map(x=>{const c1={...c0,[k]:x.id};let c2=c1,fr=null;
      if(k==='e'){c2=refitPair89(s,md,c1);if(c2.c!==c1.c)fr=byId(OWN_CAT.c.arr(),c2.c);}
      const m2=refitMd89(md,c2);return {x,fr,dS:classCompare(m2,s,s.country).S/Math.max(1e-6,S0),dC:unitCost(m2,s)-U0,op:overpower(m2)};});}catch(e){errQuiet(e);}
  if(k==='c'&&L.some(o=>o.op)&&L.some(o=>!o.op))L=L.filter(o=>!o.op||o.x.id===ch[k]);
  L.sort((a,b)=>a.op-b.op||b.dS-a.dS||a.dC-b.dC);const T=L.slice(0,10);L.slice(10).forEach(o=>{if(o.x.own||o.x.id===ch[k])T.push(o);});return T;}
function rfRow89(s,md,ch,k,C,m2){const cur=parts(md)[k];if(!cur)return '';const nw=ch[k]&&ch[k]!==md[k]?byId(OWN_CAT[k].arr(),ch[k]):null,prod=md.status==='prod',lock=prod&&k==='b',op=RF89.open===k,star=x=>(upgL(x.id)?' ★'+upgL(x.id):'')+(x.own?' 🧪':'');
  const a=rfLvl89(s,md,k,C),b=nw?rfLvl89(s,m2,k,C):null,pc=v=>Math.round(v*100),tn=v=>v>1.005?'good':v<0.995?'bad':'muted';
  const lv=nw&&b!=null?`${a!=null?pc(a)+' → ':''}<b class="${tn(b)}">${pc(b)} %</b>`:a!=null?`<span class="${tn(a)}">${pc(a)} %</span>`:'—';
  const was=nw?` · было: ${esc(cur.name)}`:lock?' · меняется только новой моделью':'',head=`<span class="rf89-n"><small>${refitNm89(md,k)}${was}</small><b>${esc((nw||cur).name)}${star(nw||cur)}</b></span><span class="rf89-l num">${lv}</span>`;
  // рама не держит мотор: сколько держит и чем помочь
  let warn='';if(k==='c'&&overpower(m2)){const fx=refitFrame89(s,md,ch),hp=fmtN(Math.round(chassisMax(parts(m2).c,m2))),eh=fmtN(Math.round(parts(m2).e.hp));
    warn=`<div class="rf89-w"><span class="small bad">Эта рама держит до ${hp} л.с., а мотор — ${eh} л.с.${fx?'':' Рамы прочнее пока нет.'}</span>${fx?`<button class="btn sm" data-act="rf89pick" data-k="c" data-x="${fx.id}">Добавить раму${prod?` · ${rfM89(fx.id===md.c?0:swapCost(s,md,'c',fx.id))}`:''}</button>`:''}</div>`;}
  if(lock)return `<div class="rf89-r"><div class="rf89-h lock">${head}<i></i></div></div>`;
  let list='';if(op){const L=rfList89(s,md,ch,k);
    list=`<div class="rf89-o">${nw?`<button class="rf89-x" data-act="rf89pick" data-k="${k}" data-x="${md[k]}"><span><b>Оставить прежний узел</b><small>${esc(cur.name)}</small></span></button>`:''}${L.map(o=>`<button class="rf89-x${ch[k]===o.x.id?' on':''}" data-act="rf89pick" data-k="${k}" data-x="${o.x.id}"><span><b>${ch[k]===o.x.id?'✓ ':''}${esc(o.x.name)}${star(o.x)}</b><small>себестоимость ${rfDc89(o.dC)}${prod?` · оснастка ${rfM89(swapCost(s,md,k,o.x.id))}`:''}${o.fr?` · <span class="warn">нужна рама прочнее</span>, оценка — вместе с рамой «${esc(o.fr.name)}»`:''}${o.op?' · <span class="bad">рама этот мотор не держит</span>':''}</small></span><span class="num">${rfPc89(o.dS,'так же')}</span></button>`).join('')}${L.length?'':`<p class="small muted">Другого узла этого вида, который подойдёт «${esc(md.name)}», сейчас нет. Новый — разработкой в КБ.</p>`}</div>`;}
  return `<div class="rf89-r${nw?' new':''}${op?' open':''}" id="rf89-${k}"><button class="rf89-h" data-act="rf89row" data-k="${k}" aria-expanded="${op}">${head}<i>${op?'▴':'▾'}</i></button>${warn}${list}</div>`;}
// ход машины до и после: мощность, масса, скорость, разгон (0–60, у тихоходных — 0–30)
function rfRun89(s,md,m2){try{const a=carStats(md,0,s.y),b=carStats(m2,0,s.y),n1=v=>v<99?v.toFixed(1).replace('.',','):'—',q=a.acc<99&&b.acc<99?'acc':'acc30',cl=(x,y,up)=>Math.abs(y-x)<1e-9?'':(y>x)===up?'good':'bad';
    const C=[['Мощность, л.с.',fmtN(Math.round(a.hp)),fmtN(Math.round(b.hp)),cl(Math.round(a.hp),Math.round(b.hp),true)],['Масса, кг',fmtN(Math.round(a.kg)),fmtN(Math.round(b.kg)),cl(Math.round(a.kg),Math.round(b.kg),false)],['Скорость, км/ч',Math.round(a.vmax*3.6),Math.round(b.vmax*3.6),cl(Math.round(a.vmax*3.6),Math.round(b.vmax*3.6),true)],[q==='acc'?'0–60 км/ч, с':'0–30 км/ч, с',n1(a[q]),n1(b[q]),n1(a[q])===n1(b[q])?'':cl(a[q],b[q],false)]];
    return C.map(c=>({l:c[0],a:String(c[1]),b:String(c[2]),c:c[3]}));}catch(e){errQuiet(e);return [];}}
function rfFoot89(s,md,ch,C0,C1,m2){const K=refitKeys89(md,ch),prod=md.status==='prod',mo=isMoto(md),pc=v=>Math.round(v*100);
  if(!K.length)return `<div class="rf89-f"><p class="small muted">${prod?(md.halt>0?'Линия уже стоит на переналадке: узлы встанут в ту же остановку.':'Выберите один узел или несколько: простой будет один, по самому долгому. Машины на складе остаются с прежними узлами.'):'Модель ещё в КБ — узлы меняются без денег и простоя.'}</p><button class="btn primary block" disabled>Выберите, что заменить</button></div>`;
  const c=refitCost89(s,md,ch),H=refitHalt89(s,md,ch),u0=unitCost(md,s),u1=unitCost(m2,s),op=overpower(m2),why=refitWhy89(s,md,ch),P=refitProfit89(s,md,ch);
  const cars=`${fmtN(H.n)} ${mo?plural(H.n,'мотоцикла','мотоциклов','мотоциклов'):plural(H.n,'машины','машин','машин')}`,loss=H.n?`, это около ${cars}${H.m>0?` и ${rfM89(H.m)} прибыли`:''}`:'';
  const stop=!prod?'Без денег и простоя: модель ещё в КБ.':H.add?(H.on?`Линия уже стоит: простой вырастет до <b>${H.w} ${plural(H.w,'недели','недель','недель')}</b>${loss}.`:`${K.length>1?'Простой один на всех':'Простой'} — <b>${H.w} ${plural(H.w,'неделя','недели','недель')}</b>${loss}.`):H.w?'<b>В ту же остановку</b>: линия уже стоит, простой не растёт.':'<b>Без простоя</b>: меняется на ходу, с очередной машины.';
  const back=P&&P.b-P.a>0?Math.ceil((c+H.m)/(P.b-P.a)):0;
  const X=[{l:'Оценка, % соперника',a:pc(C0.S),b:pc(C1.S),c:C1.S>C0.S*1.0005?'good':C1.S<C0.S*0.9995?'bad':''},{l:'Себестоимость',a:money(Math.round(u0)),b:money(Math.round(u1)),c:u1<u0-0.5?'good':u1>u0+0.5?'bad':''},...rfRun89(s,md,m2)];
  return `<div class="rf89-f"><div class="rf89-t">${X.map(o=>`<div><small>${o.l}</small><b class="num">${o.a===o.b?o.b:`${o.a} → <span class="${o.c}">${o.b}</span>`}</b></div>`).join('')}</div>
    ${P?`<p class="small">Прибыль модели в месяц: ${rfM89(P.a)} → <b class="${P.b>P.a?'good':P.b<P.a?'bad':''}">${rfM89(P.b)}</b>${back>0&&back<=120?` · окупится за ${back} мес.`:''}</p>`:''}
    <p class="small">${stop}</p>
    <button class="btn primary block" data-act="rf89do"${why?' disabled':''} ${prod?crAttr(s,c):''}>${prod?`Переоснастить · ${money(c)}`:'Поставить в проект'}${op?'<small class="rf89-bw">рама не держит мотор: машины будут ломаться</small>':''}</button>${why?`<p class="small bad">${esc(capF(why))}.</p>`:''}</div>`;}
function refitHTML89(s,md){const ch=RF89.ch,m2=refitMd89(md,ch),C0=classCompare(md,s,s.country),C1=classCompare(m2,s,s.country),ref=C0.ref||{};
  return `<div class="row"><h2>Переоснастить</h2><button class="iconbtn" data-act="close" aria-label="Закрыть">×</button></div>
    <p class="small muted rf89-s"><b>${esc(md.name)}</b>. 100 % — как у соперника: ${esc(ref.name||'—')}</p>
    <div class="rf89">${PART_KEYS.map(k=>rfRow89(s,md,ch,k,C0,m2)).join('')}</div>${rfFoot89(s,md,ch,C0,C1,m2)}`;}
function refitShow89(top){const s=G,md=RF89&&(s.models||[]).find(m=>m.id===RF89.id);if(!md)return;const y=top==null?sb.scrollTop:top;openSheet(refitHTML89(s,md));sb.scrollTop=y||0;}
function refitOpen89(s,md,o){o=o||{};RF89={id:md.id,ch:{...(o.ch||{})},open:o.open||null};refitShow89(0);rfSee89(o.open);}
// раскрытый список — под верхний край листа
function rfSee89(k){try{const e=k&&document.getElementById('rf89-'+k);if(e&&e.getBoundingClientRect)sb.scrollTop+=e.getBoundingClientRect().top-sb.getBoundingClientRect().top-8;}catch(e){errQuiet(e);}}
function swapSheet83(s,md,k){if(md.status!=='prod'&&md.status!=='dev')return;refitOpen89(s,md,{open:k});}
function refitPick89(s,md,k,x){const R=RF89,ch={...R.ch};if(x===md[k])delete ch[k];else if(!refitNodeWhy89(s,md,ch,k,x))ch[k]=x;
  R.ch=ch;R.open=null;}
ACT.rf89row=d=>{if(!RF89)return;RF89.open=RF89.open===d.k?null:d.k;refitShow89();rfSee89(RF89.open);};
ACT.rf89pick=d=>{const s=G,md=RF89&&s.models.find(m=>m.id===RF89.id);if(!md)return;refitPick89(s,md,d.k,d.x);refitShow89(0);};
ACT.rf89do=()=>{const s=G,md=RF89&&s.models.find(m=>m.id===RF89.id);if(!md)return;const why=refitWhy89(s,md,RF89.ch);if(why){toast(capF(why));return;}
  if(refitDo89(s,md,RF89.ch)){RF89=null;closeSheet();save();rerender();flushToasts();}};
ACT.mdSwap=d=>{const s=G,md=(s.models||[]).find(m=>m.id===+d.id);if(!md)return;const why=swapWhy(s,md,d.k,d.x,true);if(why){toast(capF(why));return;}refitOpen89(s,md,{ch:{[d.k]:d.x}});};
// 89.8.1: «Переоснастить» — кнопкой над узлами в карточке модели
{const f0=mc83Cfg;mc83Cfg=function(md,s){const h=f0.apply(this,arguments);return md&&(md.status==='prod'||md.status==='dev')&&s.mode!=='racer'?h.replace(/<div class="label"[^>]*>Узлы<\/div>/,m=>`${m}<button class="btn sm block" style="margin-top:6px" data-act="refit89" data-id="${md.id}">Переоснастить: несколько узлов сразу</button>`):h;};}
ACT.refit89=d=>{const s=G,md=(s.models||[]).find(m=>m.id===+d.id);if(md)refitOpen89(s,md,{});};
