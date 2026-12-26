/* ================= 0.83: КНОПКА НАЖАТА, ПОКА НА НЕЙ ПАЛЕЦ (ТЗ 83.37 пп. 1–6, 83.2) =================
   Покадровый разбор видео автора (8 008 кадров): было два пальца, один убрали — WebView отменял касание целиком, «Газ» гас под пальцем,
   и управления не было до 3,9 с; на Монце 1968 года «Газ», нажатый до старта, не отвечал 13 с.
   Теперь игра сама ведёт список пальцев и каждый кадр сверяет с ним кнопки:
   • в приложении список приходит от Android напрямую (MainActivity, AndroidTouch) — отмена внутри WebView на него не влияет;
   • в браузере — из событий указателя; отмена без снятия пальца — не отпускание: нажатие держится ещё 0,4 с и сверяется заново;
   • палец, лежавший на кнопке до старта, — нажатая кнопка; с ◀ на ▶ и с «Тормоза» на «Газ» можно скользить, не отрывая;
     промежутки между кнопками — к ближайшей. Каждая отмена — в журнал запусков. */
const TOUCH83={P:new Map(),down:{},nat:false,log:[],keep:400,rects:null,rk:'',fr:0,lt:0};
const T83_K=['left','right','brake','gas'];
function touchOn83(){return !!(R&&!R.demo&&R.mode==='drive'&&typeof document!=='undefined'&&document.getElementById('raceScreen')&&!document.getElementById('raceScreen').hidden);}
function touchRects83(){const el=document.getElementById('rCtrl');if(!el)return [];const k=innerWidth+'x'+innerHeight+'|'+(R?1:0)+'|'+el.offsetTop+'|'+el.offsetWidth;if(TOUCH83.rk===k&&TOUCH83.rects&&TOUCH83.rects.length)return TOUCH83.rects;
  TOUCH83.rk=k;return TOUCH83.rects=[...el.querySelectorAll('button[data-k]')].map(b=>{const r=b.getBoundingClientRect();return {k:b.dataset.k,b,x0:r.left,x1:r.right,y0:r.top,y1:r.bottom};}).filter(r=>r.x1>r.x0);}
// кнопка под точкой: сама или ближайшая, если палец в промежутке или чуть мимо
function touchKey83(x,y){let best=null,bd=1e9;for(const r of touchRects83()){const dx=Math.max(r.x0-x,0,x-r.x1),dy=Math.max(r.y0-y,0,y-r.y1);if(dy>18||dx>26)continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;best=r.k;}}return best;}
function touchHeld83(k){return !!TOUCH83.down[k];}
// список пальцев → кнопки. Зовут и события, и каждый кадр гонки
function touchSync83(){const now=performance.now(),D={};if(touchOn83())for(const [id,p] of TOUCH83.P){if(p.c&&now-p.c>TOUCH83.keep){TOUCH83.P.delete(id);continue;}if(p.skip)continue;const k=touchKey83(p.x,p.y);if(k)D[k]=1;}
  for(const k of T83_K){const was=!!TOUCH83.down[k],is=!!D[k];if(is){rKeys[k]=true;TOUCH83.down[k]=1;}else if(was){delete TOUCH83.down[k];rKeys[k]=false;}
    if(is!==was){const r=(TOUCH83.rects||[]).find(q=>q.k===k);if(r)r.b.classList.toggle('down',is);}}}
function touchCancel83(why){const n=TOUCH83.P.size,c=typeof SESS82!=='undefined'?SESS82.cur:null;TOUCH83.log.push(`${sess82When(Date.now())} ${why}: пальцев ${n}, кадр ${Math.round(TOUCH83.fr)} мс${R&&R.t!==undefined?', '+R.t.toFixed(1)+' с заезда':''}`);if(TOUCH83.log.length>30)TOUCH83.log.shift();if(c)c.tc=(c.tc||0)+1;}
// от Android: «номер,x,y;…», действие (3 — отмена)
if(typeof window!=='undefined')window.__nt=function(s,a){TOUCH83.nat=true;const now=performance.now();if(a===3){touchCancel83('отмена системой');for(const p of TOUCH83.P.values())p.c=p.c||now;touchSync83();return;}
  const seen=new Set();String(s).split(';').forEach(q=>{if(!q)return;const v=q.split(',').map(Number),id='n'+v[0],o=TOUCH83.P.get(id);seen.add(id);if(o){o.x=v[1];o.y=v[2];o.c=0;}else TOUCH83.P.set(id,{x:v[1],y:v[2],c:0,skip:touchSkip83(v[1],v[2])});});
  for(const id of [...TOUCH83.P.keys()])if(!seen.has(id))TOUCH83.P.delete(id);touchSync83();};
// палец на окне поверх гонки (подсказка, вопрос, меню) — не на кнопках управления
function touchSkip83(x,y){try{const e=document.elementFromPoint(x,y);return !!(e&&e.closest&&e.closest('.r-tips,.sheet,.paper,.r-top button,.r-mgr,#rSvc,#rReset'));}catch(e){return false;}}
if(typeof document!=='undefined'&&typeof window!=='undefined'&&window.addEventListener){
  const pt=e=>{if(TOUCH83.nat&&e.pointerType==='touch')return null;return 'p'+e.pointerId;};
  window.addEventListener('pointerdown',e=>{const id=pt(e);if(!id)return;const live=touchOn83();TOUCH83.P.set(id,{x:e.clientX,y:e.clientY,c:0,skip:live&&touchSkip83(e.clientX,e.clientY)});if(live)touchSync83();},true);
  window.addEventListener('pointermove',e=>{const id=pt(e),p=id&&TOUCH83.P.get(id);if(!p)return;p.x=e.clientX;p.y=e.clientY;p.c=0;if(touchOn83())touchSync83();},{capture:true,passive:true});
  window.addEventListener('pointerup',e=>{const id=pt(e);if(!id)return;TOUCH83.P.delete(id);touchSync83();},true);
  window.addEventListener('pointercancel',e=>{if(touchOn83())touchCancel83(TOUCH83.nat?'отмена в WebView (не влияет)':'отмена касания');const id=pt(e),p=id&&TOUCH83.P.get(id);if(p)p.c=performance.now();touchSync83();},true);
  // список пальцев на экране от самого браузера: снял — значит снял, даже если pointerup потерялся
  const lift=e=>{if(TOUCH83.nat)return;if(e.touches&&!e.touches.length&&e.type==='touchend'){for(const [id,p] of TOUCH83.P)if(id[0]==='p')TOUCH83.P.delete(id);touchSync83();}};
  window.addEventListener('touchend',lift,{capture:true,passive:true});window.addEventListener('blur',()=>{TOUCH83.P.clear();touchSync83();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){TOUCH83.P.clear();touchSync83();}});window.addEventListener('resize',()=>{TOUCH83.rects=null;});
  // долгое нажатие, выделение, прокрутка и масштаб на экране гонки выключены
  const rs=document.getElementById('raceScreen');if(rs&&rs.addEventListener){['contextmenu','selectstart','dragstart','gesturestart'].forEach(t=>rs.addEventListener(t,e=>e.preventDefault()));
    const c=document.getElementById('rCtrl');if(c&&c.addEventListener)['touchstart','touchmove'].forEach(t=>c.addEventListener(t,e=>{if(e.cancelable)e.preventDefault();},{passive:false}));}
}
{const f0=raceLoop;raceLoop=function(now){const t=performance.now();TOUCH83.fr=TOUCH83.lt?t-TOUCH83.lt:0;TOUCH83.lt=t;try{touchSync83();}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=startRace;startRace=function(){const r=f0.apply(this,arguments);try{TOUCH83.rects=null;if(window.AndroidTouch)AndroidTouch.on(!!(R&&R.mode==='drive'));}catch(e){errQuiet(e);}return r;};}
{const f0=finishRace;finishRace=function(){const r=f0.apply(this,arguments);try{if(!R){TOUCH83.down={};T83_K.forEach(k=>rKeys[k]=false);if(window.AndroidTouch)AndroidTouch.on(false);TOUCH83.nat=false;TOUCH83.P.clear();}}catch(e){errQuiet(e);}return r;};}
{const f0=errText;errText=function(id){const t=f0.apply(this,arguments);try{return id||!TOUCH83.log.length?t:t+`\n\nКасания: ${TOUCH83.nat?'от Android':'от браузера'}, отмен ${TOUCH83.log.length}\n`+TOUCH83.log.join('\n');}catch(e){return t;}};}
