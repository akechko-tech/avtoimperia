/* ================= 0.82 (ТЗ 82.39): ИГРА ПЕРЕЖИВАЕТ ПЕРЕЗАПУСК СТРАНИЦЫ =================
   Слово автора 20 декабря: «Периодически всплывает меню». Браузер телефона выгружает тяжёлую вкладку из памяти (или она падает),
   складной аппарат пересоздаёт окно, жест «Назад» уводит со страницы — и игра открывалась с главного меню, без единого слова.
   Теперь:
   • у каждого запуска — запись: какой по счёту, чем кончился прошлый (закрыт, обновлён, выгружен браузером, оборван), на каком экране,
     сколько прожил, память, потерян ли 3D-контекст, последняя ошибка. Последние 20 — в «Скопировать журнал» («Об игре», «Настройки»);
   • если партия оборвалась, она открывается снова на том же экране, с плашкой — а не с меню (дважды подряд сразу после запуска — меню);
   • оборванная гонка не пропадает: заявка и взнос на месте, игрок выбирает — проехать заново или посчитать; испытание самолёта — так же;
   • «Назад» в браузере закрывает окна по очереди, как в приложении; с «Завода» и из гонки уводит только второе нажатие подряд. */
const SESS82={k:'avt-sess82',lk:'avt-sess82log',rk:'avt-race82',cur:null,prev:null,how:'',log:[],loops:0,back:0,on:typeof document!=='undefined'&&!(typeof global!=='undefined'&&global.__SRC)};
function sess82Get(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function sess82Put(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}catch(e){errQuiet(e);}}
function sess82Mem(){try{const m=performance.memory;return m?Math.round(m.usedJSHeapSize/1048576):0;}catch(e){return 0;}}
// где сейчас игрок: меню, вкладка, гонка, полёт
function sess82Where(){const c={on:0,tab:'plant',scene:''};try{c.on=G&&typeof MS!=='undefined'&&MS&&MS.hidden?1:0;c.tab=tab;
    c.scene=typeof FL!=='undefined'&&FL.on?'fly':typeof R!=='undefined'&&R&&!R.demo&&R.mode==='drive'?'race':'';c.y=Math.round(window.scrollY||0);}catch(e){errQuiet(e);}return c;}
function sess82Beat(){const c=SESS82.cur;if(!c)return;Object.assign(c,sess82Where(),{hb:Date.now(),mem:sess82Mem()});sess82Put(SESS82.k,c);}
// чем кончился прошлый запуск. nav — вид загрузки страницы, disc — браузер сам выгрузил вкладку (Chrome), same — та же вкладка
function sess82How(p,nav,disc){if(!p)return 'first';if(disc)return 'discard';if(p.closed)return nav==='reload'||nav==='back_forward'?'reload':'closed';return 'broken';}
const SESS82_T={first:'первый запуск',discard:'вкладка выгружена браузером (мало памяти)',reload:'страница обновлена',closed:'закрыта игроком',broken:'оборвана: игру закрыл браузер или система'};
// вернуть ли игрока сразу в партию: оборвано или обновлено посреди игры, в той же вкладке, не позже трёх часов; два обрыва сразу после возврата — меню
function sess82Resume(p,how,same,now){if(!p||!p.on)return false;if(p.loops>=2)return false;if(how==='discard')return true;
  if(how==='reload')return true;if(how!=='broken')return false;return !!same&&now-(p.hb||0)<3*3600e3;}
function sess82Start(){if(!SESS82.on)return;const p=sess82Get(SESS82.k);SESS82.prev=p;SESS82.log=sess82Get(SESS82.lk)||[];
  let nav='',disc=false,same=false,id='';
  try{const e=performance.getEntriesByType('navigation')[0];nav=e?e.type:'';}catch(e){errQuiet(e);}try{disc=!!document.wasDiscarded;}catch(e){errQuiet(e);}
  // своя метка вкладки: вторая вкладка с игрой не считает первую «оборванной»; приложение и значок на экране — всегда одно окно
  try{id=sessionStorage.getItem('avt-tab82')||'';const solo=location.protocol==='file:'||!!navigator.standalone||matchMedia('(display-mode: standalone)').matches;same=solo||!!(p&&id&&p.id===id);
    if(!id){id=Math.random().toString(36).slice(2,8);sessionStorage.setItem('avt-tab82',id);}}catch(e){errQuiet(e);}
  let how=sess82How(p,nav,disc);if(how==='broken'&&!same)how='closed';
  SESS82.how=how;SESS82.resume=sess82Resume(p,how,same,Date.now());
  if(p){const L=SESS82.log;const er=ERRLOG.list[ERRLOG.list.length-1];
    L.push({n:p.n,at:p.t0,min:Math.round(((p.hb||p.t0)-p.t0)/6000)/10,how,scene:p.on?(p.scene==='race'?'гонка':p.scene==='fly'?'полёт':'вкладка «'+tabTitle(p.tab)+'»'):'главное меню',rc:p.rc||'',d:p.d||'',mem:p.mem||0,gl:p.gl||0,hid:p.hid?1:0,err:er&&er.id>(p.e0||0)?er.id:0});
    if(L.length>20)L.splice(0,L.length-20);sess82Put(SESS82.lk,L);}
  const short=p&&(how==='broken'||how==='discard')&&p.res&&!p.tap&&(p.hb||p.t0)-p.t0<25e3;
  SESS82.cur={n:((p&&p.n)||0)+1,id,t0:Date.now(),hb:Date.now(),on:0,tab:'plant',scene:'',closed:0,res:SESS82.resume?1:0,loops:short?(p.loops||0)+1:0,cut:((p&&p.cut)||0)+((how==='broken'||how==='discard')&&p&&p.on?1:0),e0:ERRLOG.seq};
  sess82Put(SESS82.k,SESS82.cur);
  setInterval(()=>{if(!document.hidden)sess82Beat();},15000);
  document.addEventListener('visibilitychange',()=>{const c=SESS82.cur;if(document.hidden){try{if(G&&MS.hidden&&!R)save();}catch(e){errQuiet(e);}c.hid=1;}else{c.hid=0;c.closed=0;}sess82Beat();});
  document.addEventListener('pointerdown',()=>{if(!SESS82.cur.tap){SESS82.cur.tap=1;sess82Beat();}},true);
  window.addEventListener('pagehide',()=>{SESS82.cur.closed=1;sess82Beat();});
  window.addEventListener('pageshow',()=>{SESS82.cur.closed=0;sess82Beat();});
  document.addEventListener('webglcontextlost',()=>{const c=SESS82.cur;c.gl=(c.gl||0)+1;sess82Beat();},true);
  sess82History();}
// вызывается из 99-boot: true — партия открыта на прежнем месте, меню не нужно
function sess82Boot(){try{sess82Start();if(!SESS82.resume){if(SESS82.prev&&SESS82.prev.loops>=2&&SESS82.prev.on)toast('Игра несколько раз закрылась сразу после запуска — открыто меню');return false;}
    const p=SESS82.prev;if(!loadSlot('auto'))return false;hideMainMenu();tab=TAB_TITLE[p.tab]?p.tab:'plant';shownCash=null;lastDate='';
    try{sess82Lost();}catch(e){errNote(e,'возврат в оборванную гонку');}
    render();if(p.y)setTimeout(()=>{try{window.scrollTo(0,p.y);}catch(e){errQuiet(e);}},60);
    sess82Note(SESS82.how==='reload'?'Страница обновилась — партия открыта на том же месте.':'Игра была перезапущена браузером — партия открыта на том же месте.');
    if(G.over&&G.final&&typeof openFinal==='function')openFinal();sess82Beat();return true;}
  catch(e){errNote(e,'возврат в партию');try{G=null;}catch(_){errQuiet(_);}return false;}}
function sess82Note(t){const d=document.createElement('div');d.className='sess82';d.setAttribute('role','status');d.innerHTML=`<span>${esc(t)}</span><button class="iconbtn" aria-label="Закрыть">×</button>`;d.querySelector('button').onclick=()=>d.remove();document.body.appendChild(d);setTimeout(()=>d.remove(),12000);}
/* ---------- оборванная гонка и полёт: заявка не пропадает ---------- */
function sess82Race(setup){if(!SESS82.on||!setup||!setup.rc||setup.quiet||setup.mode==='calc'||!G)return;const rc=setup.rc;if(rc.rec)return;
  const o={m:mi(G),key:rc.key,name:rc.name,dx:rc.dx?1:0,s:{}};for(const k in setup)if(k!=='rc'&&k!=='entries'&&typeof setup[k]!=='function'&&typeof setup[k]!=='object')o.s[k]=setup[k];
  o.e=(setup.entries||[]).map(e=>{const x={...e};if(e.md&&(G.models||[]).some(m=>m.id===e.md.id))x.md={ref:e.md.id};return x;});
  sess82Put(SESS82.rk,o);if(SESS82.cur){SESS82.cur.rc=rc.key;SESS82.cur.d=MONTHS[G.m]+' '+G.y;SESS82.cur.scene='race';sess82Beat();}}
function sess82RaceDone(){if(SESS82.on){sess82Put(SESS82.rk,null);if(SESS82.cur){SESS82.cur.rc='';sess82Beat();}}}
function sess82Setup(o){const rc=raceByKey(o.key);if(!rc)return null;const E=(o.e||[]).map(e=>({...e,md:e.md&&e.md.ref!==undefined?(G.models||[]).find(m=>m.id===e.md.ref):e.md}));
  if(!E.length||E.some(e=>!e.md))return null;return {...o.s,rc,entries:E};}
// после обрыва: что было на экране — вопрос игроку (событием партии, чтобы пережило и второй обрыв)
function sess82Lost(){const o=sess82Get(SESS82.rk),s=G;if(!o)return;const drop=()=>sess82Put(SESS82.rk,null);
  if(o.m!==mi(s)||s.over){drop();return;}
  if(o.fly){drop();const md=((s.air&&s.air.models)||[]).find(m=>m.id===o.fly);if(!md||!airCanTest(md)||s.pending.some(p=>p.airId===md.id))return;
    s.pending.unshift({title:`«${md.name}»: испытание прервалось`,deck:'Первый полёт',text:'Игра была перезапущена посреди полёта. Самолёт цел, испытание можно повторить — сейчас или позже, из авиацеха.',img:'',kicker:'Авиацех',airId:md.id,own:1,paper:true,choices:[['✈ Лететь ещё раз','air:fly:'+md.id],['Доверить испытателю','air:test:'+md.id],['Не лететь сейчас','ok']]});save();return;}
  if(o.dx){drop();if(s.dx&&!s.pending.some(p=>(p.choices||[]).some(c=>c[1]==='dxDrive')))s.pending.unshift({title:'Дуэль прервалась',deck:o.name||'',text:'Игра была перезапущена посреди заезда. Соперник ждёт на старте.',img:'',kicker:'Дуэль',own:1,paper:true,choices:[['Проехать заново','dxDrive'],['Посчитать без заезда','dxSim'],dxOffChoice83(s)]});save();return;}
  if((s.raceDone||{})[o.key]!==undefined||s.pending.some(p=>p.rz82)||!sess82Setup(o)){if(!s.pending.some(p=>p.rz82))drop();return;}
  s.pending.unshift({title:'Гонка прервалась',deck:o.name||'',text:'Игра была перезапущена посреди заезда. Заявка и взнос на месте — платить второй раз не нужно. Не хотите ехать — взнос вернут целиком: заезд оборвала игра, а не вы.',img:'',kicker:'Гонки',own:1,noArt:1,paper:true,rz82:1,choices:rzChoices83(s,o)});s.rz83=o;save();}
function sess82Go(key){const s=G,o=s.rz83||sess82Get(SESS82.rk);if(key==='rz82:off'||key==='rz82:later')return rzOff83(s,o,key);delete s.rz83;s.pending.shift();save();render();if(!o)return;const st=sess82Setup(o);if(!st||(s.raceDone||{})[o.key]!==undefined){sess82RaceDone();return;}
  stopAuto();if(key==='rz82:drive')realLoad(st.rc,()=>startRace(st));else{sess82RaceDone();st.mode='calc';startRace(st);}}
if(SESS82.on){
  {const f0=resolve;resolve=function(key){if(typeof key==='string'&&/^rz82:/.test(key))return sess82Go(key);return f0.apply(this,arguments);};}
  {const f0=startRace;startRace=function(setup){try{sess82Race(setup);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
  {const f0=finishRace;finishRace=function(){const dr=R&&!R.demo&&R.mode==='drive',r=f0.apply(this,arguments);if(dr&&!R){sess82RaceDone();try{save();}catch(e){errQuiet(e);}}return r;};}
  {const f0=flyStart;flyStart=function(cfg){const r=f0.apply(this,arguments);try{if(r&&G&&FL.on){save();if(cfg&&cfg.kind==='test'&&cfg.md)sess82Put(SESS82.rk,{fly:cfg.md.id,m:mi(G)});sess82Beat();}}catch(e){errQuiet(e);}return r;};}
  {const f0=flyClose;flyClose=function(){const r=f0.apply(this,arguments);try{const o=sess82Get(SESS82.rk);if(o&&o.fly)sess82Put(SESS82.rk,null);sess82Beat();}catch(e){errQuiet(e);}return r;};}
  {const f0=render;render=function(){const r=f0.apply(this,arguments);try{const c=SESS82.cur;if(c&&(c.tab!==tab||!c.on))sess82Beat();}catch(e){errQuiet(e);}return r;};}
  {const f0=showMainMenu;showMainMenu=function(){const r=f0.apply(this,arguments);sess82Beat();return r;};}
}
if(SESS82.on){const f0=ACT.continue;ACT.continue=function(){const r=f0.apply(this,arguments);try{if(G&&MS.hidden&&sess82Get(SESS82.rk)){sess82Lost();render();}}catch(e){errNote(e,'возврат в оборванную гонку');}return r;};}
/* ---------- «Назад»: случайный жест не выбрасывает из гонки и в меню ---------- */
{const f0=typeof window!=='undefined'&&window.androidBack;if(f0)window.androidBack=function(){const now=Date.now(),twice=now-SESS82.back<2500;
  const race=R&&!R.demo&&R.mode==='drive'&&!(typeof REEL!=='undefined'&&REEL)&&!(typeof FL!=='undefined'&&FL.on);
  if(race){exitAsk83();return true;}/* 0.83 (83.44): «Назад» в гонке — вопрос, а не сход */
  const calm=!race&&!R&&!(typeof REEL!=='undefined'&&REEL)&&!(typeof FL!=='undefined'&&FL.on)&&PW.hidden&&sheet.hidden&&MS.hidden&&tab==='plant';
  if(calm&&!twice){SESS82.back=now;toast('Ещё раз «Назад» — в главное меню');return true;}
  SESS82.back=0;return f0.apply(this,arguments);};}
// в браузере «Назад» — та же кнопка: запись в истории ловит жест (ставится после первого касания, иначе браузер её пропускает)
function sess82History(){try{if(!/^https?:$/.test(location.protocol)||!window.history||!history.pushState)return;let set=false;
    const arm=()=>{if(set)return;set=true;try{history.pushState({avt82:1},'');}catch(e){errQuiet(e);}};
    document.addEventListener('click',arm,true);
    window.addEventListener('popstate',()=>{if(!set)return;set=false;let stay=false;try{stay=!!(window.androidBack&&window.androidBack());}catch(e){errNote(e,'кнопка «Назад»');stay=true;}
      if(stay)setTimeout(arm,0);else try{history.back();}catch(e){errQuiet(e);}});}catch(e){errQuiet(e);}}
/* ---------- журнал запусков: в отчёте об ошибках, в «Об игре» и в «Настройках» ---------- */
function sess82When(t){try{const d=new Date(t),z=n=>String(n).padStart(2,'0');return `${z(d.getDate())}.${z(d.getMonth()+1)} ${z(d.getHours())}:${z(d.getMinutes())}`;}catch(e){return '';}}
function sess82Text(){const c=SESS82.cur;if(!c)return '';const L=SESS82.log.slice().reverse();
  return `\n\nЗапуски игры: ${c.n}, оборвано посреди партии: ${c.cut||0}. Сейчас — № ${c.n}, ${sess82When(c.t0)}, память ${sess82Mem()||'—'} МБ, экран ${innerWidth}×${innerHeight}×${devicePixelRatio||1}${c.gl?', 3D-контекст терялся '+c.gl+' раз':''}\n${typeof navigator!=='undefined'?navigator.userAgent:''}\n`
    +L.map(r=>`№ ${r.n} · ${sess82When(r.at)} · ${r.min} мин · ${SESS82_T[r.how]||r.how} · ${r.scene}${r.rc?' '+r.rc:''}${r.d?' ('+r.d+')':''}${r.hid?' · игра была свёрнута':''}${r.mem?' · '+r.mem+' МБ':''}${r.gl?' · 3D-контекст терялся '+r.gl+' раз':''}${r.err?' · ошибка № '+r.err:''}`).join('\n');}
{const f0=errText;errText=function(id){const t=f0.apply(this,arguments);try{return id?t:t+sess82Text();}catch(e){return t;}};}
function sess82LineHTML(){const c=SESS82.cur;if(!c)return '';const l=SESS82.log.slice().reverse().find(r=>r.how==='broken'||r.how==='discard');
  return `<p class="small muted" id="sess82line">Запусков игры: ${c.n}. ${c.cut?`Оборвано посреди партии: ${c.cut}${l?` — последний раз ${sess82When(l.at)}, ${esc(l.scene)}`:''}.`:'Посреди партии игра не обрывалась.'} <button class="link" data-act="errcopy">Скопировать журнал</button></p>`;}
function sess82Wrap(name,re){const w={openAbout:()=>openAbout,openSettings:()=>openSettings}[name](),f=function(){const os=openSheet;openSheet=function(h,...a){try{if(typeof h==='string')h=re?h.replace(re,m=>sess82LineHTML()+m):h+sess82LineHTML();}catch(e){errQuiet(e);}return os.call(this,h,...a);};
    try{return w.apply(this,arguments);}finally{openSheet=os;}};if(name==='openAbout')openAbout=f;else openSettings=f;}
if(SESS82.on){sess82Wrap('openAbout',/<div class="btns" style="margin-top:10px"><button class="btn ghost" data-act="errlog">/);sess82Wrap('openSettings',null);}
