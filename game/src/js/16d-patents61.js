/* ================= 0.61: ПАТЕНТЫ НА УЗЛЫ (ТЗ claude/tz-0.61-patenty.md; ответы автора 7 декабря 2026) =================
   1. Узел из истории первые 15 лет под патентом; отчисления (6 % цены узла — оценка игры, по образцу патента Селдена:
      1,25 % цены автомобиля) уже сидят в нынешней цене узла. Купили патент — узел вам дешевле на эти 6 %, а отрасль платит вам.
   2. «Их выбор»: держатель может не делиться. Узел всё равно можно скопировать — но держатель вправе потребовать плату
      или подать в суд (отчисления и вдвое сверху, как в 16c-own.js). Это правило одно для игрока и для фирм.
   3. Патент у того, кто успел первым: сделали узел в КБ раньше его года по истории — патент ваш; довела узел фирма — её.
   Держатель узла истории — фирма, если её имя стоит в названии узла; иначе — безымянный изобретатель (имён игра не выдумывает).
   Сколько отрасль ставит узел: «машина года» соперников (RIVAL_CAR) в каждом классе каждой страны × годовой объём класса. */
const PAT_Y=15,PAT_ROY=0.06,PAT_ADOPT=0.2/* по лицензии узел ставит пятая часть отрасли: у остальных — свои равноценные конструкции (оценка игры) */,PAT_COPY=0.4,PAT_NODE_Q=0.04,PAT_NODE_M=60;
function patInit(s){const P=s.pat=s.pat||{};P.me=P.me||{};P.fn=P.fn||[];P.n=P.n||0;P.suits=P.suits||[];return P;}
let PAT_K=null,PAT_FIRMS=null;
function patKof(id){if(!PAT_K){PAT_K={};for(const k in OWN_CAT)OWN_CAT[k].arr().forEach(x=>{PAT_K[x.id]=k;});}return PAT_K[id]||null;}
function patPart(id){const k=patKof(id);return k?byId(OWN_CAT[k].arr(),id):null;}
function patUntil(x){return ((x.y||1895)-1895+PAT_Y)*12;}
function patBase(x,s){return x.c*1.15*cpi(s)*Math.max(0.5,1-0.025*Math.max(0,yf(s)-Math.max(1895,x.y)));}
// держатель: {me}, {firm:'Cadillac'} или {anon:1}; null — патент истёк или узел ещё не изобретён
function patHolder(s,x){const P=s.pat,m=P&&P.me&&P.me[x.id],t=mi(s);if(m&&t<m.until)return {me:1,m};if(m)return null;
  if(x.y>s.y||t>=patUntil(x)||patKof(x.id)==='b')return null;   // вид кузова — не изобретение: патентов на «родстер» и «бронетранспортёр» нет
  if(!PAT_FIRMS){const S=new Set();[COMPS,typeof MCOMPS!=='undefined'?MCOMPS:{}].forEach(C=>Object.values(C).forEach(L=>L.forEach(cp=>{if(cp.n&&cp.n.length>=4)S.add(cp.n);})));PAT_FIRMS=[...S].sort((a,b)=>b.length-a.length);}
  const f=PAT_FIRMS.find(n=>x.name.includes(n));return f?{firm:f}:{anon:1};}
function patForSale(x){return hashStr('pat|'+x.id)%100<60;}
// сколько машин в год отрасль ставит с этим узлом
function patUse(s,x){const k=patKof(x.id);if(!k)return 0;let n=0;const cs=Object.keys(COUNTRIES);
  Object.keys(RIVAL_CAR).forEach(kind=>{let r;try{r=rivalCar(kind,s.y);}catch(_){return;}if(!r||!r[2]||r[2][k]!==x.id)return;
    if(SEG[kind])cs.forEach(c=>{try{n+=(segAnnual(c,kind,s)||0)*(1-(ghostShare(c,kind,s)||0));}catch(_){errQuiet(_);}});
    else try{n+=(kindPool(kind,s)||0)*12;}catch(_){errQuiet(_);}});return n;}
function patIncome(s,x){return patUse(s,x)*PAT_ADOPT/12*patBase(x,s)*PAT_ROY;}
function patPrice(s,x){const left=Math.max(1,(patUntil(x)-mi(s))/12);return Math.max(ownPatCost(s),Math.round(patIncome(s,x)*12*left*0.75/1000)*1000);}
// узел истории, сделанный в КБ раньше своего года, — патент ваш
function patCanClaim(s,x){return !!(patKof(x.id)!=='b'&&s.rd&&s.rd.early&&s.rd.early.includes(x.id)&&x.y>s.y&&!(s.pat&&s.pat.me&&s.pat.me[x.id]));}
function patClaim(s,id){const x=patPart(id),c=ownPatCost(s);if(!x||!patCanClaim(s,x)||noPay(s,c))return false;const P=patInit(s);s.cash-=c;P.me[id]={t:mi(s),until:mi(s)+PAT_Y*12,mode:'open',first:1,acc:0};
  addLog(`Патент на «${patNm80(s,x)}» ваш: вы сделали узел на ${x.y-s.y} ${plural(x.y-s.y,'год','года','лет')} раньше отрасли. Патент действует ${PAT_Y} лет (${money(c)}).`,'good');return true;}
function patBuy(s,id){const x=patPart(id);if(!x)return false;const H=patHolder(s,x);if(!H||!H.anon||!patForSale(x))return false;const c=patPrice(s,x);if(noPay(s,c))return false;const P=patInit(s);s.cash-=c;
  P.me[id]={t:mi(s),until:patUntil(x),mode:'open',bought:c,acc:0};addLog(`Куплен патент на «${x.name}» за ${money(c)}: узел вам дешевле на ${Math.round(PAT_ROY*100)} %, отрасль платит отчисления вам — до ${1895+Math.floor(patUntil(x)/12)} года.`,'good');return true;}
function patMode(s,id){const m=s.pat&&s.pat.me&&s.pat.me[id];if(!m)return;m.mode=m.mode==='open'?'closed':'open';}
function patAsk(s,id){const m=s.pat&&s.pat.me&&s.pat.me[id],x=patPart(id);if(!m||!x||!(m.acc>0))return 0;const v=Math.round(m.acc);m.acc=0;s.cash+=v;s.pat.got=(s.pat.got||0)+v;
  addLog(`Фирмы, ставившие «${x.name}» без лицензии, заплатили отчисления за прошлое: ${money(v)}.`,'good');return v;}
function patSue(s,id){const m=s.pat&&s.pat.me&&s.pat.me[id],x=patPart(id),c=ownSuitCost(s);if(!m||!x||!(m.acc>0)||noPay(s,c)||s.pat.suits.some(q=>q.id===id))return false;
  s.cash-=c;s.pat.suits.push({id,t:mi(s)+12,sum:Math.round(m.acc*(1+OWN_TREBLE)),sure:!!m.first});m.acc=0;addLog(`Иск о нарушении патента на «${x.name}» подан (${money(c)}). Решение — через год.`,'');return true;}
/* ---------- узлы фирм ---------- */
function patNodeNew(s,F,rnd){rnd=rnd||Math.random;const P=patInit(s),ks=['e','e','c','k','g'],k=ks[Math.floor(rnd()*ks.length)],arr=OWN_CAT[k].arr();
  const L=arr.filter(x=>!x.moto&&!x.trk&&!x.truck&&!x.own&&!x.air&&x.y<=s.y&&x.c>0).sort((a,b)=>b.y-a.y||b.q-a.q);const base=L[Math.floor(rnd()*Math.min(3,L.length))];if(!base)return null;
  const goal=['power','light','econ','rel'].filter(g=>ownGoalOk(g,k)).sort(()=>rnd()-0.5)[0];if(!goal)return null;let x=null;try{x=ownBuild(s,{k,base:base.id,goal,gl:1,tech:[]});}catch(_){errQuiet(_);}if(!x)return null;
  P.n++;const nm=firmName(s,F);x.id='fn'+k+P.n;x.k=k;x.base=base.id;x.goal=goal;x.gl=1;x.name=`${OWN_CAT[k].n} ${nm} ${s.y}`;x.y=s.y;x.c=Math.round(x.c*(1+PAT_ROY));x.note=`Разработка фирмы ${nm} (${s.y}) на основе узла «${base.name}». В цене — отчисления держателю патента.`;
  const N={id:x.id,k,firm:nm,c:F.c,fk:(F.mo?'m:':'')+F.c+':'+F.i,t:mi(s),until:mi(s)+PAT_Y*12,share:rnd()<0.55,x,what:ownGoalName(goal,k)};P.fn.push(N);return N;}
function patFirmDq(F,g,t){const P=typeof G!=='undefined'&&G&&G.pat;if(!P||!P.fn||!P.fn.length)return 0;const fk=(F.mo?'m:':'')+F.c+':'+F.i;let q=0;
  P.fn.forEach(N=>{if(N.fk!==fk||t<N.t||t>=N.t+PAT_NODE_M)return;q+=PAT_NODE_Q*Math.min(1,(N.t+PAT_NODE_M-t)/20);});return q;}
function patNodeGet(s,id){return ((s.pat&&s.pat.fn)||[]).find(n=>n.id===id)||null;}
function patNodeMine(s,N){return (s.custom||[]).find(x=>x.id===N.id)||null;}
function patLicFee(s){return ownPatCost(s)*3;}
// взять узел фирмы себе: lic — по лицензии (если фирма делится), иначе — копия без спроса
function patNodeTake(s,id,how){const N=patNodeGet(s,id);if(!N||patNodeMine(s,N)||mi(s)>=N.until&&how==='lic')return false;if(how==='lic'&&!N.share)return false;const c=how==='lic'?patLicFee(s):ownPatCost(s)*2;if(noPay(s,c))return false;s.cash-=c;
  const x=JSON.parse(JSON.stringify(N.x));x.pat={until:0,y:s.y,nov:0,foreign:1};x.made={y:s.y,m:s.m};x.f61={firm:N.firm,how,until:N.until,acc:0};s.custom=s.custom||[];s.custom.push(x);ownSync(s);
  addLog(how==='lic'?`Лицензия на «${x.name}» куплена (${money(c)}): узел в конструкторе, отчисления — в его цене.`:`КБ разобрало и повторило «${x.name}» без лицензии (${money(c)}). ${N.firm} вправе потребовать плату или подать в суд.`,how==='lic'?'good':'warn');return true;}
function patSold(s,id){const k=id[2];let n=0;(s.models||[]).forEach(m=>{if(m[k]===id&&m.soldBy)for(const c in m.soldBy)n+=m.soldBy[c]||0;});return n;}
/* ---------- месяц ---------- */
function patMonth(s,r){const P=patInit(s),t=mi(s);
  // ваши патенты на узлы истории: делитесь — отчисления каждый месяц; не делитесь — часть фирм копирует, долг копится (не больше шести лет)
  for(const id in P.me){const m=P.me[id],x=patPart(id);if(!x||t>=m.until)continue;const inc=patIncome(s,x);if(!(inc>0))continue;
    if(m.mode==='open'){r.licIn=(r.licIn||0)+Math.round(inc);m.got=(m.got||0)+inc;}else m.acc=Math.min((m.acc||0)+inc*PAT_COPY,inc*PAT_COPY*OWN_BACK_M);}
  // суды по вашим патентам
  P.suits=P.suits.filter(q=>{if(t<q.t)return true;const x=patPart(q.id),win=q.sure||Math.random()<0.6;if(win)r.suitIn=(r.suitIn||0)+q.sum;
    pushEvent({own:1,noArt:1,kicker:'Суд',title:win?`Патент на «${x?x.name:q.id}»: суд на вашей стороне`:`Патент на «${x?x.name:q.id}»: в иске отказано`,
      text:win?`Нарушители заплатят ${money(q.sum)} — отчисления за прошлое и вдвое сверху.`:'Суд счёл, что такие узлы отрасль уже делала и до вашего патента. Купленный патент — не то же, что своё изобретение.',choices:[['Ясно','ok']]},true);return false;});
  // копии чужих закрытых узлов на ваших машинах: долг перед держателем; раз в год он напоминает о себе
  (s.custom||[]).forEach(x=>{const f=x.f61;if(!f||f.how!=='copy'||f.free||t>=f.until)return;const n=patSold(s,x.id);if(n>0)f.acc=(f.acc||0)+n*patBase(x,s)*PAT_ROY;
    if(s.m===0&&f.acc>0&&!f.ask){f.ask=1;pushEvent({own:1,noArt:1,loud:1,kicker:'Патенты',title:`${f.firm} требует плату за «${x.name}»`,deck:'Узел стоит на ваших машинах без лицензии',
      text:`Фирма насчитала отчислений на ${money(Math.round(f.acc))}. Заплатить — и вопрос за прошлое закрыт. Отказать — ${f.firm} пойдёт в суд: патент её, она была первой, и суд, скорее всего, присудит втрое больше.`,
      choices:[[`Заплатить · ${money(Math.round(f.acc))}`,'pat:pay:'+x.id],['Пусть судится','pat:court:'+x.id]]},true);}
    if(f.court&&t>=f.court.t){const lose=Math.random()<0.8,sum=f.court.sum;f.court=null;f.ask=0;if(lose){r.legal=(r.legal||0)+sum;}else f.free=1;
      pushEvent({own:1,noArt:1,kicker:'Суд',title:lose?`«${x.name}»: суд на стороне ${f.firm}`:`«${x.name}»: патент ${f.firm} признан недействительным`,
        text:lose?`Вы платите ${money(sum)} — отчисления и вдвое сверху. Узел остаётся у вас; дальше — лицензия или новый счёт через год.`:'Суд решил, что узел не нов. Отчислений за него больше не будет.',choices:[['Ясно','ok']]},true);}});
  // фирмы доводят свои узлы: раз в год в каждой стране — может быть, одна из трёх крупнейших марок
  if(s.m===0&&s.firms&&typeof firmsOn==='function'&&firmsOn(s)){const by={};Object.values(s.firms).forEach(F=>{if(F.mo||F.kf||F.st==='dead')return;const cp=firmCp(F);if(!cp)return;let v=0;try{v=compVol(cp,s);}catch(_){errQuiet(_);}if(v>0)(by[F.c]=by[F.c]||[]).push([v,F]);});
    Object.keys(by).forEach(c=>{const rnd=mulberry32(hashStr('pat|'+s.country+'|'+c+'|'+t));/* свой счётчик случая: ход фирм и рынок от патентов не зависят */if(P.fn.some(N=>N.c===c&&t-N.t<36)||rnd()>0.45)return;const top=by[c].sort((a,b)=>b[0]-a[0]).slice(0,3),F=top[Math.floor(rnd()*top.length)][1],N=patNodeNew(s,F,rnd);if(!N)return;
      const near=c===s.country||dealerCount(s,c)>0;if(near)pushEvent({noArt:1,kicker:'Соперники · своя разработка',title:`${N.firm}: ${N.x.name}`,deck:N.what,
        text:`${N.firm} довела собственный узел и взяла на него патент на ${PAT_Y} лет. Её машины с ним лучше прежних.\n${N.share?`Фирма готова делиться: лицензия — ${money(patLicFee(s))} и отчисления в цене узла.`:`Делиться фирма не намерена. Узел можно разобрать и повторить без спроса (${money(ownPatCost(s)*2)}) — но тогда ${N.firm} вправе потребовать плату или пойти в суд.`}\nРешить можно позже: «КБ» → «Патенты».`,
        choices:[N.share?['Купить лицензию','pat:lic:'+N.id]:['Скопировать','pat:copy:'+N.id],['Позже','ok']]},true);});}}
function patEvent(s,key){const a=key.split(':'),id=a[2];if(a[1]==='lic'||a[1]==='copy'){if(!patNodeTake(s,id,a[1]))toast('Не хватает денег');return;}
  const x=(s.custom||[]).find(q=>q.id===id),f=x&&x.f61;if(!f)return;
  if(a[1]==='pay'){const v=Math.round(f.acc||0);s.cash-=v;f.acc=0;f.ask=0;addLog(`${f.firm}: отчисления за «${x.name}» уплачены — ${money(v)}.`,'');}
  if(a[1]==='court'){f.court={t:mi(s)+12,sum:Math.round((f.acc||0)*(1+OWN_TREBLE))};f.acc=0;addLog(`${f.firm} подала иск о нарушении патента на «${x.name}». Решение — через год.`,'warn');}}
/* ---------- скидка держателю ---------- */
function patCostK(x,s){const m=s&&s.pat&&s.pat.me&&s.pat.me[x.id];return m&&mi(s)<m.until?1-PAT_ROY:1;}
/* ---------- карточка «Патенты» в КБ ---------- */
/* 0.73 (слово автора 8 декабря 2026: «список патентов без конца раскрывается и занимает огромное место, спрячь их подальше,
   мне они больше нужны для формирования новой модели»). Было: раздел внутри карточки КБ, вверху «Моделей», и раскрывался сам,
   стоило появиться хоть одному своему патенту. Стало: отдельная карточка в самом низу «Моделей», свёрнута, пока игрок сам её не
   откроет (и помнит это); свои патенты — по строке на узел. То, что требует решения (можно запатентовать, нарушители задолжали),
   приходит советом с кнопкой; чей патент на узел — по-прежнему видно в конструкторе модели под выбранным узлом. */
const PAT_ROWS=8;
function patTodo(s){const P=patInit(s),t=mi(s),claim=[],due=[];for(const k in OWN_CAT)OWN_CAT[k].arr().forEach(x=>{if(patCanClaim(s,x))claim.push(x);});
  Object.keys(P.me).forEach(id=>{const m=P.me[id],x=patPart(id);if(x&&t<m.until&&m.mode!=='open'&&m.acc>0&&!P.suits.some(q=>q.id===id))due.push([x,m]);});
  due.sort((a,b)=>b[1].acc-a[1].acc);return {claim,due};}
function patCardHTML(s){const P=patInit(s),t=mi(s),yEnd=u=>1895+Math.floor(u/12),TD=patTodo(s);
  const mine=Object.keys(P.me).map(id=>[patPart(id),P.me[id]]).filter(([x,m])=>x&&t<m.until).sort((a,b)=>b[1].until-a[1].until);
  let inc=0;mine.forEach(([x,m])=>{if(m.mode==='open')inc+=patIncome(s,x);});
  const used=new Set();(s.models||[]).forEach(m=>{if(m.status!=='off')for(const k in OWN_CAT)used.add(m[k]);});const sale=[];
  for(const k in OWN_CAT)OWN_CAT[k].arr().forEach(x=>{if(x.moto||x.own)return;const H=patHolder(s,x);if(H&&H.anon&&patForSale(x)){const i=patIncome(s,x);if(i>0||used.has(x.id))sale.push([x,i]);}});
  sale.sort((a,b)=>(used.has(b[0].id)-used.has(a[0].id))||b[1]-a[1]);
  const fn=P.fn.filter(N=>t<N.until);
  const sum=[`ваших ${mine.length}`,inc>0?`отчисления ${money(Math.round(inc))} в месяц`:'',TD.claim.length?`можно взять ${TD.claim.length}`:'',TD.due.length?`долг нарушителей — ${TD.due.length}`:'',sale.length?`продаётся ${Math.min(4,sale.length)}`:'',fn.length?`узлов соперников ${fn.length}`:''].filter(Boolean).join(' · ');
  const todo=[];
  TD.claim.forEach(x=>todo.push(`<div class="row small" style="margin-top:6px;gap:6px;align-items:center"><span style="flex:1"><b>${esc(patNm80(s,x))}</b> — вы первые: в истории с ${x.y} года</span><button class="btn sm primary" data-act="patClaim" data-k="${x.id}" ${noPay(s,ownPatCost(s))?'disabled':''} ${crAttr(s,ownPatCost(s))}>Запатентовать · ${money(ownPatCost(s))}</button></div>`));
  TD.due.forEach(([x,m])=>todo.push(`<div class="row small" style="margin-top:6px;gap:6px;align-items:center;flex-wrap:wrap"><span style="flex:1"><b>${esc(x.name)}</b> — ставят без спроса, накопилось ${money(Math.round(m.acc))}</span><button class="btn sm primary" data-act="patAsk" data-k="${x.id}">Потребовать</button><button class="btn sm" data-act="patSue" data-k="${x.id}">В суд · втрое, через год</button></div>`));
  const all=isOpen('patall',false),rowsM=(all?mine:mine.slice(0,PAT_ROWS)).map(([x,m])=>{const i=patIncome(s,x),suit=P.suits.some(q=>q.id===x.id);
    return `<div class="row small" style="margin-top:4px;gap:6px;align-items:center"><span style="flex:1">${esc(m.first?patNm80(s,x):x.name)} <span class="muted">· до ${yEnd(m.until)} · ${m.mode==='open'?(i>0?money(Math.round(i))+' в мес.':'отрасль пока не ставит'):'не делитесь'}${suit?' · иск в суде':''}</span></span><button class="linkbtn small" data-act="patMode" data-k="${x.id}">${m.mode==='open'?'не делиться':'делиться'}</button></div>`;}).join('');
  const rowsS=sale.slice(0,4).map(([x,i])=>{const c=patPrice(s,x);return `<div class="row small" style="margin-top:4px;gap:6px;align-items:center"><span style="flex:1">${esc(x.name)} <span class="muted">· до ${yEnd(patUntil(x))} · ${used.has(x.id)?'стоит на ваших машинах · ':''}${money(Math.round(i))} в мес. (оценка игры)</span></span><button class="btn sm" data-act="patBuy" data-k="${x.id}" ${noPay(s,c)?'disabled':''} ${crAttr(s,c)}>Купить · ${money(c)}</button></div>`;}).join('');
  const rowsF=fn.slice().reverse().sort((a,b)=>(patNodeMine(s,b)?1:0)-(patNodeMine(s,a)?1:0)).slice(0,6).map(N=>{/* сначала те, что уже стоят у вас, потом новые */const x=patNodeMine(s,N),f=x&&x.f61;return `<div class="row small" style="margin-top:4px;gap:6px;align-items:center"><span style="flex:1">${esc(N.x.name)} <span class="muted">· ${esc(N.firm)} · ${N.share?'делится':'не делится'} · до ${yEnd(N.until)}${f?(f.how==='lic'?' · у вас по лицензии':f.free?' · патент недействителен, узел ваш':` · у вас без лицензии, долг ${money(Math.round(f.acc||0))}${f.court?', дело в суде':''}`):''}</span></span>${x?'':N.share?`<button class="btn sm" data-act="patLic" data-k="${N.id}">Лицензия · ${money(patLicFee(s))}</button>`:`<button class="btn sm" data-act="patCopy" data-k="${N.id}">Скопировать · ${money(ownPatCost(s)*2)}</button>`}</div>`;}).join('');
  const body=`<p class="small muted" style="margin-top:6px">Узел первые ${PAT_Y} лет под патентом; отчисления держателю (${Math.round(PAT_ROY*100)} % цены узла) уже в его цене. Патент у того, кто первый. Чей патент на узел и что с ним можно сделать — в конструкторе модели, под выбранным узлом.</p>
    ${todo.length?`<div class="label" style="margin-top:8px">Требует решения</div>${todo.join('')}`:''}
    ${mine.length?`<div class="label" style="margin-top:10px">Ваши патенты · ${mine.length}</div>${rowsM}${mine.length>PAT_ROWS?`<button class="linkbtn small" style="margin-top:6px" data-act="fold" data-k="patall" data-def="0">${all?'свернуть список':`показать все ${mine.length}`}</button>`:''}`:''}
    ${rowsS?`<div class="label" style="margin-top:10px">Продаются</div>${rowsS}`:''}
    ${rowsF?`<div class="label" style="margin-top:10px">Узлы соперников</div>${rowsF}`:''}
    ${!todo.length&&!mine.length&&!rowsS&&!rowsF?'<p class="small muted" style="margin-top:6px">Пока нечего покупать и нечего защищать. Сделаете узел в КБ раньше его года по истории — патент будет ваш.</p>':''}`;
  return foldCard('pat',false,'📜 Патенты',body,sum||'пока нечего покупать и нечего защищать');}
// советы помощника: то, что в патентах требует решения
function patAdvice(s,add){const TD=patTodo(s);if(TD.claim.length){const x=TD.claim[0];add(64,'📜',`Вы первые: «${x.name}» в истории появится только в ${x.y} году. Патент — ${PAT_Y} лет: узел вам дешевле на ${Math.round(PAT_ROY*100)} %, отрасль платит отчисления.${TD.claim.length>1?` Таких узлов ещё ${TD.claim.length-1}.`:''}`,canPay(s,ownPatCost(s))?`Запатентовать · ${money(ownPatCost(s))}`:null,canPay(s,ownPatCost(s))?()=>{patClaim(s,x.id);}:null,'models');}
  if(TD.due.length){const [x,m]=TD.due[0];if(m.acc>=ownPatCost(s)*0.5)add(50,'📜',`Ваш закрытый патент «${x.name}» ставят без спроса: накопилось ${money(Math.round(m.acc))}. Можно потребовать плату сейчас или подать в суд — втрое, через год.`,'Потребовать плату',()=>{patAsk(s,x.id);},'models');}}
/* ---------- патенты в конструкторе модели (слово автора 7 декабря 2026: «удобно делать это в КБ и при формировании модели») ---------- */
// значок на кнопке узла: 📜 — под чужим патентом, 📜✓ — патент ваш
function patMark(s,x){if(!x||!x.id)return '';if(x.f61)return x.f61.how==='lic'||x.f61.free?' 📜':' ⚠📜';const H=patPart(x.id)?patHolder(s,x):null;return H?(H.me?' 📜✓':' 📜'):(patPart(x.id)&&patCanClaim(s,x)?' 📜?':'');}
// строка под заголовком раздела: чей патент на выбранный узел и что с ним можно сделать; ниже — узлы фирм этого раздела
function patDesignHTML(s,x,k){if(!OWN_CAT[k]||k==='b')return '';const P=patInit(s),t=mi(s),yEnd=u=>1895+Math.floor(u/12),btn=(v,id,l,pr,dis)=>`<button class="btn sm${pr?' primary':''}" data-act="patD" data-v="${v}" data-k="${id}" ${dis?'disabled':''}>${l}</button>`;let h='';
  if(x&&x.f61){const f=x.f61;h=f.how==='lic'?`📜 Узел фирмы ${esc(f.firm)} — по лицензии, отчисления в цене (патент до ${yEnd(f.until)}).`:f.free?`📜 Патент ${esc(f.firm)} признан недействительным — отчислений нет.`:`⚠📜 Узел фирмы ${esc(f.firm)} стоит без лицензии: с каждой машины копится долг (сейчас ${money(Math.round(f.acc||0))}); в январе фирма потребует плату.`;}
  else if(x&&patPart(x.id)){const H=patHolder(s,x);
    if(H&&H.me){const m=H.m,inc=patIncome(s,x);h=`📜✓ Патент ваш до ${yEnd(m.until)}: узел дешевле на ${Math.round(PAT_ROY*100)} %. ${m.mode==='open'?`Делитесь — ${inc>0?money(Math.round(inc))+' в месяц':'отрасль его пока не ставит'}.`:`Не делитесь — долг нарушителей ${money(Math.round(m.acc||0))} (взыскать — «Модели», внизу «Патенты»).`} ${btn('mode',x.id,m.mode==='open'?'Перестать делиться':'Делиться')}`;}
    else if(patCanClaim(s,x))h=`📜? Вы первые: в истории узел появится в ${x.y} году. ${btn('claim',x.id,'Запатентовать · '+money(ownPatCost(s)),1,noPay(s,ownPatCost(s)))}`;
    else if(H&&H.firm)h=`📜 Патент фирмы ${esc(H.firm)} до ${yEnd(patUntil(x))}. Отчисления (${Math.round(PAT_ROY*100)} %) — в цене узла; патент не продаётся.`;
    else if(H&&H.anon){const c=patPrice(s,x);h=`📜 Патент изобретателя до ${yEnd(patUntil(x))}. Отчисления (${Math.round(PAT_ROY*100)} %) — в цене узла. ${patForSale(x)?btn('buy',x.id,'Купить патент · '+money(c),0,noPay(s,c)):'Патент не продаётся.'}`;}}
  const N=P.fn.filter(n=>n.k===k&&t<n.until&&!patNodeMine(s,n)).slice(-3).map(n=>`<div class="row small" style="margin-top:4px;gap:8px"><span>${esc(n.x.name)} <span class="muted">— ${esc(n.what)}, ${n.share?'фирма делится':'фирма не делится'}</span></span>${n.share?btn('lic',n.id,'Лицензия · '+money(patLicFee(s)),0,noPay(s,patLicFee(s))):btn('copy',n.id,'Скопировать · '+money(ownPatCost(s)*2),0,noPay(s,ownPatCost(s)*2))}</div>`).join('');
  return (h?`<p class="small" style="margin:6px 10px 0">${h}</p>`:'')+(N?`<div style="margin:6px 10px 0"><span class="label">Узлы соперников</span>${N}</div>`:'');}
