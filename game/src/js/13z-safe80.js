/* ================= 0.80: НАДЁЖНОСТЬ ХОДА (ТЗ, раздел 3: SIM-01, SIM-02) =================
   1. ЗЕРНО СЛУЧАЙНОСТИ — В СОХРАНЕНИИ. Месяц и ответ на событие считаются на своём генераторе, состояние которого лежит в партии
      (G.rs). Загрузили сохранение, нажали «Следующий месяц» — результат тот же, сколько раз ни повторяй: партию автора можно
      повторить у себя. Картинка, звук и заезд за рулём берут случайность как раньше — на расчёт месяца они не влияют.
      Проверки, которые сами подменяют Math.random своим зерном, работают как работали: подмену игра не трогает.
   2. МЕСЯЦ — ЦЕЛИКОМ ИЛИ НИКАК. Перед ходом партия запоминается; если посреди расчёта ошибка, партия возвращается на начало месяца,
      ошибка — в журнале, игрок видит строку об этом. Половины месяца не бывает.
   3. ПРОВЕРКИ ПОСЛЕ ХОДА: касса — число; склад, рабочие, цех, дилеры — не отрицательны. Нарушение — запись в журнал и поправка. */
const RND0=Math.random;let STEP_SNAP=typeof global==='undefined'||global.STEP_SNAP!==false;   // в прогонах-ботах снимок перед ходом выключают: тысячи месяцев подряд
function seedOf(s){if(!(s.rs>0))s.rs=(Math.floor(RND0()*4294967295)+1)>>>0;return s.rs>>>0;}
// mulberry32: быстрый генератор с одним числом состояния
function withSeed(s,fn){if(!s||Math.random!==RND0)return fn();let a=seedOf(s);
  Math.random=function(){a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
  try{return fn();}finally{Math.random=RND0;const g=typeof G!=='undefined'&&G?G:s;g.rs=(a>>>0)||1;}}
function stepCheck(s){if(!s)return [];const bad=[],fix=(o,k,what)=>{const v=o[k];if(typeof v==='number'&&(!isFinite(v)||v<0)){bad.push(what+' = '+v);o[k]=0;}};
  if(typeof s.cash!=='number'||!isFinite(s.cash)){bad.push('касса = '+s.cash);s.cash=0;}
  if(typeof s.loan==='number'&&!isFinite(s.loan)){bad.push('долг = '+s.loan);s.loan=0;}
  fix(s,'workers','рабочие');fix(s,'cap','цех');fix(s,'wh','склад');
  for(const c in (s.dealers||{}))fix(s.dealers,c,'дилеры '+c);
  (s.models||[]).forEach(m=>{fix(m,'stock','склад «'+m.name+'»');fix(m,'backlog','заказы «'+m.name+'»');if(typeof m.price==='number'&&!isFinite(m.price)){bad.push('цена «'+m.name+'» = '+m.price);m.price=0;}});
  if(bad.length)errNote(new Error(bad.join('; ')),'проверка после хода');return bad;}
{const step0=step;step=function(){const s=G;
    if(arguments.length)return step0.apply(this,arguments);   /* ход месяца зовут без аргументов; с аргументами — чужая функция с тем же именем (проверка reverse.js объявляет свою step) */
    if(!s||s.mode==='racer'||s.over||(s.pending&&s.pending.length))return step0();
    let snap=null;if(STEP_SNAP){try{snap=JSON.stringify(s);}catch(e){errQuiet(e);}}
    try{const r=withSeed(s,step0);stepCheck(G);return r;}
    catch(e){const id=errNote(e,'ход месяца');
      if(snap){try{G=migrate(JSON.parse(snap));}catch(e2){errNote(e2,'возврат на начало месяца');}}
      try{if(typeof stopAuto==='function')stopAuto();toast('Месяц не посчитан: ошибка № '+id+' записана в журнал. Партия осталась на начале месяца.');}catch(_){}
      try{if(typeof render==='function'&&typeof document!=='undefined')render();}catch(_){}
      return false;}};}
{const res0=resolve;resolve=function(){const a=arguments,self=this;return withSeed(G,()=>res0.apply(self,a));};}
