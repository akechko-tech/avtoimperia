/* ===== 0.81 · 3D (81.6), партия 4: кузова 1960–1979 на уровне образца ============================================
   Пять видов, которые раньше рисовал прежний строитель workKind80 (46j-work80.js):
     hatch65 — хэтчбек b72 до 1973 (покатая пятая дверь), hatch74 — хэтчбек b72 с 1974 (два объёма, крутая корма),
     kei     — микроавтомобиль b75 до 1989 (тонкая коробка на четверых), bubble — лёгкий несущий кузов b91 (круглый, мотор сзади),
     sclass  — большой седан b74 (рубленые грани, высокая решётка, ребристые фонари).
   Строится тем же приёмом, что pontoon50 и wedge70: гладкий корпус b81Shell + «теплица» b81House, прозрачные стёкла, салон
   (панель b81Dash50 до 1969 и b81Dash70 с 1970, руль, сиденья, водитель), решётка, фары, бамперы, молдинги, колёса, фонари, номер.
   Облик — свой для класса и десятилетия, без копии конкретной модели и без эмблем. У легенды (b81Var) — не меньше шести черт
   по паспорту (legendTraits) и разбросу по ключу: решётка, фары, капот, линия крыши, задняя стойка, фонари, молдинг, бамперы,
   колёса, двухцветная крыша. Размеры — по прежнему строителю (длина, база, колея).
   b91 до 1959 года cars40 не строит (его список OWN b91 не содержит) — здесь b91 рисуется с любого года. */

B81_PICK.push(S=>{if(!S||typeof S.y!=='number'||!S.b)return '';const st=S.style||'';
  if(st==='moto'||st==='truck'||st==='bus'||st==='van'||/^gp|^carriage/.test(st))return '';
  const y=S.y;switch(S.b){case 'b72':return y<1974?'hatch65':'hatch74';case 'b75':return y<1990?'kei':'';case 'b91':return 'bubble';case 'b74':return 'sclass';}
  return '';});

// числа вида: z0/z1 — корма и нос, wb — база, r — колесо, H — полуширина, tF — колея (полуось колеса), tw — шина,
// yt — верх капота и крышки багажника по длине, ym — линия плеча, zWb/zWt — низ и верх лобового, zRt/zRb — верх и низ заднего стекла,
// yR — крыша, rear — тип корпуса сзади, seat — высота подушки, bY — высота бампера, g* — решётка, l* — фары
function eu60Cfg(k,y){
  const C={hatch65:{z0:-2.06,z1:2.2,wb:2.68,r:0.31,H:0.82,tF:0.67,tw:0.17,trk:1.34,yt:[[-2.06,0.78],[-1.96,0.86],[-1.64,0.9],[-0.6,0.92],[0.7,0.89],[1.7,0.82],[2.08,0.76],[2.2,0.68]],ym:0.64,ysb:0.3,
      zWb:0.92,zWt:0.44,zRt:-0.7,zRb:-1.76,yR:1.46,rear:'fast',qRear:0.5,rgl:0.3,tum:0.8,ru:3,rc:0.18,bow:0.025,n:4.4,tuck:0.1,sL:0.4,cutS:0.62,uS:0.55,zB:[-0.22],
      seat:0.47,fy:0.22,bY:0.45,gx:0.36,gy0:0.5,gy1:0.65,lx:0.56,ly:0.65,lr:0.08,ytn:0.74,doors:4,hatch:1,dash:0.34,drvR:0.2,arch:0.055},
    hatch74:{z0:-1.9,z1:1.96,wb:2.4,r:0.29,H:0.8,tF:0.63,tw:0.16,trk:1.39,yt:[[-1.9,0.88],[-1.8,0.93],[-1.5,0.94],[-0.6,0.9],[0.6,0.86],[1.5,0.8],[1.84,0.75],[1.96,0.68]],ym:0.62,ysb:0.28,
      zWb:0.82,zWt:0.34,zRt:-1.1,zRb:-1.72,yR:1.44,rear:'fast',qRear:0.3,rgl:0.3,tum:0.78,ru:3.4,rc:0.14,bow:0.02,n:5,tuck:0.09,sL:0.4,cutS:0.62,uS:0.58,zB:[],
      seat:0.45,fy:0.22,bY:0.42,gx:0.34,gy0:0.5,gy1:0.63,lx:0.55,ly:0.65,lr:0.075,ytn:0.72,doors:2,hatch:1,dash:0.32,drvR:0.2,arch:0.05},
    kei:{z0:-1.42,z1:1.52,wb:2.0,r:0.26,H:0.625,tF:0.5,tw:0.13,trk:1.14,yt:[[-1.42,0.74],[-1.32,0.8],[-1.1,0.82],[-0.4,0.82],[0.5,0.78],[1.15,0.72],[1.44,0.66],[1.52,0.6]],ym:0.7,ysb:0.25,
      zWb:0.74,zWt:0.34,zRt:-0.95,zRb:-1.3,yR:1.38,rear:'fast',qRear:0.2,rgl:0.3,tum:0.8,ru:2.4,rc:0.2,bow:0,n:5,tuck:0.08,sL:0.4,cutS:0.62,uS:0.56,zB:[],
      seat:0.39,fy:0.2,bY:0.37,gx:0.22,gy0:0.46,gy1:0.56,lx:0.43,ly:0.58,lr:0.065,ytn:0.62,doors:2,hatch:0,dash:0.3,drvR:0.17,arch:0.045,xd:0.27},
    bubble:{z0:-1.42,z1:1.52,wb:1.84,r:0.26,H:0.64,tF:0.5,tw:0.12,trk:1.12,yt:[[-1.42,0.64],[-1.32,0.74],[-1.05,0.82],[-0.4,0.85],[0.4,0.81],[1.05,0.74],[1.4,0.64],[1.52,0.52]],ym:0.7,ysb:0.25,
      zWb:0.68,zWt:0.22,zRt:-0.64,zRb:-1.25,yR:1.36,rear:'fast',qRear:0.25,rgl:0.3,tum:0.8,ru:2.4,rc:0.2,bow:0,n:3.4,tuck:0.12,sL:0.4,cutS:0.62,uS:0.56,zB:[],
      seat:0.37,fy:0.2,bY:0.37,gx:0.2,gy0:0.5,gy1:0.56,lx:0.46,ly:0.6,lr:0.07,ytn:0.6,doors:2,hatch:0,dash:0.28,drvR:0.17,arch:0.045,xd:0.26,rearEng:1},
    sclass:{z0:-2.5,z1:2.42,wb:2.865,r:0.35,H:0.93,tF:0.8,tw:0.2,trk:1.52,yt:[[-2.5,0.88],[-2.38,0.96],[-2.0,1.0],[-1.0,1.01],[0.8,1.0],[1.9,0.95],[2.3,0.88],[2.42,0.78]],ym:0.7,ysb:0.32,
      zWb:1.05,zWt:0.52,zRt:-1.0,zRb:-1.55,yR:1.45,rear:'notch',qRear:0,rgl:0.3,tum:0.84,ru:3,rc:0.16,bow:0.025,n:5,tuck:0.08,sL:0.42,cutS:0.62,uS:0.55,zB:[-0.12],
      seat:0.46,fy:0.24,bY:0.47,gx:0.26,gy0:0.58,gy1:0.78,lx:0.62,ly:0.7,lr:0.085,ytn:0.84,doors:4,hatch:0,dash:0.36,drvR:0.21,arch:0.06}};
  return C[k];}

function eu60(X,kind){const {M,S,hi}=X,y=S.y||1970,C0=eu60Cfg(kind),V=(S.nv?null:b81Var(S)),TT=V&&V.T&&V.T.ok?V.T:{},vs=(i,a,b,d)=>V?V.span(i,a,b):d,vp=(i,A,d)=>V?V.pick(i,A):d,
  col=S.color||'#4d6b86',chrome='#d6dadf',blk='#151618',PI=Math.PI,
  late=y>=1970,old=y<1970,alloy=y>=1972,k=kind,hat=k==='hatch65'||k==='hatch74',tiny=k==='kei'||k==='bubble',big=k==='sclass';
  // ---- размеры: у легенды — свой разброс ----
  const wk=vs(12,-0.025,0.03,0),H=C0.H+wk*(tiny?0.6:1),dW=vs(6,-0.07,0.08,0),zWb=C0.zWb+dW,zWt=C0.zWt+dW+vs(7,-0.06,0.07,0),zRb=C0.zRb+vs(8,-0.1,0.1,0),zRt=Math.max(zRb+0.35,C0.zRt+vs(9,-0.12,0.12,0)),
    z0=C0.z0-vs(4,-0.05,0.1,0),z1=C0.z1+vs(5,-0.08,0.1,0),wb=C0.wb+vs(1,-0.06,0.08,0),zF=wb/2,zR=-wb/2,r=C0.r+vs(2,-0.01,0.014,0),tF=C0.tF+vs(3,-0.015,0.02,0)+wk,
    yk=vs(10,-0.05,0.06,0),nk=vs(11,-0.04,0.05,0),yR0=C0.yR+yk,tw=C0.tw+vs(14,-0.01,0.015,0),yShift=(zz)=>0;
  // ---- черты (паспорт главнее случайного выбора) ----
  const g0=TT.g||(V&&hi?V.pick(32,tiny?['slot','slot','wide','mesh']:hat?['slot','wide','wide','mesh','slot']:['tall','tall','wide','mesh','oval']):(big?'tall':tiny?'slot':'wide'));
  const gr=k==='bubble'&&!TT.g?'none':(g0==='none'&&k!=='bubble'?'slot':g0);
  const lamp=TT.l&&TT.l!=='free'?TT.l:(V?V.pick(35,big?['2rect','2rect','4round','2round']:hat?['2round','2rect','2rect','4round']:['2round','2round','2rect']):(late&&!tiny||big||(hat&&(k==='hatch74'&&y>=1983))?'2rect':'2round'));
  const lampKind=lamp==='4round'||lamp==='4rect'?'quad':/rect/.test(lamp)?'rect':'round';
  const trm=TT.tr||(V?V.pick(43,big?['strip','rub','none','strip']:['none','rub','strip','none']):(big?'strip':'none'));
  const bumpT=TT.bu==='plastic'||TT.bu==='integrated'?'body':TT.bu==='none'?'none':(V?V.pick(39,old?['chrome','chrome','chrome','overr']:['black','black','body','chrome']):(old?'chrome':(y>=1980||k==='hatch74'&&y>=1983?'body':'black')));
  const tail=TT.tl||(V?V.pick(44,big?['horiz','vert','small','band']:['small','vert','horiz','round']):(big?'horiz':tiny?'round':hat&&k==='hatch65'?'vert':'horiz'));
  const two=TT.t2==='0'?0:TT.t2==='1'?1:V?(V.r(20)<0.3?1:0):(k==='bubble'&&S.cc!=='jp'?1:0),roofC=two?(V&&V.r(21)<0.5?'#2b2d30':'#ecebe4'):col;
  const cb=TT.c==='high'?1.3:TT.c==='low'?0.8:1,wheelPick=TT.w||(V?V.pick(47,alloy?['alloy','alloy','hubcap','steel']:['hubcap','steel','disc','hubcap']):(alloy?'alloy':'hubcap'));
  X.setWt(alloy&&wheelPick==='alloy'?'alloy':'disc');const wst=alloy&&wheelPick==='alloy'?'alloy':'disc';
  // ---- кузов ----
  const yt0=C0.yt.map(([z,v],i)=>[z===C0.z0?z0:z===C0.z1?z1:z,v+(i>=2&&i<=5?nk*(i<=3?0.6:0.9):0)+(i>=3?yk*0.3:0)]),yt00=b81Mono(yt0),blt=hat?0.24:0,blw=z=>blt*b81ss(zRb-0.25,zRb+0.5,z)*(1-b81ss(zWb-0.45,zWb+0.2,z)),yt=z=>yt00(z)+blw(z),ymv=C0.ym+vs(13,-0.03,0.03,0);
  const hwP=[[z0,0],[z0+0.006,0.5*H],[z0+0.04,0.78*H],[z0+0.17,0.92*H],[z0+0.5,0.985*H],[-0.8,H],[0.5,0.99*H],[z1-0.5,0.96*H],[z1-0.18,0.88*H],[z1-0.06,0.7*H],[z1-0.015,0.42*H],[z1,0]];
  const archs=[[zF,r,r+C0.arch],[zR,r,r+C0.arch-0.005]],cutS=C0.cutS;
  const Sh=b81Shell(M,{z0,z1,col,N:28,n:C0.n+(V?vs(15,-0.5,0.6,0):0),tuck:C0.tuck,sL:C0.sL,endK0:1.4,endK1:1.4,hw:b81Mono(hwP),
    ys:b81Mono([[z0,C0.ysb+0.16],[z0+0.12,C0.ysb+0.06],[-0.9,C0.ysb],[z1-0.5,C0.ysb],[z1-0.12,C0.ysb+0.06],[z1,C0.ysb+0.14]]),
    ym:z=>ymv+0.03*b81ss(z0,z0+0.8,z)+blw(z),yt,arches:archs,cut:{z0:zRb,z1:zWb,s:cutS},extraZ:hi?[zRt,zWt,-0.12,zWb+0.04,zWb-C0.dash-0.6-(tiny?0.38:0.46)*0.55]:[zRt,zWt],bulk:[[zWb,'#3a3330',-1],[zRb,'#3a3330',1]],
    inner:hi?{z0:zRb+0.03,z1:zWb-0.03,c:late?'#3a3836':'#6a5a4a'}:undefined,floor:{xin:Math.min(0.5,tF-0.18)},
    cls:(z,s,sd)=>trm==='rub'&&s<0.2&&z>zR-r&&z<zF+r?null:(late&&s<0.1&&z>z0+0.25&&z<z1-0.25?{c:'#17181a',m:'matte'}:null)});
  const belt=Sh.sec(zWb,cutS)[1];
  const ShH=Object.assign({},Sh,{zs:Sh.zs.filter((z,i,a)=>i===0||i===a.length-1||i%2===0||(z>-0.6&&z<0.1))});   // простой уровень: «теплица» по каждой второй станции корпуса
  const Hs=!hi?null:b81House(M,ShH,{s0:cutS,zRb,zRt,zWt,zWb,yR:b81Mono([[zRb-0.02,yR0*0.97],[zRt,yR0+0.0],[(zRt+zWt)/2,yR0+0.02],[zWt,yR0],[zWb+0.02,yR0*0.97-0.03]]),tum:C0.tum+vs(16,-0.03,0.03,0),ru:C0.ru,uS:C0.uS,rc:C0.rc,bow:C0.bow,
    rear:C0.rear,rgl:C0.rgl,qRear:C0.qRear,zB:C0.zB,col,roof:roofC,frame:old?chrome:blk,belt:old?chrome:blk,beltM:old?'chrome':'matte',bpil:old?col:blk,cpil:roofC,drip:old?chrome:blk,lin:late?'#cfc8b8':'#d8d0c0',glass:'#5e7078'});
  // ---- колёса ----
  const ww=old&&wst==='disc'&&(V?V.r(15)<0.4:k==='sclass'),tws=tw*(late?1.1:1);
  const dcol=wheelPick==='steel'?'#3a3c40':wheelPick==='hubcap'?'#cfd3d8':col,whl=(x,z,st)=>{if(!hi&&typeof c30WheelLo==='function')c30WheelLo(M,x,r,z,tws,st,wst==='alloy'?'#b9bec5':dcol);else b81Wheel(X,x,r,z,r,tws,st,wst,{ww:ww?1:0,discC:dcol});};
  [-1,1].forEach(sd=>{whl(sd*tF,zF,true);whl(sd*tF,zR,false);});
  if(!tiny)archs.forEach(a=>b81ArchLip(M,Sh,a,late?blk:col,0.016,{out:0.008}));
  const nose=(x,yy)=>Sh.end(x,yy,true),tl=(x,yy)=>Sh.end(x,yy,false);
  // ---- нос: решётка, фары, бампер, номер ----
  const gw=vs(30,-0.05,0.08,0)*(tiny?0.5:1),gyy=vs(31,-0.03,0.04,0),gx=C0.gx+gw,g0y=C0.gy0+gyy*0.4,g1y=C0.gy1+gyy,gCol=TT.c==='low'||late?(late?'#2a2b2e':col):chrome,gMat=TT.c==='low'||late?(late?'matte':'paint'):'chrome';
  if(!hi){// простой уровень: корпус, простые стёкла по контуру, самые лёгкие колёса, водитель; без решётки, молдингов и салона
    const bx=z=>Sh.sec(z,cutS),L=(z,sd)=>{const q=bx(z);return [sd*q[0],q[1],z];},Rf=(z,sd)=>[sd*bx(z)[0]*C0.tum*0.97,yR0,z],gc='#4a5c66',ref=[0,(belt+yR0)/2,(zWb+zRb)/2];
    mFace(M,[Rf(zRt,-1),Rf(zRt,1),Rf(zWt,1),Rf(zWt,-1)],roofC,'paint',ref.map((v,i)=>i===1?yR0-1:v));
    [[L(zWb,-1),L(zWb,1),Rf(zWt,1),Rf(zWt,-1)],[L(zRb,-1),L(zRb,1),Rf(zRt,1),Rf(zRt,-1)]].forEach(P=>mFace(M,P,'#5e7078','glass',ref));
    [-1,1].forEach(sd=>mFace(M,[L(zWb,sd),L(zRb,sd),Rf(zRt,sd),Rf(zWt,sd)],'#5e7078','glass',[0,ref[1],ref[2]]));
    if(gr!=='none')b81Patch(M,nose,-gx,gx,g0y,g1y,1,1,0.004,'#121315','matte');
    const lk0=vs(36,0.85,1.25,1),lx0=C0.lx+vs(37,-0.05,0.05,0),ly0=C0.ly+vs(38,-0.04,0.04,0),lw=(lampKind==='rect'?(big?0.2:tiny?0.1:0.14):C0.lr)*lk0;
    [-1,1].forEach(sd=>{b81Patch(M,nose,sd*lx0-lw,sd*lx0+lw,ly0-lw*0.5,ly0+lw*0.5,1,1,0.006,'#f2ecd8','lens',{l:2});
      MTAG.l=1;b81Patch(M,tl,sd*(H*0.62)-0.1,sd*(H*0.62)+0.1,C0.bY+0.22,C0.bY+0.3,1,1,0.006,'#b3140c','lens',{l:1});MTAG.l=0;M.lamps.push([sd*H*0.62,C0.bY+0.26,z0+0.03]);});
    if(bumpT!=='none'){const bc=bumpT==='chrome'||bumpT==='overr'?chrome:bumpT==='body'?col:'#1b1c1e';[true,false].forEach(front=>{const pts=[],yy=C0.bY,bx2=H*(tiny?0.74:0.97);for(let q=0;q<=4;q++){const [p,n]=Sh.end(-bx2+2*bx2*q/4,yy,front);pts.push(b81add(p,n,0.06));}b81Tube(M,pts,late?0.05:0.036,bc,'paint',3);});}
    if(S.num){b81Plate(M,nose,-0.22,0.22,C0.bY+0.07,C0.bY+0.14,{num:S.num});b81Plate(M,tl,-0.22,0.22,C0.bY+0.1,C0.bY+0.17,{num:S.num});}
    const xd0=(C0.xd||H*0.47),dz0=zWb-C0.dash,sy0=C0.seat+vs(17,-0.02,0.02,0),sz0=dz0-0.6,ds0=tiny?0.38:0.46,yt0b=belt+0.08;
    X.drvF(xd0,sy0+0.03,sz0-ds0*0.55,dz0-0.24,yt0b-0.03);M.eye=[xd0,sy0+0.82,sz0-ds0*0.55+0.06];M.exh=[[0.3*H,C0.bY-0.06,z0]];
    return {len:[z0-(bumpT==='none'?0:0.13),z1+(bumpT==='none'?0:0.12)],track:C0.trk};}
  if(gr!=='none'){b81Patch(M,nose,-gx,gx,g0y,g1y,hi?10:3,2,0.004,'#121315','matte');
    const fr=(x0,x1,y0,y1)=>{[y0,y1].forEach(yy=>b81Rib(M,t=>nose(x0+(x1-x0)*t,yy),0,1,hi?14:4,0.02,0.007,gCol,gMat,{h:0.009}));[x0,x1].forEach(xx=>b81Rib(M,t=>nose(xx,y0+(y1-y0)*t),0,1,4,0.02,0.007,gCol,gMat,{h:0.009}));};
    if(!hi){}else if(gr==='oval'||gr==='horseshoe'||gr==='round'){const ox=gx*0.95,oy=(g1y-g0y)*0.5,cy=(g0y+g1y)/2;b81Rib(M,t=>{const a=t*PI*2;return nose(ox*Math.cos(a),cy+oy*Math.sin(a));},0,1,hi?26:8,0.022,0.008,gCol,gMat,{h:0.01});}
    else if(hi)fr(-gx,gx,g0y,g1y);
    if(hi&&(gr==='tall'||gr==='split'||gr==='mesh'))fr(-gx,gx,g0y,g1y);
    if(hi){if(gr==='tall'||gr==='split'||gr==='mesh'){const nb=gr==='mesh'?vp(33,[8,10,12],10):vp(33,[5,7,9],7);for(let q=1;q<nb;q++){const x=-gx+2*gx*q/nb;b81Rib(M,t=>nose(x,g0y+0.01+(g1y-g0y-0.02)*t),0,1,4,0.008,0.008,gCol,gMat,{h:0.005});}
        if(gr==='mesh')for(let q=1;q<4;q++){const yy=g0y+(g1y-g0y)*q/4;b81Rib(M,t=>nose(-gx+2*gx*t,yy),0,1,10,0.007,0.008,gCol,gMat,{h:0.004});}
        if(gr==='split')b81Rib(M,t=>nose(0,g0y+(g1y-g0y)*t),0,1,4,0.03,0.012,col,'paint',{h:0.015});}
      else{const nh=vp(34,[2,3,4],3);for(let q=0;q<nh;q++){const yy=g0y+(g1y-g0y)*(q+1)/(nh+1);b81Rib(M,t=>nose(-gx+0.03+(2*gx-0.06)*t,yy),0,1,hi?12:4,0.01,0.01,gCol,gMat,{h:0.005});}}}}
  else if(hi){// передняя крышка заднемоторной машины: две вентиляционные прорези и шов
    [-1,1].forEach(sd=>[0.55,0.6].forEach(yy=>b81Rib(M,t=>nose(sd*(0.1+0.14*t),yy),0,1,3,0.012,0.004,'#1a1b1d','matte')));}
  const lk=vs(36,0.85,1.25,1),lxo=vs(37,-0.05,0.05,0),lyo=vs(38,-0.04,0.04,0),ly=C0.ly+lyo+(big?0.02*lk:0),lwR=lampKind==='rect'?(big?0.2:tiny?0.1:0.14)*lk:0,lx=lwR?b81RX(Sh,C0.lx+lxo,lwR,ly):Math.abs(b81Front(Sh,C0.lx+lxo,ly)[2]);
  [-1,1].forEach(sd=>{
    if(lampKind==='rect'){const w=(big?0.2:tiny?0.1:0.14)*lk,h=(big?0.075:0.06)*(lk*0.5+0.5);b81Patch(M,nose,sd*lx-w,sd*lx+w,ly-h,ly+h,hi?5:2,2,0.004,late?'#1c1d1f':chrome,late?'matte':'chrome');b81Patch(M,nose,sd*lx-w+0.014,sd*lx+w-0.014,ly-h+0.014,ly+h-0.014,hi?5:2,2,0.008,'#f2ecd8','lens',{l:2});
      if(hi&&big)[-0.4,0.4].forEach(q=>b81Rib(M,t=>nose(sd*lx+q*w,ly-h+0.014+(2*h-0.028)*t),0,1,2,0.006,0.012,'#d9d5c4','lens'));}
    else if(lampKind==='quad'){[[lx,ly,0.058],[lx-0.19*lk,ly,0.058]].forEach(([x,yy,rr])=>{const [p,n]=nose(sd*x,yy);b81Lamp(M,p,b81Fwd(n),rr*lk,{l:2,rim:late?'#2a2a2c':chrome,rimM:late?'paint':'chrome'});});}
    else{const [p,n0]=nose(sd*lx,ly),n=b81Fwd(n0),rr=C0.lr*lk;if(old&&!tiny)b81Head50(M,p,n,col,rr*1.1);else b81Lamp(M,p,n,rr,{l:2,rim:late?'#2a2a2c':chrome,rimM:late?'paint':'chrome'});}
    // указатели поворота
    if(hi){const [q,m]=nose(sd*Math.min(lx+(lampKind==='rect'?0.22*lk:0.15),Sh.secX(z1-0.09,ly)-0.02),ly-(lampKind==='rect'?0.0:0.04));b81Rev(M,q,m,[[0.03,0],[0.022,0.012],[0.001,0.016]],8,'#e8a43a','lens');}});
  // бампер: хромовая трубка (до 1970), чёрный или в цвет кузова брус (после)
  const bumpTube=(front)=>{const pts=[],yy=C0.bY+vs(40,-0.03,0.04,0),bx=Math.min(H*(tiny?0.74:0.97),Sh.secX(front?z1-0.12:z0+0.12,yy)-0.004),nn=hi?14:5;for(let q=0;q<=nn;q++){const x=-bx+2*bx*q/nn,[p,n]=Sh.end(x,yy,front);pts.push(b81add(p,n,0.06));}
    const e0=pts[0],e1=pts[pts.length-1],dz=tiny?0:(front?1:-1)*-Math.min(0.14,Math.max(0.005,Math.abs(e0[2]-(front?zF:zR))-r-0.1));if(!tiny){pts.unshift([e0[0]+0.02,yy,e0[2]+dz]);pts.push([e1[0]-0.02,yy,e1[2]+dz]);}
    const bk=cb*vs(41,0.8,1.3,1),bc=bumpT==='chrome'||bumpT==='overr'?chrome:bumpT==='body'?col:'#1b1c1e',bm=bumpT==='chrome'||bumpT==='overr'?'chrome':bumpT==='body'?'paint':'matte';
    b81Tube(M,pts,(late?0.05:0.036)*bk,bc,bm,hi?8:3);if(late&&hi)b81Tube(M,pts.map(p=>[p[0],p[1]-0.04*bk,p[2]]),0.03*bk,bc,bm,hi?6:3);
    if(bumpT==='overr'||(old&&big))[-1,1].forEach(sd=>{const [p,n]=Sh.end(sd*H*0.5,yy,front);const c=b81add(p,n,0.08);b81Rev(M,[c[0],c[1]-0.03,c[2]],[0,1,0],[[0.03,-0.02],[0.034,0.05],[0.026,0.12],[0.01,0.15],[0,0.152]],hi?10:5,chrome,'chrome');});};
  if(bumpT!=='none'){bumpTube(true);bumpTube(false);}
  if(hi||S.num)b81Plate(M,nose,-0.22,0.22,C0.bY+0.07,C0.bY+0.14,{num:S.num});
  // ---- боковина: швы дверей, ручки, зеркала, молдинг ----
  const nD=TT.d==='4'||TT.d==='5'?4:TT.d==='2'||TT.d==='3'?2:(V?vp(45,C0.doors===4?[4,4,2]:[2,2,4]):C0.doors);
  const dz=nD===4?[zWb-0.04,zWb-0.04-1.1,zRb+(zWb-zRb)*0.12]:[zWb-0.04,zWb-0.04-(hat?1.2:Math.max(1.02,(zWb-zRb)*0.55))];
  const trmY=C0.ym+0.08+vs(42,-0.05,0.04,0),sc=cutS;
  [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd);
    dz.forEach(zz=>b81Rib(M,t=>sdz(zz,C0.ysb+0.04+t*(Sh.sec(zz,sc)[1]-C0.ysb-0.06)),0,1,hi?8:3,hat?0.009:0.005,0.002,'#1c2430','matte'));
    // ручки дверей: короткая полоса у задней кромки двери
    if(hi)dz.slice(0,nD===4?3:2).forEach(zz=>{b81Rib(M,t=>sdz(zz-0.05-0.16*t,belt-0.07),0,1,2,hat?0.03:0.016,hat?0.02:0.012,hat?chrome:late?'#1a1a1c':chrome,hat?'chrome':late?'matte':'chrome',{h:0.012});});
    if(trm!=='none'&&hi){const ty=trm==='rub'?C0.ym-0.06:trm==='spear'?belt-0.18:C0.ym+0.1+vs(42,-0.03,0.03,0);
      [[z1-0.35,zF+r+0.06],[zF-r-0.06,zR+r+0.06],[zR-r-0.06,z0+0.3]].forEach(([za,zb])=>b81Rib(M,t=>sdz(za+(zb-za)*t,ty),0,1,hi?10:3,trm==='rub'?0.04:0.02,0.005,trm==='rub'?'#1b1c1e':chrome,trm==='rub'?'matte':'chrome',{h:0.008}));}
    // зеркало: на двери (после 1970) или на крыле (до)
    const mz=old?zF-0.35:zWb-0.04,my=old?belt+0.0:belt+0.02,[mp,mn]=sdz(mz,my),hp=[mp[0]+sd*0.09,mp[1]+0.05,mp[2]-(old?0.0:0.03)];
    b81Tube(M,[mp,hp],0.01,late?blk:chrome,late?'paint':'chrome');mRBox(M,hp[0]-0.02-(sd>0?0:0.03),hp[1]-0.035,hp[2]-0.055,hp[0]+0.02+(sd>0?0.03:0),hp[1]+0.035,hp[2]+0.025,0.014,late?blk:chrome,late?'paint':'chrome');});
  // капот: шов и швы крыльев, щётки
  [-1,1].forEach(sd=>{b81Rib(M,t=>Sh.top(sd*(H*0.62),zWb+0.12+(z1-zWb-0.3)*t),0,1,hi?10:3,0.005,0.002,'#1c2430','matte');});
  if(hi)b81Rib(M,t=>Sh.top(-H*0.62+2*H*0.62*t,zWb+0.12),0,1,6,0.005,0.002,'#1c2430','matte');
  if(hi)b81Wipers(M,Hs,zWb-0.08,'#2a2b2e');
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:C0.uS,rear:C0.rear},{col:old?chrome:'#0e0e0f',mat:old?'chrome':'paint',r:0.007});
  // ---- корма: фонари, номер, шов багажника или пятой двери ----
  const ty0=C0.hatch?0.56:0.62,tyh=tail==='band'?0.07:tail==='horiz'||tail==='small'?0.06:0.12;
  const tlW=tail==='band'?H*0.86:tail==='vert'||tail==='round'?0.14:tail==='small'?0.15:0.24,tlx=tail==='band'?0:tail==='vert'?H-0.2:tail==='round'?0.55:H-0.3;
  const tly=hat?(C0.yt[1][1]-0.12):C0.bY+0.25;
  [-1,1].forEach(sd=>{MTAG.l=1;
    if(tail==='round'){const [p,n]=tl(sd*tlx,tly);b81Lamp(M,p,n,0.06,{l:1,lens:'#b3140c',rim:late?'#2a2a2c':chrome,rimM:late?'paint':'chrome'});}
    else if(tail==='band'){if(sd>0)b81Patch(M,tl,-tlW,tlW,tly-0.04,tly+0.04,hi?10:3,2,0.006,'#b3140c','lens',{l:1});}
    else b81Patch(M,tl,sd*tlx-tlW/2,sd*tlx+tlW/2,tly-tyh,tly+tyh,hi?5:2,3,0.006,'#b3140c','lens',{l:1});
    MTAG.l=0;M.lamps.push([sd*(tail==='round'?tlx:Math.min(tlx,H-0.2)),tly,z0+0.03]);
    if(hi&&tail==='horiz')[0.35,0.7].forEach(q=>b81Rib(M,t=>tl(sd*(tlx-tlW/2+tlW*t),tly-tyh+2*tyh*q),0,1,3,0.006,0.008,'#6a0e0a','lens'));});
  if(hi&&tiny&&k==='bubble')for(let q=0;q<5;q++){b81Rib(M,t=>tl(-0.3+0.6*t,yt(z0+0.04)-0.05-q*0.026),0,1,4,0.01,0.004,'#101011','matte');}
  if(hi||S.num)b81Plate(M,tl,-0.22,0.22,C0.bY+0.1,C0.bY+0.17,{num:S.num});
  if(hi&&C0.hatch){// пятая дверь: шов по бокам и низу стекла
    [-1,1].forEach(sd=>b81Rib(M,t=>tl(sd*(H*0.72),0.52+(tly-0.52+0.28)*t),0,1,5,0.005,0.002,'#1c2430','matte'));b81Rib(M,t=>tl(-H*0.72+2*H*0.72*t,0.52),0,1,8,0.005,0.002,'#1c2430','matte');}
  if(hi&&big)b81Rib(M,t=>tl(-H*0.7+2*H*0.7*t,C0.bY+0.3),0,1,8,0.016,0.006,chrome,'chrome',{h:0.008});
  // выхлопная труба
  if(hi)b81Rev(M,[0.3*H,C0.bY-0.06,z0+0.04],[0,0,-1],[[0.03,0],[0.034,0.1],[0.026,0.11],[0.0,0.09]],hi?10:5,'#c8ccd0','chrome');M.exh=[[0.3*H,C0.bY-0.06,z0]];
  // ---- салон: пол, сиденья, панель, руль, рычаги, водитель ----
  const fy=C0.fy,xd=(C0.xd||H*0.47),dashZ=zWb-C0.dash,sy=C0.seat+vs(17,-0.02,0.02,0),sz=dashZ-0.6,ds=tiny?0.38:0.46;
  mFace(M,[[-H*0.88,fy,zRb],[H*0.88,fy,zRb],[H*0.88,fy,zWb],[-H*0.88,fy,zWb]],late?'#2a2826':'#3a3330','cloth',[0,fy-1,0]);
  const sw=tiny?0.2:0.22;
  [-1,1].forEach(sd=>{X.seat(sd*xd,sz,sy,sw,ds,0.5,{col:late?'#4a4640':'#8a7460'});b81Pleats(M,sd*xd-sw+0.02,sd*xd+sw-0.02,sy+0.002,sz-ds+0.02,sz-0.02,5,late?'#38342e':'#6f5c4a');});
  const rz=Math.max(zRb+0.55,sz-ds-0.3);X.seat(0,rz,sy,H*0.66,0.42,0.46,{col:late?'#4a4640':'#8a7460'});
  const ytop=belt+0.08,ybot=belt-0.18;
  if(late)b81Dash70(M,X,{x:xd,zf:dashZ,ytop,ybot,hw:H*0.9,fy,col:'#1a1a1c'});else b81Dash50(M,X,{x:xd,zf:dashZ,ytop,ybot,hw:H*0.9,col,trim:'#4a3c30'});
  const era=late?1973:1955;b81Steer(M,xd,ytop-0.03,dashZ-0.26,C0.drvR,0.62,era);b81Column(M,{x:xd,y:ytop-0.08,z:dashZ-0.2,era,fy,zp:dashZ+0.18});
  if(!tiny)b81Inside(M,{x:xd,fy,zDash:dashZ,zHead:zWt-0.05,yHead:yR0-0.05,mini:1});   // у кея и микролитражки козырьки шире крыши и торчали над стеклом
  X.drvF(xd,sy+0.03,sz-ds*0.55,dashZ-0.24,ytop-0.03);b81Legs(X,xd,sy+0.03,sz-ds*0.55,dashZ+0.2,fy+0.04,late?'#2a2e36':'#3a3a42');
  M.eye=[xd,sy+0.82,sz-ds*0.55+0.06];
  return {len:[z0-(bumpT==='none'?0:0.13),z1+(bumpT==='none'?0:0.12)],track:C0.trk};}

['hatch65','hatch74','kei','bubble','sclass'].forEach(k=>{B81_KINDS[k]=b81Lite(X=>eu60(X,k));});
