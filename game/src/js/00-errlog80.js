/* ================= 0.80: ЖУРНАЛ ОШИБОК (ТЗ, раздел 3; 8.18; 8.37; решение 49 — «в любой сборке») =================
   Раньше ошибка в одной карточке роняла весь раздел без единого слова, а 450 пустых catch глотали ошибки молча.
   Теперь:
   • errNote(e, где) — громкая ошибка: что-то не построилось или не выполнилось. Пишется в журнал с датой партии, разделом и версией;
     журнал переживает перезапуск (localStorage). На месте сломанного — строка с кнопкой «Скопировать ошибку».
   • errQuiet(e) — ошибка, которую код проглотил (бывший пустой catch). В журнал для игрока не идёт, но копится в «тихом» списке
     и попадает в скопированный отчёт: по нему чиним то, что раньше не было видно. Считаются только ошибки программы
     (TypeError, ReferenceError, RangeError), а не отказ хранилища или чужой сети.
   • errStep(что, fn) — шаг отрисовки, который не должен ронять соседние (шапка, вид, кнопка хода, окно события).
   • errGuard(fn, имя) — обёртка карточки: ошибка внутри даёт строку «не открылась», а не пустой раздел (97-guard80.js).
   Список и кнопка «Скопировать всё» — в «Об игре» (31-sheets.js) и на месте сломанного раздела. */
const ERRLOG={list:[],quiet:[],max:40,qmax:80,key:'avt-errlog',seq:0,mute:0};
try{const x=JSON.parse(localStorage.getItem(ERRLOG.key)||'null');if(x&&Array.isArray(x.list)){ERRLOG.list=x.list.slice(-ERRLOG.max);ERRLOG.seq=x.seq||ERRLOG.list.length;}}catch(_){}
function errSave(){try{localStorage.setItem(ERRLOG.key,JSON.stringify({seq:ERRLOG.seq,list:ERRLOG.list.slice(-ERRLOG.max)}));}catch(_){}}
function errStack(e){const st=String((e&&e.stack)||'').split('\n').filter(x=>/^\s*at |@/.test(x)).slice(0,6)
  .map(x=>x.trim().replace(/^at /,'').replace(/\(?(?:file|https?):\/\/[^)\s]*\/([^/)\s:]+)(:\d+:\d+)\)?/,'$1$2').replace(/ \(eval at [^)]*\)[^)]*\)?/,''));return st.join(' ← ');}
function errCtx(){const o={ver:typeof GAME_VER!=='undefined'?GAME_VER:'?'};
  try{if(typeof G!=='undefined'&&G){o.d=(typeof MONTHS!=='undefined'?MONTHS[G.m]:G.m+1)+' '+G.y;o.co=G.company;o.pio=G.pioneer;o.c=G.country;if(G.scen)o.scen=G.scen.id;}}catch(_){}
  try{if(typeof tab!=='undefined')o.tab=tab;}catch(_){}return o;}
// громкая ошибка: возвращает номер записи (по нему кнопка копирует именно её)
function errNote(e,where){const msg=String((e&&e.message)||e||'ошибка'),st=errStack(e),C=errCtx(),L=ERRLOG.list,last=L[L.length-1];
  if(last&&last.msg===msg&&last.where===where&&last.d===C.d){last.n=(last.n||1)+1;errSave();return last.id;}
  const r={id:++ERRLOG.seq,where:String(where||''),msg,st,n:1,...C};L.push(r);if(L.length>ERRLOG.max)L.splice(0,L.length-ERRLOG.max);errSave();
  try{if(typeof console!=='undefined'&&console.error&&!ERRLOG.mute)console.error('[журнал ошибок] '+r.where+': '+msg+(st?'\n  '+st:''));}catch(_){}
  return r.id;}
// тихая ошибка — из бывшего пустого catch
function errQuiet(e){if(!(e instanceof TypeError||e instanceof ReferenceError||e instanceof RangeError))return;
  const msg=String(e.message||e),st=errStack(e),key=msg+'|'+st.split(' ← ')[0],Q=ERRLOG.quiet;let r=Q.find(x=>x.key===key);
  if(r){r.n++;return;}if(Q.length>=ERRLOG.qmax)return;const C=errCtx();Q.push({key,msg,st,n:1,d:C.d,tab:C.tab});}
function errStep(what,fn){try{return fn();}catch(e){errNote(e,what);}}
function errGuard(fn,name){const w=function(){try{return fn.apply(this,arguments);}catch(e){return errStubHTML(errNote(e,'карточка '+name));}};w.__g=fn;return w;}
function errLine(r){return `№ ${r.id} · ${r.d||'—'} · ${r.co||''}${r.scen?' · сценарий '+r.scen:''} · версия ${r.ver}\nГде: ${r.where}${r.tab?' (вкладка '+r.tab+')':''}${r.n>1?' · раз: '+r.n:''}\nЧто: ${r.msg}\nСтек: ${r.st||'—'}`;}
function errText(id){const L=id?ERRLOG.list.filter(r=>r.id===+id):ERRLOG.list;
  let t='Автоимперия — журнал ошибок\n\n'+(L.length?L.map(errLine).join('\n\n'):'Ошибок нет.');
  if(!id&&ERRLOG.quiet.length)t+='\n\nПроглоченные ошибки (для разработки):\n'+ERRLOG.quiet.slice().sort((a,b)=>b.n-a.n).map(q=>`×${q.n} · ${q.d||'—'} · ${q.msg}\n  ${q.st}`).join('\n');
  return t;}
function errCopy(id){const t=errText(id),ok=()=>{try{toast(id?'Ошибка скопирована — вставьте её в письмо или чат':'Журнал ошибок скопирован');}catch(_){}};
  const fallback=()=>{try{const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.appendChild(ta);ta.focus();ta.select();document.execCommand('copy');ta.remove();ok();}catch(e){try{toast('Не удалось скопировать: откройте «Об игре» → «Журнал ошибок»');}catch(_){}}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,fallback);return;}}catch(_){}fallback();}
function errClear(){ERRLOG.list=[];ERRLOG.quiet=[];errSave();}
// строка на месте того, что не построилось
function errStubHTML(id){return `<span class="errstub">⚠️ Эта карточка не открылась. Ошибка записана в журнал. <button class="link" data-act="errcopy" data-i="${id}">Скопировать ошибку</button></span>`;}
const TAB_TITLE={plant:'Завод',fin:'Финансы',models:'Модели',market:'Рынок',race:'Гонки',log:'Империя'};
function tabTitle(t){return TAB_TITLE[t]||t;}
function tabErrHTML(t,id){const r=ERRLOG.list.find(x=>x.id===id)||{};
  return `<section class="card errcard"><h2>Раздел «${tabTitle(t)}» не открылся</h2><p class="small" style="margin-top:6px">Ошибка записана в журнал. Остальные разделы, ход месяца и события работают как обычно.</p>
    <p class="small muted" style="margin-top:6px">${String(r.msg||'').replace(/[<>&]/g,'')}</p>
    <div class="btns" style="margin-top:10px"><button class="btn" data-act="errcopy" data-i="${id||''}">Скопировать ошибку</button></div></section>`;}
// журнал — листом (из «Об игре»)
function errSheetHTML(){const L=ERRLOG.list.slice().reverse(),x=typeof X!=='undefined'?X:'';
  return `<div class="row"><h2>Журнал ошибок</h2>${x}</div><p class="small muted" style="margin-top:4px">Если что-то не открылось или посчиталось не так, скопируйте журнал и пришлите автору — вместе с кодом сохранения.</p>
    <div class="btns" style="margin-top:10px"><button class="btn" data-act="errcopy">Скопировать всё</button>${L.length?'<button class="btn ghost" data-act="errclear">Очистить</button>':''}</div>
    ${L.length?L.map(r=>`<div class="errrow" style="margin-top:12px"><div class="small"><b>${String(r.where).replace(/[<>&]/g,'')}</b>${r.n>1?' · '+r.n+' раз':''}</div><div class="small muted">${r.d||'—'} · версия ${r.ver} · № ${r.id}</div><div class="small" style="margin-top:2px;word-break:break-word">${String(r.msg).replace(/[<>&]/g,'')}</div><button class="link" data-act="errcopy" data-i="${r.id}">Скопировать</button></div>`).join(''):'<p class="small" style="margin-top:12px">Ошибок нет.</p>'}`;}
// ошибки вне отрисовки — тоже в журнал
try{window.addEventListener('error',ev=>{try{errNote(ev.error||ev.message,'страница');}catch(_){}});
  window.addEventListener('unhandledrejection',ev=>{try{errNote(ev.reason,'отложенное действие');}catch(_){}});}catch(_){}
