/* ================= 0.81 · авиация, 81.36: «Модели → Авиация» — как у машин; авиакомпания с пользой =================
   Слово автора: «Не понимаю, зачем мне эта авиакомпания. Она не даёт ничего моему производству самолётов, не заказывает у меня самолёты…
   Её нужно развить и перенести туда, где модели и авиация. Сейчас авиация пустовата: ни самолётов не видно, ни КБ самолётного».
   В «Авиации» теперь: сводка (в разработке, в серии, снятые) → аэропланы → КБ самолётов (узлы по разделам, свои авиамоторы, опытные работы)
   → испытания и рекорды → ангары и полоса → авиакомпания (парк, маршруты, загрузка, выручка; заказы у своего завода, налёт и реклама).
   Все карточки — с ключом подраздела «air» (id sec-air81-*; 60b3-air81.js). Авиакомпания остаётся и в «Финансах». */
function air81Try(f,s){try{return f(s)||'';}catch(e){errQuiet(e);return '';}}
// ---------- сводка ----------
function air81Sum(s){const A=s.air,M=A.models||[],c=k=>M.filter(m=>k.includes(m.status)).length,dev=c(['dev','proto','tool']),prod=c(['prod','sale']),off=c(['off']),race=c(['race']);
  return `<section class="card" id="sec-air81-sum"><div class="row"><h2>✈ Авиация</h2><span class="pill ${prod?'good':''}">${prod?`в серии: ${prod}`:'серийных нет'}</span></div>
    <div class="stat-grid" style="margin-top:8px"><div><span>В разработке</span><b>${dev}</b></div><div><span>В серии</span><b>${prod}</b></div><div><span>Снятые</span><b>${off}</b></div><div><span>Сделано всего</span><b>${fmtN(A.made||0)}</b></div></div>
    <p class="small muted" style="margin-top:6px">Ниже — аэропланы, КБ самолётов, испытания и рекорды, ангары и полоса${s.al80?', своя авиакомпания':''}.${race?` Гоночных: ${race}.`:''}</p></section>`;}
// ---------- КБ самолётов: узлы по разделам ----------
function air81Kb(s){const t=tNow(s),A=s.air,rows=AIR_CATS.map(([cat,name])=>{const L=cat==='w'?AIR_WING:airCatList(s,cat);if(!L.length)return '';
    const nw=L.filter(x=>x.y!=null).slice().sort((a,b)=>(b.y||0)-(a.y||0))[0],own=cat==='e'?L.filter(x=>x.own).length:0,old=cat==='e'?L.filter(x=>typeof airEngAge81==='function'&&airEngAge81(x,t)>=AIR_ENG_LIFE81.old).length:0;
    return `<tr><td>${esc(name)}</td><td class="num">${L.length}</td><td class="small">${nw?esc(nw.name)+(nw.y?` (${Math.floor(nw.y)})`:''):'—'}${own?` · своих: ${own}`:''}${old?` · <span class="warn">устаревших: ${old}</span>`:''}</td></tr>`;}).join('');
  const ae=(s.aeng||[]).map(x=>`${esc(x.name)} — ${x.jet?`${fmtN(x.hp)} кгс`:`${fmtN(x.hp)} л.с.`}, ${fmtN(x.kg)} кг`).join('<br>'),why=typeof airEngBlocWhy81==='function'?airEngBlocWhy81(s):'';
  return `<section class="card" id="sec-air81-kb"><div class="row"><h2>🛠 КБ самолётов</h2><button class="btn sm primary" data-act="airDesign" ${airDevBusy(s)>=airDevSlots(s)?'disabled':''}>+ Новый</button></div>
    <p class="small muted" style="margin-top:4px">Из чего собирается аэроплан: что есть у вашего КБ сейчас. Проектов одновременно: ${airDevBusy(s)} из ${airDevSlots(s)}.</p>
    <table class="pl" style="margin-top:8px"><tr><th>Узел</th><th class="n">есть</th><th>новейший</th></tr>${rows}</table>${why?`<p class="small muted" style="margin-top:4px">${esc(why)}</p>`:''}
    <div class="label" style="margin-top:12px">Свои авиамоторы</div><p class="small" style="margin-top:4px">${ae||'<span class="muted">Пока нет. Поршневой, турбореактивный, турбовинтовой или двухконтурный — в КБ.</span>'}</p>
    ${typeof aeCan==='function'&&aeCan(s)?'<div class="btns" style="margin-top:6px"><button class="btn sm" data-act="aeOpen">✈ Свой авиамотор</button></div>':''}${air81Try(airTechHTML,s)}</section>`;}
// ---------- испытания и рекорды ----------
const AIR_REC_N81={speed:'скорость',alt:'высота',dist:'дальность',dur:'продолжительность'};
function air81Tests(s){const A=s.air,P=airPilotList(s),proto=(A.models||[]).filter(m=>m.status==='proto'&&!m.flown),R=Object.entries(A.rec||{});
  if(!P.length&&!proto.length&&!R.length&&!(A.flights>0))return '';
  return `<section class="card" id="sec-air81-test"><h2>🧪 Испытания и рекорды</h2>
    <p class="small" style="margin-top:6px">Полётов испытателей: ${fmtN(A.flights||0)} · побед на состязаниях: ${fmtN(A.wins||0)}${A.prizes?` · призов ${money(A.prizes)}`:''}.</p>
    ${proto.length?`<p class="small warn" style="margin-top:4px">Ждут первого полёта: ${proto.map(m=>'«'+esc(m.name)+'»').join(', ')} — кнопка «Первый полёт» в карточке аэроплана.</p>`:''}
    ${P.length?`<p class="small muted" style="margin-top:4px">Испытатели: ${P.map(p=>`${esc(p.n||p.name||'')} (${Math.round((p.sk||0)*100)})`).join(', ')}.</p>`:''}
    ${R.length?`<div class="label" style="margin-top:8px">Рекорды фирмы</div>${R.map(([k,r])=>`<p class="small" style="margin-top:2px">${esc(AIR_REC_N81[k]||k)}: <b>${fmtN(Math.round(r.v))}</b> · «${esc(r.plane||'')}», ${r.y}</p>`).join('')}`:''}</section>`;}
// ---------- ангары и полоса ----------
function air81Base(s){const A=s.air,line=AIR_LINE[A.line||1],rw=typeof rwCardHTML80==='function'?air81Try(rwCardHTML80,s):'';
  return `<section class="card" id="sec-air81-base"><h2>🏗 Ангары и полоса</h2><p class="small" style="margin-top:6px">${esc(airShopSum(s))}</p>
    <p class="small muted" style="margin-top:4px">Ангаров: ${1+(A.capB||[]).length}${A.capB&&A.capB.length>=3?' (больше не поставить)':''} · цех: ${esc(line?line.n:'мастерская')}. Расширить — «Завод» → «Авиацех».</p></section>`+
    rw.replace('id="sec-rw80"','id="sec-air81-rw"');}
/* ---------- авиакомпания: парк, маршруты, загрузка, выручка; что она даёт ----------
   Прибыль месяца — как была (доля капитала по эпохе, alTick80), а вокруг неё — то, из чего она складывается и что даёт заводу:
   • парк — аэропланы на капитал (с заёмными — вдвое): число = капитал × 2 / цена типичного пассажирского своего года; списание через 20 лет;
   • пополнение — раз в квартал: сначала у своего завода (свой пассажирский или почтовый в серии с оценкой от 0,85 — заказ заводу по его цене
     со скидкой 5 %), иначе — у чужого (это видно строкой «купили у …: своего подходящего нет»);
   • налёт своих машин в авиакомпании — надёжность модели (до +6 %: налёт выявляет и лечит недоделки) и слава марки в небе;
   • перевозки: места × загрузка × часы налёта × скорость; загрузка и часы — по эпохе (оценка; на проверку автору).
   Плановая экономика: авиакомпания остаётся (решает автор, 81.36 п. 4). */
const AL81={lev:2,life:20,ownQ:0.85,disc:0.95,util:{1919:90,1930:120,1950:200,1970:280,1990:300},lf:{1919:0.5,1935:0.6,1950:0.65,1975:0.62,1990:0.7},trip:{1919:300,1935:500,1960:800,1990:1200},
  yld:{1919:0.06,1935:0.034,1950:0.035,1970:0.037,1980:0.07,1990:0.08}};   // доход с пассажиро-км (США, внутренние линии: 5,5 цента с мили в 1930-х — 13 центов в 1990 году; оценка по годам)
function al81Ref(s){const t=tNow(s);try{const md=airRefMd('pax',t),st=airStats(md,t);return {md,name:md.name,seats:Math.max(4,st.pax||st.seats||10),v:st.vc||st.v*0.85,range:st.range,price:airRefPrice('pax',t)};}catch(e){errQuiet(e);return null;}}
function al81Own(s){const A=s.air;if(!A||!(A.lv>0))return null;const t=tNow(s);let best=null;
  for(const m of A.models||[]){if(m.status!=='prod'||!['pax','mail'].includes(m.role))continue;let q=0;try{q=airQ({...m,role:'pax'},t,'pax').q;}catch(e){continue;}if(q>=AL81.ownQ&&(!best||q>best.q))best={md:m,q};}return best;}
function al81Init(s){const A=s.al80;if(!A)return null;if(A.f81)return A.f81;const R=al81Ref(s),need=R?Math.max(1,Math.round(A.cap*AL81.lev/Math.max(1,R.price))):1,n=A.hist?need:Math.max(1,Math.round(need*0.3));   // купленная национальная — с парком; своя новая — с третью парка, остальное докупает
  A.f81={fl:R?[{k:'ref',name:R.name,n,y:s.y,seats:R.seats,v:R.v}]:[],hrs:0,next:mi(s)+1,log:[]};return A.f81;}
function al81Fleet(F){return (F.fl||[]).reduce((a,x)=>a+x.n,0);}
function al81Pend(s){return ((s.air&&s.air.orders)||[]).filter(o=>o.al81).reduce((a,o)=>a+o.left,0);}
function al81Note(F,s,txt){F.log=[{y:s.y,m:s.m,txt}].concat(F.log||[]).slice(0,6);}
// заказ: у своего завода, если есть подходящий, иначе — у чужого
function al81Order(s,q,force){const A=s.al80,F=al81Init(s);if(!A||!F||q<1)return false;const own=al81Own(s),R=al81Ref(s);
  if(own){const md=own.md,price=Math.round(airPriceOf(md,s)*AL81.disc/50)*50;airOrderAdd(s,{md:md.id,n:q,price,due:mi(s)+6,who:A.n,c:s.country,al81:1});
    al81Note(F,s,`заказано у своего завода: ${q} × «${md.name}» по ${money(price)}`);addLog(`Авиакомпания «${A.n}» заказала у своего завода ${q} «${md.name}» по ${money(price)}.`,'good');return true;}
  if(force)return false;if(!R)return false;F.fl.push({k:'ref',name:R.name,n:q,y:s.y,seats:R.seats,v:R.v});
  al81Note(F,s,`куплено у чужого завода: ${q} × «${R.name}» — своего подходящего нет`);addLog(`Авиакомпания «${A.n}» купила ${q} «${R.name}» у чужого завода: своего подходящего аэроплана нет.`);return true;}
function al81Month(s){const A=s.al80;if(!A)return;const F=al81Init(s),t=tNow(s),T=mi(s);if(!F)return;
  F.fl=F.fl.filter(x=>s.y-x.y<AL81.life);   // списание старых
  const R=al81Ref(s),need=R?Math.max(1,Math.round(A.cap*AL81.lev/Math.max(1,R.price))):al81Fleet(F),have=al81Fleet(F)+al81Pend(s);F.need=need;
  if(have<need&&T>=(F.next||0)){al81Order(s,Math.min(need-have,Math.max(1,Math.round(need*0.15))));F.next=T+3;}
  // перевозки этого месяца
  let war=false;try{war=isWar(s.y,s.m,s.country);}catch(e){errQuiet(e);}
  const U=tabAt(AL81.util,t),LF=tabAt(AL81.lf,t)*(war?0.7:1),trip=tabAt(AL81.trip,t);let pkm=0,ownH=0;
  for(const x of F.fl){pkm+=x.n*x.seats*LF*U*x.v;if(x.k==='own')ownH+=x.n*U;}
  F.pkm=pkm;F.pax=Math.round(pkm/trip);F.lf=LF;F.util=U;F.routes=Math.max(1,Math.round(al81Fleet(F)/2));F.hrs=(F.hrs||0)+ownH;F.ownH=ownH;
  const yieldK=tabAt(AL81.yld,t);F.rev=Math.round(pkm*yieldK);   // доход с пассажиро-километра, долларов своего года
  // налёт своих машин: надёжность и слава
  if(ownH>0&&s.air){const ids=new Set(F.fl.filter(x=>x.k==='own').map(x=>x.id));(s.air.models||[]).forEach(m=>{if(ids.has(m.id))m.rk=Math.min(1.06,(m.rk||1)+ownH*2e-6);});s.air.fame=Math.min(100,(s.air.fame||0)+Math.min(1,ownH/4000));}}
{const f0=alTick80;alTick80=function(s){const had=!!s.al80;const r=f0.apply(this,arguments);try{if(had&&s.al80)al81Month(s);}catch(e){errQuiet(e);}return r;};}
// поставки своего завода — в парк
{const f0=airMonth;airMonth=function(s,r){const A=s.air,L0=A&&A.orders?A.orders.filter(o=>o.al81).map(o=>({o,left:o.left})):[];const out=f0.apply(this,arguments);
  try{if(L0.length&&s.al80){const F=al81Init(s);for(const x of L0){const got=x.left-Math.max(0,x.o.left);if(got>0){const md=(A.models||[]).find(m=>m.id===x.o.md);let st=null;try{st=md?airStats({...md,role:'pax'},tNow(s)):null;}catch(e){errQuiet(e);}
      F.fl.push({k:'own',id:x.o.md,name:md?md.name:'свой',n:got,y:s.y,seats:Math.max(2,st?(st.pax||st.seats):10),v:st?st.vc:200});}}}}catch(e){errQuiet(e);}return out;};}
function air81Airline(s){if(!s.al80)return typeof alCardHTML80==='function'&&alOpen80(s)?`<section class="card" id="sec-air81-al"><h2>🛫 Своя авиакомпания</h2>${air81Try(alCardHTML80,s).replace('id="fc-al80"','id="fc-al80-air81"')}
    <p class="small muted" style="margin-top:6px">Авиакомпания возит пассажиров и почту, сама покупает аэропланы — сначала у своего завода, если он делает подходящий пассажирский; налёт своих машин поднимает их надёжность и славу марки.</p></section>`:'';
  const A=s.al80,F=al81Init(s),R=al81Ref(s),own=al81Own(s),pend=((s.air&&s.air.orders)||[]).filter(o=>o.al81),nOwn=F.fl.filter(x=>x.k==='own').reduce((a,x)=>a+x.n,0),N=al81Fleet(F);
  const types={};F.fl.forEach(x=>{types[x.name+(x.k==='own'?' (свой)':'')]=(types[x.name+(x.k==='own'?' (свой)':'')]||0)+x.n;});
  return `<section class="card" id="sec-air81-al"><div class="row"><h2>🛫 ${esc(A.n)}</h2><span class="pill">${fmtN(N)} ${pluralT(N,'аэроплан','аэроплана','аэропланов')}</span></div>
    <div class="stat-grid" style="margin-top:8px"><div><span>Маршрутов</span><b>${fmtN(F.routes||Math.max(1,Math.round(N/2)))}</b></div><div><span>Загрузка</span><b>${Math.round((F.lf||0)*100)} %</b></div><div><span>Пассажиров в месяц</span><b>${fmtN(F.pax||0)}</b></div><div><span>Выручка в месяц</span><b>${money(F.rev||0)}</b></div></div>
    <p class="small muted" style="margin-top:6px">Парк: ${Object.entries(types).map(([k,v])=>`${esc(k)} — ${v}`).join(', ')||'—'}${pend.length?` · ждём от своего завода: ${pend.reduce((a,o)=>a+o.left,0)}`:''}. Нужно по капиталу: ${fmtN(F.need||N)}. Прибыль месяца ${money(Math.round(A.pr||0))}, капитал ${money(Math.round(A.cap))}.</p>
    <div class="label" style="margin-top:10px">Что даёт заводу</div>
    <p class="small" style="margin-top:4px">${own?`<span class="good">Заказывает ваш «${esc(own.md.name)}»</span> (оценка ${own.q.toFixed(2).replace('.',',')} как пассажирский) по цене завода со скидкой 5 %.`:`<span class="warn">Своего подходящего аэроплана нет — покупает чужие («${esc(R?R.name:'—')}»).</span>`}
      ${nOwn?` Своих в парке: ${nOwn}; налёт ${fmtN(Math.round(F.hrs||0))} ч — надёжность модели растёт, марку видят в небе.`:''}</p>
    ${R?`<p class="small muted" style="margin-top:4px">Какой нужен: пассажирский не хуже 0,85 «${esc(R.name)}» — от ${fmtN(Math.round(R.seats*0.8))} ${word82(Math.round(R.seats*0.8),'мест','g')}, скорость от ${fmtN(Math.round(R.v*0.8))} км/ч, дальность от ${fmtN(Math.round((R.range||0)*0.7/100)*100)} км.</p>`:''}
    <div class="btns" style="margin-top:6px"><button class="btn sm" data-act="al81Ord" ${own?'':'disabled'}>Заказать у своего завода · ${own?`2 × «${esc(own.md.name)}»`:'нет подходящего'}</button>${own?'':'<button class="btn sm" data-act="airDesign">Начертить пассажирский</button>'}</div>
    ${(F.log||[]).length?`<p class="small muted" style="margin-top:6px">${F.log.map(x=>`${x.y}: ${esc(x.txt)}`).join('<br>')}</p>`:''}
    ${air81Try(alCardHTML80,s).replace('id="fc-al80"','id="fc-al80-air81"')}</section>`;}
Object.assign(ACT,{al81Ord:()=>{if(al81Order(G,2,true)){rerender();}else toast('Нет подходящего своего аэроплана');}});
// «Модели → Авиация»: сводка → аэропланы → КБ → испытания → ангары и полоса → авиакомпания
{const f0=airModelsCard;airModelsCard=function(s){const h=f0.apply(this,arguments);if(!h||!airOn(s))return h;return air81Try(air81Sum,s)+h+air81Try(air81Kb,s)+air81Try(air81Tests,s)+air81Try(air81Base,s)+air81Try(air81Airline,s);};}
