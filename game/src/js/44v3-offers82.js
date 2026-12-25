/* ================= 0.82 (ТЗ 82.16): ЛЮБОЕ ПРЕДЛОЖЕНИЕ — РЕШЕНИЕ ПРЯМО В ОКНЕ =================
   Слово автора 17 декабря: «Когда делают предложение, хочется сразу принять решение, а не идти в раздел и искать кнопку».
   Спонсор, продажа узлов гоночной машины, продажа машины, пилота и команды, готовая формульная машина и рекордный образец раньше
   слали игрока во вкладку («Ответить — „Гонки“ → „Команда“»). Теперь в окне — всё для решения (что даёт, чего стоит, срок, что будет
   без ответа) и кнопки: «Принять · +$N», «Просить больше», «Отказать», «Подумать». «Подумать» — строка в «Делах» с теми же кнопками
   и сроком; срок вышел — отказ, строкой в журнале. Обход окон — claude/zhurnal-0.82.md.
   Одно описание на вид предложения: OF82[вид] = {get — предложение, build — окно, act — решение, sum — деньги, due — срок}. */
const OF82_MO=2;   // месяца на раздумье после месяца предложения
function of82Due(D){return (D&&D.t!=null?D.t:mi(G))+OF82_MO;}
function of82Date(t){return `${MONTHS_G[((t%12)+12)%12]} ${1895+Math.floor(t/12)} года`;}
function of82Lap(s,k,y){try{const rf=rkbRef80(y,true),a=rkbLap80(rf),b=rkbLap80({...rf,hp:rf.hp*(1+k)});return Math.max(0,a-b);}catch(e){errQuiet(e);return 0;}}
function of82Sec(v){return v>=0.05?`~${(Math.round(v*10)/10).toString().replace('.',',')} с`:'доли секунды';}
const OF82={
  spon:{get:s=>s.sponOff80,sum:D=>D.sum,no:D=>`${D.n}: предложение осталось без ответа — спонсор ушёл к другой команде.`,act:(s,v)=>sponAct80(s,v),who:D=>D.n,
    build:(s,D)=>{const y=D.y,st=(s.raceLog||[]).filter(r=>r.y===y-1&&r.cls!=='moto').length;return {kicker:'Команда',title:`${D.n} предлагает контракт`,deck:`${money(D.sum)} в год`,yes:`Подписать · +${money(D.sum)} в год`,
      text:`Что даёт: по ${money(Math.round(D.sum/12))} каждый месяц до конца ${y} года.\nУсловия: команда в цветах ${D.n}${D.title?', имя спонсора — в названии команды':''}, не меньше ${D.starts} ${word82(D.starts,'стартов','g')} за сезон. В ${y-1} году у вас было ${st} ${plural(st,'старт','старта','стартов')}${st>=D.starts?' — условие по силам':' — понадобится ехать чаще'}. Не выполните — в январе спонсор уйдёт, но полученное не вернёт.`,
      lost:'спонсор уйдёт к другой команде'};}},
  rkb:{get:s=>s.rkbOf80,sum:D=>D.price,no:D=>`${D.who}: предложение о покупке узла осталось без ответа — команда нашла другого поставщика.`,act:(s,v)=>rkbSellAct80(s,v),who:D=>D.who,
    build:(s,D)=>{const car=formulaCar(s),lv=car?rkbLv80(car,D.u):0,k=D.u==='e'?Math.min(0.06,RKB_SELL_K80.e+0.005*lv):RKB_SELL_K80[D.u]||0.005,sec=of82Lap(s,k,D.y);return {kicker:'Гоночное КБ',title:`${D.who} просит продать ${rkbAcc80(D.u)} вашей гоночной машины`,deck:`На сезон ${D.y} — ${money(D.price)}`,yes:`Продать · +${money(D.price)}`,sub:'formula',
      text:`Что даёт: ${money(D.price)} в кассу сразу за партию узлов и запасные части на сезон ${D.y}.\nЧего стоит: с вашими узлами ${D.who} поедет быстрее на ${of82Sec(sec)} на пятикилометровом круге — весь сезон.`,lost:'команда найдёт другого поставщика'};}},
  car:{get:s=>s.rdeal80&&s.rdeal80.k==='car'?s.rdeal80:null,sum:D=>D.price,no:D=>`${D.who}: предложение купить гоночную машину осталось без ответа.`,act:(s,v)=>rdealAct80(s,v),who:D=>D.who,
    build:(s,D)=>({kicker:'Команда',title:`${D.who} хочет купить вашу гоночную машину`,deck:money(D.price),yes:`Продать · +${money(D.price)}`,text:`Что даёт: ${money(D.price)} в кассу сразу. Ваша команда остаётся с машиной — частнику строят вторую.\nЧего стоит: ваша машина — у соперников на старте: в формульных гонках ${s.y} года поле быстрее примерно на 1 %.`,lost:'покупатель найдёт другую машину'})},
  drv:{get:s=>s.rdeal80&&s.rdeal80.k==='drv'?s.rdeal80:null,sum:D=>D.price,no:D=>`${D.who}: отступные за пилота остались без ответа.`,act:(s,v)=>rdealAct80(s,v),who:D=>D.who,
    build:(s,D)=>{const d=DRIVERS.find(x=>x.id===D.id)||{n:'пилот',sk:0},L=(s.raceLog||[]).filter(r=>r.y>=s.y-1&&(r.drv===d.n||r.drvId===d.id)),w=L.filter(r=>r.place===1).length,rest=(s.drivers||[]).filter(id=>id!==D.id).map(id=>DRIVERS.find(x=>x.id===id)).filter(Boolean).sort((a,b)=>b.sk-a.sk)[0];
      return {kicker:'Команда',title:`${D.who} предлагает отступные за пилота`,deck:`${d.n} — ${money(D.price)}`,yes:`Отпустить · +${money(D.price)}`,text:`${d.n}: мастерство ${Math.round((d.sk||0)*100)}${w?`, побед за два года — ${w}`:''}. Обходится вам в ${money(drvYear83(d,s))} за год: контракт на сезон — ${money(driverFee(d,s))} и по ${money(driverSalary(d,s))} в месяц.\nЧто даёт: ${money(D.price)} в кассу сразу.\nЧего стоит: пилот уходит к сопернику. ${rest?`Лучшим в команде останется ${rest.n} (мастерство ${Math.round(rest.sk*100)}).`:'Других пилотов в команде нет — понадобится нанять нового.'}`,lost:'пилот останется у вас'};}},
  team:{get:s=>s.rdeal80&&s.rdeal80.k==='team'?s.rdeal80:null,sum:D=>D.price,no:D=>`${D.who}: предложение купить команду осталось без ответа.`,act:(s,v)=>rdealAct80(s,v),who:D=>D.who,
    build:(s,D)=>({kicker:'Команда',title:`${D.who} хочет купить вашу команду в «Формуле-1»`,deck:money(D.price),yes:`Продать команду · +${money(D.price)}`,text:`Что даёт: ${money(D.price)} в кассу сразу.\nЧего стоит: формульная машина, люди и заявка на сезон ${s.y} года переходят к покупателю. Чтобы вернуться в «Формулу-1», машину придётся строить заново.`,lost:'команда останется вашей'})},
};
// окно по текущему предложению; hag — торговались
function of82Ev(s,kind){const K=OF82[kind],D=K&&K.get(s);if(!D)return null;if(D.t==null)D.t=mi(s);const B=K.build(s,D),due=of82Due(D);
  return {title:B.title,deck:B.deck,kicker:B.kicker,own:1,loud:1,of82:kind,text:`${B.text}\nОтвет — до конца ${of82Date(due)}. Без ответа ${B.lost}.`,
    choices:[[B.yes,`of82:${kind}:ok`],...(D.haggled?[]:[['Просить на 15 % больше',`of82:${kind}:more`]]),['Отказать',`of82:${kind}:no`],['Подумать',`of82:${kind}:wait`]]};}
// новое предложение: окно. Отдел на помощнике решает мелочи сам (44x-rhelper80.js) — окна о них нет
function offer82(s,kind){if(typeof rhOn80==='function'&&rhOn80(s,'car')&&(kind==='spon'||kind==='car'))return;const ev=of82Ev(s,kind);if(!ev)return;pushEvent(ev);const P=s.pending[s.pending.length-1];if(P&&P.title===ev.title)P.of82=kind;}
function of82Open(s,kind){const ev=of82Ev(s,kind);if(!ev)return;s.pending.unshift({img:'',imgCap:'',carId:null,airId:null,paper:false,...ev});}
function of82Drop(s,kind){s.offers=(s.offers||[]).filter(p=>p.of82!==kind);s.pending=(s.pending||[]).filter(p=>p.of82!==kind);}
// решение: из окна или из строки «Дел»
function of82Do(s,kind,v){const K=OF82[kind],D=K&&K.get(s);if(!D){of82Drop(s,kind);return;}
  if(v==='wait'){of82Drop(s,kind);const ev=of82Ev(s,kind);if(ev){offerAdd(s,ev);pendingToasts.pop();toast(`Отложено: ответ — до конца ${of82Date(of82Due(D))}, в «Делах»`);}return;}
  if(v==='more'){of82Drop(s,kind);if(kind==='spon'){const n=D.n;K.act(s,'more');if(K.get(s))of82Open(s,kind);else addLog(`${n} не согласился прибавить и ушёл к другой команде.`,'bad');return;}
    if(Math.random()<0.45){D.price=Math.round(D.price*1.15/100)*100;D.haggled=1;toast(`${K.who(D)}: согласны — ${money(D.price)}`);of82Open(s,kind);}
    else{K.act(s,'no');toast(`${K.who(D)}: столько не заплатим`);}return;}
  of82Drop(s,kind);K.act(s,v);if(kind==='spon'&&v==='no')addLog(`Отказ: ${D.n}.`,'');}
// срок вышел — отказ по умолчанию; решено в карточке вкладки или помощником — окна и строки больше нет
function of82Tick(s){for(const k in OF82){const K=OF82[k],D=K.get(s);if(!D){if((s.offers||[]).some(p=>p.of82===k)||(s.pending||[]).some(p=>p.of82===k))of82Drop(s,k);continue;}
    if(D.t==null)D.t=mi(s);if(mi(s)>of82Due(D)){addLog(K.no(D),'');of82Drop(s,k);if(k==='spon')s.sponOff80=null;else if(k==='rkb')s.rkbOf80=null;else s.rdeal80=null;}}}
{const f0=offersExpire;offersExpire=function(s){const L=(s.offers||[]).filter(p=>p.of82);if(!L.length)return f0.apply(this,arguments);s.offers=(s.offers||[]).filter(p=>!p.of82);const r=f0.apply(this,arguments);s.offers=(s.offers||[]).concat(L);return r;};}
{const f0=step;step=function(){const s=G;if(s&&!s.over&&!arguments.length)try{of82Pre(s);}catch(e){errQuiet(e);}const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length)of82Tick(s);}catch(e){errQuiet(e);}return r;};}
// прежние партии: предложение ждало во вкладке без окна — пусть лежит в «Делах» со сроком
function of82Pre(s){for(const k in OF82){const D=OF82[k].get(s);if(D&&D.t==null)D.t=mi(s);}}
{const f0=resolve;resolve=function(key){const m=typeof key==='string'&&/^of82:(\w+):(\w+)$/.exec(key);if(!m)return f0.apply(this,arguments);const s=G,ev=s.pending[0];if(ev&&(ev.choices||[]).some(c=>c[1]===key))s.pending.shift();
    if(m[1]==='rec')of82Rec(s,m[2]);else if(m[1]==='form')of82Form(s,m[2]);else of82Do(s,m[1],m[2]);save();render();try{flushToasts();}catch(e){errQuiet(e);}};}

/* ---------- «Дела»: строка с теми же кнопками ---------- */
{const f0=offerAdvice;offerAdvice=function(s,add){const L=s.offers||[],all=L.slice();s.offers=L.filter(p=>!p.of82);try{f0.apply(this,arguments);}finally{s.offers=all;}
    all.filter(p=>p.of82).forEach(P=>{const D=OF82[P.of82]&&OF82[P.of82].get(s);if(!D)return;const run=()=>{of82Drop(s,P.of82);of82Open(s,P.of82);render();};run.of82=P.of82;
      add(97,'✉',`${P.title}${P.deck?' — '+(P.of82==='spon'||P.of82==='rkb'?of82Ev(s,P.of82).deck:P.deck):''}. Ответ — до конца ${of82Date(of82Due(D))}.`,'Открыть',run);});};}
{const f0=advisorCard;advisorCard=function(){let h=f0.apply(this,arguments);try{if(typeof h==='string'&&/data-act="tip"/.test(h)&&typeof TIPS!=='undefined')h=h.replace(/<button class="btn sm primary" data-act="tip" data-k="(\d+)">Открыть<\/button>/g,(m,i)=>{const t=TIPS[+i],k=t&&t.run&&t.run.of82;if(!k)return m;const D=OF82[k].get(G);if(!D)return m;
      return `<span class="of82-b"><button class="btn sm primary" data-act="of82" data-k="${k}" data-v="ok">Принять · +${money(OF82[k].sum(D))}</button><button class="btn sm" data-act="of82" data-k="${k}" data-v="no">Отказать</button><button class="linkbtn small" data-act="tip" data-k="${i}">условия</button></span>`;});}catch(e){errQuiet(e);}return h;};}
/* ---------- готовый рекордный образец и новая формула: действие — из окна ---------- */
function of82Rec(s,v){const k='lsr';if(v==='tab'){tab='race';setTimeout(()=>{const e=document.getElementById('sec-records')||document.getElementById('sec-rec');if(e)e.scrollIntoView();},80);return;}if(v!=='go')return;
  if(!recTryNow(s,k)){const w=recWait(s,k);toast(w?`Попытка — через ${w} мес.`:noPay(s,recFee(s,k))?'Не хватает денег на попытку':'Сейчас попытку объявить нельзя');}}
function of82Form(s,v){const F=formulaAt(s.y);if(v==='go'&&F){if(formStart(s,F.id))addLog(`КБ начало формульную машину под формулу ${F.y} года.`,'good');else{const P=formPreview(s,F.id);toast(P&&P.why?P.why.charAt(0).toUpperCase()+P.why.slice(1):'Проект не начат');}}}
