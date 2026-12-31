/* ================= 0.88 (88.8): МАРКА С МОЛОТКА — ГОНЩИКУ ТОЖЕ =================
   Слово автора: «Когда будут продавать автомарки за долги, то могут предлагать этот вариант и гонщику среди прочих желающих на аукционе».
   Правила торгов — как у магната (aucStart, 105c-deals.js): тайные ставки двух–трёх претендентов, решение через два месяца, старт — 30 % оценки
   при банкротстве и закрытии, 70 % при продаже и слиянии. Поводы — BRAND_FATE (1908–1929) и FATE88 (1931–2000, авто, мото, авиа).
   Победа — покупка по своей ставке: фирма под директором (firmBuy87) или сам во главе (bizFound87). */
FATE88.forEach(f=>{if(f.k==='car')BRAND_FATE.push(f);});
const FATER88=BRAND_FATE.concat(FATE88.filter(f=>f.k!=='car'));
const TB88=k=>k==='car'?COMPS:k==='moto'?MCOMPS:ACOMPS;
/* ---------- основная игра: новые записи не спорят с тем, что уже случилось в партии ---------- */
// фирму спасло государство, купил соперник или она закрылась раньше — продавать её по истории уже некому; двух торгов сразу не бывает
function fateSkip88(s,f,i){if(s.auc)return true;const cp=COMPS[f.c][i],F=firmGet(s,f.c,i);if(ownComp(cp,s)||s.botAcq&&s.botAcq[cp.n])return true;return !!(F&&(F.aid||F.st==='dead'||firmOwner(s,F)));}
// покупателем в истории была фирма игрока — место свободно для другого претендента
function fateWho88(s,f){const w=String(f.who||''),k=coNorm88(w);return coNames88(s).some(n=>{const q=coNorm88(n);return q.length>2&&(k===q||k.startsWith(q+' '));})?'банковский синдикат':w;}
/* ---------- оценка: та же, по которой марку продают магнату ---------- */
function fateLot88(s,f){const k=f.k||'car',i=(TB88(k)[f.c]||[]).findIndex(cp=>cp.n===f.n);if(i<0)return null;const cp=TB88(k)[f.c][i],t=yf(s);
  if(k==='air'){if(cp.since>t||cp.until&&cp.until<=t)return null;const v=tabAt(cp.v,t);if(!(v>=1))return null;return {k,c:f.c,i,cp,nm:cp.n,v,V:Math.max(1000,Math.round(Math.max(5000*cpi(s),v*airRefPrice(airRole87(cp),t)*.8)/1000)*1000),what:`${fmtN(Math.round(v))} ${word82(Math.round(v),'аэропланов')} в год, ангары, мастера и чертежи`};}
  if(!compAlive(cp,s))return null;const M=k==='car'?maStat(s,f.c,i):mStat(s,f.c,i);if(!M||!(M.V>0))return null;
  return {k,c:f.c,i,cp,nm:M.nm,v:M.v,V:M.V,what:`${fmtN(Math.round(M.v))} ${word82(Math.round(M.v),k==='moto'?'мотоциклов':'машин')} в год, ${fmtN(M.dl)} ${pluralT(M.dl,'дилер','дилера','дилеров')}, имя марки и права на модели`};}
function aucBids88(s,f,V,nm){const soft=f.kind==='sale'||f.kind==='merge',k='auc|'+nm+'|'+s.y,n=f.kind==='close'?1:2+Math.floor(maRnd(k+'n')*2),out=[];
  for(let j=0;j<n;j++){const lo=V*(soft?.75:.35),hi=V*(soft?1.15:.8);out.push({lo,hi,b:lo+(hi-lo)*maRnd(k+'|'+j),who:j===0?f.who:['местные промышленники','банковский синдикат','соседний завод'][j%3]});}return out;}
// сколько гонщик может собрать на покупку и оборот; оборотные деньги нужны только главе фирмы
function aucO88(A,b){return {kind:A.k,c:A.c,i:A.i,key:A.key,n:A.nm,v:A.v,price:b,why:'',mdl:A.mdl};}
function aucReach88(s,b){return bizTop87(s)+racerInvestor(s)>=b;}
/* ---------- повод ---------- */
const AUC_T88={sale:'продаётся',merge:'ищет нового хозяина',bankrupt:'идёт с молотка',close:'закрывается, завод идёт с молотка'};
function aucRacer88(s){const X=s.racer,now=mi(s);
  if(X.auc88&&now>=X.auc88.until)aucLost88(s);
  for(const f of FATER88){if(f.y!==s.y||f.m!==s.m)continue;const key='fate|'+(f.k||'car')+'|'+f.n+'|'+f.y;s.seen=s.seen||{};if(s.seen[key])continue;s.seen[key]=1;const L=fateLot88(s,f);if(!L)continue;
    if((X.firms87||[]).some(q=>q.kind===L.k&&q.c===L.c&&q.i===L.i))continue;const O=open87(s,L.c),line=()=>addLog(`${cn87(s,L.c)}: ${f.txt} Покупатель — ${f.who.replace(/\.$/,'')}.`,'hist');
    if(O.why||X.auc88){line();continue;}const soft=f.kind==='sale'||f.kind==='merge',pk=O.k>0?O.k:1,start=Math.max(1000,Math.round(L.V*(soft?.7:.3)*pk/1000)*1000);
    if(!aucReach88(s,start)){line();continue;}
    const V=L.V*pk,B=aucBids88(s,f,V,L.nm);X.auc88={k:L.k,c:L.c,i:L.i,key:L.cp.n,nm:L.nm,v:L.v,V:Math.round(V),start,bids:B,until:now+2,who:f.who,kind:f.kind,cont:f.cont,txt:f.txt,what:L.what,note:O.note||'',mdl:((L.cp.models||[]).filter(m=>m[0]<=s.y).slice(-1)[0]||[])[1]||''};
    pushEvent({kicker:soft?'Сделка':'Банкротство',own:1,noArt:1,title:`«${L.nm}» ${AUC_T88[f.kind]}`,deck:`${cn87(s,L.c)} · ${BIZ_K87[L.k][0].toLowerCase()} · стартовая цена ${money(start)}`,
      text:`${f.txt}\nЧто продают: ${L.what}. Оценка аналитиков — ${money(Math.round(V))}. Ставки — тайные, решение — через два месяца. Вас зовут на торги вместе с другими желающими.\nПокупатель в настоящей истории — ${f.who.replace(/\.$/,'')}.`,choices:[['На торги','rx:au88:go'],['Не участвовать','rx:au88:no']]},true);}}
{const f0=racerStep;racerStep=function(s){const ok=s&&!s.over&&!s.pending.length&&s.racer&&s.mode==='racer',t0=ok&&mi(s),r=f0.apply(this,arguments);try{if(ok&&!s.over&&s.mode==='racer'&&mi(s)!==t0)aucRacer88(s);}catch(e){console.warn('auc88',e);}return r;};}
{const f0=racerResolve;racerResolve=function(s,key){if(key==='rx:au88:go'){s.pending.shift();save();render();aucSheet88();return true;}if(key==='rx:au88:no'){aucLost88(s);return false;}return f0.apply(this,arguments);};}
// без вас: кто купил и за сколько
function aucLost88(s,mine){const X=s.racer,A=X&&X.auc88;if(!A)return null;X.auc88=null;const b=A.bids.slice().sort((p,q)=>q.b-p.b)[0],pr=Math.round(b.b/1000)*1000;
  addLog(`${cn87(s,A.c)}: «${A.nm}» досталась другим. Покупатель — ${b.who}, цена — ${money(pr)}.${mine?` Ваша ставка — ${money(mine)}.`:''}${A.cont?' Марка продолжает работу.':' Марки больше нет.'}`,'hist');return {who:b.who,b:pr};}
/* ---------- лист ставки ---------- */
let AU88={mode:'keep'};
// откуда деньги: касса, продажа вложений, кредит, партнёр
function aucPay88(s,A,b,lead){const o=aucO88(A,b),c0=Math.max(0,s.cash),work=lead?bizWork87(s,o):0,need=b+work;if(!lead){const sell=s.cash>=b?0:bizSell87(s,o);return {ok:bizOwn87(s)>=b,sell,loan:0,inv:0,work,own:Math.min(c0,b)};}
  const lmax=racerLoanMax(s),sell=Math.min(invLiq87(s),Math.max(0,Math.ceil(need-c0))),own=c0+sell,inv=own+lmax<need?racerInvestor(s):0,gap=Math.max(0,need-inv-own),loan=Math.min(lmax,Math.ceil(gap/500)*500);return {ok:own+inv+loan>=need,sell,loan,inv,work,own:c0};}
function aucSheet88(){const s=G,X=s&&s.racer,A=X&&X.auc88;if(!A||s.mode!=='racer'){toast('Торгов сейчас нет');return;}const lead=AU88.mode==='lead',k=[.45,.6,.75,.9,1.05,1.2].map(q=>Math.round(A.V*q/1000)*1000).filter(b=>b>=A.start),opts=[...new Set((k[0]>A.start?[A.start]:[]).concat(k))];
  const src=b=>{const P=aucPay88(s,A,b,lead);if(!P.ok)return lead?'не хватает даже с кредитом':'своих денег не хватает';const q=[P.sell>0?`вложения ${money(P.sell)}`:'',P.loan>0?`кредит ${money(P.loan)}`:'',P.inv>0?`партнёр ${money(P.inv)}`:''].filter(Boolean);return q.length?`касса, ${q.join(', ')}`:'из кассы';};
  const btn=b=>{const ok=aucPay88(s,A,b,lead).ok&&!s.pending.length;return `<button class="btn" data-act="au88bid" data-v="${b}" ${ok?'':'disabled'}>${money(b)}<small>шанс ≈ ${Math.round(aucWinP(A,b)*100)}%<br>${src(b)}</small></button>`;};
  const chip=(m,t,sub)=>`<button class="chip ${AU88.mode===m?'on':''}" data-act="au88mode" data-v="${m}">${t}<small>${sub}</small></button>`;
  openSheet(`<div class="row"><div><span class="label">Торги · ${esc(cn87(s,A.c))}</span><h2 style="margin-top:2px">«${esc(A.nm)}»</h2></div>${RX_CLOSE}</div>
    <p class="small" style="margin-top:8px">${esc(A.txt)}</p><p class="small muted" style="margin-top:6px">Продают: ${esc(A.what)}. Оценка — ${money(A.V)}, стартовая цена — ${money(A.start)}.${A.note?` В цене — ${esc(A.note)}.`:''} Претенденты: ${A.bids.map(b=>esc(b.who)).join(', ')}. Их ставки тайные. Решение — ${esc(miDateIn(A.until))}.</p>
    <div class="label" style="margin-top:10px">Если выиграете</div><div class="chips">${chip('keep','Гоняться дальше','фирмой управляет директор')}${chip('lead','Возглавить фирму','игра продолжится в режиме магната')}</div>
    ${coField88(AU88.nm||A.nm)}
    <div class="label" style="margin-top:10px">Ваша ставка</div><div class="btns deal-offers" style="margin-top:6px">${opts.map(btn).join('')}</div>
    <p class="small muted" style="margin-top:8px">Ставка одна. Проиграете — деньги останутся у вас.${lead?` На оборот фирме нужно ещё около ${money(aucPay88(s,A,A.start,1).work)} и больше: чем выше ставка, тем больше.`:''}</p>`);}
function aucBid88(b,name){const s=G,X=s&&s.racer,A=X&&X.auc88;if(!A||s.mode!=='racer'||s.pending.length)return false;const lead=AU88.mode==='lead',P=aucPay88(s,A,b,lead);if(!P.ok||b<A.start){toast('Не хватает денег');return false;}
  const nm=String(name||'').trim(),w=nm&&nm!==A.nm?coWhy88(s,nm,[A.key,A.nm]):'';if(w){toast(w);return false;}
  const best=Math.max(...A.bids.map(x=>x.b));if(b<=best){const R0=aucLost88(s,b);closeSheet();toast(`Торги выиграл ${R0.who}: ${money(R0.b)}`);save();render();return false;}
  const o=aucO88(A,b),near=Math.round(best/1000)*1000,txt=`Ваша ставка — ${money(b)} — оказалась выше всех. Ближайшая — ${money(near)}.`;if(P.sell>0)invRaise87(s,P.sell);X.auc88=null;AU88={mode:'keep'};let ok;
  if(lead){ok=bizFound87({kind:A.k,opt:'buy',o,name:nm&&nm!==A.nm?nm:'',loan:P.loan,part:P.inv>0?1:0});if(!ok){X.auc88=A;return false;}addLog(`Торги за «${A.nm}» выиграны. ${txt}`,'good');closeSheet();tab='plant';shownCash=null;lastDate='';}
  else{ok=firmBuy87(s,o,nm);if(!ok){X.auc88=A;return false;}const f=X.firms87[X.firms87.length-1];f.auc=1;{const V=firmVal87(s,f);if(V.v>0)f.v0=V.v;}closeSheet();pushEvent({kicker:'Торги',own:1,noArt:1,title:`Торги выиграны: «${A.nm}» — ваша`,deck:`${money(b)} · ${cn87(s,A.c)}`,text:`${txt} Фирмой управляет директор${f.nm!==A.nm?`, теперь она называется «${f.nm}»`:''}. Возглавить её можно в любой месяц: раздел «Империя», карточка «Мои фирмы».`,choices:[['Гоняться дальше','ok']]},true);}
  save();render();return true;}
Object.assign(ACT,{au88:()=>aucSheet88(),au88mode:d=>{AU88.nm=coRead88('');AU88.mode=d.v;aucSheet88();},au88bid:d=>{const A=G&&G.racer&&G.racer.auc88;if(!A)return;const n=coRead88(A.nm);AU88.nm=n;if(!confirmOnce('au88'+d.v,`Нажмите ещё раз: ставка ${money(+d.v)}`))return;aucBid88(+d.v,n);}});
/* ---------- где видно ---------- */
function aucCard88(s){const A=s.racer&&s.racer.auc88;return A?`<section class="card" id="sec-auc88"><div class="row"><div><span class="label">Идут торги · ${esc(cn87(s,A.c))}</span><h2 style="margin-top:2px">«${esc(A.nm)}»</h2><p class="small muted">Стартовая цена — ${money(A.start)}. Решение — ${esc(miDateIn(A.until))}.</p></div><button class="btn sm primary" data-act="au88" ${s.pending.length?'disabled':''}>Ставка</button></div></section>`:'';}
{const f0=vRxLog84;vRxLog84=function(s){const h=f0.apply(this,arguments);try{return aucCard88(s)+h;}catch(e){errQuiet(e);return h;}};}
{const f0=vRxFin84;vRxFin84=function(s){const h=f0.apply(this,arguments);try{return aucCard88(s)+h;}catch(e){errQuiet(e);return h;}};}
/* ---------- фирма, спасённая с торгов, живёт и после своей исторической даты ----------
   Таблица марки кончилась — выпуск держится на последнем уровне и ходит вместе с хозяйством страны. Так же живёт марка, возрождённая магнатом (s.rev). */
{const f0=firmVal87;firmVal87=function(s,f){const r=f0.apply(this,arguments);if(!f.auc)return r;const t=yf(s),e=(econ(s.y,s.m,f.c)||{}).f||1;if(!r.dead){f.lv88=r.v;f.le88=e;return r;}if(plan87(f.c,t))return r;
  const v=(f.lv88||f.v0)*clamp(e/(f.le88||1),.4,1.4),cp=TB88(f.kind)[f.c][f.i],P=f.kind==='air'?airRefPrice(airRole87(cp),t):prefP(f.kind==='moto'?'moto':'middle',f.c,s);return {val:Math.round(f.paid*clamp((v/Math.max(1,f.v0))*(P/Math.max(1,f.p0)),.05,40)/100)*100,v};};}
// возглавить такую фирму позже: её завод и сбыт — нынешние, а не ноль из таблицы
{const f0=bizFound87;bizFound87=function(d){const o=d&&d.opt==='buy'&&d.o,cp=o&&o.kind!=='air'&&(TB88(o.kind)[o.c]||[])[o.i];if(!cp||!G||compVol(cp,G)>0||!(o.v>0))return f0.apply(this,arguments);const cv=compVol;compVol=function(q){return q===cp?o.v:cv.apply(this,arguments);};try{return f0.apply(this,arguments);}finally{compVol=cv;}};}
