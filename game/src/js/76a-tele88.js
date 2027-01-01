/* ================= 0.88 (слово автора 1 января 2027): СВЕДЕНИЯ АВТОРУ — ошибки и ход игры с розданных копий =================
   Автор раздал игру друзьям и хочет видеть, где она ломается и как в неё играют («по сути они становятся тестерами»).
   Правила:
   • ничего не уходит, пока игрок не ответил «Да» на экране при первом запуске; выключатель — в «Звук и графика»;
   • без имён, названий фирм, своих фото и текста партий: только версия, устройство, выбранные страна и герой, годы, гонки, ошибки;
   • чужого кода в игре нет: события копятся в памяти телефона и уходят пачкой обычным запросом, когда есть сеть (PostHog, Европа);
   • место на карте по адресу не определяется ($geoip_disable), профиль человека не заводится ($process_person_profile:false);
   • пока ключ проекта пуст (TELE88.key), нет ни экрана, ни отправки — сборка ведёт себя как прежде;
   • на ход партии, деньги и сохранение сбор не влияет.
   Отдельно от сбора: раз в сутки APK спрашивает у GitHub номер последней сборки и в меню предлагает скачать новую (upd88). */
const TELE88={host:'https://eu.i.posthog.com',key:'',k:'avt-tele88',q:'avt-tele88q',idk:'avt-tele88id',max:300,pack:40,ses:'',t0:Date.now(),busy:0,timer:0,fail:0,
  seen:{},exc:0,excMax:25,tabs:{},tabLast:'',months:0,races:0,games:0,sent:0};
function tele88Can(){try{return !!TELE88.key&&typeof fetch==='function'&&typeof localStorage!=='undefined';}catch(e){return false;}}
function tele88Ans(){try{const v=localStorage.getItem(TELE88.k);return v==='yes'||v==='no'?v:'';}catch(e){return '';}}
function tele88On(){return tele88Can()&&tele88Ans()==='yes';}
function tele88Rnd(n){let s='';try{const a=new Uint8Array(n);crypto.getRandomValues(a);for(const x of a)s+=(x<16?'0':'')+x.toString(16);}catch(e){for(let i=0;i<n;i++)s+=Math.floor(Math.random()*256).toString(16).padStart(2,'0');}return s;}
// случайный номер копии: не связан ни с человеком, ни с телефоном; стирается вместе с данными игры
function tele88Id(){try{let v=localStorage.getItem(TELE88.idk);if(!v){v='vm-'+tele88Rnd(10);localStorage.setItem(TELE88.idk,v);}return v;}catch(e){return 'vm-anon';}}
function tele88Plat(){try{return typeof AndroidFiles!=='undefined'||typeof AndroidTTS!=='undefined'?'apk':(navigator.standalone||matchMedia('(display-mode: standalone)').matches)?'web-app':'web';}catch(e){return 'web';}}
function tele88Base(){const o={ver:typeof GAME_VER!=='undefined'?GAME_VER:'?',plat:tele88Plat(),$session_id:TELE88.ses,$lib:'vek-motorov',$process_person_profile:false,$geoip_disable:true};
  try{o.lang=typeof lang88Cur==='function'?lang88Cur():'ru';}catch(e){errQuiet(e);}
  try{o.scr=innerWidth+'x'+innerHeight;o.dpr=Math.round((devicePixelRatio||1)*10)/10;o.ua=String(navigator.userAgent||'').slice(0,180);}catch(e){errQuiet(e);}
  return o;}
// партия — только то, что не назовёт человека: без названия фирмы и имени гонщика
function tele88Game(s){const o={};try{if(!s)return o;o.mode=s.mode==='racer'?'racer':'firm';o.hero=String(s.pioneer||'');o.country=String(s.country||'');o.diff=String(s.diff||'');o.gy=s.y;o.gm=s.m+1;if(s.scen)o.scen=String(s.scen.id||'');if(s.leg)o.leg=String(s.leg.id||s.leg);}catch(e){errQuiet(e);}return o;}
function tele88Q(){try{const a=JSON.parse(localStorage.getItem(TELE88.q)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function tele88QSave(a){try{localStorage.setItem(TELE88.q,JSON.stringify(a.slice(-TELE88.max)));}catch(e){try{localStorage.removeItem(TELE88.q);}catch(_){errQuiet(_);}}}
function tele88(ev,props,raw){if(!tele88On())return false;
  try{const a=tele88Q();a.push({event:raw?ev:'vm_'+ev,properties:Object.assign(tele88Base(),props||{},{distinct_id:tele88Id()}),timestamp:new Date().toISOString()});tele88QSave(a);
    clearTimeout(TELE88.timer);TELE88.timer=setTimeout(tele88Flush,a.length>=TELE88.pack?200:6000);}catch(e){errQuiet(e);}
  return true;}
// отправка пачкой; не ушло — останется в очереди до следующего раза
function tele88Flush(last){if(!tele88On()||TELE88.busy)return Promise.resolve(false);const a=tele88Q();if(!a.length)return Promise.resolve(false);
  const part=a.slice(0,TELE88.pack),body=JSON.stringify({api_key:TELE88.key,batch:part});TELE88.busy=1;
  const done=ok=>{TELE88.busy=0;if(ok){TELE88.fail=0;TELE88.sent+=part.length;const now=tele88Q(),first=part[0].timestamp+part[0].event,i=now.findIndex(x=>x.timestamp+x.event===first);tele88QSave(i>=0?now.slice(0,i).concat(now.slice(i+part.length)):now);
      if(tele88Q().length&&!last)TELE88.timer=setTimeout(tele88Flush,1500);}else TELE88.fail++;return ok;};
  try{return fetch(TELE88.host+'/batch/',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:body.length<60000,credentials:'omit'}).then(r=>done(!!r&&r.ok),()=>done(false));}catch(e){return Promise.resolve(done(false));}}
/* ---------- ошибки ---------- */
function tele88Frames(st){return String(st||'').split(' ← ').filter(Boolean).slice(0,6).map(x=>{const m=x.match(/^(.*?)\s*\(?([^\s()]+?):(\d+):(\d+)\)?$/);return m?{platform:'custom',lang:'javascript',function:m[1]||'?',filename:m[2],lineno:+m[3],colno:+m[4],in_app:true}:{platform:'custom',lang:'javascript',function:x,filename:'game',in_app:true};});}
function tele88Err(r,e){if(!r||!tele88On())return;const key=r.where+'|'+r.msg;if(TELE88.seen[key]||TELE88.exc>=TELE88.excMax)return;TELE88.seen[key]=1;TELE88.exc++;
  const type=e&&typeof e==='object'&&/Error$/.test(String(e.name||''))?String(e.name):'Error';
  tele88('$exception',Object.assign({$exception_list:[{type,value:String(r.msg).slice(0,400),mechanism:{handled:true,synthetic:false},stacktrace:{type:'raw',frames:tele88Frames(r.st)}}],
    $exception_level:'error',where:String(r.where).slice(0,120),tab:r.tab||'',stack:String(r.st||'').slice(0,600)},tele88Game(typeof G!=='undefined'?G:null)),true);}
{const f0=errNote;errNote=function(){const id=f0.apply(this,arguments);try{const r=ERRLOG.list.find(x=>x.id===id);if(r&&(r.n||1)===1)tele88Err(r,arguments[0]);}catch(e){/* сбор не должен ломать журнал */}return id;};}
/* ---------- ход игры ---------- */
{const f0=newGame;newGame=function(){const r=f0.apply(this,arguments);try{TELE88.games++;setTimeout(()=>{try{tele88('newgame',tele88Game(G));}catch(e){errQuiet(e);}},0);}catch(e){errQuiet(e);}return r;};}
{const f0=step;step=function(){const was=typeof G!=='undefined'&&G?!!G.over:false;const r=f0.apply(this,arguments);try{const s=G;if(s){TELE88.months++;
      if(s.m===0)tele88('year',Object.assign(tele88Game(s),{cash10:s.cash>0?Math.round(Math.log10(s.cash)*10)/10:0,minus:s.cash<0?1:0,models:(s.models||[]).filter(m=>m.status==='prod').length,rank:typeof rank==='function'&&typeof companyValue==='function'&&s.mode!=='racer'?rank(companyValue(s)):'',played:TELE88.months}));
      if(s.over&&!was)tele88('over',Object.assign(tele88Game(s),{why:s.bust?'bust':s.soldTo?'sold':s.suOver?'fired':s.y>=END_Y?'final':'other',played:TELE88.months}));}}catch(e){errQuiet(e);}return r;};}
{const f0=finishRace;finishRace=function(quit){let info=null;try{if(R&&!R.done&&!R.demo)info={R0:R,quit:!!quit};}catch(e){errQuiet(e);}const r=f0.apply(this,arguments);
  try{if(info){const R0=info.R0,me=R0.cars.find(o=>o.player),fin=R0.cars.filter(o=>o.fin!==null&&!o.dnf).sort((a,b)=>a.fin-b.fin),q=typeof pf83Get==='function'?pf83Get():null;TELE88.races++;
      tele88('race',Object.assign(tele88Game(G),{race:String((R0.rc&&(R0.rc.key||R0.rc.id))||''),ry:R0.rc&&R0.rc.y,kind:String((R0.rc&&R0.rc.t)||''),live:R0.mode==='sim'?0:1,quit:info.quit?1:0,field:R0.cars.length,
        place:me&&me.fin!==null&&!me.dnf?fin.indexOf(me)+1:0,dnf:me&&me.dnf?String(me.dnf).slice(0,40):'',secs:Math.round(R0.time||0),fps:q&&R0.mode!=='sim'?q.fps:0,gfx:typeof gfxMode==='function'?gfxMode():'',ng:typeof NGR88!=='undefined'&&NGR88.on?1:0}));}}catch(e){errQuiet(e);}return r;};}
{const f0=render;render=function(){try{if(typeof tab!=='undefined'&&tab!==TELE88.tabLast&&typeof MS!=='undefined'&&MS.hidden){TELE88.tabLast=tab;TELE88.tabs[tab]=(TELE88.tabs[tab]||0)+1;}}catch(e){/* счёт вкладок */}return f0.apply(this,arguments);};}
// итог сеанса: сколько играли и куда заходили; уходит, когда игру сворачивают
function tele88Bye(){if(!tele88On())return;try{const secs=Math.round((Date.now()-TELE88.t0)/1000);if(secs<20||TELE88.byeAt&&Date.now()-TELE88.byeAt<60000)return;TELE88.byeAt=Date.now();
    const Q=(ERRLOG.quiet||[]).slice().sort((a,b)=>b.n-a.n).slice(0,5).map(q=>`×${q.n} ${String(q.msg).slice(0,120)} @ ${String(q.st).split(' ← ')[0]}`);
    tele88('session',Object.assign(tele88Game(typeof G!=='undefined'?G:null),{secs,months:TELE88.months,races:TELE88.races,games:TELE88.games,errors:TELE88.exc,tabs:JSON.stringify(TELE88.tabs),quiet:Q.join(' | ').slice(0,900),
      in_menu:typeof MS!=='undefined'&&!MS.hidden?1:0,in_race:typeof R!=='undefined'&&R&&!R.done&&!R.demo?1:0,tab:typeof tab!=='undefined'?tab:''}));tele88Flush(true);}catch(e){errQuiet(e);}}
function tele88Hello(){if(!tele88On()||TELE88.hello)return;TELE88.hello=1;let saves=0;try{saves=SLOTS.filter(k=>!!slotInfo(k)).length;}catch(e){errQuiet(e);}
  tele88('start',{saves,g3:typeof g3Can==='function'&&g3Can()?1:0,gfx:typeof gfxMode==='function'?gfxMode():'',ng:typeof ngOn88==='function'&&ngOn88()?1:0,mem:(navigator&&navigator.deviceMemory)||0,cores:(navigator&&navigator.hardwareConcurrency)||0});}
/* ---------- согласие ---------- */
function tele88Auto(){try{return !!(navigator.webdriver&&!window.TELE88_FORCE);}catch(e){return false;}}
function tele88Set(yes){try{localStorage.setItem(TELE88.k,yes?'yes':'no');if(!yes)localStorage.removeItem(TELE88.q);}catch(e){errQuiet(e);}if(yes)tele88Hello();}
function tele88Close(){const el=document.getElementById('tele88');if(el)el.remove();}
function tele88Ask(){if(typeof document==='undefined')return;let el=document.getElementById('tele88');if(!el){el=document.createElement('div');el.id='tele88';document.body.appendChild(el);}
  el.setAttribute('role','dialog');el.setAttribute('aria-label','Помочь автору');
  el.innerHTML=`<div class="in"><h2>Помочь автору?</h2><p class="small">Игра может отправлять автору сведения об ошибках и о ходе партии: версию, модель телефона, выбранные страну и героя, гонки, скорость картинки.</p><p class="small">Имена, названия фирм, ваши фото и сами партии не отправляются. На игру это не влияет.</p>
    <div class="stack"><button class="btn primary block" data-act="tele88" data-v="1">Да, отправлять</button><button class="btn block" data-act="tele88" data-v="0">Нет</button></div><p class="small muted">Изменить решение можно в «Звук и графика».</p></div>`;}
// вопрос задаётся один раз, в меню, когда другие окна первого запуска (язык, открытка) уже закрыты
function tele88Maybe(){try{if(!tele88Can()||tele88Ans()||tele88Auto()||typeof MS==='undefined'||MS.hidden)return false;if(document.getElementById('lang88')||document.getElementById('ng88card')||document.getElementById('tele88'))return false;
    if(typeof lang88On==='function'&&lang88On()&&typeof lang88Saved==='function'&&!lang88Saved())return false;tele88Ask();return true;}catch(e){errQuiet(e);return false;}}
ACT.tele88=d=>{tele88Set(d&&d.v==='1');tele88Close();};
ACT.teleSet88=()=>{tele88Set(tele88Ans()!=='yes');openSettings();};
{const f0=showMainMenu;showMainMenu=function(){const r=f0.apply(this,arguments);try{setTimeout(tele88Maybe,1800);}catch(e){errQuiet(e);}return r;};}
if(typeof ngCardClose88==='function'){const f0=ngCardClose88;ngCardClose88=function(){const r=f0.apply(this,arguments);try{if(r)setTimeout(tele88Maybe,400);}catch(e){errQuiet(e);}return r;};}
if(typeof lang88Close==='function'){const f0=lang88Close;lang88Close=function(){const r=f0.apply(this,arguments);try{setTimeout(tele88Maybe,1500);}catch(e){errQuiet(e);}return r;};}
{const f0=openSettings;openSettings=function(){const r=f0.apply(this,arguments);try{if(tele88Can()&&typeof sb!=='undefined'&&sb&&sb.insertAdjacentHTML){const on=tele88Ans()==='yes';
    sb.insertAdjacentHTML('beforeend',`<div class="hr"></div><h3>Сведения автору</h3><div class="btns" style="margin-top:8px"><button class="btn${on?' primary':''}" data-act="teleSet88">Сведения автору: ${on?'вкл':'выкл'}</button></div><p class="small muted" style="margin-top:6px">Ошибки и ход партии без имён, названий фирм и фото. Помогают чинить игру.</p>`);}}catch(e){errQuiet(e);}return r;};}
if(typeof window!=='undefined'&&typeof document!=='undefined'){TELE88.ses=tele88Rnd(8);
  try{document.addEventListener('visibilitychange',()=>{if(document.hidden)tele88Bye();});window.addEventListener('pagehide',tele88Bye);}catch(e){errQuiet(e);}
  setTimeout(()=>{try{tele88Hello();tele88Flush();}catch(e){errQuiet(e);}},3000);}

/* ================= Новая сборка: APK сам не обновляется — раз в сутки спрашиваем номер последней и зовём скачать ================= */
const UPD88={api:'https://api.github.com/repos/akechko-tech/avtoimperia/releases/tags/proba',k:'avt-upd88',day:864e5,last:null};
function upd88Mine(){try{const m=String(GAME_VER).match(/(?:№|build)\s*(\d+)/);return m?+m[1]:0;}catch(e){return 0;}}
function upd88Read(){try{return JSON.parse(localStorage.getItem(UPD88.k)||'null');}catch(e){return null;}}
function upd88Check(force){const mine=upd88Mine();if(!mine||typeof fetch!=='function')return Promise.resolve(null);const c=upd88Read();if(!force&&c&&Date.now()-c.at<UPD88.day){UPD88.last=c;return Promise.resolve(c);}
  try{return fetch(UPD88.api,{credentials:'omit'}).then(r=>r.ok?r.json():null).then(j=>{if(!j)return null;const m=String(j.body||'').match(/№\s*(\d+)/),a=(j.assets||[])[0]||{};const o={at:Date.now(),n:m?+m[1]:0,url:String(a.browser_download_url||''),mb:Math.round((a.size||0)/1048576)};
      try{localStorage.setItem(UPD88.k,JSON.stringify(o));}catch(e){errQuiet(e);}UPD88.last=o;return o;}).catch(()=>null);}catch(e){return Promise.resolve(null);}}
function upd88HTML(){const c=UPD88.last,mine=upd88Mine();if(!c||!mine||!(c.n>mine)||!/^https:\/\/github\.com\//.test(c.url))return '';
  return `<a class="btn block upd88" href="${esc(c.url)}" target="_blank" rel="noopener"><b>Вышла новая сборка №${c.n}</b><small>Скачать и установить поверх — партии останутся${c.mb?` · ${c.mb} МБ`:''}</small></a>`;}
function upd88Menu(){try{if(typeof MS==='undefined'||MS.hidden||MS.querySelector('.upd88'))return;const h=upd88HTML(),box=MS.querySelector('.menu-btns');if(h&&box)box.insertAdjacentHTML('afterbegin',h);}catch(e){errQuiet(e);}}
{const f0=showMainMenu;showMainMenu=function(){const r=f0.apply(this,arguments);try{if(upd88Mine()){UPD88.last=upd88Read();upd88Menu();upd88Check().then(upd88Menu);}}catch(e){errQuiet(e);}return r;};}
