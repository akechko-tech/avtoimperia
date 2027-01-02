// 0.81 · 3D, 81.Т22: параметры пилота 1–100 — у всех, на карточке, в расчёте гонки и в физике заезда; баланс прежний. node test/attr81.js
require('./harness.js')(`
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};
let bad=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)bad++;};
// ---------- данные и карточка ----------
let rng=0,card=0,dev=0,n=0;DRIVERS.forEach(d=>{const a=drvAttr81(d);if(ATTR81_K.every(k=>a[k]>=12&&a[k]<=99))rng++;if(lic81CardHTML(d).includes('a81box'))card++;if(DRV81A[d.id]&&!DRV81A_GPT[d.id]){n++;if(Math.abs(a.avg-a.ovr)<=9)dev++;}});
ok(rng===DRIVERS.length,'девять параметров 12–99 у всех '+DRIVERS.length+' пилотов');
ok(card===DRIVERS.length,'рейтинг и параметры на карточке у всех');
ok(dev>=n*0.97,'среднее девяти — у мастерства (±9) у '+dev+' из '+n+' (без оценок ChatGPT)');
ok(Object.keys(DRV81A_GPT).every(id=>DRIVERS.some(d=>d.id===id)&&DRV81A[id]===DRV81A_GPT[id]),'оценки ChatGPT стоят у '+Object.keys(DRV81A_GPT).length+' пилотов');
// ---------- расчёт: в среднем пилот так же силён, сильные остаются сильными ----------
const SP=DRIVERS.filter(d=>d.from<2000&&!d.tester).slice();
['circuit','oval','road','endurance','rally','hill'].forEach(t=>{const rc=RACES.find(r=>r.t===t&&r.y>=1950)||RACES.find(r=>r.t===t);let s=0,mx=0;
  SP.forEach(d=>{const e=effSk81(d,d.sk,rc)-d.sk;s+=e;mx=Math.max(mx,Math.abs(e));});const m=s/SP.length;
  ok(Math.abs(m)<0.012&&mx<0.12,t+': «мастерство в этой гонке» в среднем '+(m>=0?'+':'')+m.toFixed(4)+', крайнее отклонение '+mx.toFixed(3));});
{const rc=RACES.find(r=>r.id==='monaco'&&r.y===1957),top=SP.filter(d=>d.from<=1957&&d.to>=1957).sort((a,b)=>b.sk-a.sk).slice(0,12);
  const r1=top.map(d=>d.id),r2=top.slice().sort((a,b)=>effSk81(b,b.sk,rc)-effSk81(a,a.sk,rc)).map(d=>d.id);
  ok(r2.indexOf('fangio')<=1,'Монако 1957: Фанхио — среди двух сильнейших и с параметрами (место '+(r2.indexOf('fangio')+1)+')');}
// дождевик в дождь сильнее, чем в сухую
{const D={id:'t81wet',sk:0.7},rc=RACES.find(r=>r.t==='circuit'&&r.y===1960);DRV81A.t81wet='706070706060709960';ATTR81_C.clear();
  const dry=effSk81(D,0.7,rc);ATTR81_RW.set((rc.key||rc.id)+'|'+rc.y,0.85);const wet=effSk81(D,0.7,rc);ATTR81_RW.delete((rc.key||rc.id)+'|'+rc.y);delete DRV81A.t81wet;
  ok(wet>dry+0.02,'дождевик: в дождь '+wet.toFixed(3)+' против '+dry.toFixed(3)+' в сухую');}
// ---------- расчёт гонки без заезда: победители — как раньше ----------
newGame('renault','fr','T','normal');G.cash=1e8;
{const rc=RACES.find(r=>r.id==='monaco'&&r.y===1957);G.y=rc.y;const md=G.models[0];{const a=aiCarMd(rc.y);['e','g','c','k','w'].forEach(k=>md[k]=a[k]);}
  const W=off=>{globalThis.ATTR81_OFF=off;const C={};for(let i=0;i<300;i++){const r=raceCalc({rc,entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]}).res.find(x=>x.pos===1&&x.cls==='car');const k=r?r.drv:'';C[k]=(C[k]||0)+1;}globalThis.ATTR81_OFF=false;return C;};
  const A=W(true),B=W(false),f=x=>Object.entries(x).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>k+' '+v).join(', ');
  console.log('   без параметров: '+f(A));console.log('   с параметрами:  '+f(B));
  const top=Object.entries(A).sort((a,b)=>b[1]-a[1])[0][0];ok(Math.abs((B[top]||0)-A[top])<=60,'расчёт Монако 1957 ×300: главный победитель тот же порядок ('+top+': '+A[top]+' → '+(B[top]||0)+')');}
// ---------- заезд: старт, обгон, износ работают без ошибок ----------
{const rc=RACES.find(r=>r.id==='monaco'&&r.y===1957)||RACES.find(r=>r.t==='circuit'&&r.y>=1955);G.y=rc.y;const md=G.models[0];
  let errs=0;const oe=console.warn;console.warn=()=>{errs++;};
  startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});const me=R.me;me.player=false;R.t=0.001;const CC=R.cars;let f=0,react=0,pass=0,hold=0;
  while(R&&!R.done&&f<30*240){f++;const dt=1/30;R.t+=dt;R.time+=dt;raceTick(dt);if(!R)break;R.cars.forEach(c=>{if(c.pd81){if(c.pd81.go)pass++;else hold++;}});}
  const cars=CC;react=cars.filter(c=>c.react81!==undefined).length;console.warn=oe;
  ok(react>=cars.length-1&&errs===0,'заезд 4 мин: реакция на старте у '+react+' из '+cars.length+', без ошибок');
  ok(pass+hold>0,'догнав, пилоты решают — обгон или следом (кадров: обгон '+pass+', следом '+hold+')');
  const c0=cars.find(c=>!c.you&&c.at81);ok(!!c0&&typeof skA81(c0,'spd',0.8)==='number','у машин соперников — параметры их пилотов');
  try{if(R)finishRace(false);}catch(e){}}
console.log(bad?'FAILED '+bad:'ALL OK');process.exit(bad?1:0);`);
