/* ===== 0.81 · медиа (8.11): заставка — не только автогонки =====
   Слово автора: «чтобы и авиа показывала… и мотоциклетная… красочно, с разных ракурсов, как сейчас гонки». Решение 13 декабря: сцены
   гонок, мотогонок и неба — без сцен боя. Здесь — мотогонка: каждая четвёртая сцена (вторая в круге «машины · мотоциклы · машины · небо») — гонка эпохи с мотоциклетным зачётом (MOTO_RACE:
   «Париж — Мадрид» 1903 и другие), камера ведёт мотоциклы, подпись «Мотоциклы · гонка · год». Небо (авиагонка, Кубок Шнейдера) —
   следующим шагом: полёт в 3D (41m-fly.js) пока без автопилота для заставки. */
function demo81MotoRaces(){return RACES.filter(r=>typeof raceMoto==='function'&&raceMoto(r)&&r.t!=='sprint');}
{const f0=demoPick;demoPick=function(){const rc=f0.apply(this,arguments);try{DEMO.moto81=false;if(DEMO.n%4===1){const L=demo81MotoRaces();if(L.length){DEMO.moto81=true;return L[Math.floor(DEMO.n/4)%L.length];}}}catch(e){errQuiet(e);}return rc;};}
function demo81IsMoto(c){try{return c&&(c.cls==='moto'||(c.md&&isMoto(c.md)));}catch(_){return false;}}
// камера: в мотосцене — за мотоциклами (выбор плана — среди живых мотоциклов)
{const f0=demoCam;demoCam=function(dt,W,H){if(DEMO.moto81&&R&&R.cars){const M=R.cars.filter(c=>!c.dnf&&c.fin===null&&demo81IsMoto(c));
    if(M.length){const keep=R.cars;if(DEMO.car&&!demo81IsMoto(DEMO.car))DEMO.cutT=0;R.cars=M;try{return f0.apply(this,arguments);}finally{R.cars=keep;}}}
  return f0.apply(this,arguments);};}
{const f0=demoStart;demoStart=function(){const r=f0.apply(this,arguments);try{if(DEMO.moto81&&R&&R.demo){const cap=document.getElementById('menuCap');
    const tick=()=>{const c=document.getElementById('menuCap');if(c&&R&&R.demo&&R.rc&&MS.classList.contains('ready')){c.innerHTML=`<b>Мотоциклы · ${esc(R.rc.name)}</b> · ${R.rc.y}`;return;}if(DEMO.on)setTimeout(tick,300);};tick();}}catch(e){errQuiet(e);}return r;};}
