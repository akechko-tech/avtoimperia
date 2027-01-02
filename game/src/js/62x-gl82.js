/* ===== 0.82 · 3D (82.39): живой завод возвращается сам, 3D-память освобождается после гонки и полёта =====
   Слово автора 20 декабря: «Периодически всплывает… 3D-завод старого образца». Живая сцена молча уступала место прежней картинке до
   перезагрузки страницы в четырёх случаях:
     1) браузер отобрал видеокарту (тяжёлая гонка, свёрнутая игра): после возврата сцену никто не собирал заново;
     2) браузер отобрал её насовсем: событие возврата не приходило, холст гонки оставался мёртвым;
     3) счётчики сбоев (PLG.fail, STU.fail) только росли — три сбоя за всю партию, и завод «старый» навсегда;
     4) проверка «умеет ли браузер 3D» в минуту нехватки памяти отвечала «нет» и запоминала это.
   Теперь: видеокарта вернулась — сцена собирается снова; не вернулась за 4 секунды — новый холст; сбои считаются с начала при каждом
   новом входе на «Завод»; а пока живой сцены нет — плашка с причиной и кнопкой «Повторить», причина — в журнале ошибок.
   Память: после гонки и полёта освобождаются буферы, люди, реквизит и кадр обработки (фото-материалы остаются — они нужны заводу);
   перед гонкой и полётом — сцена завода и буферы студии (последний кадр завода виден, пока сцена собирается заново). */
const GL82={lostAt:0,tries:0,note:'',tm:0,stat:{lost:0,back:0,fresh:0,freed:0}};
function gl82Why(){if(typeof gfxMode==='function'&&gfxMode()==='2d'||(AU.on&&AU.on.plantImg))return '';   // так выбрал игрок
  if(typeof g3Can!=='function')return '';if(!g3Can())return 'can';if(G3.lost)return 'lost';if(PLG.fail>=3||STU.fail>2)return 'fail';return '';}
const GL82_T={can:'браузер сейчас не даёт трёхмерную графику',lost:'видеокарта занята — не хватает памяти',fail:'сцена не собралась'};
function gl82Reset(){PLG.fail=0;STU.fail=0;PLG.busy=false;if(G3.ok===false)G3.ok=undefined;}
// завод на экране — перерисовать рамку: живая сцена вместо картинки (или плашка вместо живой сцены)
function gl82Redraw(){try{const w=document.getElementById('plantWrap82');if(!w||!G)return;w.outerHTML=plantHTML(G);if(plgOK())plgMount();}catch(e){errQuiet(e);}}
// новый холст вместо мёртвого: у старого контекст уже не получить
function gl82Fresh(force){try{const cv=document.getElementById('rgl');if(!cv||!cv.parentNode||!force&&((typeof R!=='undefined'&&R&&!R.done&&R.gl)||(typeof FL!=='undefined'&&FL.on)))return false;
    const n=cv.cloneNode(false);delete n.dataset.g3;n.removeAttribute('data-g3');cv.parentNode.replaceChild(n,cv);G3.gl=null;G3.cv=null;G3.lost=false;G3.cache={};G3.post=null;GL82.stat.fresh++;return true;}catch(e){errQuiet(e);return false;}}
function gl82Retry(user){clearTimeout(GL82.tm);if(user)GL82.tries=0;if(G3.lost&&!gl82Fresh()){GL82.tm=setTimeout(()=>gl82Watch(),4000);return;}gl82Reset();gl82Redraw();}
function gl82Watch(){if(!G3.lost)return;if(document.hidden){GL82.tm=setTimeout(gl82Watch,2000);return;}if(GL82.tries++<3)gl82Retry(false);else gl82Redraw();}
function gl82Lost(){GL82.lostAt=Date.now();GL82.stat.lost++;const where=typeof R!=='undefined'&&R&&!R.done?'гонка':typeof FL!=='undefined'&&FL.on?'полёт':'завод';
  errNote('браузер отобрал видеокарту (нехватка памяти или игра была свёрнута)','3D · '+where);clearTimeout(GL82.tm);GL82.tm=setTimeout(gl82Watch,4000);setTimeout(gl82Redraw,50);}
function gl82Back(){GL82.stat.back++;clearTimeout(GL82.tm);gl82Reset();setTimeout(gl82Redraw,120);}
// слушаем у документа (события холста не всплывают — ловим на пути вниз): холст может смениться
if(typeof document!=='undefined'&&document.addEventListener){document.addEventListener('webglcontextlost',e=>{if(e.target&&e.target.id==='rgl')setTimeout(gl82Lost,0);},true);
  document.addEventListener('webglcontextrestored',e=>{if(e.target&&e.target.id==='rgl')setTimeout(gl82Back,0);},true);}
/* ---------- «Завод»: новый вход — сбои с начала; нет живой сцены — плашка с причиной ---------- */
{const f0=plantHTML;plantHTML=function(s){
    if(!document.getElementById('plantWrap82')&&(PLG.fail||STU.fail)&&!G3.lost){PLG.fail=0;STU.fail=0;}
    const h=f0.apply(this,arguments),y=gl82Why();if(y&&GL82.note!==y){GL82.note=y;if(y==='fail')errNote('живая сцена завода недоступна: '+GL82_T[y],'3D · завод');}if(!y)GL82.note='';
    return `<div id="plantWrap82" class="pl-wrap82">${h}${y?`<div class="pl-note82"><span>Упрощённый вид завода: ${GL82_T[y]}</span><button class="btn sm" data-act="plg82">Повторить</button></div>`:''}</div>`;};}
ACT.plg82=()=>gl82Retry(true);
if(typeof document!=='undefined'&&document.head&&document.head.appendChild){const st=document.createElement('style');st.textContent='.pl-wrap82{position:relative}.pl-note82{position:absolute;left:8px;right:8px;bottom:8px;display:flex;gap:8px;align-items:center;justify-content:space-between;background:rgba(20,18,16,.78);color:#f1e6c8;font-size:12px;line-height:1.3;padding:6px 8px 6px 12px;border-radius:12px;z-index:2}.pl-note82 .btn{flex:none}';document.head.appendChild(st);}
/* ---------- память ---------- */
// обойти сохранённое в кэше: сетки — g3Free, экземпляры — g3InstFree, текстуры — deleteTexture; общая сетка освобождается один раз
function gl82FreeDeep(v,seen,dep){if(!v||typeof v!=='object'||dep>7||seen.has(v))return;seen.add(v);const gl=G3.gl;
  if(typeof WebGLTexture!=='undefined'&&v instanceof WebGLTexture){gl.deleteTexture(v);GL82.stat.freed++;return;}
  if(v.vao&&v.vb&&v.ib){g3Free(v);GL82.stat.freed++;return;}if(v.vao&&v.b&&v.data){g3InstFree(v);GL82.stat.freed++;return;}
  if(ArrayBuffer.isView(v)||v instanceof ArrayBuffer||(typeof Node!=='undefined'&&v instanceof Node)||typeof v==='function')return;
  if(v instanceof Map||v instanceof Set){v.forEach(x=>gl82FreeDeep(x,seen,dep+1));return;}
  for(const k in v)gl82FreeDeep(v[k],seen,dep+1);}
const GL82_KEEP={tx:1,txP:1,puff:1,plgCart:1};
function gl82Purge(){const gl=G3.gl,C=G3.cache;if(!gl||gl.isContextLost()||!C)return 0;let n=0;const seen=new Set();for(const k in GL82_KEEP)if(C[k])seen.add(C[k]);
  const tr=PLG.sc&&PLG.sc.train;   // паровоз завода — из того же кэша
  for(const k of Object.keys(C)){if(GL82_KEEP[k])continue;if(/^train/.test(k)&&tr)continue;try{gl82FreeDeep(C[k],seen,0);}catch(e){errQuiet(e);}delete C[k];n++;}
  try{const tx=C.tx;if(tx&&tx.sky)for(const m in tx.sky){const q=tx.sky[m];if(q&&q!==PLG.sky&&q.t){gl.deleteTexture(q.t);delete tx.sky[m];}}}catch(e){errQuiet(e);}   // небо погоды гонки: каждое — до 10 МБ
  try{r3dPostFree();}catch(e){errQuiet(e);}
  try{if(G3.cv&&!(PLG.cv&&PLG.cv.isConnected)&&G3.cv.width>64){G3.cv.width=16;G3.cv.height=16;}}catch(e){errQuiet(e);}   // кадр холста со сглаживанием — десятки мегабайт
  return n;}
function gl82PlantDrop(){if(PLG.busy)return;/* сцена как раз собирается — не трогаем */if(!G3.gl||G3.gl.isContextLost())return;try{if(PLG.sc){plgFree(PLG.sc);PLG.sc=null;}PLG.carM.forEach(m=>{g3Free(m.op);g3Free(m.gl);});PLG.carM.clear();
    if(PLG.ppl){PLG.ppl.fr.forEach(fr=>fr.forEach(g3Free));PLG.ppl=null;}if(PLG.partI){g3InstFree(PLG.partI);PLG.partI=null;}}catch(e){errQuiet(e);}
  try{const gl=G3.gl;if(STU.fb&&STU.gl===gl){gl.deleteFramebuffer(STU.fb);gl.deleteRenderbuffer(STU.cb);gl.deleteRenderbuffer(STU.db);gl.deleteFramebuffer(STU.rfb);gl.deleteRenderbuffer(STU.rb);STU.fb=null;STU.w=STU.h=0;}}catch(e){errQuiet(e);}}
{const f0=r3dDispose;r3dDispose=function(){const on=R3.on,r=f0.apply(this,arguments);if(on)gl82Purge();return r;};}
{const f0=fwDispose;fwDispose=function(){const on=!!FW,r=f0.apply(this,arguments);if(on)gl82Purge();return r;};}
{const f0=r3dSetup;r3dSetup=function(){if(!(typeof R!=='undefined'&&R&&R.demo))gl82PlantDrop();return f0.apply(this,arguments);};}
{const f0=fwPrepare;fwPrepare=function(){if(!(typeof DEMO!=='undefined'&&DEMO.sky81))gl82PlantDrop();return f0.apply(this,arguments);};}
