/* ================= 0.83: ОСНАСТКА — СКОЛЬКО ОБЕЩАЛИ, СТОЛЬКО И СПИСАЛИ (ТЗ 83.40) =================
   Было: в миг запуска новой модели приписывался выпуск самой массовой модели (0.21, нужен только себестоимости), а оснастка с 0.80
   считалась от выпуска — внедорожник, которого купят единицы, «переоснащал» завод под 28 тысяч машин: $659 млн вместо $69 700.
   Стало: • число из конструктора записывается в модель в день заказа и списывается при запуске с поправкой на цены;
   • у моделей без обещания (по истории, из прежних партий) — честный расчёт по прогнозу сбыта, до приписанного выпуска;
   • крупная оснастка — с вопросом: запустить, меньшая серия, отложить, отменить; автоход останавливается;
   • прежние партии: лишнее списание возвращается один раз — сначала в долг, остаток в кассу. */
// выпуск, под который считается программа: у только что запущенной модели — прогноз, а не приписанный выпуск
{const f0=progVol80;progVol80=function(md,s){if(md&&md.status==='prod'&&md.adv83!=null&&mi(s)-md.adv83<12)return Math.max(md.lastSold||0,f0({...md,status:'dev'},s));return f0.apply(this,arguments);};}
// обещание — в день заказа
{const f0=devBegin;devBegin=function(s,m){try{m.tool83={c:toolingCost(m,s),p:cpi(s),t:mi(s)};}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// полная оснастка: обещание с поправкой на цены или честный расчёт
function tool83Full(s,md){const T=md.tool83;if(T&&T.c>0)return Math.max(0,Math.round(T.c*cpi(s)/(T.p||cpi(s))/100)*100);return toolingCost(md.status==='dev'?md:{...md,status:'dev'},s);}
// к оплате сейчас: малая серия — доля оснастки
function tool83Due(s,md){const c=tool83Full(s,md),S=md.ser83;return S&&S.k<1?Math.max(Math.min(c,toolingBase(md,s)),Math.round(c*S.k/100)*100):c;}
function tool83Vol(s,md){let v=0;try{v=progVol80(md.status==='dev'?md:{...md,status:'dev'},s);}catch(e){errQuiet(e);}return Math.max(1,Math.round(v));}
function tool83Txt(L){const T=(L&&L.toolN83)||[];return T.length?T.map(x=>`«${x[0]}» — ${money(x[1])}`).join(', '):'штампы и станки под новую модель';}
// ---------- малая серия ----------
function ser83Cap(md,want,ord){const S=md.ser83;return S&&S.n>0&&md.status==='prod'?Math.min(want,Math.max(S.n,ord)):want;}
function ser83More(s,md){const S=md.ser83;if(!S||!(S.k<1))return 0;return Math.max(0,Math.round((tool83Full(s,md)*(1-S.k))/100)*100);}
function ser83Line(md,s){const S=md.ser83;if(!S||md.status!=='prod')return '';const c=ser83More(s,md);
  return `<div class="row" style="margin-top:8px;gap:8px"><p class="small" style="flex:1">Малая серия: оснастка — до ${fmtN(S.n)} в месяц${(md.lastDem||0)>S.n?`, а спрос — ${fmtD(md.lastDem)}`:''}.</p><button class="btn sm" data-act="ser83" data-id="${md.id}" ${noPay(s,c)?'disabled':''} ${crAttr(s,c)}>Большая серия · ${money(c)}</button></div>`;}
ACT.ser83=d=>{const s=G,md=s.models.find(m=>String(m.id)===String(d.id));if(!md||!md.ser83)return;const c=ser83More(s,md);if(noPay(s,c))return;s.cash-=c;if(s.last){s.last.tool83x=(s.last.tool83x||0)+c;}delete md.ser83;addLog(`«${md.name}»: оснастка для большой серии — ${money(c)}.`,'good');save();render();};
// ---------- вопрос перед запуском ----------
function tool83Need(s,md){const c=tool83Due(s,md),cash=Math.max(0,s.cash);if(c>cash)return true;return c>cash*0.1&&c>toolingBase(md,s)*1.5;}
function tool83Ask(s,md){const c=tool83Due(s,md),V=tool83Vol(s,md),uc=unitCost({...md,status:'prod',vol:V,launched:mi(s)},s),net=(md.price||refPrice(md,s))*(1-dMargin(s)),base=toolingBase(md,s),cash=Math.max(0,s.cash);
  const cx=Math.max(0.1,complexity(md)*(isMoto(md)&&typeof motoCxK==='function'?motoCxK(s):1)),cap=Math.max(1,Math.floor((typeof capEff==='function'?capEff(s):s.cap||1)/cx)),n=Math.min(V,cap);
  let k=c>base*1.5?clamp(Math.max(cash*0.1,base)/c,0.1,0.5):1;const n2=Math.max(1,Math.round(n*k)),c2=Math.max(Math.min(c,base),Math.round(c*k/100)*100);
  const W=[];if(net<uc)W.push(`При цене ${money(md.price)} после доли дилера остаётся ${money(net)}, а себестоимость — ${money(uc)}: каждая машина — в убыток.`);if(c>cash)W.push(`В кассе ${money(s.cash)}: недостающее придётся занять у банка.`);
  const ch=[[`Запустить · ${money(c)}`,`tl83:go:${md.id}`]];if(k<1&&n2<n)ch.push([`Меньшая серия, до ${fmtN(n2)} в месяц · ${money(c2)}`,`tl83:small:${md.id}:${n2}:${Math.round(k*1000)}`]);
  ch.push(['Отложить на три месяца',`tl83:wait:${md.id}`],['Отменить модель',`tl83:off:${md.id}`]);
  return {own:1,noArt:1,kicker:'Запуск в серию',title:`Запустить «${md.name}»?`,deck:`Оснастка ${money(c)}, прогноз сбыта — ${fmtN(V)} в месяц`,
    text:`Разработка закончена. Штампы, станки и переналадка цеха под ${fmtN(n)} ${carsWord(n)} в месяц обойдутся в ${money(c)}. ${W.join(' ')}`.trim(),choices:ch,tl83:md.id};}
{const f0=step;step=function(){const s=G;
  if(s&&s.mode!=='racer'&&!s.over&&!(s.pending||[]).length&&Array.isArray(s.models)){try{
    for(const md of s.models){if(md.status!=='dev'||md.devLeft!==1||md.ask83===1||!tool83Need(s,md))continue;md.ask83=1;s.pending.push(tool83Ask(s,md));}
    if(s.pending.length){save();render();return false;}}catch(e){errNote(e,'вопрос об оснастке');}}
  return f0.apply(this,arguments);};}
{const f0=resolve;resolve=function(key){const M=/^tl83:(go|small|wait|off):(\d+)(?::(\d+):(\d+))?$/.exec(key||'');
  if(M){const s=G,md=s.models.find(m=>m.id===+M[2]);if(md&&md.status==='dev'){
      if(M[1]==='small')md.ser83={n:+M[3],k:+M[4]/1000};
      else if(M[1]==='wait'){md.devLeft=4;delete md.ask83;addLog(`Запуск «${md.name}» отложен на три месяца.`);}
      else if(M[1]==='off')devCancel80(s,md.id);}}
  return f0.apply(this,arguments);};}
// ---------- прежние партии: возврат лишнего ----------
function tool83Fix(s){if(!s||s.toolFix83||!Array.isArray(s.models)||!Array.isArray(s.log))return 0;s.toolFix83=1;let sum=0;const L=[];
  for(const l of s.log){const M=/^Модель «(.+)» пошла в серию\. Оснастка обошлась в \$([\d\s\u00a0\u202f]+)/.exec(l.text||'');if(!M)continue;const c=+M[2].replace(/[^\d]/g,''),md=s.models.filter(m=>m.name===M[1]&&!m.legend).pop();if(!md||!(c>0))continue;
    let ok=0;try{ok=Math.max(toolingBase(md,s),tool83Honest(s,md));}catch(e){errQuiet(e);continue;}
    if(c>ok*2&&c-ok>1000*cpi(s)){sum+=c-ok;L.push([md,c,ok]);const i=(s.hist&&s.hist.profit||[]).length-1-(mi(s)-1-(md.launched||0));if(s.hist&&s.hist.profit&&i>=0&&i<s.hist.profit.length)s.hist.profit[i]+=c-ok;
      if(s.last&&s.last.tool>=c*0.99&&(md.launched||0)===mi(s)-1){s.last.tool-=c-ok;s.last.profit+=c-ok;}}}
  if(!(sum>0))return 0;const d=Math.min(s.loan||0,sum);s.loan-=d;s.cash+=sum-d;
  addLog(`Бухгалтерия нашла ошибку: за оснастку ${L.map(x=>'«'+x[0].name+'»').join(', ')} списано ${money(L.reduce((a,x)=>a+x[1],0))} вместо ${money(L.reduce((a,x)=>a+x[2],0))}. Возвращено ${money(sum)}${d>0?`, из них ${money(d)} — в погашение кредита`:''}.`,'good');
  (s.pending=s.pending||[]).push({own:1,noArt:1,kicker:'Бухгалтерия',title:`Нашли ошибку: возвращаем ${money(sum)}`,deck:L.map(x=>`«${x[0].name}»`).join(', '),text:`За оснастку списали больше, чем обещал конструктор. ${L.map(x=>`«${x[0].name}»: ${money(x[1])} вместо ${money(x[2])}.`).join(' ')} ${d>0?`${money(d)} ушло в погашение кредита${sum-d>0?`, ${money(sum-d)} — в кассу`:''}.`:'Деньги — в кассе.'}`,choices:[['Понятно','tl83ok']]});return sum;}
// честный расчёт задним числом: выпуск — прогноз или, если модель пошла, её настоящий сбыт
function tool83Honest(s,md){const real=md.status==='prod'?Math.max(md.lastSold||0,md.lastDem||0):0,age=Math.max(1,mi(s)-(md.launched||0)),avg=(md.totalSold||0)/age;let v=0;try{v=progVol80({...md,status:'dev'},s);}catch(e){errQuiet(e);}
  v=Math.max(v,real,avg);const cx=complexity(md)*(isMoto(md)&&typeof motoCxK==='function'?motoCxK(s):1),u=Math.min(v*cx,Math.max(1,capEff(s)));return Math.round(RETOOL_K*retoolTechK(s)*capUnitCost(s)*u*retoolNovelty(md,s)/100)*100;}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);if(s&&s.mode!=='racer'&&!s.over){const g0=G;try{G=s;tool83Fix(s);}catch(e){errQuiet(e);}finally{G=g0;}}return s;};}
