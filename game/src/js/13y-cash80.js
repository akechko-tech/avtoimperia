/* ===== 0.80, блок 3 (ТЗ 8.43): автоматика не тратит больше, чем есть =====
   Слово автора 10 декабря (сценарий «Тата», ноябрь 1962 года): «Попробовал выйти в Японию — продажи взорвались, кредитное
   плечо обломалось из-за большого долга на оборотку… компьютер не должен был залезать в такой минус и закупать сырьё и
   изделия без моего одобрения».
   1. Автоплан ведёт выпуск в пределах денег: свои деньги месяца и свободная ссуда; ниже красной линии (половины предела
      банкротства) своими закупками не уводит никогда.
   2. Рост больше чем в полтора раза — с вопросом; пока ответа нет, прирост идёт только на свои деньги.
   3. Автоплан не делает в убыток: страна, где с машины остаётся меньше, чем стоят её детали, автопланом не снабжается.
   4. Банк даёт ссуду и под долги дилеров; в пределе банкротства эти долги — актив.
   5. Перед закрытием — экран с выходами; планка спасения не растёт вместе с выпуском; спасители — по стране.
   Доля банка под долги покупателей — 80 %: при учёте счетов (факторинге) аванс — 80–85 % суммы счёта
   (en.wikipedia.org/wiki/Factoring_(finance), версия 1389286706). Рост, который съедает кассу, — overtrading
   (en.wikipedia.org/wiki/Overtrading, версия 1375675247). */
const AR_BANK=0.8,          // под долги дилеров банк даёт 80 % (см. выше)
  AR_SELL=0.85,             // продажа долгов банку (учёт): 85 % сразу — верх той же вилки, остальное банк оставляет себе
  GROW_ASK=1.5,             // рост выпуска за месяц, с которого автоплан спрашивает
  LAST_CALL_M=3,            // сколько месяцев кредиторы ждут после экрана с выходами
  LEAN_M=6;                 // «делать столько, сколько окупается» — на полгода
// плановая экономика: план и деньги даёт государство — правила кассы не действуют (ТЗ 8.48)
function planFirm(s){return !!(s&&(s.soviet||(typeof planEcon80==='function'&&planEcon80(s))));}
function autoOf(md){return !!md&&md.status==='prod'&&(md.plan==='auto'||md.plan===undefined);}
// выпуск, на который модель вышла бы, если бы автоплан кормил весь её спрос (в пределах цехов): по малой серии убыток не судим —
// иначе страна, отрезанная «из-за дорогих деталей», никогда не дала бы серии, на которой детали дешевеют
function volFull80(md,s){const cx=complexity(md)*(isMoto(md)?motoCxK(s):1),capV=cx>0?capEff(s)/cx:0;return Math.max(modelVol(md),Math.min(Math.max(md.fc||0,md.lastDem||0),capV));}
// цена деталей машины в лучшем случае: на таком выпуске, с набранным опытом (детали дешевеют с каждой сотней машин — до 15 %) и без
// разового скачка цен поставщиков. Убыток считаем только тогда, когда он остаётся и при этом: тогда его не вылечить выпуском
function matNow80(md,s){const v0=modelVol(md);return matCost(md,s)/(s.supplyNow||1)*volFactor(volFull80(md,s),s)/volFactor(v0,s)*(0.85/learn(md));}
// минус с машины в стране «только на деталях» (0 — убытка нет). Новинку первые полгода не судим: на малой серии детали дороже, разгон — решение игрока
function lossIn(md,c,s){if(!md||md.status!=='prod')return 0;if(md.launched!=null&&mi(s)-md.launched<6)return 0;if(c!==s.country&&!isMoto(md)&&typeof licOn==='function'&&licOn(s,c))return 0;
  const net=netPer(md,c,s),mc=matNow80(md,s);return net<mc-0.5?Math.max(1,Math.round(mc-net)):0;}
function lossOk(s,md,c){return !!(s.lossOk&&s.lossOk[md.id+':'+c]);}
// страны, которые автоплан этой модели не снабжает: {страна: минус с машины}; null — таких нет
function lossMap(md,s,d){if(planFirm(s)||!autoOf(md))return null;let o=null;for(const c in d){if(!(d[c]>0)||lossOk(s,md,c))continue;const x=lossIn(md,c,s);if(x>0){(o=o||{})[c]=x;}}return o;}
// постоянные расходы и приходы месяца, которые не зависят от закупки деталей (по прошлому месяцу)
function regOut80(L){return L?(L.wage||0)+(L.ovh||0)+(L.dlr||0)+(L.ad||0)+(L.sto||0)+(L.int||0)+(L.rd||0)+(L.drv||0)+(L.team||0)+(L.adm||0)+(L.fin||0):0;}
function regIn80(L){return L?(L.mil||0)+(L.lic||0)+(L.licIn||0)+(L.div||0)+(L.invInc||0)+(L.finInc||0)+(L.airP||0)+(L.aeP||0):0;}
// ссуда без залога долгов дилеров и свободная часть этих долгов (та, под которую банк ещё не дал)
function maxLoan0(s){const cs=creditState(s);return Math.round((0.6*(s.plantVal+stockValue(s))+15000*cpi(s))*cs.lim*levCut(s,cs)*bn('loan')/1000)*1000;}
// Индия с 1975 года — нормы комиссии Тандона (РБИ): банк даёт до 75 % оборотного разрыва, четверть — свои долгосрочные деньги
// (claude/issledovanie-0.80-chatgpt.md, пачка 1, № 1). В игре оборотный разрыв — долги дилеров, поэтому доля банка — 75 %.
function arBankK(s){return s&&s.country==='in'&&s.y>=1975?0.75:AR_BANK;}
function arBank(s){return planFirm(s)?0:arBankK(s)*arTotal(s);}
function arFree(s){if(planFirm(s))return 0;return Math.max(0,arBank(s)-Math.max(0,(s.loan||0)-maxLoan0(s)));}
function redLine(s){return debtLimit(s)*0.5;}
function freeLoan80(s){return loanOpen(s)?Math.max(0,maxLoan(s)-(s.loan||0)):0;}
/* Автоплан по деньгам. want — план по моделям (уже с заказами ведомств и поправкой на склад); правит его на месте.
   capK — доля плана, которую пропустят цеха (чтобы не спрашивать о росте, который завод всё равно не сделает). */
function cashPlan80(s,act,want,ordNeed,r,capK,dem){
  if(planFirm(s)||!act.length)return;
  const auto=act.map(autoOf);if(!auto.some(Boolean))return;
  const L=s.last,t=mi(s),mc=act.map(m=>matCost(m,s)),ord=act.map(m=>ordNeed[m.id]||0);
  const fresh=act.map(m=>m.launched!=null&&t-m.launched<6);                          // новинка: её разгон — решение игрока, а не автомата
  const prev=act.map(m=>m.lastMade||0);
  const q=act.map((m,i)=>auto[i]?Math.max(0,want[i]-ord[i])*capK:0);                    // что завод сделал бы по автоплану (цеха пропустят не всё)
  const base=q.map((x,i)=>auto[i]?Math.min(x,fresh[i]?1e12:prev[i]):0);               // «как шло»
  const grow=q.map((x,i)=>x-base[i]);                                                // прирост
  const P=a=>a.reduce((x,n,i)=>x+n*mc[i],0),pb=P(base),pg=P(grow);
  const fixedMat=act.reduce((a,m,i)=>a+(auto[i]?ord[i]:want[i])*mc[i],0)*capK;         // заказы и ручной план — решение игрока
  const own=s.cash+((s.ar&&s.ar[0])||0)+regIn80(L)-regOut80(L)-fixedMat;              // свои деньги месяца после обязательного
  const loan=freeLoan80(s),red=redLine(s),lean=(s.lean80||0)>t,hold=(s.growHold||0)>t,byLoan=(s.growLoan||0)>t;
  const pPrev=act.reduce((a,m,i)=>a+(auto[i]&&!fresh[i]?prev[i]*mc[i]:0),0),pNow=act.reduce((a,m,i)=>a+(auto[i]&&!fresh[i]?q[i]*mc[i]:0),0);
  // скачок: план вырос больше чем в полтора раза за месяц — против того, что делали, и против прошлого плана (выпуск, урезанный по деньгам, скачком не считаем).
  // Скачок «открыт», пока выпуск не догонит план (или два года): всё это время прирост идёт в долг только по решению игрока
  if(!!L&&pPrev>0&&pNow>Math.max(pPrev,s.planWas80||0)*GROW_ASK&&pg>Math.max(2000*cpi(s),pPrev*0.1)&&!s.jumpOpen)s.jumpOpen={t};
  if(s.jumpOpen&&(pNow<=pPrev*GROW_ASK||t-s.jumpOpen.t>24))s.jumpOpen=null;
  s.planWas80=Math.round(pNow);const jump=!!s.jumpOpen;
  // прирост: обычный — на свои деньги и свободную ссуду; скачок — только на свои, пока игрок не решил иначе
  const forGrow=Math.max(0,own+(byLoan&&!lean?loan:(jump||hold||lean)?0:loan)-pb);let kg=pg>0?Math.min(1,forGrow/pg):1;
  // «как шло»: свои деньги, свободная ссуда и отсрочка поставщиков — до красной линии («окупаемое» — без ссуды и отсрочки)
  const forBase=Math.max(0,own+(lean?0:loan+red));let kb=pb>0?Math.min(1,forBase/pb):1;if(kb<1)kg=0;
  if(kg<1||kb<1){act.forEach((m,i)=>{if(!auto[i])return;want[i]=ord[i]+Math.round(base[i]*kb+grow[i]*kg);});   // уже в пределах мощности цехов
    r.cashCut={kb:+kb.toFixed(3),kg:+kg.toFixed(3),need:Math.round(pb+pg),have:Math.round(Math.max(0,own)+loan),jump:jump?1:0};}
  // вопрос о росте — до первой оплаты деталей под него
  if(jump&&kg<1&&kb>=1&&!byLoan&&!hold&&!lean&&t-(s.growAsk??-99)>=3&&!s.pending.some(e=>e.grow80))try{growAsk80(s,act,auto,fresh,prev,q,ord,mc,dem,{need:pg,own:Math.max(0,own-pb),loan,pNow,pPrev,capK});}catch(e){errNote(e,'вопрос о росте выпуска');}
  if(kb<1&&t-(s.cutSaid??-99)>=3){s.cutSaid=t;addLog(`Автоплан сократил выпуск: на детали по прежнему плану нужно ${money(pb)}, а в кассе с поступлениями месяца и свободной ссудой — ${money(Math.max(0,own+loan))}. Глубже красной линии (${money(red)} долга поставщикам) автоплан не идёт — дальше решаете вы: «Модели» → план вручную.`,'bad');pendingToasts.push('🏭 Автоплан сократил выпуск: нет денег на детали');}
}
// кто вырос: страна и модель с самым большим приростом спроса — для текста вопроса
function growWho80(s,act,auto,dem){let best=null;act.forEach((m,i)=>{if(!auto[i])return;const d=dem[i]||{},was=m.demBy||{};for(const c in d){const x=d[c]-(was[c]||0);if(x>0&&(!best||x*matCost(m,s)>best.v))best={v:x*matCost(m,s),c,m,now:d[c],was:was[c]||0};}});return best;}
function growAsk80(s,act,auto,fresh,prev,q,ord,mc,dem,o){
  const t=mi(s),W=growWho80(s,act,auto,dem),m=W?W.m:act.find((x,i)=>auto[i]),c=W?W.c:s.country,i=act.indexOf(m);s.growAsk=t;
  const full=Math.round(q[i]||0),was=prev[i]||0,unit=isMoto(m)?['мотоцикл','мотоцикла','мотоциклов']:['машину','машины','машин'];
  const k=W&&W.was>0?W.now/W.was:0,where=lc80(inC(c)),home=c===s.country;
  const grewTxt=W?(W.was>0.5?`Спрос ${where} вырос ${k>=2?'в '+fmtK80(k)+' раза':'на '+Math.round((k-1)*100)+'%'}`:`${capFirst80(where)} появился спрос`):'Спрос вырос';
  const needLoan=Math.max(0,Math.round((o.need-o.own)/1000)*1000),canLoan=Math.min(o.loan,needLoan),pUp=home?0:pmkNext80(s,c);
  const ch=[];
  if(o.loan>0)ch.push([canLoan>=needLoan?`Взять ссуду ${money(needLoan)} и делать`:`Взять ссуду: банк даёт только ${money(o.loan)}`,'c80:grow:loan']);
  ch.push(['Делать, сколько позволяет касса','c80:grow:cash']);
  if(home)ch.push([`Поднять цену «${m.name}» на 10%`,'c80:grow:price:'+m.id+':home']);else if(pUp)ch.push([`Поднять цену ${where}: ${pmkLab80(pUp)} к домашней`,'c80:grow:price:'+m.id+':'+c+':'+pUp]);
  s.pending.push({grow80:{md:m.id,c,need:needLoan},kicker:'Завод',own:1,title:'Спрос вырос — нужны деньги на детали',deck:`«${m.name}»: ${fmtN(was)} → ${fmtN(full)} в месяц`,
    text:`${grewTxt}. Чтобы делать ${fmtN(full)} ${pluralT(full,unit[0],unit[1],unit[2])} «${m.name}» в месяц вместо ${fmtN(was)}, на детали нужно ещё ${money(o.need)}; своих денег на это — ${money(o.own)}. Деньги за проданное вернутся через 1–2 месяца: дилеры платят не сразу.\nПока вы не решили, автоплан делает столько, на сколько хватает кассы, — в долг сам не идёт.`,
    paper:false,choices:ch});}
function fmtK80(k){return k>=10?String(Math.round(k)):String(Math.round(k*10)/10).replace('.',',');}
function capFirst80(x){return x?x[0].toUpperCase()+x.slice(1):x;}
function lc80(x){return x?x[0].toLowerCase()+x.slice(1):x;}
function growResolve80(s,key){const a=key.split(':'),ev=s.pending[0],t=mi(s);
  if(a[2]==='loan'){s.growLoan=t+12;const G8=ev&&ev.grow80,room=freeLoan80(s),n=Math.min(room,Math.max(0,(G8&&G8.need)||0));if(n>0){s.loan=(s.loan||0)+n;s.cash+=n;}
    addLog(`Рост выпуска — на ссуду: ${n>0?'взято '+money(n)+' ('+pct(loanRate(s),1)+' годовых). ':''}Год автоплан может брать под рост свободную ссуду банка — но не глубже красной линии.`);}
  else if(a[2]==='cash'){s.growHold=t+12;addLog('Рост выпуска — только на свои деньги: год автоплан растёт настолько, насколько хватает кассы, и о ссуде под рост не спрашивает.');}
  else if(a[2]==='price'){const md=s.models.find(m=>m.id===+a[3]);s.growHold=Math.max(s.growHold||0,t+3);   // три месяца — рост только на свои: смотрим, как цена остудит спрос

    if(md&&a[4]==='home'){md.price=Math.round(md.price*1.1);addLog(`Цена «${md.name}» поднята на 10% — до ${money(md.price)}: спрос остынет, а с каждой машины останется больше.`);}
    else if(md&&a[4]){const k=+a[5]||pmkNext80(s,a[4]);if(k){s.pmk=s.pmk||{};s.pmk[a[4]]=k;addLog(`Цена в стране «${COUNTRIES[a[4]].name}» поднята: ${pmkLab80(k)} к домашней. Спрос остынет, а с каждой машины останется больше.`);}}}
  s.pending.shift();save();render();return true;}
/* ---------- «делать столько, сколько окупается» ---------- */
function leanOn80(s){const t=mi(s),hadOk=s.lossOk&&Object.keys(s.lossOk).length>0;s.lean80=t+LEAN_M;s.lossOk={};s.growLoan=0;
  let man=0;s.models.forEach(m=>{if(m.status==='prod'&&m.plan!=='auto'&&m.plan!==undefined){m.planWas=m.plan;m.plan='auto';man++;}});
  addLog(`Выпуск — по окупаемости: ${LEAN_M} месяцев автоплан покупает детали только на деньги, которые уже пришли от дилеров, — без ссуды и без долга поставщикам${hadOk?'; в страны, где машина в убыток на деталях, больше не возит':''}.${man?' Модели с ручным планом переведены на автоплан.':''}`);}
/* ---------- перед закрытием: экран с выходами ---------- */
function lcStockValue(s){return Math.round(s.models.reduce((a,m)=>a+(m.status==='prod'||m.status==='sale'?(m.stock||0)*m.price*0.6:0),0));}
// убыточная страна: что там осталось за месяц после деталей проданного и содержания сети
function lcWorst(s){const L=s.last;if(!L||!L.mk)return null;let best=null;
  for(const c in L.mk){if(c===s.country||typeof leaveOk!=='function'||!leaveOk(s,c))continue;const mk=L.mk[c];
    const sold=s.models.reduce((a,m)=>a+(((m.soldBy||{})[c]||0)*matCost(m,s)),0),keep=dealerCount(s,c)*dealerUpkeep(s,c)+impUpkeep(s,c),res=(mk.rev||0)-sold-keep;
    if(res<0&&(!best||res<best.res))best={c,res,keep,v:leaveValue(s,c)};}
  return best;}
function lcExits(s){const U=(s.lastCall&&s.lastCall.used)||{},E=[];
  if(!U.cut&&!((s.lean80||0)>mi(s)))E.push({k:'cut',t:'Сократить выпуск до окупаемого'});
  const sv=lcStockValue(s);if(!U.stock&&sv>=1000*cpi(s))E.push({k:'stock',t:`Продать склад со скидкой: +${money(sv)}`});
  const A=arSale80(s);if(!U.ar&&A.cash>=1000*cpi(s))E.push({k:'ar',t:`Продать долги дилеров банку: +${money(A.cash)}`});
  if(!U.share&&rescueCan(s)){const sh=RESCUE_SH[s.diff||'normal']??0.3;E.push({k:'share',t:`Продать долю: ${money(rescueNeed(s))} за ${Math.round(sh*100)}% дела`});}
  const W=lcWorst(s);if(W&&!(U['leave:'+W.c]))E.push({k:'leave:'+W.c,t:`Уйти с убыточного рынка: ${COUNTRIES[W.c].name}`});
  if(!U.hold&&s.loan>0&&((s.last&&s.last.recall>0)||s.recall)&&loanOpen(s)&&!((s.noRecall||0)>mi(s)))E.push({k:'hold',t:`Продлить ссуду под залог завода: банк год не требует её назад (комиссия ${money(Math.round(s.loan*0.02/100)*100)})`});
  return E;}
// продажа долгов дилеров банку: 85 % суммы; сначала гасится ссуда, выданная под эти долги, остальное — в кассу
function arSale80(s){const ar=arTotal(s),v=Math.round(ar*AR_SELL),repay=Math.min(v,Math.max(0,Math.round((s.loan||0)-maxLoan0(s))));return {ar,v,repay,cash:v-repay};}
// true — показан экран с выходами (банкротства в этот месяц нет); false — выходов или времени не осталось
function lastCall80(s){if(planFirm(s))return false;const t=mi(s);
  if(s.lastCall&&t-s.lastCall.t0>=24&&!s.lastCall.live)s.lastCall=null;                 // новый срок — не раньше чем через два года
  if(!s.lastCall)s.lastCall={t0:t,used:{},live:1};
  const LC=s.lastCall;if(!LC.live){LC.t0=t;LC.live=1;LC.used={};}
  if(t-LC.t0>=LAST_CALL_M)return false;
  const E=lcExits(s);if(!E.length&&t>LC.t0)return false;
  lcPush(s,E);return true;}
function lcPush(s,E){const LC=s.lastCall,t=mi(s),left=Math.max(0,LC.t0+LAST_CALL_M-t),lim=debtLimit(s),any=Object.keys(LC.used).length>0,ar=arTotal(s);
  const ch=E.map(e=>[e.t,'c80:lc:'+e.k]);if(any)ch.push(['Работать дальше — посмотрим через месяц','c80:lc:go']);ch.push(['Закрыть компанию','c80:lc:end']);
  s.pending.push({last80:1,kicker:'Кредиторы',own:1,title:'Кредиторы у ворот',deck:`Касса ${money(s.cash)} · терпят до ${money(-lim)}`,
    text:`Долг «${s.company}» поставщикам и рабочим — ${money(-s.cash)}: это на ${money(Math.max(0,-s.cash-lim))} больше, чем они готовы ждать.${typeof bustWhy80==='function'&&bustWhy80(s)?' Причина — '+bustWhy80(s)+'.':''}${ar>0?` Дилеры должны фирме ${money(ar)}.`:''} Завод ещё не описан: кредиторы дают ${left>0?fmtN(left)+' '+plural(left,'месяц','месяца','месяцев'):'последний шанс'}, если вы покажете, откуда возьмутся деньги.\nЧто делаем? Выходы можно сложить: после каждого решения экран покажет, что осталось.`,
    paper:false,choices:ch});}
function lcResolve80(s,key){const k=key.split(':').slice(2).join(':'),LC=s.lastCall||(s.lastCall={t0:mi(s),used:{},live:1});s.pending.shift();
  if(k==='end'){s.over=true;s.bust={t:mi(s),why:typeof bustWhy80==='function'?bustWhy80(s):''};s.pending.unshift({title:'Банкротство',deck:`Компания «${s.company}» закрыта`,text:`Долги превысили допустимый предел${s.bust.why?' — '+s.bust.why:''}. Кредиторы описали завод ${miDateIn(mi(s))}.`,paper:true,choices:[['Итоги','final']]});save();render();return true;}
  if(k==='go'){addLog(`Кредиторы ждут: до ${miDateTill(LC.t0+LAST_CALL_M).replace(/^до /,'')} касса должна подняться выше ${money(-debtLimit(s))}.`,'bad');save();render();return true;}
  LC.used[k]=1;
  if(k==='cut')leanOn80(s);
  else if(k==='stock'){const v=lcStockValue(s);let n=0;s.models.forEach(m=>{if(m.status==='prod'||m.status==='sale'){n+=m.stock||0;m.stock=0;}});s.cash+=v;addLog(`Склад продан перекупщикам со скидкой 40%: ${fmtN(n)} ${word82(n,'машин')} за ${money(v)}.`,'bad');}
  else if(k==='ar'){const A=arSale80(s);s.ar=[];s.loan=Math.max(0,(s.loan||0)-A.repay);s.cash+=A.cash;addLog(`Долги дилеров (${money(A.ar)}) проданы банку за ${money(A.v)}: ${A.repay>0?money(A.repay)+' ушло в погашение ссуды, выданной под эти долги, ':''}${money(A.cash)} — в кассу сегодня, а не через месяц-два.`,'bad');}
  else if(k==='share'){const sh=RESCUE_SH[s.diff||'normal']??0.3,need=rescueNeed(s),who=rescueWho(s);s.cash+=need;(s.partners=s.partners||[]).push({n:who,sh,t:mi(s)});s.rescueY=s.y;s.noRecall=mi(s)+12;s.rep=clamp(s.rep-5,0,100);
    addLog(`${who}: ${money(need)} в кассу за ${Math.round(sh*100)}% дела. Долю можно будет выкупить («Совладельцы»). Банк год не требует кредит назад.`,'bad');}
  else if(k==='hold'){const fee=Math.round(s.loan*0.02/100)*100;s.loan+=fee;s.noRecall=mi(s)+12;s.recall=null;addLog(`Ссуда продлена под залог завода: банк год не требует её назад. Комиссия ${money(fee)} прибавлена к долгу.`,'bad');}
  else if(/^leave:/.test(k)){const c=k.slice(6);try{leaveCountry(s,c);}catch(e){errNote(e,'уход с рынка');}}
  // выходы складываются: экран снова, пока касса ниже предела и выходы остались
  if(s.cash<-debtLimit(s)){lcPush(s,lcExits(s));}
  else{LC.live=0;addLog(`Кредиторы отступили: касса ${money(s.cash)} — в пределах того, что терпят поставщики и рабочие (${money(-debtLimit(s))}).`,'good');}
  save();render();return true;}
/* ---------- спасители — по стране и году (банки основаны: сверено по Википедии, см. журнал блока 3) ---------- */
function rescueWho(s){const c=s.country,y=s.y;
  if(c==='us')return 'Du Pont и J. P. Morgan';if(c==='fr')return 'Banque de Paris et des Pays-Bas';if(c==='de')return 'Deutsche Bank';if(c==='uk')return 'Barclays и Lloyds';
  const R=RESCUE_WHO[c];if(R){const hit=R.filter(x=>y>=x[0]&&(!x[2]||s.pioneer===x[2])).pop();if(hit)return hit[1];}
  return c==='it'?'Banca Commerciale Italiana':'Синдикат банков';}
const RESCUE_WHO={};   // заполняется в 13y2-rescue80.js — после сверки по источникам
{const r0=resolve;resolve=function(key){if(typeof key==='string'&&/^c80:/.test(key)){const s=G;
    if(/^c80:grow:/.test(key))return growResolve80(s,key);if(/^c80:lc:/.test(key))return lcResolve80(s,key);
    if(key==='c80:lean'){leanOn80(s);s.pending.shift();save();render();return;}
    if(/^c80:lossok:/.test(key)){const a=key.split(':');s.lossOk=s.lossOk||{};s.lossOk[a[2]+':'+a[3]]=1;s.pending.shift();save();render();return;}}
  return r0.apply(this,arguments);};}
/* ---------- цена в стране: следующая ступень и ступень, с которой убытка нет ---------- */
function pmkLab80(k){const L=PMK.find(x=>Math.abs(x[0]-k)<1e-6);return L?L[1]:(k>1?'+':'−')+Math.round(Math.abs(k-1)*100)+'%';}
function pmkNext80(s,c){const k0=pmkOf(s,c),n=PMK.map(x=>x[0]).filter(k=>k>k0+1e-6).sort((a,b)=>a-b)[0];return n||0;}
function pmkNoLoss80(s,md,c){if(c===s.country)return 0;const k0=pmkOf(s,c),was=s.pmk&&s.pmk[c];let hit=0;s.pmk=s.pmk||{};
  for(const k of PMK.map(x=>x[0]).filter(k=>k>k0+1e-6).sort((a,b)=>a-b)){s.pmk[c]=k;if(!lossIn(md,c,s)){hit=k;break;}}
  if(was===undefined)delete s.pmk[c];else s.pmk[c]=was;return hit;}
// из чего складывается минус в стране — словами, по настоящим числам
function lossWhy80(s,md,c){const W=[];if(c===s.country){W.push('цена ниже цены деталей');W.push(`доля дилера ${Math.round(dMargin(s)*100)}%`);return W.join(', ');}
  const d=typeof tariffOf==='function'?tariffOf(md,c,s):0;if(d>0.005)W.push(`пошлина ${Math.round(d*100)}% в цене для покупателя`);
  const sh=shipCostTo(s,c)*shipK(s,c)*shipW(md);if(sh>0.5)W.push(`доставка ${money(sh)}`);
  const IL=impOf(s,c),cut=(IL&&IL.cut)||0;W.push(`доля дилера${cut>0?' и импортёра':''} ${Math.round((dMargin(s)+cut)*100)}%`);return W.join(', ');}
// строка в «Выпуск и склад»: где автоплан не работает и что с этим сделать
function lossLineHTML(s,md){const O=md.lossIn;if(!O||!autoOf(md))return '';return Object.keys(O).filter(c=>!lossOk(s,md,c)&&lossIn(md,c,s)>0).map(c=>{const x=lossIn(md,c,s),home=c===s.country,up=home?0:pmkNoLoss80(s,md,c),w=inC(c);
    return `<div class="loss80"><p class="small bad" style="margin-top:4px">${home?'Дома':w} каждый «${esc(md.name)}» — минус ${money(x)} только на деталях, даже при выпуске по всему спросу и опытных рабочих: ${lossWhy80(s,md,c)}. Автоплан ${home?'его не делает':'туда не возит'}.</p>
      <div class="chips sm" style="margin-top:4px">${home?`<button class="chip" data-act="lossPrice" data-id="${md.id}">Поднять цену до ${money(lossPrice80(s,md))}</button>`:up?`<button class="chip" data-act="pmk" data-c="${c}" data-v="${up}">Цена ${lc80(w)}: ${pmkLab80(up)}</button>`:`<button class="chip" data-act="jump" data-to="market">Страна на «Рынке»</button>`}<button class="chip" data-act="lossOk" data-id="${md.id}" data-c="${c}">Всё равно ${home?'делать':'продавать'}</button></div></div>`;}).join('');}
// домашняя цена, с которой детали окупаются (с запасом в 5 %)
function lossPrice80(s,md){const mc=matNow80(md,s),roy=md.lic===1?LIC_ROY:0,p=mc*1.05/Math.max(0.05,1-dMargin(s)-roy);const st=p>2000?50:p>400?10:5;return Math.ceil(p/st)*st;}
// строка под списком моделей: автоплан держит выпуск в пределах денег
function cashNoteHTML(s){const L=s.last,C=L&&L.cashCut,t=mi(s),W=[];
  if((s.lean80||0)>t)W.push(`Выпуск — по окупаемости ${miDateTill(s.lean80)}: автоплан покупает детали только на деньги, которые уже пришли от дилеров. <button class="chip" data-act="leanOff">Снять</button>`);
  else if(C&&C.kb<1)W.push(`Автоплан сократил выпуск: на детали нужно ${money(C.need)}, а денег с поступлениями месяца и свободной ссудой — ${money(C.have)}. Глубже красной линии автоплан не идёт; свой план — кнопкой «Вручную».`);
  else if(C&&C.kg<1)W.push(`Автоплан растёт настолько, насколько хватает денег${C.jump?' (рост больше чем в полтора раза — только на свои, пока вы не решили иначе)':''}: на детали под весь спрос нужно ${money(C.need)}, есть ${money(C.have)}.`);
  if((s.growLoan||0)>t)W.push(`Рост — на ссуду ${miDateTill(s.growLoan)}. <button class="chip" data-act="growOff">Только на свои</button>`);
  else if(C&&C.kg<1&&C.jump&&!((s.lean80||0)>t)&&freeLoan80(s)>0)W.push(`Свободная ссуда банка — ${money(freeLoan80(s))}. <button class="chip" data-act="growOn">Расти на ссуду</button>`);
  return W.length?`<p class="small warn cash80" style="margin-top:8px">${W.join('</p><p class="small warn cash80" style="margin-top:4px">')}</p>`:'';}
// предупреждение банка: что делает минус
function debtWhy80(s,r){const L=r||s.last;if(!L)return '';const ar=arTotal(s),W=[];W.push(`В этом месяце на детали ушло ${money(L.mat||0)}, на зарплату — ${money(L.wage||0)}, а от дилеров пришло ${money(L.got||0)}`);
  if(ar>0)W.push(`дилеры ещё должны фирме ${money(ar)} — деньги придут через 1–2 месяца`);return W.join('; ')+'.'+(s.models.some(m=>autoOf(m))?' Детали закупает автоплан: по кнопке ниже он будет делать только то, что окупается.':'');}
// то же — одной строкой для свёрнутой карточки «Выпуск и склад»
function cashSumHTML(s,act){const W=[],C=s.last&&s.last.cashCut,cs={};act.forEach(md=>{if(md.lossIn&&autoOf(md))for(const c in md.lossIn)if(!lossOk(s,md,c)&&lossIn(md,c,s)>0)cs[c]=1;});
  const L=Object.keys(cs);if(L.length)W.push(`<span class="bad">автоплан не возит в убыток: ${L.map(c=>c===s.country?'дома':esc(COUNTRIES[c].name)).join(', ')}</span>`);
  if((s.lean80||0)>mi(s))W.push('<span class="warn">выпуск по окупаемости</span>');else if(C&&C.kb<1)W.push('<span class="bad">автоплан сократил выпуск: нет денег на детали</span>');else if(C&&C.kg<1)W.push('<span class="warn">рост — по деньгам</span>');
  return W.length?' · '+W.join(' · '):'';}
// карточка модели: цена дома ниже цены деталей — видно сразу после смены цены, не дожидаясь месяца
function lossHomeHTML(s,md){if(planFirm(s)||!autoOf(md)||lossOk(s,md,s.country))return '';const x=lossIn(md,s.country,s);if(!x)return '';
  return `<div class="loss80"><p class="small bad" style="margin-top:4px">При этой цене — минус ${money(x)} с каждой машины только на деталях (даже при выпуске по всему спросу и опытных рабочих): ${lossWhy80(s,md,s.country)}. Автоплан такую машину не делает.</p>
    <div class="chips sm" style="margin-top:4px"><button class="chip" data-act="lossPrice" data-id="${md.id}">Поднять цену до ${money(lossPrice80(s,md))}</button><button class="chip" data-act="lossOk" data-id="${md.id}" data-c="${s.country}">Всё равно делать</button></div></div>`;}
