/* ================= 0.80: КОД ЛЮБОГО СОХРАНЕНИЯ, ФАЙЛ, КОЛЬЦО АВТОСОХРАНЕНИЙ (ТЗ 8.53, 8.45 п. 5, раздел 3) =================
   Слово автора 10 декабря: «В 0.80 сохрани тестовые сценарии и возможность копировать сохранение (любое, чтобы потом доводить
   игру вместе)».
   • Код любого слота — без загрузки: кнопка «Код» у каждого слота, у автосохранения и у оконченной партии.
   • Код уходит и текстом (буфер обмена), и ФАЙЛОМ через «Поделиться» (в мессенджер код в 160–380 тысяч знаков текстом не влезает).
     Обратно — вставкой или из файла.
   • Кольцо из 12 месячных автосохранений: после каждого хода — код партии в базу; из любого месяца можно взять код или вернуться
     в него (например, в месяц перед роковым пари).
   • Запись слота считается удачной только после подтверждения базы (SAVE-01): «Сохранено» пишется после ответа, а не до. */
function codeOfText(txt){if(!txt)return Promise.resolve('');const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s);};
  const raw=new TextEncoder().encode(txt);if(typeof CompressionStream==='undefined')return Promise.resolve('AVT1:'+b64(raw));
  return new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer().then(ab=>'AVTZ:'+b64(new Uint8Array(ab))).catch(()=>'AVT1:'+b64(raw));}
function slotText(k){try{return k==='auto'?localStorage.getItem(slotKey('auto')):(SLOT_MEM[k]||localStorage.getItem(slotKey(k)));}catch(e){return null;}}
// код слота (auto, 1–12), месяца из кольца (ring-…) или текущей партии (cur) — без загрузки
function slotCode(k){if(k==='cur')return G?codeOfText(JSON.stringify(G)):Promise.resolve('');
  if(/^ring-/.test(String(k)))return Promise.resolve(SLOT_MEM[k]||'');return codeOfText(slotText(k));}
function codeFileName(i){const co=String((i&&i.company)||'партия').replace(/[^\p{L}\p{N} _-]/gu,'').trim().replace(/\s+/g,'-')||'партия';
  return `avtoimperia-${co}-${i&&i.y?i.y:''}-${String(((i&&i.m)||0)+1).padStart(2,'0')}.txt`;}
function codeSizeText(code){const n=code.length,k=Math.round(n/1000);return `Код — ${k>=1?fmtN(k)+' тыс. знаков':n+' знаков'}.${n>4096?' В мессенджер текстом он не влезет — отправляйте файлом или почтой.':''}`;}
function codeCopy(code){const ok=()=>toast('Код в буфере обмена');
  const fb=()=>{try{const ta=document.createElement('textarea');ta.value=code;ta.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.appendChild(ta);ta.focus();ta.select();const r=document.execCommand('copy');ta.remove();if(r)ok();else toast('Не удалось скопировать — отправьте код файлом');}catch(e){toast('Не удалось скопировать — отправьте код файлом');}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(code).then(ok,fb);return;}}catch(e){errQuiet(e);}fb();}
// файл: на Android — окно «Поделиться» приложения; в браузере и на iPhone — navigator.share с файлом; иначе — скачать
function codeShare(code,name){
  try{if(window.AndroidFiles&&AndroidFiles.share(name,code))return 'android';}catch(e){errQuiet(e);}
  try{const f=new File([code],name,{type:'text/plain'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:name}).catch(()=>{});return 'share';}}catch(e){errQuiet(e);}
  try{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Файл сохранён: '+name);return 'download';}
  catch(e){errNote(e,'файл с кодом сохранения');toast('Файл сохранить не удалось — скопируйте код текстом');return '';}}
let CODE_CUR=null;   // код, открытый на листе: {code,name,title}
function codeSheetHTML(C){return `<div class="row"><h2>Код сохранения</h2>${X}</div><p class="small" style="margin-top:6px"><b>${esc(C.title)}</b></p>
  <p class="small muted" style="margin-top:4px">Вся партия одной строкой. Пришлите её автору игры или перенесите на другое устройство: «Загрузить игру» → «Из кода» или «Из файла».</p>
  <p class="small" style="margin-top:6px" id="codeSize">${codeSizeText(C.code)}</p>
  <div class="btns" style="margin-top:10px"><button class="btn primary" data-act="codeShare">Поделиться файлом</button><button class="btn" data-act="codeCopy">Скопировать текст</button></div>
  <textarea id="codeOut" class="small" style="width:100%;margin-top:8px;height:52px" readonly>${C.code.slice(0,400)}${C.code.length>400?'…':''}</textarea>`;}
function slotTitle(k){if(k==='cur')return G?`${G.company} · ${MONTHS[G.m]} ${G.y}`:'';if(/^ring-/.test(String(k))){const r=ringList().find(x=>'ring-'+x.t===k);return r?`${r.co} · ${MONTHS[r.m]} ${r.y}`:'';}
  const i=slotInfo(k);return i?`${k==='auto'?'Автосохранение':'Слот '+k} — ${i.company} · ${MONTHS[i.m]} ${i.y}${i.over?' · окончена':''}`:'';}
function slotMeta(k){if(k==='cur')return G?{company:G.company,y:G.y,m:G.m}:null;if(/^ring-/.test(String(k))){const r=ringList().find(x=>'ring-'+x.t===k);return r?{company:r.co,y:r.y,m:r.m}:null;}return slotInfo(k);}
function openCode(k){slotCode(k).then(code=>{if(!code){toast('Кода нет: слот пуст');return;}CODE_CUR={code,name:codeFileName(slotMeta(k)),title:slotTitle(k)};openSheet(codeSheetHTML(CODE_CUR));}).catch(e=>{errNote(e,'код сохранения');toast('Не удалось собрать код');});}
// загрузка из текста кода (вставка или файл)
function codeLoadText(txt){const code=String(txt||'').trim();if(!code){toast('Файл пуст');return Promise.resolve(false);}
  return loadCode(code).then(ok=>{if(!ok){toast('Код не читается — проверьте, что это файл или текст кода целиком');return false;}
    closeSheet();hideMainMenu();tab='plant';shownCash=null;lastDate='';save();render();try{AU.lastY=null;if(AU.pl&&AU.pl.length)musBuild(true);}catch(e){errQuiet(e);}toast('Загружено из кода: '+G.company);return true;});}
function codePickFile(){try{if(window.AndroidFiles&&AndroidFiles.pick())return;}catch(e){errQuiet(e);}
  const inp=document.createElement('input');inp.type='file';inp.accept='.txt,text/plain';inp.style.display='none';
  inp.onchange=()=>{const f=inp.files&&inp.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>codeLoadText(rd.result);rd.onerror=()=>toast('Файл не читается');rd.readAsText(f);};document.body.appendChild(inp);inp.click();setTimeout(()=>inp.remove(),60000);}
try{window.onAndroidSaveFile=t=>{codeLoadText(t);};}catch(_){}
/* ---------- запись слота — после подтверждения базы ---------- */
function saveToP(k){if(!G)return Promise.resolve(false);let txt;try{G.savedAt=Date.now();txt=JSON.stringify(G);}catch(e){errNote(e,'сохранение в слот');return Promise.resolve(false);}
  if(k==='auto'){try{localStorage.setItem(slotKey(k),txt);localStorage.setItem(SAVE_PREFIX+'last',k);return Promise.resolve(true);}catch(e){return Promise.resolve(false);}}
  return slotDbPut(k,txt).then(ok=>{if(!ok){try{localStorage.setItem(slotKey(k),txt);ok=true;}catch(e){ok=false;}}
    if(ok){SLOT_MEM[k]=txt;try{localStorage.setItem(SAVE_PREFIX+'last',k);}catch(e){errQuiet(e);}}return ok;});}
/* ---------- кольцо месячных автосохранений ---------- */
const RING={key:SAVE_PREFIX+'ring',n:12,busy:0};
function ringList(){try{const L=JSON.parse(localStorage.getItem(RING.key)||'[]');return Array.isArray(L)?L:[];}catch(e){return [];}}
function ringPush(s){if(!s||s.mode==='racer'||RING.busy)return Promise.resolve(false);RING.busy=1;const t=s.y*12+s.m,rec={t,y:s.y,m:s.m,co:s.company,pio:s.pioneer,cash:Math.round(s.cash),over:s.over?1:0,at:Date.now()};
  return codeOfText(JSON.stringify(s)).then(code=>{if(!code)return false;const k='ring-'+t;return slotDbPut(k,code).then(ok=>{if(!ok)return false;SLOT_MEM[k]=code;
    let L=ringList().filter(x=>!(x.t===t&&x.co===rec.co));L.unshift(rec);const drop=L.slice(RING.n);L=L.slice(0,RING.n);
    drop.forEach(x=>{if(!L.some(y=>y.t===x.t)){delete SLOT_MEM['ring-'+x.t];slotDbDel('ring-'+x.t);}});
    try{localStorage.setItem(RING.key,JSON.stringify(L));}catch(e){errQuiet(e);}return true;});}).catch(e=>{errQuiet(e);return false;}).then(r=>{RING.busy=0;return r;});}
function ringRowsHTML(){const L=ringList().filter(r=>SLOT_MEM['ring-'+r.t]);if(!L.length)return '';
  return `<div class="hr"></div><div class="label">Автосохранения по месяцам</div><p class="small muted" style="margin-top:4px">Последние ${RING.n} месяцев. Можно вернуться в любой или взять его код.</p>`
    +L.map(r=>`<div class="row" style="gap:6px;margin-top:6px"><button class="chip" style="flex:1" data-act="ringLoad" data-k="ring-${r.t}"><b>${MONTHS[r.m]} ${r.y}</b> — ${esc(r.co||'')}${r.over?' · окончена':''}<small>${money(r.cash)}</small></button><button class="btn sm" data-act="slotCode" data-k="ring-${r.t}">Код</button></div>`).join('');}
{const d0=doStep;doStep=function(){const r=d0.apply(this,arguments);if(r){try{ringPush(G);}catch(e){errNote(e,'кольцо автосохранений');}}return r;};}
