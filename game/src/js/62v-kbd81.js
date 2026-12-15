// 0.81, аудит UX-01 (ChatGPT, 7 декабря: «кнопки без клавиатуры»). Игра идёт и в браузере на компьютере —
// всё, что нажимается пальцем, должно нажиматься и с клавиатуры:
//  1) любой элемент с data-act или role="button", который не <button>/<a>/<input> (заголовки складок 81.4,
//     плашки «Империи»), получает tabindex=0 — до него доходит Tab; Enter и пробел нажимают его;
//  2) Esc закрывает верхнее: подсказку «Как посчитано» (уже было), лист, газету, кинохронику — по тем же
//     правилам, что кнопка «Назад» Android (лист с неразобранным событием не закрывается);
//  3) в листе фокус переходит в лист, после закрытия — возвращается к кнопке, которой его открыли;
//  4) в фильмах и клипах (сага, погружение) ← и → листают кадры.
// Гонка и полёт клавиши берут сами (стрелки, WASD) — там этот файл ничего не делает.
const KBD81_SEL='[data-act]:not(button):not(a):not(input):not(select):not(textarea),[role=button]:not(button):not(a)';
function kbd81Mark(root){if(!root||typeof root.querySelectorAll!=='function')return 0;let n=0;
  root.querySelectorAll(KBD81_SEL).forEach(el=>{if(!el.hasAttribute('tabindex')){el.setAttribute('tabindex','0');n++;}if(!el.hasAttribute('role'))el.setAttribute('role','button');});return n;}
function kbd81Busy(){return !!((typeof R!=='undefined'&&R)||(typeof FL!=='undefined'&&FL&&FL.on));}
let KBD81_RET=null;
{const o0=openSheet;openSheet=function(){const a=document.activeElement,was=!sheet.hidden;const x=o0.apply(this,arguments);
  try{if(a&&a!==document.body&&!sb.contains(a))KBD81_RET=a;else if(!was)KBD81_RET=null;/* лист поверх листа: открыватель — последняя кнопка вне листа */kbd81Mark(sb);if(!kbd81Busy()){if(!sb.hasAttribute('tabindex'))sb.setAttribute('tabindex','-1');sb.focus({preventScroll:true});}}catch(e){errQuiet(e);}return x;};}
{const c0=closeSheet;closeSheet=function(){const x=c0.apply(this,arguments);
  try{const r=kbd81Find(KBD81_RET);KBD81_RET=null;if(r&&sheet.hidden&&!kbd81Busy())r.focus({preventScroll:true});
    else if(sheet.hidden&&sb.contains(document.activeElement))document.activeElement.blur();}catch(e){errQuiet(e);}return x;};}   // фокус не остаётся в скрытом листе
// кнопка, открывшая лист, могла перерисоваться (событие месяца, автосохранение — render) — ищем такую же: тот же data-act и текст
function kbd81Find(r){if(!r)return null;if(r.isConnected)return r;const a=r.getAttribute&&r.getAttribute('data-act'),t=(r.textContent||'').trim();
  const L=[...document.querySelectorAll(r.tagName||'button')].filter(e=>e.offsetParent!==null&&(e.getAttribute('data-act')===a)&&(e.textContent||'').trim()===t);return L[0]||null;}
{const r0=render;render=function(){let a=null;try{const v=document.getElementById('view'),f=document.activeElement;if(f&&v&&v.contains(f)&&f!==v)a=f;}catch(e){errQuiet(e);}
  const x=r0.apply(this,arguments);try{kbd81Mark(document.getElementById('view'));kbd81Mark(document.getElementById('sheetBody'));
  // фокус с клавиатуры не теряется при перерисовке (событие месяца, автосохранение): та же кнопка в новой разметке
  if(a&&!a.isConnected&&sheet.hidden&&!kbd81Busy()){const b=kbd81Find(a);if(b)b.focus({preventScroll:true});}}catch(e){errQuiet(e);}return x;};}
// Разметку, вставленную мимо render/openSheet (меню, сага, газета), метим наблюдателем — один проход за кадр
{let q=0;try{new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;try{kbd81Mark(document.body);}catch(e){errQuiet(e);}});})
  .observe(document.body,{childList:true,subtree:true});}catch(e){errQuiet(e);}}
function kbd81Esc(){
  if(document.getElementById('xpopBg')){xpopClose();return true;}
  if(typeof REEL!=='undefined'&&REEL&&typeof reelClose==='function'){reelClose();return true;}
  if(typeof sheet!=='undefined'&&!sheet.hidden){
    if(G&&((G.pending.length&&!evHold)||(draft&&draft.ng&&G.over)))return true;   // как «Назад» Android: событие надо разобрать
    if(typeof draft!=='undefined'&&draft&&draft.lock)return true;
    closeSheet();return true;}
  if(typeof PW!=='undefined'&&PW&&!PW.hidden){const b=PW.querySelector('.p-btn');if(b)b.click();else if(typeof closePaper==='function')closePaper();return true;}
  return false;}
function kbd81Film(k){const c=[...document.querySelectorAll('.sg-ctrl')].find(e=>e.offsetParent!==null);if(!c)return false;
  const b=c.querySelector(`.sg-nav[data-sg=${k}]`);if(!b)return false;b.click();return true;}
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||kbd81Busy())return;
  const t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return;
  if((e.key==='Enter'||e.key===' ')&&t&&t.matches&&t.matches(KBD81_SEL)){e.preventDefault();t.click();return;}
  if(e.key==='Escape'){if(document.getElementById('xpopBg'))return;/* закрывает 31c-explain */if(kbd81Esc())e.preventDefault();return;}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(kbd81Film(e.key==='ArrowRight'?'next':'prev'))e.preventDefault();}
},true);   // в фазе захвата — раньше обработчика Esc из 31c-explain: иначе он закроет подсказку, а этот — ещё и лист
