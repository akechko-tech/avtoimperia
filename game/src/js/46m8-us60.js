/* ===== 0.81 · 3D (81.6), партия 4: американские кузова 1960–1979 на уровне образца («us60») =====
   Виды (ключи реестра B81_PICK):
     us60c — компакт b70 (все годы): четырёхдверный седан с «ступенькой» багажника, скромные формы, высокий потолок;
     us60p — «пони-кар» b71 (все годы): длинный капот, короткая корма, двухдверный фастбэк (у легенд — и ступенька), бортовой заборник;
     us60h — хардтоп b33 с 1960 года: длинный низкий кузов без средней стойки, широкая решётка, плавнички шестидесятых или «формальная» крыша семидесятых;
     us60r — спортивный родстер b35 с 1960 года: открытая кабина, низкое стекло, чехол сложенного верха, дуга безопасности у семидесятых.
   Эпохи: A — 1960–1969 (хром, круглые фары, щиток b81Dash50), B — 1970–1979 (чёрная отделка, прямоугольные фары, ударные бамперы, щиток b81Dash70), C — 1980+ (бамперы в цвет кузова).
   Облик общий для класса и эпохи, без копии конкретной модели и без эмблем. Размеры — как у прежнего строителя (46j-work80.js, 46h-work60.js).
   У легенды (S.lg): черты из legendTraits и разброс b81Var — решётка, фары, капот и заборники, линия крыши и задней стойки, винил-крыша, фонари, молдинг, бамперы, колёса, плавники. */

B81_PICK.push(S=>{if(!S||typeof S.y!=='number'||!S.b||S.style==='moto'||/^gp|^carriage/.test(S.style||''))return '';
  if(S.style==='sport'&&S.mq&&S.y>=1950)return '';           // прототип в гонке на выносливость — не наш
  if(S.b==='b70')return 'us60c';
  if(S.b==='b71')return 'us60p';
  if(S.y>=1960&&S.b==='b33')return 'us60h';
  if(S.y>=1960&&S.b==='b35')return 'us60r';
  return '';});

const us6ss=b81ss,us6g=(x,m,s)=>Math.exp(-Math.pow((x-m)/s,2));
const us6lum=c=>{const n=parseInt((c||'#808080').slice(1),16);return (0.3*(n>>16)+0.59*(n>>8&255)+0.11*(n&255))/255;};
const us6hash=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);};
// черты легенды из паспорта — только сверенные по источникам (ok:1)
function us6T(S){const t=typeof legendTraits==='function'&&S.lg?legendTraits(S.lg):null;return t&&t.ok?t:{};}
// колесо: на простом уровне — лёгкое (как у closed30)
function us6W(X,cx,r,cz,tw,st,sty,o){if(X.hi||typeof c30WheelLo!=='function')return b81Wheel(X,cx,r,cz,r,tw,st,sty,o);c30WheelLo(X.M,cx,r,cz,tw,st,(o&&o.discC)||'#cfd3d8');}
function us6Park(M,p,n,r,c,l){MTAG.l=l;b81Rev(M,p,n,[[r,0],[r*0.6,0.02],[0.001,0.03]],MLOD?10:6,c||'#e8b45a','lens');MTAG.l=0;}
// прямоугольная фара или фонарь на носу/корме: рамка и стекло, f(x,y) — точка на поверхности
function us6Rect(M,f,x0,x1,y0,y1,frame,lens,l,fm){b81Patch(M,f,x0-0.012,x1+0.012,y0-0.012,y1+0.012,8,3,0.008,frame,fm||'matte');b81Patch(M,f,x0,x1,y0,y1,8,3,0.021,lens,'lens',{l});}

// числа по классу и эпохе (см. шапку); z0/z1 — корма и нос, W — полуширина, dk — верх багажника, hd — капот у лобового, ns — нос, rf — крыша, ym — линия плеча
function us6D(cls,e){let D;
  if(cls==='compact')D={z0:-2.46,z1:2.42,wb:2.75,r:0.33,t:0.71,W:0.88,tw:0.15,dk:0.9,hd:0.86,ns:0.8,rf:1.45,ym:0.66,zWb:0.98,zWt:0.5,zRt:-0.82,zRb:-1.32,zB:[-0.15],rear:'notch',qRear:0.3,fe:0.04,doors:4,gr:'wide'};
  else if(cls==='pony')D={z0:-2.33,z1:2.57,wb:2.74,r:0.34,t:0.715,W:0.86,tw:0.16,dk:0.93,hd:0.93,ns:0.8,rf:1.31,ym:0.68,zWb:0.74,zWt:0.26,zRt:-0.9,zRb:-1.62,zB:[],rear:'fast',qRear:0.85,fe:0.05,doors:2,gr:'mouth'};
  else D={z0:-3.14,z1:2.66,wb:3.1,r:0.34,t:0.71,W:0.93,tw:0.18,dk:0.96,hd:0.94,ns:0.88,rf:1.36,ym:0.7,zWb:1.15,zWt:0.62,zRt:-1.15,zRb:-1.95,zB:[],rear:'fast',qRear:0.8,fe:0.02,doors:2,gr:'wide'};
  if(e!=='A'){if(cls==='compact'){D.dk=0.93;D.hd=0.87;D.ns=0.78;D.rf=1.43;D.ym=0.68;D.zWb=1.0;D.zRt=-0.84;D.zRb=-1.34;D.fe=0.02;D.gr='slot';}
    else if(cls==='pony'){D.dk=0.96;D.hd=0.95;D.ns=0.82;D.rf=1.3;D.z0=-2.4;D.z1=2.55;D.zWb=0.72;D.fe=0.04;D.gr='mouth';}
    else{D.rear='notch';D.zRt=-1.25;D.zRb=-1.9;D.hd=0.97;D.ns=0.92;D.rf=1.34;D.z0=-3.1;D.dk=0.97;D.qRear=0.3;D.fe=0;D.gr='wide';}}
  D.cls=cls;D.e=e;D.zF=D.wb/2;D.zR=-D.wb/2;D.fy=0.3;return D;}

function us6Closed(X,cls){const {M,S,hi}=X,y=S.y,e=y<1970?'A':y<1980?'B':'C',D=us6D(cls,e),LV=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>LV?LV.span(i,a,c):d,vp=(i,A,d)=>LV?LV.pick(i,A):d,
  T=us6T(S),col=S.color||'#4d6b86',chrome='#d6dadf',blk='#18191b',old=e==='A',VS=typeof w80Vis==='function'?w80Vis(S):{},bs=S.lg?'':String(S.bs||''),bk=bs.split('+')[0];
  if(VS.wide)D.tw*=1.3;
  // — разброс легенды: габариты, капот, крыша, корма —
  if(LV){const k=D.W/0.9;D.wb+=vs(1,-0.09,0.11,0)*k;D.zF=D.wb/2;D.zR=-D.zF;D.z1+=vs(2,-0.08,0.1,0);D.z0-=vs(3,-0.08,0.1,0);D.r+=vs(4,-0.008,0.01,0);D.W+=vs(5,-0.02,0.025,0);D.t+=vs(6,-0.012,0.015,0);D.tw+=vs(7,-0.01,0.015,0);
    D.rf+=vs(8,-0.045,0.04,0);D.hd+=vs(9,-0.03,0.035,0);D.ns+=vs(10,-0.04,0.04,0);D.ym+=vs(11,-0.02,0.02,0);D.dk+=vs(12,-0.03,0.04,0);
    D.zWb+=vs(13,-0.08,0.09,0);D.zWt+=vs(13,-0.08,0.09,0)+vs(14,-0.05,0.05,0);D.zRt+=vs(15,-0.12,0.12,0);D.zRb+=vs(16,-0.08,0.1,0);
    if(T.r==='notch'&&cls!=='compact'){D.rear='notch';D.zRb=Math.max(D.zRb,D.zRt-0.62);D.qRear=0.3;}else if(T.r==='fast'&&cls!=='compact'){D.rear='fast';D.zRb=Math.min(D.zRb,D.zRt-0.7);D.qRear=0.8;}else if(cls==='pony'&&!T.r&&LV.r(17)<0.25){D.rear='notch';D.zRb=-1.3;D.zRt=-0.85;D.qRear=0.3;}
    if(T.d==='4'&&cls!=='compact')D.doors=4;else if(T.d==='2'&&cls==='compact'){D.doors=2;D.zB=[];D.zRb-=0.1;}}
  const {z0,z1,wb,r,t,W,tw,zF,zR,dk,hd,ns,rf,ym,zWb,zWt,zRt,zRb}=D,R=W/0.92,small=false,ho=Math.max(0.1,ns-0.1),
    vinyl=cls!=='compact'&&e!=='A'&&(T.r==='hardtop'||(LV?LV.r(18)<0.5:cls==='hard'))?1:0,lightCol=us6lum(col)>0.72,
    two=T.t2==='0'?0:T.t2==='1'?1:LV?(LV.r(20)<(old?0.18:0.1)?1:0):(old&&cls==='hard'&&y>=1962?1:0),tone2=lightCol?'#3b3f48':'#ecebe4',
    roofC=vinyl?(lightCol?'#2c2e33':'#1d1c1b'):two?tone2:bs.includes('+r')?shade(col,0.6):col,
    hasFin=T.fi==='none'?0:T.fi==='large'?0.1:T.fi==='small'?0.05:LV&&old&&cls!=='pony'?vs(21,0,0.1,0):(old&&cls==='hard'&&y<1966?0.05:0);
  X.setWt(old?'disc':'alloy');
  const rkR=cls==='pony'||cls==='hard'||e!=='A';
  const yt00=b81Mono([[z0,dk-0.24],[z0+0.07,dk-0.1],[z0+0.3,dk],[zRb+0.2,dk+0.02],[zWb-0.2,hd],[z1-0.6,hd-0.03],[z1-0.12,ns],[z1,ns-0.22]]),
    blt=cls==='compact'?0.24:0,blw=z=>blt*us6ss(zRb-0.25,zRb+0.5,z)*(1-us6ss(zWb-0.45,zWb+0.2,z)),yt=z=>yt00(z)+blw(z);   // подоконная линия выше (замечание автора 81.6): плечо и верх боковины в зоне салона приподняты
  const waist=cls==='compact'?0.01:e==='A'?0.015:0.03;
  const hwP=[[z0,0],[z0+0.006,0.45*W],[z0+0.04,0.7*W],[z0+0.16,0.9*W],[z0+0.8,0.97*W],[zR-0.1,W*0.99],[(zR+zF)/2,W*(1-waist)],[zF-0.5,W*0.99],[zF,W],[z1-0.5*R,W*0.97],[z1-0.18*R,W*0.87],[z1-0.06,W*0.67],[z1-0.015,W*0.42],[z1,0]];
  const ys0=0.3,zCr=(zRt+zWt)/2;
  const zdH=zWb-0.36-(cls==='pony'?0.78:0.88),S0=hi?0.62:0.6,Sh=b81Shell(M,{z0,z1,col,N:14,n:cls==='compact'?3.8:4.2,tuck:0.12,sL:hi?0.42:0.4,endK0:1.5,endK1:1.4,
    peak:(z,xr)=>{let p=0;
      if(D.fe)p+=D.fe*us6ss(zF-0.75,zF-0.3,z)*(1-us6ss(z1-0.45,z1-0.12,z))*us6g(xr,0.82,0.15)+D.fe*(cls==='pony'?1.4:0.8)*us6ss(zR-0.9,zR-0.45,z)*(1-us6ss(zR+0.35,zR+0.8,z))*us6g(xr,0.84,0.14);
      if(hasFin)p+=hasFin*us6ss(zR-0.1,z0+0.55,z)*us6g(xr,0.86,0.1);
      return p;},
    hw:b81Mono(hwP.slice().sort((a,b)=>a[0]-b[0]).filter((p,i,a)=>i===0||p[0]-a[i-1][0]>0.004)),
    ys:b81Mono([[z0,ys0+0.2],[z0+0.12,ys0+0.06],[z0+0.6,ys0],[z1-0.6,ys0],[z1-0.12,ys0+0.06],[z1,ys0+0.14]]),
    ym:z=>ym+0.03*us6ss(z0,z0+0.8,z)+blw(z),yt,
    arches:hi?[[zF,r,r+0.06],[zR,r,r+0.05]]:[],cut:{z0:zRb,z1:zWb,s:S0},extraZ:hi?[zRt,zWt,zRb+0.2,zWb+0.04,zCr,zdH,zdH+0.04].concat(D.zB):[zRt,zWt],bulk:[[zWb,'#2c2826',-1],[zRb,'#2c2826',1]],
    inner:hi?{z0:zRb+0.03,z1:zWb-0.03,c:'#5a4c42'}:undefined,floor:{xin:W*0.6},
    cls:(z,s,sd)=>(two&&old&&cls==='hard'&&z<zWb-0.5&&z>z0+0.25&&s>0.16&&s<0.4)?{c:tone2,m:'paint'}:null});
  const yR=b81Mono([[zRb-0.02,rf-0.13],[zRt,rf-0.04],[zCr,rf],[zWt,rf-0.03],[zWb+0.02,rf-0.15]]),fcol=old?chrome:'#1c1c1f',fmat=old?'chrome':'matte';
  const Hs=b81House(M,Sh,{s0:S0,zRb,zRt,zWt,zWb,yR,tum:cls==='compact'?0.87:0.9,ru:2.6,uS:0.55,rc:old?0.16:0.11,bow:0.03,rear:D.rear,qRear:D.qRear,
    zB:hi?D.zB:[],col,roof:roofC,frame:fcol,belt:fcol,beltM:fmat,bpil:col,cpil:vinyl?roofC:two?roofC:col,drip:old?chrome:'#2a2b2d',lin:'#cfc6b6',glass:old?'#5e7078':'#52666e',frontPow:cls==='compact'?0.85:0.7,rearPow:D.rear==='fast'?1.3:1});
  // колёса
  const wsty=T.w==='wire'||T.w==='spoke'?'wire':T.w==='alloy'?'alloy':T.w?'disc':LV?vp(22,old?['disc','disc','disc','wire']:['disc','alloy','alloy','wire'],'disc'):(old?'disc':(cls==='compact'?'disc':'alloy')),
    ww=old&&(LV?LV.r(23)<0.55:cls!=='pony')?1:0;
  [-1,1].forEach(sd=>{us6W(X,sd*t,r,zF,tw,true,wsty,{ww,discC:col});us6W(X,sd*t,r,zR,tw+0.01,false,wsty,{ww,discC:col});});
  const nose=(x,y2)=>Sh.end(x,y2,true),tail=(x,y2)=>Sh.end(x,y2,false),gC=old?(T.c==='low'?col:chrome):(T.c==='high'||(LV&&LV.r(24)<0.3)?chrome:blk),gM=gC===chrome?'chrome':gC===col?'paint':'matte';
  let g=VS.rear&&!S.lg?'slot':T.g==='none'||T.g==='slot'?'slot':T.g&&T.g!=='louvres'?T.g:bk&&{bars:'wide',mesh:'mesh',split:'split',shield:'oval',slot:'slot'}[bk]?{bars:'wide',mesh:'mesh',split:'split',shield:'oval',slot:'slot'}[bk]:LV&&hi?LV.pick(25,cls==='pony'?['mouth','mouth','oval','mesh','split']:cls==='hard'?['wide','mesh','wide','split','tall']:['wide','mesh','oval','tall','wide','split']):D.gr;
  if(g==='horseshoe'||g==='round')g='oval';
  /* — решётка — */
  const rb=(f,w,l,h,n)=>b81Rib(M,f,0,1,n||4,w,l,gC,gM,{h});
  const gw=vs(30,-0.06,0.1,0),gy=vs(31,-0.04,0.05,0);
  if(g==='tall'||g==='split'){const tw2=0.26+gw*0.7+(cls==='hard'?0.08:0),yb=ns-0.38+gy,yt2=ns-0.04+gy;b81Patch(M,nose,-tw2,tw2,yb,yt2,hi?6:2,3,0.005,'#121314','matte');
    if(hi){[-1,1].forEach(sd=>rb(q=>nose(sd*tw2,yb+(yt2-yb)*q),0.024,0.008,0.014,6));[yb,yt2].forEach(yy=>rb(q=>nose(-tw2+2*tw2*q,yy),0.024,0.008,0.014,8));
      const nbr=vp(33,[6,8,10,12],8);for(let k=1;k<nbr;k++){const x=-tw2+2*tw2*k/nbr;rb(q=>nose(x,yb+0.02+(yt2-yb-0.04)*q),0.011,0.01,0.007);}
      if(g==='split')rb(q=>nose(0,yb+(yt2-yb)*q),0.04,0.012,0.016);}}
  else if(g==='slot'){const sw=0.52+gw+(cls==='hard'?0.1:0);b81Patch(M,nose,-sw,sw,ns-0.3+gy,ns-0.2+gy,hi?8:2,2,0.004,'#121314','matte');if(hi){[ns-0.3,ns-0.2].forEach(yy=>rb(q=>nose(-sw+2*sw*q,yy+gy),0.014,0.006,0.008,8));}}
  else if(g==='oval'){const ox=0.46+gw*0.8,oy=0.12+gy*0.5,cy=ns-0.26+gy,ov=q=>{const a=q*Math.PI*2;return nose(ox*Math.cos(a),cy+oy*Math.sin(a));};
    b81Patch(M,nose,-ox*0.96,ox*0.96,cy-oy*0.9,cy+oy*0.9,hi?8:2,2,0.004,'#121314','matte');if(hi){b81Rib(M,ov,0,1,26,0.026,0.01,gC,gM,{h:0.012});[-0.4,0,0.4].forEach(k=>rb(q=>nose(-ox*0.9+ox*1.8*q,cy+oy*k),0.01,0.009,0.005,10));}}
  else{const wide=g==='mouth'||cls==='hard',hw2=Math.min(0.76*W,(g==='mouth'?0.74*W:wide?0.8*W:0.68*W)+gw),y0=(wide?ns-0.4:ns-0.34)+gy*0.6,y1=(wide?ns-0.14:ns-0.16)+gy;
    b81Patch(M,nose,-hw2,hw2,y0,y1,hi?12:3,2,0.004,'#121314','matte');
    if(hi){[y0,y1].forEach(yy=>rb(q=>nose(-hw2+2*hw2*q,yy),0.026,0.008,0.012,14));[-1,1].forEach(sd=>rb(q=>nose(sd*hw2,y0+(y1-y0)*q),0.026,0.008,0.012));
      if(g==='mesh'||g==='mouth'){const nm=vp(37,[8,10,12,15],12);for(let k=1;k<nm;k++){const x=-hw2+2*hw2*k/nm;rb(q=>nose(x,y0+0.01+(y1-y0-0.02)*q),0.009,0.009,0.005);}if(g==='mouth')rb(q=>nose(-hw2+2*hw2*q,(y0+y1)/2),0.02,0.009,0.01,14);}
      else{const nh=vp(34,[2,3,4],3);for(let k=1;k<=nh;k++)rb(q=>nose(-hw2+2*hw2*q,y0+(y1-y0)*k/(nh+1)),0.013,0.01,0.006,14);}}}
  /* — фары: круглые в «брови» крыла, две пары, прямоугольные, закрытые — */
  const lt=T.l==='4round'||T.l==='4rect'?'quad':T.l==='2rect'?'rect':T.l==='1round'||T.l==='2round'?'round':T.l==='covered'||T.l==='popup'?'hidden':T.l==='infender'?'round':
    LV?vp(40,old?(cls==='hard'?['round','round','quad','quad','rect']:['round','round','round','quad','hidden']):['rect','rect','round','quad','hidden'],'round'):(old?(cls==='hard'&&y>=1963?'quad':'round'):'rect'),
    lk=vs(38,0.85,1.2,1),lyo=vs(39,-0.04,0.05,0),lampY=Math.min(ns-0.06,ns-0.12+lyo),hx0=(cls==='hard'?0.82:cls==='pony'?0.7:0.72)+vs(41,-0.05,0.06,0),hx=lt==='rect'||lt==='hidden'?b81RX(Sh,hx0,0.16,lampY):lt==='quad'?b81RX(Sh,hx0,0.12,lampY):Math.abs(b81Front(Sh,hx0,lampY)[2]),lampR=(cls==='compact'?0.09:0.095)*lk;
  [-1,1].forEach(sd=>{
    if(lt==='round'){let [p,n]=nose(sd*hx,lampY);n=b81Fwd(n);if(hi)b81Head50(M,p,n,col,lampR);else us6Park(M,b81add(p,n,0.02),n,lampR,'#f2ecd8',2);}
    else if(lt==='quad'){[0,1].forEach(k=>{const [p,n0]=nose(sd*(hx+0.12-k*0.22),lampY-0.01),n=b81Fwd(n0);if(hi)b81Lamp(M,p,n,lampR*0.72,{rim:old?chrome:'#2a2b2d',rimM:old?'chrome':'paint',l:2});else us6Park(M,b81add(p,n,0.02),n,lampR*0.7,'#f2ecd8',2);});}
    else if(lt==='rect'){const x0=sd>0?hx-0.14:-hx-0.14+0.0,xa=sd*hx;us6Rect(M,nose,Math.min(xa-0.16,xa+0.16),Math.max(xa-0.16,xa+0.16),lampY-0.05,lampY+0.05,old?chrome:blk,'#eef0ea',2,old?'chrome':'matte');
      if(hi)us6Rect(M,nose,Math.min(xa-0.16,xa+0.16),Math.max(xa-0.16,xa+0.16),lampY-0.14,lampY-0.09,old?chrome:blk,'#e3a23c',0,old?'chrome':'matte');}
    else{b81Patch(M,nose,sd>0?hx-0.17:-hx-0.17+0.0,sd>0?hx+0.17:-hx+0.17,lampY-0.05,lampY+0.05,hi?5:2,1,0.004,col,'paint');if(hi)b81Rib(M,q=>nose(sd*(hx-0.17+0.34*q),lampY),0,1,6,0.004,0.006,'#0e0e0f','matte');b81Patch(M,nose,Math.min(sd*(hx-0.13),sd*(hx+0.13)),Math.max(sd*(hx-0.13),sd*(hx+0.13)),lampY-0.045,lampY-0.03,3,1,0.007,'#59605f','lens',{l:2});}
    if(hi&&lt!=='rect'){const [q,m]=nose(sd*(cls==='compact'?0.5:0.58),ns-0.44);us6Park(M,q,m,0.036,'#e8b45a',0);}});
  /* — бамперы — */
  const bu=T.bu==='blade'||T.bu==='wrap'||T.bu==='integrated'?T.bu:T.bu==='plastic'?'rubber':T.bu==='overriders'?'chrome':old?'chrome':(y>=1973?'rubber':'blade'),
    bump=front=>{const pts=[],yy=0.4,hx2=Math.min(0.82*W-0.02,Sh.secX(front?z1-0.14:z0+0.14,yy)-0.004),cu=0.14;for(let k=0;k<=(hi?10:3);k++){const x=-hx2+2*hx2*k/(hi?10:3),[p,n]=Sh.end(x,yy,front);pts.push(b81add(p,n,bu==='rubber'?0.1:0.075));}
      const e0=pts[0],e1=pts[pts.length-1],c1=bu==='rubber'?(e==='C'?col:blk):bu==='integrated'?col:chrome,m1=bu==='rubber'||bu==='integrated'?(c1===col?'paint':'matte'):'chrome';
      pts.unshift([e0[0]+0.02,yy,e0[2]+(front?-cu:cu)]);pts.push([e1[0]-0.02,yy,e1[2]+(front?-cu:cu)]);
      const kk=vs(44,0.82,1.28,1)*(T.c==='high'?1.2:T.c==='low'?0.85:1);
      if(bu==='rubber'||bu==='integrated'){b81Tube(M,pts,0.065*kk,c1,m1,hi?8:4);if(hi)b81Tube(M,pts.map(p=>[p[0],p[1]+0.02,p[2]+(front?0.03:-0.03)]),0.03*kk,'#1a1a1c','matte',5);}
      else{b81Tube(M,pts,0.045*kk,c1,m1,hi?6:3);if(hi&&bu!=='wrap')b81Tube(M,pts.map(p=>[p[0],p[1]-0.045*kk,p[2]]),0.03*kk,c1,m1,4);}
      if(hi&&(bu==='chrome'||bu==='blade'&&LV&&LV.r(45)<0.5)&&T.bu!=='wrap')[-1,1].forEach(sd=>{const [p,n]=Sh.end(sd*0.4,yy,front);const c=b81add(p,n,0.1);b81Rev(M,[c[0],c[1]-0.04,c[2]],[0,1,0],[[0.035,-0.02],[0.04,0.06],[0.03,0.14],[0.012,0.17],[0,0.172]],12,chrome,'chrome');});};
  bump(true);bump(false);
  /* — борт: молдинги, двери, ручки, зеркало — */
  const doors=D.doors===4?[zWb-0.03].concat(D.zB.length?D.zB:[zRb+0.35],D.zB.length>1?[]:[zRb+0.05]):[zWb-0.03,Math.max(zRb+0.45,zR+r+0.12)],tr=T.tr||(LV?LV.pick(43,old?['spear','spear','strip','none']:['rub','rub','strip','none']):(old?(cls==='compact'?'strip':'spear'):'rub')),
    sy0=vs(46,-0.05,0.04,0);
  [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd);
    if(hi){
      if(tr==='spear'||tr==='strip')[[z1-0.5,zF+r+0.08],[zF-r-0.08,zR+r+0.07],[zR-r-0.07,z0+0.25]].forEach(([za,zb])=>b81Rib(M,q=>{const z=za+(zb-za)*q,g2=(z1-z)/(z1-z0);return sdz(z,0.6+sy0-(tr==='spear'?0.06*us6ss(0.3,0.9,g2):0));},0,1,10,(tr==='spear'?0.026:0.014)*vs(47,0.7,1.5,1),0.004,chrome,'chrome',{h:0.007}));
      else if(tr==='rub'||tr==='plastic')b81Rib(M,q=>sdz(zF-r-0.08-(wb-2*r-0.16)*q,0.4),0,1,10,0.07,0.003,'#1b1b1d','matte',{h:0.014});
      doors.forEach(zz=>b81Rib(M,q=>sdz(zz,ys0+0.02+q*(Sh.sec(zz,0.62)[1]-ys0-0.04)),0,1,8,cls==='compact'?0.009:0.005,0.002,'#1c2430','matte'));
      [zWb-0.28].concat(D.doors===4?[D.zB.length?D.zB[0]-0.28:zRb+0.4]:[Math.max(zRb+0.62,zR+r+0.3)]).forEach(zz=>{const [p,n]=sdz(zz,ym+blt+0.1);if(old)b81Tube(M,[b81add(p,n,0.012),b81add(b81add(p,n,0.014),[0,0,-1],0.12)],0.011,chrome,'chrome',6);else mRBox(M,p[0]+sd*0.014-0.022,p[1]-0.02,p[2]-0.16,p[0]+sd*0.014+0.022,p[1]+0.02,p[2],0.008,cls==='compact'?chrome:'#26272a',cls==='compact'?'chrome':'matte');});
      if(cls==='pony'){const zs=zR+r+0.08+vs(48,-0.1,0.2,0.05),zl=zs+vs(49,0.35,0.6,0.45);// бортовой заборник перед задним колесом и «жабры» за дверью
        b81Patch(M,(z,yy)=>sdz(z,yy),zl,zs,0.46,0.66,hi?4:1,3,0.006,'#0e0f10','matte');b81Rib(M,q=>sdz(zl+(zs-zl)*q,0.67),0,1,6,0.012,0.008,old?chrome:blk,old?'chrome':'matte',{h:0.006});
        for(let k=0;k<3;k++)b81Rib(M,q=>sdz(zl+(zs-zl)*q,0.5+k*0.05),0,1,4,0.007,0.01,old?chrome:'#2a2b2d',old?'chrome':'matte');}}
    const [mp]=sdz(zWb-0.1,ym+blt+0.28),hp=[mp[0]+sd*0.08,mp[1]+0.07,mp[2]];if(old){b81Tube(M,[mp,hp],0.01,chrome,'chrome');if(hi)b81Rev(M,hp,[0,0,-1],[[0.045,-0.01],[0.05,0.01],[0,0.015]],12,chrome,'chrome');}
    else{b81Tube(M,[mp,[hp[0],hp[1]-0.03,hp[2]]],0.012,'#26272a','paint');mRBox(M,hp[0]-0.01,hp[1]-0.06,hp[2]-0.08,hp[0]+sd*0.1,hp[1]+0.03,hp[2]+0.02,0.012,'#26272a','paint');}});
  /* — капот: швы, заборник, вентиляция; багажник; дворники; рамки — */
  if(hi)[-1,1].forEach(sd=>{b81Rib(M,q=>Sh.top(sd*0.6*W/0.92,zWb+0.08+(z1-zWb-0.2)*q),0,1,7,0.005,0.002,'#1c2430','matte');b81Rib(M,q=>Sh.top(sd*0.58*W/0.92,zRb-0.05-(zRb-z0-0.25)*q),0,1,8,0.005,0.002,'#1c2430','matte');});
  const hood0=T.l==='popup'?'flat':LV?vp(50,cls==='pony'?['scoop','scoop','vents','bulge','flat']:cls==='hard'?['flat','flat','bulge','vents','spear']:['flat','flat','bulge','vents','spear'],'flat'):(cls==='pony'?(e==='B'?'scoop':'bulge'):(old&&cls==='hard'?'spear':'flat'));
  const hood=VS.big&&(hood0==='flat'||hood0==='spear'||hood0==='vents')?(VS.big>1?'scoop':'bulge'):hood0;
  if(hi&&hood==='spear')b81Rib(M,q=>Sh.top(0,zWb+0.1+(z1-zWb-0.5)*q),0,1,10,0.02,0.004,chrome,'chrome',{h:0.008});
  if(hi&&hood==='bulge'){b81Patch(M,(x,z)=>Sh.top(x,z),-0.28,0.28,zWb+0.15,z1-0.5,3,6,0.02,col,'paint');}
  if(hi&&hood==='scoop'){const zS=zWb+0.35+vs(51,0,0.25,0.1);b81Patch(M,(x,z)=>Sh.top(x,z),-0.26,0.26,zS,zS+0.55,3,4,0.025,col,'paint');b81Patch(M,(x,z)=>Sh.top(x,z),-0.2,0.2,zS+0.5,zS+0.56,2,1,0.034,'#0c0c0d','matte');}
  if(hi&&hood==='vents'){const nv=vp(52,[3,4,5],4);[-1,1].forEach(sd=>{for(let k=0;k<nv;k++){const z=zWb+0.35+k*0.08;b81Patch(M,(x,z2)=>Sh.top(x,z2),sd>0?0.18:-0.42,sd>0?0.42:-0.18,z,z+0.035,3,1,0.006,'#101011','matte');}});}
  if(hi&&bs.includes('+s'))[-1,1].forEach(sd=>b81Rib(M,q=>Sh.side(zF-r-0.08-(wb-2*r-0.16)*q,0.52,sd),0,1,10,0.05,0.003,shade(col,-0.45),'paint'));
  if(hi&&VS.rear&&!S.lg)for(let k=0;k<5;k++)b81Patch(M,(x,z)=>Sh.top(x,z),-0.4,0.4,z0+0.4+k*0.07,z0+0.43+k*0.07,3,1,0.004,'#101011','matte');
  if(hi&&VS.big)[-1,1].forEach(sd=>b81Rev(M,[sd*0.45,0.28,z0+0.05],[0,0,-1],[[0.034,0],[0.038,0.14],[0.03,0.15],[0,0.12]],10,'#c8ccd0','chrome'));
  b81Wipers(M,Hs,zWb-0.06,'#2a2b2e');
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.55,rear:D.rear==='notch'?'notch':'fast'},old?undefined:{col:'#141416',mat:'paint',r:0.007});
  if(vinyl&&hi){// складка винил-крыши: шов по заднему оконному краю
    [-1,1].forEach(sd=>b81Rib(M,q=>Hs.at(zRb+0.1+(zRt-zRb)*0.2*q,0.58,sd),0,1,6,0.01,0.004,chrome,'chrome',{h:0.004}));}
  /* — корма: фонари, панель, номера — */
  const tk=T.tl==='round'?'round':T.tl==='vert'?'vert':T.tl==='horiz'||T.tl==='band'?'bar':T.tl==='small'?'rect':LV?vp(53,cls==='pony'?['vert','vert','bar','round','rect']:old?['round','rect','vert','bar']:['rect','bar','vert','rect'],'rect'):(cls==='pony'?'vert':old&&cls==='compact'?'round':'rect'),
    tyc=dk-0.26+vs(54,-0.02,0.03,0);
  if(!old||tk==='bar'){const pw=(tk==='bar'?0.9:0.8)*W/0.92,pyb=dk-0.46,pyt=dk-0.12;if(tk==='bar'&&hi)b81Patch(M,tail,-pw,pw,pyb,pyt,hi?10:3,2,0.003,blk,'matte');}
  [-1,1].forEach(sd=>{MTAG.l=1;
    if(tk==='round'){const [p,n]=tail(sd*0.68*W/0.92,tyc);if(hi)b81Lamp(M,p,n,0.07,{lens:'#b3140c',rim:chrome,l:1});else us6Park(M,b81add(p,n,0.01),n,0.07,'#b3140c',1);
      }
    else if(tk==='vert'){const ns2=vp(55,[2,3,3,4],3),x0=0.5*W/0.92,x1=0.86*W/0.92;for(let k=0;k<ns2;k++){const xa=x0+(x1-x0)*k/ns2,xb=xa+(x1-x0)/ns2-0.025;b81Patch(M,tail,sd>0?xa:-xb,sd>0?xb:-xa,tyc-0.12,tyc+0.1,2,3,0.006,'#b3140c','lens',{l:1});}}
    else if(tk==='bar'){b81Patch(M,tail,sd>0?0.1:-0.88*W/0.92,sd>0?0.88*W/0.92:-0.1,tyc-0.07,tyc+0.07,hi?8:3,2,0.007,'#b3140c','lens',{l:1});}
    else b81Patch(M,tail,(sd>0?0.5:-0.88)*W/0.92,(sd>0?0.88:-0.5)*W/0.92,tyc-0.07,tyc+0.07,3,2,0.006,'#b3140c','lens',{l:1});MTAG.l=0;
    M.lamps.push([sd*0.7*W/0.92,tyc,z0+0.04]);
    if(hi&&old)b81Rib(M,q=>tail((sd*0.5+sd*0.34*q)*W/0.92,tyc-0.11),0,1,3,0.012,0.006,chrome,'chrome');
    if(hi&&LV&&LV.r(56)<0.4&&e!=='C')b81Rev(M,[sd*0.5,0.3,z0+0.03],[0,0,-1],[[0.034,0],[0.038,0.14],[0.03,0.15],[0.0,0.12]],10,'#c8ccd0','chrome');});
  b81Plate(M,tail,-0.26,0.26,tk==='bar'?0.44:0.5,tk==='bar'?0.52:0.62,{num:S.num});b81Plate(M,nose,-0.26,0.26,0.3,0.38,{num:S.num});
  if(hi&&cls==='hard'&&old&&hasFin>=0.05)[-1,1].forEach(sd=>b81Rib(M,q=>Sh.top(sd*0.86*W/0.92*0.99,z0+0.55+(zR-0.2-z0-0.55)*q),0,1,8,0.008,0.004,chrome,'chrome'));
  /* — салон — */
  const fy=D.fy,hw=W*0.91,seatY=cls==='pony'?0.34:cls==='hard'?0.35:old?0.42:0.4,zf=zWb-0.36,xd=hw*0.48,sc=['#8a7460','#7a2f2a','#2e3a30','#6a6e76','#2f3440'][us6hash(S.key||col)%5],sc2=shade(sc,-0.15),bench=cls==='compact'||(cls==='hard'&&old);
  {const fw=Math.min(hw-0.02,t-0.16);mFace(M,[[-fw,fy,zRb],[fw,fy,zRb],[fw,fy,zWb+0.02],[-fw,fy,zWb+0.02]],'#2c2926','cloth',[0,fy-1,0]);}
  const sO=cls==='pony'?0.5:0.6;
  if(bench){X.seat(0,zf-sO,seatY,0.74,0.45,0.5,{col:sc});b81Pleats(M,-0.72,0.72,seatY+0.005,zf-sO-0.44,zf-sO-0.02,5,sc2);}
  else{[-1,1].forEach(sd=>X.seat(sd*0.27,zf-sO,seatY,0.23,0.43,0.5,{bucket:1,col:sc}));b81Pleats(M,xd-0.21,xd+0.21,seatY+0.005,zf-sO-0.4,zf-sO-0.02,5,sc2);}
  if(hi&&D.zRb<zf-1.3&&(cls!=='pony'||D.doors===2))X.seat(0,zf-1.4,seatY+0.02,t-0.24,0.45,0.42,{col:sc});
  if(old)b81Dash50(M,X,{x:xd,zf,ytop:hd,ybot:hd-0.26,hw,col:shade(col,-0.05),trim:'#4a3c34'});else b81Dash70(M,X,{x:xd,zf,ytop:hd,ybot:hd-0.26,hw,fy,col:'#1a1a1c'});
  b81Steer(M,xd,hd-0.02,zf-0.26,0.2,0.62,old?1960:1975);b81Column(M,{x:xd,y:hd-0.07,z:zf-0.2,era:old?1960:1975,fy,zp:zf+0.18});b81Inside(M,{x:xd,fy,zDash:zf,zHead:zRt+0.3,yHead:rf-0.05,mini:1});
  const zd=zf-(cls==='pony'?0.78:0.88);if(cls==='pony')b81Sit(X,xd,seatY,zd,zf-0.24,hd-0.02,0.93,0.12,{zF:zf+0.2,yF:fy+0.02,c:'#3a3a42'});else{X.drvF(xd,seatY,zd,zf-0.24,hd-0.02);b81Legs(X,xd,seatY,zd,zf+0.2,fy+0.02,'#3a3a42');}M.eye=[xd,seatY+(cls==='pony'?0.74:0.83),zd+0.05];M.eyeDown=0.35;M.exh=[[-hw*0.45,0.3,z0+0.1]];return {len:[z0,z1],track:t*2};}

/* ---------- спортивный родстер b35, 1960+: низкий открытый, дуга безопасности и чёрные бамперы у семидесятых ---------- */
function us6Road(X){const {M,S,hi}=X,y=S.y,e=y<1970?'A':y<1980?'B':'C',old=e==='A',VS=typeof w80Vis==='function'?w80Vis(S):{},bs=S.lg?'':String(S.bs||''),bk=bs.split('+')[0],twF=VS.wide?1.3:1,LV=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>LV?LV.span(i,a,c):d,vp=(i,A,d)=>LV?LV.pick(i,A):d,
  T=us6T(S),col=S.color||'#8e2a24',chrome='#d6dadf',blk='#18191b',
  wb=2.6+vs(1,-0.1,0.12,0),zF=wb/2,zR=-zF,r=0.34+vs(2,-0.01,0.012,0),t=0.65+vs(3,-0.02,0.025,0),z0=-2.16-vs(4,-0.06,0.1,0),z1=2.21+vs(5,-0.08,0.1,0),W=0.73+vs(6,-0.02,0.03,0),
  zc0=-0.84+vs(7,-0.08,0.08,0),zc1=0.28+vs(8,-0.06,0.08,0),dk=0.84+vs(9,-0.03,0.04,0)-(old?0:0.02),hdh=0.9+vs(10,-0.04,0.05,0),nsh=0.6+vs(11,-0.04,0.05,0);
  const wireR=T.w==='wire'||T.w==='spoke'||(!T.w&&(S.wheel==='wire'||(LV&&LV.r(25)<0.4)||(!LV&&old&&S.wheel==='wire'))),alloyR=!wireR&&(T.w==='alloy'||(!T.w&&!old&&(LV?LV.r(26)<0.6:true)));
  X.setWt(wireR?'wire':alloyR?'alloy':'disc');
  const yt=b81Mono([[z0,dk-0.2],[z0+0.1,dk-0.04],[z0+0.45,dk+0.02],[-0.8,dk+0.04],[zc1+0.1,hdh],[1.0,hdh-0.01],[1.7,hdh-0.07],[z1-0.15,nsh+0.18],[z1,nsh]]);
  const cs=hi?0.55:0.6,Sh=b81Shell(M,{z0,z1,col,N:16,n:3.4,tuck:0.12,sL:hi?0.34:0.4,endK0:1.5,endK1:1.4,
    peak:(z,xr)=>(old?0.055:0.03)*us6ss(zF-0.7,zF-0.25,z)*(1-us6ss(z1-0.5,z1-0.15,z))*us6g(xr,0.8,0.17)+(old?0.07:0.04)*us6g(xr,0.82,0.16)*us6ss(zR-0.8,zR-0.4,z)*(1-us6ss(zR+0.3,zR+0.75,z)),
    hw:b81Mono([[z0,0],[z0+0.006,0.4],[z0+0.04,0.62],[z0+0.2,W-0.04],[-1.3,W],[-0.2,W-0.01],[0.8,W+0.01],[1.6,W-0.02],[z1-0.3,W-0.08],[z1-0.1,W-0.2],[z1-0.03,0.4],[z1,0]]),
    ys:b81Mono([[z0,0.5],[z0+0.12,0.34],[-1.7,0.27],[1.7,0.27],[z1-0.12,0.32],[z1,0.4]]),ym:z=>dk-0.15+0.02*us6ss(z0,z0+0.8,z),yt,
    arches:hi?[[zF,r,r+0.06],[zR,r,r+0.06]]:[],cut:{z0:zc0,z1:zc1,s:cs},extraZ:hi?[zc1+0.02,0.6,-0.4]:[zc1+0.02],bulk:[[zc1,'#2a2420',-1],[zc0,'#4a3021',1]],inner:{z0:zc0,z1:zc1,c:'#5a4030'},floor:{xin:0.45}});
  const wsty=wireR?'wire':alloyR?'alloy':'disc';
  [-1,1].forEach(sd=>{us6W(X,sd*t,r,zF,0.17*twF,true,wsty,{ww:old?1:0,discC:col});us6W(X,sd*t,r,zR,0.18*twF,false,wsty,{ww:old?1:0,discC:col});});
  const nose=(x,yy)=>Sh.end(x,yy,true),tail=(x,yy)=>Sh.end(x,yy,false);
  // решётка: низкая «пасть»; фары: круглые в крыльях, выдвижные (закрытые щитком) или прямоугольные
  const gy0=0.36+vs(12,-0.03,0.04,0),gy1=gy0+0.2+vs(13,-0.03,0.05,0),gw=0.34+vs(14,-0.05,0.08,0),gk=VS.rear&&!S.lg?'slot':bk&&{bars:'mesh',mesh:'mesh',split:'tall',shield:'oval',slot:'slot'}[bk]?{bars:'mesh',mesh:'mesh',split:'tall',shield:'oval',slot:'slot'}[bk]:T.g==='none'?'slot':T.g==='oval'||T.g==='round'?'oval':T.g==='mesh'?'mesh':T.g==='tall'?'tall':LV?LV.pick(15,['oval','slot','mesh','oval','tall']):(old?'oval':'slot');
  if(gk==='oval')b81Oval(M,nose,0,(gy0+gy1)/2,gw+0.015,(gy1-gy0)/2,0.006,'#121314','matte');else b81Patch(M,nose,-gw,gw,gy0,gy1,hi?18:3,hi?6:3,0.006,'#121314','matte');
  const gC=old||(LV&&LV.r(27)<0.4)?chrome:blk,gM=gC===chrome?'chrome':'matte';
  if(hi){if(gk==='oval'){b81Rib(M,q=>{const a=q*Math.PI*2;return nose((gw+0.02)*Math.cos(a),(gy0+gy1)/2+(gy1-gy0)*0.5*Math.sin(a));},0,1,28,0.026,0.01,gC,gM,{h:0.012});}
    else{[gy0,gy1].forEach(yy=>b81Rib(M,q=>nose(-gw+2*gw*q,yy),0,1,8,0.022,0.008,gC,gM,{h:0.01}));[-1,1].forEach(sd=>b81Rib(M,q=>nose(sd*gw,gy0+(gy1-gy0)*q),0,1,4,0.022,0.008,gC,gM,{h:0.01}));}
    if(gk!=='slot'){const nb=vp(16,[2,3,4,5],3);for(let k=-nb;k<=nb;k++)b81Rib(M,q=>nose(k*0.27*gw/nb*1.12,gy0+0.03+(gy1-gy0-0.06)*q),0,1,3,0.008,0.009,gC,gM,{h:0.004});}
    if(gk==='slot'||gk==='mesh')[0.35,0.65].forEach(f=>b81Rib(M,q=>nose(-gw+2*gw*q,gy0+(gy1-gy0)*f),0,1,8,0.01,0.009,gC,gM));}
  const lt=T.l==='popup'||T.l==='covered'?'hidden':T.l==='2rect'||T.l==='4rect'?'rect':T.l==='4round'?'quad':T.l==='2round'||T.l==='1round'||T.l==='infender'?'round':LV?LV.pick(17,old?['round','round','round','hidden','quad']:['round','rect','rect','hidden','round']):(old?'round':'rect'),lyo=vs(18,-0.04,0.04,0),lxo=vs(19,-0.06,0.08,0),ly=nsh+0.1+lyo;
  [-1,1].forEach(sd=>{const lw0=lt==='rect'||lt==='hidden'?0.15:0,lx=lw0?sd*b81RX(Sh,0.58+lxo,lw0,ly):b81Front(Sh,sd*(0.58+lxo),ly)[2];
    if(lt==='round'||lt==='quad'){const [p,n0]=nose(lx,ly),n=b81Fwd(n0);if(hi)b81Head50(M,p,n,col,0.09*vs(20,0.85,1.2,1));else us6Park(M,b81add(p,n,0.02),n,0.09,'#f2ecd8',2);if(lt==='quad'&&hi){const [p2,n2]=nose(sd*(0.4+lxo),ly-0.02);b81Lamp(M,p2,n2,0.055,{l:2});}}
    else if(lt==='rect')us6Rect(M,nose,Math.min(lx-0.15,lx+0.15),Math.max(lx-0.15,lx+0.15),ly-0.085,ly+0.01,blk,'#eef0ea',2);
    else{b81Patch(M,nose,Math.min(lx-0.16,lx+0.16),Math.max(lx-0.16,lx+0.16),ly-0.05,ly+0.06,hi?4:2,1,0.005,col,'paint');if(hi)b81Rib(M,q=>nose(lx-0.16+0.32*q,ly+0.06),0,1,6,0.004,0.008,'#0e0e0f','matte');b81Patch(M,nose,lx-0.12,lx+0.12,ly-0.04,ly-0.02,3,1,0.008,'#59605f','lens',{l:2});}
    if(hi){const [q,m]=nose(sd*0.46,0.34);us6Park(M,q,m,0.035,'#e8b45a',0);}});
  // бамперы: хромовые «усы» (шестидесятые) или чёрные ударные (семидесятые)
  const rub=!old&&(T.bu==='plastic'||T.bu!=='blade'&&T.bu!=='none'||!T.bu)&&y>=1973;
  [true,false].forEach(front=>{const pts=[],yy=0.34,hx=Math.min(0.64+vs(21,-0.08,0.1,0),Sh.secX(front?Sh.zs[Sh.zs.length-1]-0.14:Sh.zs[0]+0.14,yy)-0.004);for(let k=0;k<=(hi?10:4);k++){const x=-hx+2*hx*k/(hi?10:4),[p,n]=Sh.end(x,yy,front);pts.push(b81add(p,n,rub?0.09:0.06));}
    pts.unshift([pts[0][0]+0.02,yy,pts[0][2]+(front?-0.14:0.14)]);pts.push([pts[pts.length-1][0]-0.02,yy,pts[pts.length-1][2]+(front?-0.14:0.14)]);
    b81Tube(M,pts,(rub?0.06:0.036)*vs(22,0.75,1.3,1),rub?(e==='C'?col:blk):chrome,rub?(e==='C'?'paint':'matte'):'chrome',hi?8:4);});
  // борт: «стрела» или полоса-раскраска, вырез дверей, жабры/заборники, ручка
  const tr=T.tr||(LV?LV.pick(23,old?['spear','spear','strip','stripe','none']:['stripe','strip','rub','none']):(old?'spear':'stripe'));
  [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd);
    if(hi){if(tr==='spear'||tr==='strip')b81Rib(M,q=>sdz(zF-r-0.05-(wb-2*r-0.1)*q,0.5+vs(24,-0.05,0.05,0)-0.04*q),0,1,14,(tr==='spear'?0.016:0.01)*vs(28,0.7,1.7,1),0.004,chrome,'chrome',{h:0.006});
      else if(tr==='stripe')[0.84,0.78].forEach((yy,i)=>b81Rib(M,q=>sdz(z1-0.5-(z1-z0-0.9)*q,yy+0.04),0,1,18,i?0.012:0.03,0.003,vp(29,[blk,'#ecebe4','#c4c0b4'],blk),'paint'));
      else if(tr==='rub')b81Rib(M,q=>sdz(zF-r-0.08-(wb-2*r-0.16)*q,0.4),0,1,12,0.06,0.003,'#1b1b1d','matte',{h:0.012});
      [zc1,zc0].forEach(zz=>b81Rib(M,q=>sdz(zz,0.34+q*(Sh.sec(zz,cs)[1]-0.36)),0,1,6,0.005,0.002,'#1c2430','matte'));
      for(let k=0,nv=vp(30,[2,3,4,5],4);k<nv;k++)b81Patch(M,(z,yy)=>sdz(z,yy),zF+0.42+k*0.045,zF+0.46+k*0.045,0.52,0.62,1,2,0.004,'#101011','matte');}
    const [mp]=sdz(zc1+0.02,dk+0.05),hp=[mp[0]+sd*0.05,mp[1]+0.04,mp[2]];b81Tube(M,[mp,hp],0.009,old?chrome:blk,old?'chrome':'paint');});
  // капот: заборник или выпуклость; полоса по центру
  const hd0=LV?vp(31,old?['flat','bulge','scoop','flat','spear']:['bulge','scoop','vents','flat'],'flat'):(old?'spear':'bulge'),hd=VS.big&&(hd0==='flat'||hd0==='spear'||hd0==='vents')?(VS.big>1?'scoop':'bulge'):hd0;
  if(hi){if(hd==='spear')b81Rib(M,q=>Sh.top(0,zc1+0.2+(z1-zc1-0.7)*q),0,1,10,0.018,0.004,chrome,'chrome',{h:0.008});
    if(hd==='bulge')b81Patch(M,(x,z)=>Sh.top(x,z),-0.25,0.25,zc1+0.3,z1-0.5,3,6,0.02,col,'paint');
    if(hd==='scoop'){const zS=zc1+0.5;b81Patch(M,(x,z)=>Sh.top(x,z),-0.22,0.22,zS,zS+0.5,3,4,0.025,col,'paint');b81Patch(M,(x,z)=>Sh.top(x,z),-0.17,0.17,zS+0.45,zS+0.51,2,1,0.034,'#0c0c0d','matte');}
    if(hd==='vents')[-1,1].forEach(sd=>{for(let k=0;k<4;k++){const z=zc1+0.5+k*0.08;b81Patch(M,(x,z2)=>Sh.top(x,z2),sd>0?0.14:-0.38,sd>0?0.38:-0.14,z,z+0.035,3,1,0.006,'#101011','matte');}});}
  if(hi&&bs.includes('+s'))[-1,1].forEach(sd=>b81Rib(M,q=>Sh.side(zF-r-0.07-(wb-2*r-0.14)*q,0.6,sd),0,1,10,0.04,0.003,shade(col,-0.45),'paint'));
  if(hi&&VS.big)[-1,1].forEach(sd=>b81Rev(M,[sd*0.4,0.3,z0+0.05],[0,0,-1],[[0.034,0],[0.038,0.14],[0.03,0.15],[0,0.12]],10,'#c8ccd0','chrome'));
  // ветровое стекло: низкое, наклонное, в рамке
  X.windscreen(zc1+0.02,0.56,dk+0.06+vs(32,-0.03,0.04,0),dk+0.34+vs(33,-0.06,0.08,0),{lean:0.2*vs(34,0.4,1.6,1),stays:1});
  // край кабины: мягкий кант по проёму
  {const P=[],ed=cs;for(let k=0;k<=8;k++)P.push(Sh.pt(zc0+(zc1-zc0)*k/8,ed,1));for(let k=0;k<=5;k++)P.push(Sh.pt(zc1,ed+(1-ed)*k/5,1));for(let k=4;k>=0;k--)P.push(Sh.pt(zc1,ed+(1-ed)*k/5,-1));for(let k=8;k>=0;k--)P.push(Sh.pt(zc0+(zc1-zc0)*k/8,ed,-1));
    for(let k=0;k<=5;k++)P.push(Sh.pt(zc0,ed+(1-ed)*k/5,-1));for(let k=4;k>=0;k--)P.push(Sh.pt(zc0,ed+(1-ed)*k/5,1));b81Tube(M,P,0.02,shade(col,-0.35),'leather',hi?6:3);}
  // чехол сложенного верха за сиденьями и дуга безопасности
  const cover=LV?LV.r(35)<0.65:true;if(cover&&hi)mRBox(M,-0.62,dk-0.05,zc0-0.02,0.62,dk+0.07,zc0+0.34,0.04,vp(36,['#1c1c1e','#4a3a2a',shade(col,-0.35)],'#1c1c1e'),'cloth');
  const roll=!old&&(LV?LV.r(37)<0.6:true);if(roll&&hi)b81Tube(M,[[-0.5,0.5,zc0+0.1],[-0.5,1.2,zc0+0.06],[-0.2,1.28,zc0+0.04],[0.2,1.28,zc0+0.04],[0.5,1.2,zc0+0.06],[0.5,0.5,zc0+0.1]],0.022,blk,'matte',6);
  // корма: фонари, номер, выхлоп, багажная решётка у шестидесятых
  const tk=T.tl==='round'?'round':T.tl==='vert'||T.tl==='horiz'||T.tl==='band'?'bar':LV?LV.pick(38,old?['round','rect','round','bar']:['bar','rect','bar','round']):(old?'round':'bar');
  [-1,1].forEach(sd=>{MTAG.l=1;
    if(tk==='round'){const [p,n]=tail(sd*0.54,0.64);if(hi)b81Lamp(M,p,n,0.062,{lens:'#b3140c',rim:chrome,l:1});else us6Park(M,b81add(p,n,0.01),n,0.062,'#b3140c',1);}
    else if(tk==='bar')b81Patch(M,tail,sd>0?0.08:-0.64,sd>0?0.64:-0.08,0.6,0.7,hi?6:3,2,0.007,'#b3140c','lens',{l:1});
    else b81Patch(M,tail,sd>0?0.46:-0.62,sd>0?0.62:-0.46,0.58,0.72,3,3,0.006,'#b3140c','lens',{l:1});MTAG.l=0;M.lamps.push([sd*0.56,0.65,z0+0.04]);});
  b81Plate(M,tail,-0.24,0.24,0.4,0.5,{num:S.num});b81Plate(M,nose,-0.24,0.24,0.2,0.28,{num:S.num});
  if(hi&&old&&(LV?LV.r(39)<0.4:false)){[-0.3,0,0.3].forEach(x=>b81Tube(M,[[x,dk+0.02,z0+0.3],[x,dk+0.03,zc0-0.4]],0.01,chrome,'chrome',4));}
  // салон: пол, два ковша, панель, руль
  const fy=0.3,sc=['#8a7460','#7a2f2a','#2e3a30','#6a6e76','#1c1c1e'][us6hash(S.key||col)%5],xd=0.27;mFace(M,[[-0.5,fy,zc0],[0.5,fy,zc0],[0.5,fy,zc1],[-0.5,fy,zc1]],'#2a2420','cloth',[0,fy-1,0]);
  const zf=zc1-0.26;
  if(old)b81Dash50(M,X,{x:xd,zf,ytop:dk+0.02,ybot:dk-0.24,hw:0.52,col:vp(40,[col,shade(col,-0.3),'#1c1c1e'],col),trim:'#3a2c24'});else b81Dash70(M,X,{x:xd,zf,ytop:dk+0.02,ybot:dk-0.24,hw:0.52,fy,col:'#1a1a1c'});
  [-1,1].forEach(sd=>X.seat(sd*xd,zc0+0.5,0.44,0.22,0.4,0.42,{bucket:1,col:sc}));
  b81Steer(M,xd,dk-0.02,zf-0.24,0.18,0.6,old?1960:1975);b81Column(M,{x:xd,y:dk-0.07,z:zf-0.2,era:old?1960:1975,fy,zp:zf+0.18});
  X.drvF(xd,0.44,zc0+0.26,zf-0.24,dk-0.02);b81Legs(X,xd,0.44,zc0+0.26,zf+0.2,fy+0.04,'#4a4238');
  M.eye=[xd,1.2,zc0+0.28];M.eyeDown=0.35;M.exh=[[0.4,0.3,z0]];return {len:[z0,z1],track:t*2};}

B81_KINDS.us60c=b81Lite(X=>us6Closed(X,'compact'));B81_KINDS.us60p=b81Lite(X=>us6Closed(X,'pony'));B81_KINDS.us60h=b81Lite(X=>us6Closed(X,'hard'));B81_KINDS.us60r=b81Lite(us6Road);
