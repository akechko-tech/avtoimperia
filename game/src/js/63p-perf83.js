/* ================= 0.83: КАДР ЛЕГЧЕ И РОВНЕЕ (ТЗ 83.38; 83.37 пп. 7–11) =================
   • Вдали (70 м, «Экономно» — 45) земля красится средним цветом слоя вместо 5–9 выборок фактуры; анизотропия 2 / 4 / 8; кадр 85 % с подчёркнутыми
     краями; сглаженный буфер и глубина видеокарте сохранять не велим; холст вдвойне не сглаживается.
   • Ровный ход важнее красоты: не тянет 60 — ровные 30, а не то 20, то 45; ступени — за полсекунды, а не за десятки секунд.
   • Телефон греется (Android 10+ сообщает сам) — упрощаем заранее, до рывков.
   • Табло и таблица мест — 10 раз в секунду; «Экономно» предлагается в каждой гонке, где 10 секунд подряд ниже 24 кадров.
   • Каждая гонка меряет сама себя; в «Настройках» — «Скорость картинки» и «Скопировать для автора». */
const PF83={th:0,thT:0,st:null,last:null};
function ff83(){const Q=gq();return R3&&R3.lowQ?Math.min(Q.ff||70,40):Q.ff||70;}
function shp83(){const s=R3.scale===undefined?1:R3.scale;return clamp((1-s)*0.9,0,0.3);}
function therm83(){const n=performance.now();if(n-PF83.thT>4000){PF83.thT=n;try{PF83.th=window.AndroidTouch&&AndroidTouch.thermal?+AndroidTouch.thermal()||0:0;}catch(e){PF83.th=0;}}return PF83.th;}
r3dScale=function(dt,W,H){const Q=gq(),dprMax=Math.min(Q.dpr,window.devicePixelRatio||1),qk=gfxQ();if(R3.q83!==qk){R3.q83=qk;R3.scale=Q.s0||1;R3.lowQ=false;R3.top83=1;}
  const d=clamp(dt||0.016,0.004,0.1);R3.ftAvg=(R3.ftAvg||0.018)*0.92+d*0.08;const floor=Math.max(Q.floor,Math.min(1,Q.minH/Math.max(1,Math.min(W,H)*dprMax))),th=therm83();
  const top=Math.min(Q.s0||1,th>=3?0.62:th>=2?0.74:1,R3.top83||1);if(th>=3&&!R3.lowQ)R3.lowQ=true;if(R3.scale>top)R3.scale=Math.max(floor,top);
  if(R&&R.t>1.5&&!R.hold){const goal=R3.p30?0.0365:0.0195,slow=R3.ftAvg>goal,fast=R3.ftAvg<(R3.p30?0.0345:0.0174);
    if(slow){R3.fastT=0;R3.slowT=(R3.slowT||0)+d;if(R3.slowT>0.45){R3.slowT=0;R3.ftAvg=goal*0.98;
        if(R3.scale>floor+0.001&&(R3.p30||R3.scale>(Q.s0||1)-0.13)){if(R3.p30&&R3.up83&&R.time-R3.up83<8)R3.top83=Math.max(floor,R3.scale-0.05);R3.scale=Math.max(floor,R3.scale-0.07);}
        else if(!R3.p30)R3.p30=true;   // 60 не тянет — ровные 30
        else if(!R3.lowQ){R3.lowQ=true;if(!R3.lowSaid){R3.lowSaid=1;low82Note();}}}}
    else{R3.slowT=0;if(fast&&R3.scale<top-0.001){R3.fastT=(R3.fastT||0)+d;if(R3.fastT>3){R3.fastT=0;R3.scale=Math.min(top,R3.scale+0.05);R3.up83=R.time;}}else R3.fastT=0;}}
  return dprMax*Math.max(floor,R3.scale);};
// ровный ритм: в режиме 30 кадров лишние вызовы экрана пропускаем
{const f0=raceLoop;raceLoop=function(now){if(R&&!R.done&&R.gl&&typeof R3!=='undefined'&&R3.p30&&!R.loading&&now-R.lastT<29.5){rRaf=requestAnimationFrame(raceLoop);return;}
    const t0=performance.now(),me=R,run=R&&!R.done&&!R.loading&&!R.hold&&R.gl&&R.t>0&&R.mode==='drive',gap=run&&PF83.p0?now-PF83.p0:0;PF83.p0=run?now:0;const r=f0.apply(this,arguments);
    if(run&&gap>0&&gap<1000){const S=PF83.st&&PF83.st.r===me?PF83.st:(PF83.st={r:me,n:0,t:0,js:0,long:0,h:new Uint16Array(120),sc:1,th:0,key:me.rc.key});S.n++;S.t+=gap;S.js+=performance.now()-t0;if(gap>60)S.long++;S.h[Math.min(119,Math.round(gap))]++;S.sc=Math.min(S.sc,R3.scale||1);S.th=Math.max(S.th,PF83.th);S.p30=!!R3.p30;S.low=!!R3.lowQ;}
    return r;};}
// табло — 10 раз в секунду (приказы и касания — сразу, у них свой путь)
{const f0=updateRaceHUD;let t1=0,last=null;updateRaceHUD=function(){if(R&&R.gl&&R.mode!=='sim'&&R===last&&R.t>0.9&&!R.film&&!R.replay){const n=performance.now();if(n-t1<95)return;t1=n;}last=R;return f0.apply(this,arguments);};}
{const f0=raceMiniMap;let t1=0;raceMiniMap=function(){if(R&&R.gl&&R.t>0.9){const n=performance.now();if(n-t1<95)return;t1=n;}return f0.apply(this,arguments);};}
// итог замера гонки
function pf83Sum(S){if(!S||S.n<120)return null;let c=0,p95=0;for(let i=0;i<120;i++){c+=S.h[i];if(c>=S.n*0.95){p95=i;break;}}return {key:S.key,fps:Math.round(1000*S.n/S.t),p95,long:+(100*S.long/S.n).toFixed(1),js:+(S.js/S.n).toFixed(1),sec:Math.round(S.t/1000),sc:Math.round(S.sc*100),th:S.th,p30:S.p30,low:S.low,q:gfxQ(),dpr:+(window.devicePixelRatio||1).toFixed(2),scr:innerWidth+'×'+innerHeight,gpu:(typeof REC81!=='undefined'&&REC81.info&&REC81.info.gpu)||''};}
{const f0=finishRace;finishRace=function(){try{const q=pf83Sum(PF83.st);if(q){PF83.last=q;localStorage.setItem('avt-perf83',JSON.stringify(q));}PF83.st=null;}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
function pf83Get(){if(PF83.last)return PF83.last;try{return JSON.parse(localStorage.getItem('avt-perf83')||'null');}catch(e){return null;}}
function pf83HTML(){const q=pf83Get();return `<div class="label" style="margin-top:14px">Скорость картинки</div>${q?`<p class="small">Последняя гонка: <b>${q.fps} ${plural(q.fps,'кадр','кадра','кадров')} в секунду</b>${q.p30?' (ровный режим 30)':''}, долгих кадров — ${String(q.long).replace('.',',')} %, размер картинки — до ${q.sc} %${q.th>=2?', телефон грелся':''}.</p><button class="btn sm" data-act="perf83">Скопировать для автора</button>`:'<p class="small muted">Проедьте любую гонку — здесь появится замер.</p>'}`;}
ACT.perf83=()=>{const q=pf83Get();if(!q)return;const t=`Автоимперия, скорость: ${JSON.stringify(q)} · ${navigator.userAgent}`;try{navigator.clipboard.writeText(t).then(()=>toast('Скопировано'),()=>toast(t));}catch(e){toast(t);}};
{const f0=gasSetHTML83;gasSetHTML83=function(){return f0.apply(this,arguments)+pf83HTML();};}
// «Экономно» — в каждой гонке, где 10 секунд подряд ниже 24 кадров; включается сразу
{const f0=startRace;startRace=function(){if(typeof FPS81!=='undefined'){FPS81.shown=false;if(G)G.fps81=0;}return f0.apply(this,arguments);};}
{const f0=ACT.fps81;ACT.fps81=function(){const r=f0.apply(this,arguments);try{if(R3&&R3.on){R3.q83=null;r3dPostFree();}toast('Графика: экономно — уже действует');}catch(e){errQuiet(e);}return r;};}
