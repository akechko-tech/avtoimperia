/* ================= 0.89 (89.6): НАХОДКИ ИЗ ЗАПИСЕЙ ИГРОКОВ — голос на iPhone и возврат 3D после сворачивания =================
   1. ДИКТОР НА iPhone. Записи лежат в релизах GitHub, а те отдают их как «файл для скачивания»: Content-Type application/octet-stream,
      Content-Disposition attachment и без Access-Control-Allow-Origin. Проигрыватель Safari такой ответ может не принять, а fetch
      (штурман ралли, голоса толпы) не читает его ни в одном браузере. Сайт Pages отдаёт те же файлы как audio/mp3 и с разрешением *.
      MEDIA89.voice — адрес зеркала: https, в конце «/», внутри <первый знак>/<хэш>.mp3. Пусто — всё как прежде. Вторая попытка
      той же фразы (25y4-voice81.js) всегда идёт в релиз: зеркало недоступно — голос не пропадает. music — то же для записей музыки: <id>.m4a.
   2. ВИДЕОКАРТА. Телефон отбирает её у свёрнутой игры. Было: гонка до конца шла упрощённой картинкой, полёт обрывался «по расчёту»,
      а после возврата той же видеокарты завод, студия и самолёты брали сетки и буферы, которых в ней уже нет.
      Стало: заезд и полёт замирают, сцена собирается заново, игра идёт с того же места; не вышло — прежний запасной путь. */
const MEDIA89={voice:'',music:''};
function mediaOk89(u){return /^https:\/\/[\w.-]+\/(?:[\w.\/-]*\/)?$/.test(String(u||''));}
{const f0=voiceUrl;voiceUrl=function(text,spk,alt){if(alt||!mediaOk89(MEDIA89.voice))return f0(text,spk);const h=voiceHash(text,spk);return MEDIA89.voice+h[0]+'/'+h+'.mp3';};}
function musicUrl89(id,alt){return (!alt&&mediaOk89(MEDIA89.music)?MEDIA89.music:MEDIA_REL+'music/')+id+'.m4a';}

const GL89={wait:2500,max:3,poll:200,on:null,args:null,stat:{race:0,fly:0,fail:0}};
// новый контекст (или прежний после возврата): всё, что лежало в видеокарте вне G3.cache, — заново
function gl89Forget(){try{PLG.gl=null;PLG.sc=null;PLG.ready=false;if(PLG.busy)gl89Plant();}catch(e){errQuiet(e);}try{STU.gl=null;STU.fb=null;STU.w=STU.h=0;STU.floor=null;STU.floorGL=null;}catch(e){errQuiet(e);}
  try{AIR3D_CACHE.clear();}catch(e){errQuiet(e);}}
// сцена завода собиралась как раз в миг потери: часть её сеток — из прежнего контекста; дождаться конца сборки и собрать снова
function gl89Plant(){if(GL89.pt)return;GL89.pt=setInterval(()=>{if(PLG.busy)return;clearInterval(GL89.pt);GL89.pt=0;PLG.sc=null;PLG.gl=null;try{if(document.getElementById('plantBox'))plgMount();}catch(e){errQuiet(e);}},150);}
if(typeof g3Init==='function'){const f0=g3Init;g3Init=function(){const g0=G3.gl,c0=G3.cache,r=f0.apply(this,arguments);if(r&&(G3.gl!==g0||G3.cache!==c0))gl89Forget();return r;};}
function gl89Busy(){return typeof R!=='undefined'&&!!R&&!R.done&&!R.demo||typeof FL!=='undefined'&&FL.on;}
// пока идёт заезд или полёт, завод под ними не пересобирается: он вернётся при выходе
{const f0=gl82Redraw;gl82Redraw=function(){if(gl89Busy())return;return f0.apply(this,arguments);};}
function gl89Note(on){let el=document.getElementById('gl89');if(!on){if(el)el.remove();return;}if(!el){el=document.createElement('div');el.id='gl89';el.setAttribute('role','status');el.textContent='Возвращаем картинку…';document.body.appendChild(el);}}
/* Ждать видеокарту и собрать сцену. live — жив ли ещё этот заезд; build — собрать (может бросить ошибку); end(ok) — что дальше.
   Пока игра свёрнута, время ожидания не идёт. Не вернулась за GL89.wait — новый холст. */
function gl89Wait(mood,live,build,end){const T=GL89.on={};let ms=0,t=performance.now(),fresh=0;gl89Note(1);
  const fin=ok=>{if(GL89.on===T){GL89.on=null;gl89Note(0);}end(ok);},off=()=>{if(GL89.on===T){GL89.on=null;gl89Note(0);}};
  const step=()=>{if(!live()){off();return;}const now=performance.now();if(!document.hidden)ms+=Math.min(now-t,1000);t=now;
    if(document.hidden||G3.lost&&ms<GL89.wait){setTimeout(step,GL89.poll);return;}
    if(G3.lost){if(fresh++||!gl82Fresh(true)){fin(false);return;}}
    let ok=false;try{ok=g3Init(document.getElementById('rgl'));}catch(e){errQuiet(e);}
    if(!ok){if(ms<GL89.wait*3){setTimeout(step,GL89.poll*2);return;}fin(false);return;}
    const gl=G3.gl;texPrepare(mood,res=>{if(!live()){off();return;}
      if(G3.lost||G3.gl!==gl){ms=0;if(T.n=(T.n||0)+1,T.n<3){setTimeout(step,GL89.poll);return;}fin(false);return;}   // отобрали ещё раз, пока грузились материалы
      if(!res){fin(false);return;}let good=true;try{build();}catch(e){errNote(e,'3D · возврат сцены');good=false;}fin(good);});};
  setTimeout(step,GL89.poll);}
/* ---------- гонка ---------- */
function gl89Race(after){const R0=R;if(!R0||R0.done||R0.demo||!r3dWanted()||(R0.gl89||0)>=GL89.max)return false;if(R0.rec89)return true;R0.gl89=(R0.gl89||0)+1;R0.rec89=1;
  const keep={hook:R3.camHook,tg:R3.camTarget,p30:R3.p30,load:R0.loading};R0.loading=true;
  gl89Wait(R0.wx.mood,()=>R===R0&&!R0.done,()=>{r3dSetup();if(keep.hook)R3.camHook=keep.hook;if(keep.tg)R3.camTarget=keep.tg;if(keep.p30)R3.p30=keep.p30;R0.cars.forEach(c=>{c.v3=null;});R0.gl=true;},
    ok=>{if(R!==R0||R0.done)return;R0.rec89=0;R0.loading=false;R0.lastT=performance.now();if(ok)GL89.stat.race++;else{GL89.stat.fail++;after();}});
  return true;}
{const f0=r3dFail;r3dFail=function(why){const me=this,a=arguments;if(why==='lost'&&gl89Race(()=>f0.apply(me,a)))return;return f0.apply(this,arguments);};}
// видеокарту отобрали, пока гонка ещё грузилась
{const f0=render2dFallback;render2dFallback=function(){const r=f0.apply(this,arguments);if(G3.lost)setTimeout(()=>{if(R&&!R.done&&!R.gl&&!R.loading)gl89Race(()=>{const g=document.getElementById('rgl');if(g)g.hidden=true;document.getElementById('rcv').hidden=false;});},0);return r;};}
/* ---------- полёт ---------- */
{const f0=fwBuild;fwBuild=function(){if(FL.on)GL89.args=[...arguments];return f0.apply(this,arguments);};}
function gl89FlyBuild(W0){const mood=FL.mi.mood||'clear',t=tNow(G),M=FL.mi;FW=null;fwBuild(...GL89.args);FW.objOpt=W0.objOpt;FW.sunAz=W0.sunAz;FW.loading=true;const e0=FWR.E;fwPrepare(mood);if(e0)FWR.E=e0;FW.parts=W0.parts||[];
  FWR.sky=G3.cache.tx&&G3.cache.tx.sky[mood];FWR.postOn=!!(G3.postOK&&gq().post&&!(AU.on&&AU.on.post===false));
  FL.meMesh=air3dMesh(FL.cfg.md,t,G.country);M.rivals.forEach(k=>{k.mesh=air3dMesh(k.md,t,'');});setTimeout(()=>{if(FW)FW.loading=false;},2500);}
function gl89Fly(after){const M=FL.mi,W0=FW;if(!FL.on||!M||!W0||!GL89.args||(M.gl89||0)>=GL89.max)return false;if(M.rec89)return true;M.gl89=(M.gl89||0)+1;M.rec89=1;
  gl89Wait(M.mood||'clear',()=>FL.on&&FL.mi===M,()=>gl89FlyBuild(W0),ok=>{if(!FL.on||FL.mi!==M)return;M.rec89=0;FLY.last=performance.now();if(ok)GL89.stat.fly++;else{GL89.stat.fail++;if(!FW)FW=W0;after();}});
  return true;}
{const f0=flyFail;flyFail=function(e){const me=this,a=arguments;if((G3.lost||!G3.gl||/^lost$/.test(String(e&&e.message)))&&gl89Fly(()=>f0.apply(me,a)))return;return f0.apply(this,arguments);};}
// пока сцена собирается, полёт стоит: ни время, ни самолёт не движутся
{const f0=flyTick;flyTick=function(){if(FL.mi&&FL.mi.rec89)return;if(G3.lost||!G3.gl)throw new Error('lost');return f0.apply(this,arguments);};}
if(typeof document!=='undefined'&&document.head&&document.head.appendChild){const st=document.createElement('style');st.textContent='#gl89{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:95;pointer-events:none;background:rgba(20,18,16,.82);color:#f1e6c8;font-size:15px;line-height:1.3;padding:12px 18px;border-radius:12px;text-align:center}';document.head.appendChild(st);}

/* ================= 0.89 (89.6, пп. 3, 4): ЧЕМ КОНЧИЛСЯ ПРОШЛЫЙ СЕАНС И ГДЕ ИГРОК БРОСИЛ НАЧИНАТЬ ПАРТИЮ =================
   prev — событие при запуске: прошлый сеанс закончен штатно (ok 1) или оборван и как именно (end), на каком экране, сколько минут, был ли свёрнут, терялся ли 3D.
   ngleave — игрок ушёл, начав собирать партию и не сделав первого хода: на каком шаге и сколько секунд он его видел. */
/* end: reload — страницу обновил игрок; closed — закрыл; tab — закрыл вкладку или приложение, игра открыта в новой; bg — система убрала свёрнутую игру;
   crash — оборвалась на глазах у игрока; discard — вкладку выгрузил Chrome. gap — секунд от последней записи до этого запуска. iOS после своей
   перезагрузки тоже говорит «reload», поэтому судим по тому, успела ли страница попрощаться (pagehide → closed). */
function prev89(){const p=SESS82.prev,how=SESS82.how,c=SESS82.cur;if(!p)return null;const end=how==='discard'?'discard':p.closed?(how==='reload'?'reload':'closed'):how==='closed'?'tab':p.hid?'bg':'crash';
  return {ok:end==='reload'||end==='closed'||end==='tab'?1:0,end,gap:c&&p.hb?Math.round((c.t0-p.hb)/1000):-1,scene:p.ng?'ng':p.on?(p.scene||'tab:'+(p.tab||'')):'menu',min:Math.round(((p.hb||p.t0)-p.t0)/6000)/10,hid:p.hid?1:0,gl:p.gl||0,pmem:p.mem||0};}
{const f0=sess82Where;sess82Where=function(){const c=f0.apply(this,arguments);c.ng=NGR88.on?1:0;return c;};}
{const f0=tele88Hello;tele88Hello=function(){const was=TELE88.hello,r=f0.apply(this,arguments);try{if(!was&&TELE88.hello){const o=prev89();if(o)tele88('prev',o);}}catch(e){errQuiet(e);}return r;};}
const NGS89={steps:['new','dir','country','hero','start','plant'],cur:'',at:0,sent:''};
function ngStep89(k){if(NGR88.on)return;const S=NGS89.steps,a=S.indexOf(NGS89.cur),b=S.indexOf(k);if(k==='new'&&a>=0&&a<S.indexOf('start')||b>=0&&b<a&&k!=='new')return;if(k!==NGS89.cur){if(k==='new')NGS89.sent='';NGS89.cur=k;NGS89.at=Date.now();}}
function ngLeave89(){const k=NGS89.cur;if(!k||NGS89.sent===k)return false;NGS89.sent=k;return tele88('ngleave',{step:k,stepn:NGS89.steps.indexOf(k)+1,secs:Math.round((Date.now()-NGS89.at)/1000)});}
{const f0=openNewGame;openNewGame=function(){ngStep89('new');return f0.apply(this,arguments);};}
for(const [a,k] of [['ngDir','dir'],['country','country'],['rcountry','country'],['pion','hero'],['rpick','hero']]){const f0=ACT[a];if(f0)ACT[a]=function(){const r=f0.apply(this,arguments);ngStep89(k);return r;};}
for(const a of ['startgame','startracer']){const f0=ACT[a];if(f0)ACT[a]=function(){const r=f0.apply(this,arguments);if(G&&MS.hidden)ngStep89('start');return r;};}
{const f0=closePaper;closePaper=function(){const was=NGS89.cur==='start'&&!PW.hidden,r=f0.apply(this,arguments);if(was)ngStep89('plant');return r;};}   // первую газету закрыл — видит завод
{const f0=step;step=function(){const r=f0.apply(this,arguments);if(r!==false&&!NGR88.on&&(NGS89.cur==='start'||NGS89.cur==='plant')){NGS89.cur='';NGS89.sent='';}return r;};}
{const f0=ACT.continue;if(f0)ACT.continue=function(){NGS89.cur='';return f0.apply(this,arguments);};}

/* ================= 0.89 (89.4): ОЦЕНКА, ОТЗЫВ, «СООБЩИТЬ ОБ ОШИБКЕ» =================
   Строка из пяти звёзд — внизу уже открытого экрана (итоги гонки, итоги года, новая модель): одно касание, и её нет. После 1–3 звёзд — поле
   «Что мешало?», по желанию. Не тронул — ничего. Когда можно показать, решает fbMay89. Отзыв — отдельная очередь (FB89.q): «Отправить» —
   согласие только на это сообщение, общий сбор (76a) не включается, а его выключение отзыв не стирает. Под автопроверкой не уходит ничего. */
const FB89={k:'avt-fb89',q:'avt-fb89q',shown:0,errAt:0,busy:0,timer:0,hold:60000,max:1000,runs:3,play:1800,
  ask:{race:'Как вам заезд?',year:'Как вам ведение фирмы?',model:'Как вам конструктор?',all:'Отзыв автору'}};
function fbSt89(){let o=null;try{o=JSON.parse(localStorage.getItem(FB89.k)||'null');}catch(e){errQuiet(e);}o=o&&typeof o==='object'?o:{};if(o.ver!==GAME_VER){o.ver=GAME_VER;o.done={};o.miss=0;}o.done=o.done||{};o.t=o.t||0;o.runs=o.runs||0;return o;}
function fbPut89(o){try{localStorage.setItem(FB89.k,JSON.stringify(o));}catch(e){errQuiet(e);}}
function fbCan89(){return tele88Can();}
function fbAuto89(){try{return !!(navigator.webdriver&&!window.FB89_FORCE);}catch(e){return false;}}
// показать ли строку вида k: третий запуск или полчаса игры; одна за сеанс; вид — раз на сборку; две подряд не тронули — тишина до новой сборки
function fbMay89(k){if(!fbCan89()||fbAuto89()||FB89.shown||Date.now()-FB89.errAt<60000)return false;const s=G,o=fbSt89();if(!s||s.over||s.bust||NGR88.on)return false;
  if(o.runs<FB89.runs&&o.t<FB89.play)return false;if(o.done[k]||o.miss>=2||!(o.yr||k==='year'))return false;
  if(typeof R!=='undefined'&&R&&!R.demo&&!R.done||FL.on)return false;return !document.getElementById('tele88')&&!document.getElementById('lang88');}
const fbStars89=n=>`<div class="fb89s" role="group" aria-label="Оценка">${[1,2,3,4,5].map(i=>`<button type="button" class="fb89b${i<=n?' on':''}" data-act="fbStar89" data-v="${i}" aria-label="${i} из 5">★</button>`).join('')}</div>`;
const fbNote89='<p class="small muted" style="margin-top:8px">Автор получит эти слова, версию игры и модель телефона.</p>';
function fbRow89(k,box,again){if(!box||box.querySelector('.fb89')||!again&&!fbMay89(k))return false;if(!again){const o=fbSt89();FB89.shown=1;o.done[k]=1;o.miss=(o.miss||0)+1;fbPut89(o);}   // тронет — счёт обнулится
  const el=document.createElement('div');el.className='fb89';el.dataset.k=k;el.innerHTML=`<span>${FB89.ask[k]}</span>${fbStars89(0)}`;box.appendChild(el);return true;}
ACT.fbStar89=(d,ev)=>{const v=+d.v,b=document.querySelector('.fb89.cur89 [data-v="'+v+'"]')||document.querySelector('.fb89 [data-v="'+v+'"]'),el=b&&b.closest('.fb89');if(!el)return;const k=el.dataset.k;
  if(k==='all'){el.dataset.n=v;el.querySelectorAll('.fb89b').forEach(x=>x.classList.toggle('on',+x.dataset.v<=v));return;}
  FB89.md=0;const o=fbSt89();o.miss=0;fbPut89(o);const id=fbSend89({kind:k,stars:v},v<4);if(v>=4){el.innerHTML='<span>Спасибо!</span>';setTimeout(()=>el.remove(),1600);return;}
  el.dataset.id=id;el.innerHTML=`<span>Спасибо! Что мешало?</span><textarea class="fb89t" rows="2" maxlength="${FB89.max}" aria-label="Что мешало"></textarea><div class="btns"><button class="btn primary" data-act="fbText89">Отправить</button><button class="btn ghost" data-act="fbNo89">Не сейчас</button></div>`;try{el.scrollIntoView({block:'end'});}catch(e){errQuiet(e);}};
ACT.fbText89=()=>{const el=document.querySelector('.fb89[data-id]');if(!el)return;const t=el.querySelector('textarea').value;fbWords89(el.dataset.id,t);el.innerHTML='<span>Спасибо!</span>';setTimeout(()=>el.remove(),1600);};
ACT.fbNo89=()=>{const el=document.querySelector('.fb89[data-id]');if(el){fbWords89(el.dataset.id,'');el.remove();}};
/* ---------- очередь отзывов ---------- */
function fbQ89(){try{const a=JSON.parse(localStorage.getItem(FB89.q)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function fbQPut89(a){try{localStorage.setItem(FB89.q,JSON.stringify(a.slice(-30)));return true;}catch(e){return false;}}
// номер копии — только у тех, кто согласился на общий сбор; иначе у каждого отзыва свой
function fbSend89(p,hold){const i=tele88Rnd(4),b=tele88Base(),text=String(p.text||'').trim().slice(0,FB89.max);const pr=Object.assign({},b,tele88On()?tele88Game(G):{},p,{i,distinct_id:tele88On()?tele88Id():'vm-otzyv-'+i});if(text)pr.text=text;else delete pr.text;
  const a=fbQ89();a.push({event:'vm_feedback',properties:pr,timestamp:new Date().toISOString(),hold:hold?Date.now()+FB89.hold:0});fbQPut89(a);fbPlan89(hold?FB89.hold+500:50);return i;}
function fbWords89(id,t){const a=fbQ89(),x=a.find(q=>q.properties&&q.properties.i===id);t=String(t||'').trim().slice(0,FB89.max);if(x){x.hold=0;if(t)x.properties.text=t;fbQPut89(a);fbPlan89(50);return true;}
  if(t)fbSend89({kind:'words',ref:id,text:t});return false;}   // оценка уже ушла — слова отдельной строкой со ссылкой на неё
function fbPlan89(ms){clearTimeout(FB89.timer);FB89.timer=setTimeout(()=>fbFlush89(),ms);}
// строка таблицы: сперва оценка и первые слова отзыва, дальше — как у обычной пачки (76a)
function fbCell89(x){const p=x.properties,n=p.stars|0,t=String(p.text||'').replace(/\s+/g,' '),head={n:1,id:p.distinct_id};for(const k of ['ver','plat','lang','scr','dpr','ua'])if(k in p)head[k]=p[k];
  return [`${p.kind==='bug'?'ОШИБКА':n?'★'.repeat(n)+'☆'.repeat(5-n)+' '+n+'/5':'ОТЗЫВ'}${t?' · '+t.slice(0,90)+(t.length>90?'…':''):''} · ${p.kind} · ${p.plat||''} · ${p.ver||''}`,JSON.stringify(head),tele88Row(x,head)].join('\n');}
function fbFlush89(all){if(FB89.busy||!fbCan89()||fbAuto89())return Promise.resolve(false);const now=Date.now(),x=fbQ89().find(q=>all||!(q.hold>now));if(!x)return Promise.resolve(false);FB89.busy=1;
  const done=ok=>{FB89.busy=0;if(ok){fbQPut89(fbQ89().filter(q=>!(q.properties&&q.properties.i===x.properties.i)));if(fbQ89().length)fbPlan89(1500);}else fbPlan89(60000);return ok;};
  try{let u,o;if(tele88Form()){const b=new URLSearchParams();b.set(TELE88.ent,fbCell89(x));u=TELE88.form;o={method:'POST',mode:'no-cors',body:b};}
    else{u=TELE88.host+'/batch/';o={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({api_key:TELE88.key,batch:[{event:x.event,properties:x.properties,timestamp:x.timestamp}]})};}
    return fetch(u,Object.assign(o,{keepalive:true,credentials:'omit'})).then(r=>done(!!r&&(r.ok||r.type==='opaque')),()=>done(false));}catch(e){return Promise.resolve(done(false));}}
/* ---------- где строка появляется ---------- */
function fbSheet89(k,re){setTimeout(()=>{try{if(G&&!sheet.hidden&&PW.hidden&&!sb.querySelector('textarea,[data-act=choose]')&&(!re||re.test(sb.textContent)))fbRow89(k,sb);}catch(e){errQuiet(e);}},700);}
{const f0=raceResults;raceResults=function(rc,res,mode,info){const ng=NGR88.on,r=f0.apply(this,arguments);try{const L=Array.isArray(res)?res:[],my=L.filter(x=>x&&(x.you||x.player));
    if(!ng&&mode==='drive'&&my.length&&my.some(x=>!x.dnf)&&!my.some(x=>x.player&&x.dnf)&&rc&&!rc.dx&&!rc.rec&&!(info&&(info.quit||info.quiet))){FB89.want=1;fbSheet89('race');}else FB89.want=0;}catch(e){errQuiet(e);}return r;};}
// после победы сперва газета, таблица итогов — за ней
{const f0=openRaceResult;openRaceResult=function(){const r=f0.apply(this,arguments);if(FB89.want)fbSheet89('race');return r;};}
{const f0=showPaper;showPaper=function(o,store){const r=f0.apply(this,arguments);try{const k=!o||store===false?'':o.kicker==='Итоги года'?'year':/^(Мотоциклетное|Автомобильное) обозрение$/.test(o.kicker||'')&&/^Новинка: /.test(o.title||'')?'model':'';
    if(k)setTimeout(()=>{try{if(!PW.hidden&&sheet.hidden&&PW.textContent.includes(String(o.title).slice(0,12)))fbRow89(k,PW.querySelector('.paper')||PW.firstElementChild||PW);}catch(e){errQuiet(e);}},700);}catch(e){errQuiet(e);}return r;};}
{const f0=step;step=function(){const y0=G&&G.y,r=f0.apply(this,arguments);try{FB89.want=0;if(G&&!NGR88.on&&G.y>y0){const o=fbSt89();if(!o.yr){o.yr=1;fbPut89(o);}}}catch(e){errQuiet(e);}return r;};}
{const f0=errNote;errNote=function(){FB89.errAt=Date.now();return f0.apply(this,arguments);};}
// новая машина (газета о ней лежит в «Заметках месяца») — строка в её карточке на «Моделях», пока месяц не кончился
function fbModel89(){const s=G;if(!s||s.mode==='racer'||tab!=='models'||!MS.hidden||!sheet.hidden||!PW.hidden||(s.pending||[]).length)return;const md=(s.models||[]).find(m=>m.status==='prod'&&m.devLeft!=null&&mi(s)-m.launched<=1&&m.launched>0&&!m.ma);if(!md)return;
  const c=document.getElementById('mdc'+md.id);if(c&&fbRow89('model',c,FB89.md===md.id))FB89.md=md.id;}
{const f0=render;render=function(){const r=f0.apply(this,arguments);try{fbModel89();}catch(e){errQuiet(e);}return r;};}
/* ---------- постоянная кнопка — «Звук и графика» ---------- */
{const f0=openSettings;openSettings=function(){const r=f0.apply(this,arguments);try{if(fbCan89()&&sb&&sb.insertAdjacentHTML)sb.insertAdjacentHTML('beforeend','<div class="btns" style="margin-top:12px"><button class="btn" data-act="fbOpen89">Отзыв автору</button></div>');}catch(e){errQuiet(e);}return r;};}
ACT.fbOpen89=()=>openSheet(`<div class="row"><h2>Отзыв автору</h2><button class="iconbtn" data-act="close" aria-label="Закрыть">×</button></div><div class="fb89 cur89" data-k="all" data-n="0"><span>Как вам игра?</span>${fbStars89(0)}</div>
  <textarea class="fb89t" id="fbAll89" rows="6" maxlength="${FB89.max}" placeholder="Что понравилось, чего не хватает" aria-label="Отзыв"></textarea>${fbNote89}<button class="btn primary block" style="margin-top:12px" data-act="fbAll89">Отправить</button>`);
ACT.fbAll89=()=>{const t=document.getElementById('fbAll89'),n=+((document.querySelector('.fb89.cur89')||{dataset:{}}).dataset.n||0),text=t?t.value.trim():'';if(!n&&!text){toast('Поставьте оценку или напишите пару слов.');return;}fbSend89({kind:'all',stars:n,text});closeSheet();toast('Спасибо! Отзыв отправлен автору.');};
/* ---------- «Сообщить об ошибке» — в заезде: окно «Выход» и подсказка «?» ---------- */
function bugClean89(t){t=String(t||'');try{const s=G,N=[s&&s.company,s&&s.racer&&s.racer.name,s&&s.pname].filter(x=>x&&String(x).length>1);for(const n of N)t=t.split(String(n)).join('…');}catch(e){errQuiet(e);}return t.slice(0,300);}
function bugInfo89(party){const o={};try{if(R){o.race=String(R.rc&&(R.rc.key||R.rc.id)||'');o.ry=R.rc&&R.rc.y;o.gl=R.gl?1:0;const L=document.getElementById('hLap');o.lap=L?L.textContent.trim().slice(0,24):'';if(R.me&&R.trk&&R.trk.raceLen>0)o.pct=Math.round(clamp(R.me.prog/R.trk.raceLen,0,1)*100);}
    o.errs=ERRLOG.list.slice(-5).map(r=>bugClean89(r.where+': '+r.msg+' @ '+String(r.st||'').split(' ← ')[0]));const q=(ERRLOG.quiet||[]).slice(-3).map(r=>bugClean89(r.msg));if(q.length)o.quiet=q;
    if(party&&G){Object.assign(o,NGR88.on?{}:{mode:G.mode==='racer'?'racer':'firm',hero:String(G.pioneer||''),country:String(G.country||''),gy:G.y,gm:G.m+1,firm:String(G.company||''),pilot:String(G.racer&&G.racer.name||'')});}}catch(e){errQuiet(e);}return o;}
function bugOpen89(){const rs=document.getElementById('raceScreen');let el=document.getElementById('rBug89');if(!el){el=document.createElement('div');el.id='rBug89';el.className='r-tips';el.setAttribute('role','dialog');el.setAttribute('aria-label','Сообщить об ошибке');document.getElementById('rView').appendChild(el);
    ['keydown','keyup'].forEach(v=>el.addEventListener(v,e=>e.stopPropagation()));   // буквы — в поле, а не в руль
    el.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;e.stopPropagation();if(b.dataset.b==='send'){const t=el.querySelector('textarea').value.trim();if(!t){toast('Напишите, что случилось.');return;}fbSend89(Object.assign({kind:'bug',text:t},bugInfo89(el.querySelector('input').checked)));toast('Спасибо! Сообщение уйдёт автору.');}el.hidden=true;el.innerHTML='';});}
  el.innerHTML=`<h3>Сообщить об ошибке</h3><textarea class="fb89t" rows="4" maxlength="${FB89.max}" placeholder="Что случилось" aria-label="Что случилось"></textarea><label class="small fb89c"><input type="checkbox"> Приложить сведения о партии: фирма, имя гонщика, год</label><p class="small muted">Сами приложатся версия, модель телефона, гонка, круг и последние ошибки игры.</p><button class="btn primary block" data-b="send" style="position:static">Отправить</button><button class="btn block" data-b="no" style="position:static">Назад</button>`;el.hidden=false;void rs;}
function bugBtn89(box,before){if(!box||box.hidden||!fbCan89()||box.querySelector('[data-bug89]'))return;const b=document.createElement('button');b.type='button';b.className='btn ghost block';b.style.position='static';b.dataset.bug89=1;b.textContent='Сообщить об ошибке';b.onclick=e=>{e.stopPropagation();bugOpen89();};const q=before&&box.querySelector(before);if(q)box.insertBefore(b,q);else box.appendChild(b);}
/* ---------- 89.5, п. 1: пока открыто окно заезда, кнопки под ним спрятаны ---------- */
function askSync89(){const rs=document.getElementById('raceScreen');if(rs)rs.classList.toggle('ask89',['rAsk83','rTips','rBug89'].some(k=>{const e=document.getElementById(k);return e&&!e.hidden;}));}
function askWatch89(id){const el=document.getElementById(id);if(!el||el.ob89||typeof MutationObserver==='undefined')return;el.ob89=new MutationObserver(askSync89);el.ob89.observe(el,{attributes:true,attributeFilter:['hidden']});askSync89();}
{const f0=exitAsk83;exitAsk83=function(){const g=document.getElementById('rBug89');if(g&&!g.hidden){g.hidden=true;return;}/* «Назад» закрывает сперва письмо */const r=f0.apply(this,arguments);try{bugBtn89(document.getElementById('rAsk83'));askWatch89('rAsk83');askSync89();}catch(e){errQuiet(e);}return r;};}
{const f0=showDriveTips;showDriveTips=function(){const r=f0.apply(this,arguments);try{bugBtn89(document.getElementById('rTips'),'#rTipsGo');askWatch89('rTips');askSync89();}catch(e){errQuiet(e);}return r;};}
{const f0=bugOpen89;bugOpen89=function(){const r=f0.apply(this,arguments);askWatch89('rBug89');askSync89();return r;};}
{const f0=finishRace;finishRace=function(){const r=f0.apply(this,arguments);try{const b=document.getElementById('rBug89');if(b)b.hidden=true;askSync89();}catch(e){errQuiet(e);}return r;};}
if(typeof document!=='undefined'&&document.head&&document.head.appendChild){const st=document.createElement('style');st.textContent=`.fb89{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;margin-top:16px;padding-top:10px;border-top:1px solid rgba(128,128,128,.35);font-size:14px}.fb89>span{flex:0 1 auto}.fb89s{display:flex}
.fb89b{width:44px;height:44px;border:0;background:none;color:inherit;opacity:.45;font-size:26px;line-height:1;padding:0;cursor:pointer}.fb89b.on,.fb89b:active{color:var(--brass);opacity:1}
.fb89t{display:block;width:100%;box-sizing:border-box;margin-top:8px;padding:10px;font:inherit;font-size:16px;color:var(--text);background:var(--panel2);border:1px solid var(--line);border-radius:8px;resize:vertical}.fb89c{display:flex;gap:8px;align-items:center;min-height:44px}.fb89c input{width:20px;height:20px;flex:none}
#rBug89{z-index:7;background:#08101c}#raceScreen.ask89 #rReset,#raceScreen.ask89 #rSvc,#raceScreen.ask89 #rLine,#raceScreen.ask89 .r-note,#raceScreen.ask89 .r-msg,#raceScreen.ask89 .r-pit,#raceScreen.ask89 .r-cap,#raceScreen.ask89 .r-grip{visibility:hidden}`;document.head.appendChild(st);}
// запуск: счёт запусков и времени игры, неотправленные отзывы
if(typeof window!=='undefined'&&typeof document!=='undefined'&&typeof window.addEventListener==='function'&&!(typeof global!=='undefined'&&global.__SRC)){const o=fbSt89();o.runs++;fbPut89(o);
  setInterval(()=>{if(document.hidden)return;const q=fbSt89();q.t+=30;fbPut89(q);},30000);window.addEventListener('online',()=>fbPlan89(500));document.addEventListener('visibilitychange',()=>{if(document.hidden)fbFlush89(true);});setTimeout(()=>{if(fbQ89().length)fbFlush89();},3500);}
