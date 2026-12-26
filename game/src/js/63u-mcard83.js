/* ================= 0.83 · 83.49: КАРТОЧКА МОДЕЛИ — МИНИМУМ СВЕРХУ, ТРИ РАЗДЕЛА ВНУТРИ =================
   Слово автора (25 декабря): «карточка модели в авто, раньше было лучше… минимальный основной вид — название, картинка, цена, спрос, продажи, маржа;
   при развороте — подменю с возможностью разворота: комплектация с узлами (не полоса до 100 % максимум, а как при построении модели — в процентах и цвете,
   с возможностью доработать), краткие финансы с возможностью расширения, данные рынка и продаж этой модели, итого и по рынкам».
   Заменяет карточку 81.1 («Компоненты», «Деньги», «Подробнее»). Раскрытые разделы запоминаются и общие для всех моделей.
   Проценты у узла: 100 % — как тот же узел соперника глазами покупателя (счёт swapGain, тот же, что в листе замены); полоса — как в конструкторе, с чертой посередине. */
function mc83Bar(p,tone,w){return `<div class="cmp-bar"><i style="width:${Math.max(4,Math.min(100,w)).toFixed(0)}%;background:var(--${tone==='muted'?'line':tone})"></i><b></b></div>`;}
// ---------- комплектация ----------
function mc83Node(md,s,k,C){const x=parts(md)[k];if(!x)return '';const R=comp81Row(md,s,k,C),rv=R.rv,r=rv?1+rv.p:1,pc=Math.round(r*100),tone=!rv||rv.same||Math.abs(rv.p)<0.005?'muted':rv.p>0?'good':'bad';
  const own=!!x.own,early=(x.y||0)>s.y,cost=!rv?'у соперника такого узла нет':rv.same?'тот же узел, что у соперника':Math.abs(rv.dc)<0.5?'цена — как у соперника':`${rv.dc>0?'дороже':'дешевле'} соперника на ${money(Math.abs(Math.round(rv.dc)))}`;
  const live=md.status==='prod'||md.status==='dev',lock=md.status==='prod'&&k==='b',dis=md.halt>0?' disabled':'';
  const b1=live&&!lock?`<button class="btn sm" data-act="swap83" data-id="${md.id}" data-k="${k}"${dis}>Заменить</button>`:'',b2=live&&s.rd&&OWN_CAT[k]?`<button class="btn sm" data-act="mcDev83" data-id="${md.id}" data-k="${k}">Доработать</button>`:'';
  return `<div class="nd83"><div class="nd83-h"><span><b>${comp81Nm(md,k)}</b> ${esc(x.name)}${upgL(x.id)?' ★'+upgL(x.id):''}${early?' 🔬':own?' 🧪':''}</span><span class="num ${tone}">${rv?pc+' %':'—'}</span></div>
    ${mc83Bar(r,tone,50+(r-1)*250)}<div class="nd83-f"><span class="small muted">${money(Math.round(partCost(x,s)))} · ${cost}${lock?' · смена кузова — новой моделью':''}</span>${b1||b2?`<span class="nd83-b">${b1}${b2}</span>`:''}</div></div>`;}
function mc83Cfg(md,s,C){const ref=C.ref||{},K=PART_KEYS.filter(k=>parts(md)[k]);
  const eq=typeof eqLine==='function'?eqLine(md):'',TH=isTruck(md)?truckHead(md,s):null;
  return `<p class="small muted" style="margin-top:2px">Соперник — <b>${esc(ref.name||'—')}</b>${ref.y?', '+ref.y:''}. 100 % — так же, как у него.</p>
    ${qbar(C.S,'Итог',md.id)}
    ${TH?`<p class="small ${TH.tone}" style="margin-top:6px">🚚 <b>${esc(TH.txt)}</b> <span class="muted">· ${esc(TH.use)}: ${cpkTxt(TH.cp)} против ${cpkTxt(TH.cR)}</span></p>`:''}
    <div class="label" style="margin-top:12px">Узлы</div>${K.map(k=>mc83Node(md,s,k,C)).join('')}
    ${eq?`<p class="small muted" style="margin-top:8px">Оснащение: ${esc(String(eq).replace(/^[\s·]+/,''))}</p>`:''}
    <div class="label" style="margin-top:12px">Что ценят покупатели</div>${CHAR_K.filter(k=>C.W[k]>0).map(k=>cmpRowHTML(k,C,md.id)).join('')}<p class="small muted" style="margin-top:4px">●●● — главное для класса. Нажмите на строку — как посчитано.</p>
    ${typeof restyleLine82==='function'?restyleLine82(md,s):''}${typeof ser83Line==='function'?ser83Line(md,s):''}
    ${(md.rr||0)>0.002?`<p class="small good" style="margin-top:6px">🏁 Доведена гонками: поломок меньше на ${Math.round(md.rr*100)} %, мощность +${(Math.round((md.rp||0)*1000)/10).toString().replace('.',',')} %</p>`:''}
    ${md.legend&&LEGEND_BY[md.legend]?`<p class="small good" style="margin-top:6px">★ Легенда марки: ${esc(legendFxText(LEGEND_BY[md.legend]))}</p>`:''}${md.from?`<p class="small muted" style="margin-top:6px">🤝 Конструкция поглощённой марки «${esc(md.from)}».</p>`:''}
    <p class="small muted" style="margin-top:6px">На линии занимает ${placesTxt(placesOf(md,s))} ${placesWord(placesOf(md,s))} (простая машина — 1).${md.halt>0?' <b>Сейчас идёт переналадка.</b>':''}</p>
    ${trialModelLine(md,s)}
    ${fold('look83','Как выглядит',isOpen('look83',false)?`<div class="carbox">${carArt(md,{anim:md.status==='prod'})}</div>${carGallery(md)}`:'',false,'рисунок и виды со всех сторон')}`;}
ACT.mcDev83=d=>{const s=G,md=s&&s.models.find(m=>String(m.id)===String(d.id));if(!md||!OWN_CAT[d.k])return;OWN_UI.md=md.id;ownDraft=null;openOwn(d.k,isMoto(md));};
// ---------- финансы ----------
function mc83Fin(md,s){const f=priceFc(md,s,md.price),N=modelNet(md,s,f),dl=md.price*dMargin(s),many=s.models.filter(m=>m.status==='prod'||m.status==='sale').length>1;
  const row=(a,b,cls,top)=>`<tr${top?' class="tot83"':''}><td>${a}</td><td class="n ${cls||''}">${b}</td></tr>`,mn=v=>(v<0?'−':'')+money(Math.abs(Math.round(v))),o=isOpen('fin83x',false);
  let more='';if(o){const PL=ORIG_PL83(md,s),how=(/<details class="how">[\s\S]*?<\/summary>([\s\S]*?)<\/details>/.exec(PL)||[])[1]||'';
    more=`<div class="label" style="margin-top:10px">Если изменить цену</div>${PRICE_TRI81(md,s)}<div class="label" style="margin-top:12px">Нетто: как посчитано</div>${how}<div class="label" style="margin-top:12px">Себестоимость</div>${costHTML(md,s)}`;}
  return `<table class="pl fin83"><tr><th>На одну ${isMoto(md)?'единицу':'машину'}</th><th></th></tr>${row('Цена покупателю',money(md.price))}${row('Скидка дилеру','−'+money(Math.round(dl)))}${row('Себестоимость','−'+money(Math.round(f.uc)))}${row('Маржа',mn(f.m),f.m<0?'bad':'good',1)}
      <tr><th>В месяц · прогноз</th><th></th></tr>${row(`Маржа × ${fmtD(f.d)} ${isMoto(md)?'шт.':word82(Math.round(f.d),'машин')}`,mn(N.gross),N.gross<0?'bad':'')}${row(`Доля общих расходов, ${Math.round(N.sh*100)} %`,(N.over<0?'+':'−')+money(Math.abs(Math.round(N.over))))}${N.tax>0?row('Налог','−'+money(Math.round(N.tax))):''}${row('Нетто модели',mn(N.net),N.net<0?'bad':'good',1)}</table>
    ${f.lim&&f.want>f.d*1.02+0.3?`<p class="small warn" style="margin-top:4px">Хотят купить ${fmtD(f.want)} в месяц, но ${f.lim==='plant'?'завод не успеет выпустить больше':'дилеры не успеют продать больше'}.</p>`:''}
    ${fold('fin83x','Подробнее',more,false,many?'цена ±10 % и остальные ваши модели, расчёт нетто, себестоимость':'цена ±10 %, расчёт нетто, себестоимость')}`;}
// ---------- рынок и продажи ----------
function mc83Hist(md,s){const H=md.h83||{},Y=Object.keys(H).map(Number).sort((a,b)=>a-b),sum=o=>Object.values(o||{}).reduce((a,v)=>a+v,0);return {H,Y,sum,ytd:s.m===0?0:sum(H[s.y])};}
function mc83Mkt(md,s){const h=mc83Hist(md,s),mk=(s.last&&s.last.mk)||{},SB=md.soldBy||{},DB=md.demBy||{},uc=unitCost(md,s),live=md.status==='prod',fb=typeof demWord==='function';
  const yL=s.m===0?s.y-1:s.y,yt=h.sum(h.H[yL]),C=Object.keys(COUNTRIES).filter(c=>c===s.country||(SB[c]||0)>0||(DB[c]||0)>0.5||dealerCount(s,c)>0&&(!md.only||md.only===c)||Object.values(h.H).some(o=>o[c]>0)).sort((a,b)=>(SB[b]||0)-(SB[a]||0)||(DB[b]||0)-(DB[a]||0));
  const g0=c=>isTruck(md)?'truck':segIn80(md,c,s),seg=c=>mk[c]&&mk[c].segs&&mk[c].segs[g0(c)],sh=(n,z)=>z&&z.size>0?pct(Math.min(1,n/z.size),n/z.size<0.1?1:0):'—';
  const tS=C.reduce((a,c)=>a+(SB[c]||0),0),tD=C.reduce((a,c)=>a+(DB[c]||0),0),tY=C.reduce((a,c)=>a+((h.H[yL]||{})[c]||0),0);
  const rows=C.map(c=>{const ban=c!==s.country&&tradeBan(s,c),m=!live||ban?null:licOn(s,c)?netPer(md,c,s):netPer(md,c,s)-uc;
    return `<tr><td>${esc(COUNTRIES[c].name)}${ban?'<small class="bad">ввоз запрещён</small>':c!==s.country&&!dealerCount(s,c)?'<small class="muted">нет дилеров</small>':''}</td><td class="n">${fmtN(SB[c]||0)}</td><td class="n">${fmtD(DB[c]||0)}</td><td class="n">${sh(SB[c]||0,seg(c))}</td><td class="n ${m===null?'':m<0?'bad':'good'}">${m===null?'—':money(Math.round(m))}</td></tr>`;}).join('');
  const T=(md.t83||[]).slice(-12),mx=Math.max(1,...T),spark=T.length>2?`<div class="sp83" aria-label="Продажи по месяцам">${T.map((v,i)=>`<i style="height:${Math.max(3,Math.round(v/mx*100))}%"${i===T.length-1?' class="on"':''}></i>`).join('')}</div><p class="small muted" style="margin-top:2px">Продажи за ${T.length} мес.: от ${fmtN(Math.min(...T))} до ${fmtN(mx)}.</p>`:'';
  const yrs=h.Y.length>1?`<p class="small muted" style="margin-top:4px">По годам: ${h.Y.slice(-5).map(y=>`${y} — ${fmtN(h.sum(h.H[y]))}`).join(' · ')}.</p>`:'';
  const o=isOpen('mkt83x',false),more=o?`${live?dutyLines(md,s):''}${live?contestModelLine(md,s)+officeLine(md,s):''}${hiddenHTML(md,s)}${typeof fullLine82==='function'?fullLine82(md,s):''}`:'';
  return `<div class="q83"><div>Продано<small>за месяц</small><b>${fmtN(md.lastSold||0)}</b></div><div>Продано<small>${s.m===0?'за '+yL+' год':'с начала года'}</small><b>${yt?fmtN(yt):'—'}</b></div><div>Продано<small>всего</small><b>${fmtN(md.totalSold||0)}</b></div><div>На складе<small>сейчас</small><b>${fmtN(Math.round(md.stock||0))}</b></div></div>
    ${spark}${yrs}${lostLine(md)}
    <table class="pl ptab mk83" style="margin-top:8px"><tr><th>Рынок</th><th class="n">Продано</th><th class="n">Спрос</th><th class="n">Доля<small>в классе</small></th><th class="n">Маржа</th></tr>${rows}${C.length>1?`<tr class="tot83"><td>Итого</td><td class="n">${fmtN(tS)}</td><td class="n">${fmtD(tD)}</td><td class="n"></td><td class="n"></td></tr>`:''}</table>
    <p class="small muted" style="margin-top:4px">За прошлый месяц. Доля — среди всех машин этого класса в стране.${yt?'':' Продажи по годам и рынкам считаются с этой версии игры.'}</p>
    ${live?fold('mkt83x','Подробнее',more,false,'цена и пошлина по странам, ходы соперников'):''}`;}
// продажи по странам — в память модели: пять последних лет по странам и 24 месяца итогом
function mc83Rec(s,y){for(const md of s.models||[]){if(md.status!=='prod'&&md.status!=='sale')continue;const B=md.soldBy||{};let n=0;for(const c in B){const v=Math.round(B[c]||0);if(v<=0)continue;n+=v;const H=md.h83=md.h83||{},o=H[y]=H[y]||{};o[c]=(o[c]||0)+v;}
    (md.t83=md.t83||[]).push(n);if(md.t83.length>24)md.t83=md.t83.slice(-24);if(md.h83)for(const q in md.h83)if(+q<y-4)delete md.h83[q];}}
{const f0=step;step=function(){const s=G,t=s?mi(s):0,y=s?s.y:0,r=f0.apply(this,arguments);try{if(s&&s===G&&mi(s)>t&&s.mode!=='racer')mc83Rec(s,y);}catch(e){errQuiet(e);}return r;};}
// ---------- карточка ----------
function mc83Warn(md,s){return `${typeof fixTopHTML80==='function'?fixTopHTML80(md,s):''}${typeof normLine==='function'&&s.y>=1961?normLine(md,s):''}${typeof eqCardLine==='function'?eqCardLine(md,s):''}${typeof sportFixLine==='function'?sportFixLine(md,s):''}${overpower(md)?'<p class="small bad" style="margin-top:6px">Мотор слишком мощный для рамы: поломки бьют по репутации.</p>':''}${stockWarn(md)?'<p class="small warn" style="margin-top:6px">Машины копятся на складе и дешевеют: снизьте выпуск или цену.</p>':''}${typeof lossHomeHTML==='function'&&md.status==='prod'?lossHomeHTML(s,md):''}${truckHint(md,s)}`;}
function mcard83(md,s,many){if(s.mode==='racer')return '';const st=md.status,C=classCompare(md,s,s.country),TT=techTone(md,s),TH=isTruck(md)?truckHead(md,s):null,uc=unitCost(md,s),plan=typeof planOn==='function'&&planOn(s);
  const price=st==='dev'&&!(md.price>0)?Math.round(refPrice(md,s)/10)*10:md.price,margin=price*(1-dMargin(s))-uc,key='md'+md.id,open=isOpen(key,!many||st==='dev'),warn=st==='off'?'':mc83Warn(md,s),v=TH?esc(TH.txt):Math.round(TT.r*100)+' % соперника';
  const pill=st==='prod'?(md.halt>0?'<span class="pill warn">Переналадка</span>':''):st==='sale'?'<span class="pill warn">Распродажа</span>':st==='dev'?`<span class="pill warn">Разработка · ${md.devLeft} мес.</span>`:'<span class="pill muted">Снята</span>';
  const cell=(a,b,cls)=>`<div>${a}<b class="${cls||''}">${b}</b></div>`;
  let NP=null;if(st==='prod')try{NP=modelNet(md,s,priceFc(md,s,md.price));}catch(e){errQuiet(e);}
  const nums=st==='off'?cell('Продано всего',fmtN(md.totalSold||0)):st==='dev'?cell('Цена ≈',money(price))+cell('Маржа ≈',money(Math.round(margin)),margin<0?'bad':'')+cell('Готова через',md.devLeft+' мес.')
    :cell('Цена',money(price))+(st==='sale'?cell('На складе',fmtN(Math.round(md.stock||0))):cell('Спрос',fmtD(md.lastDem||0)))+cell('Продажи',fmtN(md.lastSold||0))+cell('Маржа',money(Math.round(margin)),margin<0?'bad':'good');   // 83.50: прибыль — сразу в кратком виде, то же число, что в «Финансах»
  const head=`<span class="mc83"><span class="mc83-t"><span class="mthumb">${carArt(md,{thumb:1})}</span><span class="mt"><b class="${TT.tone}">${md.legend?'★ ':''}${esc(md.name)}${warn&&!open?' <em class="warn" title="Нужно внимание">⚠</em>':''}</b><small>${esc(KIND_NAME[rivalKind(md)])} · ${v}</small>${pill}</span></span><span class="q83">${nums}</span>${NP?`<span class="pf83">Прибыль модели в месяц<b class="${NP.net<0?'bad':'good'}">${NP.net<0?'−':''}${Math.abs(NP.net)>=1e6?moneyC(Math.abs(NP.net)):money(Math.abs(Math.round(NP.net)))}</b></span>`:''}</span>`;
  let body='';if(open){const EQ=st==='prod'||st==='sale'?eqPrice(md,s):null;
    const ctl=st!=='prod'&&st!=='sale'?'':plan?`<div class="row ctl" style="margin-top:10px"><div><span class="label">Цена</span><p class="small muted">назначена государством — себестоимость и десятая часть сверху; меняется с планом года</p></div><b class="num">${money(md.price)}</b></div>`
      :`<div class="row ctl" style="margin-top:10px"><div><span class="label">Цена</span><p class="small muted">${EQ?`как у соперников ≈ <span class="num">${money(Math.round(EQ.P/10)*10)}</span>`:`типичная ≈ <span class="num">${money(refPrice(md,s))}</span>`}</p></div><div class="step"><button data-act="price" data-id="${md.id}" data-d="-1" aria-label="Снизить цену">−</button><span>${money(md.price)}</span><button data-act="price" data-id="${md.id}" data-d="1" aria-label="Поднять цену">+</button></div></div>`;
    const sec=(k,t,sub,f)=>{const o=isOpen(k,k==='cfg83'&&st==='dev');let h='';if(o)try{h=f();}catch(e){errNote(e,'карточка: '+t);h='<p class="small muted">Этот раздел не открылся. Ошибка записана в журнал.</p>';}return `<div class="sec83${o?' on':''}">${fold(k,t,h,k==='cfg83'&&st==='dev',sub)}</div>`;};
    const N=NP,nC=Object.values(md.soldBy||{}).filter(x=>x>0).length;
    body=`${warn}${ctl}${typeof devCancelHTML80==='function'?devCancelHTML80(md,s):''}
      ${sec('cfg83','Комплектация',`${v}${C.ref&&C.ref.name?' · против '+esc(C.ref.name):''}`,()=>mc83Cfg(md,s,C))}
      ${N?sec('fin83','Финансы',`нетто <b class="${N.net<0?'bad':'good'}">${N.net<0?'−':''}${money(Math.abs(Math.round(N.net)))}</b> в месяц`,()=>mc83Fin(md,s)):''}
      ${st==='dev'?'':sec('mkt83','Рынок и продажи',st==='off'?`всего продано ${fmtN(md.totalSold||0)}`:`${fmtN(md.lastSold||0)} за месяц · ${nC} ${plural(nC,'рынок','рынка','рынков')} · всего ${fmtN(md.totalSold||0)}`,()=>mc83Mkt(md,s))}
      ${st==='prod'?`<div class="btns" style="margin-top:12px"><button class="btn sm" data-act="retire" data-id="${md.id}">Снять с производства</button></div>`:st==='sale'?`<div class="btns" style="margin-top:12px"><button class="btn" data-act="saleNow" data-id="${md.id}">Отдать остаток перекупщикам (−50%)</button></div>`:st==='off'?`<div class="btns" style="margin-top:12px"><button class="btn" data-act="revive" data-id="${md.id}">Вернуть в производство</button></div>`:''}`;}
  return `<article id="mdc${md.id}" class="card mcard mcard83${open?'':' folded'}"><button class="card-h" data-act="fold" data-k="${key}" data-def="${!many||st==='dev'?1:0}" aria-expanded="${open}">${head}<i>${open?'▴':'▾'}</i></button>${body}</article>`;}
