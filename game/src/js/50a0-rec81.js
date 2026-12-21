/* ===== 0.81 (ТЗ 81.45): настройки звука и графики — сами по телефону при первом запуске; «★ рекомендуется» видно всегда =====
   Слово автора 13 декабря: «Пусть игра автоматически выбирает настройки в начале, исходя из модели телефона: звук, качество картинки
   в гонках. Потом можно поменять, но обязательно должно быть показано, что рекомендуется».
   • Оценка телефона — один раз, без разрешений: память (navigator.deviceMemory), ядра (hardwareConcurrency), видеочип (WebGL, где
     браузер его называет), экран — и главное короткий замер: пробная сцена WebGL в разрешении экрана, до 2,5 с (на iPhone модели
     в веб-версии не видно — решает замер). Итог — класс: слабый / средний / сильный.
   • По классу: слабый — графика «экономно», без кино-обработки, завод картинкой (объёмная гонка — если устройство её тянет вообще);
     средний — объёмная и HD; сильный — объёмная и «кино». Звук включён, громкость не трогаем.
   • Первый запуск — одна строка: «Настроили под ваш телефон…». Старым игрокам (настройки уже сохранены) ничего не меняем —
     только метка «★ рекомендуется» по замеру. В «Настройках» — строка «Ваш телефон…», метка ★ и «Вернуть рекомендованные».
   • В гонке: кадров меньше 25 в секунду 10 секунд подряд — один раз за партию строка «Гонка идёт рывками — включить „экономно“?». */
const REC81={k:'avt-rec81',first:false,info:null};
try{REC81.first=REC81_FIRST;REC81.info=JSON.parse(localStorage.getItem(REC81.k)||'null');}catch(e){REC81.first=false;}
// пробная сцена: тяжёлый фрагментный шейдер на весь экран; время кадра — через readPixels (ждём конца отрисовки)
function rec81Bench(){const res={ms:null,gpu:'',gl:false};try{const W=Math.min(1600,Math.round((screen.width||390)*(devicePixelRatio||1))),H=Math.min(1600,Math.round((screen.height||844)*(devicePixelRatio||1)));
    const sc=Math.sqrt(512*512/(W*H)),cv=document.createElement('canvas');cv.width=512;cv.height=512;const gl=cv.getContext('webgl',{antialias:false,preserveDrawingBuffer:false});if(!gl)return res;res.gl=true;
    try{const ext=gl.getExtension('WEBGL_debug_renderer_info');if(ext)res.gpu=String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||'').slice(0,60);}catch(e){errQuiet(e);}
    const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);return s;};const pr=gl.createProgram();
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform float t;void main(){vec2 u=gl_FragCoord.xy/512.;float a=0.;for(int i=0;i<48;i++){float f=float(i);a+=sin(u.x*f+t)*cos(u.y*f-t)*.02;}gl_FragColor=vec4(a,a*.5,1.-a,1.);}'));
    gl.linkProgram(pr);gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);const ut=gl.getUniformLocation(pr,'t'),px=new Uint8Array(4);
    const one=i=>{gl.uniform1f(ut,i*0.1);gl.drawArrays(gl.TRIANGLES,0,3);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);};
    one(0);one(1);const t0=performance.now();let n=0;while(n<30&&performance.now()-t0<(REC81.first?2500:1000)){one(n+2);n++;}
    const ms512=(performance.now()-t0)/Math.max(1,n);res.ms=ms512/(sc*sc);   // в разрешении экрана
    const L=gl.getExtension('WEBGL_lose_context');if(L)L.loseContext();}catch(e){errQuiet(e);}return res;}
function rec81Class(b){const mem=navigator.deviceMemory||0,cores=navigator.hardwareConcurrency||0,ms=b&&b.ms;
  if(!b||!b.gl||ms==null)return 'weak';if((mem&&mem<=2)||ms>45||(cores&&cores<=4&&ms>25))return 'weak';
  if(ms<9&&(!mem||mem>=6)&&(!cores||cores>=6))return 'strong';return 'mid';}
const REC81_SET={weak:{gfx:'3d',gq:'eco',post:false,plantImg:true},mid:{gfx:'3d',gq:'hd',post:true,plantImg:false},strong:{gfx:'3d',gq:'cine',post:true,plantImg:false}};
const REC81_NAME={weak:'слабый',mid:'средний',strong:'сильный'},REC81_GQ={eco:'экономно',hd:'HD',cine:'кино'};
function rec81Set(){const i=REC81.info;if(!i)return null;const r={...REC81_SET[i.cls]};if(typeof g3Can==='function'&&!g3Can())r.gfx='2d';return r;}
function rec81Apply(){const r=rec81Set();if(!r)return false;Object.assign(AU.on,r);AU.on.music=AU.on.music!==false;AU.on.sfx=AU.on.sfx!==false;try{localStorage.setItem('avt-audio',JSON.stringify(AU.on));}catch(e){errQuiet(e);}try{auApply();}catch(e){errQuiet(e);}return true;}
function rec81Run(){if(REC81.info||typeof document==='undefined')return;const b=rec81Bench(),cls=rec81Class(b);
  REC81.info={cls,fps:b.ms?Math.min(120,Math.round(1000/b.ms)):0,gpu:b.gpu||'',mem:navigator.deviceMemory||0,cores:navigator.hardwareConcurrency||0,t:Date.now()};
  try{localStorage.setItem(REC81.k,JSON.stringify(REC81.info));}catch(e){errQuiet(e);}
  if(REC81.first){rec81Apply();const r=rec81Set();try{toast(`Настроили под ваш телефон: графика ${r.gfx==='2d'?'простая':REC81_GQ[r.gq]}, звук включён. Изменить — в «Настройках»`);}catch(e){errQuiet(e);}}}
try{if(REC81.first&&typeof window!=='undefined'&&typeof navigator!=='undefined'&&!(typeof global!=='undefined'&&global.__SRC))window.addEventListener('load',()=>setTimeout(()=>{try{rec81Run();}catch(e){errQuiet(e);}},1200));}catch(e){errQuiet(e);}
// «Настройки»: строка о телефоне, ★ у рекомендованного, «Вернуть рекомендованные»
function rec81Mark(h){const r=rec81Set(),i=REC81.info;if(!r||!i||typeof h!=='string')return h;const star=' <span class="rec81">★</span>';
  h=h.replace(new RegExp(`(data-act="gfx" data-v="${r.gfx}"[^>]*>[^<]*)`),'$1'+star).replace(new RegExp(`(data-act="gq" data-v="${r.gq}"[^>]*>[^<]*)`),'$1'+star);
  const head=`<div class="rec81-box"><p class="small">Ваш телефон: <b>${REC81_NAME[i.cls]}</b>${i.fps?` (замер: ${i.fps} кадров в секунду на пробной сцене)`:''} — рекомендуем: графика ${r.gfx==='2d'?'простая':'объёмная'}, ${REC81_GQ[r.gq]}, кино-обработка ${r.post?'вкл':'выкл'}. <span class="rec81">★</span> — рекомендуется для вашего телефона.</p><button class="btn sm" data-act="rec81">Вернуть рекомендованные</button></div>`;
  return h.replace(/(<div class="label" style="margin-top:14px">Графика гонок<\/div>)/,head+'$1');}
{const f0=openSettings;openSettings=function(){try{if(!REC81.info)rec81Run();}catch(e){errQuiet(e);}/* старый игрок: замер — при первом открытии «Настроек» */const os=openSheet;openSheet=function(h,...rest){try{h=rec81Mark(h);}catch(e){errQuiet(e);}return os.call(this,h,...rest);};try{return f0.apply(this,arguments);}finally{openSheet=os;}};}
// в гонке: рывки 10 секунд подряд — один раз за партию предложить «экономно»
const FPS81={last:0,bad:0,shown:false};
// 0.82 (82.9): считается только сам заезд — не постройка трассы, не заставка и не отсчёт; одна долгая остановка кадра — не «10 секунд рывков»;
// в боксах подсказка ждёт; новый заезд — счёт сначала
function fps81On(){const rs=document.getElementById('raceScreen');return !!(rs&&!rs.hidden&&R&&!R.demo&&!R.loading&&!R.film&&!R.done&&R.mode==='drive'&&R.t>0&&AU.on.gq!=='eco'&&AU.on.gfx!=='2d');}
function fps81Tick(dt){FPS81.bad=dt>40?FPS81.bad+Math.min(dt,250):Math.max(0,FPS81.bad-dt*2);return FPS81.bad>10000&&!(R&&R.me&&(R.me.pitT>0||R.me.pitRail));}
function fps81Loop(t){try{if(FPS81.race!==R){FPS81.race=R;FPS81.bad=0;FPS81.last=0;}
    if(!FPS81.shown&&!(G&&G.fps81)&&fps81On()){const dt=FPS81.last?t-FPS81.last:16;FPS81.last=t;
      if(fps81Tick(dt)){FPS81.shown=true;if(G)G.fps81=1;fps81Hint(document.getElementById('raceScreen'));}requestAnimationFrame(fps81Loop);return;}}catch(e){errQuiet(e);}
  FPS81.last=0;setTimeout(()=>requestAnimationFrame(fps81Loop),1000);}
// «Графика упрощена» — маленькой плашкой под верхней строкой, раз за партию (была крупная строка поперёк дороги в каждой гонке)
function low82Note(){if(R&&R.demo)return;if((G&&(G.low82||G.fps81))||document.querySelector('.fps81'))return;if(G)G.low82=1;const rs=document.getElementById('raceScreen');if(!rs)return;
  const d=document.createElement('div');d.className='low82';d.textContent='Графика упрощена · режим «Экономно» — в настройках';rs.appendChild(d);setTimeout(()=>d.remove(),4500);}
function fps81Hint(rs){const d=document.createElement('div');d.className='fps81';d.innerHTML='Гонка идёт рывками — включить «экономно»? <button class="btn sm" data-act="fps81">Включить</button> <button class="iconbtn" aria-label="Закрыть">×</button>';
  d.querySelector('.iconbtn').onclick=()=>d.remove();rs.appendChild(d);setTimeout(()=>d.remove(),15000);}
try{if(typeof requestAnimationFrame==='function'&&!(typeof global!=='undefined'&&global.__SRC))setTimeout(()=>requestAnimationFrame(fps81Loop),3000);}catch(e){errQuiet(e);}
