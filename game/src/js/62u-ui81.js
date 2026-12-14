/* ===== 0.81 (ТЗ 81.4, 81.16): подразделы сворачиваются во всех вкладках и окнах; кредит — в самой кнопке =====
   Слово автора 12 декабря: «у каждого большого подраздела должна быть возможность его сворачивать и разворачивать — во всех меню»;
   «под каждой кнопкой… написано очень схожее жёлтым… пусть кнопка просто будет подсвечена, что это деньги в кредит».
   1. Сворачивание. Карточки foldCard (с 0.60) уже сворачиваются. Остальные подразделы вкладки или окна — карточка с заголовком
      (h2, h3, строка-«ярлык» или строка с ними первой) — получают тот же заголовок с ▾/▴ после каждой отрисовки (fold81).
      Состояние — в партии (G.ui.f, ключ f81:…), после «Следующего месяца» не сбрасывается. Новый сворачиваемый подраздел
      по умолчанию раскрыт (как был), свои умолчания — у «Финансов» (30q-fin80 + этот файл).
      Вверху вкладки — «Свернуть всё / Развернуть всё».
   2. Кредит. Кнопка траты в кредит — своего цвета, вторая строка в кнопке: «$17,7 млн в кредит · +$195 тыс./мес.».
      Подробности (ставка, долг после траты, свободный лимит) — во втором нажатии у крупной суммы (8.34) и в подсказке кнопки.
      Не хватает и с кредитом — кнопка серая, во второй строке «не хватает $…». Под кнопками — ничего.
      Состояние долга — одной строкой вверху вкладки или окна, с переходом в «Финансы».
   3. Заголовки подразделов — одного вида: «ярлык»-заголовок карточки набирается как h2 (класс f81-t). */
function f81Hash(t){let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return (h>>>0).toString(36);}
// заголовок подраздела: первый элемент карточки — h2/h3, «ярлык» или строка, в начале которой они
function f81Head(sec){const h=sec.firstElementChild;if(!h||h.classList.contains('card-h')||h.classList.contains('f81-h'))return null;
  const isT=e=>!!e&&(/^H[23]$/.test(e.tagName)||(e.classList&&e.classList.contains('label')&&e.tagName!=='LABEL'));
  let t=null;if(isT(h))t=h;else if(h.classList.contains('row')&&isT(h.firstElementChild))t=h.firstElementChild;
  if(!t)return null;if(h.querySelector('input,select,textarea'))return null;   // строка с полем ввода: нажатие по ней — не сворачивание
  const txt=(t.textContent||'').replace(/[\d\s.,%$₽£€¥·:—–-]+/g,' ').trim().slice(0,40);if(!txt)return null;
  return {h,t,txt};}
function fold81(root,where){if(!root||typeof root.querySelectorAll!=='function'||!G)return 0;let n=0;
  try{root.querySelectorAll('section.card,div.card').forEach(sec=>{try{
    if(sec.classList.contains('f81')||sec.classList.contains('nofold')||sec.classList.contains('mcard')||sec.querySelector(':scope > .card-h'))return;
    const up=sec.parentElement&&sec.parentElement.closest('.card');if(up&&root.contains(up))return;   // только подразделы верхнего уровня
    const H=f81Head(sec);if(!H)return;const kids=[...sec.children].filter(c=>c!==H.h);if(!kids.length)return;
    const k='f81:'+(where||'')+':'+(sec.id||f81Hash(H.txt)),o=isOpen(k,F81_DEF[k]!==undefined?F81_DEF[k]:true);
    sec.classList.add('f81');if(!o)sec.classList.add('folded');
    H.h.classList.add('f81-h');H.h.dataset.act='fold81';H.h.dataset.k=k;H.h.setAttribute('role','button');H.h.setAttribute('aria-expanded',String(o));
    if(H.t.classList.contains('label'))H.t.classList.add('f81-t');
    H.h.insertAdjacentHTML('beforeend',`<i class="f81-i" aria-hidden="true">${o?'▴':'▾'}</i>`);n++;}catch(e){errQuiet(e);}});}catch(e){errQuiet(e);}
  return n;}
// свои умолчания: что свёрнуто сразу (81.4, п. 1 — раскрыт подраздел, где ждёт решение; остальное — по месту)
const F81_DEF={'f81:fin:fc-finown80':false,'f81:fin:fc-fininv80':false};
function fold81Set(k,v){setOpen(k,v);document.querySelectorAll('[data-act=fold81]').forEach(h=>{if(h.dataset.k!==k)return;const sec=h.closest('.f81');if(sec)sec.classList.toggle('folded',!v);
  h.setAttribute('aria-expanded',String(v));const i=h.querySelector('.f81-i');if(i)i.textContent=v?'▴':'▾';});}
// «Свернуть всё / Развернуть всё» — вверху вкладки, если в ней три подраздела и больше
function fold81All(root){if(!root||root.querySelector(':scope > .f81-all'))return;const L=root.querySelectorAll('.f81-h,[data-act=fold].card-h');if(L.length<3)return;
  root.insertAdjacentHTML('afterbegin',`<div class="f81-all"><button class="chip" data-act="fold81all" data-v="0">Свернуть всё</button><button class="chip" data-act="fold81all" data-v="1">Развернуть всё</button></div>`);}
// ---- кредит в кнопке ----
function cr81Short(s,no){if(typeof planFirm==='function'&&planFirm(s))return `не хватает ${moneyC(no)} · у завода по плану кредита нет`;
  if(!loanOpen(s))return `не хватает ${moneyC(no)} · банк закрыл кредит`;return `не хватает ${moneyC(no)}`;}
function cr81Top(s){const ml=maxLoan(s),room=Math.max(0,ml-(s.loan||0));
  if(typeof planFirm==='function'&&planFirm(s))return `<span>Завод по плану: банковского кредита нет</span>`;
  return `<span>Долг ${moneyC(Math.round(s.loan||0))} · свободно ${moneyC(Math.round(loanOpen(s)?room:0))} · ${pct(loanRate(s),1)}${loanOpen(s)?'':' · банк закрыл кредит'}</span>`;}
crDecorate=function(root){if(!PAY_CREDIT||!G||!root||typeof root.querySelectorAll!=='function')return;let L;try{L=root.querySelectorAll('button[data-cr],button[data-no]');}catch(_){return;}
  if(!L||!L.length)return;const s=G;let any=false;
  L.forEach(b=>{try{if(!b.dataset||b.dataset.crd)return;b.dataset.crd='1';any=true;
    if(b.dataset.cr){const n=+b.dataset.cr,r=loanRate(s);b.classList.add('cr80','cr81');b.insertAdjacentHTML('beforeend',`<small class="cr80-in">из них ${moneyC(n)} в кредит · +${moneyC(Math.round(n*r/12))}/мес.</small>`);b.title=crNoteText(s,n);}
    else{const no=+b.dataset.no;b.classList.add('cr81-no');b.insertAdjacentHTML('beforeend',`<small class="cr80-in">${cr81Short(s,no)}</small>`);b.title=crNoText(s,no);}}catch(e){errQuiet(e);}});
  if(!any)return;try{if(!root.querySelector('.cr81-top')){const h=`<p class="small cr81-top">${cr81Top(s)} <button class="chip" data-act="jump" data-t="plant" data-k="fin">Финансы ›</button></p>`;
    const first=root.id==='sheetBody'?root.firstElementChild:null;if(first)first.insertAdjacentHTML('afterend',h);else root.insertAdjacentHTML('afterbegin',h);}}catch(e){errQuiet(e);}};
// после каждой отрисовки вкладки и окна
{const r0=render;render=function(){const x=r0.apply(this,arguments);try{const v=document.getElementById('view');if(v&&G&&G.mode!=='racer'){fold81(v,tab);fold81All(v);}}catch(e){errQuiet(e);}return x;};}
{const o0=openSheet;openSheet=function(html){const x=o0.apply(this,arguments);try{fold81(document.getElementById('sheetBody'),'sh');}catch(e){errQuiet(e);}return x;};}
ACT.fold81=d=>{fold81Set(d.k,!isOpen(d.k,F81_DEF[d.k]!==undefined?F81_DEF[d.k]:true));try{save();}catch(e){errQuiet(e);}};
ACT.fold81all=d=>{const v=d.v==='1';document.querySelectorAll('#view .f81-h').forEach(h=>setOpen(h.dataset.k,v));
  document.querySelectorAll('#view [data-act=fold].card-h').forEach(h=>{const sec=h.closest('section');if(sec&&sec.classList.contains('nofold'))return;setOpen(h.dataset.k,v);});
  try{save();}catch(e){errQuiet(e);}rerender();};
// крупная сумма в кредит — второе нажатие, и в нём все подробности долга (81.4, п. 2)
crConfirm=function(s,d,act){const n=+(d&&d.cr)||0;if(!n||!PAY_CREDIT)return true;if(n<=maxLoan(s)*0.25)return true;return confirmOnce('cr80:'+act+':'+n,`${crNoteText(s,n)} Нажмите ещё раз — «Да, в кредит».`);};
