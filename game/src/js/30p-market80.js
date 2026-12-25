/* ================= 0.80, блок 6 (ТЗ 8.4): «РЫНОК» — ВЕСЬ МИР И СТРАНА =================
   Слово автора: «У меня глобальная компания… чтобы мне не нужно было глубоко ползти вправо… Если я сверху выбрал себе страну,
   ниже должно быть всё только по этой стране… Если я хочу всю картину — весь мир. Это основной выбор, априори».
   Сделано:
     • полоса наверху: «🌍 Весь мир» (открыт сразу), потом ваша страна, потом остальные — в порядке выхода на них (s.ent80; у старых
       сохранений — по продажам). Страны, где вас нет, в полосу не попадают; выход — кнопкой «＋ Новая страна»: список с рынком,
       пошлиной, ценой договора с импортёром и прикидкой продаж при полной сети (marketPotential — та же формула, что в «Сети»);
     • «Весь мир» — одна сводка без прокрутки вбок: по каждой стране две строки — рынок, доля, продажи, дилеры, прибыль с продаж
       (выручка минус себестоимость проданных машин и содержание дилеров страны; общие расходы фирмы — в «Финансах»);
       кнопки сети на весь мир — «Оптимальная сеть везде», «Максимальное покрытие везде»;
     • страна — наверху её карточка цены (включая свою страну): цели «Взять долю», «Держать 59 %», «Максимум прибыли»
       (за границей — к цене дома, дома — цены моделей; цены за границей при смене домашних не сдвигаются: наценка страны
       пересчитывается на средний по продажам сдвиг);
     • сделки и купленные марки — только выбранной страны; конкуренты и выставки — в самом низу, свёрнутыми;
     • выставки: у прошедшей — что она дала: репутация и интерес покупателей, и пока он держится — сколько машин в месяц он
       добавляет (расчёт рынка с ним и без него). */
function mkSold80(s,c){const m=s.last&&s.last.mk&&s.last.mk[c];return m?(m.sold||0)+(m.msold||0):0;}
function mkHere80(s,c){if(c===s.country)return true;try{return dealerCount(s,c)>0||impLv(s,c)>0||!!(s.lic&&s.lic[c])||!!intIn(s,c)||!!impBuilding(s,c)||mkSold80(s,c)>0;}catch(e){errQuiet(e);return false;}}
function mkEnter80(s){s.ent80=s.ent80||{};const t=mi(s);Object.keys(COUNTRIES).forEach(c=>{if(s.ent80[c]==null&&mkHere80(s,c))s.ent80[c]=c===s.country?-1:t;});}
function mkOrder80(s){try{mkEnter80(s);}catch(e){errQuiet(e);}const E=s.ent80||{};
  return Object.keys(COUNTRIES).filter(c=>mkHere80(s,c)).sort((a,b)=>a===s.country?-1:b===s.country?1:((E[a]||0)-(E[b]||0))||(mkSold80(s,b)-mkSold80(s,a)));}
// «Весь мир» открыт сразу; выбранная однажды страна помнится
{const f0=mk9C;mk9C=function(s){const v=s&&s.ui&&s.ui.mk9;if(!v)return 'world';return f0.apply(this,arguments);};}
mk9BarHTML=function(s){const c0=mk9C(s),home=s.country,cs=mkOrder80(s);if(c0!=='world'&&!cs.includes(c0))cs.push(c0);const nNo=Object.keys(COUNTRIES).length-cs.length;
  const chip=c=>{const d=dealerCount(s,c),n=mkSold80(s,c);return `<button class="chip ${c===c0?'on':''}" data-act="mk9" data-c="${c}">${COUNTRIES[c].name}${c===home?' · дома':''}<small>${n?`${fmtN(n)} шт. в мес.`:d?`${fmtN(d)} ${pluralT(d,'дилер','дилера','дилеров')}`:mkHere80(s,c)?'нет продаж':'нет вас'}</small></button>`;};
  return `<div class="subbar" id="subbar"><div class="chips sub-cc"><button class="chip ${c0==='world'?'on':''}" data-act="mk9" data-c="world">🌍 Весь мир<small>${cs.filter(c=>mkHere80(s,c)).length} ${plural(cs.length,'страна','страны','стран')}</small></button>${cs.map(chip).join('')}${nNo>0?`<button class="chip" data-act="mkNew80">＋ Новая страна<small>ещё ${nNo}</small></button>`:''}</div></div>`;};
// прибыль с продаж в стране за прошлый месяц
function mkProfit80(s,c){let v=0,n=0;(s.models||[]).forEach(m=>{const k=(m.soldBy&&m.soldBy[c])||0;if(k>0){n+=k;try{v+=k*(netPer(m,c,s)-unitCost(m,s));}catch(e){errQuiet(e);}}});
  try{v-=dealerCount(s,c)*dealerUpkeep(s,c);}catch(e){errQuiet(e);}return {v,n};}
function mkSize80(s,c){const m=s.last&&s.last.mk&&s.last.mk[c];if(m&&m.size!=null)return m.size+(m.msize||0);try{const R=mkCountry(c,s,[]);return SEGK.reduce((a,g)=>a+(R.segs[g]?R.segs[g].inc:0),0);}catch(e){errQuiet(e);return 0;}}
function mkWorldHTML80(s){const cs=mkOrder80(s),sg=x=>(x>=0?'+':'−')+money(Math.abs(Math.round(x)));let T={size:0,sold:0,d:0,p:0};
  const rows=cs.map(c=>{const size=mkSize80(s,c),sold=mkSold80(s,c),d=dealerCount(s,c),P=mkProfit80(s,c);T.size+=size;T.sold+=sold;T.d+=d;T.p+=P.v;const sh=size>0?sold/size:0;
    return `<button class="mkw80-row" data-act="mk9" data-c="${c}" style="display:block;width:100%;text-align:left;margin-top:6px;padding:8px 10px;border-radius:10px;background:var(--panel2);border:0;color:inherit">
      <div class="row"><b>${COUNTRIES[c].name}${c===s.country?' · дома':''}</b><b class="num ${P.v>=0?'good':'bad'}">${P.n||d?sg(P.v):'—'}</b></div>
      <div class="small muted" style="margin-top:2px">рынок ${fmtN(Math.round(size))} · доля <b>${pct(sh,sh<0.1?1:0)}</b> · продано ${fmtN(sold)} · ${fmtN(d)} ${pluralT(d,'дилер','дилера','дилеров')}</div></button>`;}).join('');
  const sh=T.size>0?T.sold/T.size:0;
  return `<section class="card" id="sec-mkw80"><div class="row"><h2>🌍 Весь мир</h2><span class="small muted">прошлый месяц</span></div>
    <div class="meta" style="margin-top:6px"><div>Рынок/мес<b>${fmtN(Math.round(T.size))}</b></div><div>Продано<b>${fmtN(T.sold)}</b></div><div>Доля<b>${pct(sh,sh<0.1?1:0)}</b></div><div>Дилеров<b>${fmtN(T.d)}</b></div><div>Прибыль с продаж<b class="${T.p>=0?'good':'bad'}">${sg(T.p)}</b></div></div>
    ${rows}<p class="small muted" style="margin-top:6px">Нажмите на страну — ниже будет только она. Прибыль с продаж — выручка минус себестоимость проданных машин и содержание дилеров страны; завод, бюро и реклама — в «Финансах».</p></section>`;}
// ---------- «＋ Новая страна» ----------
function mkNewList80(s){const act=(s.models||[]).filter(m=>m.status==='prod');return Object.keys(COUNTRIES).filter(c=>!mkHere80(s,c)).map(c=>{let pot=0,tf=0,ban=false,cut=false;
  try{ban=tradeBan(s,c);cut=warCut(s,c);}catch(e){errQuiet(e);}try{tf=act.length?tariffOf(act[0],c,s):0;}catch(e){errQuiet(e);}
  try{if(!ban&&!cut)pot=marketPotential(s,c);}catch(e){errQuiet(e);}return {c,size:mkSize80(s,c),pot,tf,ban,cut};}).sort((a,b)=>b.pot-a.pot||b.size-a.size);}
function mkNewSheet80(s){const L=mkNewList80(s),c1=impCost(s,'x',1);
  openSheet(`<div class="row"><h2>Новая страна</h2><button class="btn sm" data-act="close">✕</button></div>
    <p class="small muted" style="margin-top:4px">Где вас ещё нет. Прикидка — сколько ваши модели брали бы в месяц при дилерах во всех городах (с пошлиной и доставкой). Первый шаг — договор с местным импортёром.</p>
    ${L.map(o=>`<div class="card" style="margin-top:6px;padding:8px 10px"><div class="row"><b>${COUNTRIES[o.c].name}</b><span class="small">${o.ban||o.cut?'<span class="bad">ввоз закрыт</span>':o.pot>0?`≈ <b>${fmtD(o.pot)}</b> в мес.`:'<span class="muted">нечего продать</span>'}</span></div>
      <p class="small muted" style="margin-top:2px">рынок ${fmtN(Math.round(o.size))} в мес.${o.tf?` · пошлина ${pct(o.tf,0)}`:''}</p>
      <button class="btn sm${o.pot>0&&!o.ban&&!o.cut?' primary':''}" style="margin-top:6px" data-act="mk9" data-c="${o.c}">Открыть страну${o.ban||o.cut?'':` · договор с импортёром ${money(c1)}`}</button></div>`).join('')||'<p class="small muted" style="margin-top:8px">Вы уже во всех странах.</p>'}`);}
// ---------- цена по стране ----------
function cFc80(s,c,k){const act=(s.models||[]).filter(m=>m.status==='prod'&&(!m.only||m.only===c));if(!act.length)return null;s.pmk=s.pmk||{};const was=s.pmk[c];
  try{if(k!=null)s.pmk[c]=k;const R=mkCountry(c,s,act),cr=techLv(s,'credit')?1.15:1;let n=0;act.forEach(m=>n+=(R.by[m.id]||0)*cr);const cap=dealerCapOf(s,c),f=n>cap&&n>0?cap/n:1;let p=0;
    act.forEach(m=>{p+=(R.by[m.id]||0)*cr*f*(netPer(m,c,s)-unitCost(m,s));});return {n:n*f,p};}
  catch(e){errQuiet(e);return null;}finally{if(was===undefined)delete s.pmk[c];else s.pmk[c]=was;}}
const CP80_K=[0.85,0.9,0.95,1,1.05,1.1,1.25,1.5];
function cBest80(s,c,goal){const R=CP80_K.map(k=>({k,F:cFc80(s,c,k)})).filter(o=>o.F);if(!R.length)return null;
  if(goal==='profit')return R.reduce((a,b)=>b.F.p>a.F.p+1?b:a);
  const ok=R.filter(o=>o.F.p>=0);return (ok.length?ok:R).reduce((a,b)=>b.F.n>a.F.n+0.5?b:a);}
function cHoldOn80(s,c){return !!(s.hold80&&s.hold80[c]);}
function cShare80(s,c){const m=s.last&&s.last.mk&&s.last.mk[c];return m&&m.size>0?(m.sold||0)/m.size:0;}
// цена модели за границей: своя поправка модели в стране (md.pk80[c]) — чтобы смена цен дома не сдвигала цены за границей;
// на время расчёта «дома» (HOME80 — прежние цены) заграница считается по прежним ценам
var HOME80=null;
function pkM80(md,c,s){return md&&s&&c!==s.country&&md.pk80&&md.pk80[c]||1;}
{const f0=priceIn;priceIn=function(md,c,s,price){if(md&&s&&c!==s.country){if(HOME80&&HOME80[md.id]!=null)price=HOME80[md.id];return f0.call(this,md,c,s,price)*pkM80(md,c,s);}return f0.apply(this,arguments);};}
function homeShift80(s,prev){let n=0;(s.models||[]).forEach(m=>{if(m.status!=='prod'||prev[m.id]==null||m.price===prev[m.id]||!(m.price>0))return;n++;
    Object.keys(COUNTRIES).forEach(c=>{if(c===s.country)return;const k=Math.round(pkM80(m,c,s)*prev[m.id]/m.price*10000)/10000;m.pk80=m.pk80||{};if(Math.abs(k-1)<1e-4)delete m.pk80[c];else m.pk80[c]=k;});});return n;}
function homeGo80(s,kind){const prev={};(s.models||[]).forEach(m=>{if(m.status==='prod')prev[m.id]=m.price;});HOME80=prev;let Q=null;try{try{BP_CACHE.clear();}catch(e){errQuiet(e);}Q=priceAllApply(s,kind);}finally{HOME80=null;try{BP_CACHE.clear();}catch(e){errQuiet(e);}}
  if(Q)homeShift80(s,prev);return Q;}
function cGo80(s,c,goal){const nm=COUNTRIES[c].name;
  if(goal==='hold'){s.hold80=s.hold80||{};if(s.hold80[c]){delete s.hold80[c];logTo80(s,`${nm}: цену больше не подстраиваем под долю 59 %.`);}else{s.hold80[c]=1;logTo80(s,`${nm}: помощник каждый месяц подстраивает цену так, чтобы доля легковых держалась у 59 % — ниже порога иска.`);}return true;}
  if(c===s.country){const Q=homeGo80(s,goal==='profit'?'profit':'sales');if(!Q)return false;
    logTo80(s,`${nm}: ${goal==='profit'?'цены на наибольшую прибыль':'цены на наибольшую долю'} дома — изменено ${Q.n} ${plural(Q.n,'модель','модели','моделей')}; цены за границей прежние.`);return true;}
  const B=cBest80(s,c,goal);if(!B)return false;s.pmk=s.pmk||{};if(Math.abs(B.k-1)<1e-6)delete s.pmk[c];else s.pmk[c]=B.k;
  logTo80(s,`${nm}: цена — ${pmkLab80(B.k)} к цене дома (${goal==='profit'?'наибольшая прибыль':'наибольшая доля без убытка'}): ≈ ${fmtD(B.F.n)} ${word82(B.F.n,'машин','n',1)} в месяц.`);return true;}
// каждый месяц: «Держать 59 %»
function cHoldTick80(s){if(!s.hold80)return;for(const c in s.hold80){const sh=cShare80(s,c);if(!(sh>0))continue;const up=sh>0.59?1.03:sh<0.55?0.98:1;if(up===1)continue;
  if(c===s.country){const prev={};(s.models||[]).forEach(m=>{if(m.status!=='prod')return;prev[m.id]=m.price;const p=Math.round(m.price*up/5)*5;m.price=Math.max(priceFloor(m,s),p);});homeShift80(s,prev);}
  else{s.pmk=s.pmk||{};const k=clamp(Math.round(pmkOf(s,c)*up*1000)/1000,0.8,1.6);if(Math.abs(k-1)<0.004)delete s.pmk[c];else s.pmk[c]=k;}}}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length)cHoldTick80(s);}catch(e){errQuiet(e);}return r;};}
function cPriceHTML80(s,c){if(!s||c==='world'||!COUNTRIES[c])return '';const act=(s.models||[]).filter(m=>m.status==='prod');if(!act.length)return '';const home=c===s.country,d=dealerCount(s,c);
  if(!home&&(!d||warCut(s,c)||tradeBan(s,c)))return '';const sh=cShare80(s,c),hold=cHoldOn80(s,c),k0=pmkOf(s,c);
  const chips=home?'':`<div class="chips sm" style="margin-top:6px">${PMK.map(([k,lab])=>`<button class="chip ${Math.abs(k0-k)<1e-6?'on':''}" data-act="pmk" data-c="${c}" data-v="${k}">${lab}</button>`).join('')}${PMK.some(x=>Math.abs(x[0]-k0)<1e-6)?'':`<button class="chip on" disabled>${pmkLab80(k0)}</button>`}</div>`;
  return `<section class="card" id="fc-cprice80"><div class="row"><span class="label">🏷 Цена · ${esc(COUNTRIES[c].name)}</span><span class="small muted">доля легковых ${pct(sh,sh<0.1?1:0)}${home?'':` · ${pmkLab80(k0)} к цене дома`}</span></div>
    ${chips}<div class="btns" style="margin-top:6px"><button class="btn sm" data-act="cGo80" data-c="${c}" data-k="share">Взять долю</button><button class="btn sm${hold?' primary':''}" data-act="cGo80" data-c="${c}" data-k="hold">${hold?'✓ ':''}Держать 59 %</button><button class="btn sm primary" data-act="cGo80" data-c="${c}" data-k="profit">Максимум прибыли</button></div>
    <p class="small muted" style="margin-top:6px">${home?'Дома цена — цена модели: кнопки меняют цены всех моделей в выпуске; цены за границей при этом не сдвигаются.':'Цена здесь — к цене дома. «Взять долю» — самая низкая цена, при которой машины в этой стране ещё не в убытке; «Максимум прибыли» — цена, при которой страна приносит больше всего (при свободном заводе).'} «Держать 59 %» — каждый месяц цена чуть выше, если доля выше 59 %, и чуть ниже, если ниже 55 %${hold?' — <b>включено</b>':''}.</p></section>`;}
// ---------- сделки и купленные марки — по выбранной стране ----------
{const h0=holdingsHTML;holdingsHTML=function(s){const c=mk9C(s);if(!subOn(s)||c==='world'||!COUNTRIES[c])return h0.apply(this,arguments);const all=s.hold;try{s.hold=(all||[]).filter(h=>h.c===c);return h0.apply(this,arguments);}finally{s.hold=all;}};}
// ---------- выставки: что дала прошедшая ----------
function showGain80(s){const c0=s.showFx&&Object.keys(s.showFx).sort((a,b)=>s.showFx[b].t-s.showFx[a].t)[0];if(!c0)return null;const f=s.showFx[c0],age=mi(s)-f.t;if(age<0||age>12)return null;
  const key=mi(s)+'|'+c0;if(showGain80.k===key)return showGain80.v;let v=null;
  try{const act=(s.models||[]).filter(m=>m.status==='prod'&&(!m.only||m.only===c0));if(act.length&&(c0===s.country||dealerCount(s,c0)>0)){const n=R=>act.reduce((a,m)=>a+(R.by[m.id]||0),0);
    const a=n(mkCountry(c0,s,act));const sv=s.showFx[c0];delete s.showFx[c0];let b=0;try{b=n(mkCountry(c0,s,act));}finally{s.showFx[c0]=sv;}v={c:c0,age,a,b,u:showEffect(s,c0)};}}catch(e){errQuiet(e);}
  showGain80.k=key;showGain80.v=v;return v;}
{const f0=showsCard;showsCard=function(s){let h=f0.apply(this,arguments);if(!h)return h;try{const G2=showGain80(s);
    const past=SHOWS.filter(sh=>s.shows&&s.shows[sh.id]&&s.shows[sh.id].done&&s.shows[sh.id].res).slice(-1)[0],res=past&&s.shows[past.id].res;
    let add='';if(res)add+=`<p class="small" style="margin-top:6px">Последняя выставка — ${esc(showName(past))}: репутация <b>+${String(res.rep).replace('.',',')}</b>${res.medal?`, ${{gold:'золото',silver:'серебро',bronze:'бронза'}[res.medal]}`:''}${res.orders?`, ${fmtN(res.orders)} ${pluralT(res.orders,'заказ','заказа','заказов')}`:''}${res.dl?`, +${res.dl} ${plural(res.dl,'дилер','дилера','дилеров')}`:''}.</p>`;
    if(G2&&G2.a>G2.b+0.5)add+=`<p class="small good" style="margin-top:4px">Интерес после выставки (${COUNTRIES[G2.c].name}) ещё держится: ≈ <b>+${fmtD(G2.a-G2.b)}</b> ${plural(Math.round(G2.a-G2.b),'машина','машины','машин')} в месяц (+${Math.round((G2.a/Math.max(0.5,G2.b)-1)*100)} %) — сходит за полгода.</p>`;
    else if(G2)add+=`<p class="small muted" style="margin-top:4px">Интерес после выставки к продажам уже почти ничего не прибавляет: известность марки и так на пределе или эффект сошёл.</p>`;
    if(add)h=h.replace(/(<\/section>\s*)$/,(z,a)=>add+a);}catch(e){errQuiet(e);}return h;};}
// ---------- сборка вкладки ----------
MK9.map['sec-mkw80']=1;MK9.map['fc-anti80']=1;MK9.net['fc-anti80']='h';MK9.net['fc-cprice80']=1;
{const f0=vMarket;vMarket=function(){const s=G;let h=f0.apply(this,arguments);try{if(subOn(s)&&!s.plan80){const c=mk9C(s);h=(typeof antiCardHTML80==='function'&&(c==='world'||c===s.country)?antiCardHTML80(s):'')+(c==='world'?mkWorldHTML80(s):cPriceHTML80(s,c))+h;
      h=h.replace('Оптимальная сеть ·','Оптимальная сеть везде ·').replace('Максимальное покрытие ·','Максимальное покрытие везде ·');}}catch(e){errQuiet(e);}return h;};}
// после отрисовки: наценка страны — в карточке цены (не дублируем в сети); конкуренты и выставки — вниз, свёрнутыми
{const f0=subApply;subApply=function(s){const r=f0.apply(this,arguments);try{if(tab!=='market'||!subOn(s))return r;const V=document.getElementById('view');if(!V)return r;
    if(document.getElementById('fc-cprice80'))V.querySelectorAll('#fc-dealers .pmk-row').forEach(e=>e.remove());V.querySelectorAll('#fc-deals .inner-cc').forEach(e=>e.remove());
    ['fc-comps','fc-mcomps','fc-shows'].forEach(id=>{const e=document.getElementById(id);if(e&&e.parentElement===V)V.appendChild(e);});}catch(e){errQuiet(e);}return r;};}
