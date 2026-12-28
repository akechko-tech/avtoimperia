// 0.80, блок 7 (ТЗ 8.7): движок заезда — сила пилота, когда машину ведёт игрок, и боксы на кольце (пит-лейн)
// (а) бот ведёт машину игрока одинаково с пилотами 0,9 и 0,5: у сильного круг быстрее на 2–4 %, реже занос и блокировка, меньше износ шин;
// (б) на кольце игрок с пустеющим баком получает сигнал «В БОКСЫ», заезжает в пит-лейн и выезжает с полным баком; 🔧 на трассе бензина не добавляет;
// (в) на дорожной гонке ремонт у обочины работает как раньше
require('./harness.js')(`
SCN_OFF=true;PIL_SEED=1;if(typeof PROF81_ON!=='undefined')PROF81_ON=false;   /* 0.81 · М12: черты героя по годам не трогают проверку движка (у «Рено» 1925 года гонки сошли бы, и жребий травмы — другой) */
function seedRnd(a){Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};}
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};
newGame('renault','fr','T','normal');G.cash=1e6;const md=G.models[0];
let bad=0,cnt=0;const ok=(c,msg)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+msg);if(!c)bad++;};
// бот: руль — к точке впереди (аналоговый руль RW.target), газ и тормоз — кнопками по кривизне впереди; пилота не знает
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

/* ---------- (а) сила пилота ---------- */
// круг с места: от первого пересечения линии до второго; бензин и проколы выключены, погода сухая
function lapRun(rc,sk){const me=start(rc,{sk}),T=R.trk;me.fuelRate=0;const S={slide:0,lock:0,lap:0};let lap=me.lap,t0=-1,f=0;
  while(R&&!R.done&&f<60*240){f++;botKeys(me,T);tick(1/60);if(!R||me.dnf)break;if(me.slipR>0.17&&me.vx>6)S.slide++;if((me.lockR>0.02||me.lockF>0.02)&&me.vx>4)S.lock++;
    if(me.lap!==lap){lap=me.lap;if(t0<0)t0=R.time;else{S.lap=R.time-t0;break;}}}
  S.tyre=me.tyre;S.heat=me.heat;S.dnf=me.dnf;quit();return S;}
{let sum=0,n=0,wearOk=true;for(const [id,y] of [['lemans',1925],['jcc200',1927],['itgp',1932]]){const rc=race(id,y);if(!rc){ok(false,'нет гонки '+id+y);continue;}
    const A=lapRun(rc,0.9),B=lapRun(rc,0.5),d=(B.lap/A.lap-1)*100;if(A.lap&&B.lap){sum+=d;n++;}if(!(A.tyre<B.tyre))wearOk=false;
    console.log('     '+rc.name+' '+y+': круг у пилота 0,9 — '+A.lap.toFixed(1)+' с, у 0,5 — '+B.lap.toFixed(1)+' с ('+(d>=0?'+':'')+d.toFixed(1)+' %); шины '+A.tyre.toFixed(1)+' / '+B.tyre.toFixed(1)+' %; мотор '+Math.round(A.heat)+' / '+Math.round(B.heat)+'°');
    ok(A.lap>0&&B.lap>0&&d>1.5&&d<4.6,rc.name+': сильный пилот быстрее слабого на '+d.toFixed(1)+' % круга (ждём несколько процентов)');}
  const avg=sum/Math.max(1,n);ok(avg>=2&&avg<=4,'в среднем по трём трассам разница круга '+avg.toFixed(1)+' % (надо 2–4 %)');
  ok(wearOk,'у сильного пилота шины за круг стёрты меньше на всех трёх трассах');}
// занос и блокировка: один и тот же манёвр руками бота. Занос — полный руль под газом с половины наибольшей скорости и торможение
// с рулём с 70 %; блокировка — полный тормоз по прямой на машине 1906 года (тормоза только на задних колёсах, мокрая дорога)
function manoeuvre(rc,sk,kind){const me=start(rc,{sk,wet:kind==='lock'}),T=R.trk;me.fuelRate=0;R.demo=1;let slide=0,lock=0;
  for(let rep=0;rep<4&&R;rep++){let i=40+rep*30;while(Math.abs(T.K[i])>1/600)i++;me.idx=i;respawn(me);me.lap=0;const br=kind==='lock'||rep>1;me.vx=me.vtop*(kind==='lock'?0.8:br?0.7:0.5);me.steer=0;me.thr=br?0:1;me.brk=0;trackLocal(T,me);
    for(let f=0;f<60*4&&R&&!me.dnf;f++){const t=f/60;RW.drag=1;RW.target=kind==='lock'||t<0.3?0:(rep%2?1:-1)*(br?0.6:1);rKeys.gas=br?t<0.3:true;rKeys.brake=br&&t>0.3&&t<2.5;rKeys.left=rKeys.right=false;tick(1/60);if(!R)break;
      if(me.slipR>0.17&&me.vx>4)slide++;if((me.lockR>0.02||me.lockF>0.02)&&me.vx>3)lock++;}
    me.dmg=0;me.dnf=null;me.crash=null;me.stopT=0;me.inWater=0;}
  quit();return kind==='lock'?lock:slide;}
AU.on.gas83='off';/* 0.83 (83.35): без помощника с газом — сравниваем руки пилотов */
{const rc=race('lemans',1925),A=manoeuvre(rc,0.9,'slide'),M=manoeuvre(rc,0.7,'slide'),B=manoeuvre(rc,0.5,'slide');
  ok(A<=M*1.1&&M<B&&A<B*.8,'занос в одном и том же манёвре: у сильного '+A+' кадров, у среднего '+M+', у слабого '+B);
  const r6=race('gpacf',1906),a=manoeuvre(r6,0.9,'lock'),b=manoeuvre(r6,0.5,'lock');
  ok(a<b,'блокировка колёс при полном тормозе (машина 1906 года, мокро): у сильного '+a+' кадров, у слабого '+b);}
// старт, усталость, дождь и ночь
{const rc=race('lemans',1925),me=start(rc,{sk:0.5}),T=R.trk;const stalls=sk=>{let n=0;me.sk=sk;for(let i=0;i<300;i++){PIL_SEED=i+10;me.pilSt=0;me.pilR=null;me.shift=0;me.pilStall=0;me.vx=0;pilTick(me,1/60);if(me.pilStall)n++;}return n;};
  const sW=stalls(0.5),sS=stalls(0.9),sM=stalls(0.7);PIL_SEED=1;me.pilR=null;me.shift=0;
  ok(sS===0&&sW>sM&&sW>20&&sW<90,'старт: из 300 стартов глохнет сильный '+sS+', средний '+sM+', слабый '+sW);
  me.sk=0.5;me.prog=0;pilTick(me,1/60);const q0=me.pq;me.prog=T.raceLen*0.95;pilTick(me,1/60);const q1=me.pq;me.sk=0.9;pilTick(me,1/60);const q1s=me.pq;me.prog=0;pilTick(me,1/60);const q0s=me.pq;
  ok(q0<-0.9&&q1<q0-0.2&&q0s>0.9&&q0s-q1s<(q0-q1)*0.5,'усталость: запас слабого '+q0.toFixed(2)+' → '+q1.toFixed(2)+' к финишу, сильного '+q0s.toFixed(2)+' → '+q1s.toFixed(2));
  R.wx.rain=1;me.prog=0;me.sk=0.9;pilTick(me,1/60);const rs=me.pq;me.sk=0.5;pilTick(me,1/60);const rw=me.pq;R.wx.rain=0;
  ok(rs-rw>(q0s-q0)*1.2,'в дождь разница между пилотами больше: '+(rs-rw).toFixed(2)+' против '+(q0s-q0).toFixed(2)+' на сухой');
  // машину не ведёт игрок — запас пилота не считается (у ИИ мастерство работает через aiControl)
  me.player=false;pilTick(me,1/60);ok(me.pq===0,'машина не под рукой игрока — добавок пилота нет');me.player=true;
  // хозяин за рулём: в заявке мастерство — pioSk
  me.sk=0.5;quit();const me2=start(rc,{});ok(Math.abs(me2.sk-Math.min(0.99,pioSk(G)+kitAdd(G,'sk')))<1e-9,'хозяин за рулём — пилот с мастерством хозяина ('+me2.sk.toFixed(2)+')');quit();}

/* ---------- (б) боксы на кольце ---------- */
{const rc=race('lemans',1925),me=start(rc,{sk:0.7}),T=R.trk,W=T.W;
  ok(!!T.pit&&T.cfg.laps>=3&&T.pitX[T.n-20]>4&&T.pitX[Math.round(T.n/2)]===0,'у кольца с боксами есть пит-лейн: полоса '+T.pit.w+' м у линии финиша, съезд за '+(-PITL.sA)+' м, выезд через '+PITL.sOut1+' м');
  // полоса свободна от декораций
  {let hit=0;for(let k=T.pit.k0;k<=T.pit.k1;k++){const j=((k%T.n)+T.n)%T.n,p=T.pts[j],nn=T.N[j],o=W/2+T.pitX[j]*0.5,L=colNear(T,p[0]+nn[0]*o,p[2]+nn[1]*o,1.2);for(const q of L)if(!q.box&&Math.hypot(q.x-p[0]-nn[0]*o,q.z-p[2]-nn[1]*o)<(q.r||0)+0.9)hit++;}ok(hit===0,'на полосе пит-лейна нет столбов и деревьев (помех: '+hit+')');}
  // бензина — на круг с четвертью: до финиша не хватит
  me.fuel=Math.min(100,me.fuelRate*T.len*1.25);let sigT=-1,sigTxt='',railT=-1,stopped=0,outFuel=-1,vMax=0,fuelIn=-1,missed=false;
  for(let f=0;f<60*200&&R&&!R.done;f++){const s=pitS(T,me),go=R.pitSig&&s>PITL.sA-40&&s<PITL.sBox;botKeys(me,T,{k:0.8,lat:go?W/2+2.6:0,vmax:go?22:999});tick(1/60);if(!R||me.dnf)break;
    if(R.pitSig&&sigT<0){sigT=R.time;sigTxt=R.pitSig.why.join(',')+' '+Math.round(R.pitSig.dist)+' м '+R.pitSig.side;}
    if(me.pitRail){if(railT<0){railT=R.time;fuelIn=me.fuel;}if(me.pitRail===2)stopped++;if(R.time-railT>1.5&&pitS(T,me)<PITL.sOut0)vMax=Math.max(vMax,me.vx);}
    else if(railT>=0){outFuel=me.fuel;break;}}
  ok(sigT>=0&&/БЕНЗИН/.test(sigTxt),'бак пустеет — сигнал «В БОКСЫ!» ('+sigTxt+') на '+sigT.toFixed(0)+'-й секунде');
  ok(railT>=0&&stopped>60,'игрок увёл машину на съезд — пит-лейн ведёт её к боксу (заезд на '+railT.toFixed(0)+'-й с, стоянка '+(stopped/60).toFixed(1)+' с)');
  ok(plLimit81(rc)?vMax<=PITL.vLim+0.5:vMax<=PSP83.v+0.5,'в пит-лейне ('+rc.y+' год, ограничения ещё нет — 0.83, 83.29) скорость не выше разумной: '+Math.round(vMax*3.6)+' км/ч');
  ok(outFuel>=99&&fuelIn<60&&me.pitN===1,'выехал из боксов с полным баком: '+Math.round(fuelIn)+' → '+Math.round(outFuel)+' %');
  ok(Math.abs(me.lat)<W/2&&me.vx>5&&!me.pitRail,'после боксов машина на трассе, руль снова у игрока (скорость '+Math.round(me.vx*3.6)+' км/ч)');
  // остановка на трассе с 🔧: бензина не добавляет, стёртые шины не меняет
  {for(let f=0;f<60*12;f++){botKeys(me,T,{k:0.8});tick(1/60);}me.fuel=40;me.tw=[60,60,60,60];twSync(me);RW.drag=null;rKeys.gas=false;me.svc=1;let t=0,saw2=false;while(me.svc&&t<40){botKeys(me,T,{k:0.8});rKeys.gas=false;tick(1/60);if(!R)break;t+=1/60;if(me.svc===2)saw2=true;}
    ok(saw2&&me.fuel<=40&&me.tyre>=59,'🔧 на трассе: машина осмотрена за '+t.toFixed(1)+' с, бензин '+Math.round(me.fuel)+' % — не добавлен, шины '+Math.round(me.tyre)+' % — не сменены ('+me.svcWhat+')');}
  // проехал съезд мимо — сигнал остаётся, расстояние — до съезда следующего круга
  {me.fuel=Math.min(30,me.fuelRate*T.len*0.5);me.lap=0;me.idx=3;respawn(me);trackLocal(T,me);me.lap=0;trackLocal(T,me);pitSignal(me,T);
    ok(R.pitSig&&R.pitSig.dist>T.len*0.9,'проехал съезд — сигнал мигает дальше, до съезда '+(R.pitSig?Math.round(R.pitSig.dist):'—')+' м (следующий круг)');}
  // пустой бак без канистры (с 1925 года механик в машине не едет) — сход, если не докатился до боксов
  {me.idx=Math.round(T.n*0.5);respawn(me);me.lap=1;trackLocal(T,me);me.fuel=0;rKeys.gas=true;let t=0;while(R&&!R.done&&!me.dnf&&t<60){tick(1/60);t+=1/60;}
    ok(!me.st.mech&&me.dnf==='кончилось топливо','пустой бак на трассе, канистры в машине нет ('+rc.y+') — сход: '+me.dnf);}
  quit();}
// поломка на кольце: не ремонт у обочины, а до боксов на неполной тяге; свой пилот в «Руковожу» и соперники — тоже через пит-лейн
{const rc=race('lemans',1925);seedRnd(5);G.y=rc.y;G.m=rc.m;const d=DRIVERS.find(d=>d.from<=rc.y&&d.to>=rc.y);
  startRace({rc,mode:'manage',entries:[{drv:d.id,md,prep:2,tyre:'soft',gear:0}]});R.t=0;const cars=R.cars,my=cars.find(c=>c.you);let f=0,rails=0,onRoadFix=0,fixed=null;const why={};
  {const r0=Math.random;Math.random=()=>0.99;carFailure(my);Math.random=r0;}const limp0=my.limp,fix0=my.fixNeed,stop0=my.stopT;my.rel=1;/* второй поломки не будет: проверяем заезд */
  while(R&&!R.done&&f<20*900){f++;R.time+=1/20;R.t+=1/20;raceTick(1/20);if(!R)break;if(my.pitN===1&&fixed===null)fixed=!my.limp&&!(my.fixNeed>0);cars.forEach(c=>{if(c.pitRail)rails++;if(c.stopT>0&&!c.dnf&&/мотор|зажигание|цеп|кардан|сцепление|подшипник|рессора|подвеска|карбюратор|радиатор|клапан|коробка/.test(c.stopWhy||'')){onRoadFix++;why[c.stopWhy]=1;}});}
  ok(limp0&&fix0>0&&!(stop0>0),'поломка на кольце: у обочины не чинят — до боксов на неполной тяге (ремонта на '+fix0.toFixed(0)+' с)');
  ok(my.pitN>=1&&fixed===true&&cars.filter(c=>!c.you&&c.pitN>0).length>=cars.length*0.5&&rails>0&&onRoadFix===0,'«Руковожу»: свой пилот был в боксах '+my.pitN+' раз(а), поломку там починили, соперников через пит-лейн — '+cars.filter(c=>!c.you&&c.pitN>0).length+' из '+(cars.length-1)+', ремонтов у обочины — '+onRoadFix);
  quit();}

/* ---------- (в) дорожная гонка: ремонт у обочины где угодно, как раньше ---------- */
{const rc=RACES.find(r=>r.t==='road'&&r.y>=1906&&r.y<1914),me=start(rc,{sk:0.7}),T=R.trk;
  ok(!T.pit&&!T.pitX,'на дорожной гонке пит-лейна нет ('+rc.name+' '+rc.y+')');
  for(let f=0;f<60*6;f++){rKeys.gas=true;tick(1/60);}
  me.tw=[70,70,70,70];twSync(me);twPunct(me,3,T,'nail');me.flat=false;me.dmg=40;me.limp=true;me.svc=1;rKeys.gas=false;let t=0;while(me.svc&&t<60){tick(1/60);t+=1/60;}
  ok(!me.punct&&me.tyre<1&&me.dmg<=22&&!me.limp&&t<60,'🔧 у обочины: все шины новые, кузов '+me.dmg+' %, поломка устранена — за '+t.toFixed(1)+' с ('+me.svcWhat+')');
  if(Math.abs(me.lat||0)>4){const v=me.vx;respawn(me);me.vx=v;}/* 0.81 · 3D: машина могла уйти с дороги до ремонта (порядок случайных чисел зависит от поля) — ставим на дорогу */rKeys.gas=true;for(let f=0;f<60*5;f++)tick(1/60);ok(me.vx>4,'после ремонта едет: '+Math.round(me.vx*3.6)+' км/ч');
  // поломки: обычная — ремонт у обочины, тяжёлая — сход (а не долгий ремонт)
  seedRnd(11);let fix=0,out=0,maxT=0;for(let i=0;i<400;i++){me.dnf=null;me.stopT=0;me.dmg=0;me.stopLog=[];carFailure(me);if(me.dnf||me.cst83){out++;me.cst83=null;}else if(me.stopT>0){fix++;maxT=Math.max(maxT,me.stopT);}}me.dnf=null;me.stopT=0;
  ok(fix>250&&out/400>0.11&&out/400<0.22&&maxT<(T.cfg.dur||110)*0.13,'поломки своей машины на дороге: ремонт у обочины '+fix+' из 400 (не дольше '+maxT.toFixed(0)+' с), сход '+out+' (тяжёлая поломка на обочине не чинится)');
  quit();}
console.log(bad?'ОШИБОК: '+bad+' из '+cnt:'OK: '+cnt+' из '+cnt);
`);
