// 0.82 · живой заезд, 82.38: замер «живой заезд против расчёта» — одна и та же гонка N раз живым заездом (полная физика шагом 1/FPS,
// с рельефом 3D-мира: обрывы, склоны, карта земли — без отрисовки) и N раз расчётом (raceCalc).
//   node game/test/race82bench.js <сохранение> <ключ гонки> [N=20] [live|sim|calc|both] [зерно=1]
//   FPS=30 — частота кадров живого заезда; R3D=0 — без рельефа; OUT=файл — строки по каждому заезду (JSON); SRC=папка — исходники другой версии;
//   PRE=файл.js — код перед замером (правки «на пробу»); TRACE=1 — события каждого заезда.
// Печатает сводку: доехало, сходы (аварии / техника / прочее), разрывы, развороты, удары на старте, что ловило машины.
const fs=require('fs'),path=require('path');global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;global.SV=require('./saves.js');
const A=process.argv.slice(2);global.__A={save:A[0],key:A[1],n:+(A[2]||20),what:A[3]||'both',seed:+(A[4]||1),fps:+(process.env.FPS||30),r3:process.env.R3D!=='0',out:process.env.OUT||'',pre:process.env.PRE?fs.readFileSync(process.env.PRE,'utf8'):'',trace:!!process.env.TRACE,noteam:!!process.env.NOTEAM};
require('./harness.js')(`{const W0=console.warn;console.warn=()=>{};ERRLOG.mute=1;
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};annCall=()=>{};annSay=()=>{};ambEvent=()=>{};renderRace=()=>{};raceCue=()=>{};crashFx=()=>{};splashFx=()=>{};r3dPart=()=>{};replayStart=()=>false;replayRec=()=>{};scnCap=()=>{};
r3dDispose=()=>{R3.on=false;};
const A=__A;window.REAL_TRACKS=window.REAL_TRACKS||{};
const loadT=id=>{const f=__TER+'/'+id+'.js';if(id&&!window.REAL_TRACKS[id]&&__FS.existsSync(f))eval(__FS.readFileSync(f,'utf8'));};
if(A.pre)eval(A.pre);
let s0=SV.read(A.save),G0;const load=()=>{let s=JSON.parse(JSON.stringify(s0));s=migrate(s)||s;G=s;G.pending=[];return s;};load();
let rc=RACES.find(r=>r.key===A.key);if(!rc){const i=SER81_R.findIndex((r,i)=>ser81Play(r,i)&&ser81Race(r,i).key===A.key);if(i>=0)rc=ser81Race(SER81_R[i],i);}
if(!rc)throw new Error('нет гонки '+A.key);
loadT(realIdOf(rc));G.y=rc.y;G.m=rc.m;
let LAST=null;raceResults=(rc,res,mode,info)=>{LAST={res,mode,info};};
const seedRnd=a=>{Math.random=mulberry32(hashStr(A.key+'|'+a));};
let ENT=null;try{seedRnd(0);const M=managerPlan(G,rc);if(M&&M.entries.length)ENT=M.entries;}catch(e){W0('план',e.message);}
if(!ENT){const L=managerLineup(G,rc);if(L&&L.entries.length)ENT=L.entries;}
if(!ENT||A.noteam)ENT=A.noteam?[]:[defaultEntry(G,rc,[])].filter(e=>e&&e.car);
const ents=()=>ENT.map(e=>({drv:e.drv,md:G.models.find(m=>m.id===e.car),prep:e.prep,tyre:e.tyre,gear:e.gear}));
const CR=new Set(['авария','падение с обрыва','гонщик ранен','поезд']);
const cat=d=>!d?'fin':CR.has(d)?'crash':d==='застрял'?'stuck':/топлив/.test(d)?'fuel':'tech';
let EV=null;
{const f=carsCollide;carsCollide=function(a,b){const i=f(a,b);if(EV&&i>1.5){EV.cc++;if(R.t<15)EV.cc15++;if(i>4)EV.ccH++;}return i;};}
{const f=crashResolve;crashResolve=function(c){const K=c.crash,n0=c.crashN||0;f(c);if(EV&&K&&(c.crashN||0)>n0){const t=crashTier(K.imp,K.kind);if(t>=2){EV.hit[K.kind]=(EV.hit[K.kind]||0)+1;if(R.t<15)EV.hit15++;if(A.trace)EV.log.push(R.t.toFixed(0)+'с '+(c.drvName||c.label)+' '+K.kind+' '+K.imp.toFixed(1)+' м/с т'+t+' i'+c.idx+(c.dnf?' СХОД':''));}}};}
function spinTick(){for(const c of R.cars){if(c.dnf||c.fin!==null)continue;const y=c.yaw-Math.atan2(R.trk.T[c.idx][0],R.trk.T[c.idx][1]);if(c._y0===undefined){c._y0=y;c._ac=0;c._al=0;continue;}
  let d=angWrap(y-c._y0);c._y0=y;c._ac+=d;const w=Math.abs(angWrap(y));if(w<0.3){if(Math.abs(c._ac)>5.5)EV.spin1++;if(Math.abs(c._ac)>11.5)EV.spin2++;if(c._mx>1.5){EV.turn++;}c._ac=0;c._mx=0;c._t0=R.time;}else{c._mx=Math.max(c._mx||0,w);}
  if(c.off&&!c._off){EV.off++;}c._off=c.off;if(c.punct)c._pu=1;if(c.tw&&c.tp.filter(x=>x).length>=3&&!c._all){c._all=1;EV.all++;}}}
function live(seed,sim){load();seedRnd(seed);LAST=null;EV={cc:0,cc15:0,ccH:0,hit:{},hit15:0,spin1:0,spin2:0,turn:0,off:0,all:0,log:[]};const t0=Date.now();
  startRace({rc,mode:'watch',entries:ents()});cancelAnimationFrame(rRaf);const T=R.trk;
  if(A.r3){try{Object.keys(R3).forEach(k=>delete R3[k]);R3.on=true;R3.T=T;R3.town=T.town||new Uint8Array(T.n);try{R3.bank=r3dBank(T);}catch(e){}if(live.F&&live.n===T.n)R3.F=live.F;else{R3.F=live.F=r3dField(T);live.n=T.n;}
      if(live.sm){R3.smap=live.sm;R3.smapS=256;R3.cmU=live.u;}else try{const M=r3dMaps(T,R3.F,R.wx||r3dWeather(T)),S=256,st=M.SZ/S,sm=new Uint8Array(S*S*4);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const o=(Math.floor(j*st)*M.SZ+Math.floor(i*st))*4,q=(j*S+i)*4;for(let k=0;k<4;k++)sm[q+k]=M.B[o+k];}live.sm=R3.smap=sm;R3.smapS=S;live.u=R3.cmU=M.u;}catch(e){if(!live.e){live.e=1;W0('карта земли',e.message);}}
      R.gl=true;}catch(e){W0('рельеф',e.message);R3.on=false;}}
  const cars=R.cars,dt=sim?1/20:1/A.fps,RT=R,dur=T.cfg.dur;let f=0,wet=0;while(R&&!R.done&&f<A.fps*1500){f++;R.t+=dt;if(R.t>0)R.time+=dt;if(!R.cars.some(c=>c.you)&&R.cars.some(c=>!c.dnf&&c.fin===null))delete R.endT;/* без своей машины заезд идёт до конца */raceTick(dt);if(R&&!R.done){spinTick();wet=Math.max(wet,R.wetK||0);}}
  if(R&&!R.done)finishRace(false);
  const fins=LAST.res.filter(r=>r.fin!==null&&!r.dnf),dn=LAST.res.filter(r=>r.dnf),C={};LAST.res.forEach(r=>{const k=cat(r.dnf);C[k]=(C[k]||0)+1;});
  const real=scnClockK();return {n:LAST.res.length,C,fin:fins.map(r=>+r.fin.toFixed(1)),win:fins[0]&&(fins[0].drv+' / '+fins[0].name),order:LAST.res.map(r=>(r.drv||r.label)+(r.dnf?' ['+r.dnf+']':'')),len:T.raceLen,laps:T.cfg.laps,dur,wet:+wet.toFixed(2),ev:EV,ms:Date.now()-t0,vt:cars.map(c=>+(c.vtop*3.6).toFixed(0)),dmgF:cars.filter(c=>c.fin!==null).map(c=>Math.round(c.dmg))};}
function scnClockK(){return 1;}
function calc(seed){load();seedRnd(seed);LAST=null;startRace({rc,mode:'calc',entries:ents()});const C={};LAST.res.forEach(r=>{const k=cat(r.dnf);C[k]=(C[k]||0)+1;});const fins=LAST.res.filter(r=>!r.dnf);return {n:LAST.res.length,C,fin:fins.map(r=>r.fin),win:fins[0]&&(fins[0].drv+' / '+fins[0].name),order:LAST.res.map(r=>(r.drv||r.label)+(r.dnf?' ['+r.dnf+']':''))};}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,med=a=>{if(!a.length)return NaN;const b=a.slice().sort((x,y)=>x-y);return b[Math.floor(b.length/2)];};
function sum(nm,L){const N=avg(L.map(r=>r.n)),g=k=>avg(L.map(r=>r.C[k]||0)),gap=i=>med(L.filter(r=>r.fin.length>i).map(r=>(r.fin[i]/r.fin[0]-1)*100));
  const P=x=>(x/N*100).toFixed(0)+'%';const w={};L.forEach(r=>{w[r.win]=(w[r.win]||0)+1;});
  console.log(nm+': заездов '+L.length+', машин '+N.toFixed(1)+' | доехало '+P(g('fin'))+' | сошли: аварии '+P(g('crash'))+', застряли '+P(g('stuck'))+', техника '+P(g('tech'))+', топливо '+P(g('fuel'))+' | отставание 2-го '+gap(1).toFixed(1)+'%, 3-го '+gap(2).toFixed(1)+'%, 6-го '+gap(5).toFixed(1)+'%');
  if(L[0].ev){const e=k=>avg(L.map(r=>r.ev[k])).toFixed(1),H={};L.forEach(r=>{for(const k in r.ev.hit)H[k]=(H[k]||0)+r.ev.hit[k]/L.length;});
    console.log('   на заезд: касаний машин '+e('cc')+' (первые 15 с '+e('cc15')+', сильных '+e('ccH')+'), вылетов '+e('off')+', разворотов '+e('turn')+', полных оборотов '+e('spin1')+' (два и больше '+e('spin2')+'), ≥3 шин лопнуло '+e('all')+'; сильные удары: '+(Object.entries(H).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v.toFixed(1)).join(', ')||'—')+' (в первые 15 с '+e('hit15')+')');
    console.log('   длина '+(L[0].len/1000).toFixed(2)+' км, кругов '+L[0].laps+', расчётное время '+(L[0].dur||0).toFixed(0)+' с, лучший '+med(L.filter(r=>r.fin.length).map(r=>r.fin[0])).toFixed(0)+' с ('+(L[0].len/med(L.filter(r=>r.fin.length).map(r=>r.fin[0]))*3.6).toFixed(0)+' км/ч), дождь '+avg(L.map(r=>r.wet)).toFixed(2)+', счёт '+(avg(L.map(r=>r.ms))/1000).toFixed(1)+' с, vmax '+Math.max(...L[0].vt)+'…'+Math.min(...L[0].vt));}
  console.log('   победители: '+Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+' ×'+v).join('; '));}
console.log('=== '+rc.name+' '+rc.y+' ('+rc.key+', '+rc.t+', '+rc.km+' км), команда: '+ENT.map(e=>e.drv+' на '+((G.models.find(m=>m.id===e.car)||{}).name)+' prep'+e.prep).join(', ')+'; доля сходов по эпохе '+dnfTarget(rc.y,rc.t).toFixed(2));
const O=[];const run=(k,fn)=>{const L=[];for(let i=0;i<A.n;i++){const r=fn(A.seed+i);L.push(r);O.push(Object.assign({k,i:A.seed+i},r));if(A.trace)console.log(k+' '+(A.seed+i)+': '+r.order.join(' > ')+(r.ev?'\\n     '+r.ev.log.join('\\n     '):''));}sum(k==='calc'?'расчёт':k==='sim'?'заезд быстрым шагом':'живой заезд',L);};
if(A.what==='live'||A.what==='both')run('live',x=>live(x));if(A.what==='sim')run('sim',x=>live(x,1));if(A.what==='calc'||A.what==='both')run('calc',calc);
if(A.out)__FS.appendFileSync(A.out,O.map(x=>JSON.stringify(x)).join('\\n')+'\\n');
}`);
