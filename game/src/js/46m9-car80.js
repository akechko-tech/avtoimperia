/* ===== 0.81 · 3D (81.6), партия 5: кузова 1980–2000 на уровне образца ===========================================
   Пять видов, которые раньше рисовал прежний строитель workKind80 (46j-work80.js):
     aero      — b78, обтекаемый седан 1980-х (стёкла вровень с бортом, длинная крышка багажника),
     hatch91   — b84, округлый хэтчбек девяностых (бамперы в цвет, узкие фары),
     minivan   — b76, один объём: короткий капот, высокая крыша, сдвижная дверь,
     crossover — b79, высокая посадка, пластиковая отделка низа, запаска на задней двери,
     tallkei   — b75 с 1990 года, высокий микроавтомобиль на четверых (b75 до 1990 года строит 46m8-euro60.js).
   Старый строитель рисовал эти кузова с любого года (b78, b76 — с 1976; b84, b79 — тоже без ограничения по году),
   новый берёт те же кузова и годы: по S.b (и y ≥ 1990 у b75).
   Приём тот же, что у pontoon50, wedge70 и 46m8-euro60.js: гладкий корпус b81Shell + «теплица» b81House, прозрачные стёкла,
   салон (своя панель c80Dash: стрелочные приборы под козырьком или цифровая шкала, консоль с магнитолой и климатом, дефлекторы;
   свой руль c80Steer: с 1990-х — подушка безопасности), сиденья с прострочкой, водитель, решётка, фары, бамперы в цвет или чёрные,
   молдинги, литые колёса или колпаки, фонари, номер, зеркала, рейлинги, запаска.
   Облик — свой для класса и десятилетия, без копии конкретной модели и без эмблем. У легенды (b81Var) — не меньше шести черт по
   паспорту (legendTraits) и разбросу по ключу: решётка, фары, капот, линия крыши, задняя стойка, фонари, молдинг, бамперы, колёса,
   двухцветный низ, рейлинги, спойлер. Размеры — по прежнему строителю (длина, база, колея). */

B81_PICK.push(S=>{if(!S||typeof S.y!=='number'||!S.b)return '';const st=S.style||'';
  if(st==='moto'||st==='truck'||st==='bus'||st==='van'||/^gp|^carriage/.test(st))return '';
  switch(S.b){case 'b78':return 'aero';case 'b84':return 'hatch91';case 'b76':return 'minivan';case 'b79':return 'crossover';case 'b75':return S.y>=1990?'tallkei':'';}
  return '';});

// числа вида (как в 46m8-euro60.js): z0/z1 — корма и нос, wb — база, r — колесо, H — полуширина, tF — полуось колеса, tw — шина,
// yt — верх капота и крышки багажника, ym — линия плеча, zWb/zWt — низ и верх лобового, zRt/zRb — верх и низ заднего стекла,
// rw — наименьшая длина заднего стекла, vk — размах разброса у легенд по задней стойке, clad — высота пластиковой отделки низа
function c80Cfg(k){
  const C={
    aero:{z0:-2.4,z1:2.34,wb:2.69,r:0.315,H:0.9,tF:0.72,tw:0.2,trk:1.5,yt:[[-2.4,0.8],[-2.3,0.94],[-2.0,0.99],[-1.0,1.0],[0.7,0.95],[1.6,0.87],[2.2,0.79],[2.34,0.7]],ym:0.74,ysb:0.3,
      zWb:1.02,zWt:0.4,zRt:-1.0,zRb:-1.62,yR:1.42,rear:'notch',qRear:0,rgl:0.3,tum:0.86,ru:3,rc:0.16,bow:0.03,n:4.6,tuck:0.03,sL:0.42,cutS:0.62,uS:0.56,zB:[-0.2],
      seat:0.46,fy:0.24,bY:0.46,gx:0.28,gy0:0.5,gy1:0.6,lx:0.62,ly:0.6,lr:0.08,doors:4,hatch:0,dash:0.36,drvR:0.2,arch:0.055,tilt:0.6,rw:0.35,vk:1,rs:0,df:1.0,dr:0.95},
    hatch91:{z0:-1.98,z1:2.06,wb:2.47,r:0.295,H:0.84,tF:0.66,tw:0.18,trk:1.4,yt:[[-1.98,0.84],[-1.9,0.92],[-1.6,0.94],[-0.6,0.92],[0.6,0.88],[1.45,0.8],[1.92,0.74],[2.06,0.66]],ym:0.69,ysb:0.3,
      zWb:0.88,zWt:0.28,zRt:-1.2,zRb:-1.8,yR:1.43,rear:'fast',qRear:0.3,rgl:0.3,tum:0.8,ru:3.4,rc:0.2,bow:0.02,n:4.4,tuck:0.03,sL:0.4,cutS:0.62,uS:0.58,zB:[-0.1],
      seat:0.46,fy:0.23,bY:0.42,gx:0.26,gy0:0.46,gy1:0.55,lx:0.55,ly:0.56,lr:0.075,doors:4,hatch:1,dash:0.32,drvR:0.19,arch:0.05,tilt:0.62,rw:0.35,vk:0.8,rs:0.12,df:1.08,dr:0.82},
    minivan:{z0:-2.2,z1:2.28,wb:2.85,r:0.325,H:0.88,tF:0.71,tw:0.2,trk:1.5,yt:[[-2.2,1.0],[-2.1,1.09],[-1.8,1.12],[-0.4,1.12],[0.8,1.06],[1.45,0.93],[1.9,0.83],[2.18,0.75],[2.28,0.66]],ym:0.76,ysb:0.31,
      zWb:1.45,zWt:0.5,zRt:-1.86,zRb:-2.1,yR:1.74,rear:'fast',qRear:0.5,rgl:0.3,tum:0.9,ru:3.2,rc:0.14,bow:0.02,n:4.6,tuck:0.03,sL:0.4,cutS:0.62,uS:0.6,zB:[0.25,-0.75],
      seat:0.7,fy:0.36,bY:0.46,gx:0.3,gy0:0.5,gy1:0.58,lx:0.6,ly:0.6,lr:0.08,doors:3,hatch:1,dash:0.4,drvR:0.2,arch:0.06,tilt:0.4,rw:0.2,vk:0.35,rs:0.15,df:1.06,dr:0.95},
    crossover:{z0:-1.92,z1:2.06,wb:2.41,r:0.345,H:0.84,tF:0.67,tw:0.2,trk:1.42,yt:[[-1.92,1.04],[-1.84,1.12],[-1.5,1.14],[-0.4,1.1],[0.7,1.0],[1.5,0.95],[1.95,0.88],[2.06,0.78]],ym:0.86,ysb:0.4,
      zWb:0.92,zWt:0.36,zRt:-1.62,zRb:-1.86,yR:1.65,rear:'fast',qRear:0.4,rgl:0.3,tum:0.9,ru:3.2,rc:0.14,bow:0.02,n:4.8,tuck:0.03,sL:0.4,cutS:0.62,uS:0.6,zB:[-0.1],
      seat:0.6,fy:0.4,bY:0.55,gx:0.26,gy0:0.56,gy1:0.66,lx:0.58,ly:0.7,lr:0.075,doors:4,hatch:1,dash:0.36,drvR:0.2,arch:0.07,tilt:0.5,rw:0.2,vk:0.4,clad:0.22,rs:0.15,df:1.1,dr:0.8},
    tallkei:{z0:-1.52,z1:1.6,wb:2.33,r:0.27,H:0.67,tF:0.5,tw:0.14,trk:1.14,yt:[[-1.52,0.86],[-1.45,0.95],[-1.2,0.97],[-0.4,0.97],[0.5,0.93],[1.1,0.85],[1.45,0.77],[1.6,0.68]],ym:0.68,ysb:0.34,
      zWb:0.92,zWt:0.5,zRt:-1.36,zRb:-1.48,yR:1.62,rear:'fast',qRear:0.3,rgl:0.3,tum:0.9,ru:3.6,rc:0.12,bow:0.015,n:5,tuck:0.03,sL:0.4,cutS:0.62,uS:0.6,zB:[],
      seat:0.5,fy:0.26,bY:0.38,gx:0.2,gy0:0.5,gy1:0.58,lx:0.46,ly:0.6,lr:0.06,doors:2,hatch:1,dash:0.3,drvR:0.17,arch:0.075,tilt:0.5,rw:0.1,vk:0.2,xd:0.27,rs:0.17,df:1.0,dr:0.8}};
  return C[k];}

// Панель 1980–1990-х: стрелочные приборы под козырьком (два больших и малые) или цифровая шкала; дефлекторы; центральная стойка с
// магнитолой, кнопками и ручками климата; консоль с рычагом передач и ручником. era: 'analog' | 'digital'; 90-е — округлая, мягче
function c80Dash(M,X,o){const {x,zf,ytop,ybot,hw,fy,y}=o,hi=MLOD===1,dk=o.col||'#1b1b1e',N=[0,0.25,-1],y90=y>=1990,dig=o.dig,rn=y90?0.07:0.035;
  mRBox(M,-hw,ybot,zf,hw,ytop-0.02,zf+0.26,rn,dk,'leather');mTube(M,[[-hw,ytop-0.03,zf+0.02],[hw,ytop-0.03,zf+0.02]],y90?0.04:0.03,hi?10:4,dk,'leather');
  if(!hi)return;
  // козырёк щитка и приборы
  const cy=ytop-0.07,cz=zf-0.02;mRBox(M,x-0.22,cy-0.085,cz-0.045,x+0.22,cy+0.065,cz+0.02,0.035,dk,'leather');
  if(dig){// цифровая шкала: тёмное окно и ряд светящихся сегментов
    mFace(M,[[x-0.18,cy-0.05,cz-0.047],[x+0.18,cy-0.05,cz-0.047],[x+0.18,cy+0.045,cz-0.047],[x-0.18,cy+0.045,cz-0.047]],'#0a1316','glass',[x,cy,cz+1]);
    for(let k=0;k<14;k++){const xx=x-0.16+k*0.0246,hh=0.012+0.032*Math.pow(Math.sin(k/13*Math.PI*0.9+0.2),1.2);mFace(M,[[xx,cy-0.04,cz-0.0485],[xx+0.017,cy-0.04,cz-0.0485],[xx+0.017,cy-0.04+hh,cz-0.0485],[xx,cy-0.04+hh,cz-0.0485]],k<9?'#6fe3d2':'#e8a43a','lens',[xx,cy,cz+1]);}
    for(let k=0;k<4;k++)mFace(M,[[x-0.15+k*0.04,cy+0.03,cz-0.0485],[x-0.12+k*0.04,cy+0.03,cz-0.0485],[x-0.12+k*0.04,cy+0.037,cz-0.0485],[x-0.15+k*0.04,cy+0.037,cz-0.0485]],'#6fe3d2','lens',[x,cy,cz+1]);}
  else{[-1,1].forEach(sd=>b81Gauge(M,[x+sd*0.085,cy-0.01,cz-0.046],N,0.058,{val:sd>0?0.42:0.3,rim:'#2a2a2c',rimM:'paint'}));
    [[-0.17,0.025],[-0.17,-0.035],[0.17,0.025],[0.17,-0.035]].forEach(([dx,dy],i)=>{if(y90&&i>1)return;b81Gauge(M,[x+dx,cy+dy,cz-0.032],N,0.021,{val:0.5,ticks:6,rim:'#2a2a2c',rimM:'paint'});});}
  // дефлекторы по краям и в центре
  [-hw+0.1,0,hw-0.1].forEach(xx=>{mRBox(M,xx-0.055,ytop-0.11,zf-0.012,xx+0.055,ytop-0.06,zf+0.01,0.01,'#232326','matte');for(let k=0;k<4;k++)mTube(M,[[xx-0.05,ytop-0.102+k*0.011,zf-0.014],[xx+0.05,ytop-0.102+k*0.011,zf-0.014]],0.0025,3,'#3a3a3e','metal');});
  // центральная стойка: магнитола с дисплеем и кнопками, три ручки климата, прикуриватель
  const top=ybot+0.02,cx0=0;mRBox(M,-0.14,fy,zf-0.46,0.14,top,zf+0.02,0.05,dk,'leather');
  mRBox(M,-0.1,top-0.15,zf-0.012,0.1,top-0.075,zf+0.005,0.008,'#1e1e20','paint');mFace(M,[[-0.07,top-0.108,zf-0.0135],[0.07,top-0.108,zf-0.0135],[0.07,top-0.09,zf-0.0135],[-0.07,top-0.09,zf-0.0135]],dig||y90?'#6fe3d2':'#e8a43a','lens',[0,top,zf+1]);
  for(let k=0;k<6;k++)mLathe(M,[-0.075+k*0.03,top-0.13,zf-0.012],'z',[[0.007,0],[0.007,-0.006],[0.001,-0.007]],8,'#8a8d92','metal');
  [-0.07,0,0.07].forEach(dx=>mLathe(M,[cx0+dx,top-0.205,zf-0.008],'z',[[0.019,0],[0.019,-0.016],[0.012,-0.022],[0.001,-0.023]],10,'#2a2a2c','paint'));
  mRBox(M,-0.09,top-0.27,zf-0.01,0.09,top-0.245,zf+0.005,0.005,'#17171a','matte');
  // рычаг передач и ручник на консоли
  const gz=zf-0.3;mRBox(M,-0.06,fy+0.13,gz-0.09,0.06,fy+0.14,gz+0.07,0.006,'#2a2a2c','leather');mTube(M,[[0,fy+0.14,gz],[0,fy+0.3,gz-0.03]],0.008,6,'#9a9da2','metal');mSphere(M,0,fy+0.315,gz-0.03,0.023,'#141414','leather');
  mTube(M,[[0.085,fy+0.13,gz-0.12],[0.085,fy+0.17,gz-0.2]],0.01,5,'#2a2a2c','paint');}

// Руль 1980–1990-х: толстый обод, три спицы; с 1990-х — большая подушка безопасности в ступице
function c80Steer(M,x,y,z,r,tilt,yr){const hi=MLOD===1,seg=hi?(B81.hd?32:20):10,P=(a,rr)=>[x+Math.cos(a)*rr,y+Math.sin(a)*rr*Math.cos(tilt),z-Math.sin(a)*rr*Math.sin(tilt)],air=yr>=1990;
  const pts=[];for(let k=0;k<=seg;k++)pts.push(P(k/seg*Math.PI*2,r));mTube(M,pts,0.018,hi?6:3,'#1a1716','leather');
  (air?[Math.PI*0.02,Math.PI*0.98,-Math.PI/2]:[-Math.PI/2,Math.PI*0.05,Math.PI*0.95]).forEach(a=>mTube(M,[[x,y,z],P(a,r)],0.012,4,'#2a2a2c','paint'));
  mLathe(M,[x,y,z],'z',air?[[r*0.36,0],[r*0.34,-0.025],[r*0.22,-0.04],[0.001,-0.045]]:[[r*0.24,0],[r*0.22,-0.02],[0.001,-0.028]],hi?14:6,'#1a1a1c','leather');
  mTube(M,[[x,y,z],[x,y-0.5*Math.sin(tilt),z+0.5*Math.cos(tilt)]],0.022,hi?8:4,'#1e1e20','paint');}

function c80(X,kind){const {M,S,hi}=X,y=S.y||1990,C0=c80Cfg(kind),V=(S.nv?null:b81Var(S)),TT=V&&V.T&&V.T.ok?V.T:{},vs=(i,a,b,d)=>V?V.span(i,a,b):d,vp=(i,A,d)=>V?V.pick(i,A):d,
  col=S.color||'#4d6b86',chrome='#d6dadf',blk='#151618',PI=Math.PI,k=kind,y90=y>=1990,alloy=y>=1984,
  aero=k==='aero',hat=k==='hatch91',van=k==='minivan',suv=k==='crossover',tiny=k==='tallkei';
  // ---- размеры: у легенды — свой разброс ----
  const wk=vs(12,-0.025,0.03,0),H=C0.H+wk*(tiny?0.6:1),dW=vs(6,-0.07,0.08,0)*(van?0.6:1),zWb=C0.zWb+dW,zWt=C0.zWt+dW+vs(7,-0.06,0.07,0),zRb=C0.zRb+vs(8,-0.1,0.1,0)*C0.vk,zRt=Math.max(zRb+C0.rw,C0.zRt+vs(9,-0.12,0.12,0)*C0.vk),
    z0=C0.z0-vs(4,-0.05,0.1,0),z1=C0.z1+vs(5,-0.08,0.1,0),wb=C0.wb+vs(1,-0.06,0.08,0),zF=wb/2,zR=-wb/2,r=C0.r+vs(2,-0.01,0.014,0),tF=H*0.97-C0.tw*0.55-0.015+vs(3,-0.012,0.012,0),
    yk=vs(10,-0.05,0.06,0),nk=vs(11,-0.04,0.05,0),yR0=C0.yR+yk,tw=C0.tw+vs(14,-0.01,0.015,0);
  // ---- черты (паспорт главнее случайного выбора) ----
  const gDef=aero||hat?(y90?'none':'slot'):van?(y90?'none':'slot'):suv?'wide':'slot';
  const g0=TT.g||(V?V.pick(32,aero?['slot','none','wide','slot']:hat?['slot','none','wide','mesh']:van?['slot','none','wide']:suv?['wide','mesh','tall','slot']:['slot','wide','mesh']):gDef);
  const gr=g0;
  const lamp=TT.l&&TT.l!=='free'?TT.l:(V?V.pick(35,suv?['2round','2rect','2rect','4rect']:aero?['2rect','4rect','slim','2rect']:['2rect','slim','slim','2round']):(suv?(y>=1996?'2rect':'2round'):y>=1990?'slim':'2rect'));
  const lampKind=lamp==='4round'||lamp==='4rect'?'quad':lamp==='slim'?'slim':/rect/.test(lamp)?'rect':'round';
  const trm=TT.tr||(V?V.pick(43,['none','rub','strip','none']):(suv?'rub':'none'));
  const bumpT=TT.bu==='plastic'||TT.bu==='integrated'?'body':TT.bu==='none'?'none':(V?V.pick(39,y90?['body','body','black','body']:['black','black','body','chrome']):(suv?'black':(y>=1986?'body':'black')));
  const tail=TT.tl||(V?V.pick(44,aero?['band','horiz','vert','small']:['vert','vert','horiz','small']):(aero?'band':'vert'));
  const two=TT.t2==='0'?0:TT.t2==='1'?1:V?(V.r(20)<0.3?1:0):0,roofC=two?(V&&V.r(21)<0.5?'#2b2d30':'#ecebe4'):col;
  const cb=TT.c==='high'?1.3:TT.c==='low'?0.8:1,wheelPick=TT.w||(V?V.pick(47,alloy?['alloy','alloy','hubcap','steel']:['hubcap','steel','disc','hubcap']):(alloy?'alloy':'hubcap'));
  const cladK=C0.clad||(V&&V.r(18)<0.3?0.2:0),cladC=suv?'#26272a':(V?V.pick(19,['#2c2d30',shade(col,-0.32),'#6a6d72']):'#2c2d30'),rails=suv||(V&&V.r(22)<(van?0.5:0.25)),
    spoil=V&&V.r(23)<0.4&&!tiny&&!suv,anten=V&&V.r(24)<0.5;
  X.setWt(alloy&&wheelPick==='alloy'?'alloy':'disc');const wst=alloy&&wheelPick==='alloy'?'alloy':'disc';
  // двери
  const nD=TT.d==='4'||TT.d==='5'?(van?3:4):TT.d==='2'||TT.d==='3'?2:(V&&!van?vp(45,C0.doors===4?[4,4,2]:[2,2,4]):C0.doors);
  const dzOld=nD===4?[zWb-0.04,zWb-0.04-(zWb-zRb)*0.36,zRb+(zWb-zRb)*0.12]:nD===3?[zWb-0.04,zWb-0.04-(zWb-zRb)*0.27,zRb+(zWb-zRb)*0.12]:[zWb-0.04,zRb+(zWb-zRb)*0.3];
  const dfl=C0.df,dd=nD>2?[zWb-0.04,zWb-0.04-dfl,zWb-0.04-dfl-C0.dr]:[zWb-0.04,Math.max(zRb+0.3,zWb-0.04-dfl*(aero||nD===2?1.15:1))];
  const dz=aero?dzOld:dd.map((z,i)=>i===2?Math.max(z,zRb+0.2):z),zB=aero?(nD===4?[dzOld[1]-0.1]:C0.zB.length&&nD>2?C0.zB:[]):[dz[1]];
  // ---- кузов ----
  const yt0=C0.yt.map(([z,v],i,a)=>[z===C0.z0?z0:z===C0.z1?z1:z,v+(i>=2&&i<a.length-2?nk*(i<=3?0.6:0.9):0)+(i>=3?yk*0.3:0)]),yt=b81Mono(yt0),ymv=C0.ym+vs(13,-0.03,0.03,0);
  const hwP=[[z0,0],[z0+0.006,0.5*H],[z0+0.04,0.78*H],[z0+0.17,0.92*H],[z0+0.5,0.985*H],[-0.8,H],[0.5,0.99*H],[z1-0.5,0.96*H],[z1-0.18,0.88*H],[z1-0.06,0.7*H],[z1-0.015,0.42*H],[z1,0]];
  const rs=C0.rs||0,ssb=b81ss,bump=z=>(1-ssb(zWb-0.25,zWb+0.45,z))*ssb(z0+0.05,zRb+0.1,z);
  const archs=[[zF,r,r+C0.arch],[zR,r,r+C0.arch+0.01]],cutS=C0.cutS,nn=C0.n+(y90?-0.6:0)+(V?vs(15,-0.5,0.6,0):0);
  const Sh=b81Shell(M,{z0,z1,col,N:22,n:nn,tuck:C0.tuck,sL:C0.sL,endK0:1.4,endK1:1.4,hw:b81Mono(hwP),
    ys:b81Mono([[z0,C0.ysb+0.16],[z0+0.12,C0.ysb+0.06],[-0.9,C0.ysb],[z1-0.5,C0.ysb],[z1-0.12,C0.ysb+0.06],[z1,C0.ysb+0.14]]),
    ym:z=>ymv+0.03*b81ss(z0,z0+0.8,z)+rs*0.85*bump(z),yt:z=>yt(z)+rs*bump(z),arches:archs,cut:{z0:zRb,z1:zWb,s:cutS},extraZ:hi?[zRt,zWt,-0.12,zWb+0.04,zWb-C0.dash-0.6-(tiny?0.38:0.46)*0.55]:[zRt,zWt],bulk:[[zWb,'#3a3330',-1],[zRb,'#3a3330',1]],
    inner:hi?{z0:zRb+0.03,z1:zWb-0.03,c:'#3a3836'}:undefined,floor:{xin:Math.min(0.5,tF-0.18)},
    cls:(z,s,sd)=>{if(trm==='rub'&&s<0.2&&z>zR-r&&z<zF+r)return null;if(cladK&&s<cladK&&z>z0+0.1&&z<z1-0.1)return {c:cladC,m:suv?'matte':'paint'};
      return s<0.1&&z>z0+0.25&&z<z1-0.25?{c:'#17181a',m:'matte'}:null;}});
  const belt=Sh.sec(zWb,cutS)[1];
  const ShH=Object.assign({},Sh,{zs:Sh.zs.filter((z,i,a)=>i===0||i===a.length-1||i%2===0||(z>-0.6&&z<0.1))});   // простой уровень: «теплица» по каждой второй станции корпуса
  const Hs=!hi?null:b81House(M,ShH,{s0:cutS,zRb,zRt,zWt,zWb,yR:b81Mono([[zRb-0.02,yR0*0.97],[zRt,yR0+0.0],[(zRt+zWt)/2,yR0+0.02],[zWt,yR0],[zWb+0.02,yR0*0.97-0.03]]),tum:C0.tum+vs(16,-0.03,0.03,0),ru:C0.ru,uS:C0.uS,rc:C0.rc,bow:C0.bow,
    rear:C0.rear,rgl:C0.rgl,qRear:C0.qRear,zB,col,roof:roofC,frame:blk,belt:blk,beltM:'matte',bpil:blk,cpil:roofC,drip:blk,lin:'#cfc8b8',glass:'#5e7078'});
  // ---- колёса ----
  const tws=tw*1.1,dcol=wheelPick==='steel'?'#3a3c40':wheelPick==='hubcap'?'#cfd3d8':col,whl=(x,z,st)=>{if(!hi&&typeof c30WheelLo==='function')c30WheelLo(M,x,r,z,tws,st,wst==='alloy'?'#b9bec5':dcol);else b81Wheel(X,x,r,z,r,tws,st,wst,{discC:dcol});};
  [-1,1].forEach(sd=>{whl(sd*tF,zF,true);whl(sd*tF,zR,false);});
  archs.forEach(a=>b81ArchLip(M,Sh,a,suv?'#26272a':blk,suv?0.026:0.016,{out:suv?0.016:0.008}));
  const nose=(x,yy)=>Sh.end(x,yy,true),tl=(x,yy)=>Sh.end(x,yy,false);
  const gw=vs(30,-0.05,0.08,0)*(tiny?0.5:1),gyy=vs(31,-0.03,0.04,0),gx=C0.gx+gw,g0y=C0.gy0+gyy*0.4,g1y=C0.gy1+gyy,gCol=TT.c==='high'?chrome:'#2a2b2e',gMat=TT.c==='high'?'chrome':'matte';
  if(!hi){// простой уровень: корпус, простые стёкла по контуру, самые лёгкие колёса, водитель; без решётки, молдингов и салона
    const bx=z=>Sh.sec(z,cutS),L=(z,sd)=>{const q=bx(z);return [sd*q[0],q[1],z];},Rf=(z,sd)=>[sd*bx(z)[0]*C0.tum*0.97,yR0,z],gc='#4a5c66',ref=[0,(belt+yR0)/2,(zWb+zRb)/2];
    mFace(M,[Rf(zRt,-1),Rf(zRt,1),Rf(zWt,1),Rf(zWt,-1)],roofC,'paint',ref.map((v,i)=>i===1?yR0-1:v));
    [[L(zWb,-1),L(zWb,1),Rf(zWt,1),Rf(zWt,-1)],[L(zRb,-1),L(zRb,1),Rf(zRt,1),Rf(zRt,-1)]].forEach(P=>mFace(M,P,'#5e7078','glass',ref));
    [-1,1].forEach(sd=>mFace(M,[L(zWb,sd),L(zRb,sd),Rf(zRt,sd),Rf(zWt,sd)],'#5e7078','glass',[0,ref[1],ref[2]]));
    if(gr!=='none')b81Patch(M,nose,-gx,gx,g0y,g1y,1,1,0.004,'#121315','matte');
    const lk0=vs(36,0.85,1.25,1),lx0=C0.lx+vs(37,-0.05,0.05,0),ly0=C0.ly+vs(38,-0.04,0.04,0),lw=(lampKind==='rect'?(aero?0.2:tiny?0.1:0.14):lampKind==='slim'?0.17:C0.lr)*lk0;
    [-1,1].forEach(sd=>{b81Patch(M,nose,sd*lx0-lw,sd*lx0+lw,ly0-lw*0.5,ly0+lw*0.5,1,1,0.006,'#f2ecd8','lens',{l:2});
      MTAG.l=1;b81Patch(M,tl,sd*(H*0.62)-0.1,sd*(H*0.62)+0.1,C0.bY+0.22,C0.bY+0.3,1,1,0.006,'#b3140c','lens',{l:1});MTAG.l=0;M.lamps.push([sd*H*0.62,C0.bY+0.26,z0+0.03]);});
    if(bumpT!=='none'){const bc=bumpT==='chrome'?chrome:bumpT==='body'?col:'#1b1c1e';[true,false].forEach(front=>{const pts=[],yy=C0.bY,bx2=H*0.97;for(let q=0;q<=4;q++){const [p,n]=Sh.end(-bx2+2*bx2*q/4,yy,front);const qq=b81add(p,n,0.06);qq[2]=front?Math.max(qq[2],z1-0.3):Math.min(qq[2],z0+0.3);pts.push(qq);}b81Tube(M,pts,0.05,bc,'paint',3);});}
    if(S.num){b81Plate(M,nose,-0.22,0.22,C0.bY+0.07,C0.bY+0.14,{num:S.num});b81Plate(M,tl,-0.22,0.22,C0.bY+0.1,C0.bY+0.17,{num:S.num});}
    if(suv)b81Rev(M,[0,C0.yt[1][1]-0.1,z0-0.02],[0,0,-1],[[0.3,0],[0.33,0.1],[0.2,0.2]],8,'#1b1c1e','tyre');
    const xd0=(C0.xd||H*0.47),dz0=zWb-C0.dash,sy0=C0.seat+vs(17,-0.02,0.02,0),sz0=dz0-0.6,ds0=tiny?0.38:0.46,yt0b=belt+0.08;
    X.drvF(xd0,sy0+0.03,sz0-ds0*0.55,dz0-0.24,yt0b-0.03);M.eye=[xd0,sy0+0.76,sz0-ds0*0.55+0.06];M.eyeDown=0.42;M.exh=[[0.3*H,C0.bY-0.06,z0]];
    return {len:[z0-(bumpT==='none'?0:0.13)-(suv?0.2:0),z1+(bumpT==='none'?0:0.12)],track:C0.trk};}
  if(gr!=='none'){b81Patch(M,nose,-gx,gx,g0y,g1y,hi?10:3,2,0.004,'#121315','matte');
    const fr=(x0,x1,y0,y1)=>{[y0,y1].forEach(yy=>b81Rib(M,t=>nose(x0+(x1-x0)*t,yy),0,1,hi?14:4,0.02,0.007,gCol,gMat,{h:0.009}));[x0,x1].forEach(xx=>b81Rib(M,t=>nose(xx,y0+(y1-y0)*t),0,1,4,0.02,0.007,gCol,gMat,{h:0.009}));};
    if(gr==='oval'||gr==='horseshoe'||gr==='round'){const ox=gx*0.95,oy=(g1y-g0y)*0.5,cy=(g0y+g1y)/2;b81Rib(M,t=>{const a=t*PI*2;return nose(ox*Math.cos(a),cy+oy*Math.sin(a));},0,1,26,0.022,0.008,gCol,gMat,{h:0.01});}
    else fr(-gx,gx,g0y,g1y);
    if(gr==='tall'||gr==='split'||gr==='mesh'){const nb=gr==='mesh'?vp(33,[8,10,12],10):vp(33,[5,7,9],7);for(let q=1;q<nb;q++){const x=-gx+2*gx*q/nb;b81Rib(M,t=>nose(x,g0y+0.01+(g1y-g0y-0.02)*t),0,1,4,0.008,0.008,gCol,gMat,{h:0.005});}
      if(gr==='mesh')for(let q=1;q<4;q++){const yy=g0y+(g1y-g0y)*q/4;b81Rib(M,t=>nose(-gx+2*gx*t,yy),0,1,10,0.007,0.008,gCol,gMat,{h:0.004});}
      if(gr==='split')b81Rib(M,t=>nose(0,g0y+(g1y-g0y)*t),0,1,4,0.03,0.012,col,'paint',{h:0.015});}
    else{const nh=vp(34,[2,3,4],3);for(let q=0;q<nh;q++){const yy=g0y+(g1y-g0y)*(q+1)/(nh+1);b81Rib(M,t=>nose(-gx+0.03+(2*gx-0.06)*t,yy),0,1,12,0.01,0.01,gCol,gMat,{h:0.005});}}}
  // нижний воздухозаборник в бампере (у машин без решётки — основной)
  {const iw=H*(gr==='none'?0.62:0.5)+vs(48,-0.04,0.04,0),iy0=C0.bY-0.1,iy1=C0.bY+0.045;b81Patch(M,nose,-iw,iw,iy0,iy1,hi?8:2,2,0.004,'#0f1012','matte');
    if(hi)for(let q=1;q<3;q++)b81Rib(M,t=>nose(-iw+2*iw*t,iy0+(iy1-iy0)*q/3),0,1,10,0.006,0.007,'#2a2b2e','matte',{h:0.004});}
  const lk=vs(36,0.85,1.25,1),lxo=vs(37,-0.05,0.05,0),lyo=vs(38,-0.04,0.04,0),ly=C0.ly+lyo,lwR=lampKind==='rect'||lampKind==='slim'?(aero?0.2:tiny?0.1:0.14)*lk*(lampKind==='slim'?1.25:1):0,lx=lwR?b81RX(Sh,C0.lx+lxo,lwR,ly):Math.abs(b81Front(Sh,C0.lx+lxo,ly)[2]);
  [-1,1].forEach(sd=>{
    if(lampKind==='rect'||lampKind==='slim'){const sl=lampKind==='slim',w=(aero?0.2:tiny?0.1:0.14)*lk*(sl?1.25:1),h=(aero?0.06:0.055)*(lk*0.5+0.5)*(sl?0.62:1);b81Patch(M,nose,sd*lx-w,sd*lx+w,ly-h,ly+h,hi?5:2,2,0.004,'#1c1d1f','matte');b81Patch(M,nose,sd*lx-w+0.012,sd*lx+w-0.012,ly-h+0.012,ly+h-0.012,hi?5:2,2,0.008,'#f2ecd8','lens',{l:2});
      if(hi&&!sl)b81Rib(M,t=>nose(sd*lx+(-w+0.012+(2*w-0.024)*t)*0.0,ly-h+0.012+(2*h-0.024)*t),0,1,2,0.005,0.012,'#d9d5c4','lens');}
    else if(lampKind==='quad'){[[lx,ly,0.052],[lx-0.19*lk,ly,0.052]].forEach(([x,yy,rr])=>{const [p,n]=nose(sd*x,yy);b81Lamp(M,p,b81Fwd(n),rr*lk,{l:2,rim:'#2a2a2c',rimM:'paint'});});}
    else{const [p,n]=nose(sd*lx,ly);b81Lamp(M,p,b81Fwd(n),C0.lr*lk,{l:2,rim:'#2a2a2c',rimM:'paint'});}
    // указатели поворота
    if(hi){const [q,m]=nose(sd*Math.min(lx+(lampKind==='rect'||lampKind==='slim'?0.24*lk:0.15),Sh.secX(z1-0.09,ly)-0.02),ly-(lampKind==='rect'||lampKind==='slim'?0.0:0.03));b81Rev(M,q,m,[[0.028,0],[0.02,0.012],[0.001,0.016]],8,'#e8a43a','lens');}});
  // бампер: чёрный пластиковый, в цвет кузова или (в начале 1980-х) хромовый брус
  const bumpTube=(front)=>{const pts=[],yy=C0.bY+vs(40,-0.03,0.04,0),bx=Math.min(H*0.97,Sh.secX(front?z1-0.12:z0+0.12,yy)-0.004),n2=hi?14:5;for(let q=0;q<=n2;q++){const x=-bx+2*bx*q/n2,[p,n]=Sh.end(x,yy,front);const qq=b81add(p,n,0.06);qq[2]=front?Math.max(qq[2],z1-0.3):Math.min(qq[2],z0+0.3);pts.push(qq);}
    const e0=pts[0],e1=pts[pts.length-1],dz2=(front?1:-1)*-Math.min(0.14,Math.max(0.005,Math.abs(e0[2]-(front?zF:zR))-r-0.1));pts.unshift([e0[0]+0.02,yy,e0[2]+dz2]);pts.push([e1[0]-0.02,yy,e1[2]+dz2]);
    const bk=cb*vs(41,0.8,1.3,1),bc=bumpT==='chrome'?chrome:bumpT==='body'?col:'#1b1c1e',bm=bumpT==='chrome'?'chrome':bumpT==='body'?'paint':'matte';
    b81Tube(M,pts,0.05*bk,bc,bm,hi?8:3);if(hi)b81Tube(M,pts.map(p=>[p[0],p[1]-0.045*bk,p[2]]),0.03*bk,bc,bm,6);};
  if(bumpT!=='none'){bumpTube(true);bumpTube(false);}
  if(hi||S.num)b81Plate(M,nose,-0.22,0.22,C0.bY+0.07,C0.bY+0.14,{num:S.num});
  // ---- боковина: швы дверей, ручки, зеркала, молдинг ----
  const trmY=C0.ym+0.08+vs(42,-0.05,0.04,0),sc=cutS;
  [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd);
    dz.forEach(zz=>{const sf=t=>{const ss=0.05+(sc-0.05)*t,e=0.004,P=(z,q)=>{const w=Sh.sec(z,q);return [sd*w[0],w[1],z];},p=P(zz,ss),a=P(zz+e,ss),b=P(zz,ss+0.01);let n=b81nrm(b81crs(b81sub(a,p),b81sub(b,p)));if(n[0]*sd<0)n=n.map(v=>-v);return [p,n];};
      b81Rib(M,sf,0,1,hi?14:3,0.009,0.005,'#0c1016','matte');});
    if(hi)dz.slice(1).forEach(zz=>{b81Rib(M,t=>sdz(zz+0.2-0.12*t,belt-0.07),0,1,2,0.016,0.012,'#1a1a1c','matte',{h:0.008});});
    if(trm!=='none'&&hi){const ty=trm==='rub'?C0.ym-0.06:belt-0.2+vs(42,-0.03,0.03,0);
      [[z1-0.35,zF+r+0.06],[zF-r-0.06,zR+r+0.06],[zR-r-0.06,z0+0.3]].forEach(([za,zb])=>b81Rib(M,t=>sdz(za+(zb-za)*t,ty),0,1,hi?10:3,trm==='rub'?0.04:0.02,0.005,trm==='rub'?'#1b1c1e':chrome,trm==='rub'?'matte':'chrome',{h:0.008}));}
    // зеркало на двери, в цвет кузова или чёрное
    const mz=zWb-0.04,my=belt+0.02,[mp]=sdz(mz,my),hp=[mp[0]+sd*0.09,mp[1]+0.05,mp[2]-0.03],mc=y90&&bumpT==='body'?col:blk;
    b81Tube(M,[mp,hp],0.01,mc,'paint');mRBox(M,hp[0]-0.02-(sd>0?0:0.04),hp[1]-0.035,hp[2]-0.06,hp[0]+0.02+(sd>0?0.04:0),hp[1]+0.035,hp[2]+0.025,0.014,mc,'paint');
    if(rails&&Hs){const P=[];for(let q=0;q<=6;q++){const z=zRt+0.12+(zWt-zRt-0.24)*q/6,[p,n]=Hs.at(z,0.8,sd);P.push(b81add(p,n,0.026));}b81Tube(M,P,0.011,suv?'#26272a':'#9a9da2',suv?'paint':'metal');}});
  if(anten&&hi){const [ap,an]=Sh.top(-H*0.7,z0+0.6);b81Tube(M,[ap,b81add(b81add(ap,an,0.5),[0,0,-0.1],1)],0.004,'#1a1a1a','paint',4);}
  // капот: шов и швы крыльев, щётки
  [-1,1].forEach(sd=>{b81Rib(M,t=>Sh.top(sd*(H*0.62),zWb+0.12+(z1-zWb-0.3)*t),0,1,hi?10:3,0.005,0.002,'#1c2430','matte');});
  b81Rib(M,t=>Sh.top(-H*0.62+2*H*0.62*t,zWb+0.12),0,1,6,0.005,0.002,'#1c2430','matte');
  b81Wipers(M,Hs,zWb-0.08,'#2a2b2e');
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:C0.uS,rear:C0.rear},{col:'#0e0e0f',mat:'paint',r:0.007});
  // спойлеры: на крышке багажника у седана, над задним стеклом у хэтчбека и минивэна
  if(spoil){if(aero){const zs=z0+0.3,ys=Sh.topY(0,zs);mRBox(M,-H*0.62,ys-0.005,z0+0.04,H*0.62,ys+0.04,zs,0.012,vp(39,[blk,col],blk),'paint');}
    else{const w=H*0.62;mRBox(M,-w,yR0-0.03,zRt-0.16,w,yR0+0.035,zRt+0.0,0.012,blk,'paint');}}
  // ---- корма: фонари, номер, шов багажника или пятой двери ----
  const tyh=tail==='band'?0.04:tail==='horiz'||tail==='small'?0.05:0.12,tlW=tail==='band'?H*0.86:tail==='vert'?0.1:tail==='small'?0.15:0.24,tlx=tail==='band'?0:tail==='vert'?H-0.16:H-0.3;
  const tly=C0.hatch?(C0.yt[1][1]-0.12):C0.bY+0.25+(aero?0.1:0);
  [-1,1].forEach(sd=>{MTAG.l=1;
    if(tail==='band'){if(sd>0)b81Patch(M,tl,-tlW,tlW,tly-tyh,tly+tyh,hi?10:3,2,0.006,'#b3140c','lens',{l:1});}
    else b81Patch(M,tl,sd*tlx-tlW/2,sd*tlx+tlW/2,tly-tyh,tly+tyh,hi?5:2,3,0.006,'#b3140c','lens',{l:1});
    MTAG.l=0;M.lamps.push([sd*(tail==='band'?H*0.6:Math.min(tlx,H-0.2)),tly,z0+0.03]);
    if(hi&&tail==='horiz')[0.35,0.7].forEach(q=>b81Rib(M,t=>tl(sd*(tlx-tlW/2+tlW*t),tly-tyh+2*tyh*q),0,1,3,0.006,0.008,'#6a0e0a','lens'));});
  if(hi||S.num)b81Plate(M,tl,-0.22,0.22,C0.bY+0.1,C0.bY+0.17,{num:S.num});
  if(hi&&C0.hatch){// пятая дверь: шов по бокам и низу стекла
    [-1,1].forEach(sd=>b81Rib(M,t=>tl(sd*(H*0.72),0.52+(tly-0.52+0.28)*t),0,1,5,0.005,0.002,'#1c2430','matte'));b81Rib(M,t=>tl(-H*0.72+2*H*0.72*t,0.52),0,1,8,0.005,0.002,'#1c2430','matte');}
  if(hi&&aero&&tail!=='band')b81Rib(M,t=>tl(-H*0.7+2*H*0.7*t,C0.bY+0.3),0,1,8,0.014,0.006,'#2a2b2e','matte',{h:0.006});
  // запасное колесо на задней двери кроссовера
  if(suv){const sy=C0.yt[1][1]-0.08,zs=z0-0.015,sg=hi?14:8;b81Rev(M,[0,sy,zs],[0,0,-1],[[0.2,0],[0.3,0],[0.335,0.03],[0.335,0.17],[0.3,0.2],[0.2,0.2]],sg,'#141416','tyre');
    b81Rev(M,[0,sy,zs-0.2],[0,0,-1],[[0.2,0],[0.24,0.004],[0.001,0.01]],sg,col,'paint');}
  // выхлопная труба
  if(hi)b81Rev(M,[0.3*H,C0.bY-0.06,z0+0.04],[0,0,-1],[[0.03,0],[0.034,0.1],[0.026,0.11],[0.0,0.09]],10,'#c8ccd0','chrome');M.exh=[[0.3*H,C0.bY-0.06,z0]];
  // ---- салон: пол, сиденья, панель, руль, рычаги, водитель ----
  const fy=C0.fy,xd=(C0.xd||H*0.47),dashZ=zWb-C0.dash,sy=C0.seat+vs(17,-0.02,0.02,0),sz=dashZ-0.6,ds=tiny?0.38:0.46,sCol=y90?'#4a4a50':'#4a4640',sPl=y90?'#34343a':'#38342e';
  {const fw=Math.min(H*0.88,tF-0.12);mFace(M,[[-fw,fy,zRb],[fw,fy,zRb],[fw,fy,zWb],[-fw,fy,zWb]],'#2a2826','cloth',[0,fy-1,0]);}
  const sw=tiny?0.2:0.22;
  [-1,1].forEach(sd=>{X.seat(sd*xd,sz,sy,sw,ds,0.5,{col:sCol});b81Pleats(M,sd*xd-sw+0.02,sd*xd+sw-0.02,sy+0.002,sz-ds+0.02,sz-0.02,5,sPl);});
  const rz=Math.max(zRb+0.55,sz-ds-0.3);X.seat(0,rz,sy,H*0.66,0.42,0.46,{col:sCol});
  if(van){const rz2=Math.max(zRb+0.45,rz-0.82);if(rz2<rz-0.5)X.seat(0,rz2,sy+0.02,H*0.66,0.4,0.46,{col:sCol});}
  const ytop=belt+0.08,ybot=belt-0.18,dig=V?V.r(25)<0.35:y>=1989&&y<1994&&!!(TT.d)&&false;
  c80Dash(M,X,{x:xd,zf:dashZ,ytop,ybot,hw:H*0.9,fy,y,col:'#1b1b1e',dig});
  const tilt=C0.tilt;c80Steer(M,xd,ytop-0.03,dashZ-0.26,C0.drvR,tilt,y);b81Column(M,{x:xd,y:ytop-0.08,z:dashZ-0.2,era:1990,fy,zp:dashZ+0.18});
  b81Inside(M,{x:xd,fy,zDash:dashZ,zHead:zWt-0.05,yHead:yR0-0.05,mini:1});
  X.drvF(xd,sy+0.03,sz-ds*0.55,dashZ-0.24,ytop-0.03);b81Legs(X,xd,sy+0.03,sz-ds*0.55,dashZ+0.2,fy+0.04,'#2a2e36');
  M.eye=[xd,sy+0.76,sz-ds*0.55+0.06];M.eyeDown=0.42;
  return {len:[z0-(bumpT==='none'?0:0.13)-(suv?0.2:0),z1+(bumpT==='none'?0:0.12)],track:C0.trk};}

['aero','hatch91','minivan','crossover','tallkei'].forEach(k=>{B81_KINDS[k]=b81Lite(X=>c80(X,k));});
