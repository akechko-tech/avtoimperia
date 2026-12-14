/* ================= 0.81 · трассы, 81.Т9: ЗАЕЗД В БОКСЫ ПО КНОПКЕ, НА АВТОПИЛОТЕ =================
   Слово автора (12 декабря, видео «Индианаполис 500», 1974): «Надпись про пистолет мешает вести автомобиль и сбивает с толку.
   Пусть лучше моргает кнопка пит в правом нижнем со звуком (ненавязчивым), что зовут на питстоп, я его нажимаю, и машина
   автоматически заезжает на питстоп (там, где он есть, заранее, но уместно начав манёвр по заезду на питстоп), заезд, питстоп
   и выезд проходят на автопилоте».
   Было (0.80, 8.7): красная мигающая строка «В БОКСЫ! БЕНЗИН · въезд слева через …» поверх дороги; заехать — самому рулём на съезд;
   кнопка 🔧 на кольце с боксами останавливала машину на трассе.
   Стало (только на кольце с боксами — trk.pit; на дорожных гонках кнопка прежняя):
   1. Красной строки нет. Зовут в боксы — кнопка справа внизу мигает «В боксы» и один раз тихо звенит (повтор — не чаще раза в 40 с).
   2. Нажал — заезд заказан (кнопка «Заезжаем ✓»; нажал ещё раз — отменил). За ~350 м до съезда (или раньше, если на этой скорости
      иначе не успеть затормозить) машину ведёт автопилот — тот же водитель, что у соперников (aiControl): тормозит к съезду,
      сворачивает в пит-лейн; дальше «рельс» пит-лейна (41r-pits80.js): бокс, бригада, выезд. На трассе после выезда — снова игрок.
   3. Заказать можно и без зова (сменить шины раньше). На последнем круге боксы закрыты — заказ снимается с подписью.
   Все числа — оценки. */
const APIT81={win:350,   // м до съезда: с этого места ведёт автопилот (или раньше — по тормозному пути)
  beepGap:40};           // с: звонок «в боксы» не чаще
function apit81On(){return !!(R&&R.trk&&R.trk.pit&&R.mode==='drive'&&R.me);}
// сколько метров до съезда в пит-лейн (на этом круге или на следующем)
function apit81Dist(c,T){const s=pitS(T,c);let d=PITL.sA-s;if(d<-4)d+=T.len;return d;}
function apit81Armed(c,T){if(!c.autoPit)return false;if(!pitOpen(c,T)&&!c.pitRail){c.autoPit=false;c.pitCall=false;rMsg('БОКСЫ УЖЕ ЗАКРЫТЫ — ПОСЛЕДНИЙ КРУГ',1.6);return false;}return true;}
// автопилот перед съездом: ведёт aiControl — с приказом в боксы (pitCall), игрок рулём не мешает
{const f0=playerControl;playerControl=function(c,dt){
  try{if(c&&c.player&&apit81On()&&!c.pitRail&&!c.wait&&apit81Armed(c,R.trk)){const T=R.trk,v=Math.max(0,c.vx),d=apit81Dist(c,T),
      need=(v*v)/(2*7)+60;
    if(d<=Math.max(APIT81.win,need)){c.pitCall=true;c.apit=1;aiControl(c,T,dt);return;}}
    if(c)c.apit=0;}catch(e){errQuiet(e);}
  return f0.apply(this,arguments);};}
// игрок с заказом заезжает так же, как соперники: на съезде рельс берёт машину с любого места полосы
{const f0=pitTryEnter;pitTryEnter=function(c,T){
  if(c&&c.player&&c.autoPit&&R&&R.mode==='drive'){c.player=false;const w=c.wantPit;c.wantPit=true;let r=false;
    try{r=f0.apply(this,arguments);}finally{c.player=true;if(!r)c.wantPit=w;}
    if(r){c.apit=2;rMsg('ЗАЕЗЖАЕМ В БОКСЫ',1.2);}return r;}
  return f0.apply(this,arguments);};}
// выезд: заказ выполнен — руль снова у игрока
{const f0=pitTick;pitTick=function(c,T,dt){const was=c&&c.pitRail,r=f0.apply(this,arguments);
  if(c&&c.player&&was&&!c.pitRail){c.autoPit=false;c.pitCall=false;c.apit=0;}return r;};}
// красной строки «В БОКСЫ!» больше нет — только «ПИТ-ЛЕЙН · не больше N км/ч», пока машина в пит-лейне
{const f0=pitHUD;pitHUD=function(){const S=R&&R.pitSig;if(R&&R.mode==='drive'&&R.trk&&R.trk.pit)R.pitSig=null;
  try{return f0.apply(this,arguments);}finally{if(R)R.pitSig=S;}};}
// тихий звонок: два коротких мягких тона
function apit81Chime(){try{if(!AU.ctx||!AU.on.sfx)return;const c=AU.ctx,t=c.currentTime,out=AU.fx||c.destination;
  [[880,0],[660,0.16]].forEach(([f,d])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;
    g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(0.06,t+d+0.02);g.gain.exponentialRampToValueAtTime(0.0005,t+d+0.22);
    o.connect(g);g.connect(out);o.start(t+d);o.stop(t+d+0.25);});}catch(e){errQuiet(e);}}
// кнопка: «В боксы» мигает, пока зовут; «Заезжаем ✓» — заказ принят; в пит-лейне — «Боксы»
{const f0=svcHUD;svcHUD=function(){const r=f0.apply(this,arguments);
  try{const b=document.getElementById('rSvc'),m=R&&R.me;if(!b||!apit81On()||b.hidden)return r;
    const S=R.pitSig,call=!!(S&&S.why&&S.why.length),armed=!!m.autoPit;let lab=null;
    if(m.pitRail)lab='Боксы';else if(armed)lab='Заезжаем ✓';else if(call)lab='В боксы';
    if(lab){b.lastChild.textContent=lab;b.dataset.s='apit|'+lab;}
    b.classList.toggle('blink81',call&&!armed&&!m.pitRail);b.classList.toggle('armed81',armed&&!m.pitRail);if(call&&!armed)b.classList.remove('hot');
    const now=R.time||0;if(call&&!armed&&!m.pitRail){if(!R.apitBeep||now-R.apitBeep>APIT81.beepGap){R.apitBeep=now;apit81Chime();}}
    else if(!call)R.apitBeep=0;}catch(e){errQuiet(e);}
  return r;};}
// нажатие: на кольце с боксами — заказ/отмена заезда (раньше — остановка на трассе); дорожные гонки — как было
document.getElementById('rSvc').addEventListener('click',e=>{const m=R&&R.me;if(!m||!apit81On()||m.dnf||m.fin!==null)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(m.pitRail)return;
  if(!pitOpen(m,R.trk)){rMsg('БОКСЫ ЗАКРЫТЫ — ПОСЛЕДНИЙ КРУГ',1.4);return;}
  m.autoPit=!m.autoPit;m.pitCall=m.autoPit;rMsg(m.autoPit?'ЗАЕЗД В БОКСЫ — НА АВТОПИЛОТЕ':'ЗАЕЗД ОТМЕНЁН',1.2);
  try{svcHUD();}catch(_){errQuiet(_);}},true);
