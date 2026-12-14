// 0.81 · трассы, 81.38 п. 4: расход по педали и оборотам, масса от топлива. node test/fuel81.js
require('./harness.js')(`
SCN_OFF=true;PIL_SEED=1;
function seedRnd(a){Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};}
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};
newGame('renault','fr','T','normal');G.cash=1e6;const md=G.models[0];
let bad=0,cnt=0;const ok=(c,msg)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+msg);if(!c)bad++;};
function botKeys(c,T,o){o=o||{};const n=T.n,st=T.step,v=Math.max(0,c.vx),look=6+v*0.7,ai=Math.max(2,Math.round(look/st));let ti=c.idx+ai;if(T.closed)ti%=n;else ti=Math.min(n-1,ti);
  const off=o.lat!==undefined?o.lat:0,tp=T.pts[ti],tn=T.N[ti],tx=tp[0]+tn[0]*off,tz=tp[2]+tn[1]*off,dx=tx-c.x,dz=tz-c.z,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),lz=dx*fx+dz*fz,lx=dx*fz-dz*fx;
  const kap=2*lx/Math.max(16,lz*lz+lx*lx);let want=Math.atan(c.L*kap);if(v>5)want+=clamp((kap*v-c.r)*0.3,-0.2,0.2);if(v>4)want-=clamp(Math.atan2(c.vy,v)*0.7,-0.03,0.03);
  const mu0=roadMuAt(T,c.idx)*c.grip,dmax=Math.min(0.5,1.3*c.L*mu0*GRAV/Math.max(1,v*v)+0.09);RW.drag=1;RW.target=clamp(want/dmax,-1,1);
  const k=o.k||0.85,mg=mu0*GRAV*k,bd=brakeReal(c,mu0,0.85)*0.8;let vt=o.vmax||999;
  for(let d=0;d<=70;d++){let j=c.idx+d;if(T.closed)j%=n;else if(j>=n)break;const K=Math.abs(T.K[j])+1e-4,vc=Math.sqrt(mg/K),va=Math.sqrt(vc*vc+2*bd*Math.max(0,d*st-4));if(va<vt)vt=va;}
  rKeys.gas=v<vt;rKeys.brake=v>vt+1.2;rKeys.left=rKeys.right=false;return vt;}
function tick(dt){R.t+=dt;R.time+=dt;if(R.me&&R.t>0)playerControl(R.me,dt);raceTick(dt);}
function quit(){if(R)finishRace(true);try{closeSheet();closePaper();}catch(_){errQuiet(_);}G.pending=[];RW.drag=null;rKeys.gas=rKeys.brake=rKeys.left=rKeys.right=false;}
function start(rc,o){o=o||{};seedRnd(o.seed||7);G.y=rc.y;G.m=rc.m;{const a=aiCarMd(rc.y);['e','g','c','k','w'].forEach(q=>md[q]=a[q]);}md.b=lastOf(BODIES,rc.y,x=>!x.truck&&!x.moto).id;
  startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}]});const me=R.me;R.cars=[me];R.t=0.01;R.hz0=0;me.punctRate=0;if(o.sk)me.sk=o.sk;if(R.wx&&!o.wet)R.wx.rain=0;return me;}
const race=(id,y)=>RACES.find(r=>r.id===id&&r.y===y);
let fails=0;const ok2=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
ok2(fuelUse81({thr:1,rpm:1})>fuelUse81({thr:0.5,rpm:1})&&fuelUse81({thr:0,rpm:0.8})<0.1,'полный газ > половина газа > сброшенный газ (почти ноль): '+[fuelUse81({thr:1,rpm:1}),fuelUse81({thr:0.5,rpm:1}),fuelUse81({thr:0,rpm:0.8})].map(x=>x.toFixed(2)).join(' / '));
ok2(fuelUse81({thr:0.6,rpm:0.95})>fuelUse81({thr:0.6,rpm:0.6}),'та же педаль, высокая передача (ниже обороты) — меньше');
ok2(Math.abs(fuelUse81({thr:1,rpm:1})-1)<1e-9&&fuelUse81({thr:0.7,rpm:0.85})<0.35+0.65*0.7,'полный газ — как прежде (запас бака на гонку не меняется), неполный — меньше прежнего');
// живая гонка (Монца 1962): полный газ тратит больше «прокатки»; бак пустеет — машина легче (масса в шаге carStep)
{
  const rc=RACES.find(r=>r.y===1962&&r.t==='circuit'&&!r.match&&/Италии/.test(r.name))||RACES.find(r=>r.y===1962&&r.t==='circuit'&&!r.match);
  let me=start(rc,{sk:0.8});const T=R.trk;me.fuelRate=me.fuelRate||1e-4;me.fuel=100;
  for(let f=0;f<60*8;f++){botKeys(me,T,{k:0.8});tick(1/60);}const m100=me.m;
  const f1=me.fuel;for(let f=0;f<60*6;f++){botKeys(me,T,{k:0.8});rKeys.gas=true;rKeys.brake=false;tick(1/60);}const used1=f1-me.fuel,d1=me.prog;
  const f2=me.fuel;const p2=me.prog;for(let f=0;f<60*6;f++){botKeys(me,T,{k:0.8});rKeys.gas=false;tick(1/60);}const used2=f2-me.fuel,d2=me.prog-p2;
  ok2(used1>0&&used2>=0&&used1/Math.max(1,d1-0)>used2/Math.max(1,d2)*3,'на полном газу расход на метр больше, чем на сброшенном газе, в 3+ раза: '+(used1).toFixed(3)+' против '+(used2).toFixed(3));
  me.fuel=4;botKeys(me,T,{k:0.8});tick(1/60);ok2(me.m<m100*0.9,'бак почти пуст — машина легче: '+Math.round(m100)+' → '+Math.round(me.m)+' кг');
  quit();}
fails+=bad;console.log(fails?'FAILS '+fails:'ALL OK');if(fails)process.exitCode=1;
`);
