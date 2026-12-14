/* ===== 0.81 (ТЗ 81.13): «Рынок» → «Цена» — кнопки без точного процента, порог «Держать долю» по закону страны =====
   Слово автора 13 декабря: «59 % было у нас важно в США, где есть антимонопольное право. Я в Швеции — нужно ли мне держать именно 59 %?
   Кнопка не должна звучать как точная величина процента… Не понимаю, что я меняю этой кнопкой».
   • Кнопки: «Взять долю · Держать долю · Максимум прибыли». Под ними одна строка — что сейчас стоит на этом рынке: цена к дому,
     реклама и скидка дилерам (реклама и скидка в игре общие на фирму — строкой и переходом, кнопки цены их не трогают).
     Ручная цена (кнопки «−10 %… +25 %») переключает стратегию страны на «Своя».
   • «Держать долю» — по закону страны и года (HOLD81): где закон называет долю, цена держит долю чуть ниже порога («выше — риск
     антимонопольного дела»); где закона с порогом нет — держится доля, которая была при включении.
   Источники порогов: Великобритания — Monopolies and Restrictive Practices Act 1948, s. 3 (треть поставок) и Fair Trading Act 1973
   (25 %) — P. Scott, LSE Working Paper 9/2009; OECD/GD(96)131; ФРГ — GWB, поправка 1973 года: презумпция господства от трети рынка
   (Cornell International Law Journal; OECD DAF/COMP/WP3/WD(2024)40 — треть до 2013 года); Япония — Антимонопольный закон, поправка
   1977 года: больше половины рынка у одной фирмы (OECD/GD(96)131, JFTC); США — закон Шермана 1890 года и практика судов, правило
   игры 0.72 — 60 % (Alcoa, 1945: 90 % — монополия, 60–64 % — сомнительно). Пояснение — в «подробнее ▸» (81.4). */
const HOLD81=[['us',1890,0.60,'закон Шермана (1890) и практика судов: с 60 % рынка — риск антимонопольного дела'],
  ['uk',1948,1/3,'закон о монополиях 1948 года: треть поставок у одной фирмы — повод для расследования'],
  ['uk',1973,0.25,'закон о честной торговле 1973 года: четверть рынка — повод для расследования'],
  ['de',1973,1/3,'закон против ограничения конкуренции (поправка 1973 года): треть рынка — презумпция господства'],
  ['jp',1977,0.5,'антимонопольный закон (поправка 1977 года): больше половины рынка — «монополистическое положение»']];
function hold81(c,y){let r=null;for(const h of HOLD81)if(h[0]===c&&y>=h[1])r=h;return r;}
function holdBand81(s,c){const h=hold81(c,s.y);if(h)return {hi:h[2]-0.01,lo:h[2]-0.05,h};const t=s.hold80&&typeof s.hold80[c]==='number'&&s.hold80[c]>0&&s.hold80[c]<1?s.hold80[c]:null;return t?{hi:t+0.02,lo:Math.max(0,t-0.02),t}:null;}
// включение: где порога нет — запомнить нынешнюю долю
{const f0=cGo80;cGo80=function(s,c,goal){const r=f0.apply(this,arguments);try{if(r!==false){s.cgoal81=s.cgoal81||{};
    if(goal==='hold'){if(s.hold80&&s.hold80[c]){if(!hold81(c,s.y))s.hold80[c]=Math.max(0.0005,cShare80(s,c))||1;s.cgoal81[c]='hold';}else delete s.cgoal81[c];}else s.cgoal81[c]=goal;}}catch(e){errQuiet(e);}return r;};}
// каждый месяц — держать долю в полосе закона страны (или у запомненной доли)
cHoldTick80=function(s){if(!s.hold80)return;for(const c in s.hold80){const sh=cShare80(s,c);if(!(sh>0))continue;let B=holdBand81(s,c);
  if(!B){s.hold80[c]=Math.max(0.0005,sh);continue;}const up=sh>B.hi?1.03:sh<B.lo?0.98:1;if(up===1)continue;
  if(c===s.country){const prev={};(s.models||[]).forEach(m=>{if(m.status!=='prod')return;prev[m.id]=m.price;const p=Math.round(m.price*up/5)*5;m.price=Math.max(priceFloor(m,s),p);});homeShift80(s,prev);}
  else{s.pmk=s.pmk||{};const k=clamp(Math.round(pmkOf(s,c)*up*1000)/1000,0.8,1.6);if(Math.abs(k-1)<0.004)delete s.pmk[c];else s.pmk[c]=k;}}};
// ручная цена в стране — стратегия «Своя» (обёртка ACT.pmk — в 62u-ui81.js: ACT заводится позже)
cPriceHTML80=function(s,c){if(!s||c==='world'||!COUNTRIES[c])return '';const act=(s.models||[]).filter(m=>m.status==='prod');if(!act.length)return '';const home=c===s.country,d=dealerCount(s,c);
  if(!home&&(!d||warCut(s,c)||tradeBan(s,c)))return '';const sh=cShare80(s,c),hold=cHoldOn80(s,c),k0=pmkOf(s,c),h=hold81(c,s.y),g=(s.cgoal81&&s.cgoal81[c])||(hold?'hold':''),B=hold?holdBand81(s,c):null;
  const chips=home?'':`<div class="chips sm" style="margin-top:6px">${PMK.map(([k,lab])=>`<button class="chip ${Math.abs(k0-k)<1e-6?'on':''}" data-act="pmk" data-c="${c}" data-v="${k}">${lab}</button>`).join('')}${PMK.some(x=>Math.abs(x[0]-k0)<1e-6)?'':`<button class="chip on" disabled>${pmkLab80(k0)}</button>`}</div>`;
  const gl={share:'взять долю',profit:'максимум прибыли',hold:'держать долю',own:'своя цена'}[g]||'';
  const now=`Сейчас: ${gl?`<b>${gl}</b> · `:''}${home?'цены моделей дома':`цена ${pmkLab80(k0)} к цене дома`} · реклама ${money(s.ad||0)}/мес. (на всю фирму) · скидка дилерам ${Math.round(dMargin(s)*100)} %`;
  const thr=h?`Порог здесь — ${Math.round(h[2]*100)} % рынка: ${h[3]}. «Держать долю» держит долю чуть ниже.`:`Закона с порогом доли здесь в ${s.y} году нет — «Держать долю» держит ту долю, что была при включении${B&&B.t?` (${pct(B.t,B.t<0.1?1:0)})`:''}.`;
  return `<section class="card" id="fc-cprice80"><div class="row"><span class="label">🏷 Цена · ${esc(COUNTRIES[c].name)}</span><span class="small muted">доля легковых ${pct(sh,sh<0.1?1:0)}${home?'':` · ${pmkLab80(k0)} к цене дома`}</span></div>
    ${chips}<div class="btns" style="margin-top:6px"><button class="btn sm${g==='share'?' primary':''}" data-act="cGo80" data-c="${c}" data-k="share">Взять долю</button><button class="btn sm${hold?' primary':''}" data-act="cGo80" data-c="${c}" data-k="hold">${hold?'✓ ':''}Держать долю</button><button class="btn sm${g==='profit'||!g?' primary':''}" data-act="cGo80" data-c="${c}" data-k="profit">Максимум прибыли</button></div>
    <p class="small" style="margin-top:6px">${now}</p><p class="small muted" style="margin-top:2px">${thr}</p>
    <details class="more81"><summary class="small muted">подробнее ▸</summary><p class="small muted">${home?'Дома цена — цена модели: кнопки меняют цены всех моделей в выпуске; цены за границей при этом не сдвигаются.':'Цена здесь — к цене дома. «Взять долю» — самая низкая цена, при которой машины в этой стране ещё не в убытке; «Максимум прибыли» — цена, при которой страна приносит больше всего (при свободном заводе).'} «Держать долю» — каждый месяц цена чуть выше, если доля выше полосы, и чуть ниже, если ниже${hold?' — <b>включено</b>':''}. Реклама и скидка дилерам — общие на фирму: «Рынок» → «Реклама», «Дилеры».</p></details></section>`;};
