/* 0.80, блок 4: мелкие действия, которым нужна готовая таблица действий (60-actions.js). */
ACT.voiceRetry=()=>{try{voiceRetry80();}catch(e){errQuiet(e);}};   // ТЗ 8.41, п. 4: «Голос не загрузился» → «Повторить»

// 0.80 (ТЗ 8.32, п. 1): страна в карточке скрытых условий модели (105q-tax80.js)
ACT.hidC=d=>{HIDC80[d.id]=d.c;render();};
// 0.80 (8.33, п. 5): нехватка машин — кому в первую очередь
ACT.shortPri=d=>{if(!SHORT_PRI80[d.v])return;G.shortPri=d.v;save();render();};
// 0.80 (8.2): очередь доводки в КБ и отмена разработки
ACT.fixQ80=d=>{const id=+d.id;G.fixQ80=(G.fixQ80||[]).filter(x=>x!==id);if(d.v==='1')G.fixQ80.push(id);save();render();};
ACT.devCancel80=d=>{if(typeof confirm==='function'&&!confirm('Отменить разработку? Уплаченное не вернуть.'))return;if(devCancel80(G,d.id)){save();render();}};

// 8.3: «Заменить» в строке узла (31z2-swap83.js)
ACT.swap83=function(d){const s=G,md=(s.models||[]).find(m=>m.id===+d.id);if(md)swapSheet83(s,md,d.k);};
ACT.swap83do=function(d){const s=G,md=(s.models||[]).find(m=>m.id===+d.id);if(!md)return;const why=swapWhy(s,md,d.k,d.x);if(why){toast(capF(why));return;}
  if(swapDo(s,md,d.k,d.x)){closeSheet();save();rerender();flushToasts();}};
// 8.4: «Рынок» — новая страна и цена по стране (30p-market80.js)
ACT.mkNew80=function(){mkNewSheet80(G);};
{const m0=ACT.mk9;ACT.mk9=function(d){try{if(!sheet.hidden)closeSheet();}catch(e){errQuiet(e);}return m0.apply(this,arguments);};}
ACT.cGo80=function(d){const s=G;if(cGo80(s,d.c,d.k)){try{BP_CACHE.clear();}catch(e){errQuiet(e);}save();rerender();flushToasts();}};

// 8.5: у каждой карточки дел — свой список (несколько карточек на одном экране не путают кнопки)
['tip','tipHide'].forEach(a=>{const f0=ACT[a];if(!f0)return;ACT[a]=function(d){const m=/^([a-z]+):(\d+)$/.exec(String(d&&d.k||''));if(!m||!TIPS80[m[1]])return f0.apply(this,arguments);const keep=TIPS;TIPS=TIPS80[m[1]];try{return f0.call(this,{...d,k:m[2]});}finally{if(TIPS===TIPS80[m[1]])TIPS=keep;}};});

// 8.6: реклама — три положения (31z4-ad80.js)
ACT.adPol80=function(d){const s=G;if(!['max','eff','own'].includes(d.v))return;s.adPol80=d.v;s.adT82=null;adTick80(s);logTo80(s,`Реклама: ${d.v==='max'?'максимальная':d.v==='eff'?'эффективная':'своя сумма'} — ${money(s.ad||0)} в месяц.`);save();rerender();};

// 8.10: «Финансы» — облигации, акции, доля (30q-fin80.js)
ACT.bond80=function(d){const s=G;if(bondIssue80(s,+d.n)){save();rerender();flushToasts();}};
ACT.ipo80=function(d){const s=G,k=+d.k;if(!confirmOnce('ipo'+k+mi(s),`Продать ${Math.round(k*100)} % дела на бирже? Акционеры будут получать свою долю прибыли.`))return;if(ipoDo80(s,k)){save();rerender();flushToasts();}};
ACT.stake80=function(d){const s=G;if(stakeAsk80(s,+d.k)){save();rerender();}};
['raceSetup','raceQuick'].forEach(a=>{const f0=ACT[a];if(!f0)return;ACT[a]=function(){try{if(coRaceBan80(G)){toast(`План совладельцев на ${G.y} год: без гонок.`);return;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};});

// 8.10: власть совладельцев (30q-fin80.js)
['capSell','impSell','leaveCountry','maSell','maMerge','loan','capAdd'].forEach(a=>{const f0=ACT[a];if(!f0)return;ACT[a]=function(d){const s=G;try{const k=a==='capAdd'?'cap':a;
    const P=s.coPlan80&&s.coPlan80.y===s.y&&ownShare80(s)<0.5?s.coPlan80:null;if(P&&P.no.includes(k)){toast(`План совладельцев на ${s.y} год: ${CO_PLAN80[k]}.`);return;}
    if(a!=='capAdd'){const why=coBlock80(s,a);if(why&&(a!=='loan'||s.loan+(+d.n||0)>=companyValue(s)*0.3)){toast(why);return;}}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};});

// 6.1: антимонопольное расследование — семь кнопок (11m2-anti80.js)
ACT.anti80=function(d){const s=G;if((d.k==='split'||d.k==='settle')&&!confirmOnce('anti'+d.k,d.k==='split'?'Выделить самое большое отделение в отдельную фирму?':'Подписать мировое соглашение: пять лет без покупок соперников дома и с долей у 59 %?'))return;if(antiGo80(s,d.k)){save();rerender();flushToasts();}};

// 6.2: заказы — кнопки (30r-orders80.js)
ACT.ord80=function(d){const s=G;if(d.v==='drop'&&!confirmOnce('ord'+d.k,'Расторгнуть заказ? Неустойка — 10 % остатка, репутация −3.'))return;const m=ordDo80(s,+d.k,d.v);if(m){logTo80(s,m);toast(m);save();rerender();}};

// 8.9: имя игрока и советы «Где вы сейчас» (30s-fame80.js)
{const f0=ACT.startgame;if(f0)ACT.startgame=function(){let n='';try{const e=document.getElementById('pname80');n=e?String(e.value||'').trim().slice(0,28):'';if(n)localStorage.setItem('avt-player80',n);}catch(x){errQuiet(x);}const r=f0.apply(this,arguments);try{if(G&&n)G.player80=n;}catch(x){errQuiet(x);}return r;};}
ACT.nowGo80=function(d){const s=G,T=NOW_TIP80[d.k];if(!T)return;const a=T[1];
  if(a.startsWith('tab:')){tab=a.slice(4);render();window.scrollTo(0,0);return;}
  if(a==='capAdd'){tab='plant';render();const e=subGo('fc-cap');if(e)e.scrollIntoView({block:'start'});return;}
  if(a==='priceAll'){tab='models';render();const e=subGo('sec-priceq');if(e)e.scrollIntoView({block:'start'});return;}
  if(a==='ad'){s.adPol80='max';s.adT82=null;adTick80(s);logTo80(s,`Реклама: максимальная — ${money(s.ad||0)} в месяц.`);save();tab='market';render();const e=subGo('fc-adc80');if(e)e.scrollIntoView({block:'start'});}};

// 8.9: лестница достижений (30t-ach80.js)
ACT.ach80=function(d){if(ACH80_K[d.k])achSheet80(G,d.k);};

// 8.28: кабинет трофеев — по годам или по видам (43z2-trophy80.js)
ACT.tro82=function(d){const s=G;s.ui=s.ui||{};s.ui.tro82=s.ui.tro82||{};s.ui.tro82[d.k]=+d.v;const y=window.scrollY;render();window.scrollTo(0,y);};
ACT.tro80=function(d){const s=G;s.ui=s.ui||{};s.ui.tro80=d.v==='k'?'k':'y';rerender();};

// 8.45: наставник и справочник (32z2-tut80.js)
ACT.tut80=function(d){if(d.v==='next'||d.v==='skip')tutNext80();else if(d.v==='stop')tutStop80(false);else if(d.v==='start'){tutStart80();try{closeSheet();}catch(e){errQuiet(e);}tab='plant';render();}};
ACT.helpGo80=function(d){try{closeSheet();}catch(e){errQuiet(e);}ACT.tab({t:d.t,sec:d.sec||''});};
{const f0=ACT.startgame;if(f0)ACT.startgame=function(){let on=false;try{const e=document.getElementById('tut80on');on=!!(e&&e.checked);}catch(x){errQuiet(x);}const r=f0.apply(this,arguments);try{if(on)tutStart80();else{const o=TUTS80();if(!o.done&&!o.on){o.done=0;tutSet80(o);}}tutApply80();}catch(x){errQuiet(x);}return r;};}

// 6.6: патент на новую версию узла (16e-patv80.js)
ACT.patV80=function(d){const s=G;if(patVerDo80(s,d.id)){save();try{openOwn(null);}catch(e){errQuiet(e);}rerender();flushToasts();}};

// 6.7: карточка чужого узла (16f-forn80.js)
ACT.fnCard80=function(d){fnSheet80(G,d.id);};
ACT.fnTake80=function(d){const s=G;if(patNodeTake(s,d.id,d.v)){closeSheet();save();rerender();flushToasts();}else toast('Не хватает денег');};

// 4.12: своя авиакомпания (30u-airline80.js)
ACT.al80=function(d){const s=G,A=s.al80;let ok=false;if(d.v==='new')ok=alCreate80(s,+d.n);else if(d.v==='buy')ok=alBuy80(s);else if(d.v==='pay'&&A){A.pay=+d.n;ok=true;}else if(d.v==='add'&&A){const n=+d.n;if(!noPay(s,n)){s.cash-=n;A.cap+=n;ok=true;}}if(ok){save();rerender();flushToasts();}else toast('Не хватает денег');};

// 8.42: заём и биржа своей страны (13e2-fin80.js)
ACT.lot80=function(d){const s=G;let ok=false;if(d.v==='buy')ok=lotBuy80(s,+d.n);else if(d.v==='sell')ok=lotSellAll80(s);else if(d.v==='sbuy')ok=lsBuy80(s,+d.n);else if(d.v==='ssell')ok=lsSell80(s);if(ok){save();rerender();}else toast('Сейчас нельзя');};

ACT.season80=function(d){const s=G;if(seasonJoin80(s,+d.v)){save();render();}flushToasts();};
ACT.mr80=function(d){const s=G;if(mrJoin80(s,d.k,d.v)){save();render();}flushToasts();};
ACT.spon80=function(d){const s=G;if(sponAct80(s,d.v)){save();render();}flushToasts();};
ACT.rdeal80=function(d){const s=G;if(rdealAct80(s,d.v)){save();render();}flushToasts();};
ACT.priv80=function(){const s=G;if(privJoin80(s)){save();render();}flushToasts();};
ACT.rivBuy80=function(d){const s=G;if(rivBuy80(s,d.k)){save();render();}flushToasts();};
ACT.rh80=function(d){const s=G;rhSet80(s,d.k,d.v==='1');save();render();};
ACT.mc80=function(d){const s=G;s.mc80=s.mc80||{};s.mc80[d.k]=d.v;save();try{renderRaceSetup(true);}catch(e){errQuiet(e);render();}};
ACT.ser80=function(d){const s=G;s.ser80=s.ser80||{};s.ser80[+d.y]=s.ser80[+d.y]||{};s.ser80[+d.y][d.k]=d.v==='1';save();render();};
// 0.80 (8.7): гоночное КБ — машина по узлам (43n3-rkb80.js): доработка узла, покупка узла у поставщика, продажа узлов другим командам
ACT.rkbUp80=function(d){const s=G;if(!rkbStart80(s,d.k))toast('Доработку начать нельзя');else save();rerender();flushToasts();};
ACT.rkbBuy80=function(d){const s=G;if(!rkbBuy80(s,d.k,+d.v))toast('Купить нельзя');else save();rerender();flushToasts();};
ACT.rkbBuyOff80=function(d){const s=G;if(rkbBuyOff80(s,d.k))save();rerender();flushToasts();};
ACT.rkbSell80=function(d){const s=G;if(rkbSellAct80(s,d.v)){save();render();}flushToasts();};
ACT.airsh80=function(d){const s=G;if(airshowGo80(s,d.k)){save();render();}flushToasts();};
ACT.of82=d=>{of82Do(G,d.k,d.v);save();render();flushToasts();};   // 0.82 (82.16): решение из строки «Дел»
ACT.finGo82=()=>{closeSheet();tab='fin';render();window.scrollTo(0,0);};   // 0.82 (82.12): долг в шапке → «Финансы»
