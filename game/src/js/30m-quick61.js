/* ================= 0.61: цены всех моделей двумя кнопками (слово автора 5 декабря 2026) =================
   «Две кнопки. Не на каждой модели, а в целом в этом подразделе: максимальные продажи либо максимальная прибыль,
   чтобы я не по каждой модели лазил».
   «Максимальная прибыль» — каждой модели цена, при которой прибыль всей марки наибольшая (тот же расчёт, что у совета помощника:
   bestPriceFor — с очередью, пределом завода и тем, что модели одной марки отбирают покупателей друг у друга).
   «Максимальные продажи» — каждой модели самая низкая цена, при которой марка ещё продаёт больше машин (ниже завод и дилеры уже
   не успевают), машина окупает себя с запасом 4 % (тот же запас, что в расчёте помощника), а фирма после всех расходов не уходит
   в убыток; дешевле — раздача себе в убыток.
   Счёт идёт по нажатию (десятки расчётов рынка), итог и прежние цены помнятся до конца месяца — их можно вернуть. */
function priceFirmFc(s){const act=(s.models||[]).filter(m=>m.status==='prod');if(!act.length)return null;const f=brandFc(act[0],s,act[0].price);return {cars:f.cars||0,after:fcAfter(s,f).after};}
function salesPriceFor(md,s){const dm=dMargin(s),st=Math.max(5,Math.round(md.price*0.05/5)*5);let best={p:md.price,cars:-1},A0=null;
  for(let k=0;k<=14;k++){const p=Math.round((md.price-st*k)/5)*5;if(p<priceFloor(md,s)||p<20)break;const f=brandFc(md,s,p),A=fcAfter(s,f).after;if(A0===null)A0=A;
    if(p*(1-dm)<(f.uc||unitCost(md,s))*1.04)break;                       // машина перестаёт окупать себя
    if(k>0&&A<Math.min(0,A0))break;                                      // фирма после всех расходов уходит в убыток (или глубже в убыток, чем сейчас)
    if((f.cars||0)>best.cars*1.003+0.5)best={p,cars:f.cars||0};else if(k>1)break;}   // марка больше не продаёт больше — дальше незачем
  return best.p;}
function priceAllApply(s,kind){const act=(s.models||[]).filter(m=>m.status==='prod');if(!act.length)return null;
  const prev={},b=priceFirmFc(s);act.forEach(m=>prev[m.id]=m.price);
  // 0.61: модель под военным запретом не продаётся — её цену не трогаем; «прибыль» берёт новую цену, только если итог фирмы
  // после всех расходов от неё не падает (было: «после всех расходов −$40,5 млн → −$45,5 млн» по кнопке «Максимальная прибыль»)
  const live=act.filter(m=>!(typeof w2Banned==='function'&&w2Banned(s,m)));
  if(kind==='profit'){let cur=b?b.after:-Infinity;for(let pass=0;pass<3;pass++){let ch=0;live.forEach(m=>{const bp=bestPriceFor(m,s);if(bp&&bp.price&&bp.price!==m.price&&bp.gain>0.002){const p0=m.price;m.price=bp.price;const f=priceFirmFc(s);if(f&&f.after<cur-1)m.price=p0;else{if(f)cur=f.after;ch++;}}});if(!ch)break;}}
  else live.forEach(m=>{m.price=salesPriceFor(m,s);});
  const n=act.filter(m=>m.price!==prev[m.id]).length,a=priceFirmFc(s);
  act.forEach(m=>{if(m.price!==prev[m.id]){m.pPrev=prev[m.id];m.pPrevM=mi(s);}});
  s.ui=s.ui||{};s.ui.pq={m:mi(s),kind,prev,n,b,a};return s.ui.pq;}
function priceAllUndo(s){const Q=s.ui&&s.ui.pq;if(!Q||Q.m!==mi(s))return false;(s.models||[]).forEach(m=>{if(Q.prev[m.id]!=null&&m.status==='prod')m.price=Q.prev[m.id];});delete s.ui.pq;return true;}
function priceQuickHTML(s){const act=(s.models||[]).filter(m=>m.status==='prod');if(!act.length)return '';const Q=s.ui&&s.ui.pq&&s.ui.pq.m===mi(s)?s.ui.pq:null;
  const sg=x=>(x>=0?'+':'−')+money(Math.abs(Math.round(x)));
  const res=Q?`<p class="small" style="margin-top:6px">${Q.kind==='profit'?'Цены на наибольшую прибыль':'Цены на наибольшие продажи'}: ${Q.n?`изменено ${Q.n} из ${act.length}`:'менять нечего — цены уже такие'}.${Q.n&&Q.a&&Q.b?` Прогноз: продажи ≈ ${fmtD(Q.b.cars)} → <b>${fmtD(Q.a.cars)}</b> в месяц, после всех расходов ${sg(Q.b.after)} → <b class="${Q.a.after>=Q.b.after?'good':'warn'}">${sg(Q.a.after)}</b>.`:''}${Q.n?` <button class="link" data-act="priceUndo">вернуть прежние цены</button>`:''}</p>`
    :`<p class="small muted" style="margin-top:6px">Одной кнопкой — цены всех моделей в выпуске. Продажи: дешевле, пока завод и дилеры успевают, а фирма не в убытке. Прибыль: цена, при которой марка зарабатывает больше всего.</p>`;
  return `<section class="card netq" id="sec-priceq"><div class="row"><span class="label">🏷 Цены всех моделей</span><span class="small muted">${act.length} в выпуске</span></div>
    <div class="btns" style="margin-top:6px"><button class="btn sm" data-act="priceAll" data-k="sales">Максимальные продажи</button><button class="btn sm primary" data-act="priceAll" data-k="profit">Максимальная прибыль</button></div>${res}</section>`;}
