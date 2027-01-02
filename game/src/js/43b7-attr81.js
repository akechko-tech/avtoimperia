/* ===== 0.81 · 3D, 81.Т22 — параметры пилота: карточка, расчёт гонки, физика заезда =====
   Слово автора: «скорость, старт, обгон, защита, торможение, tire management, опыт, дождь… применим их к физике гонки каждого пилота»;
   согласовано: «шины и машина» (бережёт резину и узлы) и отдельная «выносливость».
   • Значения — DRV81A (43b6-attr81-data.js); пилот без строки (свой, испытатель, КНР, основатель) — от мастерства с разбросом по ключу.
   • Рейтинг на карточке — мастерство ×100. В расчётах и физике берётся отклонение параметра от среднего своих девяти:
     сильная сторона прибавляет, слабая отнимает, а в среднем пилот так же силён, как был (баланс игры прежний).
   • Физика заезда (41-race.js, точки подключения skA81): скорость — сцепление в повороте и квалификация; торможение — замедление
     и точка торможения; опыт — частота ошибок; на мокром, гравии и снегу вместо скорости и торможения всё больше работает «дождь»;
     к концу длинной гонки усталость тем меньше, чем выше выносливость. Старт — реакция и пробуксовка в первые секунды;
     обгон против защиты — решится ли догнавший идти на обгон или поедет следом; шины и машина — износ резины и шанс поломки.
   • Расчёт гонки без заезда (raceCalc, прикидка менеджера mgrOdds, частники privPerf, заводские команды) — «мастерство в этой гонке»:
     параметры с весами по виду гонки (кольцо, спринт, овал, дорожная, выносливость, ралли, подъём) и погоде гонки. */
const ATTR81=[['spd','Скорость'],['start','Старт'],['ovt','Обгон'],['def','Защита'],['brk','Торможение'],['tyr','Шины и машина'],['exp','Опыт'],['wet','Дождь'],['end','Выносливость']];
const ATTR81_K=ATTR81.map(a=>a[0]);
const ATTR81_G=0.6;     // сдвиг мастерства на 100 очков отклонения параметра (+15 к своему среднему — как +0,09 мастерства)
const ATTR81_C=new Map();
function attr81Hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0)/4294967296;}
function drvAttr81(d){if(!d)return null;const id=String(d.id||''),sk=d.sk||0.6,ck=id+'|'+sk;if(ATTR81_C.has(ck))return ATTR81_C.get(ck);
  const ovr=Math.max(20,Math.min(99,Math.round(sk*100))),s=typeof DRV81A!=='undefined'&&DRV81A[id];let a={};
  if(s&&s.length===18)ATTR81_K.forEach((k,i)=>a[k]=+s.substr(i*2,2));
  else{const v=ATTR81_K.map(k=>(attr81Hash(id+'|'+k)+attr81Hash(id+'|'+k+'2')-1)*8),m=v.reduce((x,y)=>x+y,0)/9;ATTR81_K.forEach((k,i)=>a[k]=Math.round(clamp(ovr+v[i]-m,12,99)));}
  a.ovr=ovr;a.avg=ATTR81_K.reduce((x,k)=>x+a[k],0)/9;if(ATTR81_C.size>6000)ATTR81_C.clear();ATTR81_C.set(ck,a);return a;}
/* ---------- заезд ---------- */
function carAttr81(c){if(c.at81!==undefined)return c.at81;let d=null;
  try{if(c.drvId&&c.drvId!=='me')d=DRIVERS.find(x=>x.id===c.drvId)||null;}catch(e){errQuiet(e);}
  c.at81=drvAttr81(d?{id:d.id,sk:d.sk}:{id:'car|'+(c.drvName||c.label||c.name||''),sk:c.sk||0.75});return c.at81;}
function aWet81(c){if(!R||c.live81!==R)return 0;let w=R.wetK||0;const t=R.trk&&R.trk.cfg&&R.trk.cfg.terr;if(t==='snow'||t==='mud'||t==='gravel'||t==='ice')w=Math.max(w,0.6);return clamp(w,0,1);}
// усталость: доля пройденной гонки × её длина (дорожные и на выносливость — длиннее), у выносливого меньше
function aFat81(c,a){if(!R||c.live81!==R||!R.trk||!R.trk.raceLen)return 0;const rc=R.rc||{},p=clamp(c.prog/R.trk.raceLen,0,1),
  h=clamp((rc.km||200)/600*(rc.t==='endurance'||rc.t==='road'?1.3:1),0,1.5);return p*h*(1-a.end/100);}
function skA81(c,k,sk){if(globalThis.ATTR81_OFF)return sk;try{const a=carAttr81(c);if(!a)return sk;let v=a[k];
    if(k==='spd'||k==='brk'){const w=aWet81(c);if(w>0)v=v*(1-w)+a.wet*w;}
    let d=(v-a.avg)/100*ATTR81_G;if(k==='exp')d-=aFat81(c,a)*0.1;else if(k==='spd')d-=aFat81(c,a)*0.03;
    return clamp(sk+d,0.3,1.05);}catch(e){errQuiet(e);return sk;}}
// старт: реакция (стоит на тормозе) и пробуксовка в первые секунды — у слабого стартёра газ меньше
{const f0=aiControl;aiControl=function(c,trk,dt){f0.apply(this,arguments);try{if(!R||globalThis.ATTR81_OFF)return;c.live81=R;
    if(c.dnf||c.fin!==null||c.wait||(c.player&&R.mode==='drive')||R.rec)return;const S=R.scn;if(S&&(S.timed||S.st==='rolling'))return;
    const a=carAttr81(c);if(!a)return;if(c.react81===undefined)c.react81=clamp((0.12+(1-a.start/100)*0.7)*(0.7+0.6*attr81Hash((c.drvId||c.label||'')+'|r'+(R.rc&&R.rc.key))),0.08,1);
    const t=R.t;if(t<0||t>c.react81+4||c.prog>200)return;
    if(t<c.react81){c.thr=0;c.brk=1;return;}
    if(a.start<a.avg)c.thr*=clamp(1-(a.avg-a.start)/100*1.4,0.72,1);}catch(e){errQuiet(e);}};}
// обгон против защиты: догнал более медленного — идёт на обгон или едет следом (решение — раз в 2 с)
{const f0=aiTraffic;aiTraffic=function(T){f0.apply(this,arguments);try{if(!R||globalThis.ATTR81_OFF)return;const W2=T.W/2-1.3;
    R.cars.forEach(c=>{if(c.player&&R.mode==='drive'||c.dnf||c.fin!==null||c.stopT>0||c.pitT>0||c.pitRail||c.punct||c.tyreSwap||c.laneT===undefined)return;
      let blk=null,best=1e9;R.cars.forEach(o=>{if(o===c||o.parked||o.dnf)return;const gap=o.prog-c.prog;if(gap<=0||gap>8+c.vx*0.9)return;if(Math.abs(o.lat-c.lat)<2.3&&gap<best){best=gap;blk=o;}});
      // впереди подбитый, на ободе, ошибся или ползёт — обгоняют без раздумий
      if(!blk||blk.stopT>0||blk.fin!==null||blk.punct||blk.flat||blk.err>0||blk.dmg>40||blk.vx<Math.max(8,(blk.vtop||20)*0.35)){c.pd81=null;return;}
      const A=carAttr81(c),B=carAttr81(blk);if(!A||!B)return;
      if(!c.pd81||c.pd81.o!==blk)c.pd81={o:blk,t:0,t0:R.t,go:false};
      if(R.t>c.pd81.t){const dv=clamp(((c.vtop||20)-(blk.vtop||20))/Math.max(10,blk.vtop||20)*2,-0.3,0.4),held=R.t-c.pd81.t0,
          p=clamp(0.5+(A.ovt-B.def)/40+dv+held*0.06,0.12,0.97);c.pd81.t=R.t+2;c.pd81.go=held>12||Math.random()<p;}
      if(!c.pd81.go){c.laneT=undefined;if(best<5+c.vx*0.25&&c.vx>blk.vx)c.follow=blk;}});}catch(e){errQuiet(e);}};}
// шины и машина: износ резины и шанс поломки
{const f0=wearSetup;wearSetup=function(c,trk,rc){const r=f0.apply(this,arguments);try{const a=!globalThis.ATTR81_OFF&&carAttr81(c);if(a){const k=(a.tyr-a.avg)/100;
    if(c.tyreRate)c.tyreRate*=clamp(1-k*1.2,0.75,1.3);if(c.rel>0&&c.rel<1)c.rel=clamp(1-(1-c.rel)*clamp(1-k,0.75,1.3),0.05,0.999);}}catch(e){errQuiet(e);}return r;};}
/* ---------- расчёт гонки без заезда ---------- */
const ATTR81_W={circuit:{spd:.24,start:.1,ovt:.14,def:.1,brk:.16,tyr:.1,exp:.1,end:.06},sprint:{spd:.32,start:.18,ovt:.1,def:.06,brk:.2,exp:.1,tyr:.04},
  oval:{spd:.26,start:.1,ovt:.18,def:.14,brk:.04,tyr:.14,exp:.1,end:.04},road:{spd:.18,start:.04,ovt:.08,def:.04,brk:.12,tyr:.18,exp:.16,end:.2},
  endurance:{spd:.16,ovt:.08,def:.04,brk:.1,tyr:.22,exp:.14,end:.26},rally:{spd:.2,brk:.16,tyr:.16,exp:.2,end:.14,wet:.14},hill:{spd:.42,start:.08,brk:.26,exp:.16,wet:.08}};
const ATTR81_RW=new Map();
// погода гонки — та же, что в заезде: дождь всю гонку — 0,85; снег, грязь, гравий — 0,6
/* 0.89 (89.12 п. 7): было — всегда 0: r3dWeather без трассы (T.T) падал, ошибка гасилась, и умение ехать в дождь в расчёте не работало.
   Стало: по плану погоды гонки (tyWx89 — тот же, что в заезде и в выборе шин): 0,85 × доля гонки на мокрой дороге. */
function rcWet81(rc){if(!rc)return 0;const k=(rc.key||rc.id)+'|'+(rc.y||0);if(ATTR81_RW.has(k))return ATTR81_RW.get(k);let w=0;
  try{const cfg=trackCfg(rc);
    if(typeof tyWx89==='function'){const h=tyWx89(rc).h||[];let n=0;for(const x of h)if(x>0.25)n++;w=h.length?0.85*n/h.length:0;}
    else{const W=r3dWeather({rc,cfg,T:[[0,1]],startIdx:0});w=W&&W.rain?0.85:0;}
    if(['snow','mud','gravel','ice'].includes(cfg.terr))w=Math.max(w,0.6);}catch(e){errQuiet(e);w=0;}
  if(ATTR81_RW.size>400)ATTR81_RW.clear();ATTR81_RW.set(k,w);return w;}
function effSk81(d,sk,rc){if(!rc||globalThis.ATTR81_OFF)return sk;const a=drvAttr81(d&&d.id?{id:d.id,sk:d.sk||sk}:{id:'x|'+sk,sk});if(!a)return sk;
  const W=ATTR81_W[rc.t]||ATTR81_W.circuit,w=rcWet81(rc);let s=0,n=0;
  for(const k in W){let v=a[k];if(k==='spd'||k==='brk')v=v*(1-w)+a.wet*w;s+=W[k]*v;n+=W[k];}
  return clamp(sk+(s/n-a.avg)/100*ATTR81_G*1.3,0.3,1.05);}
function perfK81(sk0,sk1){return (0.8+0.4*(sk1-0.5))/Math.max(0.5,0.8+0.4*(sk0-0.5));}
const CTX81={rc:null};
{const f0=raceCalc;raceCalc=function(setup){const was=CTX81.rc;CTX81.rc=setup&&setup.rc||null;try{return f0.apply(this,arguments);}finally{CTX81.rc=was;}};}
{const f0=mgrOdds;mgrOdds=function(s,rc){const was=CTX81.rc;CTX81.rc=rc||null;try{return f0.apply(this,arguments);}finally{CTX81.rc=was;}};}
{const f0=mgrDrv;mgrDrv=function(s,id){const r=f0.apply(this,arguments);try{if(!CTX81.rc||!r)return r;
    const d=id==='me'?{id:'pio|'+(s&&s.pioneer),sk:r.sk}:(drvObj(id)||{id:'x|'+id,sk:r.sk});return Object.assign({},r,{sk:effSk81({id:d.id,sk:r.sk},r.sk,CTX81.rc)});}catch(e){errQuiet(e);return r;}};}
{const f0=privPerf;privPerf=function(e,rc){const r=f0.apply(this,arguments);try{if(!e||!rc)return r;const sk=e.sk||0.65,d=e.drvId?DRIVERS.find(x=>x.id===e.drvId):null;
    return r*perfK81(sk,effSk81(d?{id:d.id,sk}:{id:'x|'+(e.drvName||''),sk},sk,rc));}catch(x){errQuiet(x);return r;}};}
// заводские команды в расчёте: сила команды × пилот в этой гонке (только при расчёте; в заезде работает физика)
{const f0=raceField;raceField=function(rc){const L=f0.apply(this,arguments);try{if(CTX81.rc&&CTX81.rc===rc&&Array.isArray(L))L.forEach(e=>{if(!e||e.priv||e.cls==='moto'||!e.drvId)return;
    const d=DRIVERS.find(x=>x.id===e.drvId);if(!d)return;const sk=e.sk||d.sk||0.75;e.pw=(e.pw||1)*perfK81(sk,effSk81({id:d.id,sk},sk,rc));});}catch(e){errQuiet(e);}return L;};}
/* ---------- карточка пилота ---------- */
function attr81Col(v){return v>=85?'#3fb26b':v>=72?'#8fbf3a':v>=58?'#e0a526':'#d8643a';}
function attr81Box(d){const a=drvAttr81(d);if(!a)return '';
  return `<div class="a81box"><div class="a81ovr"><em>${a.ovr}</em><span>рейтинг</span></div><div class="a81g">${ATTR81.map(([k,n])=>
    `<div class="a81"><span>${n}</span><i><b style="width:${a[k]}%;background:${attr81Col(a[k])}"></b></i><em>${a[k]}</em></div>`).join('')}<div class="a81src">${typeof DRV81A_GPT!=='undefined'&&DRV81A_GPT[d.id]?'оценка ChatGPT по фактам карьеры':'оценка игры по протоколам гонок'}</div></div></div>`;}
{const f0=lic81CardHTML;lic81CardHTML=function(d){const h=f0.apply(this,arguments);try{const x=attr81Box(d);return x?h.replace('<div class="lic81-f">',x+'<div class="lic81-f">'):h;}catch(e){errQuiet(e);return h;}};}
try{if(typeof document!=='undefined'&&!document.getElementById('a81css')){const st=document.createElement('style');st.id='a81css';
  st.textContent=`.a81box{display:flex;gap:8px;align-items:flex-start;margin:8px 0 4px}.a81ovr{flex:0 0 44px;text-align:center;border:1.5px solid currentColor;border-radius:6px;padding:3px 0;opacity:.9}
.a81ovr em{display:block;font-style:normal;font-size:20px;font-weight:700;line-height:1.1}.a81ovr span{display:block;font-size:8px;letter-spacing:.06em;text-transform:uppercase;opacity:.75}
.a81g{flex:1;display:grid;grid-template-columns:1fr;gap:2px}.a81{display:grid;grid-template-columns:auto 1fr 18px;align-items:center;gap:5px;font-size:9.5px;line-height:1.2;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
.a81 span{min-width:78px}.lic81.c90 .a81box{margin-bottom:44px}
.a81 span{white-space:nowrap;opacity:.85}.a81 i{display:block;height:6px;border-radius:3px;background:rgba(128,128,128,.25);overflow:hidden}.a81 b{display:block;height:100%;border-radius:3px}
.a81src{font-size:8px;opacity:.6;text-align:right;margin-top:1px}.a81 em{font-style:normal;font-weight:700;text-align:right;font-variant-numeric:tabular-nums}`;(document.head||document.documentElement).appendChild(st);}}catch(e){errQuiet(e);}
