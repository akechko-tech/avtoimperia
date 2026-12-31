/* ===== 0.80, блок 3 (ТЗ 8.48, п. 4; 8.49, п. 1 и 7; решение 47 — развилка 6): ПЛАНОВАЯ ЭКОНОМИКА =====
   Слово автора 10 декабря (сценарий «Первый автозавод», Китай, 1956–1962): «Госзаказов пока ноль… Зачем Ferrari вызов на спор в
   гонках со мной? Чушь». Завод игрока жил как частная фирма: дилеры, банк, пари с Ferrari — и в марте 1962 года банк закрыл
   завод, который не был в убытке. Решение: «план и цену даёт государство, дилеров и банкротства нет; провал плана — выговор,
   повторный — снятие директора и конец партии».
   Кто: Китай 1953–1978 годов (первая пятилетка — 1953–1957; реформы объявлены в декабре 1978 года) и завод, ставший
   государственным (s.soviet), с плана 1931 года. Сверено по Википедии (en, страницы открыты 11–12 декабря 2026 года):
   «First five-year plan (China)», «Chinese economic reform», «FAW Group» (основан 15 июля 1953 года, станки и помощь — СССР),
   «Jiefang CA-30» (CA-10 — июль 1956 года, копия ЗИС-150), «Hongqi (marque)» (первый CA72 — 1 августа 1958 года, по образцу
   Chrysler 1955 года), «Great Leap Forward» (1958–1962), «Sino-Soviet split» (1960: СССР отозвал 1390 специалистов и разорвал
   600 договоров). Название министерства, которому подчинялся завод, на разрешённых сайтах не нашлось — в игре «министерство».
   Как устроено:
   • Покупатель — государство. Каждый январь (или с месяца старта) — план года по каждой модели в серии: сколько сдать и по какой
     цене (себестоимость плюс десятая часть — как у главка в 1920-х). Рынка, дилеров и своей цены у завода нет.
   • Денег завод не занимает: банка нет. Перерасход покрывает министерство — дотацией, она вычитается из премии.
   • Итог года: план выполнен — премия заводу (5 % стоимости плана), перевыполнен — ещё десятая часть сданного сверх плана;
     меньше девяти десятых — выговор; второй год подряд — директора снимают, партия окончена. Банкротства нет.
   • Пари с иностранными марками нет. Вместо них — задание министерства к сроку (новая машина) и соревнование заводов страны.
   • Выставки — только в своей стране. */
const PLAN_ECON={cn:[1953,1978]};
const PLAN_K=[[1931,0.85],[1933,0.9],[1938,0.92],[1946,0.9],[1951,0.92]];   // напряжённость плана: доля годовой мощности (та же мера, что у СССР 0.60)
const PLAN_LEAP={cn:[1958,1960]};   // «большой скачок»: план выше мощности, брака больше (величины — оценка, на проверку автору)
function planK80(s){let k=PLAN_K[0][1];PLAN_K.forEach(x=>{if(s.y>=x[0])k=x[1];});const L=PLAN_LEAP[s.country];if(L&&s.y>=L[0]&&s.y<=L[1])k=1.05;return k;}
function planLeap80(s){const L=s&&PLAN_LEAP[s.country];return !!(L&&s.plan80&&s.y>=L[0]&&s.y<=L[1]);}
function planEcon80(s){if(!s||!s.country||s.mode==='racer')return false;try{if(typeof airOnly==='function'&&airOnly(s))return false;}catch(_){return false;}
  if(s.soviet)return s.y>=1931;const P=PLAN_ECON[s.country];return !!P&&s.y>=P[0]&&s.y<=P[1]&&!s.emig;}
function planOn(s){return !!(s&&s.plan80&&planEcon80(s));}
function planWho80(s){if(s.soviet&&typeof suWho==='function'&&(s.country==='ru'||!s.soviet.c||s.soviet.c==='ru'))return suWho(s.y);return s.country==='cn'?'Первое министерство машиностроения'/* 0.80: по исследованию вне Википедии (claude/issledovanie-0.80-chatgpt.md, пачка 1, п. 3): 第一机械工业部 */:'Министерство';}
function planTo80(s){return s.country==='cn'?'транспортным управлениям, стройкам, армии, почте и селу':'наркоматам и ведомствам — по разнарядке';}
function planKind80(md){return isMoto(md)?'moto':isTruck(md)?'truck':'car';}
function planWeight80(md){const g=segOf(md);if(isMoto(md))return 2;if(typeof milOnly==='function'&&milOnly(md))return 1;if(isTruck(md))return 6;return g==='lux'?0.15:g==='sport'?0.1:2;}
function planPrice80(md,s){return Math.max(10,Math.round(unitCost(md,s)*1.1/10)*10);}
function planEnd80(y){return (y+1-1895)*12;}   // месяц, к которому план года закрыт (январь следующего)
function planOrders80(s,y){return (s.orders||[]).filter(o=>new RegExp('^planx?-'+y+'(-|$)').test(String(o.id)));}
function planIsOrder(o){return /^planx?-\d{4}/.test(String(o&&o.id));}
/* ---------- вход и выход ---------- */
function planEnter80(s){const home=s.country,debt=Math.round(s.loan||0),d0=dealerCount(s,home);s.plan80={t:mi(s),y:null,warn:0,res:{},sub:0,subY:0,d0};
  Object.keys(s.dealers||{}).forEach(c=>{s.dealers[c]=0;});s.dcap={};s.dAdd={};s.imp={};s.pmk={};s.loan=0;s.recall=null;s.lossOk={};s.lean80=0;
  if(!s.soviet){s.partners=[];s.investor=null;}
  s.models.forEach(m=>{if(m.status==='prod')m.plan='auto';});s.chal=null;s.revOffer=null;s.revPending=null;
  addLog(`Плановая экономика: покупатель у завода «${s.company}» один — государство. План и цену назначает ${planWho80(s).toLowerCase()}; дилеров нет, банковской ссуды нет${debt>0?` — долг ${money(debt)} принят государством`:''}. За директором — выполнение плана, качество, новые модели и цеха.`,'hist');}
function planLeave80(s){const P=s.plan80;s.plan80=null;if(!P)return;s.orders=(s.orders||[]).filter(o=>!planIsOrder(o));const home=s.country,n=Math.max(P.d0||0,6,Math.round((s.last&&((s.last.ordN||0)+(s.last.sold||0))||0)/8));
  s.dealers[home]=Math.max(dealerCount(s,home),n);
  pushEvent({kicker:'Реформа',own:1,noArt:1,loud:1,title:'Завод сам ищет покупателя',deck:`${s.y} год: план больше не закон`,text:`Задание министерства для «${s.company}» кончилось вместе с плановым распределением. Теперь машины нужно продавать самим: у завода ${fmtN(s.dealers[home])} ${pluralT(s.dealers[home],'торговая контора','торговые конторы','торговых контор')}, цену назначаете вы, а деньги на развитие даёт банк.`});}
/* ---------- раз в месяц, до расчёта спроса ---------- */
function planTick80(s){if(!planEcon80(s)){if(s.plan80)planLeave80(s);return false;}
  if(!s.plan80)planEnter80(s);const P=s.plan80;
  if(P.y!==s.y){if(P.y!=null)planJudge80(s,P.y);if(s.over)return true;P.y=s.y;P.subY=0;planYear80(s);}
  planFollow80(s);planTask80(s);return true;}
// план года: по каждой модели в серии — её доля мощности
function planYear80(s){const P=s.plan80,act=s.models.filter(m=>m.status==='prod');P.cur={y:s.y,items:[],val:0};
  if(!act.length){addLog(`${planWho80(s)} ждёт от «${s.company}» машину: в производстве ничего нет — плана на ${s.y} год не будет.`,'bad');return;}
  const wsh=typeof w2Share==='function'?(w2Share(s)||0):0;if(wsh>=0.99){P.cur.war=1;addLog(`План ${s.y} года: весь завод «${s.company}» работает на оборону — задание и есть военный заказ.`,'hist');return;}
  const months=12-s.m,first=!Object.keys(P.res||{}).length&&!P.planned,k=planK80(s)*(wsh>0?0.3:1)*(first?0.85:1),W=act.map(planWeight80),sw=W.reduce((a,b)=>a+b,0),cap=capEff(s)*months*k,due=planEnd80(s.y);
  P.planned=1;s.orders=s.orders||[];const who=`${planWho80(s)} (план ${s.y} года)`,L=[];
  const main=act.map((m,i)=>({m,w:W[i]})).sort((a,b)=>b.w-a.w||(b.m.lastSold||0)-(a.m.lastSold||0))[0].m;   // главная строка плана — под прежним именем «plan-год»
  act.forEach((md,i)=>{const cx=complexity(md)*(isMoto(md)?motoCxK(s):1);let n=cap*W[i]/sw/Math.max(0.1,cx);n=n>=50?Math.round(n/5)*5:Math.max(1,Math.round(n));
    const price=planPrice80(md,s),id=md===main?'plan-'+s.y:'plan-'+s.y+'-'+md.id;md.price=price;md.plan='auto';
    s.orders.push({id,md:md.id,n,left:n,price,due,who,start:mi(s)});P.cur.items.push({id,md:md.id,n,price,kind:planKind80(md)});P.cur.val+=n*price;L.push(`«${md.name}» — ${fmtN(n)} по ${money(price)}`);});
  addLog(`План ${s.y} года${months<12?` (до конца года, ${fmtN(months)} мес.)`:''}: ${L.join('; ')}. Получатели — по разнарядке: ${planTo80(s)}.${planLeap80(s)?' Задание выше проектной мощности: в стране «большой скачок».':''}`,'good');}
// сняли модель — задание переходит на преемницу того же рода; план сдан раньше срока — сверхплановое задание
function planFollow80(s){const P=s.plan80,C=P&&P.cur;if(!C||!C.items)return;
  planOrders80(s,C.y).forEach(o=>{if(o.left<=0)return;const md=s.models.find(m=>m.id===o.md);if(md&&md.status==='prod')return;
    const act=s.models.filter(m=>m.status==='prod'),same=md?act.filter(m=>planKind80(m)===planKind80(md)):act,nx=(same.length?same:act).slice().sort((a,b)=>(b.launched||0)-(a.launched||0))[0];if(!nx)return;
    o.md=nx.id;const it=C.items.find(x=>x.id===o.id);if(it)it.md=nx.id;addLog(`План ${C.y} года переходит на «${nx.name}»${md?`: «${md.name}» снята с производства`:''} — ${planWho80(s).toLowerCase()} засчитает и новую машину.`,'hist');});
  // новая модель пошла в серию посреди года — ей своя строка плана на оставшиеся месяцы
  s.models.filter(m=>m.status==='prod'&&!C.items.some(x=>x.md===m.id)&&!C.war).forEach(md=>{const months=12-s.m;if(months<2)return;const cx=complexity(md)*(isMoto(md)?motoCxK(s):1),sw=s.models.filter(m=>m.status==='prod').reduce((a,m)=>a+planWeight80(m),0);
    let n=capEff(s)*months*planK80(s)*planWeight80(md)/Math.max(0.1,sw)/Math.max(0.1,cx)*0.5;n=n>=50?Math.round(n/5)*5:Math.max(1,Math.round(n));const price=planPrice80(md,s),id='plan-'+C.y+'-'+md.id;md.price=price;md.plan='auto';
    s.orders.push({id,md:md.id,n,left:n,price,due:planEnd80(C.y),who:`${planWho80(s)} (план ${C.y} года)`,start:mi(s)});C.items.push({id,md:md.id,n,price,kind:planKind80(md),late:1});C.val+=n*price;
    addLog(`План ${C.y} года дополнен: «${md.name}» — ${fmtN(n)} по ${money(price)} до конца года.`,'good');});
  // сверх плана: строка плана закрыта, а до конца года больше двух месяцев — министерство берёт ещё десятую часть
  if(s.m<=9)C.items.forEach(it=>{if(it.x||it.late)return;const o=(s.orders||[]).find(q=>q.id===it.id);if(o)return;const md=s.models.find(m=>m.id===it.md);if(!md||md.status!=='prod')return;it.x=1;
    const n=Math.max(1,Math.round(it.n*0.1)),id='planx-'+C.y+'-'+it.md;s.orders.push({id,md:it.md,n,left:n,price:it.price,due:planEnd80(C.y),who:`${planWho80(s)} (сверх плана ${C.y} года)`,start:mi(s)});
    addLog(`План ${C.y} года по «${md.name}» выполнен досрочно. ${planWho80(s)} берёт сверх плана ещё ${fmtN(n)} — за перевыполнение заводу положена премия.`,'good');});}
// выполнение плана года: доля по стоимости; что сдано сверх плана
function planDone80(s,y){const P=s.plan80,C=P&&P.cur&&P.cur.y===y?P.cur:null;if(!C||!C.items||!C.items.length)return null;let val=0,done=0,n=0,dn=0,over=0;
  C.items.forEach(it=>{const o=(s.orders||[]).find(q=>q.id===it.id),d=o?it.n-Math.max(0,o.left):it.n;val+=it.n*it.price;done+=d*it.price;n+=it.n;dn+=d;});
  (s.orders||[]).forEach(o=>{if(new RegExp('^planx-'+y+'-').test(String(o.id)))over+=(o.n-Math.max(0,o.left))*o.price;});
  (C.xdone||[]).forEach(v=>{over+=v;});
  return {f:val>0?done/val:1,val,done,n,dn,over};}
function planJudge80(s,y){const P=s.plan80,R=planDone80(s,y),C=P.cur;
  // сверхплановые заказы, закрытые в течение года, уже ушли из списка — их стоимость записана при закрытии (planXDone)
  s.orders=(s.orders||[]).filter(o=>!new RegExp('^planx?-'+y+'(-|$)').test(String(o.id)));
  if(!R||(C&&C.war))return;P.res[y]={f:+R.f.toFixed(3),n:R.n,done:R.dn,sub:Math.round(P.subY||0)};if(s.soviet)(s.soviet.res=s.soviet.res||{})[y]={n:R.n,done:R.dn};const f=R.f,who=planWho80(s),sub=P.subY||0;
  if(s.suEvacY===y&&f<1){addLog(`План ${y} года пересмотрен: завод эвакуирован, выполнено ${Math.round(f*100)}% прежнего задания.`,'hist');return;}
  const comp=planCompete80(s,y,R);
  if(f>=0.999){const b0=Math.round((R.val*0.05+R.over*0.1)/100)*100,b=Math.max(0,b0-Math.round(sub));s.cash+=b;s.rep=clamp(s.rep+3,0,100);P.warn=0;
    pushEvent({kicker:'План',own:1,noArt:1,loud:1,title:`План ${y} года выполнен`,deck:`${fmtN(R.dn)} ${pluralT(R.dn,'машина','машины','машин')} из ${fmtN(R.n)}${R.over>0?' и сверх плана':''}`,
      text:`${who}: завод «${s.company}» задание выполнил${R.over>0?`, сверх плана сдано машин на ${money(R.over)}`:''}. Премия заводу — ${money(b0)}${sub>0?`; из неё вычтена дотация года (${money(sub)}), к выдаче — ${money(b)}`:''}. Директора хвалят в газете. Следующее задание будет таким же напряжённым.${comp?'\n'+comp:''}`});return;}
  if(f>=0.9){P.warn=0;addLog(`План ${y} года выполнен на ${Math.round(f*100)}%: без премии, но и без выговора.${sub>0?` Дотация министерства за год — ${money(sub)}.`:''}`);if(comp)addLog(comp);return;}
  P.warn=(P.warn||0)+1;s.rep=clamp(s.rep-3,0,100);
  if(P.warn>=2){s.over=true;s.suOver=1;s.planOver={y,f:+f.toFixed(3)};pushEvent({kicker:'План',own:1,noArt:1,sad:1,loud:1,title:'Директор снят с должности',deck:`План ${y} года — ${Math.round(f*100)}%, второй год подряд`,
    text:`Два года подряд завод «${s.company}» не дал и девяти десятых плана. ${who} снимает директора.\nПартия окончена.`,choices:[['Итоги','final']]});return;}
  pushEvent({kicker:'План',own:1,noArt:1,sad:1,loud:1,title:'Выговор директору',deck:`План ${y} года выполнен на ${Math.round(f*100)}%`,
    text:`${who} объявляет директору завода «${s.company}» выговор. Если и в этом году завод не даст хотя бы девяти десятых плана — директора снимут.${sub>0?`\nДотация министерства за год — ${money(sub)}.`:''}`});}
// сверхплановая строка закрыта — запомнить её стоимость (заказ уходит из списка сразу)
function planXDone(s,o){const P=s.plan80,C=P&&P.cur;if(!C||!/^planx-/.test(String(o.id)))return;(C.xdone=C.xdone||[]).push((o.n-Math.max(0,o.left))*o.price);}
/* ---------- деньги: банка нет, перерасход покрывает министерство ---------- */
function planCash80(s,r){const P=s.plan80;if(!P||!(s.cash<0))return 0;const d=Math.ceil(-s.cash/100)*100;s.cash+=d;P.sub=(P.sub||0)+d;P.subY=(P.subY||0)+d;if(r)r.planSub=d;
  if(mi(s)-(P.subSaid??-99)>=3){P.subSaid=mi(s);addLog(`Перерасход: ${planWho80(s).toLowerCase()} покрыло его дотацией ${money(d)}. Дотации года вычтут из премии за план.`,'bad');}return d;}
/* ---------- соревнование заводов страны ---------- */
function planRivals80(s,y){return (COMPS[s.country]||[]).filter(cp=>!cp.imp&&cp.since<=y&&(!cp.until||cp.until>=y)&&!(typeof pkIs==='function'&&pkIs(cp,s))&&!coMine88(s,cp.n)).slice(0,6);}
function planCompete80(s,y,R){const L=planRivals80(s,y);if(!L.length)return '';const mine=Math.min(1.2,R.f+(R.over>0&&R.val>0?R.over/R.val:0))-defectRate(s)*0.5;
  const T=L.map(cp=>({n:typeof compName==='function'?compName(cp,s):cp.n,v:0.9+(hashStr('plan|'+cp.n+'|'+y)%1000)/1000*0.18-0.03})).concat([{n:s.company,v:mine,me:1}]).sort((a,b)=>b.v-a.v),pl=T.findIndex(x=>x.me)+1;
  (s.plan80.comp=s.plan80.comp||{})[y]=pl;
  if(pl===1){const b=Math.round(R.val*0.02/100)*100;s.cash+=b;s.rep=clamp(s.rep+1,0,100);try{trophyAdd(s,{kind:'record',title:'Переходящее Красное знамя',sub:`«${s.company}», ${y}`,story:`Соревнование заводов ${y} года: первое место по выполнению плана и качеству.`,key:'plan|flag|'+y});}catch(e){errQuiet(e);}
    return `Соревнование заводов страны: «${s.company}» — первый (план и качество), переходящее Красное знамя и ${money(b)} в фонд завода. Следом — ${T.filter(x=>!x.me).slice(0,2).map(x=>x.n).join(' и ')}.`;}
  return `Соревнование заводов страны: «${s.company}» — на ${pl}-м месте из ${T.length}. Знамя — у завода ${T[0].n}.`;}
/* ---------- задание министерства к сроку ---------- */
function planTask80(s){const P=s.plan80;if(!P||s.over)return;const t=mi(s),T=P.task;
  if(T){const md=s.models.find(m=>m.legend===T.leg);
    if(md&&md.status==='prod'){const b=Math.round(Math.max(2000*cpi(s),((P.cur&&P.cur.val)||0)*0.03)/100)*100;s.cash+=b;s.rep=clamp(s.rep+2,0,100);P.task=null;(P.tasks=P.tasks||{})[T.leg]='ok';
      pushEvent({kicker:'Задание',own:1,noArt:1,loud:1,title:`Задание выполнено: «${md.name}»`,deck:`${planWho80(s)} · срок был — ${miDateTill(T.due)}`,text:`«${md.name}» пошла в серию раньше срока. Премия заводу — ${money(b)}; о заводе пишут газеты.`});return;}
    if(t>=T.due){P.task=null;(P.tasks=P.tasks||{})[T.leg]='late';s.rep=clamp(s.rep-3,0,100);
      pushEvent({kicker:'Задание',own:1,noArt:1,sad:1,loud:1,title:'Задание сорвано',deck:`«${T.name}» не готова к сроку`,text:`${planWho80(s)} ждало машину в срок — ${miDateTill(T.due)}. Директору завода «${s.company}» объявлен выговор по заданию. На план года он не влияет — но о нём помнят.`});}
    return;}
  if(s.pending.length||(P.taskWait||0)>t)return;let LL=[];try{LL=legendsOf(s)||[];}catch(e){errQuiet(e);}const L=LL.find(L=>!(P.tasks||{})[L.id]&&legendState(s,L)==='open'&&!s.models.some(m=>m.legend===L.id));if(!L)return;
  const due=t+legendDevMonths(L)+6;(P.tasks=P.tasks||{})[L.id]='asked';
  s.pending.push({kicker:'Задание',own:1,noArt:1,plan80task:{leg:L.id,name:L.name,due},title:`Задание министерства: «${L.name}»`,deck:`Срок — ${miDateTill(due)}`,
    text:`${planWho80(s)} поручает заводу «${s.company}» освоить новую машину — «${L.name}». ${L.t||''}\nСрок — ${miDateTill(due)}: ${fmtN(legendDevMonths(L))} мес. разработки и полгода запаса. Успеете — премия и слава; не успеете — выговор по заданию.\nРазработка начинается в «Моделях» → «Легенды».`,
    choices:[['Принять задание','plan80:task:yes'],['Просить отсрочку на год','plan80:task:later']]});}
{const r0=resolve;resolve=function(key){if(typeof key==='string'&&/^plan80:/.test(key)){const s=G,ev=s.pending[0],T=ev&&ev.plan80task,P=s.plan80;
    if(T&&P){if(key==='plan80:task:yes'){P.task={leg:T.leg,name:T.name,due:T.due};addLog(`Задание министерства принято: «${T.name}» — ${miDateTill(T.due)}.`,'good');}
      else{delete (P.tasks||{})[T.leg];P.taskWait=mi(s)+12;s.rep=clamp(s.rep-1,0,100);addLog(`Завод просит отсрочку по заданию «${T.name}»: министерство вернётся к нему через год.`);}}
    s.pending.shift();save();render();return;}
  return r0.apply(this,arguments);};}
/* ---------- события по истории ---------- */
const PLAN_EV=[
  {id:'cn-leap',c:'cn',y:1958,m:0,title:'«Большой скачок»',deck:'1958 год: догнать и перегнать',text:'Страна объявляет «большой скачок»: заводам поднимают задания выше проектной мощности, сроки сжимают. План «{co}» на ближайшие годы — напряжённее прежнего; торопливая работа даёт больше брака.'},
  {id:'cn-su60',c:'cn',y:1960,m:6,sad:1,title:'Советские специалисты уезжают',deck:'1960 год: 1390 инженеров и техников отозваны',text:'Москва отзывает из Китая своих специалистов — 1390 человек — и разрывает шестьсот договоров. Завод «{co}», построенный по советским чертежам, остаётся со своими инженерами: дальше — сами.'}];
function planEvents80(s){const P=s.plan80;if(!P||s.over)return;P.ev=P.ev||{};PLAN_EV.forEach(E=>{if(E.c!==s.country||P.ev[E.id]||s.y!==E.y||s.m!==E.m)return;P.ev[E.id]=1;
    pushEvent({kicker:COUNTRIES[s.country].name,own:1,noArt:1,loud:1,sad:E.sad,title:E.title,deck:E.deck,text:E.text.replace(/\{co\}/g,s.company)});});}
/* ---------- экран ---------- */
function planCardHTML(s){const P=s.plan80,C=P&&P.cur;if(!P)return '';const y=s.y,who=planWho80(s);
  if(!C||C.y!==y||!C.items||!C.items.length)return `<section class="card plan80"><span class="label">Плановая экономика</span><h2 style="margin-top:4px">План ${y} года</h2><p class="small muted" style="margin-top:6px">${C&&C.war?'Весь завод работает на оборону — задание и есть военный заказ.':`${who} ждёт от завода машину: поставьте модель в серию — и план придёт${s.m>0?' с нового года':''}.`}</p></section>`;
  const R=planDone80(s,y),mleft=12-s.m,passed=(mi(s)-Math.max(mi({y,m:0}),C.items.reduce((a,it)=>{const o=(s.orders||[]).find(q=>q.id===it.id);return Math.min(a,o?o.start:a);},1e9)))/Math.max(1,planEnd80(y)-Math.max(mi({y,m:0}),P.t)),need=clamp(passed,0,1);
  const rows=C.items.map(it=>{const md=s.models.find(m=>m.id===it.md),o=(s.orders||[]).find(q=>q.id===it.id),left=o?Math.max(0,o.left):0,done=it.n-left;
    return `<tr><td>${esc(md?md.name:'—')}<small>${money(it.price)} — цена государства</small></td><td class="n">${fmtN(it.n)}</td><td class="n">${fmtN(done)}</td><td class="n ${left>0&&mleft<=2?'warn':''}">${fmtN(left)}</td></tr>`;}).join('');
  const X=(s.orders||[]).filter(o=>new RegExp('^planx-'+y+'-').test(String(o.id))),xl=X.length?`<p class="small good" style="margin-top:6px">Сверх плана: ${X.map(o=>{const md=s.models.find(m=>m.id===o.md);return `«${esc(md?md.name:'')}» — сдано ${fmtN(o.n-o.left)} из ${fmtN(o.n)}`;}).join('; ')}.</p>`:'';
  const pct0=Math.round(R.f*100),lag=R.f<need-0.08;
  return `<section class="card plan80"><span class="label">Плановая экономика · ${esc(who)}</span><h2 style="margin-top:4px">План ${y} года: ${fmtN(R.n)} ${pluralT(R.n,'машина','машины','машин')} · сдано ${fmtN(R.dn)} · осталось ${fmtN(R.n-R.dn)}</h2>
    <div class="row small" style="margin-top:8px"><span class="${lag?'warn':'muted'}">Выполнено ${pct0}%${mleft<12?` · по графику к этому месяцу — ${Math.round(need*100)}%`:''}</span><span class="num">до конца года ${fmtN(mleft)} мес.</span></div><div class="bar" style="margin-top:4px"><i style="width:${Math.min(100,pct0)}%;background:var(--${lag?'warn':'brass'})"></i></div>
    <table class="pl" style="margin-top:8px"><tr><th>Модель</th><th class="n">План</th><th class="n">Сдано</th><th class="n">Осталось</th></tr>${rows}</table>${xl}
    <p class="small muted" style="margin-top:8px">Машины идут по разнарядке: ${planTo80(s)}. Дилеров, своей цены и банка у завода нет. План выполнен — премия (5% его стоимости), сверх плана — ещё; меньше девяти десятых — выговор, второй год подряд — директора снимают.${planLeap80(s)?' Сейчас «большой скачок»: задание выше проектной мощности, брака больше.':''}</p>
    ${P.warn?`<p class="small bad" style="margin-top:6px">У директора выговор за план ${y-1} года. Второй провал подряд — снятие с должности.</p>`:''}${P.subY>0?`<p class="small warn" style="margin-top:6px">Дотация министерства в этом году — ${money(P.subY)}: её вычтут из премии.</p>`:''}${P.task?`<p class="small" style="margin-top:6px">Задание министерства: «${esc(P.task.name)}» — ${miDateTill(P.task.due)}.</p>`:''}</section>`;}
function planNoteHTML(s){return `<section class="card plan80"><span class="label">Плановая экономика</span><p class="small" style="margin-top:6px">Рынка у завода нет: машины распределяет государство — ${planTo80(s)}. Дилеров не нанимают, цену назначает ${planWho80(s).toLowerCase()}. План года и его выполнение — на вкладке «Завод».</p></section>`;}
// на вкладках: «Завод» и «Модели» — план сверху; «Рынок» — пояснение
{const v0=vPlant;vPlant=function(){const h=v0.apply(this,arguments);return planOn(G)?planCardHTML(G)+h:h;};vPlant.orig=v0;}
{const v0=vMarket;vMarket=function(){const h=v0.apply(this,arguments);return planOn(G)?planNoteHTML(G)+h:h;};vMarket.orig=v0;}
{const v0=vModels;vModels=function(){const h=v0.apply(this,arguments);return planOn(G)?planCardHTML(G)+h:h;};vModels.orig=v0;}
/* ---------- советы: при плане — про план, а не про дилеров, цены и банк ---------- */
const PLAN_ADV_NO=/дилер|цен[ауые]\b|скидк|реклам|кредит|ссуд|банк|за границ|заграниц|вывоз|экспорт|импортёр|[Сс]нимите|покупател|рынок|рынк|марку|пари\b|вызов/;
{const a0=adviceList;adviceList=function(s){let T=a0.apply(this,arguments);if(!planOn(s))return T;T=T.filter(x=>x.tab!=='market'&&!PLAN_ADV_NO.test(String(x.text||'')));
    try{const R=planDone80(s,s.y),P=s.plan80,C=P.cur;if(R&&C&&C.items&&C.items.length){const need=clamp((mi(s)-Math.max(mi({y:s.y,m:0}),P.t))/Math.max(1,planEnd80(s.y)-Math.max(mi({y:s.y,m:0}),P.t)),0,1);
        if(R.f<need-0.08)T.push({p:95,icon:'📋',text:`План ${s.y} года: сдано ${Math.round(R.f*100)}%, по графику нужно ${Math.round(need*100)}%. Добавьте смену или рабочих, расширьте цеха — меньше девяти десятых плана значит выговор.`,btn:null,run:null,tab:'plant'});
        else if(R.f>=0.999&&s.m<=9)T.push({p:40,icon:'📋',text:`План ${s.y} года закрыт досрочно: всё, что сдадите сверх него, — к премии.`,btn:null,run:null,tab:'plant'});}}catch(e){errQuiet(e);}
    return T.sort((a,b)=>b.p-a.p);};adviceList.orig=a0;}
{const a0=advHTML;advHTML=function(s){return planOn(s)?'':a0.apply(this,arguments);};}
