// 0.82 · живой заезд, 82.35: разворот машины под управлением игры после заноса — 200 разворотов на 10 трассах, сухо и мокро, машины
// от 50 до 700 л. с., новые и стёртые шины: полных оборотов больше одного — ноль, на дорогу возвращается сама.
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;global.__V=!!process.env.V;
require('./harness.js')(`console.warn=()=>{};ERRLOG.mute=1;SCN_OFF=true;setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};
let bad=0,cnt=0;const ok=(c,m)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};
window.REAL_TRACKS=window.REAL_TRACKS||{};const loadT=id=>{const f=__TER+'/'+id+'.js';if(id&&!window.REAL_TRACKS[id]&&__FS.existsSync(f))eval(__FS.readFileSync(f,'utf8'));};
newGame('renault','fr','T','normal');G.cash=1e9;G.rdept=1;const md=G.models[0];
const L=[['targa',1925],['lemans',1955],['monaco',1935],['itgp',1950],['degp',1966],['spa',1950],['nurb1000',1958],['indy',1962],['monaco',1984],['brgp',1984],['brgp',1980]];
let n=0,multi=0,full=0,fail=0,tt=0,tmax=0,resp=0;const rows=[];
for(const [id,y] of L){let rc=RACES.find(r=>r.id===id&&r.y===y)||RACES.find(r=>r.id===id&&Math.abs(r.y-y)<6);if(!rc){console.log('нет '+id+' '+y);continue;}loadT(realIdOf(rc));G.y=rc.y;G.m=rc.m;
  Math.random=mulberry32(hashStr(rc.key));startRace({rc,mode:'watch',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});const T=R.trk;R.hz0=0;R.inc82=1;const c=R.cars.find(q=>!q.you)||R.cars[0];R.cars=[c];R.me=null;R.demo=1;R.t=20;R.time=20;c.punctRate=0;c.tyreRate=0;c.wait=false;
  const P0=c.P,m0=c.m;let rowT=0,rowN=0,r0=0;const f0=respawn;respawn=function(q){resp++;r0++;return f0(q);};
  for(let k=0;k<20;k++){const hp=[50,120,250,450,700][k%5],wet=k%2,worn=(k>>1)%2;c.P=hp*735;R.wetK=wet?0.9:0;R.rainK=wet?0.9:0;c.tw=worn?[76,76,82,82]:[0,0,0,0];twSync(c);c.dmg=0;c.dnf=null;c.stopT=0;c.crash=null;c.fin=null;
    // место: не у моста и не у препятствий; поперёк или задом, на ходу 0–15 м/с и с вращением
    let i=0;for(let q=0;q<60;q++){i=Math.floor((0.1+0.8*Math.random())*T.n);if(!(T.segCol&&T.segCol[i]&&T.segCol[i].length)&&!(T.bridge&&T.bridge[i]))break;}
    const p=T.pts[i],t=T.T[i],nn=T.N[i],o=(Math.random()-0.5)*T.W*0.5;c.idx=i;c.lap=0;c.x=p[0]+nn[0]*o;c.z=p[2]+nn[1]*o;const s=Math.random()<0.5?-1:1;c.yaw=Math.atan2(t[0],t[1])+s*(1.3+Math.random()*1.8);c.vx=Math.random()*9;c.vy=(Math.random()-0.5)*6;c.r=s*Math.random()*1.5;c.delta=0;c.rec=null;c.rev=false;c.recFail=0;c.st2=0;c.o82=undefined;c.pgT=0;c.pushN=0;trackLocal(T,c);c.pgP=c.prog;
    let y0=c.yaw,turn=0,tm=0,done=0,lo=0,hi=0;for(let f=0;f<60*30;f++){R.t+=1/60;R.time+=1/60;const yb=c.yaw;raceTick(1/60);turn+=angWrap(c.yaw-yb);lo=Math.min(lo,turn);hi=Math.max(hi,turn);tm+=1/60;const a=Math.abs(angWrap(c.yaw-Math.atan2(T.T[c.idx][0],T.T[c.idx][1])));if(!c.rec&&a<0.6&&c.vx>5&&Math.abs(c.lat)<T.W/2+0.5){done=1;break;}if(c.dnf||c.stopT>0)break;}
    n++;const sp=(hi-lo)/6.283;if(sp>1)multi++;if(sp>0.98)full++;if(!done&&!c.dnf&&!(c.stopT>0)){fail++;}if(done){tt+=tm;tmax=Math.max(tmax,tm);rowT+=tm;rowN++;}
    if(__V&&(sp>0.9||!done||tm>14))console.log('  '+rc.key+' '+k+' '+hp+' л.с. '+(wet?'мокро ':'сухо ')+(worn?'стёртые':'новые')+' оборотов '+sp.toFixed(2)+' время '+tm.toFixed(1)+' '+(done?'':'не выехала '+(c.dnf||c.stopWhy||''))+' lat '+c.lat.toFixed(1)+' W '+T.W);}
  respawn=f0;rows.push(rc.key+': в среднем '+(rowT/Math.max(1,rowN)).toFixed(1)+' с, вернулись '+rowN+' из 20'+(r0?', маршалы '+r0:''));finishRace(true);G.pending=[];}
rows.forEach(x=>console.log('   '+x));
ok(n>=180,'разворотов: '+n);
ok(multi===0,'полных оборотов больше одного — '+multi);
ok(fail<=n*0.05,'не выехали сами за 30 с: '+fail+' из '+n);
ok(resp<=n*0.06,'поставлены маршалами: '+resp);
ok(tt/Math.max(1,n-fail)<11,'среднее время возврата '+(tt/Math.max(1,n-fail)).toFixed(1)+' с (наибольшее '+tmax.toFixed(1)+')');
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;`);
