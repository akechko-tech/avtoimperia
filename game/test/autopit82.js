// 0.82 · живой заезд, 82.8: заезд в боксы на автопилоте — на настоящих картах с пит-лейном, сухо и мокро, на стёртых шинах и с помятым боком:
// машину не сносит в траву и не бьёт на въезде; въезд не пропущен. «Боксы» нажаты за полкруга, до того машину ведёт тот же водитель.
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;global.__V=!!process.env.V;global.__K=+(process.env.K||10);
require('./harness.js')(`console.warn=()=>{};ERRLOG.mute=1;setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};annCall=()=>{};annSay=()=>{};ambEvent=()=>{};scnCap=()=>{};SCN_OFF=true;
let bad=0,cnt=0;const ok=(c,m)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};
window.REAL_TRACKS=window.REAL_TRACKS||{};const loadT=rc=>{const id=realIdOf(rc),f=__TER+'/'+id+'.js';if(id&&!window.REAL_TRACKS[id]&&__FS.existsSync(f))eval(__FS.readFileSync(f,'utf8'));};
newGame('renault','fr','T','normal');G.cash=1e9;G.rdept=1;const md=G.models[0];
// кольца, где в заезде больше одного круга и есть пит-лейн
const SER=SER81_R.map((r,i)=>ser81Play(r,i)?ser81Race(r,i):null).filter(Boolean),L=[],seen=new Set();
for(const rc of RACES.concat(SER)){if(L.length>=20)break;if(!['circuit','oval','endurance'].includes(rc.t)||rc.y<1950)continue;const id=realIdOf(rc);if(!id||seen.has(id))continue;seen.add(id);loadT(rc);let T;try{T=buildTrack(rc,60);}catch(e){continue;}if(!T.pit||!T.real||T.cfg.laps<2||!T.pl)continue;L.push(rc);}
let n=0,out=0,hit=0,miss=0;const rows=[];
for(const rc of L){G.y=rc.y;G.m=rc.m;const a=aiCarMd(rc.y);Object.assign(md,a,{id:md.id,name:md.name,status:md.status,b:md.b});let o1=0,h1=0,m1=0;
  for(let k=0;k<__K;k++){Math.random=mulberry32(hashStr(rc.key+'|p'+k));startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});const me=R.me,T=R.trk;R.cars=[me];R.hz0=0;R.inc82=1;R.t=5;R.time=5;me.punctRate=0;me.wait=false;
    const wet=k%2,worn=(k>>1)%2,dent=(k>>2)%2;if(R.wx)R.wx.rain=wet;R.wetK=wet?0.9:0;if(worn){me.tw=[70,72,80,82];twSync(me);}if(dent){dz81(me).l=45;dmgApply81(me);}
    // старт за полкруга до съезда
    let i=Math.round(T.n*0.45);const p=T.pts[i],t=T.T[i];me.idx=i;me.lap=0;me.x=p[0];me.z=p[2];me.yaw=Math.atan2(t[0],t[1]);me.vx=8;me.vy=me.r=0;me.gear=2;trackLocal(T,me);me.crashN=0;
    let off=0,cr=0,inn=0;for(let f=0;f<60*240&&R&&!R.done;f++){const dt=1/60;R.t+=dt;R.time+=dt;R.wetK=wet?0.9:0;const d=apit81Dist(me,T);if(!me.autoPit&&!me.pitRail&&!inn){me.autoPit=true;me.pitCall=true;/* 0.89: как кнопка «В боксы» — заказ и приказ вместе; без приказа водитель к съезду не готовится, и поздний заезд теперь не берётся (89.1) */}
      const far=!me.apit&&!me.pitRail;if(far){me.player=false;aiControl(me,T,dt);me.player=true;}else playerControl(me,dt);
      raceTick(dt);if(!R)break;if(me.pitRail){inn=1;break;}if(!far){if(latOut(me,T)>1.2)off++;}if(me.crashN>cr&&!far)cr=me.crashN;else if(far)cr=me.crashN=0;if(me.lap>0&&me.idx>T.n*0.1)break;if(me.dnf||me.stopT>0)break;}
    n++;if(off>6){out++;o1++;}if(cr){hit++;h1++;}if(!inn){miss++;m1++;}if(__V&&(off>6||cr||!inn))console.log('  '+rc.key+' '+k+(wet?' мокро':' сухо')+(worn?' стёртые':'')+(dent?' помятый бок':'')+': вне дороги '+off+' удар '+cr+' '+(inn?'':'въезд пропущен '+(me.dnf||me.stopWhy||'')+' v '+(me.vx*3.6|0)+' i '+me.idx+'/'+T.n));
    R.done=true;R=null;G.pending=[];}
  rows.push(rc.name+' '+rc.y+(o1||h1||m1?' — вылетов '+o1+', ударов '+h1+', мимо '+m1:''));}
console.log('   карты: '+rows.join('; '));
ok(L.length>=15,'карт с пит-лейном: '+L.length+', заездов в боксы: '+n);
ok(out===0,'снесло с дороги на въезде: '+out);ok(hit===0,'ударов на въезде: '+hit);ok(miss===0,'пропустили въезд: '+miss);
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;`);
