/* ===== 0.80, блок 3 (ТЗ 8.34): не хватает денег — оплатить кредитом прямо с кнопки =====
   Решение автора 9 декабря: «Если не хватает наличных на что-то, здесь же оплачивать за счёт кредита, этой же кнопкой, но с
   предупреждением, что это за счёт кредита. Иначе мне выходить, идти в банк, потом обратно — и всё заново».
   • Одна общая проверка для всех трат: canPay(s, цена) — хватает кассы или кассы вместе со свободной ссудой банка.
     Все проверки «s.cash < цена» на кнопках и в действиях игрока переведены на неё (noPay — обратная).
   • Кнопка, которой нужен кредит, говорит об этом сама: «из них $X в кредит», под ней — ставка, проценты в месяц, долг после
     покупки и остаток лимита. Крупная сумма (больше четверти лимита) — второе нажатие.
   • Кредита не хватает или банк закрыт — кнопка серая, под ней — почему, и переход в «Финансы».
   • Ссуда берётся сразу после покупки — ровно на недостающее (округление до тысячи).
   В прогонах node (боты, расчётные проверки) кредит с кнопки выключен: PAY_CREDIT=false — иначе они пошли бы другой дорогой. */
let PAY_CREDIT=typeof global==='undefined'||global.PAY_CREDIT===true,PAY_ACT=null;   // PAY_ACT — идёт действие игрока: касса до него
function payOn(s){return PAY_CREDIT&&!!s&&!s.over&&s.mode!=='racer'&&!(typeof planFirm==='function'&&planFirm(s))&&loanOpen(s);}
function payRoom(s){return payOn(s)?Math.max(0,maxLoan(s)-(s.loan||0)):0;}
function canPay(s,c){c=+c||0;return s.cash>=c||(payOn(s)&&s.cash+payRoom(s)>=c);}
function noPay(s,c){return !canPay(s,c);}
// сколько пойдёт в кредит (0 — хватает кассы)
function crNeed(s,c){c=+c||0;return s.cash>=c?0:Math.ceil((c-s.cash)/1000)*1000;}
// признак на кнопке: data-cr — столько в кредит; data-no — столько не хватает даже с кредитом
function crAttr(s,c){c=+c||0;if(!PAY_CREDIT||!s||s.cash>=c||s.mode==='racer')return '';if(canPay(s,c))return `data-cr="${crNeed(s,c)}"`;return `data-no="${Math.max(1,Math.round(c-s.cash-payRoom(s)))}"`;}
function crNoteText(s,n){const r=loanRate(s),room=payRoom(s);return `В кредит — ${money(n)} под ${pct(r,1)} годовых: проценты +${money(n*r/12)} в месяц. Долг станет ${money((s.loan||0)+n)}, свободного лимита останется ${money(Math.max(0,room-n))}.`;}
function crNoText(s,short){if(typeof planFirm==='function'&&planFirm(s))return `Не хватает ${money(short)}: завод живёт по плану, банковского кредита у него нет.`;
  if(!loanOpen(s))return `Не хватает ${money(short)}, а банк закрыл кредит: ${(creditState(s).t||'кредита нет').replace(/^./,x=>x.toLowerCase())}.`;
  const room=Math.max(0,maxLoan(s)-(s.loan||0));return `Не хватает ${money(short)}: лимит кредита ${money(maxLoan(s))}, свободно ${money(room)}.`;}
// подписи к кнопкам — после каждой отрисовки (вкладка и лист)
function crDecorate(root){if(!PAY_CREDIT||!G||!root||typeof root.querySelectorAll!=='function')return;let L;try{L=root.querySelectorAll('button[data-cr],button[data-no]');}catch(_){return;}
  if(!L||typeof L.forEach!=='function')return;const s=G;
  L.forEach(b=>{try{if(!b.dataset||b.dataset.crd)return;b.dataset.crd='1';const par=b.parentElement,chips=!!(par&&par.classList.contains('chips'));let first;
    if(chips){first=!par.dataset.crn;par.dataset.crn='1';}else{const nx=b.nextElementSibling;first=!(nx&&nx.classList&&nx.classList.contains('cr80-note'));}   /* одна подпись на ряд кнопок; у отдельной кнопки — своя */
    if(b.dataset.cr){const n=+b.dataset.cr;b.classList.add('cr80');b.insertAdjacentHTML('beforeend',`<small class="cr80-in">из них ${moneyC(n)} в кредит</small>`);
      if(first)(par&&par.classList.contains('chips')?par:b).insertAdjacentHTML('afterend',`<p class="small warn cr80-note">${crNoteText(s,n)}</p>`);}
    else if(first)(par&&par.classList.contains('chips')?par:b).insertAdjacentHTML('afterend',`<p class="small muted cr80-note">${crNoText(s,+b.dataset.no)} <button class="chip" data-act="jump" data-t="plant" data-k="fin">Финансы</button></p>`);}catch(e){errQuiet(e);}});}
// после покупки: недостающее — ссудой, сразу
function creditAfter(s,cash0){if(!s||!PAY_CREDIT||!(s.cash<0)||!(s.cash<cash0)||!payOn(s))return 0;const room=payRoom(s),n=Math.min(room,Math.ceil(-s.cash/1000)*1000);if(n<=0)return 0;
  s.loan=(s.loan||0)+n;s.cash+=n;const r=loanRate(s);addLog(`Покупка — в кредит: банк дал ${money(n)} под ${pct(r,1)} годовых (проценты +${money(n*r/12)} в месяц). Долг — ${money(s.loan)}.`);
  try{toast(`В кредит: ${moneyC(n)} под ${pct(r,1)} годовых`);}catch(_){errQuiet(_);}return n;}
// крупная сумма в кредит — вторым нажатием
function crConfirm(s,d,act){const n=+(d&&d.cr)||0;if(!n||!PAY_CREDIT)return true;if(n<=maxLoan(s)*0.25)return true;return confirmOnce('cr80:'+act+':'+n,`Это в кредит: ${moneyC(n)} под ${pct(loanRate(s),1)} годовых. Нажмите ещё раз — «Да, в кредит».`);}
// черновик модели не теряется, когда лист закрыли (сходить в «Финансы» и вернуться)
let draftKeep=null;
function draftStash(){if(draft&&draft.e&&draft.b&&G)draftKeep={d:JSON.parse(JSON.stringify(draft)),t:mi(G),co:G.company};}
function draftBack(){const K=draftKeep;if(!K||!G||K.co!==G.company||mi(G)-K.t>6)return false;draft=K.d;draftKeep=null;renderDesigner();return true;}
function draftKeepHTML(){const K=draftKeep;if(!K||!G||K.co!==G.company||mi(G)-K.t>6)return '';return `<button class="btn primary block" style="margin-bottom:10px" data-act="draftBack">Продолжить черновик «${esc(K.d.name||'')}»</button>`;}
// подписи ставятся сами при любой перерисовке вкладки и листа
try{if(typeof MutationObserver!=='undefined'&&typeof document!=='undefined'&&document.addEventListener){let busy=false;
  const run=()=>{if(busy)return;busy=true;try{crDecorate(document.getElementById('view'));crDecorate(document.getElementById('sheetBody'));}catch(e){errQuiet(e);}busy=false;};
  const go=()=>{try{const mo=new MutationObserver(run);['view','sheetBody'].forEach(id=>{const el=document.getElementById(id);if(el)mo.observe(el,{childList:true,subtree:true});});}catch(e){errQuiet(e);}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else setTimeout(go,0);}}catch(_){errQuiet(_);}
