// 0.82 · живой заезд, 82.3: овалы — круг своей длины (протокол года), вираж с уклоном, стена вдоль внешней кромки, знаки поворота по виражу.
//   V=1 node game/test/oval82.js — подробно; KEY=<ключ> — одна гонка
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;global.__V=!!process.env.V;global.__K=process.env.KEY||'';
require('./harness.js')(`console.warn=()=>{};ERRLOG.mute=1;setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};annCall=()=>{};annSay=()=>{};ambEvent=()=>{};scnCap=()=>{};replayStart=()=>false;replayRec=()=>{};
let bad=0,cnt=0;const ok=(c,m)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};
window.REAL_TRACKS=window.REAL_TRACKS||{};const loadT=rc=>{const id=realIdOf(rc),f=__TER+'/'+id+'.js';if(id&&!window.REAL_TRACKS[id]&&__FS.existsSync(f))eval(__FS.readFileSync(f,'utf8'));};
newGame('ford','us','T','normal');G.cash=1e9;raceResults=()=>{};
const find=(ser,y,re)=>{const i=SER81_R.findIndex((r,i)=>r[0]===ser&&r[1]===y&&re.test(r[4]+' '+r[5])&&ser81Play(r,i));return i>=0?ser81Race(SER81_R[i],i):null;};
// [серия, год, трасса, круг км, лучший круг соперника от–до с, наибольший знак км/ч] — настоящие круги: рекорды круга года (Racing-Reference, Википедия) с запасом на поле и на модель
const LIST=[['nascar',1980,/North Wilkesboro/i,1.006,18.5,25,200],['nascar',1980,/Martinsville/i,0.845,19,27,170],['nascar',1980,/Daytona/i,4.023,42,58,400],['nascar',1980,/Darlington/i,2.198,28,40,300],['nascar',1995,/Richmond/i,1.207,19,28,240]];
for(const [ser,y,re,km,t0,t1,sg] of LIST){const rc=find(ser,y,re);if(!rc){ok(false,ser+' '+y+' '+re+': этапа нет');continue;}if(__K&&!new RegExp(__K).test(rc.name))continue;loadT(rc);G.y=rc.y;G.m=rc.m;Math.random=mulberry32(5);
  const best={};let sign=0;startRace({rc,mode:'watch',entries:[]});R.cars=R.cars.slice(0,6);const T=R.trk,b=bank82(T);R.hz0=0;R.inc82=1;
  ok(Math.abs(T.len/1000/km-1)<0.03,rc.name+' '+y+': круг '+(T.len/1000).toFixed(3)+' км (был '+km+')');
  const st=new Map();let f=0;while(R&&!R.done&&f<60*400){f++;const dt=1/60;R.t+=dt;if(R.t>0)R.time+=dt;if(R.cars.some(c=>!c.dnf&&c.fin===null))delete R.endT;raceTick(dt);if(!R||R.done)break;
    for(const c of R.cars){if(c.dnf||c.pitRail||c.svc){st.delete(c);continue;}const u=c.prog/T.len,k=Math.floor(u),w=u-k,q=st.get(c);/* круг без пит-лейна: от 0,1 до 0,9 круга, пересчитано на целый */if(w<0.1||!q&&w>0.13)continue;if(!q||q.k!==k)st.set(c,{k,t:R.time,w});else if(w>=0.9&&!q.d){q.d=1;best[c.num]=Math.min(best[c.num]||1e9,(R.time-q.t)/(w-q.w));}}
    if(__V&&f%1200===0)console.log('   t',R.time.toFixed(0),R.cars.map(c=>[(c.prog)|0,(c.vx*3.6)|0,c.lat.toFixed(1),c.dnf||'',c.stopT||'',c.pitRail?'pit':'',c.svc||''].join(' ')).join(' | '));
    if(f%20===0){const c=R.cars.find(c=>!c.dnf&&c.fin===null&&!c.pitRail);if(c){const p=paceNote(c);if(p&&p.kmh>sign)sign=p.kmh;}}}
  const B=Object.values(best).filter(x=>x<1e8).sort((a,b)=>a-b);
  if(__V)R&&R.cars.slice(0,2).forEach(c=>console.log('  '+(c.name||'')+' '+(c.label||'')+' m '+c.m.toFixed(0)+' P '+(c.P/735).toFixed(0)+' vtop '+(c.vtop*3.6).toFixed(0)+' grip '+c.grip.toFixed(2)));if(__V)console.log('  кругов '+T.cfg.laps+', поле '+L0n(st)+', круги: '+B.slice(0,6).map(x=>x.toFixed(1)).join(', ')+' с; знак до '+sign+' км/ч; уклон '+(b?b.deg:'нет')+'°, F до '+(b?Math.max(...b.F).toFixed(2):'—'));
  ok(B.length&&B[0]>=t0&&B[0]<=t1,rc.name+' '+y+': лучший круг соперника '+(B[0]||0).toFixed(1)+' с ('+t0+'–'+t1+'), '+(B[0]?(T.len/B[0]*3.6).toFixed(0):0)+' км/ч');
  ok(sign<=sg,rc.name+' '+y+': знак поворота не больше '+sg+' км/ч — '+(sign||'не нужен'));R=null;}
function L0n(m){return m.size;}
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;`);
