// 0.82 · живой заезд, 82.31: «гонку на время не выиграть на такой же машине». Бот с «человеческими» руками едет кнопками (реакция 0,3 с, руль —
// нажатиями, газ и тормоз — «всё или ничего», в поворот — с запасом, как едет человек с телефона) против соперников на такой же машине.
// На «Норме» он должен выигрывать хотя бы один заезд из трёх на дорожных гонках 1925–1932 годов; время в итогах — то же, что «Время» на экране.
//   N=6 V=1 node game/test/human82.js — больше заездов, подробно; HQ=0.62 — запас бота в повороте
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;global.__N=+(process.env.N||3);global.__V=!!process.env.V;global.__HQ=+(process.env.HQ||0.6);global.__D=process.env.DIFF||'normal';
require('./harness.js')(`console.warn=()=>{};ERRLOG.mute=1;setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};annCall=()=>{};annSay=()=>{};ambEvent=()=>{};scnCap=()=>{};replayStart=()=>false;replayRec=()=>{};
let bad=0,cnt=0;const ok=(c,m)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};
window.REAL_TRACKS=window.REAL_TRACKS||{};const loadT=rc=>{const id=realIdOf(rc),f=__TER+'/'+id+'.js';if(id&&!window.REAL_TRACKS[id]&&__FS.existsSync(f))eval(__FS.readFileSync(f,'utf8'));};
newGame('renault','fr','T',__D);G.cash=1e9;G.rdept=1;const md=G.models[0];let LAST=null;raceResults=(rc,res,m,i)=>{LAST={res,info:i};};
// руки человека
function human(c,T,H){const rn=H.rn,v=Math.max(0,c.vx),RD=road82(T),n=T.n,ix=j=>T.closed?((j%n)+n)%n:Math.max(0,Math.min(n-1,j)),P=pathOf82(T,0.45);
  const la=5+v*0.95,ti=ix(c.idx+Math.round(la/T.step)),o=P.lat[ti],tp=T.pts[ti],tn=T.N[ti],dx=tp[0]+tn[0]*o-c.x,dz=tp[2]+tn[1]*o-c.z,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),lz=dx*fx+dz*fz,lx=dx*fz-dz*fx,kap=2*lx/Math.max(16,lx*lx+lz*lz);
  const mu=(c.muNow||c.grip)*twAll(c)/Math.max(0.5,twAll(c)),dmax=Math.min(0.5,1.3*c.L*mu*GRAV/Math.max(1,v*v)+0.09),need=clamp((Math.atan(c.L*kap)+(kap*v-c.r)*0.12+kap*v*v/(mu*GRAV)*0.05)/dmax,-1,1);
  // скорость: видит повороты на 4–5 с вперёд, тормозит с запасом
  const wr=R.wetK||0,bd=brakeReal(c,mu,0.86)*0.62;let vt=1e9;for(let d=0;d<=v*5+30;d+=8){const j=ix(c.idx+Math.round(d/T.step)),m=(RD.dry[j]+(RD.wet[j]-RD.dry[j])*wr)*c.grip*twAll(c),kq=P.A[j]+1e-4-__HQ*m*GRAV*(c.aK82||0)*0.8,vc=(kq>1e-6?Math.sqrt(__HQ*m*GRAV/kq):1e3)*H.k/* прижимная сила: на скорости машина держит крепче */,a=Math.sqrt(vc*vc+2*Math.max(0.8,bd+GRAV*RD.G[j])*Math.max(0,d-v*0.3));if(a<vt)vt=a;}
  H.buf.push([need,v-vt]);const q=H.buf.length>18?H.buf.shift():H.buf[0];
  const e=q[0]-c.steer;rKeys.left=e<-H.dead;rKeys.right=e>H.dead;const over=v-vt+(q[1]-(v-vt))*0.5;
  rKeys.brake=over>1.2||(rKeys.brake&&over>0.2);rKeys.gas=!rKeys.brake&&over<-0.3;if(v<1.5&&!c.svc&&!(c.stopT>0)){rKeys.gas=true;rKeys.brake=false;}
  if((c.tyre>80||c.fuel<28)&&!T.pit&&!c.noStop82&&!c.svc&&!H.sv&&T.raceLen-c.prog>T.raceLen*0.15){H.sv=1;c.svc=1;}if(c.tyre<20&&c.fuel>40)H.sv=0;/* «стёрта на 80 % — жмите 🔧» */
  if(rn()<0.002)H.k=0.93+rn()*0.12;}
const LIST=process.env.CIRC?process.env.CIRC.length>2?process.env.CIRC.split(',').map(q=>q.split('@')).map(q=>[q[0],+q[1]]):[['monaco',1935],['itgp',1950],['degp',1966],['brgp',1980]]:[['targa',1926],['mille',1928],['acerbo',1927],['targa',1931]];const sum=[];
for(const [id,y] of LIST){const rc=RACES.find(r=>r.id===id&&r.y===y)||RACES.find(r=>r.id===id&&Math.abs(r.y-y)<3);if(!rc)continue;loadT(rc);G.y=rc.y;G.m=rc.m;const a=aiCarMd(rc.y);Object.assign(md,a,{id:md.id,name:md.name,status:md.status,b:a.b});let win=0,n=0,gaps=[],pl=[],out=0,tErr=0;
  for(let s=0;s<__N;s++){G.pending=[];Math.random=mulberry32(hashStr(rc.key+'|h'+s));LAST=null;startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:aiPrep(rc),tyre:'soft',gear:0}]});const me=R.me,T=R.trk;if(!me){console.log('нет игрока');continue;}
    me.punctRate*=0.3;R.hzp82=0;const H={buf:[],k:1,dead:0.1,rn:mulberry32(s*77+5)};let f=0,scr=0,vS=0,off=0;while(R&&!R.done&&f<60*1500){f++;const dt=1/60;R.t+=dt;if(R.t>0){R.time+=dt;if(!me.wait&&me.fin===null&&!me.dnf)human(me,T,H);else{rKeys.left=rKeys.right=rKeys.brake=false;rKeys.gas=true;}playerControl(me,dt);}const fin0=me.fin;raceTick(dt);if(me.off&&me.vx>5)off++;if(R&&fin0===null&&me.fin!==null)scr=R.scn&&R.scn.timed?me.fin-(me.t0||0):me.fin;}
    rKeys.left=rKeys.right=rKeys.brake=rKeys.gas=false;const L=LAST.res,mr=L.find(r=>r.player||r.you),F=L.filter(r=>!r.dnf),lead=F[0],oth=F.filter(r=>!r.you);n++;if(!mr||mr.dnf){out++;if(__V)console.log('  '+rc.key+' '+s+': бот сошёл — '+(mr&&mr.dnf));continue;}
    if(mr.pos===1)win++;pl.push(mr.pos);const g=mr.gap82!==undefined?mr.gap82:0,best=scr-g;gaps.push(best>0?(scr/best-1)*100:0);tErr=Math.max(tErr,Math.abs(scr-(best+g)));
    if(__V)console.log('  '+rc.key+' '+s+': место '+mr.pos+' из '+L.length+', время '+scr.toFixed(0)+' с, лучший '+best.toFixed(0)+' с (+'+(scr/best*100-100).toFixed(1)+' %), вне дороги '+(off/60).toFixed(1)+' с, дистанция '+(T.raceLen/1000).toFixed(1)+' км, '+(T.raceLen/scr*3.6).toFixed(0)+' против '+(T.raceLen/best*3.6).toFixed(0)+' км/ч, vmax '+(me.vtop*3.6).toFixed(0)+'/'+Math.max(...[0]));}
  gaps.sort((x,z)=>x-z);sum.push([rc.name+' '+rc.y,win,n,gaps]);console.log('   '+rc.name+' '+rc.y+': побед бота '+win+' из '+n+(out?', сходов '+out:'')+', места '+pl.join(', ')+', отставание от лучшего — в середине +'+(gaps[gaps.length>>1]||0).toFixed(1)+' %');}
const W=sum.reduce((a,x)=>a+x[1],0),N=sum.reduce((a,x)=>a+x[2],0);
ok(W/N>=0.2&&W/N<=0.8,'«Норма»: бот с руками человека выиграл '+W+' из '+N+' заездов на такой же машине');
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;`);
