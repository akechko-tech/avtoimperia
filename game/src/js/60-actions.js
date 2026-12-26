/* ================= ACTIONS ================= */
function stopAuto(){if(auto){clearInterval(auto);auto=null;const ab=document.getElementById('autoBtn');if(ab){ab.textContent='▶';ab.classList.remove('on');}}}
function ngKeep(){const g=id=>document.getElementById(id);if(!draft)return;if(g('cname'))draft.company=g('cname').value;if(g('fname'))draft.first=g('fname').value;if(g('rname'))draft.rname=g('rname').value;}
function doStep(){if(step()){save();render();afterStep();return true;}return false;}
function flushToasts(){pendingToasts.forEach(toast);pendingToasts=[];try{achPopShow();}catch(_){errQuiet(_);}}
function rerender(){const top=window.scrollY;save();render();window.scrollTo(0,top);}
// Второе нажатие подтверждает необратимое действие
let confirmKey='',confirmT=0;
function confirmOnce(k,msg){const now=Date.now();if(confirmKey===k&&now-confirmT<4000){confirmKey='';return true;}confirmKey=k;confirmT=now;toast(msg);return false;}
const ACT={
  // 0.31: «Дальше: гонка…» и вызов наверху — сразу в эту гонку (запись открыта), иначе — к её карточке в календаре
  raceTo:d=>{const s=G,rc=raceByKey(d.k);tab='race';render();window.scrollTo(0,0);if(!rc)return;
    const T=(rc.y-1895)*12+rc.m,t=mi(s),open=rc.match?(t>=T-1&&t<=T):raceOpen(rc,s);
    if(open&&!s.pending.length&&!s.raceDone[rc.key]&&raceCarsFor(s,rc).length){openRaceSetup(rc.key);return;}
    const e=subGo('rc-'+rc.key);if(e){e.scrollIntoView({block:'center'});e.classList.remove('hl');void e.offsetWidth;e.classList.add('hl');}
    if(!open)toast(`«${rc.name}»: заявка — за месяц до старта, сама гонка — в свой месяц`);},
  sub:d=>{subSet(G,d.t,d.k);save();render();window.scrollTo(0,0);},mk9:d=>{mk9Set(G,d.c,d.s);save();render();window.scrollTo(0,0);},logMore:()=>{G.ui=G.ui||{};G.ui.logN=((G.ui.logN)||15)+200;rerender();},   // 0.51, этап 9
  tab:d=>{tab=d.t;render();const e=d.sec&&subGo(d.sec);if(e){e.scrollIntoView({block:'start'});window.scrollBy(0,-86);}else window.scrollTo(0,0);},
  // 0.39: подсказка «нужно …» ведёт к делу: вкладка → раскрыть карточку → прокрутить к строке и подсветить
  go:d=>{if(d.t)tab=d.t;if(d.open)setOpen(d.open,true);if(d.open2)setOpen(d.open2,true);render();const e=d.id&&subGo(d.id);if(e){e.scrollIntoView({block:'center'});e.classList.remove('hl');void e.offsetWidth;e.classList.add('hl');setTimeout(()=>e.classList.remove('hl'),2600);}else window.scrollTo(0,0);},
  next:()=>doStep(),
  quarter:()=>{let ok=false;for(let i=0;i<3;i++){if(!step())break;ok=true;if(G.pending.length)break;}if(ok){save();render();afterStep();}},
  auto:()=>{if(auto){stopAuto();render();return;}auto=setInterval(()=>{if(!doStep()||G.pending.length)stopAuto();},1300);render();},
  // завод
  capAdd:d=>{if(capOrder(G,+d.n))rerender();},
  // 0.36: совет может вести к разделу: run() возвращает id раздела — открываем вкладку и прокручиваем к нему («Путь к автомобилю → Подробнее»)
  auNow:()=>{const e=document.getElementById('auNow');if(e)e.textContent=auNowText();},auNowCopy:()=>{const t=auNowText();const e=document.getElementById('auNow');if(e)e.textContent=t;try{navigator.clipboard.writeText(t).then(()=>toast('Список скопирован'),()=>toast('Не удалось скопировать — выделите текст вручную'));}catch(_){toast('Не удалось скопировать — выделите текст вручную');}},   // 0.51, этап 10
  tipHide:d=>{const t=TIPS[+d.k];if(t){tipHideKey(G,tipKey(t),12);toast('Совет скрыт на год');rerender();}},   // 0.51, этап 9
  tip:d=>{const t=TIPS[+d.k];if(t&&t.run){const sec=t.run();save();render();if(typeof sec==='string'){const e=subGo(sec);if(e){e.scrollIntoView({block:'start'});window.scrollBy(0,-86);e.classList.remove('hl');void e.offsetWidth;e.classList.add('hl');}}flushToasts();}},
  // 0.36: дилеры — быстрый переход между странами
  dlrC:d=>{G.ui=G.ui||{};G.ui.dlrC=d.c;setOpen('net_'+d.c,true);rerender();},
  helperToggle:()=>{if(!G)return;G.helper=G.helper||{};G.helper.on=!G.helper.on;toast(G.helper.on?'Помощник управляющего включён':'Помощник выключен');save();openSettings();render();},
  whAdd:d=>{if(whOrder(G,+d.n))rerender();},
  capSell:()=>{if(G.cap<=3)return;const n=Math.max(1,Math.round(G.cap*0.2)),pv=Math.max(0,G.plantVal),v=Math.round(pv*n/G.cap*0.4);G.cap-=n;G.plantVal-=pv*n/(G.cap+n);G.cash+=v;   /* 0.51, этап 4б: цена общих цехов — без своих линий */addLog(`Часть цехов продана за ${money(v)}.`);rerender();},
  shifts:d=>{G.shifts=+d.v;rerender();},
  staffAuto:d=>{G.staffAuto=d.v==='1';rerender();},
  workers:d=>{const k=Math.max(1,Math.round(G.workers*0.1));G.workers=Math.max(3,G.workers+k*(+d.d));if(+d.d>0){G.cash-=k*8*cpi(G);}rerender();},
  wagePol:d=>{const w=WAGE_POL[d.v];if(w.y&&G.y<w.y-techEarly(G))return;const was=G.wagePol;G.wagePol=d.v;
    if(d.v==='five'&&was!=='five'){addLog('Объявлена зарплата «пять долларов в день» — вдвое выше рынка. У ворот завода очередь из желающих.','good');if(G.y<1914)recordFirst(G,'wage:five','Зарплата «пять долларов в день»',1914,'Ford');G.rep=clamp(G.rep+4,0,100);flushToasts();}rerender();},
  tech:d=>{const k=d.k,c=techCost(G,k);if(!techOpen(G,k)||G.techBuild||noPay(G,c))return;G.cash-=c;G.plantVal+=c*0.7;G.techBuild={k,left:techMonths(G,k)};addLog(`Начато внедрение: ${techNext(G,k).name} (${money(c)}).`);rerender();},
  loan:d=>{const n=+d.n;if(!loanOpen(G)){toast(creditState(G).t);return;}if(G.loan+n<=maxLoan(G)){G.loan+=n;G.cash+=n;rerender();}},
  // 0.26: своя цена в стране — наценка или скидка к домашней
  pmk:d=>{const k=+d.v;G.pmk=G.pmk||{};if(Math.abs(k-1)<1e-6)delete G.pmk[d.c];else G.pmk[d.c]=k;addLog(`Цена в стране «${COUNTRIES[d.c].name}»: ${k===1?'как дома':(k>1?'+':'−')+Math.round(Math.abs(k-1)*100)+'% к домашней'}.`);rerender();},
  dpol:d=>{G.dpol=d.v;addLog(`Скидка дилерам: ${DPOL[d.v].n.toLowerCase()} (${String(Math.round(DPOL[d.v].m*1000)/10).replace('.',',')} % цены).`);rerender();},
  // 0.25: кредит покупателям, вложения, спецакции
  finPol:d=>{if(!techLv(G,'credit'))return;G.finPol=d.v==='own'?'own':'bank';addLog(G.finPol==='own'?'Рассрочку покупателям теперь даёт своя кредитная компания: проценты — ваши, но деньги на рассрочку — тоже.':'Рассрочку покупателям снова дают банки — за комиссию.');rerender();},
  invBuy:d=>{if(invBuy(G,d.k,+d.n))rerender();else toast(d.k==='st'&&!stocksOpen(G)?'Биржа закрыта':'Не хватает денег');},
  invSell:d=>{if(invSell(G,d.k,+d.n))rerender();},
  supBuy:d=>{if(supBuy(G,d.k)){flushToasts();rerender();}},
  supSell:d=>{if(confirmOnce('sup'+d.k,'Нажмите ещё раз: продать за 60% стоимости'))if(supSell(G,d.k))rerender();},
  promo:d=>{const inSheet=!sheet.hidden;if(promoStart(G,d.c,d.g,d.k)){flushToasts();save();render();if(inSheet)promoSheet(d.c);}else toast('Не хватает денег');},
  promoSheet:d=>promoSheet(d.c),
  repay:d=>{const n=Math.min(G.loan,Math.floor(Math.max(0,G.cash)));if(n>0){G.loan=Math.round((G.loan-n)*100)/100;if(G.loan<1)G.loan=0;G.cash-=n;addLog(G.loan?`Погашено ${money(n)} кредита, осталось ${money(G.loan)}.`:`Кредит погашен полностью (${money(n)}).`,'good');rerender();}},
  // модели
  // 0.33: ниже половины себестоимости цену не опустить — это уже раздача машин (и дилеры такую не возьмут)
  price:d=>{const md=G.models.find(m=>m.id===+d.id),st=Math.max(5,Math.round(md.price*0.05/5)*5);if(md.pPrevM!==mi(G)){md.pPrev=md.price;md.pPrevM=mi(G);}const lo=priceFloor(md,G),np=md.price+st*(+d.d);if(+d.d<0&&np<lo&&md.price<=lo){toast('Дешевле — уже раздача машин: не ниже половины себестоимости ('+money(lo)+')');return;}md.price=Math.max(lo,np);rerender();},
  lossOk:d=>{G.lossOk=G.lossOk||{};G.lossOk[d.id+':'+d.c]=1;const md=G.models.find(m=>m.id===+d.id);addLog(`«${md?md.name:''}»: ${d.c===G.country?'делаем':'продаём — '+lc80(inC(d.c))} и в убыток на деталях — по вашему решению.`);save();rerender();},
  lossPrice:d=>{const md=G.models.find(m=>m.id===+d.id);if(!md)return;md.price=lossPrice80(G,md);addLog(`Цена «${md.name}» поднята до ${money(md.price)} — детали окупаются.`);save();rerender();},
  leanOff:()=>{G.lean80=0;addLog('Выпуск по окупаемости снят: автоплан снова может брать свободную ссуду и отсрочку у поставщиков — до красной линии.');save();rerender();},
  growOff:()=>{G.growLoan=0;G.growHold=mi(G)+12;save();rerender();},
  growOn:()=>{G.growLoan=mi(G)+12;G.growHold=0;addLog('Рост выпуска — на ссуду: год автоплан может брать под рост свободную ссуду банка — но не глубже красной линии.');save();rerender();},
  planManual:d=>{const md=G.models.find(m=>m.id===+d.id);if(md.plan==='auto'||md.plan===undefined)md.plan=autoPlan(md);rerender();},
  planAuto:d=>{const md=G.models.find(m=>m.id===+d.id);md.plan='auto';rerender();},
  plan:d=>{const md=G.models.find(m=>m.id===+d.id),base=md.plan==='auto'||md.plan===undefined?autoPlan(md):+md.plan;md.plan=Math.max(0,base+(+d.d));rerender();},
  retire:d=>{const md=G.models.find(m=>m.id===+d.id);md.pfOff=md.pf6||0;md.offAt=mi(G);if(md.stock>0){md.salePrev=md.price;md.price=Math.max(20,Math.round(md.price*0.7/10)*10);md.status='sale';md.plan='auto';md.backlog=0;addLog(`«${md.name}» снята с производства. Остаток ${fmtN(md.stock)} шт. распродаётся по ${money(md.price)} (−30%).`);}else{md.status='off';md.backlog=0;addLog(`«${md.name}» снята с производства.`);}rerender();},
  saleNow:d=>{const md=G.models.find(m=>m.id===+d.id),rev=Math.round(md.stock*md.price*0.5);G.cash+=rev;addLog(`Остаток «${md.name}» (${fmtN(md.stock)} шт.) отдан перекупщикам за ${money(rev)}.`);md.stock=0;md.status='off';rerender();},
  revive:d=>{const md=G.models.find(m=>m.id===+d.id);md.status='prod';md.launched=mi(G);if(md.salePrev){md.price=md.salePrev;md.salePrev=0;}md.revAt=mi(G);addLog(`«${md.name}» снова в производстве.`);rerender();},
  design:()=>openDesigner(),draftBack:()=>{if(!draftBack())openDesigner();},
  // 0.51: воронка конструктора — вид техники, назначение
  kgrp:d=>openKindStep(d.v||null),dall:()=>{draft.all=!draft.all;const top=sb.scrollTop;renderDesigner();sb.scrollTop=top;},
  kkind:d=>{if(d.lock){toast('Этого ещё не строят: кузов-прототип заказывают в КБ');return;}const g=kindGroup(d.v);if(!grpOk(g,G)){toast(g==='moto'?'Нужен мотоциклетный цех':'Нужен автомобильный цех');return;}openDesigner(d.v,d.b||null);},
  // 0.32–0.33: мотоциклы — оборудование для мотоциклов, оборудование для автомобилей у «Мотомастерской», мотомарки
  line:d=>{G.ui=G.ui||{};G.ui.line=d.v==='moto'?'moto':'car';rerender();},
  mshop:()=>{if(mshopStart(G)){save();rerender();}else toast('Не хватает денег на оборудование');},
  mcapAdd:d=>{if(mcapOrder(G,+d.n)){save();rerender();}else toast('Не хватает денег');},
  carShop:()=>{if(carShopStart(G)){save();rerender();}},
  mbrand:d=>{const h=mbrandHTML(d.c,+d.i,G);if(h)openSheet(h);},
  legPaint:d=>{if(!draft||!draft.legendDraft)return;draft.paint=d.v;document.querySelectorAll('[data-act=legPaint]').forEach(b=>b.classList.toggle('on',b.dataset.v===d.v));},
  // 0.42: справка о детали — зачем нужна (сравнение с вашей) и статья энциклопедии
  partInfo:d=>{const x=ALL_PARTS().find(q=>q.id===d.k);if(!x)return;const why=partWhy(G,x),w=partWiki(x.id),h=PART_HIST[x.id];
    openSheet(`<div class="row"><h2>${esc(x.name)}</h2>${X}</div><p class="small muted" style="margin-top:4px">${esc(x.note||'')}${h?` В истории первыми — ${esc(h[1])}, ${h[0]}.`:''}</p>${why?`<p style="margin-top:8px"><b>Зачем это нужно.</b> ${esc(why)}</p>`:''}${w?wikiBoxHTML(w):''}`);try{wikiFill(sb);}catch(_){errQuiet(_);}},
  // 0.47: изобретения марок настоящей истории — откуда рекорд эпохи по инновациям
  innovTable:()=>{openSheet(innovSheetHTML(G));},
  pick:d=>{draft[d.k]=d.v;
    // спортивное оснащение — только на открытом кузове: закрытый кузов переводит машину в люкс, спорт — ставит родстер
    // 0.60, правки 28.11: не молча — заметка в конструкторе говорит, что сменилось и почему; родстер — самый новый открытый кузов
    if(d.k==='b'&&draft.t==='t3'&&!sportBody82(d.v)){draft.t='t2';dNote={txt:`⚠️ Спортивная отделка — только для открытых кузовов${G.y>=1955?' и спортивных купе':''}. С этим кузовом машина идёт в класс «Люкс»; для спортивной выберите ${G.y>=1955?'родстер или купе':'открытый кузов'}.`,sig:dSig(draft)};}
    if(d.k==='t'&&d.v==='t3'&&!sportBody82(draft.b)){const b=unlockedP(BODIES,G).filter(x=>sportBody82(x.id)).sort((a,c)=>a.y-c.y);const nb=b[b.length-1]||{id:'b1',name:'открытый'};draft.b=nb.id;
      dNote={txt:`⚠️ Спортивная отделка — только для открытых кузовов: кузов сменён на «${esc(byId(BODIES,nb.id)?byId(BODIES,nb.id).name:nb.name)}».`,sig:dSig(draft)};}
    // 0.80: оснащение «Малолитражка» — только на маленьком кузове: большой кузов переводит машину в народный класс, а выбор оснащения ставит маленький кузов
    if(d.k==='b'&&draft.t==='t4'&&!kindBodyOk('mini',byId(BODIES,d.v)||{})){draft.t='t0';dNote={txt:'⚠️ «Малолитражка» — только на маленьком кузове. С этим кузовом машина идёт в класс «Народный».',sig:dSig(draft)};}
    if(d.k==='t'&&d.v==='t4'&&!kindBodyOk('mini',byId(BODIES,draft.b)||{})){const b=unlockedP(BODIES,G).filter(x=>kindBodyOk('mini',x)).sort((a,c)=>a.y-c.y),nb=b[b.length-1];if(nb){draft.b=nb.id;dNote={txt:`⚠️ «Малолитражка» — только на маленьком кузове: кузов сменён на «${esc(nb.name)}».`,sig:dSig(draft)};}else draft.t='t0';}
    const top=sb.scrollTop;renderDesigner();sb.scrollTop=top;},
  dsec:d=>{draft.open=draft.open===d.k?null:d.k;const top=sb.scrollTop;renderDesigner();sb.scrollTop=top;},
  // 0.61: патенты прямо в конструкторе — купить, запатентовать, взять узел фирмы; лист конструктора остаётся открытым
  patD:d=>{const s=G,ok=d.v==='buy'?patBuy(s,d.k):d.v==='claim'?patClaim(s,d.k):d.v==='mode'?(patMode(s,d.k),true):patNodeTake(s,d.k,d.v);if(!ok)toast('Не хватает денег');else if(d.v==='lic'||d.v==='copy'){const k=d.k[2];draft[k]=d.k;}save();const top=sb.scrollTop;renderDesigner();sb.scrollTop=top;},
  dclass:d=>{const was=designKind(draft),k=d.v;
    // 0.32: мотоцикл — одиночка или с коляской: меняется только «кузов», остальное остаётся
    // 0.33: машина ↔ мотоцикл в одном конструкторе — новая основа (детали мотоцикла и машины разные)
    if(isMotoSeg(k)!==isMoto(draft)){const nm=draft.name,pt=draft.paint;Object.assign(draft,rivalDesign(k,G.y),{name:nm,paint:pt,open:null});try{draft.eq=isMotoSeg(k)?[]:eqAuto(draft,kindIsTruck(k)?'truck':k,G);}catch(_){draft.eq=[];}if(!isMotoSeg(k)){draft.t=KIND_TRIM[k]||'t0';}const top=sb.scrollTop;renderDesigner();sb.scrollTop=top;return;}
    if(isMotoSeg(k)){const b=unlockedP(BODIES,G,1).filter(x=>kindBodyOk(k,x)),keep=b.find(x=>x.id===draft.b);draft.b=(keep||b[b.length-1]||{id:k==='moside'?'mb1':k==='scooter'?'mb4':k==='moped'?'mb7':'mb0'}).id;draft.t='t0';const top=sb.scrollTop;renderDesigner();sb.scrollTop=top;return;}
    if(kindIsTruck(k)!==kindIsTruck(was)||(kindIsTruck(k)&&k!==was))Object.assign(draft,rivalDesign(k,G.y));else draft.t=KIND_TRIM[k];
    if(k==='mini'&&!kindBodyOk('mini',byId(BODIES,draft.b)||{})){const b=unlockedP(BODIES,G).filter(x=>kindBodyOk('mini',x)).sort((a,c)=>a.y-c.y);if(b.length)draft.b=b[b.length-1].id;}
    if(k==='sport'&&!sportBody82(draft.b)){const b=unlockedP(BODIES,G).filter(x=>sportBody82(x.id));draft.b=((G.y<1946&&b.find(x=>x.id==='b10'))||b[b.length-1]||{id:'b1'}).id;}
    const top=sb.scrollTop;renderDesigner();sb.scrollTop=top;},
  eqToggle:d=>{const L=eqOf(draft),e=EQ_BY[d.v];if(!e)return;let out=L.includes(e.id)?L.filter(x=>x!==e.id&&!(EQ_BY[x].req===e.id)):L.concat([e.id]);if(!L.includes(e.id)){if(e.req&&!out.includes(e.req))out.push(e.req);if(e.sup)out=out.filter(x=>x!==e.sup);}draft.eq=out;const top=sb.scrollTop;renderDesigner();sb.scrollTop=top;},
  rdfixM:d=>{if(fixStart(G,d.id)){toast('КБ начало доводку');save();}render();},
  dcopy:()=>{Object.assign(draft,rivalDesign(designKind(draft),G.y));dNote=null;const top=sb.scrollTop;renderDesigner();sb.scrollTop=top;},
  // 0.34: «Передовая модель» — лучшие современные детали и прототипы КБ для покупателей класса, себестоимость — потом;
  // что изменилось (итог, себестоимость, прототипы) — строкой под кнопками
  dfront:()=>{const base={};PART_KEYS.forEach(x=>base[x]=draft[x]);dApply(frontDesign(designKind(draft),G,base),'Передовая модель');},
  dauto:()=>{const base={};PART_KEYS.forEach(x=>base[x]=draft[x]);dApply(autoDesign(designKind(draft),G,base,{cap:true}),'Самая прибыльная');},
  startdev:()=>{const md={...draft,eq:eqOf(draft).slice()},dc=devCost(md,G);if(noPay(G,devNeed(dc,devMonths(md))))return;const nm=(draft.name||'').trim()||(typeof brandNextName==='function'&&brandNextName(G))||('Тип '+G.nextId);
    const m={id:G.nextId++,name:nm,e:md.e,g:md.g,c:md.c,k:md.k,b:md.b,t:md.t,w:md.w,eq:eqOf(md).slice()/* 0.60, правки 28.11: оснащение из конструктора не терялось у новой модели */,paint:md.paint,price:0,plan:'auto',status:'dev',devLeft:devMonths(md),launched:0,stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:0,fc:0};devBegin(G,m,dc);/* 0.80 (М2): бюджет разработки — по месяцам, первый взнос сейчас */
    {const nEq=typeof normFree==='function'&&G.y>=1961?normFree(G,m):0;if(nEq)addLog(`«${nm}»: оснащение, которого требует закон, добавлено в проект.`);}   // 0.71: новая модель сразу по нормам стран, где вы продаёте
    m.price=Math.round(refPrice(m,G)/10)*10;
    // 0.51, этап 4б: общий конвейер или своя линия — решает помощник (всегда); «Иначе» в конструкторе — решение игрока
    G.models.push(m);
    addLog(`Начата разработка «${nm}» (${money(dc)}, ${devMonths(md)} мес.).`);closeSheet();tab='models';checkAch();save();render();},
  sportFix:d=>{const md=G.models.find(m=>String(m.id)===String(d.id));if(md&&sportFix(G,md)){save();render();}},
  normFit:d=>{const md=G.models.find(m=>String(m.id)===String(d.id));if(md&&normFitOne(G,md)){save();render();}else toast('Оснащение ещё не разработано или не хватает денег');},
  eqFit:d=>{const md=G.models.find(m=>String(m.id)===String(d.id));if(md&&eqFit(G,md)){save();render();}},/* 0.60, правки 28.11 */
  jumpOpen:()=>openJump(),jump:d=>{closeSheet();jumpTo(G,d.t,d.k,d.mk);},/* 0.60, правки 28.11: быстрый переход */
  rdPick:()=>openRD(),
  legendOpen:d=>{openLegend(d.k);},
  legendStart:d=>{if(legendStart(G,d.k)){closeSheet();tab='models';checkAch();save();render();}},
  /* 0.51, этап 4в: своя разработка и авиамотор (16c-own.js) */
  ownOpen:()=>openOwn(null),ownCat:d=>openOwn(d.k,d.mo==='1'),
  digestRead:d=>digestRead(d.i),showPol:d=>{if(SHOW_POL[d.v]){G.showPol=d.v;save();render();}},/* 0.51, этап 8 */
  ownBase:d=>{if(!ownDraft)return;ownDraft.base=d.id;OWN_UI.pick=false;ownRe();},
  /* 0.60, правки 28.11: своя разработка в три шага */
  ownXp:()=>{OWN_UI.xp=!OWN_UI.xp;if(ownDraft)ownRe();else openOwn(null);},ownPick:()=>{OWN_UI.pick=true;ownRe();},ownAll:()=>{OWN_UI.all=true;ownRe();},ownSort:d=>{OWN_UI.sort=d.k;if(ownDraft){OWN_UI.pick=true;ownRe();}},
  ownFromMd:d=>{OWN_UI.md=+d.id;ownDraft=null;openOwn(null);},ownInto:d=>{if(!ownDraft)return;ownDraft.into=d.v==='1'?1:0;ownRe();},
  ownRefine:d=>{const x=ownGet(G,d.id);if(!x||x.k==='ae')return;ownDraftInit(G,x.k,!!x.moto,x.id);ownDraft.base=x.id;ownDraft.into=1;OWN_UI.pick=false;openOwn(x.k,!!x.moto);},/* 0.51: доводка своего узла */
  ownTech:d=>{if(!ownDraft)return;const T=ownDraft.tech,i=T.indexOf(d.id);if(i>=0)T.splice(i,1);else{if(T.length>=2)T.shift();T.push(d.id);}ownRe();},
  ownGoal:d=>{if(!ownDraft)return;ownDraft.goal=d.g;ownRe();},ownGl:d=>{if(!ownDraft)return;ownDraft.gl=+d.n;ownRe();},
  ownStart:()=>{if(!ownDraft)return;ownKeep();if(ownStart(G,ownDraft)){ownDraft=null;OWN_UI.md=null;closeSheet();save();render();}else toast('Проект начать не удалось');},
  ownPat:d=>{if(ownPatent(G,d.id)){save();openOwn(null);render();}else toast('Не хватает денег на патент');},
  ownLic:d=>{if(ownLicSell(G,d.id)){toast('Лицензия продана');save();openOwn(null);render();}else toast('Покупателя на лицензию нет');},/* 0.51, этап 5б */
  aeOpen:()=>{aeDraft=null;openAeng();},aeRefine:d=>{const o=(G.aeng||[]).find(x=>x.id===d.id);if(!o)return;aeDraft={into:o.id,type:o.type,goal:'power',gl:1,name:o.name};openAeng();},aeType:d=>{aeDraft.type=d.k;aeDraft.name='';aeRe();},aeGoal:d=>{aeDraft.goal=d.g;aeDraft.name='';aeRe();},aeGl:d=>{aeDraft.gl=+d.n;aeDraft.name='';aeRe();},
  aeStart:()=>{if(!aeDraft)return;aeKeep();if(aeStart(G,aeDraft)){aeDraft=null;closeSheet();save();render();}else toast('Проект начать не удалось');},
  aeSale:d=>{const x=(G.aeng||[]).find(q=>q.id===d.id);if(x){x.sale=x.sale?0:1;save();openOwn(null);}},
  rdStart:d=>{const [kind,id]=d.k.split(':');const pj=rdProjects(G).find(x=>x.kind===kind&&x.id===id);if(pj&&!rdBegin(G,pj)&&noPay(G,rdCost(pj,G)))toast('Не хватает денег на опыты: '+money(rdCost(pj,G)));closeSheet();save();render();},
  rdW:d=>{const pj=G.rd.projs[+d.k];if(!pj)return;pj.w=clamp((pj.w||1)+(+d.d)*0.5,0.5,4);rerender();},
  reel:d=>{auInit();playReel(d.k);},
  rdStudy:d=>{if(studyStart(G,d.k)){closeSheet();checkAch();save();render();flushToasts();}},
  rdStop:d=>{const pj=G.rd.projs[+d.k];if(!pj)return;if(!confirmOnce('rdStop'+(+d.k),'Нажмите ещё раз: сделанное по проекту пропадёт'))return;G.rd.projs.splice(+d.k,1);addLog(`КБ остановило проект: ${pj.name}.`);rerender();},
  kitBuy:d=>{if(kitBuy(G,d.k)){checkAch();rerender();flushToasts();}},
  rdDown:()=>{if(G.rd.lvl<=1)return;const was=rdUpkeep(G);G.rd.lvl--;if(rdActive(G).length>rdSlots(G)){G.rd.lvl++;toast('Сначала завершите проекты: у бюро поменьше не хватит мест','bad');flushToasts();return;}addLog(`Конструкторское бюро сокращено: «${RD_LV[G.rd.lvl]}», ${G.rd.lvl}-й уровень. Содержание — ${money(rdUpkeep(G))} в месяц вместо ${money(was)}.`,'');rerender();flushToasts();},
  rdUp:()=>{const c=rdUpCost(G);if(G.rd.lvl<RD_MAX&&canPay(G,c)){G.cash-=c;G.rd.lvl++;addLog(`Конструкторское бюро выросло: «${RD_LV[G.rd.lvl]}», ${G.rd.lvl}-й уровень.`,'good');checkAch();rerender();flushToasts();}},
  mkC:d=>{G.ui=G.ui||{};G.ui.mkC=d.v;rerender();},
  fold:d=>{setOpen(d.k,!isOpen(d.k,d.def==='1'));if(!sheet.hidden&&draft===null&&sb.querySelector('[data-k="'+d.k+'"]')){const top=sb.scrollTop;openRD();sb.scrollTop=top;return;}rerender();},
  // рынок
  // 0.61: цены всех моделей одной кнопкой — на наибольшие продажи или на наибольшую прибыль; прежние цены можно вернуть до конца месяца
  priceAll:d=>{toast('Считаю цены…');setTimeout(()=>{try{priceAllApply(G,d.k==='sales'?'sales':'profit');}catch(e){console.warn('priceAll',e);}save();rerender();flushToasts();},60);},
  priceUndo:()=>{priceAllUndo(G);save();rerender();},
  // 0.61: сеть двумя кнопками — оптимальная (пока дилер окупается) и полное покрытие; «all» — по всем рынкам
  netOpt:d=>{const n=netApply(G,d.c,'opt');if(!n)toast('Денег на дилеров не хватает');checkAch();rerender();flushToasts();},
  netMax:d=>{const n=netApply(G,d.c,'max');if(!n)toast('Денег на дилеров не хватает');checkAch();rerender();flushToasts();},
  dealers:d=>{const n=Math.min(+d.n,dealerRoom(G,d.c));if(n<1||noPay(G,n*dealerCost(G)))return;buyDealers(G,d.c,n);checkAch();rerender();flushToasts();},
  impUp:d=>{if(impUp(G,d.c)){checkAch();save();rerender();flushToasts();}},
  licEnd:d=>{if(!confirmOnce('lic'+d.c,'Нажмите ещё раз: отозвать лицензию — местный завод перестанет делать ваши машины'))return;licEnd(G,d.c);rerender();},
  brandBuy:d=>{if(!confirmOnce('brand'+d.c,'Нажмите ещё раз: покупка марки — большие деньги'))return;if(brandBuy(G,d.c,+d.i)){checkAch();save();rerender();flushToasts();}},
  licStart:d=>{if(licStart(G,d.c)){save();rerender();flushToasts();}},
  hubStart:d=>{if(hubStart(G)){save();rerender();}},
  dealerGrow:d=>{if(dealerGrow(G,d.c)){rerender();flushToasts();}},
  carGal:d=>{const md=G.models.find(m=>m.id===+d.id);if(md)openSheet(carGalHTML(md,d.k));},
  brand:d=>{const h=brandHTML(d.c,+d.i,G);if(h)openSheet(h);},
  drvBio:d=>{const dr=DRIVERS.find(x=>x.id===d.k);if(dr)openSheet(drvBioHTML(dr,G));},
  dealersCut:d=>{const was=dealerCount(G,d.c),n=Math.max(1,Math.round(was*0.2));G.dealers[d.c]=Math.max(d.c===G.country?1:0,was-n);rerender();},
  // 0.34: салоны поменьше, продать завод или сборку на ступень ниже, уйти из страны
  dealerShrink:d=>{if(dealerShrink(G,d.c)){save();rerender();}},
  impSell:d=>{if(!confirmOnce('impSell'+d.c,'Нажмите ещё раз: продать '+(impLv(G,d.c)>=4?'завод':'сборку')+' за '+money(impSellValue(G,d.c))))return;if(impSell(G,d.c)){save();rerender();}},
  leaveCountry:d=>{if(!confirmOnce('leave'+d.c,'Нажмите ещё раз: уйти из страны — все дилеры закрыты, отделение и заводы проданы'))return;if(leaveCountry(G,d.c)){save();rerender();}},
  // окна
  close:()=>closeSheet(),
  choose:d=>{closeSheet();closePaper();resolve(d.k);},
  paperClose:()=>{closePaper();render();},
  paperChoose:()=>{closePaper();},
  reopenPaper:d=>{const k=+d.k,p=G.papers[k];if(p)showPaper({...p,deck:p.deck+' · '+p.d,choices:[['Закрыть','close']],act:'paperClose',kicker:p.kicker||'Из архива',arch:k},false);},
  paperAlso:d=>{const h=flavorHTML(d.k);if(h){PW.innerHTML=h;PW.scrollTop=0;auSfx('paper',1);}},
  paperBack:()=>{if(PAPER_CUR){PW.innerHTML=paperHTML(PAPER_CUR,G);PW.scrollTop=0;}},
  menu:()=>{stopAuto();openMenuSheet();},
  help:()=>openHelp(),
  settings:()=>openSettings(),
  legacyInfo:()=>openLegacyInfo(),
  formStart:d=>{if(!formStart(G,d.k))toast('Проект начать нельзя');rerender();flushToasts();},
  formUp:d=>{if(!formUpStart(G))toast('Доводку начать нельзя');rerender();flushToasts();},
  formBase:d=>{const c=formulaCar(G);if(c){c.base=+d.v;rerender();}},
  nowRow:d=>{nowToggle(G,d.k);rerender();},
  achOpen:()=>{achPopHide();tab='log';try{if(typeof subSet==='function')subSet(G,'log','emp');}catch(_){errQuiet(_);}setOpen('trophies',true);render();setTimeout(()=>{const e=subGo('sec-trophies')||document.getElementById('fc-trophies');if(e)e.scrollIntoView({block:'start'});},60);},
  fame:()=>openFame(),
  about:()=>openAbout(),
  founder:()=>openFounder(),
  saveOpen:()=>openSlots('save'),
  loadOpen:()=>openSlots('load'),
  // 0.80 (SAVE-01): «Сохранено» — только после подтверждения базы
  saveSlot:d=>{saveToP(d.k).then(ok=>{if(ok){toast('Сохранено: слот '+d.k);closeSheet();}else toast('Не удалось сохранить: в памяти нет места. Возьмите код партии кнопкой «Код».');});},
  slotCode:d=>openCode(d.k),codeShare:()=>{if(CODE_CUR)codeShare(CODE_CUR.code,CODE_CUR.name);},codeCopy:()=>{if(CODE_CUR)codeCopy(CODE_CUR.code);},
  loadFile:()=>codePickFile(),
  ringLoad:d=>{const code=SLOT_MEM[d.k];if(!code){toast('Этого месяца уже нет');return;}if(G&&!G.over&&!confirmOnce('ring'+d.k,'Вернуться в этот месяц? Текущая партия останется в автосохранении до следующего хода. Нажмите ещё раз.'))return;codeLoadText(code);},
  delSlot:d=>{if(!confirm('Стереть слот '+d.k+'?'))return;deleteSlot(d.k);openSlots(G?'save':'load');},
  saveCopy:()=>{saveCode().then(code=>{if(!code){toast('Не удалось собрать код');return;}const ta=document.getElementById('saveCodeOut');const show=()=>{if(ta){ta.style.display='block';ta.value=code;ta.focus();ta.select();}};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(()=>{toast(`Код сохранения в буфере обмена (${fmtN(Math.round(code.length/1024))} КБ)`);show();}).catch(show);else show();});},
  loadCode:()=>{const ta=document.getElementById('saveCodeIn');if(!ta||!ta.value.trim()){toast('Вставьте код сохранения');return;}
    loadCode(ta.value).then(ok=>{if(!ok){toast('Код не читается — проверьте, что скопировали целиком');return;}closeSheet();hideMainMenu();tab='plant';shownCash=null;lastDate='';save();render();AU.lastY=null;if(AU.pl&&AU.pl.length)musBuild(true);toast('Загружено из кода: '+G.company);});},
  loadSlot:d=>{if(loadSlot(d.k)){closeSheet();hideMainMenu();tab='plant';shownCash=null;lastDate='';save();render();AU.lastY=null;if(AU.pl&&AU.pl.length)musBuild(true);toast('Загружено: '+(d.k==='auto'?'автосохранение':'слот '+d.k));}},
  toMenu:()=>{if(G)save();closeSheet();closePaper();showMainMenu();},
  continue:()=>{if(loadSlot('auto')){hideMainMenu();tab='plant';shownCash=null;lastDate='';render();if(G.over&&G.final)openFinal();}},
  newgame:()=>{draft=null;stopAuto();openNewGame();},
  // 0.38: новая игра — направление → страна → герой (31-sheets.js: openNewGame); старые действия ngPath/ngBack оставлены для проверок
  pion:d=>{const top=sb.scrollTop;ngKeep();ngSetHero(draft,d.v==='custom'?'custom':'pio',d.v);openNewGame();sb.scrollTop=top;},
  rpick:d=>{const top=sb.scrollTop;ngKeep();ngSetHero(draft,'racer',d.v==='custom'?'rcustom':d.v);openNewGame();sb.scrollTop=top;},
  country:d=>{const top=sb.scrollTop;ngKeep();draft.country=d.v;if(!ngHeroOk(draft))ngSetHero(draft,draft.dir==='race'?'racer':'custom',draft.dir==='race'?'rcustom':'custom');openNewGame();sb.scrollTop=top;},
  diff:d=>{const top=sb.scrollTop;draft.diff=d.v;ngKeep();openNewGame();sb.scrollTop=top;},
  ngbots:d=>{const top=sb.scrollTop;draft.bots=d.v;ngKeep();openNewGame();sb.scrollTop=top;},/* 0.41: соперники живые / по истории */
  ngDir:d=>{ngKeep();draft.dir=d.v;if(!ngHeroOk(draft))ngSetHero(draft,draft.dir==='race'?'racer':'custom',draft.dir==='race'?'rcustom':'custom');openNewGame();},
  ngPath:d=>{ngKeep();const v=d.v;draft.dir=v==='moto'?'moto':v==='air'?'air':'car';if(v==='racer')ngSetHero(draft,'racer','rcustom');else if(!ngHeroOk(draft)||draft.hero.kind==='racer')ngSetHero(draft,'custom','custom');openNewGame();sb.scrollTop=0;},
  ngBack:()=>{ngKeep();openNewGame();sb.scrollTop=0;},
  rcountry:d=>{const top=sb.scrollTop;ngKeep();draft.country=d.v;openNewGame();sb.scrollTop=top;},
  ryear:d=>{const top=sb.scrollTop;ngKeep();draft.ry=+d.v;openNewGame();sb.scrollTop=top;},
  syear:d=>{const top=sb.scrollTop;ngKeep();draft.sy=+d.v;openNewGame();sb.scrollTop=top;},   // 0.60, этап 5: год старта своего персонажа
  sorigin:d=>{const top=sb.scrollTop;ngKeep();draft.so=d.v;draft.soC=draft.country;openNewGame();sb.scrollTop=top;},   // 0.77: из какого дела пришла новая фирма (10n-origin77.js)
  startracer:()=>{ngKeep();racerNew(draft.racer,draft.rc,draft.ry,draft.racer==='custom'?draft.rname:'',draft.diff);closeSheet();closePaper();hideMainMenu();tab='plant';shownCash=null;lastDate='';racerIntro(G);save();render();AU.lastY=null;},
  rxRace:d=>racerOpenRace(d.k),
  rxSet:d=>{if(!RRS)return;const k=d.k;RRS[k]=k==='works'||k==='tyre'||k==='mode'?d.v:+d.v;if(k==='works'){const rc=raceByKey(RRS.key);RRS.prep=d.v?aiPrep(rc):(G.racer.car&&G.racer.car.prod?1:2);}racerRaceSheet();},
  rxGo:()=>racerGo(),
  rxBuy:d=>racerBuy(d.k),rxRepair:()=>racerRepair(),rxSell:()=>racerSell(),rxMech:()=>racerMech(),rxQuit:()=>racerQuit(),rxJobQuit:()=>racerJobQuit(),
  rxFound:d=>racerFoundAsk(d.k),
  rxFoundGo:d=>{if(racerFound(d.k,d.n,+d.v)){closeSheet();tab='plant';shownCash=null;lastDate='';save();render();}},
  startgame:()=>{const f=document.getElementById('fname');if(f)draft.first=f.value;
    if(draft.path==='air'){const P=PIONEERS[draft.pioneer],fn=(draft.first||'').trim();newAirGame(P&&P.air?draft.pioneer:'custom',draft.country,(draft.company||'').trim(),draft.diff,fn==='Тип 1'?'':fn);airIntroPapers(G);}
    else if(draft.path==='moto'){newMotoGame(PIONEERS[draft.pioneer]&&PIONEERS[draft.pioneer].moto?draft.pioneer:'custom',draft.country,(draft.company||'').trim(),draft.diff,(draft.first||'').trim()==='Тип 1'?'':(draft.first||'').trim());motoIntroPapers(G);}
    else{newGame(draft.pioneer,draft.country,(draft.company||'').trim(),draft.diff,(draft.first||'').trim(),draft.pioneer==='custom'&&+draft.sy>1895?{y0:+draft.sy,origin:+draft.sy>=1960&&typeof originDraft==='function'?originDraft(draft,draft.country):undefined}:undefined);introPapers(G);}sagaCheck(G);closeSheet();closePaper();hideMainMenu();tab='plant';shownCash=null;lastDate='';save();render();AU.lastY=null;},
  // звук и управление
  snd:()=>{auInit();AU.on.music=!AU.on.music;AU.paused=false;auApply();musUI();toast(AU.on.music?'Музыка включена':'Музыка выключена');},
  plPrev:()=>{auInit();musNext(-1,1);},plNext:()=>{auInit();musNext(1,1);},plPlay:()=>{auInit();musToggle();},plMode:()=>{auInit();musMode();},
  audio:d=>{AU.on[d.k]=!AU.on[d.k];auApply();openSettings();},
  ctlTilt:d=>{AU.on.steer=d.v;AU.on.tilt=d.v==='tilt';auApply();openSettings();},
  gfx:d=>{AU.on.gfx=d.v;auApply();openSettings();toast(d.v==='3d'?'Гонки — в объёмной графике':'Гонки — в простой графике');},
  sagaReplay:d=>{closeSheet();sagaPlay(d.k,true);},
  boardTake:d=>{boardTake(G,d.k);},
  trophy:d=>{trophyReplay(+d.k);},
  rivals:d=>{openRivals(d.c||null,d.i!=null&&d.i!==''?+d.i:null);},
  uiLine:d=>{uiLine=d.v==='air'?'air':'car';render();try{window.scrollTo(0,0);}catch(_){errQuiet(_);}},adAuto:()=>{adKeep();const top=sb.scrollTop;ADR=airAutoDesign(G,ADR);renderAirDesigner();sb.scrollTop=top;toast('Подобрано под заказчика');},/* 0.51, этап 7 */
  recOpen:()=>{openRecords();},recTry:d=>{closeSheet();recTryNow(G,d.k);save();render();},patMode:d=>{patMode(G,d.k);save();render();},patAsk:d=>{patAsk(G,d.k);save();render();},patSue:d=>{if(!patSue(G,d.k))toast('Не хватает денег на иск');save();render();},patClaim:d=>{if(!patClaim(G,d.k))toast('Не хватает денег на патент');save();render();},patBuy:d=>{if(!patBuy(G,d.k))toast('Не хватает денег');save();render();},patLic:d=>{if(!patNodeTake(G,d.k,'lic'))toast('Не хватает денег');save();render();},patCopy:d=>{if(!patNodeTake(G,d.k,'copy'))toast('Не хватает денег');save();render();},recDrive:d=>{closeSheet();if(!recDrive(G,d.k)){save();render();}},recBuild:()=>{recDraft=null;openRecBuild();},recBack:()=>{openRecords();},
  recOpt:d=>{recDraft=recDraft||{eng:'one',body:'std',name:''};const el=document.getElementById('recname');if(el)recDraft.name=el.value;recDraft[d.k]=d.v;openRecBuild();},
  recStart:()=>{const el=document.getElementById('recname');if(el&&recDraft)recDraft.name=el.value;if(recStart(G,recDraft||{eng:'one',body:'std'})){recDraft=null;closeSheet();toast('Рекордный образец — в КБ');save();render();}else toast('Не вышло начать проект');},
  trOpen:()=>{openTrials();},trEnter:d=>{if(trialEnter(G,d.id,d.md!=null&&d.md!==''?+d.md:null)){toast('Заявка принята');save();openTrials();render();}else toast('Заявить не вышло');},trTest:d=>{if(trialTest(G,+d.md)){save();closeSheet();render();}else toast('Испытание сейчас невозможно');},/* 0.51, этап 6 */
  rivPoach:d=>{if(rivPoach(G,d.c,+d.i)){toast('Инженер перешёл в ваше КБ');save();render();openRivals(d.c,+d.i);}else toast('Не вышло: не хватает денег или рано');},/* 0.51, этап 5б *//* 0.51, этап 5: соперники — ход за месяц и карточки фирм */
  troRace:()=>{openRaceResult();},
  gq:d=>{AU.on.gq=d.v;auApply();openSettings();toast({eco:'Графика: экономно',hd:'Графика: HD',cine:'Графика: кино — максимум деталей'}[d.v]||'Графика');},
  demoToggle:()=>{AU.on.demo=AU.on.demo===false;auApply();openSettings();if(AU.on.demo===false&&typeof demoStop==='function')demoStop(true);},
  repFF82:()=>{AU.on.repFF=AU.on.repFF===false;auApply();openSettings();},/* 0.82 (82.30) */
  gfxPost:()=>{AU.on.post=AU.on.post===false;auApply();openSettings();toast(AU.on.post===false?'Кино-обработка выключена':'Кино-обработка включена');},
  plantLive:()=>{AU.on.plantImg=!AU.on.plantImg;auApply();openSettings();if(AU.on.plantImg&&typeof PLG!=='undefined'&&PLG.cv){PLG.cv.remove();PLG.ready=false;}render();toast(AU.on.plantImg?'Завод — картинкой':'Завод — вживую, в 3D');}
};
if(typeof RACE_ACT!=='undefined')Object.assign(ACT,RACE_ACT);
if(typeof DEAL_ACT!=='undefined')Object.assign(ACT,DEAL_ACT);
if(typeof MDEAL_ACT!=='undefined')Object.assign(ACT,MDEAL_ACT);
if(typeof XP_ACT!=='undefined')Object.assign(ACT,XP_ACT);
if(typeof RB_ACT!=='undefined')Object.assign(ACT,RB_ACT);
if(typeof W2_ACT!=='undefined')Object.assign(ACT,W2_ACT);   // 0.60, этап 7: доля военных заказов
// 0.80 (раздел 3): ошибка в действии не пропадает молча — она в журнале, а игрок видит, что нажатие не сработало
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const f=ACT[b.dataset.act];if(!f)return;
  try{if(typeof crConfirm==='function'&&G&&b.dataset.cr&&!crConfirm(G,b.dataset,b.dataset.act))return;const c0=G?G.cash:0;PAY_ACT=G?{c0}:null;try{f(b.dataset,b);}finally{PAY_ACT=null;}
    if(typeof creditAfter==='function'&&G&&creditAfter(G,c0)){try{save();if(typeof sheet!=='undefined'&&sheet.hidden)render();}catch(_){errQuiet(_);}}
    try{if(typeof crDecorate==='function'){crDecorate(document.getElementById('view')||document.body);crDecorate(document.getElementById('sheetBody'));}}catch(_){errQuiet(_);}
  }catch(err){const id=errNote(err,'действие «'+b.dataset.act+'»');try{toast('Действие не выполнено. Ошибка № '+id+' записана в журнал («Об игре»)');}catch(_){}}});
// 0.82 (82.13): строка музыки в меню — включить или выключить
ACT.mus82=()=>{auInit();const pl=AU.on.music&&!AU.paused&&AU.el&&!AU.el.paused;if(pl){AU.paused=true;}else{AU.paused=false;AU.on.music=true;}auApply();musicPlay();setTimeout(title82UI,300);};
ACT.errcopy=d=>errCopy(d&&d.i?+d.i:0);ACT.errclear=()=>{errClear();openSheet(errSheetHTML());};ACT.errlog=()=>openSheet(errSheetHTML());
// Кнопка «Назад» на Android: закрываем окна по очереди
window.androidBack=function(){
  if(REEL){reelClose();return true;}
  if(typeof FL!=='undefined'&&FL.on){const h=document.getElementById('fHelpBox');if(h&&!h.hidden){h.hidden=true;FL.paused=false;FLY.last=performance.now();}else flyQuitAsk();return true;}
  if(R){finishRace(true);return true;}
  if(!PW.hidden){const b=PW.querySelector('.p-btn');if(b)b.click();else closePaper();return true;}
  if(!sheet.hidden){if((G&&G.pending.length&&!evHold)||(draft&&draft.ng&&G&&G.over)||(draft&&draft.lock))return true;closeSheet();return true;}
  if(!MS.hidden)return false;
  if(tab!=='plant'){tab='plant';render();window.scrollTo(0,0);return true;}
  ACT.toMenu();return true;
};
