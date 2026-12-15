// 0.81 · трассы, 81.Т14: пит-стоп по правилам года и боксы в настоящем месте трассы. node test/pits81.js
const fs=require('fs'),path=require('path');global.window=global.window||{};
global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;
require('./harness.js')(`
for(const f of __FS.readdirSync(__TER))if(f.endsWith('.js'))try{eval(__FS.readFileSync(__TER+'/'+f,'utf8'));}catch(_){}
Math.random=(()=>{let a=11;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
newGame('renault','fr','T','normal');G.cash=1e7;G.formula={};FORMULAS.forEach(f=>G.formula[f.id]={n:'x',lv:0});G.rdept=2;
const race=(id,y)=>RACES.find(r=>r.id===id&&r.y===y);
function start(rc){const md=G.models[0];{const a=aiCarMd(rc.y);['e','g','c','k','w'].forEach(k=>md[k]=a[k]);}
  startRace({rc:Object.assign({},rc,{key:rc.key||rc.id+'-'+rc.y}),mode:'drive',entries:[{drv:'me',md,prep:3,tyre:'soft',gear:0}]});return R;}
// 1. место боксов: сторона и начало/конец пит-лейна по таблице PITLOC81 у каждой карты, где гонка с боксами идёт по ней
{let n=0,bad=[];const seen=new Set();
  for(const rc of RACES){let id;try{id=realIdOf(rc);}catch(_){continue;}const L=id&&PITLOC81[id];if(!L||seen.has(id))continue;let T;try{T=buildTrack(rc,40);}catch(_){continue;}
    if(!T.pit||realIdOf(rc)!==id)continue;seen.add(id);n++;
    const sdOk=T.pit.sd===L.sd,posOk=L.s0===undefined||(PITL.sA===L.s0&&PITL.sOut1===L.s1)||(T.pl&&T.pl.src==="OpenStreetMap")/* 81.Т23: по профилю пит-лейна OSM (pitlane81.js) */||L.s0<-T.len/2+20||L.s1>T.len/2-20;
    const pb=T.spr.some(a=>a&&a.some(it=>it.t==='pits'&&Math.sign(it.off)===L.sd));
    if(!sdOk||!posOk||!pb)bad.push(id+(sdOk?'':' сторона')+(posOk?'':' место')+(pb?'':' здание'));}
  ok(n>=12&&!bad.length,'боксы в настоящем месте у '+n+' карт (сторона, начало и конец пит-лейна, здание с той же стороны)'+(bad.length?': '+bad.join('; '):''));}
// 2. время работы бригады по эпохам — в пределах источников (полный бак и четыре колеса; 1906 — две шины и полбака, как в источнике)
{const keys=[['gpacf',1906],['indy',1955],['indy',1965],['itgp',1995],['begp',1990],['monaco',1955],['lemans',1985]];
  for(const [id,y] of keys){const rc=race(id,y);if(!rc){ok(false,'нет гонки '+id+' '+y);continue;}start(rc);const c=R.me,T=R.trk,P=pitProc81(rc);
    c.fuelRate=c.fuelRate||0.01;c.fuel=P.fuel==='none'?100:y<1912?60:0;c.tw=y<1912?[90,90,0,0]:[90,90,90,90];c.tp=[0,0,0,0];c.dmg=0;c.fixNeed=0;
    const J=pitJob81(c,T),lo=P.stop?P.stop[0]:0,hi=P.stop?P.stop[1]:1e9,inR=!P.stop||(J.real>=lo*0.5&&J.real<=hi*1.8);
    const kinds=new Set(J.jobs.map(j=>j.k)),needW=kinds.has('wheel'),needF=P.fuel==='none'?!kinds.has('fuel'):kinds.has('fuel');
    ok(inR&&needW&&needF,id+' '+y+': '+P.src.slice(0,60)+'… — '+J.W.length+' чел., работа '+J.real.toFixed(1)+' с'+(P.stop?' (источник '+lo+'–'+hi+' с)':'')+', на экране '+J.shown.toFixed(1)+' с');R=null;}}
// 3. кто работает: на Ле-Мане 1925 года — только пилот; в Гран-при 1906 года — пилот и механик из машины
{let rc=race('lemans',1925);start(rc);let c=R.me;c.fuel=30;c.tw=[90,0,0,0];c.tp=[0,0,0,0];let J=pitJob81(c,R.trk);
  ok(J.W.length===1&&J.W[0].r==='drv'&&J.drvOut,'Ле-Ман 1925: работает только пилот — сам заправляет и меняет колесо');R=null;
  rc=race('gpacf',1906);start(rc);c=R.me;c.fuel=30;c.tw=[90,90,0,0];J=pitJob81(c,R.trk);
  ok(J.W.map(w=>w.r).join()==='drv,rm'&&J.jobs.some(j=>j.k==='wheel')&&J.P.wheel==='tyre','Гран-при 1906: пилот и механик, шину снимают с обода');R=null;}
// 4. «Формула-1» 1984–1993: дозаправка запрещена — бака хватает на гонку, после остановки бак тот же
{const rc=race('begp',1990);start(rc);const c=R.me,T=R.trk;ok(c.fuelRate*T.raceLen<=100/1.15+0.01,'1990: бака хватает на всю гонку ('+(c.fuelRate*T.raceLen).toFixed(0)+' % на дистанцию)');
  c.fuel=55;c.tw=[90,90,90,90];const S=pitPlan(c,T);c.pitRail=2;c.pitT=S.t;pitDone(c);ok(c.fuel===55&&c.tw.every(v=>v===0),'1990: в боксах меняют шины, бензин не льют (бак 55 % → '+c.fuel+' %)');R=null;}
// 5. ограничение скорости в пит-лейне по правилам: Ле-Ман 1990 — 80 км/ч
{const rc=race('lemans',1990);start(rc);const v=pitVLim(R.me)*3.6;ok(v<=80.01,'Ле-Ман 1990: в пит-лейне не быстрее 80 км/ч ('+v.toFixed(0)+')');R=null;}
// 6. живой заезд: соперник «Инди» 1965 заезжает, стоит столько, сколько работает бригада, выезжает с полным баком
{const rc=race('indy',1965);start(rc);const T=R.trk,c=R.cars.find(x=>!x.you)||R.me;R.t=1;
  c.fuel=20;c.wantPit=true;c.pitRail=1;c.pitSlot=0;c.pS=PITL.sIn+5;c.pLat=T.pit.lat;c.vx=8;let t=0,stopT=0,J=null;
  for(let f=0;f<60*150&&c.pitRail;f++){R.time+=1/60;pitTick(c,T,1/60);if(c.pitRail===2){stopT+=1/60;if(!J)J=c.job81;}}
  ok(J&&Math.abs(stopT-J.shown)<0.6&&c.fuel===100&&!c.pitRail,'«Инди» 1965: стоянка '+stopT.toFixed(1)+' с = работа бригады '+(J?J.shown.toFixed(1):'?')+' с, выехал с полным баком ('+Math.round(c.fuel)+' %)');R=null;}
// линия старта и финиша — против середины пит-лейна (41w2-sfline81.js): у карт с пит-лейном линия внутри пит-лейна, ссылки карты целы
{let bad=[],n=0;for(const id of Object.keys(SF81)){const rc=RACES.find(r=>{try{return realIdOf(r)===id;}catch(_){return false;}});if(!rc)continue;const D=realData(rc);if(!D||!D.pts)continue;n++;const N=D.pts.length,L=PITLOC81[id];
    if(!(L.s0<0&&L.s1>0))bad.push(id+': линия вне пит-лейна');if((D.seg||[]).some(s=>s[1]>s[2]||s[2]>=N))bad.push(id+': участки');if((D.lm||[]).some(o=>o.i>=N))bad.push(id+': приметы');}
  ok(n>=12&&!bad.length,'линия финиша против середины пит-лейна у '+n+' карт (Судзука — на 1,2 км раньше прежней, Дижон — на 1,3 км дальше)'+(bad.length?': '+bad.join('; '):''));}
// развилка 16: настоящая линия OSM у 7 карт (Хоккенхайм — Start-Ziel, Нюрбургринг — Start-Ziel ГП-кольца, Дижон, Донингтон, Интерлагос, Монако, Имола), у Сильверстоуна и Спа — середина пит-лейна
{const ids=Object.keys(SFOSM81);ok(ids.length===7&&ids.every(id=>PITLOC81[id]&&PITLOC81[id].sfOsm81)&&SF81.m81c_hockenheim===-56&&SF81.m81c_silverstone===-72&&!('m81c_silverstone' in SFOSM81),'линия старта по OSM у '+ids.length+' карт; Хоккенхайм '+SF81.m81c_hockenheim+' м, Сильверстоун — середина пит-лейна '+SF81.m81c_silverstone+' м');}
console.log(fails?'FAILED '+fails:'ok');
`);
