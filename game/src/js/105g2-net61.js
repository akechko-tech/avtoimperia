/* ================= 0.61: сеть дилеров двумя кнопками (слово автора 5 декабря 2026) =================
   «Чтобы я в каждом из меню мог нажать на клавиши, которые бы помогали оптимизировать работу по этому направлению»:
   «Максимальное покрытие» — добрать сеть до всех городов страны (сколько позволяет способ торговли);
   «Оптимальная сеть» — столько дилеров, сколько окупается: последний нанятый ещё приносит больше, чем стоит.
   Счёт — теми же формулами, что и месяц игры: покупатели видят машины по охвату (растёт степенью 0,7 от числа городов с дилером),
   дилер продаёт не больше своей пропускной способности, завод — не больше свободной мощности и склада; с каждой машины заводу
   остаётся цена после скидки дилеру, пошлины и доставки минус себестоимость. Наём нового дилера должен вернуться
   за NET_PAYBACK месяцев — оценка игры (в источниках срока нет). */
const NET_PAYBACK=24;
// что остаётся заводу с одной проданной в стране машины (веса — продажи прошлого месяца; без продаж — поровну по моделям)
function netMargin(s,c){const act=(s.models||[]).filter(m=>m.status==='prod'&&(!m.only||m.only===c));let w=0,v=0;
  act.forEach(m=>{const k=(m.soldBy&&m.soldBy[c])||0;if(k>0){w+=k;v+=k*(netPer(m,c,s)-unitCost(m,s));}});
  if(w<=0)act.forEach(m=>{w+=1;v+=netPer(m,c,s)-unitCost(m,s);});
  return w>0?v/w:0;}
// сколько машин в месяц завод ещё может дать сверх нынешних продаж: свободная мощность и то, что лежит на складе (склад — за год)
function netSpare(s){const L=s.last;if(!L)return Infinity;const u=capUtil(s),made=L.made||0,free=u>0.02?made*(1/Math.max(u,0.02)-1):capEff(s);
  const stock=(s.models||[]).reduce((a,m)=>a+(m.status==='prod'?(m.stock||0):0),0);return Math.max(0,free+stock/12);}
function netPlan(s,c,spare){const d=dealerCount(s,c),need=Math.max(1,dealerNeed(c,s)),mx0=dealerMax(s,c),mx=Math.min(mx0,d+dealerRoom(s,c));   // 0.76: не больше, чем согласны подписать договор (10m-econ76.js)
  if(!mx||!(s.models||[]).some(m=>m.status==='prod')||(c!==s.country&&(warCut(s,c)||tradeBan(s,c))))return null;
  const pot=marketPotential(s,c),tp=dealerTPc(s,c),m=netMargin(s,c),up=dealerUpkeep(s,c),dc=dealerCost(s);if(spare==null)spare=netSpare(s);
  const raw=n=>Math.min(pot*Math.pow(Math.min(1,n/need),0.7),n*tp),s0=raw(d),sales=n=>Math.min(raw(n),s0+spare);
  const profit=n=>m*sales(n)-up*n-(n>d?(n-d)*dc/NET_PAYBACK:0),p0=profit(d);
  // полное покрытие: все города; если и тогда дилеры не успевают обслужить покупателей — до предела сети
  let full=Math.max(d,Math.min(Math.ceil(need),mx));if(raw(full)>=full*tp-1e-6&&pot*Math.pow(Math.min(1,full/need),0.7)>full*tp)full=Math.max(full,mx);
  let best=d,bp=p0;for(let n=d+1;n<=mx;n++){const p=profit(n);if(p>bp+1e-6){bp=p;best=n;}}
  const mk=n=>({n,add:n-d,cost:(n-d)*dc,dS:sales(n)-s0,dP:m*(sales(n)-s0)-up*(n-d),reach:Math.pow(Math.min(1,n/need),0.7)});
  return {c,d,need:Math.round(need),mx,m,pot,tp,reach:d?Math.pow(Math.min(1,d/need),0.7):0,opt:mk(best),max:mk(full),tight:spare<pot*0.02&&raw(full)>s0+spare+0.5,sign:mx<mx0&&mx<Math.ceil(need)?mx:0};}
// страны, где сеть можно нанимать: дома и там, где есть импортёр, отделение или завод
function netCountries(s){return Object.keys(COUNTRIES).filter(c=>dealerMax(s,c)>0);}
// «по всем рынкам»: по очереди, от самой выгодной страны; свободная мощность завода делится между странами
function netPlanAll(s,kind){let spare=netSpare(s);const out=[];
  netCountries(s).map(c=>netPlan(s,c)).filter(P=>P&&P[kind].add>0).sort((a,b)=>b[kind].dP/Math.max(1,b[kind].cost)-a[kind].dP/Math.max(1,a[kind].cost))
    .forEach(P0=>{const P=netPlan(s,P0.c,spare);if(!P||P[kind].add<=0)return;out.push(P);spare=Math.max(0,spare-Math.max(0,P[kind].dS));});
  return out;}
function netApply(s,c,kind){const L=c==='all'?netPlanAll(s,kind):[netPlan(s,c)].filter(Boolean);let n=0;
  L.forEach(P=>{if(P[kind].add>0)n+=buyDealers(s,P.c,P[kind].add);});return n;}
// полоса с двумя кнопками: над карточками страны (c) или над обзором мира (c==='all')
// 0.61 (слово автора 6 декабря 2026: «пусть кнопки по дилерам… будут видны не эпизодически, а постоянно»): полоса стоит всегда;
// когда нанимать некого, кнопка серая и рядом сказано почему (раньше полоса пропадала целиком — казалось, что кнопок больше нет)
function netQuickHTML(s,c){if(!s||!s.models)return '';const dc=dealerCost(s),sg=x=>(x>=0?'+':'−')+money(Math.abs(Math.round(x))),live=s.models.some(m=>m.status==='prod');
  const btn=(kind,lab,add,cost,pri)=>add>0?`<button class="btn sm${pri?' primary':''}" data-act="${kind==='opt'?'netOpt':'netMax'}" data-c="${c}" ${noPay(s,dc)?'disabled':''} ${crAttr(s,dc)}>${lab} · +${fmtN(add)} · ${money(cost)}</button>`:`<button class="btn sm" disabled>${lab} · нанимать некого</button>`;
  const idle=live?'':' Моделей в выпуске нет — дилерам нечего продавать.';
  if(c==='all'){const O=live?netPlanAll(s,'opt'):[],M=live?netPlanAll(s,'max'):[],so=(L,k,f)=>L.reduce((a,P)=>a+P[k][f],0);if(!netCountries(s).length)return '';
    const oa=so(O,'opt','add'),ma=so(M,'max','add');
    return `<section class="card netq" id="fc-netall"><div class="row"><span class="label">🏪 Сеть дилеров · все рынки</span><span class="small muted">${fmtN(netCountries(s).reduce((a,k)=>a+dealerCount(s,k),0))} ${pluralT(netCountries(s).reduce((a,k)=>a+dealerCount(s,k),0),'дилер','дилера','дилеров')}</span></div>
      <div class="btns" style="margin-top:6px">${btn('opt','Оптимальная сеть',oa,so(O,'opt','cost'),1)}${btn('max','Максимальное покрытие',ma,so(M,'max','cost'),0)}</div>
      <p class="small muted" style="margin-top:6px">${oa>0?`Оптимальная — пока новый дилер возвращает наём за два года: ≈ +${fmtD(so(O,'opt','dS'))} ${word82(so(O,'opt','dS'),'машин','n',1)} и ${sg(so(O,'opt','dP'))} в месяц (${O.map(P=>COUNTRIES[P.c].name+' +'+fmtN(P.opt.add)).join(', ')}).`:'Сеть уже оптимальна: новый дилер наём за два года не вернёт.'}${ma>0?` Полное покрытие: ≈ +${fmtD(so(M,'max','dS'))} ${word82(so(M,'max','dS'),'машин','n',1)}, ${sg(so(M,'max','dP'))} в месяц.`:' Покрытие полное: больше дилеров рынки не вместят.'}${idle}</p></section>`;}
  const P=live?netPlan(s,c):null;if(!P)return '';const O=P.opt,M=P.max;
  const signT=P.sign?` Торговец подписывает договор, когда марка обещает ему не меньше ${String(Math.round(2*dealerLive(s)*10)/10).replace('.',',')} машин в месяц: при нынешних продажах сеть не шире ${fmtN(P.sign)} ${word82(P.sign,'дилеров','g')}. Больше дилеров марка сейчас не прокормит — сеть растёт вслед за продажами.`:'';
  return `<section class="card netq" id="fc-netq"><div class="row"><span class="label">🏪 Сеть · ${esc(COUNTRIES[c].name)}</span><span class="small muted">${fmtN(P.d)} ${pluralT(P.d,'дилер','дилера','дилеров')} · видят ${Math.round(P.reach*100)}% покупателей</span></div>
    <div class="btns" style="margin-top:6px">${O.add>0&&O.add===M.add?btn('opt','Оптимальная сеть — она же полное покрытие',O.add,O.cost,1):btn('opt','Оптимальная сеть',O.add,O.cost,1)+btn('max','Максимальное покрытие',M.add,M.cost,O.add<=0)}</div>
    <p class="small muted" style="margin-top:6px">${O.add>0?`Оптимальная — пока новый дилер возвращает наём за два года: охват ${Math.round(O.reach*100)}%, ≈ +${fmtD(O.dS)} ${word82(O.dS,'машин','n',1)} и ${sg(O.dP)} в месяц.`:'Сеть уже оптимальна: новый дилер наём за два года не вернёт.'}${M.add>0&&M.add!==O.add?` Полное покрытие: охват ${Math.round(M.reach*100)}%, ≈ +${fmtD(M.dS)} ${word82(M.dS,'машин','n',1)}, ${sg(M.dP)} в месяц.`:M.add<=0?' Покрытие полное: больше дилеров страна не вместит.':''}${P.tight?' <span class="warn">Завод загружен: новым покупателям не хватит машин — сначала мощность.</span>':''}${signT}</p></section>`;}
// «Кто покупает технику для дела» — свёрнутой строкой (слово автора: «настолько не важно… чтобы ушло куда-то вниз, может же и сворачиваться»)
function horseFold(s,c,M,R0){const h=horseHTML(s,c,M,R0);if(!h)return '';
  return `<div class="hr"></div>${fold('mkhorse','🚚 Кто покупает технику для дела',h,false,'лавки, перевозки, автобусы, тракторы, армия — сколько фирм берёт вашу машину')}`;}
