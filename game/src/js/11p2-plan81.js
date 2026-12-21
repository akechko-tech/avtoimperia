/* ===== 0.81 · экономика (ТЗ 81.29–81.32): ПЛАН МИНИСТЕРСТВА — ПО ИСТОРИИ, А НЕ ОТ МОЩНОСТИ ИГРОКА =====
   Партия автора за Первый автозавод 1957–1962 (сохранение faw-1962-05): план 1961 года — 751 830 машин и мотоциклов, а весь завод
   по истории сдал в 1961 году 1 146 машин (Фань Хэнгуан, бывший замдиректора FAW), вся КНР — 3 589. Причина — 11p-plan80.js: план года
   = мощность игрока × 0,92, и чем больше завод строит, тем больше план; провала после «большого скачка» не было; модель, пущенная в
   серию, сама дописывалась в план (мотоцикл H0 — 45 тыс. в 1958 году, 807 690 в 1962-м); заказ делался ровно по графику.
   Теперь:
   1. Напряжённость плана КНР — по истории (PLAN81_CN_K): обычный год — 0,92 мощности (как в 0.80: рост своего завода — уже поправка
      «на завод игрока»); «большой скачок» 1958–1960 — задание выше мощности (1,1); 1961 — урезано как у FAW по истории (1 146 машин
      против 17 тыс. в 1960-м); 1962 — 0,43 (8 тыс.); 1967–1969 — «культурная революция» (выпуск страны 1967 года — 0,36 от 1966-го).
      Источники: ежегодник (research/0.81/china/vypusk-1955-1997.tsv), выпуск FAW — research/0.81/econ/facts-volvo-china.tsv.
   2. Сколько возьмёт страна (PLAN81_NEED_M = 1,5 исторического годового выпуска КНР — оценка, на проверку автору): мотоциклов —
      по выпуску страны (Госстат: 1958 — 167, 1962 — 918, 1978 — 21 900; motorworld.com.cn), легковых — по выпуску и ввозу
      (ежегодник; Ши Цзи 2019), из них «люкс» — пятая часть… седьмая (0,15) — машины для высших руководителей. Грузовик — без
      предела: в КНР 1950–1970-х грузовиков не хватало, предел — мощность завода.
   3. Новая модель — в план только с согласия (выбор «В план / Не в план»): продавать мимо министерства до реформы 1978 года нельзя,
      поэтому модель вне плана стоит. Вернуть в план — кнопкой на карточке плана.
   4. Свободная мощность идёт в заказы первой (и в план, и в заказы фирм — 81.12 п. 4): ordAhead81 — вызов в 13-turn.js после occWant; сделанное сверх графика считается машинами заказа (ordNeed), а не запасом склада — иначе предел склада урезал выпуск для дилеров.
   5. Соревнование заводов — заводы КНР своего года по-русски (Нанкинский «Юэцзинь» с 1958, Шанхайский, Цзинаньский «Хуанхэ»
      с 1960, Пекинский с 1966, Второй автозавод «Дунфэн» с 1975); выпуск каждого по годам не найден — их место в соревновании —
      прежняя оценка (not-found.tsv). */
const PLAN81_CN_K={1958:1.1,1959:1.1,1960:1.1,1961:0.062,1962:0.43,1967:0.34,1968:0.33,1969:0.75};
const PLAN81_CN_WHY={1958:'«большой скачок»: задание выше проектной мощности',1959:'«большой скачок»: задание выше проектной мощности',1960:'«большой скачок»: задание выше проектной мощности',
  1961:'нет металла, ушли советские специалисты — задание урезано (по истории Первый автозавод сдал в 1961 году 1 146 машин против 17 тыс. в 1960-м)',
  1962:'металла по-прежнему мало — задание вдвое меньше обычного (по истории — 8 тыс. машин)',1967:'«культурная революция»: заводы стоят (выпуск страны — треть прошлогоднего)',
  1968:'«культурная революция»: заводы стоят',1969:'выпуск восстанавливается после «культурной революции»'};
// выпуск страны (Госстат, motorworld.com.cn; ежегодник — research/0.81/china/vypusk-1955-1997.tsv) и ввоз легковых (Ши Цзи, 2019)
const CN_CARS81={1958:57,1959:101,1960:98,1961:5,1962:11,1963:11,1964:100,1965:133,1966:302,1967:144,1968:279,1969:163,1970:196,1971:562,1972:661,1973:1130,1974:1508,1975:1819,1976:2611,1977:2330,1978:2640};
const CN_CARIMP81={1954:1059,1955:1412,1956:1556,1957:40,1958:237,1959:1259,1960:1401,1961:120,1962:49,1963:252,1964:1382,1965:2632,1966:876,1967:72,1968:1,1971:10,1972:10,1973:1141,1974:1156,1977:52,1978:3};
const CN_MOTO81={1958:167,1959:296,1960:515,1961:314,1962:918,1963:1383,1964:2540,1965:5119,1966:3329,1967:3131,1968:4025,1969:4989,1970:7210,1971:7573,1972:7084,1973:10195,1974:11647,1975:13140,1976:13881,1977:17373,1978:21900};
const PLAN81_NEED_M=1.5,PLAN81_LUX=0.15;
function planCn81(s){return !!(s&&s.country==='cn'&&!s.soviet);}
{const f0=planK80;planK80=function(s){if(planCn81(s)&&PLAN81_CN_K[s.y]!=null)return PLAN81_CN_K[s.y];return f0.apply(this,arguments);};}
// сколько машин этого рода страна возьмёт за год (Infinity — без предела)
function planNeed81(s,md,y){if(!planCn81(s)||!md)return Infinity;if(isMoto(md))return Math.max(100,Math.round((CN_MOTO81[y]||CN_MOTO81[Math.min(1978,Math.max(1958,y))]||0)*PLAN81_NEED_M));
  if(isTruck(md)||(typeof milOnly==='function'&&milOnly(md)))return Infinity;
  const pool=((CN_CARS81[y]||0)+(CN_CARIMP81[y]||0))*PLAN81_NEED_M,lux=segOf(md)==='lux';return Math.max(lux?10:20,Math.round(pool*(lux?PLAN81_LUX:1-PLAN81_LUX)));}
function planNeedKey81(md){return isMoto(md)?'moto':isTruck(md)||(typeof milOnly==='function'&&milOnly(md))?'truck':segOf(md)==='lux'?'lux':'car';}
// урезать строки плана до того, что возьмёт страна; months — сколько месяцев года осталось у этих строк
function planCap81(s,C,only){if(!C||!C.items||!planCn81(s))return [];const by={},said=[];
  C.items.forEach(it=>{if(only&&!only.includes(it.id))return;const md=s.models.find(m=>m.id===it.md);if(!md)return;const k=planNeedKey81(md);(by[k]=by[k]||[]).push([it,md]);});
  for(const k in by){const L=by[k],md0=L[0][1],need=planNeed81(s,md0,C.y);if(!isFinite(need))continue;
    const o=it=>(s.orders||[]).find(q=>q.id===it.id),start=Math.min(...L.map(([it])=>{const q=o(it);return q&&q.start!=null?q.start:mi(s);})),months=Math.max(1,planEnd80(C.y)-Math.max(start,mi({y:C.y,m:0})));
    const lim=Math.max(1,Math.round(need*Math.min(12,months)/12)),other=C.items.filter(it=>!L.some(([x])=>x===it)&&(()=>{const m=s.models.find(z=>z.id===it.md);return m&&planNeedKey81(m)===k;})()).reduce((a,it)=>a+it.n,0),
      room=Math.max(0,lim-other),tot=L.reduce((a,[it])=>a+it.n,0);if(tot<=room)continue;const f=room/Math.max(1,tot);
    L.forEach(([it,md])=>{const q=o(it),n0=it.n,n=Math.max(1,Math.round(n0*f));C.val-=(n0-n)*it.price;it.n=n;it.cut81=n0;if(q){const done=q.n-q.left;q.n=Math.max(n,done);q.left=Math.max(0,q.n-done);}});
    const nm={moto:'мотоциклов',lux:'легковых машин класса «люкс»',car:'легковых машин',truck:'машин'}[k],hist=k==='moto'?CN_MOTO81[C.y]:((CN_CARS81[C.y]||0)+(CN_CARIMP81[C.y]||0));
    said.push(`${nm} — ${fmtN(room)} (страна в ${C.y} году ${k==='moto'?'выпустила':'выпустила и ввезла'} ${fmtN(hist||0)}; завод мог бы дать ${fmtN(tot)})`);}
  if(said.length)addLog(`${planWho80(s)} берёт столько, сколько нужно стране: ${said.join('; ')}.`,'hist');return said;}
// план года: модели «вне плана» в него не идут; после — предел страны
{const f0=planYear80;planYear80=function(s){const out=(s.models||[]).filter(m=>m.status==='prod'&&m.plan81==='out');out.forEach(m=>{m.status='prod81out';});
  try{f0.apply(this,arguments);}finally{out.forEach(m=>{m.status='prod';});}
  const P=s.plan80,C=P&&P.cur;if(C&&C.items&&C.items.length){if(planCap81(s,C).length)planLogFix81(s,C);const why=planCn81(s)&&PLAN81_CN_WHY[s.y];if(why)addLog(`План ${s.y} года: ${why}.`,'hist');}};}
// строка журнала «План года: …» — с числами после предела страны (её пишет planYear80 до урезания)
function planLogFix81(s,C){try{const re=new RegExp('^План '+C.y+' года'),e=(s.log||[]).slice().reverse().find(l=>re.test(l.text||'')&&/Получатели/.test(l.text||''));if(!e)return;
    const L=C.items.map(it=>{const md=s.models.find(m=>m.id===it.md);return `«${md?md.name:''}» — ${fmtN(it.n)} по ${money(it.price)}`;}).join('; ');e.text=e.text.replace(/^(План \d+ года[^:]*: )[\s\S]*?(\. Получатели)/,(m0,a1,a2)=>a1+L+a2);}catch(x){errQuiet(x);}}
// новая модель посреди года — вопрос, а не строка плана сама собой
function planAskNew81(s,md){const C=s.plan80&&s.plan80.cur;if(!C||C.war)return;md.plan81='ask';const months=12-s.m,price=planPrice80(md,s),need=planNeed81(s,md,C.y);
  const cx=complexity(md)*(isMoto(md)?motoCxK(s):1),sw=s.models.filter(m=>m.status==='prod').reduce((a,m)=>a+planWeight80(m),0);
  let n=capEff(s)*months*planK80(s)*planWeight80(md)/Math.max(0.1,sw)/Math.max(0.1,cx)*0.5;if(isFinite(need))n=Math.min(n,need*months/12);n=n>=50?Math.round(n/5)*5:Math.max(1,Math.round(n));
  const ref=reformYear81(s),moto=isMoto(md),hist=moto?CN_MOTO81[s.y-1]:null;
  s.pending.push({kicker:'План',own:1,noArt:1,plan81new:{md:md.id,n},title:`«${md.name}» — в план министерства?`,deck:`${planWho80(s)} · до конца ${s.y} года ${fmtN(months)} мес.`,
    text:`«${md.name}» пошла в серию. ${planWho80(s)} может включить её в план ${s.y} года: ${fmtN(n)} шт. до конца года по ${money(price)} — цена государства (себестоимость и десятая часть).${moto&&hist?` Мотоциклов страна в ${s.y-1} году выпустила ${fmtN(hist)}: больше, чем нужно, министерство не возьмёт.`:''}\nБез плана машину сдать некому: ${ref?`продавать сверх плана мимо министерства до реформы ${ref} года нельзя`:'продавать мимо министерства нельзя'} — модель будет стоять, пока вы не включите её в план (кнопка на карточке плана).`,
    choices:[[`В план: ${fmtN(n)} шт.`,'plan81:in'],['Не в план — не выпускать','plan81:out']]});}
function reformYear81(s){const P=PLAN_ECON[s.country];return P?P[1]:null;}
function planAddNew81(s,md,n0){const C=s.plan80&&s.plan80.cur;if(!C||!C.items||C.items.some(x=>x.md===md.id))return;const months=12-s.m;if(months<1)return;
  const price=planPrice80(md,s),id='plan-'+C.y+'-'+md.id,n=Math.max(1,Math.round(n0||1));md.price=price;md.plan='auto';
  s.orders.push({id,md:md.id,n,left:n,price,due:planEnd80(C.y),who:`${planWho80(s)} (план ${C.y} года)`,start:mi(s)});C.items.push({id,md:md.id,n,price,kind:planKind80(md),late:1});C.val+=n*price;
  planCap81(s,C,[id]);const it=C.items.find(x=>x.id===id);addLog(`План ${C.y} года дополнен по согласию завода: «${md.name}» — ${fmtN(it?it.n:n)} по ${money(price)} до конца года.`,'good');}
{const f0=planFollow80;planFollow80=function(s){const P=s.plan80,C=P&&P.cur;if(!C||!C.items)return f0.apply(this,arguments);
  const ghosts=[];s.models.filter(m=>m.status==='prod'&&!C.items.some(x=>x.md===m.id)).forEach(m=>{const g={md:m.id,n:0,price:0,ghost81:1};C.items.push(g);ghosts.push([g,m]);});
  try{f0.apply(this,arguments);}finally{C.items=C.items.filter(x=>!x.ghost81);}
  if(C.war||12-s.m<2)return;ghosts.forEach(([g,m])=>{if(m.status!=='prod')return;if(m.plan81==='in'){planAddNew81(s,m,null);return;}if(m.plan81==='out'||m.plan81==='ask')return;if(!s.pending.some(e=>e.plan81new&&e.plan81new.md===m.id))planAskNew81(s,m);});};}
{const r0=resolve;resolve=function(key){if(typeof key==='string'&&/^plan81:/.test(key)){const s=G,ev=s.pending[0],Q=ev&&ev.plan81new,md=Q&&s.models.find(m=>m.id===Q.md);
    if(md){if(key==='plan81:in'){md.plan81='in';md.plan='auto';planAddNew81(s,md,Q.n);}
      else{md.plan81='out';md.plan=0;addLog(`«${md.name}» вне плана: министерство её не берёт, выпуск не начат. Включить в план — на карточке плана.`);}}
    s.pending.shift();save();render();return;}
  return r0.apply(this,arguments);};}
function planIn81(s,id){const md=(s.models||[]).find(m=>m.id===id);if(!md||md.status!=='prod')return '';md.plan81='in';md.plan='auto';const C=s.plan80&&s.plan80.cur;
  if(C&&C.items&&12-s.m>=1){const months=12-s.m,need=planNeed81(s,md,C.y),cx=complexity(md)*(isMoto(md)?motoCxK(s):1),sw=s.models.filter(m=>m.status==='prod').reduce((a,m)=>a+planWeight80(m),0);
    let n=capEff(s)*months*planK80(s)*planWeight80(md)/Math.max(0.1,sw)/Math.max(0.1,cx)*0.5;if(isFinite(need))n=Math.min(n,need*months/12);planAddNew81(s,md,n>=50?Math.round(n/5)*5:Math.max(1,Math.round(n)));}
  return `«${md.name}» — в плане министерства.`;}
/* ---------- 81.29 п. 3 и 81.12 п. 4: свободные места — в заказы первыми ----------
   Было: на заказ шло ровно «остаток ÷ месяцы до срока» (и сдавалось не больше двойного графика), поэтому при загрузке 50 % план
   отставал («выполнено 7 % при графике 17 %»), а заказ выставки «не успевался» при сотне свободных мест. Теперь после расчёта плана
   выпуска свободные места (с учётом трудоёмкости) отдаются моделям с незакрытыми заказами — до их остатка; сделанное сверх графика
   сдаётся в тот же месяц (md._ord81). Первыми — заказы с большей неустойкой и «вперёд дилеров». */
function ordAhead81(s,act,want,ordNeed){try{const O=(s.orders||[]).filter(o=>o.left>0&&(planIsOrder(o)||o.rush80||(typeof ordRisk80==='function'&&ordRisk80(s,o))));   /* план — всегда; заказ фирмы — когда не успевается по графику или «вперёд дилеров» */if(!O.length)return;const cap=capEff(s),cx=act.map(m=>complexity(m)*(isMoto(m)?motoCxK(s):1));
    let used=act.reduce((a,m,i)=>a+want[i]*cx[i],0);const w2=typeof w2Share==='function'?w2Share(s):null;let free=cap*(w2>0?Math.max(0,1-w2):1)*0.98-used;act.forEach(m=>{m._ord81=0;});if(free<=1)return;
    const rank=o=>(o.rush80?2:0)+(planIsOrder(o)?1:0)+o.left*o.price/1e9;
    for(const o of O.slice().sort((a,b)=>rank(b)-rank(a))){const i=act.findIndex(m=>m.id===o.md);if(i<0||act[i].status!=='prod')continue;const need=Math.ceil(o.left/Math.max(1,o.due-mi(s)));
      const ahead=Math.max(0,o.left-need-Math.max(0,(act[i].stock||0)-(act[i]._ord81||0)));if(ahead<=0)continue;const n=Math.min(ahead,Math.floor(free/Math.max(0.05,cx[i])));if(n<=0)break;
      want[i]+=n;act[i]._ord81=(act[i]._ord81||0)+n;if(ordNeed)ordNeed[act[i].id]=(ordNeed[act[i].id]||0)+n;/* в расчёте склада и денег — как машины заказа, а не запас */free-=n*cx[i];if(free<=1)break;}}catch(e){errQuiet(e);}}

// сколько сверх графика сдать в этом месяце (13-turn.js: Math.min(o.left, md.stock, need*2 + это))
function ordExtra81(md,n){const x=Math.max(0,md&&md._ord81||0);return n==null?x:(md._ord81=Math.max(0,x-n),x);}
/* ---------- 81.29 п. 4: соревнование заводов — заводы КНР своего года ---------- */
const PLAN81_CN_PLANTS=[['Нанкинский автозавод («Юэцзинь»)',1958],['Шанхайский автозавод',1958],['Цзинаньский автозавод («Хуанхэ»)',1960],['Пекинский автозавод',1966],['Второй автозавод («Дунфэн»)',1975]];
{const f0=planRivals80;planRivals80=function(s,y){if(!planCn81(s))return f0.apply(this,arguments);return PLAN81_CN_PLANTS.filter(p=>p[1]<=y).map(p=>({n:p[0],since:p[1]}));};}
/* ---------- 81.31: рынок и цены при плане ---------- */
// кому идут машины (доли — оценка: в источниках не найдено; легковые — по рангу руководителей, Ши Цзи 2019)
const PLAN81_TO={truck:[['транспортные управления',0.35],['стройки',0.25],['армия',0.2],['село',0.15],['почта',0.05]],car:[['министерства и руководители по рангу',0.85],['армия',0.15]],moto:[['армия и полиция',0.6],['почта',0.25],['спортивные общества',0.15]]};
function planDelivered81(s){const C=s.plan80&&s.plan80.cur,R=C&&C.items&&C.items.length?planDone80(s,s.y):null,L=s.last||{};
  const mon=(L.ordN||0)+(L.mordN||0);const by={};if(C&&C.items)C.items.forEach(it=>{const o=(s.orders||[]).find(q=>q.id===it.id),d=o?it.n-Math.max(0,o.left):it.n,md=s.models.find(m=>m.id===it.md);if(!md)return;const k=isMoto(md)?'moto':isTruck(md)?'truck':'car';by[k]=(by[k]||0)+d;});return {mon,year:R?R.dn:0,by};}
planNoteHTML=function(s){const D=planDelivered81(s),y=s.y,ref=reformYear81(s);
  const parts=Object.keys(D.by).map(k=>{const n=D.by[k];return `${{truck:'грузовые',car:'легковые',moto:'мотоциклы'}[k]} — ${fmtN(n)}: ${PLAN81_TO[k].map(([w,f])=>`${w} ${fmtN(Math.round(n*f))}`).join(', ')}`;}).join('<br>');
  return `<section class="card plan80"><span class="label">Плановая экономика · рынок</span><h2 style="margin-top:4px">Рынка у завода нет: продажи в стране — это сданное по плану</h2>
    <p class="small" style="margin-top:6px">За прошлый месяц сдано ${fmtN(D.mon)}, с начала ${y} года — ${fmtN(D.year)}. Покупатель один — государство: машины идут по разнарядке.</p>
    ${parts?`<p class="small muted" style="margin-top:6px">${parts}<br><span class="muted">Доли получателей — оценка: в источниках не найдены.</span></p>`:''}
    <p class="small" style="margin-top:6px">Цену назначает государство: себестоимость и десятая часть сверху — кнопок цены нет. Дилеров не нанимают. Вывоз — через Министерство внешней торговли, по межгосударственным соглашениям${s.country==='cn'?'; в США — эмбарго с 17 декабря 1950 года до 10 июня 1971 года':''}.${ref?` Свой рынок — после реформы ${ref} года.`:''}</p></section>`;};
{const f0=priceQuickHTML;priceQuickHTML=function(s){return planOn(s)?'':f0.apply(this,arguments);};}
{const f0=priceAllApply;priceAllApply=function(s){if(planOn(s))return null;return f0.apply(this,arguments);};}
// что может директор при плане — на карточке плана; почему отстаём — строкой с причиной; модели вне плана — с кнопкой
{const f0=planCardHTML;planCardHTML=function(s){let h=f0.apply(this,arguments);if(!h)return h;const P=s.plan80,C=P&&P.cur;let add='';
  try{if(C&&C.items&&C.items.length&&C.y===s.y){const R=planDone80(s,s.y),need=clamp((mi(s)-Math.max(mi({y:s.y,m:0}),P.t))/Math.max(1,planEnd80(s.y)-Math.max(mi({y:s.y,m:0}),P.t)),0,1);
      if(R&&R.f<need-0.08){const why=planLagWhy81(s);add+=`<p class="small warn" style="margin-top:6px">Отстаём: ${esc(why)}</p>`;}
      const cut=C.items.filter(it=>it.cut81).map(it=>{const md=s.models.find(m=>m.id===it.md);return md?`«${esc(md.name)}» — ${fmtN(it.n)} вместо ${fmtN(it.cut81)}`:'';}).filter(Boolean);
      if(cut.length)add+=`<p class="small muted" style="margin-top:6px">Министерство берёт столько, сколько нужно стране: ${cut.join('; ')}.</p>`;
      const why=planCn81(s)&&PLAN81_CN_WHY[s.y];if(why)add+=`<p class="small muted" style="margin-top:6px">${s.y}: ${esc(why)}.</p>`;}
    const out=(s.models||[]).filter(m=>m.status==='prod'&&m.plan81==='out');
    if(out.length)add+=`<p class="small" style="margin-top:6px">Вне плана (не выпускаются): ${out.map(m=>`«${esc(m.name)}» <button class="btn sm" data-act="plan81in" data-k="${m.id}">В план</button>`).join(' ')}</p>`;
    add+=`<p class="small muted" style="margin-top:6px">Что в руках директора: смены и рабочие, цеха и мощность, качество и брак, новые модели по заданию министерства${reformYear81(s)?`; сверхплановая продажа — после реформы ${reformYear81(s)} года`:''}. Не цена и не реклама.</p>`;}catch(e){errQuiet(e);}
  return add?h.replace(/<\/section>\s*$/,add+'</section>'):h;};}
function planLagWhy81(s){const B=(s.last&&s.last.bneck)||{},L=s.last||{},cap=capEff(s),used=L.capUsed||0;
  if(B.cap<0.97)return `не хватает мест: загрузка ${Math.round((B.load||1)*100)} % — добавьте смену или цех`;
  if(B.lab<0.97)return 'не хватает рабочих — наймите людей или включите автонайм';
  if(L.cashCut)return 'не хватает денег на детали — министерство покрывает перерасход дотацией, но выпуск урезан';
  return `свободно ${fmtN(Math.max(0,Math.round(cap-used)))} ${word82(Math.max(0,Math.round(cap-used)),'мест')} — машины плана пойдут первыми со следующего месяца`;}
/* ---------- 81.32: заграница при плане ---------- */
const CN_US_EMBARGO81=[1950,11,1971,5];   // 17.12.1950 — 10.06.1971 (CRS; Белый дом, 1971) — research/0.81/econ/facts-volvo-china.tsv
function planAbroadWhy81(s,c){if(!planOn(s)||c===s.country)return '';const us=c==='us'&&s.country==='cn'&&mi(s)>=mi({y:CN_US_EMBARGO81[0],m:CN_US_EMBARGO81[1]})&&mi(s)<=mi({y:CN_US_EMBARGO81[2],m:CN_US_EMBARGO81[3]});
  return `Вывоз при плановой экономике — через Министерство внешней торговли, по межгосударственным соглашениям: своих дилеров за границей у государственного завода нет.${us?' В США — эмбарго на торговлю с КНР с декабря 1950 года до июня 1971 года.':''}`;}
{const f0=buyDealers;buyDealers=function(s,c){if(planOn(s)&&c!==s.country)return 0;return f0.apply(this,arguments);};}
{const f0=impUp;impUp=function(s,c){if(planOn(s)&&c!==s.country)return false;return f0.apply(this,arguments);};}
function planNoBuy81(s){return planOn(s)?`Государственный завод при плановой экономике зарубежных фирм не покупает: деньги и валюта — у министерства${s.country==='cn'?', а с США торговли нет (эмбарго 1950–1971)':''}.`:'';}
{const f0=mdealDo;mdealDo=function(s){if(planOn(s)){toast(planNoBuy81(s));return null;}return f0.apply(this,arguments);};}
{const f0=openMdeal;openMdeal=function(){if(planOn(G)){toast(planNoBuy81(G));return;}return f0.apply(this,arguments);};}
{const f0=openDeal;openDeal=function(){if(planOn(G)){toast(planNoBuy81(G));return;}return f0.apply(this,arguments);};}
// дилеры за границей, оставшиеся от прежних сделок, при плане не работают
{const f0=planTick80;planTick80=function(s){const r=f0.apply(this,arguments);try{if(planOn(s)){let n=0;for(const c in s.dealers||{})if(c!==s.country&&s.dealers[c]>0){n+=s.dealers[c];s.dealers[c]=0;}
      if(n>0)addLog(`Плановая экономика: ${fmtN(n)} ${pluralT(n,'дилер','дилера','дилеров')} за границей закрыты — ${planAbroadWhy81(s,'us').replace(/^Вывоз при плановой экономике — /,'вывоз — ')}`,'hist');}}catch(e){errQuiet(e);}return r;};}
/* ---------- при плане рабочих не увольняют (81.29 п. 3) ----------
   Было: план 1961 года сдан к апрелю — автонайм уволил всех (1 301 → 17 человек к январю), и в 1962 году завод набирал людей по
   половине штата в месяц: план 1962 года — 84 %, выговор при свободных местах. На государственном заводе штат держат: простой
   оплачивает министерство (дотация вычитается из премии). Автонайм при плане только нанимает. */
{const f0=step;step=function(){const s=G,keep=s&&planOn(s)&&s.staffAuto?s.workers:null;const r=f0.apply(this,arguments);
  try{if(keep!=null&&G===s&&planOn(s)&&s.workers<keep){s.workers=keep;const P=s.plan80;if((P.wkSaid81||0)!==s.y){P.wkSaid81=s.y;addLog(`При плане рабочих не увольняют: ${fmtN(keep)} ${word82(keep,'человек')} остаются на заводе, простой оплачивает ${planWho80(s).toLowerCase()}.`,'hist');}}}catch(e){errQuiet(e);}return r;};}
// план сдан в ноябре-декабре (свободные места идут в план первыми — 81.29): до конца года завод не стоит — министерство берёт сверх плана
// столько, сколько успеет сделать (в 0.80 сверхплан давали, только если до конца года больше двух месяцев: в декабре 1958 года завод стоял)
{const f0=planFollow80;planFollow80=function(s){const r=f0.apply(this,arguments);try{const P=s.plan80,C=P&&P.cur;if(!C||!C.items||C.war||s.m<=9||s.m>11)return r;
    const open=planOrders80(s,C.y).some(o=>o.left>0);if(open||C.x81===s.m)return r;const md=s.models.filter(m=>m.status==='prod'&&m.plan81!=='out').sort((a,b)=>planWeight80(b)-planWeight80(a))[0];if(!md)return r;
    const months=12-s.m,cx=complexity(md)*(isMoto(md)?motoCxK(s):1);let n=capEff(s)*months*planK80(s)/Math.max(0.1,cx);const need=planNeed81(s,md,C.y);if(isFinite(need))n=Math.min(n,need*months/12);
    n=n>=50?Math.round(n/5)*5:Math.max(1,Math.round(n));if(n<1)return r;const price=planPrice80(md,s),id='plan-'+C.y+'-x81-'+s.m;C.x81=s.m;
    s.orders.push({id,md:md.id,n,left:n,price,due:planEnd80(C.y),who:`${planWho80(s)} (сверх плана ${C.y} года)`,start:mi(s)});C.items.push({id,md:md.id,n,price,kind:planKind80(md),x:1,x81:1});C.val+=n*price;
    addLog(`План ${C.y} года сдан раньше срока — ${planWho80(s).toLowerCase()} берёт сверх плана: «${md.name}» — ${fmtN(n)} по ${money(price)} до конца года.`,'good');}catch(e){errQuiet(e);}return r;};}
