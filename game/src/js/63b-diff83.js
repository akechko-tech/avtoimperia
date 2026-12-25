/* ================= 0.83: УРОВНИ СЛОЖНОСТИ — ПО ПРАВИЛАМ, А НЕ ПО НАДБАВКЕ (ТЗ 83.42) =================
   Замер ботом (сто игроков от новичка до мастера, Форд, США, с 1899 года, claude/stend-83.42.md): побед из ста — «Юный магнат» 100,
   «Лёгкая» 73, «Норма» 30, «Магнат» 10, «Историк» 2. До правки победить было нельзя нигде.
   • соперники не бывают сильнее настоящих (comp ≤ 1); уровень — насколько они отстают от своей истории;
   • вместо закрытия — внешнее управление кредиторов (GM 1910, Maxwell 1921, Studebaker 1933): лишние цеха проданы, часть долга списана,
     в кассе деньги на несколько месяцев и новую модель, взамен — доля дела; сколько раз — по уровню;
   • помощник сначала откладывает на смену модели, потом строит цеха;
   • на лёгких уровнях у помощника есть план года. */
// ---------- числа уровней ----------
{const O=JSON.parse(JSON.stringify(DIFFS)),SKIP=new Set(['helper','simple','cash','ar','race','drv','air'/* соперники на трассе и в небе — как были: их темп сверен с историей */]),mix=(A,B,t,k)=>{const D=DIFFS[k];for(const f in A)if(!SKIP.has(f)&&typeof A[f]==='number'&&typeof B[f]==='number')D[f]=Math.round((A[f]+(B[f]-A[f])*t)*1e4)/1e4;
    D.bot={iq:Math.round((A.bot.iq+(B.bot.iq-A.bot.iq)*t)*1e3)/1e3,bonus:Math.round((A.bot.bonus+(B.bot.bonus-A.bot.bonus)*t)*1e3)/1e3};};
  mix(O.kids,O.easy,0.62,'easy');mix(O.kids,O.easy,0.9,'normal');mix(O.easy,O.normal,0.1,'hard');mix(O.easy,O.normal,0.42,'hist');DIFF81.on={};}
// внешнее управление: сколько раз, доля кредиторам, сколько долга списывают, на сколько месяцев денег
const LV83={kids:{lives:99,sh:0.08,wr:0.95,m:6},easy:{lives:4,sh:0.12,wr:0.85,m:5},normal:{lives:2,sh:0.2,wr:0.7,m:4},hard:{lives:1,sh:0.25,wr:0.6,m:3},hist:{lives:1,sh:0.35,wr:0.5,m:3}};
// итог замера ботами — что обещать на экране уровня
const WIN83={kids:'побеждают почти все',easy:'из ста игроков побеждают около семидесяти',normal:'побеждает примерно каждый третий',hard:'побеждает один из десяти',hist:'из ста сильных и слабых игроков побеждают один-два'};
DIFFS.kids.desc='Для детей и новичков: помощник сам ведёт цены, дилеров, цеха и склад и предлагает план года; вы придумываете машины, улучшаете детали в КБ и гоняетесь';
DIFFS.easy.desc='Больше денег, соперники отстают от своей истории, кредит дёшев, цеха строятся быстро; помощник предлагает план года';
DIFFS.normal.desc='Соперники отвечают на ваши ходы, деньги приходят не сразу, кризисы бьют по должникам';
DIFFS.hard.desc='Меньше денег на старте, соперники ближе к своей истории, большая компания дороже в управлении';
DIFFS.hist.desc='Соперники почти как в жизни, ошибок почти не прощают: чтобы победить, надо сделать больше, чем настоящий Форд';
function lives83(k){const n=LV83[k].lives;return n>=99?'кредиторы спасают всегда':`кредиторы спасают ${n} ${plural(n,'раз','раза','раз')}`;}
for(const k in DIFFS)DIFFS[k].desc+=`. Победа: ${WIN83[k]}; ${lives83(k)}`;
// ---------- снятые модели не продаются ----------
function ghost83(s){for(const m of s.models||[])if(m.soldBy&&m.status!=='prod'&&m.status!=='sale')delete m.soldBy;}
// прежние партии: парк на дорогах — без «продаж» снятых моделей
function ghostFix83(s){if(!s||s.ghost83||!Array.isArray(s.models))return;s.ghost83=1;const t=mi(s),life=tabAt(CAR_LIFE,yf(s)),tl=tabAt(TRUCK_LIFE,yf(s));
  for(const m of s.models){if(!m.soldBy||m.status==='prod'||m.status==='sale')continue;const mo=isMoto(m),tr=isTruck(m),L=mo?96:12*(tr?tl:life),n=Math.max(0,m.offAt>0?t-m.offAt:(t-(m.launched||t))/2),k=L*(1-Math.exp(-n/L));let sum=0;
    for(const c in m.soldBy){const v=(m.soldBy[c]||0)*k;sum+=v;const F=mo?s.mfleet:tr?null:s.pfleet;if(F&&F[c]>0)F[c]=Math.max(F[c]*0.1,F[c]-v);}
    const g=tr?'truck':segOf(m);if(s.pfl&&s.pfl[g]>0){const L2=12*(g==='truck'?tl:life);s.pfl[g]=Math.max(s.pfl[g]*0.1,s.pfl[g]-sum/k*L2*(1-Math.exp(-n/L2))||0);}}
  ghost83(s);if(s.cafe&&s.y>=1978){let n=0,gal=0;s.models.forEach(md=>{const so=(md.status==='prod'||md.status==='sale')&&md.soldBy&&md.soldBy.us;if(!so||isTruck(md)||isMoto(md))return;n+=so*s.m;gal+=so*s.m/carMpg(md,s.y);});s.cafe={y:s.y,n,gal};}}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);if(s&&s.mode!=='racer'){const g0=G;try{G=s;ghostFix83(s);}catch(e){errQuiet(e);}finally{G=g0;}}return s;};}
{const f0=ACT.retire;ACT.retire=function(){const r=f0.apply(this,arguments);try{if(G)ghost83(G);}catch(e){errQuiet(e);}return r;};}
// ---------- штраф за расход топлива: зачёты на три года вперёд и назад (закон США 1980 года, Automobile Fuel Efficiency Act) ----------
const CAFE_Y83=3;
function cafeBill83(s,C){const std=cafeStd(C.y),mpg=C.n/C.gal;if(!std||!(C.n>0)||!(C.gal>0))return;const K=s.cafeK83=s.cafeK83||{cr:[],due:[]},tenths=Math.round((mpg-std)*10)*C.n;
  K.cr=K.cr.filter(x=>x.n>0&&C.y-x.y<=CAFE_Y83);const pay=y=>String(Math.round(y*10)/10).replace('.',',');
  if(tenths>0){let left=tenths;for(const d of K.due){const u=Math.min(left,d.n);d.n-=u;left-=u;}if(left>0)K.cr.push({y:C.y,n:left});}
  else if(tenths<0){let need=-tenths;for(const x of K.cr){const u=Math.min(need,x.n);x.n-=u;need-=u;}
    if(need>0){K.due.push({y:C.y,n:need});const eco=s.models.filter(m=>m.status==='prod'&&!isTruck(m)&&!isMoto(m)&&m.soldBy&&m.soldBy.us).sort((a,b)=>carMpg(b,s.y)-carMpg(a,s.y))[0];
      s.pending.push({own:1,kicker:'Нормы США',title:'Недобор по расходу топлива',deck:`${pay(mpg)} мили на галлон при норме ${pay(std)}`,text:`Легковые, проданные в США в ${C.y} году, в среднем проезжают ${pay(mpg)} мили на галлоне: норма — ${pay(std)}. Штраф — ${money(5*need)}, но платить его сейчас не нужно: закон даёт три года, чтобы закрыть недобор перевыполнением. Срок — январь ${C.y+CAFE_Y83+1} года.${eco?` Самая экономичная машина гаммы — «${eco.name}», ${pay(carMpg(eco,s.y))} мили: чем больше её доля, тем меньше штраф.`:''}`,choices:[['Понятно','norm:skip']]});}}
  let fine=0;const ys=[];K.due=K.due.filter(d=>{if(!(d.n>0))return false;if(C.y-d.y<CAFE_Y83)return true;fine+=Math.round(5*d.n);ys.push(d.y);return false;});
  if(fine>0){s.cash-=fine;s.pending.push({own:1,kicker:'Нормы США',title:`Штраф за расход топлива: ${money(fine)}`,deck:`Недобор ${ys.join(', ')} года не закрыт за три года`,text:`$5 за каждую десятую мили на каждую проданную машину. Экономичные модели в гамме поднимают среднее, а перевыполнение копится три года.`,choices:[['Понятно','norm:skip']]});addLog(`Штраф за расход топлива за ${ys.join(', ')} год — ${money(fine)}.`,'bad');}}
// ---------- внешнее управление вместо закрытия ----------
function mgrLives83(s){const L=LV83[s.diff||'normal']||LV83.normal;return Math.max(0,L.lives-(s.mgrN83||0));}
function mgrPlan83(s){const V=LV83[s.diff||'normal']||LV83.normal,L=s.last||{},act=s.models.filter(m=>m.status==='prod'),used=act.reduce((a,m)=>a+(m.lastSold||0)*complexity(m),0),kC=capEff(s)/Math.max(1,s.cap);
  const want=Math.max(4,Math.ceil(used*1.5/Math.max(0.1,kC))),cut=s.cap>want*1.2?1-Math.max(want/s.cap,0.4):0,cap=Math.max(3,Math.round(s.cap*(1-cut))),sale=(s.plantVal||0)*cut*0.5,loan=Math.round(Math.max(0,s.loan-sale)*(1-V.wr));
  const fixed=(L.wage||0)+(L.ovh||0)+(L.dlr||0)+(L.int||0)+(L.rd||0);let nm=0;const top=act.sort((a,b)=>(b.lastSold||0)-(a.lastSold||0))[0]||s.models[s.models.length-1];
  if(top)try{const p={...top,id:-83,status:'dev'};delete p.legend;delete p.tool83;delete p.adv83;nm=devCost(p,s)*1.4+toolingCost(p,s);}catch(e){errQuiet(e);}
  const cash=Math.max(12000*cpi(s),fixed*V.m+nm),ps=(s.partners||[]).reduce((a,p)=>a+(p.sh||0),0),sh=Math.max(0,Math.min(V.sh,0.75-ps));
  return {cut,cap,plant:Math.round((s.plantVal||0)*(1-cut)),loan,cash:Math.round(cash),sh:sh>0.01?sh:0,off:Math.max(0,Math.round(s.loan-sale-loan)),m:V.m};}
function mgrGo83(s){const P=mgrPlan83(s);s.mgrN83=(s.mgrN83||0)+1;delete s.mgrAsk83;s.over=false;s.bust=null;s.lastCall=null;s.recall=null;s.cap=P.cap;s.plantVal=P.plant;s.loan=P.loan;s.cash=P.cash;
  if(P.sh)(s.partners=s.partners||[]).push({n:'Управляющие кредиторов',sh:P.sh,t:mi(s)});s.noRecall=mi(s)+24;s.rescueY=s.y;s.rep=clamp((s.rep||50)-5,20,100);
  addLog(`Заводом управляют доверенные кредиторов: ${P.cut>0.02?`продана лишняя часть цехов (−${Math.round(P.cut*100)} %), `:''}${P.off>0?`списано ${money(P.off)} долга, `:''}в кассе ${money(P.cash)}.${P.sh?` Их доля — ${Math.round(P.sh*100)} %, её можно выкупить.`:''}`,'bad');}
function mgrCatch83(s){if(!s||!s.over||!s.bust||s.mode==='racer'||s.y>=END_Y||s.mgrNo83||mgrLives83(s)<=0)return false;
  const ev=(s.pending||[]).find(e=>(e.choices||[]).some(c=>c[1]==='final'))||{},P=mgrPlan83(s),n=mgrLives83(s);
  s.mgrAsk83={ev,bust:s.bust};s.over=false;s.pending=(s.pending||[]).filter(e=>!(e.choices||[]).some(c=>c[1]==='final'||/^c80:lc/.test(c[1])));
  s.pending.unshift({own:1,noArt:1,kicker:'Кредиторы',title:'Завод не закроют: управляющие кредиторов',deck:`«${s.company}» · долги выше предела${s.bust.why?' — '+s.bust.why:''}`,
    text:`Описывать завод кредиторам невыгодно: живая фирма вернёт больше. Они готовы поставить своих управляющих.\n• ${P.cut>0.02?`Лишние цеха — ${Math.round(P.cut*100)} % мощностей — продаются`:'Цеха остаются'}, ${P.off>0?`${money(P.off)} долга списывают`:'долг остаётся посильным'}.\n• В кассу дают ${money(P.cash)}: на ${fmtN(P.m)} ${plural(P.m,'месяц','месяца','месяцев')} работы и новую модель.\n• Взамен — ${P.sh?Math.round(P.sh*100)+' % дела':'ничего: свободных долей нет'}.\nТак было с General Motors в 1910 году, Maxwell в 1921-м и Studebaker в 1933-м.${n>=99?'':` На этом уровне кредиторы согласятся ещё ${fmtN(n)} ${plural(n,'раз','раза','раз')}.`}`,
    choices:[['Принять управляющих','mg83:yes'],['Закрыть компанию','mg83:no']]});return true;}
{const f0=step;step=function(){const s=G;if(s&&s.mode!=='racer'&&Array.isArray(s.models)){try{ghost83(s);if(s.mgrAsk83&&!(s.pending||[]).some(e=>(e.choices||[]).some(c=>c[1]==='mg83:yes')))mgrGo83(s);/* окно закрыли без ответа — фирма живёт под управлением */}catch(e){errNote(e,'внешнее управление');}}
  const r=f0.apply(this,arguments);try{if(G===s)mgrCatch83(s);}catch(e){errNote(e,'внешнее управление');}return r;};}
{const f0=resolve;resolve=function(key){const s=G;if(key==='mg83:yes'&&s){mgrGo83(s);}
  else if(key==='mg83:no'&&s&&s.mgrAsk83){const A=s.mgrAsk83;delete s.mgrAsk83;s.mgrNo83=1;s.over=true;s.bust=A.bust;if(A.ev&&A.ev.choices)s.pending.push(A.ev);}
  const r=f0.apply(this,arguments);try{if(s&&G===s&&!/^(final|restart)$/.test(key)&&mgrCatch83(s)){save();render();}}catch(e){errNote(e,'внешнее управление');}return r;};}
// ---------- сначала смена модели, потом цеха ----------
function fund83(s,n){const P=s.models.filter(m=>m.status==='prod'&&!m.racer);if(!P.length)return null;const old=mi(s)-Math.max(...P.map(m=>m.launched||0));if(old<18)return null;const m=P.sort((a,b)=>(b.lastSold||0)-(a.lastSold||0))[0];
  let c=0;try{c=devCost(m,s)*1.3+RETOOL_K*retoolTechK(s)*capUnitCost(s)*toolingUnits(m,s)*0.6;}catch(e){errQuiet(e);}return s.cash+Math.max(0,maxLoan(s)-s.loan)*0.5<c+n*capUnitCost(s)?{m,c}:null;}
{const f0=capOrder;capOrder=function(s,n,auto){if(auto&&s===G&&s.helper&&s.helper.on){try{const F=fund83(s,n);if(F){if(!(s.fundSay83>mi(s)-12)){s.fundSay83=mi(s);addLog(`Помощник отложил новый цех: сначала деньги на смену «${F.m.name}» — около ${money(Math.round(F.c/1000)*1000)}.`);}return false;}}catch(e){errQuiet(e);}}return f0.apply(this,arguments);};}
/* ---------- план года от помощника: «Юный магнат» и «Лёгкая» ----------
   Игрок квартал ничего не заказывает, а главной модели больше двух лет (на «Лёгкой» — трёх) — помощник готовит новинку; ряд из одного класса —
   второй класс; пустое место в бюро — проект. На «Юном» запускает сам, если денег хватает с запасом, иначе предлагает. */
function planOn83(s){return !!(s&&!s.over&&s.mode!=='racer'&&helperOn(s)&&(s.diff==='kids'||s.diff==='easy')&&!s.helper.noPlan83&&!(typeof planFirm==='function'&&planFirm(s))&&!(typeof airOnly==='function'&&airOnly(s)));}
const PLAN83_K=['middle','people','lux','truck','sport'];
function planPick83(s){const t=mi(s),act=s.models.filter(m=>m.status==='prod'&&!m.racer);const kids=s.diff==='kids',dv=s.models.filter(m=>m.status==='dev').length;if(dv>(kids&&s.cash>(((s.last||{}).rev)||0)*2?1:0))return null;
  const last=Math.max(0,...s.models.map(m=>m.launched||0));if(t-last<(kids?5:9)||t-(s.plan83T||-99)<3)return null;const gap=kids?21:36,pr=((s.hist&&s.hist.profit)||[]).slice(-6),avg=pr.length?pr.reduce((a,b)=>a+b,0)/pr.length:0;
  const by={};act.forEach(m=>{const k=designKind(m);if(!by[k]||(m.launched||0)>(by[k].launched||0))by[k]=m;});const main=act.slice().sort((a,b)=>(b.lastSold||0)*(b.price||0)-(a.lastSold||0)*(a.price||0))[0];
  const L=[];if(!main)L.push(s.y<1903?'middle':'people');else{const mk=designKind(main);if(t-(by[mk].launched||0)>=gap)L.push(mk);
    if(avg>0){for(const k in by)if(k!==mk&&t-(by[k].launched||0)>=gap*1.3)L.push(k);if(Object.keys(by).length<(kids?6:2)&&t-last>=(kids?5:12))(kids&&s.y>=1905?[...PLAN83_K,'van','mini']:PLAN83_K).filter(k=>!by[k]&&!(k==='truck'&&s.y<1905)&&!(k==='sport'&&s.y<1903)).slice(0,kids?3:2).forEach(k=>L.push(k));}}
  for(const k of L.filter(k=>!s.models.some(m=>m.status==='dev'&&designKind(m)===k)).slice(0,kids?4:3)){let d=null,v=0;try{d=autoDesign(k,s,null,{cap:true});v=d?designValue(d,s,designRoom(s,k)):0;}catch(e){errQuiet(e);}if(!d||!(v>0))continue;
    const m={...d,id:-84,status:'dev'},dc=devCost(d,s),mo=devMonths(d),tc=toolingCost({...m,price:0},s);return {k,d,dc,mo,tc,old:by[k]||null};}return null;}
function planGo83(s,P){const d=P.d,nm=(typeof brandNextName==='function'&&brandNextName(s))||('Тип '+s.nextId);if(noPay(s,devNeed(P.dc,P.mo)))return null;
  const m={id:s.nextId++,name:nm,e:d.e,g:d.g,c:d.c,k:d.k,b:d.b,t:d.t,w:d.w,eq:(d.eq||[]).slice(),paint:PAINTS[s.models.length%PAINTS.length].id,price:0,plan:'auto',status:'dev',devLeft:P.mo,devT:P.mo,launched:0,stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:0,fc:0,by83:1};
  devBegin(s,m,P.dc);try{if(typeof normFree==='function'&&s.y>=1961)normFree(s,m);}catch(e){errQuiet(e);}m.price=Math.round(refPrice(m,s)/10)*10;if(P.old)m.for83=P.old.id;s.models.push(m);addLog(`Помощник начал разработку «${nm}» (${money(P.dc)}, ${P.mo} мес.).`,'good');return m;}
function planMonth83(s){if(!planOn83(s))return;
  // новинка помощника вышла — прежняя модель того же класса через квартал уходит на распродажу
  for(const m of s.models)if(m.for83&&m.status==='prod'&&mi(s)-(m.launched||0)>=3){const o=s.models.find(x=>x.id===m.for83);delete m.for83;if(o&&o.status==='prod'&&(m.lastSold||0)>0)try{retire83(s,o);}catch(e){errQuiet(e);}}
  if(s.m%3!==0||!s.last)return;const kids=s.diff==='kids';
  if(kids&&rdActive(s).length<rdSlots(s)&&mi(s)-(s.planR83||-99)>=3){const pj=suggestProject(s);if(pj&&s.cash>rdCost(pj,s)*4&&rdBegin(s,pj)){addLog(`Помощник дал бюро работу: ${pj.name}.`);s.planR83=mi(s);}}
  if(s.planNo83>mi(s))return;const P=planPick83(s);if(!P)return;s.plan83T=mi(s);const need=P.dc+P.tc,rich=s.cash>need*2;
  if(kids&&rich){planGo83(s,P);return;}
  if(noPay(s,devNeed(P.dc,P.mo)))return;s.planP83=P;
  s.pending.push({own:1,noArt:1,kicker:'План года',title:'Помощник предлагает новую модель',deck:`${KIND_NAME[P.k]||'Новинка'} · ${money(P.dc)} и ${P.mo} мес.`,text:`${P.old?`«${P.old.name}» в серии с ${miDateFrom83(P.old.launched)}: покупатели смотрят на новинки соперников.`:'В этом классе у вас ещё нет машины.'} Проект готов: ${typeof specLine==='function'?specLine({...P.d,id:-84,status:'dev'},s).replace(/<[^>]+>/g,''):''} Разработка — ${money(P.dc)}, оснастка — ${money(P.tc)}.`,choices:[['Начать разработку','py83:go'],['Не сейчас','py83:no'],['Больше не предлагать','py83:off']]});}
function miDateFrom83(t){return String(1895+Math.floor((t||0)/12))+' года';}
function retire83(s,md){md.pfOff=md.pf6||0;md.offAt=mi(s);if(md.stock>0){md.salePrev=md.price;md.price=Math.max(20,Math.round(md.price*0.7/10)*10);md.status='sale';md.plan='auto';md.backlog=0;}else{md.status='off';md.backlog=0;delete md.soldBy;}addLog(`«${md.name}» снята с производства: её место заняла новинка.`);}
{const f0=helperMonth;helperMonth=function(s){const r=f0.apply(this,arguments);try{planMonth83(s);}catch(e){errNote(e,'план года');}return r;};}
{const f0=resolve;resolve=function(key){const M=/^py83:(go|no|off)$/.exec(key||'');if(M&&G){const s=G,P=s.planP83;delete s.planP83;if(M[1]==='go'&&P)planGo83(s,P);else if(M[1]==='no')s.planNo83=mi(s)+12;else s.helper.noPlan83=1;}return f0.apply(this,arguments);};}
