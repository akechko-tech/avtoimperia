// 0.81 · трассы, 81.Т9: заезд в боксы по кнопке на автопилоте (кольцо с пит-лейном)
// (а) зовут в боксы — красной строки нет, кнопка мигает «В боксы»; (б) нажал — машина сама сворачивает в пит-лейн,
// стоит у бокса, выезжает с полным баком, руль снова у игрока; (в) без нажатия — не заезжает; (г) на последнем круге — заказ не принимается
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
// кнопка и строка — простые подделки (в node нет разметки гонки)
const fakeEl=()=>{const cl=new Set();return {hidden:false,textContent:'',dataset:{},lastChild:{textContent:''},get className(){return [...cl].join(' ');},set className(v){cl.clear();String(v).split(' ').filter(Boolean).forEach(x=>cl.add(x));},classList:{toggle:(k,on)=>{if(on===undefined?!cl.has(k):on)cl.add(k);else cl.delete(k);},remove:k=>cl.delete(k),add:k=>cl.add(k),contains:k=>cl.has(k)}};};
const FK={rPit:fakeEl(),rSvc:fakeEl()};{const g0=document.getElementById.bind(document);document.getElementById=id=>FK[id]||g0(id);}
// (а)+(б) Ле-Ман 1925: бензина на круг с четвертью; игрок едет по середине и сам на съезд не сворачивает
{const rc=race('lemans',1925),me=start(rc,{sk:0.7}),T=R.trk,W=T.W;me.fuel=Math.min(100,me.fuelRate*T.len*1.25);
  let sigT=-1,pressT=-1,apT=null,railT=-1,stopped=0,fuelIn=-1,outFuel=-1,txt='',cls='',lab='';
  for(let f=0;f<60*260&&R&&!R.done;f++){
    if(me.apit!==1&&!me.pitRail)botKeys(me,T,{k:0.8,lat:0});tick(1/60);if(!R||me.dnf)break;
    if(R.pitSig&&sigT<0){sigT=R.time;
      try{pitHUD();const el=document.getElementById('rPit');txt=el?(el.hidden?'':el.textContent):'?';svcHUD();const b=document.getElementById('rSvc');cls=b?b.className:'?';lab=b?b.lastChild.textContent:'?';}catch(e){txt='err '+e.message;}}
    if(sigT>=0&&pressT<0&&R.time-sigT>2){pressT=R.time;me.autoPit=true;me.pitCall=true;}
    if(me.apit===1&&apT===null)apT=pitS(T,me);
    if(me.pitRail){if(railT<0){railT=R.time;fuelIn=me.fuel;}if(me.pitRail===2)stopped++;}
    else if(railT>=0){outFuel=me.fuel;break;}}
  ok(sigT>=0,'бак пустеет — зовут в боксы (на '+sigT.toFixed(0)+'-й с)');
  ok(txt==='','красной строки «В БОКСЫ!» над дорогой нет (текст: «'+txt+'»)');
  ok(/blink81/.test(cls)&&lab==='В боксы','кнопка справа внизу мигает «'+lab+'» ('+cls+')');
  ok(apT!==null&&apT<PITL.sA-150,'после нажатия автопилот взял машину до съезда ('+Math.round(apT)+' м от линии, съезд — '+PITL.sA+' м)');
  ok(railT>=0&&stopped>60,'машина сама заехала в пит-лейн и стояла у бокса '+(stopped/60).toFixed(1)+' с');
  ok(outFuel>=99&&fuelIn<60&&me.pitN===1,'выехала с полным баком: '+Math.round(fuelIn)+' → '+Math.round(outFuel)+' %');
  ok(!me.autoPit&&!me.pitCall&&!me.pitRail&&Math.abs(me.lat)<W/2+1,'после выезда заказ снят, руль снова у игрока');
  quit();}
// (в) без нажатия — машина в пит-лейн не сворачивает
{const rc=race('lemans',1925),me=start(rc,{sk:0.7}),T=R.trk;me.fuel=Math.min(100,me.fuelRate*T.len*1.25);let rail=false,sig=false;
  for(let f=0;f<60*200&&R&&!R.done;f++){botKeys(me,T,{k:0.8,lat:0});tick(1/60);if(!R||me.dnf)break;if(R.pitSig)sig=true;if(me.pitRail)rail=true;if(sig&&me.lap>=2)break;}
  ok(sig&&!rail,'без нажатия кнопки машина в боксы сама не едет');quit();}
// (г) последний круг: заказ не принимается
{const rc=race('lemans',1925),me=start(rc,{sk:0.7}),T=R.trk;me.lap=T.cfg.laps-1;me.autoPit=true;me.pitCall=true;tick(1/60);
  ok(!me.autoPit,'на последнем круге заказ в боксы снимается');quit();}
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;
`);
