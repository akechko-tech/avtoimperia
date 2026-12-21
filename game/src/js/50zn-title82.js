/* ================= 0.82 (ТЗ 82.13): ЗАГЛАВНАЯ МЕЛОДИЯ В ГЛАВНОМ МЕНЮ =================
   Слово автора 17 декабря: «При открытии игры не играет заглавная песня».
   Почему молчало: (1) за меню идёт живая 3D-гонка, а в гонке музыка по умолчанию выключена — правило задевало и заставку (50-audio.js,
   musicPlay: теперь гонка заставки не в счёт); (2) первое касание ловилось по pointerdown — на телефоне браузер разрешает звук только
   по отпусканию пальца, запуск отклонялся, и второй попытки не было.
   Теперь в меню звучит марш «Автоимперия» (own_avto, вшит в игру), дальше — обычный плейлист. В приложении — сразу, в браузере — с первого
   касания; строка в меню говорит, что звучит, и включает или выключает музыку. В партии — музыка эпохи, как раньше; если первое касание сразу «Продолжить», марш доиграет в партии. */
const TITLE82={on:false,ok:typeof document!=='undefined'&&!(typeof global!=='undefined'&&global.__SRC)};
function title82Tr(){const m=OWN_MUSIC.own_avto;return {orch:true,own:true,id:'own_avto',src:'music/own_avto.m4a',title:m.cap,y:m.y,st:m.st,mood:m.mood,by:m.by,lic:m.lic||'CC0',page:'',c:'',kind:'own',title82:1};}
const TITLE82_TR=title82Tr();
function title82Menu(){return typeof MS!=='undefined'&&!!MS&&!MS.hidden;}
{const f0=musCur;musCur=function(){return TITLE82.on?TITLE82_TR:f0.apply(this,arguments);};}
{const f0=musicPlay;musicPlay=function(force){if(TITLE82.on&&force&&AU.el&&AU.el.getAttribute('src')===TITLE82_TR.src&&!AU.el.ended)force=false;/* плейлист собрался заново — марш не начинать сначала */return f0.call(this,force);};musicPlay.orig=f0;}
{const f0=musNext;musNext=function(){TITLE82.on=false;return f0.apply(this,arguments);};}   // марш доиграл или нажали «Дальше» — обычный плейлист
{const f0=musErr;musErr=function(){if(TITLE82.on)TITLE82.on=false;return f0.apply(this,arguments);};}
function title82UI(){const b=document.getElementById('mus82');if(!b)return;const on=AU.on.music&&!AU.paused,pl=on&&AU.el&&!AU.el.paused,tr=musCur();
  b.classList.toggle('wait',on&&!pl);b.innerHTML=!on?'♪ Музыка выключена — <u>включить</u>':pl?`♪ ${esc((tr&&tr.title82?tr.title:typeof mus80Line==="function"?mus80Line(tr):tr&&tr.title)||'').replace(/\s*\([^)]*\)$/,'')} · <u>выключить</u>`:'♪ Коснитесь экрана — заиграет музыка';}
{const f0=musUI;musUI=function(){const r=f0.apply(this,arguments);try{title82UI();}catch(e){errQuiet(e);}return r;};}
function title82Play(){if(!TITLE82.on||!AU.on.music||AU.paused)return;try{musicPlay();}catch(e){errQuiet(e);}setTimeout(title82UI,350);}
if(TITLE82.ok){
  {const f0=showMainMenu;showMainMenu=function(){TITLE82.on=true;const r=f0.apply(this,arguments);try{
      const foot=MS.querySelector('.menu-foot');if(foot){const b=document.createElement('button');b.id='mus82';b.className='mus82';b.type='button';b.setAttribute('data-act','mus82');foot.parentNode.insertBefore(b,foot);}
      if(typeof cueStop==='function')cueStop();
      if(typeof AndroidTTS!=='undefined')setTimeout(()=>{if(title82Menu())try{auInit();}catch(e){errQuiet(e);}title82Play();},200);   // приложение: звук разрешён без касания
      else title82Play();title82UI();}catch(e){errQuiet(e);}return r;};}
  // вход в партию: марш, который ещё не слышали (первое же касание — «Продолжить»), доигрывает в партии один раз за запуск, дальше — музыка эпохи
  {const f0=hideMainMenu;hideMainMenu=function(){const was=TITLE82.on,el=AU.el,t=el&&el.getAttribute('src')===TITLE82_TR.src?el.currentTime||0:0;const r=f0.apply(this,arguments);
      if(!was)return r;if(!TITLE82.once&&t<20){TITLE82.once=true;return r;}
      TITLE82.once=true;TITLE82.on=false;if(AU.ctx)setTimeout(()=>{if(TITLE82.on)return;try{AU.lastY=null;if(AU.pl&&AU.pl.length)musBuild(true);musicPlay();}catch(e){errQuiet(e);}},0);return r;};}
  // звук в браузере разрешён по отпусканию пальца: повтор — на каждое касание, пока музыка не пошла
  const go=ev=>{try{if(!TITLE82.on||!AU.on.music||AU.paused||(AU.el&&!AU.el.paused))return;if(ev.target&&ev.target.closest&&ev.target.closest('#mus82'))return;auInit();title82Play();}catch(e){errQuiet(e);}};
  ['touchend','click'].forEach(t=>document.addEventListener(t,go,{capture:true,passive:true}));
  setInterval(()=>{if(title82Menu())title82UI();},1500);
}
