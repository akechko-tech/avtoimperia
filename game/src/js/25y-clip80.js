/* ================= 0.80, медиа-сессия (ТЗ 8.21; 8.48, п. 1; 8.41, п. 4): ПОГРУЖЕНИЕ-КЛИП, ГОЛОС С ПЕРВОГО КАДРА =================
   Слово автора 9 декабря: «В начале каждой игры должно быть погружение в контекст: описание ситуации, кто есть кто, ситуации, вызова
   и возможных решений. А также амбиции». И следом: «Пусть это будет клип — картинка, текст + голос».
   Слово автора 10 декабря (8.48): «Опять первый вступительный клип сначала без звука, он появляется позже, после паузы».

   1. Голос с первого кадра. Список записей (voice/index.js) грузился через 1,5 с после запуска, запись строки — только в момент показа;
      фильм не ждал ни того, ни другого: кадр уже на экране, голос догонял позже (или читал синтезатор телефона). Теперь титр главы
      стоит, пока не пришли список и первая запись (не дольше 6 секунд), кинохроника перед первым кадром тоже ждёт список.
   2. Погружение-клип после ролика старта (первой главы фильма о герое; у кого фильма нет — в первый месяц): пять частей —
      ситуация, кто есть кто, вызов, пути, амбиция героя; 11–15 кадров, 60–100 секунд. Тексты и кадры — по источникам:
      research/0.80/media/clips/<герой>.json (у каждой фразы адрес), в игру их переводит tools/gen_clip80.py (25y2-clip80-data.js).
      У «своего героя» — по стране и десятилетию старта и происхождению фирмы (0.77): записанные заранее строки газеты первого дня
      (22z-start80.js) и происхождения (10n-origin77.js).
   3. После путей — выбор пути («первый шаг», можно не выбирать), затем «К чему стремитесь вы?» — амбиция игрока с вехами по годам.
      Вехи считаются раз в месяц; взята или упущена — строка в журнале и заметка; ход по вехам — в карточке «Фильм» («Империя»).
   Управление как в фильме о герое: касание или листание — дальше, ◀ — назад, ❚❚ — пауза, «К выбору ▸▸» — сразу к выбору.
   Открыть снова — «Империя» → «Фильм» → «Начало партии».
   Крючков в ядре нет: клип идёт через очередь фильма (pending.saga = 'clip80') — обёртки sagaPlay, sagaAuto, sagaDone, sagaCheck, sagaCard. */

const CLIP80={};          // герой → {y,m,parts:{situation,who,challenge,paths,ambition}} (25y2-clip80-data.js)
const CLIP80_ID='clip80';
const CLIP80_PART={situation:'Ситуация',who:'Кто есть кто',challenge:'Вызов',paths:'Пути',ambition:'Амбиция'};

/* ---------- стиль (в своём файле, style.css не трогаем) ---------- */
function clip80Css(){try{if(typeof document==='undefined'||!document.head||document.getElementById('clip80css'))return;const st=document.createElement('style');st.id='clip80css';
  st.textContent=`.sg-part{font-family:var(--mono);font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#e2c47a;margin-bottom:8px;opacity:.9}
.sg-part i{font-style:normal;color:#cdbf9e;margin-left:8px;letter-spacing:.12em}
.sg-cap{font-family:'Old Standard TT',Georgia,serif;font-size:clamp(20px,4.8vw,32px);line-height:1.3;text-shadow:0 2px 12px rgba(0,0,0,.9);max-width:900px}
.sg-path b{display:block;font-family:'Playfair Display',Georgia,serif;font-weight:900;font-size:clamp(22px,5vw,34px);margin-bottom:6px}
.sg.paused .sg-bg img{transition:none!important}
.sg-amb input{width:100%;margin-top:8px;padding:10px 12px;border-radius:10px;border:1px solid rgba(226,196,122,.55);background:rgba(12,10,8,.7);color:#f4ecd8;font:inherit}
.sg-src{font-family:var(--mono);font-size:10px;color:#a99d80;margin-top:8px;opacity:.8}
.amb80 ul{margin:6px 0 0 18px;padding:0}.amb80 li{margin:2px 0;font-size:13px}.amb80 li.ok{color:var(--good)}.amb80 li.miss{color:var(--bad)}`;
  document.head.appendChild(st);}catch(e){errQuiet(e);}}

/* ---------- 1. голос с первого кадра ---------- */
// Ждёт список записей и саму запись строки (не дольше ms); нет записи — сразу.
function voiceReady80(text,spk,ms){return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res();}};try{setTimeout(fin,ms||6000);}catch(_){fin();}
  try{voiceLoad().then(()=>{const t=String(text||'').trim();if(!t||!voiceDur(t,spk)||!reelVoiceOn())return fin();
    try{const a=new Audio();a.preload='auto';a.oncanplaythrough=fin;a.onloadeddata=fin;a.onerror=fin;a.src=voiceUrl(t,spk);VOICE.pre=a;if(a.load)a.load();}catch(e){fin();}}).catch(fin);}catch(e){fin();}});}
function sagaFirstLine80(ch){const sc=ch&&ch.sc&&ch.sc[0];if(!sc)return null;const raw=sc.say||sc.line||'';let P=null;try{P=sagaVoiceParts(raw,G);}catch(_){errQuiet(_);}return {t:P&&P[0]?P[0]:sagaFill(raw,G),spk:sagaVoiceOf(sc)};}
{const t0=sagaTitle;sagaTitle=function(){const r=t0.apply(this,arguments),Q=SAGAP;if(!Q||Q.clip)return r;clearTimeout(Q.timer);
    const L=sagaFirstLine80(Q.ch);let tt=false,vv=!L;const go=()=>{if(tt&&vv&&SAGAP===Q&&Q.i===-1&&!Q.q)sagaNext();};
    Q.timer=setTimeout(()=>{tt=true;go();},2600);if(L)voiceReady80(L.t,L.spk,6000).then(()=>{vv=true;go();});return r;};}
// кинохроника: перед первым кадром — список записей
{const p0=playReel;playReel=function(id){if(!VOICE.idx&&!VOICE.waitReel80){VOICE.waitReel80=1;const a=arguments,self=this;try{voiceUnlock();}catch(_){errQuiet(_);}
    let fired=false;const run=()=>{if(fired)return;fired=true;p0.apply(self,a);};voiceLoad().then(run);try{setTimeout(run,4000);}catch(_){run();}return;}return p0.apply(this,arguments);};}

/* ---------- 2. клип: кадры по частям ---------- */
function clip80Img(k){if(!k)return '';const im=IMG[k];return im&&im.src?im.src:'';}   // ключ 'c80:<файл Commons>' (MEDIA80_PHOTO, 24n-media80.js) или статья Википедии
// клип героя по истории; у «своего героя» и старта 1895 года — из записанных строк по стране, десятилетию и происхождению
function clip80Of(s){if(!s)return null;const k=s.pioneer,C=CLIP80[k];let y0=s.y;try{y0=gameStartY(s);}catch(_){errQuiet(_);}
  // клип героя написан на его год старта по истории; партия героя с 1895 года (старт 1895) — клип зари автомобиля
  // легендарный сценарий (8.20, 60t-legend80.js основного чата: s.leg.id): клип сценария — его бриф; нет своего — клип героя, если год тот же
  if(s.leg&&s.leg.id){const L=CLIP80['leg:'+s.leg.id];if(L)return L;}
  if(typeof sagaHist==='function'&&sagaHist(s)){if(C&&Math.abs((C.y||y0)-y0)<=1)return C;return y0<1900&&CLIP80.custom1895?CLIP80.custom1895:null;}   // исторический герой не в свой год: в 1895 году — клип зари автомобиля, иначе без клипа
  return clip80Own(s);}
function clip80Own(s){try{if(CLIP80.custom1895&&s.y<1900)return CLIP80.custom1895;const P=[],y=s.y,c=s.country,C=COUNTRIES[c]||{},O=(typeof ORIGINS!=='undefined'&&s.origin&&ORIGINS[s.origin])||null;
  const E=typeof startEra80==='function'?startEra80(s):null,era=(typeof START_ERA_T!=='undefined'?START_ERA_T.filter(x=>x[0]<=y).pop():null);
  const sit=[],e0=E||(era?[y,era[1],era[2]]:(typeof START_ERA_T!=='undefined'?[y,START_ERA_T[0][1],START_ERA_T[0][2]]:null));if(e0)sit.push({say:e0[1]+'. '+e0[2]+'.',img:null});
  const who=[];if(O){who.push({say:O.t,img:null});if(O.has)who.push({say:O.has,img:null});}
  const ch=[];if(O&&O.no)ch.push({say:O.no,img:null});
  if(!sit.length&&!who.length)return null;return {own:1,y,m:s.m,parts:{situation:sit,who,challenge:ch,paths:[],ambition:null}};}catch(e){errQuiet(e);return null;}}
// плоский список кадров клипа
function clip80Frames(C){const F=[];if(!C)return F;const P=C.parts||{};
  ['situation','who','challenge'].forEach(k=>(P[k]||[]).forEach((x,i)=>F.push({part:k,n:i,say:x.say,img:x.img})));
  (P.paths||[]).forEach((x,i)=>F.push({part:'paths',n:i,t:x.t,say:x.say,img:x.img,hist:!!x.hist}));
  const A=P.ambition;if(A){if(A.line)F.push({part:'ambition',who:A.who,line:A.line,when:A.when,img:A.img});else if(A.say)F.push({part:'ambition',say:A.say,img:A.img});}
  return F;}
function clip80Text(f){return f.line||f.say||'';}
function clip80Voice(f){return f.line?voiceOfWho(f.who):SAGA_NARR;}
function clip80Len(C){return clip80Frames(C).reduce((a,f)=>{const t=clip80Text(f),d=voiceDur(t,clip80Voice(f));return a+(d?d+0.6:Math.max(3.8,1.6+t.length/14));},0);}

/* ---------- проигрыватель ---------- */
function clipPlay(replay){const s=G,C=clip80Of(s);if(!C){if(!replay)clip80Done(-1);return;}clip80Css();
  sagaStop();const el=document.createElement('div');el.className='sg';el.id='sagaScreen';
  el.innerHTML=`<div class="sg-bg"><img alt=""></div><div class="sg-shade"></div><div class="sg-bar top"></div><div class="sg-bar bot"></div>
    <div class="sg-body"></div><div class="sg-ctrl"><button class="sg-nav" data-sg="prev" aria-label="Назад">◀</button><button class="sg-nav" data-sg="pause" aria-label="Пауза">❚❚</button><button class="sg-nav" data-sg="next" aria-label="Дальше">▶</button><button class="sg-skip">К выбору ▸▸</button></div><div class="sg-dots"></div>`;
  if(!el.querySelector||!el.querySelector('.sg-skip')){if(!replay)clip80Auto(s);return;}
  document.body.appendChild(el);const P=PIONEERS[s.pioneer]||PIONEERS.custom,F=clip80Frames(C);
  SAGAP={id:CLIP80_ID,clip:1,C,F,ch:{sc:F,t:'Начало партии'},k:0,el,i:-1,replay:!!replay,timer:0,portrait:sagaImg(P.wiki),paused:false};
  try{AU.sagaHold=true;musicPlay();}catch(_){errQuiet(_);}try{voiceUnlock();}catch(_){errQuiet(_);}
  const Q=SAGAP;
  el.querySelector('.sg-skip').onclick=e=>{e.stopPropagation();clip80Paths();};
  el.querySelectorAll('.sg-nav').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.sg;if(k==='prev')clip80Go(Math.max(0,Q.i-1));else if(k==='pause')clip80Pause(!Q.paused);else clip80Next();});
  el.querySelector('.sg-body').onclick=()=>{if(!Q.q)clip80Next();};
  let sx=null,sy=0;el.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;},{passive:true});
  el.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4&&!Q.q){Q.swiped=performance.now();if(dx<0)clip80Next();else clip80Go(Math.max(0,Q.i-1));}});
  el.addEventListener('click',e=>{if(Q.swiped&&performance.now()-Q.swiped<300){e.stopPropagation();e.preventDefault();}},true);
  try{auInit();auReelFanfare();}catch(_){errQuiet(_);}
  // титр: «Начало партии», герой, год и страна — и ждём список записей и первую запись (голос с первого кадра)
  sagaSetBg(clip80Img((F.find(f=>f.img)||{}).img)||Q.portrait);
  const nm=s.pioneer!=='custom'&&PIONEERS[s.pioneer]?PIONEERS[s.pioneer].name:(s.hero||s.company);
  el.querySelector('.sg-body').innerHTML=`<div class="sg-title in"><div class="sg-kick">${esc(nm)} · ${esc((COUNTRIES[s.country]||{}).name||'')}</div><div class="sg-ch">Начало партии</div><div class="sg-t">${esc(String(C.y||s.y))}</div><div class="sg-y">ситуация · кто есть кто · вызов · пути · амбиция</div></div>`;
  clip80Dots();let tt=false,vv=!F[0];const go=()=>{if(tt&&vv&&SAGAP===Q&&Q.i===-1)clip80Next();};
  Q.timer=setTimeout(()=>{tt=true;go();},2600);if(F[0])voiceReady80(clip80Text(F[0]),clip80Voice(F[0]),6000).then(()=>{vv=true;go();});}
function clip80Dots(){const Q=SAGAP;if(!Q||!Q.clip)return;const d=Q.el.querySelector('.sg-dots');if(!d)return;d.innerHTML=Q.F.map((f,k)=>`<i class="${k<Q.i?'done':k===Q.i?'cur':''}"></i>`).join('');}
function clip80Next(){const Q=SAGAP;if(!Q||!Q.clip||Q.q)return;clip80Go(Q.i+1);}
function clip80Pause(on){const Q=SAGAP;if(!Q||!Q.clip)return;Q.paused=on;const b=Q.el.querySelector('[data-sg=pause]');if(b)b.textContent=on?'▶':'❚❚';Q.el.classList.toggle('paused',on);
  clearTimeout(Q.timer);try{voicePause(on);}catch(_){errQuiet(_);}if(!on&&!Q.voiced)Q.timer=setTimeout(()=>clip80Next(),Math.max(800,Q.left||1500));
  if(on)Q.left=Math.max(600,(Q.until||0)-performance.now());}
function clip80Go(i){const Q=SAGAP;if(!Q||!Q.clip)return;if(Q.q){Q.q=0;Q.el.querySelector('.sg-skip').style.visibility='';}if(Q.paused)clip80Pause(false);clearTimeout(Q.timer);voiceStop();Q.i=i;
  const f=Q.F[i];if(!f){clip80Paths();return;}
  if(f.img)sagaSetBg(clip80Img(f.img)||Q.portrait);else if(i===0)sagaSetBg(Q.portrait);
  const prev=Q.F[i-1],head=!prev||prev.part!==f.part,lab=CLIP80_PART[f.part]||'';
  const txt=clip80Text(f),body=f.line?`<div class="sg-line in"><div class="sg-part">${esc(lab)}</div><div class="sg-who">${esc(f.who||'')}${f.when?' · '+esc(String(f.when)):''}</div><p>«${esc(txt.replace(/^[«"]|[»"]$/g,''))}»</p></div>`
    :f.part==='paths'?`<div class="sg-say sg-path in"><div class="sg-part">${esc(lab)}<i>${f.hist?'как было в истории':'другой путь'}</i></div><b>${esc(f.t||'')}</b><p class="sg-cap">${esc(txt)}</p></div>`
    :`<div class="sg-say in"><div class="sg-part">${esc(lab)}${head?'':''}</div><p class="sg-cap">${esc(txt)}</p></div>`;
  Q.el.querySelector('.sg-body').innerHTML=body;clip80Dots();
  const nx=Q.F[i+1];if(nx)try{voicePreload(clip80Text(nx),clip80Voice(nx));}catch(_){errQuiet(_);}
  const t0=performance.now(),need=Math.max(3.8,1.6+txt.length/14)*1000;Q.voiced=false;
  const d=voiceSay(txt,clip80Voice(f),()=>{if(SAGAP===Q&&!Q.q&&Q.i===i&&!Q.paused){clearTimeout(Q.timer);const el=performance.now()-t0;Q.timer=setTimeout(()=>clip80Next(),el<need*0.6?need-el:500);}});
  Q.voiced=!!d;const wait=(d?d+6:need/1000)*1000;Q.until=performance.now()+wait;Q.timer=setTimeout(()=>{if(SAGAP===Q&&Q.i===i)clip80Next();},wait);}
// выбор пути: «первый шаг», можно не выбирать
function clip80Paths(){const Q=SAGAP;if(!Q||!Q.clip)return;clearTimeout(Q.timer);voiceStop();const s=G,P=(Q.C.parts||{}).paths||[];Q.q=1;Q.i=Q.F.length;clip80Dots();
  Q.el.querySelector('.sg-skip').style.visibility='hidden';
  if(!P.length){clip80Amb();return;}
  const S=s.clip80||{},q='Какой путь выберете?';
  if(Q.replay){const k=S.path,o=P[k];Q.el.querySelector('.sg-body').innerHTML=`<div class="sg-q in"><h3>${q}</h3>${o?`<p class="sg-res">Ваш путь: «${esc(o.t)}».</p>`:'<p class="sg-res">Путь не выбран.</p>'}${S.amb?`<p class="sg-res">Ваша амбиция: «${esc(amb80Name(S))}».</p>`:''}<button class="sg-o" data-k="-1"><b>Закрыть</b></button></div>`;
    Q.el.querySelector('.sg-o').onclick=e=>{e.stopPropagation();sagaStop();};return;}
  Q.el.querySelector('.sg-body').innerHTML=`<div class="sg-q in"><h3>${q}</h3>${P.map((o,i)=>`<button class="sg-o" data-k="${i}"><b>${esc(o.t)}</b><small>${o.hist?'как было в истории':'другой путь'}</small></button>`).join('')}<button class="sg-o" data-k="-1"><b>Пока не выбирать</b><small>решите по ходу партии</small></button></div>`;
  Q.el.querySelectorAll('.sg-o').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=+b.dataset.k;const S2=s.clip80=s.clip80||{};S2.path=k;
    if(k>=0){addLog(`🎬 Начало партии: выбран путь «${P[k].t}».`,'hist');}clip80Amb();});
  try{voiceSay(q,SAGA_NARR);}catch(_){errQuiet(_);}}
// «К чему стремитесь вы?»
function clip80Amb(){const Q=SAGAP;if(!Q||!Q.clip)return;voiceStop();const s=G,q='К чему стремитесь вы?';Q.q=1;
  if(Q.replay){sagaStop();return;}
  const L=amb80List(s);
  Q.el.querySelector('.sg-body').innerHTML=`<div class="sg-q sg-amb in"><h3>${q}</h3>${L.map(a=>`<button class="sg-o" data-amb="${a.id}"><b>${esc(a.n)}</b><small>${esc(a.d)}</small></button>`).join('')}
    <input type="text" maxlength="80" placeholder="Своя амбиция — напишите" aria-label="Своя амбиция"><button class="sg-o" data-amb="own"><b>Моя амбиция</b><small>своими словами, без вех</small></button></div>`;
  Q.el.querySelectorAll('.sg-o').forEach(b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.amb;let txt='';if(id==='own'){const inp=Q.el.querySelector('.sg-amb input');txt=String(inp&&inp.value||'').trim().slice(0,80);if(!txt){try{inp.focus();}catch(_){errQuiet(_);}return;}}
    amb80Set(s,id,txt);clip80Done(1);});
  const inp=Q.el.querySelector('.sg-amb input');if(inp){inp.onclick=e=>e.stopPropagation();inp.onpointerup=e=>e.stopPropagation();}
  try{voiceSay(q,SAGA_NARR);}catch(_){errQuiet(_);}}
function clip80Done(k){const s=G;if(s){const S=s.clip80=s.clip80||{};S.seen=1;const i=s.pending.findIndex(p=>p.saga===CLIP80_ID);if(i>=0)s.pending.splice(i,1);}
  sagaStop();try{save();render();}catch(_){errQuiet(_);}}
// без экрана (проверки, бот): клип засчитан, путь не выбран, амбиция — «повторить историю»
function clip80Auto(s){const S=s.clip80=s.clip80||{};S.seen=1;if(S.path===undefined)S.path=-1;if(!S.amb)amb80Set(s,'hist','');const i=s.pending.findIndex(p=>p.saga===CLIP80_ID);if(i>=0)s.pending.splice(i,1);}

/* ---------- 3. амбиция игрока и вехи ---------- */
const AMB80=[
  {id:'hist',n:'Повторить историю',d:'выпуск по годам — как у настоящей марки'},
  {id:'beat',n:'Превзойти историю',d:'в полтора раза больше, чем было на деле'},
  {id:'first',n:'Первый в своей стране',d:'обогнать крупнейшую марку страны'},
  {id:'world',n:'Мировая империя',d:'дилеры и продажи по всему миру'},
  {id:'race',n:'Король гонок',d:'победы и титулы'},
  {id:'sky',n:'Хозяин неба',d:'свои аэропланы в небе'}];
function amb80List(s){return AMB80.filter(a=>a.id!=='sky'||(s.y<1990));}
function amb80Name(S){if(!S||!S.amb)return '';if(S.amb==='own')return S.ambText||'своя';const A=AMB80.find(a=>a.id===S.amb);return A?A.n:'';}
function amb80Hist(s){try{const cp=(typeof sagaTwin==='function'?sagaTwin(s):null)||(typeof heroBrand==='function'?heroBrand(s.pioneer):null);return cp&&cp.v?cp:null;}catch(e){return null;}}
// выпуск настоящей марки в году y (как у соперника в игре: до 1930 года — ряд марки, потом — ряд 0.60)
function amb80HistVol(cp,y){try{return cp.until&&y>=cp.until?0:cp.c60&&y>=1930&&typeof comp60Vol==='function'?comp60Vol(cp,y):(()=>{const K=Object.keys(cp.v).map(Number);return y<=Math.max(...K)+1?tabAt(cp.v,y,true):0;})();}catch(e){return 0;}}
function amb80Moto(s){return !!(s.motoStart!=null||(s.models||[]).some(m=>isMoto(m)&&(m.status==='prod'||m.status==='sale'))&&!(s.models||[]).some(m=>!isMoto(m)&&(m.status==='prod'||m.status==='sale')));}
function amb80Rnd(n){if(n<100)return Math.max(10,Math.round(n/10)*10);const p=Math.pow(10,Math.floor(Math.log10(n))-1);return Math.round(n/p)*p;}
// вехи: [{y, k (что мерить), v (сколько), t (подпись)}] — до 1999 года
function amb80Steps(s,id){const y0=Math.floor(s.y0!=null?s.y0:s.y),Y=[5,10,20,30].map(d=>y0+d).filter(y=>y<=1999),cp=amb80Hist(s),mo=amb80Moto(s),U=mo?'мотоциклов':'машин',L=[];
  if(id==='hist'||id==='beat'){const k=id==='beat'?1.5:1;
    Y.forEach(y=>{let v=0,est=false;if(cp)v=amb80HistVol(cp,y+0.5);if(!(v>0)){v=[1000,10000,50000,150000][Y.indexOf(y)]||150000;est=true;}
      const n=amb80Rnd(v*k);L.push({y,k:'year',v:n,t:`${y}: ${fmtN(n)} ${U} за год${est?' (мерка игры)':''}`});});}
  else if(id==='first'){[y0+10,y0+20].filter(y=>y<=1999).forEach(y=>L.push({y,k:'top',v:1,t:`${y}: первая марка страны по выпуску за год`}));}
  else if(id==='world'){[[y0+5,3],[y0+15,6],[y0+25,10]].filter(x=>x[0]<=1999).forEach(([y,n])=>L.push({y,k:'lands',v:n,t:`${y}: дилеры в ${n} ${plural(n,'стране','странах','странах')}`}));}
  else if(id==='race'){[[y0+5,'win',1,'первая победа в гонке'],[y0+10,'win',10,'10 побед'],[y0+15,'king',1,'титул чемпиона']].filter(x=>x[0]<=1999).forEach(([y,k,v,t])=>L.push({y,k,v,t:`${y}: ${t}`}));}
  else if(id==='sky'){[[y0+5,'air',1,'первый проданный аэроплан'],[y0+15,'air',100,'100 проданных аэропланов']].filter(x=>x[0]<=1999).forEach(([y,k,v,t])=>L.push({y,k,v,t:`${y}: ${t}`}));}
  return L;}
function amb80Set(s,id,txt){const S=s.clip80=s.clip80||{};S.amb=id;S.ambText=txt||'';S.steps=id==='own'?[]:amb80Steps(s,id).map(x=>({...x,st:0}));S.ambAt=mi(s);
  addLog(`🎯 Ваша амбиция: «${amb80Name(S)}»${S.steps.length?'. Вехи: '+S.steps.map(x=>x.t).join('; '):''}.`,'hist');}
// мерки
function amb80Now(s,k){if(k==='year')return amb80Moto(s)?Math.max(s.myearPrev||0,s.myearSold||0):Math.max(s.peakLast||0,s.yearSold||0);
  if(k==='win')return (s.raceLog||[]).filter(r=>r.place===1).length;if(k==='king')return (s.titles||[]).filter(t=>/^king-/.test(t.id||'')).length;
  if(k==='air')return (s.air&&s.air.sold)||0;
  if(k==='lands'){let n=0;for(const c in COUNTRIES)if(c===s.country||dealerCount(s,c)>0)n++;return n;}
  if(k==='top'){const me=amb80Moto(s)?(s.myearPrev||0):(s.peakLast||0);let best=0;try{(COMPS[s.country]||[]).forEach(cp=>{if(pkIs(cp,s))return;best=Math.max(best,compVol(cp,s));});}catch(e){errQuiet(e);}return me>0&&me>=best?1:0;}
  return 0;}
// раз в месяц: веха взята — заметка; год вехи прошёл (январь следующего) — упущена
function amb80Check(s){const S=s&&s.clip80;if(!S||!S.steps||!S.steps.length||s.over)return;
  S.steps.forEach(x=>{if(x.st)return;const v=amb80Now(s,x.k);
    if(v>=x.v){x.st=1;x.at=s.y;const t=`Веха амбиции «${amb80Name(S)}» взята${s.y<x.y?' раньше срока':''}: ${x.t}.`;addLog('🎯 '+t,'good');
      try{pushEvent({own:1,kicker:'Ваша амбиция',title:'Веха взята',text:t,choices:[['Дальше','ok']]},true);}catch(e){errQuiet(e);}}
    else if(s.y>x.y){x.st=-1;x.at=s.y;addLog(`🎯 Веха амбиции «${amb80Name(S)}» упущена: ${x.t} (сейчас — ${fmtN(v)}).`,'bad');}});}
function amb80Box(s){const S=s&&s.clip80;if(!S||!S.amb)return '';const st=S.steps||[];
  return `<div class="sg-now amb80"><b>Ваша амбиция: ${esc(amb80Name(S))}</b>${st.length?`<ul>${st.map(x=>`<li class="${x.st>0?'ok':x.st<0?'miss':''}">${x.st>0?'✓':x.st<0?'✗':'○'} ${esc(x.t)}${x.st?'':` — сейчас ${fmtN(amb80Now(s,x.k))}`}</li>`).join('')}</ul>`:''}</div>`;}

/* ---------- 4. обёртки: клип — через очередь фильма ---------- */
{const p0=sagaPlay;sagaPlay=function(id,replay){if(id===CLIP80_ID)return clipPlay(replay);return p0.apply(this,arguments);};}
{const a0=sagaAuto;sagaAuto=function(s,id){if(id===CLIP80_ID)return clip80Auto(s);return a0.apply(this,arguments);};}
// клип — только в начале партии (первый год): в сохранении 1961 года он сам не всплывает, его можно открыть в «Империи»
function clip80Early(s){try{return yf(s)-gameStartY(s)<=1;}catch(e){return false;}}
function clip80Want(s){if(!s||s.over||(s.clip80&&s.clip80.seen)||!clip80Early(s))return false;if(s.pending.some(p=>p.saga===CLIP80_ID))return false;if(!clip80Of(s))return false;
  const L=sagaList(s),first=L[0],S=s.saga||{};if(first&&first.when==='start'&&!(S.seen||[]).includes(first.id))return false;return true;}
function clip80Queue(s){if(!clip80Want(s))return false;s.pending.push({saga:CLIP80_ID,title:'Начало партии: ситуация, кто есть кто, вызов, пути, амбиция',text:'',choices:[['Смотреть','saga']]});return true;}
// после ролика старта (первой главы) — сразу клип
{const d0=sagaDone;sagaDone=function(id,k){const s=G,L=s?sagaList(s):[],first=L[0]&&L[0].id===id;d0.apply(this,arguments);if(first&&s&&clip80Queue(s)){try{save();render();}catch(_){errQuiet(_);}}};}
// раз в месяц: клип (если фильма нет) и вехи амбиции; главы фильма ждут, пока клип в очереди
{const c0=sagaCheck;sagaCheck=function(s){if(s&&!s.over){try{amb80Check(s);}catch(e){errQuiet(e);}try{if(clip80Queue(s))return;}catch(e){errQuiet(e);}}return c0.apply(this,arguments);};}
// карточка «Фильм»: «Начало партии» — смотреть снова, амбиция и вехи
{const k0=sagaCard;sagaCard=function(s){let h='';try{h=k0.apply(this,arguments);}catch(e){errQuiet(e);}
  const C=clip80Of(s),seen=s&&((s.clip80&&s.clip80.seen)||!clip80Early(s));if(!C)return h;
  const btn=`<button class="sg-li ${seen?'got':''}" ${seen?`data-act="sagaReplay" data-k="${CLIP80_ID}"`:'disabled'}><b>▶ Начало партии</b><small>${seen?'ситуация, кто есть кто, вызов, пути, амбиция — смотреть снова ▸':'откроется после первой главы'}</small></button>`+amb80Box(s);
  if(!h)return `<section class="card sg-card" id="sec-saga"><div class="row"><h2>🎬 Начало партии</h2></div><div class="sg-list">${btn}</div></section>`;
  return h.replace('<div class="sg-list">','<div class="sg-list">'+btn);};}
// Сохранения 0.77 у Таты, Жао Биня, Ламборгини и Чона: свой фильм появился в середине партии. Главы, чьё время прошло больше двух лет назад,
// не идут подряд и не дают прибавок задним числом — они уже «показаны» (смотреть — в карточке фильма); дальше фильм идёт как обычно.
const SAGA80_NEW=['tata','rao','lamborghini','chung'];
function saga80Catch(s){if(!s||!SAGA80_NEW.includes(s.pioneer))return;const S=s.saga=s.saga||{seen:[],pick:{},last:-99,t0:mi(s)};if(S.m80)return;S.m80=1;S.seen=S.seen||[];
  const L=SAGA[s.pioneer]||[];let n=0;L.forEach((c,i)=>{if(i>0&&c.y>0&&c.y<s.y-2&&!S.seen.includes(c.id)){S.seen.push(c.id);n++;}});
  if(L[0]&&s.y>L[0].y+2&&!S.seen.includes(L[0].id)){S.seen.push(L[0].id);n++;}
  if(n)try{addLog(`🎬 Фильм «${PIONEERS[s.pioneer].name}»: ${n} ${plural(n,'глава','главы','глав')} о прошлых годах — в «Империи», дальше фильм пойдёт по ходу партии.`,'hist');}catch(e){errQuiet(e);}}
{const c1=sagaCheck;sagaCheck=function(s){try{saga80Catch(s);}catch(e){errQuiet(e);}return c1.apply(this,arguments);};}
// 0.85: снимки кадров клипов — тоже в списке фото (раньше кадр оставался без снимка, если статьи не было в других списках)
{const t0=allTitles;allTitles=function(){const S=new Set(t0.apply(this,arguments));for(const k in CLIP80){const P=CLIP80[k].parts||{};['situation','who','challenge','paths'].forEach(q=>(P[q]||[]).forEach(x=>{if(x.img)S.add(x.img);}));if(P.ambition&&P.ambition.img)S.add(P.ambition.img);}return [...S];};}
