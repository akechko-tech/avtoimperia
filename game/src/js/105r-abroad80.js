/* ================= 0.80, блок 5 (ТЗ 8.33): ПРОДАЖИ ЗА ГРАНИЦЕЙ =================
   Вопрос автора (Хонда, апрель 1965 года): «Почему у меня такие низкие продажи в других странах?»
   1. «Вкус США» — не вечный вычет по происхождению марки, а привычка покупателя, которая уходит по делу:
      • с годами на рынке (с первого импортёра — impSince);
      • с сетью сервиса (охват дилеров);
      • с репутацией надёжности (relBonus);
      • с бензиновым кризисом: с 1974 года — для машины экономичнее эталона класса;
      • свой завод в США — машина «для этих дорог»: вычет вдвое меньше (было — на 15 %), сборка — на пятую часть.
      Калибровка — путь VW в США (1950–1968: к 1964 году 307 тыс. машин в год) и Toyota с Datsun (1965–1975: к 1975 году
      около 280 тыс. каждая; claude/issledovanie-0.80-chatgpt.md, пачка 3). За 10–15 лет с полной сетью вычет уходит на 60–75 %.
      Мотоциклы «вкуса» не знают: японский мотоцикл в США брали по цене и надёжности (Honda — 260 тыс. в 1965 году).
   2. Нехватка машин — по странам и с выбором, кому в первую очередь: дом, вывоз или поровну (как было).
   3. «Почему так мало» — разбор страны по причинам с цифрами и кнопками.
   4. Плановые страны (СССР 1930–1991, Чехословакия 1948–1989, Китай 1953–1978): у иностранной фирмы своего отделения, сборки,
      завода и своих дилеров там быть не могло — ввоз только через государственное внешнеторговое объединение. */
TASTE_US.mini=TASTE_US.people;
function tasteK80(md,s){const yrs=typeof yrsIn80==='function'?yrsIn80(s,'us'):s.impSince&&s.impSince.us!=null?Math.max(0,(mi(s)-s.impSince.us)/12):0,rc=reachOf(s,'us');   /* 8.44: годы на рынке — годы продаж (105s-cost80.js) */
  let rel=0;try{rel=relBonus(md,s)>0?1:0;}catch(_){errQuiet(_);}
  const learn=clamp(0.045*yrs*(0.35+0.65*rc)*(1+0.3*rel),0,0.75),lv=impLv(s,'us'),plant=lv>=4?0.5:lv>=3?0.8:1;
  let oil=1;try{const y=yf(s);if(y>=1974&&!isTruck(md)){const R=refWith('us',()=>rivalRef(md,s.y));if(R&&R.md&&carL100(md,s.y)<0.85*carL100(R.md,s.y))oil=0.6;}}catch(_){errQuiet(_);}
  return Math.max(0.15,(1-learn)*plant*oil);}
tastePen=function(md,c,s){if(c!=='us'||s.country==='us'||intIn(s,'us')||licOn(s,c)||isMoto(md))return 0;const g=isTruck(md)?'truck':segOf(md);
  return (TASTE_US[g]??1)*clamp((yf(s)-1900)/8,0.3,1)*tasteK80(md,s);};

/* ---------- нехватка машин: кому в первую очередь ---------- */
const SHORT_PRI80={even:'Поровну',home:'Сначала дома',export:'Сначала вывоз'};
function shortSplit80(s,req,reqT,avail){const F={},ks=Object.keys(req);if(reqT<=avail){ks.forEach(c=>F[c]=1);return F;}
  const mode=s.shortPri||'even',home=s.country;if(mode==='even'||!SHORT_PRI80[mode]){const f=avail/Math.max(1e-9,reqT);ks.forEach(c=>F[c]=f);return F;}
  const first=ks.filter(c=>mode==='home'?c===home:c!==home),rest=ks.filter(c=>!first.includes(c));let left=avail;
  const t1=first.reduce((a,c)=>a+req[c],0),f1=t1>0?Math.min(1,left/t1):1;first.forEach(c=>F[c]=f1);left-=t1*f1;
  const t2=rest.reduce((a,c)=>a+req[c],0),f2=t2>0?clamp(left/t2,0,1):1;rest.forEach(c=>F[c]=f2);return F;}
function shortPriHTML80(s){return `<div class="small" style="margin-top:6px"><span class="muted">Не хватает машин — кому в первую очередь:</span> <span class="chips sm">${Object.entries(SHORT_PRI80).map(([k,n])=>`<button class="chip ${(s.shortPri||'even')===k?'on':''}" data-act="shortPri" data-v="${k}">${n}</button>`).join('')}</span></div>`;}

/* ---------- плановые страны: ввоз — через государство ---------- */
const PLAN_TRADE80={ru:[1930,1991,'Внешторг'],cz:[1948,1989,'Мотоков'],cn:[1953,1978,'Машимпэкс']};
function planTrade80(s,c){if(!s||c===s.country)return null;const P=PLAN_TRADE80[c];return P&&s.y>=P[0]&&s.y<=P[1]?P[2]:null;}
// выше импортёра в плановой стране не подняться: отделения, сборки и завода иностранной фирмы там нет
{const f0=impUp;impUp=function(s,c){const pt=planTrade80(s,c);if(pt&&impLv(s,c)>=1){toast(`${COUNTRIES[c].name}: своего отделения у иностранной фирмы здесь быть не может — ввоз ведёт ${pt} по договору.`);return false;}return f0.apply(this,arguments);};}
// своих дилеров у иностранной фирмы нет: сеть — агенты государства в больших городах, сколько их у импортёра (dealerMax уровня 1)
function impMaxDealers80(s,c){try{return dealerMax({...s,imp:{...(s.imp||{}),[c]:1}},c);}catch(_){return 10;}}
// старые партии: отделение, сборка или завод в плановой стране — договор с государством (раз на партию; деньги за стройку не возвращаются)
function planTradeFix80(s){if(!s||s.planTr80)return;s.planTr80=1;for(const c in PLAN_TRADE80){const pt=planTrade80(s,c);if(!pt||impLv(s,c)<2||intIn(s,c))continue;
    s.imp[c]=1;const mx=impMaxDealers80(s,c);if(dealerCount(s,c)>mx)s.dealers[c]=mx;
    try{logTo80(s,`${COUNTRIES[c].name}: своего отделения у иностранной фирмы здесь быть не могло — ввоз «${s.company}» ведёт ${pt} по договору, сеть — его агенты в больших городах.`,'hist');}catch(_){errQuiet(_);}}}
if(typeof fix80==='function'){const f0=fix80;fix80=function(s){const r=f0.apply(this,arguments);try{planTradeFix80(s);}catch(e){errQuiet(e);}return r;};}

/* ---------- «почему так мало»: разбор страны по причинам ---------- */
function whyLow80(s,c){const L=s.last,mk=L&&L.mk&&L.mk[c];if(c===s.country||!dealerCount(s,c))return null;
  const act=s.models.filter(m=>m.status==='prod'&&!isTruck(m));if(!act.length)return null;
  const md=act.slice().sort((a,b)=>((b.demBy&&b.demBy[c])||0)-((a.demBy&&a.demBy[c])||0))[0],R=[];
  const tp=tastePen(md,c,s);if(tp>0.05)R.push({k:'taste',t:`вкус покупателей ${pctD80(Math.exp(-tp))}`,why:'машины не похожи на местные; привычка уходит с годами на рынке, сервисом и славой надёжности'});
  const fp=foreignPen(s,c);if(fp>0.03)R.push({k:'brand',t:`чужая марка ${pctD80(Math.exp(-fp))}`,why:'первые годы чужую марку берут неохотно'});
  const P0=priceIn(md,c,s),P1=offerPrice(md,c,s);if(P1>P0*1.03)R.push({k:'price',t:`пошлина и доставка — цена для покупателя +${Math.round((P1/P0-1)*100)}%`,why:impLv(s,c)>=4?'':'свой завод снимает и то и другое'});
  const lc=L&&L.lostCapC&&L.lostCapC[c]||0,so=mk?(mk.sold||0):0;if(lc>=1)R.push({k:'short',t:`не хватило машин — ${fmtN(Math.round(lc))} (${pctD80(so/Math.max(1,so+lc))})`,why:'склад пуст: спрос всех стран режется'});
  const ld=mk&&mk.lostDlr||0;if(ld>=1)R.push({k:'dlr',t:`дилеры не успели — ${fmtN(Math.round(ld))}`,why:''});
  const wh=weakHp(md,s,c);if(wh>0.02)R.push({k:'model',t:`модель не подходит стране: «${md.name}» — мотор слаб для класса (${pctD80(Math.exp(-3.5*wh))})`,why:''});
  try{const sh=foreignCeil80(s,c);if(sh<1&&mk&&mk.size>0&&(mk.sold||0)/mk.size>0.85*sh)R.push({k:'ceil',t:`чужая марка: потолок доли — ${pct(sh,1)} рынка на ${Math.max(1,Math.round(yrsIn80(s,c))+1)}-й год продаж в стране`,why:'доверие растёт с годами (как у Toyota и VW в США); купленная местная марка — без потолка'});}catch(e){errQuiet(e);}
  const q=tradeQuota(s,c);if(q>0)R.push({k:'quota',t:`квота на ввоз: ${fmtN(q)} в год — вам ≈ ${fmtN(Math.round(q/12))} в месяц`,why:''});
  return {md,R};}
function pctD80(k){const v=Math.round((k-1)*100);return (v>0?'+':v<0?'−':'')+Math.abs(v)+'%';}
function whyLowHTML80(s,c){const W=whyLow80(s,c);if(!W||!W.R.length)return '';const lv=impLv(s,c),pt=planTrade80(s,c);
  const btn=[];if(W.R.some(x=>x.k==='taste'||x.k==='price')&&lv<4&&!pt&&!intIn(s,c)&&!licOn(s,c)&&IMP_LV[4]&&s.y>=(IMP_LV[4].y||0))btn.push(`<button class="btn sm" data-act="dlrC" data-c="${c}">Завод в стране — кнопка выше</button>`);
  if(W.R.some(x=>x.k==='short'))btn.push(`<button class="btn sm" data-act="tab" data-t="plant">Поднять выпуск — «Завод»</button>`);
  if(W.R.some(x=>x.k==='model'))btn.push(`<button class="btn sm" data-act="tab" data-t="models">Модель для этой страны — «Модели»</button>`);
  return `<details class="why80" style="margin-top:6px"><summary class="small"><b>Почему продаж мало</b> <span class="muted">(по «${esc(W.md.name)}», прошлый месяц)</span></summary>
    ${W.R.map(x=>`<p class="small">• ${esc(x.t)}${x.why?` <span class="muted">— ${esc(x.why)}</span>`:''}</p>`).join('')}${W.R.some(x=>x.k==='short')?shortPriHTML80(s):''}${btn.length?`<div class="btns" style="margin-top:4px">${btn.join('')}</div>`:''}</details>`;}
{const f0=reachHTML;reachHTML=function(s,c){let h=f0.apply(this,arguments);try{h+=whyLowHTML80(s,c);}catch(e){errQuiet(e);}return h;};}
// купленная мотомарка: что она даёт (п. 3) — для карточки сделки
function motoBuyNote80(){return 'Купленная мотомарка делает «своими» только мотоциклы: её дилеры и покупатели — ваши, ввоз мотоциклов без пошлины. Ваши автомобили в этой стране остаются ввозными — с пошлиной, доставкой и вкусом покупателей.';}
/* ---------- 8.43, п. 6: ввоз мотоциклов в Японию — по истории ----------
   Валюту на ввоз мотоциклов государство не выделяло: до 250 см³ ввоз освобождён с апреля 1961 года, крупнее — в 1964 году
   (Cycle World, июнь 1964; claude/issledovanie-0.80-chatgpt.md, пачка 1, № 5 — месяц для больших не найден, в игре — апрель).
   Свой завод или купленная японская марка — машины местные, их это не касается. */
function jpMotoShut80(md,c,s){if(c!=='jp'||s.country==='jp'||!isMoto(md)||localMade(s,'jp'))return '';const t=yf(s),cc=engCc80(parts(md).e);
  if(t<1961.25)return 'Ввоз мотоциклов в Японию закрыт: валюту на них государство не выделяет (до апреля 1961 года)';
  if(t<1964.25&&cc>250)return `Ввоз мотоциклов больше 250 см³ в Японию закрыт до 1964 года (у вас ≈ ${fmtN(cc)} см³)`;return '';}
{const f0=modelExtrasP;modelExtrasP=function(md,c,s){const v=f0.apply(this,arguments);return jpMotoShut80(md,c,s)?v-30:v;};}
{const f0=hiddenTerms;hiddenTerms=function(md,s,c){const H=f0.apply(this,arguments);try{const t=jpMotoShut80(md,c||s.country,s);if(t&&H&&H.L){H.L.push({id:'jpshut',d:-30,mul:Math.exp(-30),txt:t});H.D-=30;H.mul=Math.exp(H.D);}}catch(e){errQuiet(e);}return H;};}
