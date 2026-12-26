// 0.82 · живой заезд, 82.36: заезд без остановок (Гран-при Германии 1966 — один круг): шины не лопаются от износа при любой езде,
// сцепление к финишу не ниже 70 %; прокол — одно колесо, машина доезжает; износ — по колёсам, ведущие и наружные быстрее.
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;
require('./harness.js')(`console.warn=()=>{};ERRLOG.mute=1;setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};annCall=()=>{};annSay=()=>{};ambEvent=()=>{};scnCap=()=>{};SCN_OFF=true;
let bad=0,cnt=0;const ok=(c,m)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};
window.REAL_TRACKS=window.REAL_TRACKS||{};const rc=RACES.find(r=>r.id==='degp'&&r.y===1966);{const f=__TER+'/'+realIdOf(rc)+'.js';eval(__FS.readFileSync(f,'utf8'));}
newGame('renault','fr','T','normal');G.cash=1e9;G.rdept=1;G.y=rc.y;G.m=rc.m;const md=G.models[0];{const a=aiCarMd(1966);['e','g','c','k','w'].forEach(q=>md[q]=a[q]);}
const run=(o)=>{Math.random=mulberry32(o.seed);startRace({rc,mode:'watch',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});const me=R.cars.find(c=>c.you),T=R.trk;R.cars=[me];R.hz0=0;R.inc82=1;R.t=0.1;me.punctRate=0;if(o.wear){me.wearK*=o.wear;}
  let burst=0,f=0,said='';while(f<60*1500&&R&&!R.done){f++;R.t+=1/60;R.time+=1/60;if(o.punct&&me.prog>T.raceLen*0.4&&!me.done1){me.done1=1;twPunct(me,2,T,'nail');me.tp=[0,0,1,0];twSync(me);}const cpy=me.tw.slice(),tp=me.tp.slice();raceTick(1/60);if(!R)break;for(let k=0;k<4;k++)if(!tp[k]&&me.tp[k])burst++;if(me.fin!==null)break;}
  const r={burst,fin:me.fin,dnf:me.dnf,tw:me.tw.map(x=>Math.round(x)),grip:Math.min(...[0,1,2,3].map(k=>tyreGripK(me.tw[k]/100))),stops:me.punctN,noStop:me.noStop82,flat:me.flat,tp:me.tp.join('')};R.done=true;R=null;G.pending=[];return r;};
const A=run({seed:3});ok(A.noStop&&A.fin&&!A.burst,'обычная езда: финиш, износ колёс '+A.tw.join(' / ')+' %');
const B=run({seed:3,wear:4});ok(B.fin&&!B.burst&&B.grip>=0.7,'езда на пределе с заносами (износ вчетверо): ни одна шина не лопнула, износ '+B.tw.join(' / ')+' %, сцепление '+Math.round(B.grip*100)+' %');
ok(Math.max(...A.tw)-Math.min(...A.tw)>=4,'колёса стираются по-разному: '+A.tw.join(' / '));
const C=run({seed:5,punct:1});ok(C.fin&&C.tp!=='1111'&&C.flat,'прокол в пути: одно колесо, доехала на спущенном (колёса '+C.tp+'), финиш за '+Math.round(C.fin)+' с против '+Math.round(A.fin));
ok(/задняя левая/.test(TW_NMF[2])&&twPunctTxt({tp:[1,1,1,1]})==='все четыре шины','строка — одним списком: «все четыре шины»');
ok(/остановок не будет/.test(stopsTxt82(rc))&&scnSetupHTML(rc).includes(stopsTxt82(rc)),'карточка гонки: «'+stopsTxt82(rc)+'»');
{const g=RACES.find(r=>r.id==='targa'&&r.y===1924)||RACES.find(r=>r.t==='road'&&r.y<1925);ok(/механик/.test(stopsTxt82(g)),g.name+' '+g.y+': «'+stopsTxt82(g)+'»');}
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;`);
