/* ===== 0.81 · 3D (81.6): рабочие машины 1925–1959 — фургоны, грузовики, автобусы, пикап («work25») =====
   Фургоны b6, b18, b19, b43 (развозной закрытый, с 1928), b44 (бескапотный, с 1947); грузовики b7, b8, b12, b13 (тягач), b17 (пожарный),
   b20 (цистерна), b21 (самосвал), b40 (пикап, с 1948); автобусы b14 (городской), b16 (школьный), b38 (микроавтобус, с 1950).
   Облик по десятилетиям — общими чертами, без копий моделей и эмблем:
     1925–1935 — капотная кабина: высокий никелевый радиатор, узкий капот, плоское лобовое стекло, деревянные рамы дверей, отдельные крылья
                 на подножках, фары на перекладине, дисковые колёса, пневматические шины (литые — у тяжёлых до 1926);
     1936–1946 — обтекаемая кабина: наклонное лобовое стекло, решётка-«водопад», каплевидные крылья, фары-чаши на крыльях, у автобуса — округлый
                 кузов с мотором впереди;
     1947–1959 — широкая кабина, стекло лобовое цельное (у фургонов и автобусов — «вагонная» компоновка), крылья слиты с капотом, горизонтальная
                 решётка, фары в «бровях», пикап с кабиной от легковой и бортами по линии кузова.
   Кабина и корпус — b81Shell + b81House (гладкая поверхность, прозрачные стёкла), салон и щиток эпохи (46m6-closed20.js, 46m3-detail81.js),
   водитель в одежде года, вид «За рулём» изнутри. Трактора, танки, бронемашины и военные БТР — не здесь. */

const W25_B=['b6','b7','b8','b12','b13','b14','b16','b17','b18','b19','b20','b21','b38','b40','b43','b44'];
B81_PICK.push(S=>S&&(S.style==='van'||S.style==='truck'||S.style==='bus')&&W25_B.indexOf(S.b)>=0&&S.y>=1925&&S.y<=1959?'work25':'');

// простой брусок без скруглений (6 граней): доски, стойки, щиты; mRBox (около 80 граней) — только для сидений и видимых скруглений
const mRB=(M,x0,y0,z0,x1,y1,z1,r,c,m)=>mBox(M,x0,y0,z0,x1,y1,z1,c,m);
const w25c=(v,a,b)=>Math.min(b,Math.max(a,v));
const w25pt=P=>b81Mono(P.slice().sort((a,b)=>a[0]-b[0]).filter((p,i,a)=>i===0||p[0]-a[i-1][0]>0.004));
// материал-«лист» с обивкой изнутри (стены кабины и кузова)
const w25Paint=(c,lin)=>({c,m:'paint',in:0.012,ic:lin||'#cdbf9c',im:'cloth'});

/* ---------- параметры по кузову и эпохе ---------- */
function w25Cfg(S){const b=S.b,y=S.y,era=y<1936?0:y<1947?1:2,e2=era===2,
  T={b6:{k:'van',cl:'van'},b18:{k:'van',cl:'van'},b19:{k:'van',cl:'van'},b43:{k:'van',cl:'van'},b44:{k:'cab',cl:'van'},
     b7:{k:'plat',cl:'light'},b8:{k:'plat',cl:'med'},b12:{k:'plat',cl:'heavy'},b13:{k:'semi',cl:'heavy'},b17:{k:'fire',cl:'med'},b20:{k:'tank',cl:'med'},b21:{k:'dump',cl:'med'},
     b40:{k:'pick',cl:'pick'},b14:{k:'bus',cl:'bus'},b16:{k:'bus',cl:'school'},b38:{k:'cab',cl:'mini'}}[b]||{k:'plat',cl:'med'};
  const cl=T.cl,C={era,b,k:T.k,cl,y};
  // размеры: колёсная база, радиус и ширина колеса, колея, габариты кабины
  const D={light:{wb:3.45,r:0.42,tw:0.13,t:1.5,Lc:1.3,hwc:0.66,belt:1.27,roof:1.98,dual:0},med:{wb:3.9,r:0.46,tw:0.15,t:1.62,Lc:1.38,hwc:0.72,belt:1.34,roof:2.08,dual:1},
    heavy:{wb:4.15,r:0.5,tw:0.17,t:1.72,Lc:1.45,hwc:0.78,belt:1.42,roof:2.2,dual:1},pick:{wb:3.15,r:0.37,tw:0.16,t:1.5,Lc:1.2,hwc:0.74,belt:1.1,roof:1.72,dual:0},
    van:{wb:2.85,r:0.38,tw:0.14,t:1.48,Lc:1.3,hwc:0.66,belt:1.22,roof:1.92,dual:0},bus:{wb:4.5,r:0.46,tw:0.16,t:1.78,Lc:1.1,hwc:0.78,belt:1.36,roof:2.1,dual:1},
    school:{wb:4.0,r:0.46,tw:0.15,t:1.74,Lc:1.1,hwc:0.78,belt:1.36,roof:2.1,dual:1},mini:{wb:2.4,r:0.33,tw:0.15,t:1.4,Lc:0,hwc:0.8,belt:1.1,roof:1.85,dual:0}}[cl];
  Object.assign(C,D);
  if(b==='b13'){C.wb=3.1;}if(b==='b17'){C.wb=3.9;}if(b==='b20'){C.wb=3.8;}if(b==='b21'){C.wb=3.5;}if(b==='b43'){C.wb=2.8;}if(b==='b6'){C.wb=2.95;}if(b==='b18'){C.wb=3.05;}if(b==='b19'){C.wb=2.9;}
  if(b==='b44'){C.wb=2.65;C.r=0.34;C.t=1.46;}if(b==='b14'){C.wb=era===2?5.0:4.7;}
  if(e2){C.hwc+=0.1;C.t+=0.04;C.roof-=0.02;C.belt+=0.02;}
  if(y<1927&&(cl==='heavy'||cl==='med'))C.solid=b==='b12'||b==='b13';
  C.hood=era===0?0.98:era===1?1.02:1.06;       // длина капота (от кабины до носа)
  const V=b81Var(S);if(V){// своя машина легенды: пропорции, кабина, капот, крыша
    C.wb*=V.span(0,0.93,1.1);C.r*=V.span(1,0.95,1.06);C.tw*=V.span(2,0.88,1.15);C.t*=V.span(3,0.96,1.05);C.hood*=V.span(4,0.9,1.15);C.hwc*=V.span(5,0.94,1.07);C.roof*=V.span(6,0.95,1.06);C.belt*=V.span(7,0.95,1.06);if(C.Lc)C.Lc*=V.span(8,0.9,1.12);}
  return C;}

/* ---------- мелочи ---------- */
// решётка-«водопад» (1936–1946) на носу корпуса: тёмный проём, хромовые прутья-ребра и рамка; nose(x,y) → [точка, нормаль]
function w25Waterfall(X,nose,x0,yb,yt,bars){const {M,hi}=X,c='#d6dadf',cm='chrome';
  b81Patch(M,nose,-x0,x0,yb,yt,hi?8:2,hi?4:1,0.004,'#141516','matte');
  if(!hi)return;
  for(let k=0;k<=bars;k++){const x=-x0*0.94+1.88*x0*k/bars;b81Rib(M,t=>nose(x,yb+0.015+(yt-yb-0.03)*t),0,1,6,0.011,0.008,c,cm,{h:0.007});}
  [-1,1].forEach(sd=>b81Rib(M,t=>nose(sd*x0,yb+(yt-yb)*t),0,1,6,0.026,0.01,c,cm,{h:0.012}));
  [yb,yt].forEach(yy=>b81Rib(M,t=>nose(-x0+2*x0*t,yy),0,1,10,0.024,0.01,c,cm,{h:0.012}));}
// горизонтальная решётка 1947–1959: рамка, три широких бруса и «пуля» посередине
function w25Bars(X,nose,x0,yb,yt,col){const {M,hi}=X,c='#d6dadf',cm='chrome';
  b81Patch(M,nose,-x0,x0,yb,yt,hi?8:2,hi?3:1,0.004,'#141516','matte');
  const n=3;for(let k=0;k<n;k++){const yy=yb+(yt-yb)*(k+0.5)/n;b81Rib(M,t=>nose(-x0+2*x0*t,yy),0,1,hi?12:3,0.034,0.012,c,cm,{h:0.016});}
  if(!hi)return;[-1,1].forEach(sd=>b81Rib(M,t=>nose(sd*x0,yb+(yt-yb)*t),0,1,6,0.028,0.012,c,cm,{h:0.012}));[yb,yt].forEach(yy=>b81Rib(M,t=>nose(-x0+2*x0*t,yy),0,1,10,0.026,0.012,c,cm,{h:0.012}));
  const [p,n2]=nose(0,(yb+yt)/2);b81Rev(M,b81add(p,n2,0.02),n2,[[0.07,0],[0.06,0.03],[0.03,0.06],[0.001,0.07]],14,c,cm);}
// ряд жалюзи на боку капота
function w25Louv(X,Sh,z0,z1,yA,yB,n,sd,c){const {M,hi}=X;if(!hi)return;for(let k=0;k<n;k++){const z=z0+(z1-z0)*(k+0.5)/n;b81Rib(M,t=>Sh.side(z,yA+(yB-yA)*t,sd),0,1,2,0.012,0.003,c,'matte');}}
// высота с обходом колёсной арки (молдинги и рейки огибают арку поверху)
const w25ay=(Sh,z,y)=>Math.max(y,Sh.archY(z)+0.035);
// двойной шов двери и ручка
function w25Door(X,Sh,sd,za,zb,y0,y1,col,o){const {M,hi}=X;o=o||{};if(!hi)return;const sdz=(z,yy)=>Sh.side(z,yy,sd),w=o.w||0.006,c=o.c||'#0b0b0d',m=o.m||'matte';
  [za,zb].forEach(z=>{const ya=w25ay(Sh,z,y0);if(ya<y1-0.1)b81Rib(M,t=>sdz(z,ya+(y1-ya)*t),0,1,6,w,0.002,c,m,o.h?{h:o.h}:{});});
  b81Rib(M,t=>{const z=za+(zb-za)*t;return sdz(z,w25ay(Sh,z,y0));},0,1,6,w,0.002,c,m);
  const [p,n]=sdz(zb+(o.hz||0.1),(y0+y1)/2+(o.hy||0.1));b81Tube(M,[b81add(p,n,0.01),b81add(b81add(p,n,0.016),[0,0,-1],0.1)],0.0085,'#d6dadf','chrome',5);}

// фара в «брови» (1947+): подробно — b81Head50, на простом уровне — диск рассеивателя; подфарник — малый янтарный диск
function w25Head(M,p,n,col,r){n=b81Fwd(n);/* 82.21: линза смотрит вперёд, а не вверх по скату крыла */if(MLOD===1){const N=b81nrm(n),sg=B81.hd?24:14;b81Rev(M,b81add(p,N,-0.012),N,[[r*1.3,0],[r*1.36,0.03],[r*1.3,0.065],[r*1.18,0.08]],sg,col,'paint');
    MTAG.l=2;b81Rev(M,b81add(p,N,0.07),N,[[r*1.05,0],[r*0.8,0.02],[r*0.4,0.03],[0.001,0.034]],sg,'#f2ecd8','lens');MTAG.l=0;b81Rev(M,b81add(p,N,0.075),N,[[r*1.14,0],[r*1.16,0.012],[r*1.0,0.018]],sg,'#dfe2e6','chrome');return;}MTAG.l=2;b81Rev(M,p,n,[[r*1.1,0],[r*0.8,0.03],[0.001,0.045]],8,'#f2ecd8','lens');MTAG.l=0;}
function w25Park(M,p,n,r){MTAG.l=0;b81Rev(M,p,n,[[r,0],[r*0.7,0.012],[0.001,0.016]],MLOD?10:6,'#e8b45a','lens');}
// простой уровень: колёса — шина и диск из восьми секторов (c30WheelLo), рама — два бруса и две оси
function w25WheelLo(X,cx,z,r,tw,st,tag){const M=X.M,n0=M.wheels.length,i0=M.F.length;c30WheelLo(M,cx,r,z,tw,st,X.K.discCol||'#2a2b2e');
  if(tag){const nw=M.wheels.length;for(let i=i0;i<M.F.length;i++)if(M.F[i].w===nw)M.F[i].w=tag;M.wheels.length=n0;}}
function w25Chassis(X,wb,t,r,tw,o){const {M,K,hi,B}=X,yf=o.yf;
  if(hi){ // колёса: у сдвоенных видимое — наружное (подробное), внутреннее — простое (литая шина); рама, мосты, рессоры — как у X.chassis
    const tube=(p,rad,c,m,sg)=>mTube(M,p,rad,sg||6,c,m||'paint'),dx=o.dual?tw+0.03:0,fw=o.fw||0.42;
    [-1,1].forEach(sd=>{X.WH(sd*t/2,r,wb/2,r,tw,o.solid,true);X.WH(sd*(t/2+dx),r,-wb/2,r,tw,o.solid,false);if(o.dual)X.WH(sd*t/2,r,-wb/2,r,tw,true,false);});
    [-1,1].forEach(sd=>{B(sd*fw-0.035,yf-0.14,-wb/2-0.25,sd*fw+0.035,yf,wb/2+0.02,K.chassis,'paint');tube([[sd*fw,yf-0.07,wb/2],[sd*fw,yf-0.1,wb/2+0.22],[sd*fw*0.96,yf-0.2,wb/2+0.36]],0.03,K.chassis,'paint',4);});
    B(-t/2+0.06,r-0.03,wb/2-0.035,t/2-0.06,r+0.035,wb/2+0.035,K.chassis,'paint');tube([[-t/2-dx+0.05,r,-wb/2],[t/2+dx-0.05,r,-wb/2]],0.045,K.chassis,'paint',8);
    mLathe(M,[0,r,-wb/2],'z',[[0,-0.13],[0.1,-0.1],[0.15,0],[0.1,0.1],[0.05,0.2],[0,0.21]],10,K.chassis,'paint');
    [-1,1].forEach(sd=>[[wb/2,r],[-wb/2,r]].forEach(([z,ry])=>{const L=0.46,P=[];for(let k=0;k<=6;k++){const u=k/6*2-1;P.push([sd*fw,ry+0.07-0.06*(1-u*u),z+u*L]);}tube(P,0.022,'#2a2b2e','paint',4);}));
    B(-0.2,yf-0.3,o.zEng0||0.3,0.2,yf-0.08,o.zEng1||wb/2-0.1,'#2a2b2e','paint');return;}
  [-1,1].forEach(sd=>{w25WheelLo(X,sd*t/2,wb/2,r,tw,true);w25WheelLo(X,sd*t/2,-wb/2,r,tw,false);if(o.dual)w25WheelLo(X,sd*(t/2+tw+0.03),-wb/2,r,tw,false,M.wheels.length);});
  [-1,1].forEach(sd=>mBox(M,sd*0.42-0.04,yf-0.12,-wb/2-0.2,sd*0.42+0.04,yf,wb/2+0.3,K.chassis,'paint'));
  mBox(M,-t/2+0.06,r-0.03,wb/2-0.03,t/2-0.06,r+0.03,wb/2+0.03,K.chassis,'paint');mBox(M,-t/2+0.06,r-0.04,-wb/2-0.04,t/2-0.06,r+0.05,-wb/2+0.04,K.chassis,'paint');}
// щиток приборов эпохи: панель, валик, хромовая планка, спидометр и малые приборы (1947+ — ещё радио и бардачок)
function w25Dash(X,o){const {M,hi,K}=X,{x,zf,ytop,ybot,hw,col,era}=o,N=[0,0.1,-1],e2=era===2,tr=e2?'#4a3a2c':shade(col,-0.45);
  mBox(M,-hw,ybot,zf,hw,ytop-0.03,zf+0.2,col,'paint');if(!hi)return;
  mTube(M,[[-hw,ytop-0.03,zf+0.01],[hw,ytop-0.03,zf+0.01]],e2?0.03:0.024,8,tr,e2?'leather':'paint');mTube(M,[[-hw+0.03,ytop-0.1,zf-0.004],[hw-0.03,ytop-0.1,zf-0.004]],0.007,4,'#dfe2e6','chrome');
  const cy=ytop-0.2,cz=zf-0.008,face=era===0?'#efe8d6':'#17181a',tk=era===0?'#1a1a1a':'#e9e6dc';
  if(era>=1){mRBox(M,x-0.19,cy-0.09,cz-0.012,x+0.19,cy+0.09,cz+0.02,0.04,'#d6d9dd','chrome',2);mBox(M,x-0.175,cy-0.075,cz-0.02,x+0.175,cy+0.075,cz+0.02,'#17181a','paint');}
  b81Gauge(M,[x,cy,cz-(era>=1?0.024:0.012)],N,0.06,{val:0.35,face,tick:tk,rim:era===0?'#b8bcc2':undefined});
  [-1,1].forEach((sd,i)=>b81Gauge(M,[x+sd*0.13,cy+(era>=1?0:-0.015),cz-(era>=1?0.024:0.012)],N,0.03,{val:0.3+0.3*i,ticks:6,face,tick:tk}));
  [-0.1,-0.03,0.04,0.11].forEach(dx=>mLathe(M,[x+dx,ybot+0.05,zf-0.004],'z',[[0.011,0],[0.011,-0.016],[0.001,-0.018]],6,'#ebe5d8','paint'));
  if(e2){const rx=0.0,ry=ytop-0.21;mBox(M,rx-0.13,ry-0.065,zf-0.012,rx+0.13,ry+0.065,zf+0.01,'#cfd3d8','chrome');for(let k=0;k<4;k++)mTube(M,[[rx-0.11,ry-0.045+k*0.026,zf-0.016],[rx+0.11,ry-0.045+k*0.026,zf-0.016]],0.004,3,'#8a8e94','chrome');
    [-1,1].forEach(sd=>mLathe(M,[rx+sd*0.1,ry+0.045,zf-0.012],'z',[[0.014,0],[0.014,-0.018],[0.001,-0.024]],8,'#e7e2d6','paint'));
    b81Gauge(M,[-x,cy,zf-0.012],N,0.04,{val:0.6,ticks:10,face:'#efe9da',tick:'#2a2a2a'});}
  else if(era===1)b81Gauge(M,[-x,cy,zf-0.012],N,0.036,{val:0.6,ticks:10,face:'#efe9da',tick:'#2a2a2a'});}
/* ---------- капотная машина: колёса, корпус (капот + кабина, у фургона и автобуса — и кузов), стёкла, перёд, салон ---------- */
// Возвращает ручки геометрии для кузова позади кабины. C — из w25Cfg плюс {zRear (корма корпуса у длинных), win, nB}
function w25Conv(X,C){const {M,S,K,hi,y,col}=X,era=C.era,e0=era===0,e1=era===1,e2=era===2,r=C.r,t=C.t,wb=C.wb,zF=wb/2,zR=-wb/2,tF=t/2,long=C.k==='van'||C.k==='bus',bus=C.k==='bus',van=C.k==='van',pick=C.k==='pick',open=!!C.open;
  X.setWt('disc');const yf=r+0.16;
  w25Chassis(X,wb,t,r,C.tw,{dual:C.dual,solid:C.solid,yf,fw:0.42,zEng0:zF-0.9,zEng1:zF});
  const zc=zF-(pick?0.34:0.42),Lc=C.Lc,zCb=zc-Lc,zN=zc+C.hood,zEnd=long?C.zRear:zCb;
  const belt=C.belt,roof=C.roof,hwc=C.hwc,sL=0.4,n=4,s0=0.62,aS=(s0-sL)/(1-sL)*Math.PI/2,fS=Math.pow(Math.sin(aS),2/n),xS=Math.pow(Math.cos(aS),2/n);
  const Hc=hwc/xS,ymC=belt-0.4,ytC=ymC+0.4/fS;                                   // корпус кабины: наибольшая ширина и верх так, чтобы линия плеча пришлась на пояс
  const hwh=e0?0.4:e1?0.47:hwc-0.02,hwn=e0?0.4:e1?0.38:hwc-0.08;                    // ширина капота у кабины и у носа
  const Hh0=e0?yf+0.7:e1?yf+0.7:belt-0.02,Hh1=e0?Hh0-0.02:e1?Hh0-0.12:Hh0-0.1,ymH=Hh0-0.34;
  const ysC=pick?yf-0.1:yf-0.04,ysH=e2?yf-0.14:yf+0.02;
  const zNs=e0?zN-0.04:zN;
  const hwP=[[zEnd,0],[zEnd+0.006,Hc*0.5],[zEnd+0.04,Hc*0.88],[zEnd+0.12,Hc*0.98],[zEnd+0.3,Hc],[zc+0.02,Hc],[zc+0.16,hwh/xS*(e2?1.0:1)]];
  hwP.push([zNs-0.3,hwh/xS],[zNs-0.12,(hwn+0.02)/xS],[zNs-0.04,hwn/xS]);hwP.push(e0?[zNs-0.002,hwn/xS*0.96]:[zNs-0.004,hwn/xS*0.6]);hwP.push([zNs,0]);
  if(!e0&&!e2)hwP.splice(hwP.length-4,0,[zNs-0.2,hwh/xS*0.96]);
  if(long){hwP.splice(1,2,[zEnd+0.004,Hc*0.62],[zEnd+0.03,Hc*0.94]);}
  const hw=w25pt(hwP);
  const ym=w25pt([[zEnd,ymC],[zc,ymC],[zc+0.18,ymH],[zNs,ymH]]),yt=w25pt([[zEnd,ytC],[zc,ytC],[zc+0.04,Hh0+0.02],[zNs-0.2,Hh1+0.02],[zNs-0.04,Hh1-0.03],[zNs,Hh1-0.12]]);
  const ys=w25pt([[zEnd,ysC],[zc,ysC],[zc+0.1,ysH],[zNs,ysH]]);
  const arch=(e2?[[zF,r,r+0.06]]:[]).concat(long?[[zR,r,r+0.06]]:[]);
  const zRb=zEnd+0.01,rake=e0?0.17:e1?0.26:0.28,zWb=zc,zWt=zWb-rake,zRt=zEnd+(long?0.2:(e0?0.14:0.3)),zBk=zRt;
  const rear=C.noRearGlass?'small':'notch';
  const lin=e2?'#cbbd9a':'#bdb08c',dkc=shade(col,-0.45);
  // у фургона и автобуса корпус ниже окон — «пояс» выше колёс: нижние части без вырезов арки не нужны (арки по колёсам)
  const Sh=b81Shell(M,{z0:zEnd,z1:zNs,col,n,tuck:0.05,sL,N:long?16:12,endK0:1.2,endK1:0.6,hw,ys,ym,yt,arches:hi?arch:[],cut:{z0:zEnd,z1:zWb,s:s0},extraZ:hi?[zc+0.12,zc-0.2].concat(C.xz||[]).concat(arch.reduce((a,w)=>a.concat([w[0]-0.52,w[0]-0.3,w[0]+0.3,w[0]+0.52]),[])):[],bulk:[],
    inner:hi?{z0:zEnd+0.03,z1:zWb,c:C.inCol||(e2?'#6b5a48':'#4a3a2a')}:undefined,floor:{xin:0.5},cls:C.cls});
  const Hs=open?null:b81House(M,Sh,{s0,zRb,zRt,zWt,zWb,yR:w25pt([[zRb,roof],[zWb,roof]]),tum:C.tum||(e0?0.92:e1?0.88:0.86),ru:C.ru||(e0?2.6:3),uS:0.56,rc:C.rc||(e0?0.12:0.2),bow:0.012,rear,zB:C.zB||[],col,roof:C.roofCol||col,frame:dkc,belt:dkc,beltM:'paint',bpil:C.bpil||col,cpil:C.cpil||C.roofCol||col,drip:C.roofCol||col,lin,glass:'#5d7078',frontPow:e0?1:0.9,cls:C.hcls});if(Hs)b81TailCap(M,Hs,zRb+0.01,col);
  // моторный щит и задняя стенка кабины — до линии пояса (выше — стёкла)
  const wall=(z,dir,c)=>{const R=[];for(let k=2;k<=10;k++)R.push(Sh.pt(z,s0*k/10,1));for(let k=10;k>=2;k--)R.push(Sh.pt(z,s0*k/10,-1));R.forEach(q=>{q[2]+=dir*0.004;});mFace(M,R,c,'matte',[0,0.7,z-dir]);};
  wall(zWb,-1,'#26211c');if(!long)wall(zEnd+0.02,1,'#2a241d');
  // ---------- колёса: арки и рамка у длинных и пикапа ----------
  if(hi&&arch.length)arch.forEach(a=>b81ArchLip(M,Sh,a,e2?shade(col,-0.15):'#141518',0.014,{out:0.007}));
  // ---------- перёд ----------
  const nose=(x,yy)=>Sh.end(x,yy,true),yG0=Hh1-0.12-(e2?0.32:e0?0.55:0.5),yG1=Hh1-(e2?0.05:0.1);
  let fenders=null;
  if(!e2)w25Fenders(X,{wb,t,r,col:e1?col:'#141518',crown:e1?0.05:0.04,w:e1?0.33:0.3,yrb:yf-0.06,zc,zCb,board:!!C.board,drop:e1?0.07:0.02,belt});
  if(e0){ // высокий никелевый радиатор, жалюзи и пробка
    X.radiator(zNs+0.035,0.35,yf-0.01,Hh0+0.0,'vert',{apron:true});
    if(hi){X.bumper(zNs+0.26,0.74,yf-0.05);tube2(M,[[-0.5,yf+0.5,zNs+0.1],[0.5,yf+0.5,zNs+0.1]],0.016,K.bright,K.brightMat,5);}
    [-1,1].forEach(sd=>{X.headlamp(sd*0.5,yf+0.52,zNs+0.12,0.1,'bowl');if(hi)tube2(M,[[sd*0.5,yf+0.4,zNs+0.12],[sd*0.4,yf+0.12,zNs+0.02]],0.012,K.dark,'paint');});
    if(hi){w25Louv(X,Sh,zNs-0.65,zc+0.22,yf+0.2,Hh0-0.18,7,1,'#0e0e10');w25Louv(X,Sh,zNs-0.65,zc+0.22,yf+0.2,Hh0-0.18,7,-1,'#0e0e10');
      b81Rib(M,tt=>Sh.top(0,zc+0.05+(zNs-zc-0.08)*tt),0,1,8,0.016,0.004,'#d3d7dc','chrome',{h:0.008});}}
  else if(e1){ // «водопад»: узкая высокая решётка, чаши фар на крыльях, трубчатый бампер
    w25Waterfall(X,nose,0.27,yG0,yG1,hi?13:5);
    [-1,1].forEach(sd=>{c30Bowl(M,[sd*(tF-0.12),yf+0.55,zF+0.02],0.1,0.2,'#d6dadf','chrome');if(hi)tube2(M,[[sd*(tF-0.12),yf+0.46,zF+0.0],[sd*(tF-0.12),yf+0.32,zF-0.1]],0.014,'#d6dadf','chrome');});
    if(hi){const [p,nm]=nose(0,yf+0.2),ptx=[];for(let k=0;k<=10;k++){const x=-0.78+1.56*k/10,[q,m]=nose(w25c(x,-0.38,0.38),yf+0.2);ptx.push([x,yf+0.15,q[2]+0.12-0.1*Math.pow(Math.abs(x)/0.78,2)+(Math.abs(x)>0.38?-(Math.abs(x)-0.38)*0.5:0)]);}
      tube2(M,ptx,0.032,'#d6dadf','chrome',7);}
    [-1,1].forEach(sd=>w25Louv(X,Sh,zNs-0.7,zc+0.2,yf+0.2,Hh0-0.2,6,sd,'#0e0e10'));
    if(hi)b81Rib(M,tt=>Sh.top(0,zc+0.05+(zNs-zc-0.12)*tt),0,1,8,0.014,0.004,'#d3d7dc','chrome',{h:0.008});}
  else{ // широкая горизонтальная решётка, фары в «бровях», крепкий бампер
    w25Bars(X,nose,hwn-0.2,yG0,yG1,col);
    [-1,1].forEach(sd=>{const [p,nm]=b81Front(Sh,sd*(hwn-0.1),yG1+0.0,{ny:0.5});w25Head(M,p,nm,col,0.085);const [q,m2]=nose(sd*(hwn-0.07),yG0+0.04);w25Park(M,q,m2,0.035);});
    if(hi){const ptx=[];for(let k=0;k<=12;k++){const x=-hwn-0.08+(2*hwn+0.16)*k/12,[q]=nose(w25c(x,-hwn+0.1,hwn-0.1),yf-0.02);ptx.push([x,yf-0.02,q[2]+0.1-(Math.abs(x)>hwn-0.1?(Math.abs(x)-hwn+0.1)*1.2:0)]);}
      tube2(M,ptx,0.04,'#d6dadf','chrome',7);tube2(M,ptx.map(q=>[q[0],q[1]-0.05,q[2]-0.01]),0.026,'#d6dadf','chrome',6);}
    if(hi)[-1,1].forEach(sd=>b81Rib(M,tt=>Sh.top(sd*0.25,zc+0.12+(zNs-zc-0.35)*tt),0,1,8,0.006,0.002,'#1c2430','matte'));}
  if(open&&hi)X.windscreen(zWb-0.03,hwc*0.82,belt-0.02,belt+0.5,{lean:0.1});else if(open)X.windscreen(zWb-0.03,hwc*0.82,belt-0.02,belt+0.5,{lean:0.1});
  // ---------- стёкла, рамки, стеклоочистители, двери ----------
  if(Hs&&e2){b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.56,rear:'notch'},{col:'#d6dadf',mat:'chrome',r:0.007});}
  if(Hs&&hi)b81Wipers(M,Hs,zWb-rake*0.3,'#2a2b2e');
  return {Sh,Hs,zc,zCb,zN:zNs,zF,zR,zEnd,yf,r,t,belt,roof,hwc,Hh0,Hh1,hw,nose,rake,zWb,zWt,zRb,zRt,fl:yf+(pick?0.0:0.15),era};}

// ---------- салон кабины: пол, сиденье, щиток эпохи, руль, водитель, вид «За рулём» ----------
function w25Cab(X,G,o){o=o||{};const {M,S,K,hi,y,col}=X,{zc,zCb,yf,belt,era,fl,zWb,rake}=G,e0=era===0,e2=era===2,sx=0.27,pk=!!o.pick;
  const seatY=fl+(pk?0.26:0.3),steerY=seatY+(pk?0.4:0.47),zBackWall=zCb+(pk?0.1:0.16),seatZ=zBackWall+(pk?0.12:0.14)+(pk?0.4:0.42),steerZ=seatZ+(pk?0.3:0.35),zf=steerZ+(pk?0.2:0.22),hw=G.hwc*0.9,yTop=belt-0.04;
  mFace(M,[[-hw,fl,zCb+0.03],[hw,fl,zCb+0.03],[hw,fl,zWb-0.05],[-hw,fl,zWb-0.05]],'#2c2420','cloth',[0,fl-1,0]);
  // сиденье: диван во всю ширину с прострочкой и подушкой спинки
  X.seat(0,seatZ,seatY,hw*0.78,0.42,pk?0.4:0.5,{col:e2?'#5a4a3a':K.leather});if(hi)b81Pleats(M,-hw*0.76,hw*0.76,seatY+0.002,seatZ-0.4,seatZ-0.02,5,shade(e2?'#5a4a3a':K.leather,-0.3));
  if(hi)b81Pleats(M,-hw*0.76,hw*0.76,seatY+0.3,seatZ-0.42-0.1,seatZ-0.42-0.1,1,'#000');
  // щиток: до 1935 — приборы овалом, позже — блок, 1947+ — панель 1950-х с радио
  w25Dash(X,{x:sx,zf,ytop:yTop+0.02,ybot:yTop-0.3,hw,col,era:G.era});
  if(e2&&hi)b81Steer(M,sx,steerY,steerZ,pk?0.2:0.23,0.78,1952);else X.steer(sx,steerY,steerZ,e0?0.22:0.21,0.8);
  if(hi)b81Column(M,{x:sx,y:steerY-0.12,z:steerZ+0.06,era:1938,fy:fl,zp:zf-0.1});
  const i0=M.F.length;X.drvF(sx,seatY-0.03,seatZ-0.06,steerZ-0.03,steerY);if(hi)b81Legs(X,sx,seatY-0.03,seatZ-0.06,zf-0.18,fl+0.02,e2?'#3a3a42':'#2a2e36');if(S.mech||o.mate)X.mechF(-sx,seatY-0.03,seatZ-0.06);
  M.eye=[sx,seatY+(pk?0.74:0.76),seatZ+(pk?0.1:0.16)];M.eyeDown=o.eyeDown||0.85;
  return {seatY,steerY,seatZ,steerZ,zf};}

// крылья спереди (и у длинных кузовов сзади — арки в корпусе): гребень над колесом, плавный спуск назад; подножка под дверью
function w25Fenders(X,o){const {M,K,hi}=X,{wb,t,r,col,crown,w,yrb,zc,zCb}=o;
  [-1,1].forEach(sd=>{const x=sd*t/2,zb=zc-0.15,fa=arcPath(r,wb/2,r+0.07,-0.38,Math.PI*0.72,hi?12:5),e=fa[fa.length-1];
    mSweep(M,x,fa.concat(bez2(e,[yrb+0.03,e[1]-0.05],[yrb,Math.max(zb-0.2,zCb+0.5)],hi?6:2)),w,crown,col,[r,wb/2],{skirt:o.drop});
    // подножка под дверью с резиновым ковриком и кронштейнами
    const xb=sd*(o.board===false?0:(t/2-0.02)),z1=zc-0.2,z0=zCb+0.05;
    const f=X.B(xb-0.15,yrb-0.045,z0,xb+0.15,yrb-0.015,z1,K.dark,'paint');
    if(hi){f.t.deco=[];for(let k=1;k<5;k++){const xx=xb-0.15+0.3*k/5;f.t.deco.push({a:[xx,yrb-0.012,z0+0.04],b:[xx,yrb-0.012,z1-0.04],w:0.012,c:'#2a2a2a'});}
      [z0+0.1,z1-0.1].forEach(z=>mTube(M,[[sd*(t/2-0.14),yrb-0.03,z],[sd*(t/2-0.2),yrb+0.18,z]],0.012,4,K.dark,'paint'));}});}

/* ---------- грузовая платформа: деревянная с бортами и стойками (1925–1946), штампованная стальная (1947–1959) ---------- */
function w25Plat(X,G,C,o){o=o||{};const {M,K,hi,y,col,B,tube}=X,era=C.era,e2=era===2,by=Math.max(G.yf+0.02,2*G.r+0.07),bw=C.cl==='light'?0.9:C.cl==='med'?0.99:1.04,z1=G.zCb-0.05,z0=o.z0===undefined?G.zR-(C.cl==='heavy'?1.25:1.0):o.z0,
  H=o.H||(C.cl==='light'?0.5:0.58),np=o.np||(C.cl==='light'?3:4),wood=e2?'#9a7a52':K.wood,dkw='#6a4a2c',ph=H/np;
  [-1,1].forEach(sd=>B(sd*0.4-0.05,G.yf-0.05,z0+0.1,sd*0.4+0.05,by,z1-0.1,K.chassis,'paint'));
  if(hi)for(let k=0;k<5;k++){const z=z0+0.25+(z1-z0-0.5)*k/4;B(-0.46,by-0.07,z-0.04,0.46,by,z+0.04,'#2a2018','wood');}
  mRB(M,-bw,by,z0,bw,by+0.08,z1,0.02,'#6a4a2c','wood');
  if(hi){const dc=[];for(let k=1;k<10;k++){const xx=-bw+2*bw*k/10;dc.push({a:[xx,by+0.082,z0+0.04],b:[xx,by+0.082,z1-0.04],w:0.012,c:'#4a3320'});}mFace(M,[[-bw+0.03,by+0.082,z0+0.03],[bw-0.03,by+0.082,z0+0.03],[bw-0.03,by+0.082,z1-0.03],[-bw+0.03,by+0.082,z1-0.03]],wood,'wood',[0,by,0],false,dc);}
  const sideC=e2?col:'#8a6a44',bd=e2?shade(col,-0.1):'#7a5a38';
  [-1,1].forEach(sd=>{
    if(e2){mRB(M,sd*bw-0.03,by+0.08,z0,sd*bw+0.03,by+0.08+H,z1,0.02,col,'paint');
      if(hi){const ns=Math.round((z1-z0)/0.34);for(let k=1;k<ns;k++){const z=z0+(z1-z0)*k/ns;mRB(M,sd*bw+0.025,by+0.13,z-0.025,sd*bw+0.04,by+0.08+H-0.07,z+0.025,0.008,shade(col,-0.12),'paint');}
        mRB(M,sd*bw-0.045,by+0.08+H-0.03,z0-0.01,sd*bw+0.055,by+0.08+H+0.02,z1+0.01,0.01,shade(col,-0.2),'paint');}}
    else if(!hi)B(sd*bw-0.025,by+0.08,z0,sd*bw+0.025,by+0.08+H,z1,sideC,'wood');
    else{for(let k=0;k<np;k++)mRB(M,sd*bw-0.025,by+0.08+k*ph+0.004,z0,sd*bw+0.025,by+0.08+(k+1)*ph-0.004,z1,0.008,k%2?bd:sideC,'wood');
      const ns=Math.round((z1-z0)/0.62);for(let k=0;k<=ns;k++){const z=z0+0.06+(z1-z0-0.12)*k/ns;mRB(M,sd*bw-0.04,by+0.04,z-0.035,sd*bw+0.04,by+0.08+H+0.04,z+0.035,0.01,'#5a4028','wood');mRB(M,sd*bw+0.036,by+0.08,z-0.02,sd*bw+0.046,by+0.08+H-0.02,z+0.02,0.004,'#2a2b2e','metal');}
      tube([[sd*(bw+0.05),by+0.08+H*0.5,z0+0.1],[sd*(bw+0.05),by+0.08+H*0.5,z1-0.1]],0.007,'#2a2b2e','metal',3);}});
  // передний щит и задний борт
  mRB(M,-bw,by+0.08,z1-0.07,bw,by+0.08+H+(e2?0.3:0.34),z1,0.02,e2?col:'#5a4028',e2?'paint':'wood');
  if(!hi)B(-bw,by+0.08,z0-0.05,bw,by+0.08+H,z0,sideC,'wood');else if(e2){mRB(M,-bw,by+0.08,z0-0.05,bw,by+0.08+H,z0,0.02,col,'paint');b81Rib(M,tt=>[[-bw+2*bw*tt,by+0.08+H*0.5,z0-0.052],[0,0,-1]],0,1,6,0.05,0.004,shade(col,-0.15),'paint',{h:0.004});}
  else for(let k=0;k<np;k++)mRB(M,-bw,by+0.08+k*ph+0.004,z0-0.05,bw,by+0.08+(k+1)*ph-0.004,z0,0.008,k%2?bd:sideC,'wood');
  if(hi){[-1,1].forEach(sd=>{[by+0.2,by+0.08+H-0.1].forEach(yy=>mBox(M,sd*(bw-0.1)-0.04,yy-0.02,z0-0.06,sd*(bw-0.1)+0.04,yy+0.02,z0-0.045,K.bright,K.brightMat));
      tube([[sd*(bw-0.05),by+0.08+H-0.04,z0-0.06],[sd*(bw-0.05),by+0.15,z0-0.09],[sd*(bw-0.14),by+0.08+H-0.04,z0-0.07]],0.005,'#2a2b2e','metal',3);});}
  // грязевые щитки и фонари
  X.tailLamp(0.8,by+0.22,z0-0.06);X.tailLamp(-0.8,by+0.22,z0-0.06);if(X.S.num)X.plate([0,by+0.2,z0-0.07],[0,0,-1],[1,0,0],0.3,0.22);
  if(hi&&o.mud!==false)[-1,1].forEach(sd=>mSweep(M,sd*(G.t/2+(C.dual?C.tw*0.6:0)),arcPath(G.r,G.zR,G.r+0.06,Math.PI*0.2,Math.PI*0.95,10),C.dual?C.tw*2.4+0.1:C.tw*1.4+0.12,0.03,e2?shade(col,-0.05):'#141518',[G.r,G.zR],{skirt:0.02}));
  return {by,bw,z0,z1,H};}

// сдвоенное колесо: рисуется как обычное, но вращается вместе с внутренним (общий номер в шейдере)
function w25Twin(X,cx,cz,r,tw,tag){if(!X.hi)return w25WheelLo(X,cx,cz,r,tw,false,tag);const M=X.M,n0=M.wheels.length,i0=M.F.length;X.WH(cx,r,cz,r,tw,false,false);const nw=M.wheels.length;
  for(let i=i0;i<M.F.length;i++)if(M.F[i].w===nw)M.F[i].w=tag;M.wheels.length=n0;}

/* ---------- облик ---------- */
B81_KINDS.work25=X=>{const C=w25Cfg(X.S),{M,S,hi}=X,K25={plat:1,pick:1,van:1,bus:1,cab:1,tank:1,dump:1,fire:1,semi:1}[C.k]?C.k:'plat';
  C.cl_=K25;const fn=W25_KIND[K25];let R=null;if(fn)R=fn(X,C);
  if(!R)return null;M.exh=M.exh||[[0.42,0.26,R.len[0]+0.1]];return R;};
const W25_KIND={};
W25_KIND.plat=(X,C)=>{const G=w25Conv(X,C);w25Cab(X,G,{});const P=w25Plat(X,G,C);return {len:[P.z0-0.14,G.zN+0.3],track:G.t+(C.dual?0.34:0.0)};};

/* ---------- фургон: кузов под одной крышей с кабиной (развозной, санитарный, почтовый) ---------- */
W25_KIND.van=(X,C)=>{const {M,S,K,hi,y,col}=X,b=C.b,amb=b==='b18',mail=b==='b19',era=C.era,e2=era===2;
  C.zRear=-C.wb/2-(e2?0.85:0.75);C.hood=C.hood-0.05;
  const lum=hex=>{const n=parseInt((hex||'#444444').slice(1),16);return ((n>>16)*0.3+(n>>8&255)*0.59+(n&255)*0.11)/255;},dark=lum(col)<0.42;
  const zCabB=0;  // граница кабины и кузова считаем после геометрии
  C.zB=[];C.tum=0.94;C.rc=0.1;C.ru=2.4;C.roofCol=amb||mail?undefined:shade(col,dark?0.12:-0.2);C.noRearGlass=true;C.bpil=col;C.cpil=col;
  let G=null;const wbh=C.wb/2,zcowl=wbh-0.42,zcb=zcowl-C.Lc;
  C.hcls=(zc,uc)=>zc<zcb+0.05?w25Paint(uc>0.56?(C.roofCol||col):col):null;
  C.cls=undefined;
  G=w25Conv(X,C);w25Cab(X,G,{});
  const {Sh,Hs}=G,zE=G.zEnd,sf=(sd)=>(u,v)=>Sh.side(u,v,sd),tail=(x,yy)=>Sh.end(x,yy,false);
  const lc=shade(col,dark?0.22:-0.28),ink=dark?'#2a1c10':'#e8dcb4',field=dark?'#e8dcb4':'#2a2a30',rim=dark?'#2a1c10':'#d8c070';
  if(hi){[-1,1].forEach(sd=>{const f=sf(sd),za=zE+0.12,zb=zcb-0.08,zm=(za+zb)/2,yA=G.yf+0.1,yB=G.belt;
      // пояс и нижний молдинг, карниз
      b81Rib(M,tt=>f(za+(zb-za)*tt,yB-0.02),0,1,14,0.04,0.004,lc,'paint',{h:0.004});b81Rib(M,tt=>{const z=za+(zb-za)*tt;return f(z,w25ay(Sh,z,G.yf+0.12));},0,1,20,0.03,0.004,lc,'paint',{h:0.004});
      // вертикальные рейки (дерево) 1925–1946, штампованные рёбра позже
      const nf=Math.max(3,Math.round((zb-za)/0.5));for(let k=0;k<=nf;k++){const z=za+(zb-za)*k/nf;if(k>0&&k<nf&&Math.abs(z-zm)<0.58)continue;{const ya=w25ay(Sh,z,G.yf+0.14);if(ya<yB-0.15)b81Rib(M,tt=>f(z,ya+(yB-0.05-ya)*tt),0,1,6,e2?0.03:0.026,0.004,lc,'paint',{h:e2?0.006:0.004});}}
      const fh=(z,u)=>Hs.at(z,u,sd);
      if(amb)w10Cross(X,fh,zm,0.3,0.2);
      else w10Sign(X,fh,zm-0.5,zm+0.5,0.1,0.4,field,rim,ink,(mail?31:17)+sd,2);
      if(mail)b81Rib(M,tt=>f(za+(zb-za)*tt,yB-0.13),0,1,14,0.03,0.005,'#c9a24a','metal',{h:0.003});
      b81Rib(M,tt=>f(zE+0.02+(G.zCb-zE)*tt,G.roof-0.05),0,1,14,0.016,0.003,'#d3d7dc','chrome');
      w25Door(X,Sh,sd,G.zc-0.06,G.zCb+0.1,G.yf+0.1,G.belt-0.05,col,{hz:0.12});});
    // кормовая стенка: двустворчатая дверь, шов, петли, ручки, номер
    const rf=(x,yy)=>tail(x,yy);const xw=Sh.secX(zE+0.05,G.yf+0.3)*0.9;
    b81Rib(M,tt=>rf(0,G.yf+0.12+(G.roof-G.yf-0.3)*tt),0,1,8,0.012,0.004,'#0b0b0d','matte');
    [0.28,0.78].forEach(k=>[-1,1].forEach(sd=>b81Rib(M,tt=>rf(sd*xw*tt,G.yf+0.12+(G.roof-G.yf-0.3)*k),0.05,0.85,4,0.026,0.004,shade(col,-0.5),'paint',{h:0.004})));
    [-1,1].forEach(sd=>b81Rib(M,tt=>rf(sd*0.08,G.yf+0.62+0.3*tt),0,1,3,0.016,0.012,'#d3d7dc','chrome',{h:0.01}));
    if(amb)w10Cross(X,rf,-0.38,G.yf+1.0,0.17);
    b81Plate(M,rf,-0.22,0.22,G.yf+0.12,G.yf+0.28,{num:S.num});}
  else b81Plate(M,tail,-0.22,0.22,G.yf+0.12,G.yf+0.28,{num:S.num});
  [-1,1].forEach(sd=>{MTAG.l=1;b81Patch(M,tail,sd>0?0.5:-0.62,sd>0?0.62:-0.5,G.yf+0.5,G.yf+0.64,2,2,0.006,'#b3140c','lens',{l:1});MTAG.l=0;M.lamps.push([sd*0.56,G.yf+0.57,zE-0.02]);});
  // подножка сзади, бампер и багажные рейки
  if(hi){const [pp]=tail(0,G.yf-0.05);mRB(M,-0.5,G.yf-0.1,zE-0.2,0.5,G.yf-0.06,zE+0.04,0.01,K.dark,'paint');tube2(M,[[-0.7,G.yf-0.02,zE-0.1],[-0.6,G.yf-0.02,zE-0.14],[0.6,G.yf-0.02,zE-0.14],[0.7,G.yf-0.02,zE-0.1]],0.022,'#d3d7dc','chrome',6);
    if(!e2)[-1,1].forEach(sd=>tube2(M,[[sd*0.34,G.roof-0.02,zcb-0.1],[sd*0.34,G.roof-0.02,zE+0.2]],0.011,K.bright,K.brightMat,4));}
  return {len:[zE-0.2,G.zN+0.32],track:G.t};};

/* ---------- салон автобуса: ряды сидений вдоль бортов, проход, поручни ---------- */
function w25Seats(X,za,zb,fl,xw,col,gap,roof,zw,r){const {M,K,hi}=X;if(!hi)return;const py=Math.min(fl+1.75,(roof||9)-0.3),hit=(z0,z1)=>(zw||[]).some(w=>z1>w-0.7&&z0<w+0.7);
  (zw||[]).forEach(w=>[-1,1].forEach(sd=>{if(w<zb-0.7||w>za+0.7)return;mBox(M,Math.min(sd*0.46,sd*(xw+0.02)),fl,w-0.62,Math.max(sd*0.46,sd*(xw+0.02)),2*(r||0.46)+0.1,w+0.62,'#3a2e24','paint');}));const g=gap||0.82,nr=Math.max(1,Math.floor((za-zb)/g)),xa=0.28,xb=xw-0.06;
  for(let k=0;k<nr;k++){const z=za-0.12-k*g;if(hit(z-0.46,z))continue;[-1,1].forEach(sd=>{const x0=Math.min(sd*xa,sd*xb),x1=Math.max(sd*xa,sd*xb);
    mBox(M,x0,fl+0.3,z-0.42,x1,fl+0.38,z,col,'leather');mBox(M,x0,fl+0.38,z-0.46,x1,fl+0.86,z-0.4,col,'leather');mRB(M,x0,fl,z-0.38,x1,fl+0.3,z-0.04,0.01,'#2a2018','paint');});}
  [-1,1].forEach(sd=>tube2(M,[[sd*0.27,py,za-0.1],[sd*0.27,py,zb+0.1]],0.011,'#d3d7dc','chrome',5));
  for(let k=0;k<nr;k+=2){if(hit(za-0.12-k*g-0.46,za-0.12-k*g))continue;[-1,1].forEach(sd=>tube2(M,[[sd*0.27,py,za-0.12-k*g],[sd*0.27,fl+0.35,za-0.12-k*g]],0.01,'#d3d7dc','chrome',4));}}

/* ---------- автобус с капотом: городской b14 (до 1946), школьный b16 (1925–1959) ---------- */
W25_KIND.bus=(X,C)=>{const {M,S,K,hi,y,col}=X,b=C.b,school=b==='b16',era=C.era,e0=era===0,e2=era===2;
  if(b==='b14'&&e2)return W25_KIND.cab(X,C);
  if(school){C.wb=3.95;C.belt=e2?1.42:1.2;C.roof=2.3;}else{C.wb=e0?4.3:4.5;C.belt=1.26;C.roof=2.36;}
  C.hwc=school?0.9:0.92;if(e2)C.hwc+=0.04;C.zRear=-C.wb/2-(school?0.85:1.0);C.Lc=1.35;
  C.tum=e0?0.93:0.88;C.ru=e0?2.4:2.1;C.rc=e0?0.22:0.34;C.roofCol=school?shade(col,-0.08):(e0?'#d8d2c0':shade(col,0.35));
  const wbh=C.wb/2,zcowl=wbh-0.42,zEnd=C.zRear;
  const zB=[];if(hi)for(let z=zcowl-1.62;z>zEnd+0.55;z-=1.12)zB.push(z);C.zB=zB;C.bpil=col;C.cpil=C.roofCol;
  C.hcls=(zc,uc)=>zc>zcowl-0.04?null:(zc>zcowl-1.46&&zc<zcowl-1.3&&uc<0.56?w25Paint(col):null);
  const G=w25Conv(X,C);w25Cab(X,G,{});const {Sh,Hs}=G,sdz=sd=>(z,v)=>Sh.side(z,v,sd),lc=shade(col,0.22),dk=shade(col,-0.35);
  // салон: пол, ряды сидений, поручни
  const fl=G.fl;mFace(M,[[-0.8,fl,zEnd+0.04],[0.8,fl,zEnd+0.04],[0.8,fl,G.zCb],[-0.8,fl,G.zCb]],'#4a3626','wood',[0,fl-1,0]);
  w25Seats(X,G.zCb,zEnd+0.2,fl,G.hwc*0.9,school?'#6a4a2c':'#7a4a34',0.8,G.roof,[G.zR],G.r);
  if(hi){[-1,1].forEach(sd=>{const f=sdz(sd),za=zEnd+0.1,zb=G.zc-0.1;
      b81Rib(M,t=>f(za+(zb-za)*t,G.belt-0.02),0,1,16,0.05,0.004,lc,'paint',{h:0.004});b81Rib(M,t=>{const z=za+(zb-za)*t;return f(z,w25ay(Sh,z,G.yf+0.1));},0,1,24,0.03,0.004,lc,'paint',{h:0.004});
      if(school)b81Rib(M,t=>f(za+(zb-za)*t,G.belt-0.2),0,1,16,0.05,0.005,'#14140f','paint',{h:0.004});
      b81Rib(M,t=>f(za+(zb-za)*t,G.belt*0.5+0.35),0,1,16,0.02,0.004,'#c9a24a','metal');
      zB.concat([zEnd+0.4]).forEach(z=>{const ya=w25ay(Sh,z,G.yf+0.12);if(ya<G.belt-0.2)b81Rib(M,t=>f(z,ya+(G.belt-0.08-ya)*t),0,1,4,0.02,0.003,shade(col,-0.2),'paint',{h:0.003});});
      // дверь: передняя, складная, со стёклами
      w25Door(X,Sh,sd,G.zc-0.12,G.zCb+0.12,G.yf+0.08,G.belt-0.05,col,{hz:0.1});
      w10Sign(X,f,(za+zb)/2-0.5,(za+zb)/2+0.5,G.yf+0.2,G.yf+0.42,school?'#e8dcb4':'#e8dcb4','#2a1c10','#2a1c10',41+sd,2);});
    // табличка-указатель и стоп-сигнал, ступенька сзади, бампер
    const tail=(x,yy)=>Sh.end(x,yy,false);b81Plate(M,tail,-0.22,0.22,G.yf+0.2,G.yf+0.36,{num:S.num});
    [-1,1].forEach(sd=>{MTAG.l=1;b81Patch(M,tail,sd>0?0.55:-0.7,sd>0?0.7:-0.55,G.yf+0.55,G.yf+0.7,2,2,0.006,'#b3140c','lens',{l:1});MTAG.l=0;M.lamps.push([sd*0.62,G.yf+0.62,zEnd-0.02]);});
    tube2(M,[[-0.9,G.yf-0.03,zEnd-0.08],[-0.8,G.yf-0.03,zEnd-0.16],[0.8,G.yf-0.03,zEnd-0.16],[0.9,G.yf-0.03,zEnd-0.08]],0.03,'#d3d7dc','chrome',6);
    if(school)w10Sign(X,(u,v)=>[[u,v,zEnd-0.006],[0,0,-1]],-0.4,0.4,G.roof-0.38,G.roof-0.2,'#e8dcb4','#14140f','#14140f',63,1);
}
  else{const tail=(x,yy)=>Sh.end(x,yy,false);b81Plate(M,tail,-0.22,0.22,G.yf+0.2,G.yf+0.36,{num:S.num});M.lamps.push([0.6,G.yf+0.6,zEnd-0.02],[-0.6,G.yf+0.6,zEnd-0.02]);}
  return {len:[zEnd-0.22,G.zN+0.34],track:G.t+(C.dual?0.3:0)};};

/* ---------- вагонная компоновка (1947–1959): бескапотный фургон b44, микроавтобус b38, городской автобус b14 ---------- */
W25_KIND.cab=(X,C)=>{const {M,S,K,hi,y,col}=X,b=C.b,bus=b==='b14',mini=b==='b38',van=b==='b44',r=bus?0.46:van?0.35:0.33,wb=bus?5.0:van?2.7:2.5,t=bus?1.82:van?1.48:1.42,tw=bus?0.17:0.15,zF=wb/2,zR=-wb/2,yf=r+0.16;
  const zN=zF+(bus?0.98:van?0.66:0.62),zEnd=zR-(bus?2.1:van?0.95:0.85),zWb=zN-(bus?0.12:0.15),rake=bus?0.32:van?0.2:0.26,zWt=zWb-rake,belt=bus?1.44:van?1.18:1.06,roof=bus?2.72:van?2.2:1.98,hwc=bus?1.04:van?0.84:0.82;
  const sL=0.4,n=4,s0=0.62,aS=(s0-sL)/(1-sL)*Math.PI/2,fS=Math.pow(Math.sin(aS),2/n),xS=Math.pow(Math.cos(aS),2/n),H=hwc/xS,ymC=belt-0.42,ytC=ymC+0.42/fS;
  X.setWt('disc');w25Chassis(X,wb,t,r,tw,{dual:bus,yf,fw:0.42,zEng0:zR,zEng1:zF});
  const hw=w25pt([[zEnd,0],[zEnd+0.005,H*0.55],[zEnd+0.04,H*0.9],[zEnd+0.16,H],[zN-0.34,H],[zN-0.12,H*0.97],[zN-0.03,H*0.88],[zN-0.004,H*0.6],[zN,0]]);
  const ysv=bus?0.3:van?0.3:0.27,ys=w25pt([[zEnd,ysv+0.06],[zEnd+0.2,ysv],[zN-0.1,ysv],[zN,ysv+0.04]]),ym=w25pt([[zEnd,ymC],[zN,ymC]]),yt=w25pt([[zEnd,ytC-0.04],[zWb,ytC],[zN-0.15,ytC-0.02],[zN-0.04,ytC-0.1],[zN,ytC-0.24]]);
  const lin='#cbbd9a',dk=shade(col,-0.4),two=mini||bus,roofC=mini?(shade(col,0.55)):bus?'#e2ddd0':shade(col,-0.1);
  const zCbD=zWb-1.5,pn=bus?1.0:0.94,zB=[];if(hi&&(bus||mini))for(let z=zWb-1.42-(bus?0.2:0);z>zEnd+0.7;z-=pn)zB.push(z);
  const zCab=zWb-(van?1.3:0)-0.05;
  const hcls=van?(zc,uc)=>zc<zCab?w25Paint(uc>0.56?roofC:col):null:(mini?(zc,uc)=>zc<zCbD-0.1&&zc>zCbD-0.7&&uc<0.56?w25Paint(col):null:null);
  const arch=[[zF,r,r+0.06],[zR,r,r+0.06]];
  const Sh=b81Shell(M,{z0:zEnd,z1:zN,col,n,tuck:0.05,sL,N:bus?20:14,endK0:1.2,endK1:1.4,hw,ys,ym,yt,arches:hi?arch:[],cut:{z0:zEnd,z1:zWb,s:s0},extraZ:hi?[zWb-0.2].concat(arch.reduce((a,w)=>a.concat([w[0]-0.52,w[0]-0.3,w[0]+0.3,w[0]+0.52]),[])):[],bulk:[],inner:hi?{z0:zEnd+0.03,z1:zWb,c:'#6b5a48'}:undefined,floor:{xin:0.6},
    cls:two?(z,s,sd)=>s<0.1?null:null:undefined});
  const Hs=b81House(M,Sh,{s0,zRb:zEnd+0.01,zRt:zEnd+(bus?0.3:0.24),zWt,zWb,yR:w25pt([[zEnd,roof],[zWb,roof]]),tum:bus?0.97:0.9,ru:bus?3.2:2.5,uS:0.58,rc:bus?0.2:mini?0.3:0.2,bow:0.01,rear:van?'small':'notch',zB,col,roof:roofC,frame:dk,belt:van?col:dk,beltM:'paint',bpil:col,cpil:roofC,drip:roofC,lin,glass:'#5d7078',frontPow:0.85,cls:hcls});b81TailCap(M,Hs,zEnd+0.012,col);
  arch.forEach(a=>b81ArchLip(M,Sh,a,'#141518',0.014,{out:0.007}));
  if(hi)b81Wipers(M,Hs,zWb-rake*0.3,'#2a2b2e');
  [-1,1].forEach(sd=>{const f=(z,v)=>Sh.side(z,v,sd),za=zEnd+0.12,zb=zWb-0.1;
    if(hi){if(!bus)b81Rib(M,tt=>f(za+(zb-za)*tt,belt-0.03),0,1,16,0.04,0.004,two?'#d6dadf':shade(col,-0.25),two?'chrome':'paint',{h:0.004});
      else b81Rib(M,tt=>f(za+(zb-za)*tt,belt-0.03),0,1,24,0.05,0.004,shade(col,-0.2),'paint',{h:0.004});
      if(mini)b81Rib(M,tt=>f(za+(zb-za)*tt,belt-0.3),0,1,16,0.012,0.004,'#d6dadf','chrome');
      if(van){const nr=Math.round((zb-za)/0.21);for(let k=0;k<=nr;k++){const z=za+(zb-za)*k/nr;b81Rib(M,tt=>f(z,ys(z)+0.14+(belt-0.1-ys(z)-0.14)*tt),0,1,3,0.036,0.004,shade(col,-0.1),'paint',{h:0.012});}}
      // двери: кабины и сдвижная (боковая) / пассажирская, ручки
      w25Door(X,Sh,sd,zWb-0.12,zWb-1.0,ysv+0.14,belt-0.05,col,{hz:0.1,hy:0.1});
      if(!bus)w25Door(X,Sh,sd,zWb-1.1,zWb-(van?1.9:1.8),ysv+0.14,belt-0.05,col,{hz:0.1,hy:0.1});else{w25Door(X,Sh,sd,zWb-0.1,zWb-0.82,ysv+0.14,belt-0.05,col,{hz:0.1,hy:0.1});w25Door(X,Sh,sd,zWb-1.0,zWb-1.7,ysv+0.14,belt-0.05,col,{hz:0.1,hy:0.1});}}
    if(hi&&van)w10Sign(X,(z,v)=>Hs.at(z,v,sd),zEnd+(zCab-zEnd)*0.5-0.55,zEnd+(zCab-zEnd)*0.5+0.55,0.08,0.4,'#e8dcb4','#2a1c10','#2a1c10',17+sd,2);});
  // перёд: решётка/панель, круглые фары, бампер, номер
  const nose=(x,yy)=>Sh.end(x,yy,true),tail=(x,yy)=>Sh.end(x,yy,false);
  b81Patch(M,nose,-0.5*hwc,0.5*hwc,0.4,belt-0.12,hi?8:2,2,0.004,'#141516','matte');
  if(hi){const n2=bus?6:5;for(let k=0;k<n2;k++){const yy=0.5+(belt-0.2-0.5)*k/(n2-1);b81Rib(M,tt=>nose(-0.5*hwc+hwc*tt,yy),0,1,10,0.022,0.01,'#d6dadf','chrome',{h:0.008});}
    [-1,1].forEach(sd=>b81Rib(M,tt=>nose(sd*0.5*hwc,0.4+(belt-0.52)*tt),0,1,5,0.026,0.012,'#d6dadf','chrome',{h:0.01}));}
  [-1,1].forEach(sd=>{const [p,nm]=b81Front(Sh,sd*(hwc-0.2),belt-0.34);w25Head(M,p,nm,col,mini?0.085:0.08);const [q,m2]=nose(sd*(hwc-0.2),belt-0.58);w25Park(M,q,m2,0.032);});
  b81Plate(M,nose,-0.22,0.22,0.3,0.45,{num:S.num});
  if(hi){const ptx=[];for(let k=0;k<=10;k++){const x=-hwc-0.04+(2*hwc+0.08)*k/10,[q]=nose(w25c(x,-hwc+0.12,hwc-0.12),0.34);ptx.push([x,0.34,q[2]+0.09-(Math.abs(x)>hwc-0.12?(Math.abs(x)-hwc+0.12)*1.5:0)]);}
    tube2(M,ptx,0.036,'#d6dadf','chrome',7);const ptr=ptx.map(q=>{const [w]=tail(w25c(q[0],-hwc+0.1,hwc-0.1),0.34);return [q[0],0.34,w[2]-0.09+(Math.abs(q[0])>hwc-0.12?(Math.abs(q[0])-hwc+0.12)*1.5:0)];});tube2(M,ptr,0.036,'#d6dadf','chrome',7);}
  [-1,1].forEach(sd=>{MTAG.l=1;b81Patch(M,tail,sd>0?0.5:-0.66,sd>0?0.66:-0.5,0.62,0.8,2,2,0.006,'#b3140c','lens',{l:1});MTAG.l=0;M.lamps.push([sd*0.58,0.71,zEnd-0.02]);});
  b81Plate(M,tail,-0.22,0.22,0.5,0.62,{num:S.num});
  // задние двери фургона и микроавтобуса: шов, ручка; городской автобус — решётка мотора
  if(hi&&!bus){b81Rib(M,tt=>tail(0,0.45+(belt+0.5)*tt),0,1,8,0.01,0.004,'#0b0b0d','matte');}
  if(hi&&bus){for(let k=0;k<7;k++)b81Patch(M,tail,-0.6,0.6,0.9+k*0.05,0.925+k*0.05,6,1,0.004,'#101011','matte');}
  // салон и водитель
  const G={zc:zWb,zCb:zCbD,yf,belt,era:2,fl:van?0.62:mini?0.55:0.62,zWb,rake,hwc,t};
  const fl=G.fl;if(bus)mFace(M,[[-hwc*0.9,fl,zEnd+0.1],[hwc*0.9,fl,zEnd+0.1],[hwc*0.9,fl,zWb-0.05],[-hwc*0.9,fl,zWb-0.05]],'#4a3626','wood',[0,fl-1,0]);else mFace(M,[[-hwc*0.9,fl,zEnd+0.05],[hwc*0.9,fl,zEnd+0.05],[hwc*0.9,fl,zWb-0.05],[-hwc*0.9,fl,zWb-0.05]],van?'#7a5a38':'#3a3028',van?'wood':'cloth',[0,fl-1,0]);
  if(bus)w25Seats(X,zCbD-0.3,zEnd+0.5,fl,hwc*0.92,'#4a6a5a',0.78,roof,[zR,zF],r);
  else if(mini)w25Seats(X,zCbD-0.0,zEnd+0.35,fl,hwc*0.92,'#7a5a3a',0.85,roof,[zR],r);
  w25Cab(X,G,{});
  return {len:[zEnd-0.14,zN+0.2],track:t+(bus?0.36:0)};};

/* ---------- пикап b40 (1948–1959): кабина от легковой, борта кузова по линии кабины, колёсные ниши ---------- */
W25_KIND.pick=(X,C)=>{const {M,S,K,hi,y,col}=X;C.tum=0.88;C.ru=3;C.rc=0.22;
  const G=w25Conv(X,C);w25Cab(X,G,{pick:true});const {Sh:Sc,Hs}=G;
  // кузов: открытая коробка — отдельный корпус с арками, обивкой изнутри и закруглённой кромкой
  const z1=G.zCb-0.03,z0=G.zR-0.72,r=G.r,bc=col,bi=shade(col,-0.5),yTop=1.07,fy=G.yf+0.1;
  const bw=w25pt([[z0,0],[z0+0.005,0.5],[z0+0.04,0.82],[z0+0.12,0.9],[z0+0.4,0.92],[z1-0.1,0.92],[z1-0.01,0.9],[z1,0]]);
  const Sb=b81Shell(M,{z0,z1,col,n:7,tuck:0.03,sL:0.3,endK0:1.3,endK1:0.3,hw:bw,ys:w25pt([[z0,fy-0.1],[z1,fy-0.1]]),ym:w25pt([[z0,0.95],[z1,0.95]]),yt:w25pt([[z0,yTop],[z1,yTop]]),arches:hi?[[G.zR,r,r+0.06]]:[],N:10,
    cut:{z0:z0+0.07,z1:z1-0.05,s:0.8},extraZ:[],bulk:[[z1-0.04,'#2a241d',-1]],inner:hi?{z0:z0+0.06,z1:z1,c:shade(col,-0.3),m:'paint'}:undefined,floor:{xin:0.6}});
  if(hi)b81ArchLip(M,Sb,[G.zR,r,r+0.06],shade(col,-0.15),0.014,{out:0.007});
  // пол кузова из досок и ниши колёс
  const fl=fy+0.03,dc=[];if(hi)for(let k=1;k<12;k++){const xx=-0.6+1.2*k/12;dc.push({a:[xx,fl+0.002,z0+0.1],b:[xx,fl+0.002,z1-0.06],w:0.012,c:'#5a4028'});}
  mFace(M,[[-0.62,fl,z0+0.08],[0.62,fl,z0+0.08],[0.62,fl,z1-0.05],[-0.62,fl,z1-0.05]],'#9a7a52','wood',[0,fl-1,0],false,dc);
  [-1,1].forEach(sd=>{mRB(M,sd*0.4-0.2,fl,G.zR-0.45,sd*0.4+0.2,fl+0.34,G.zR+0.45,0.05,shade(col,-0.3),'paint');});
  if(hi){const sdz=sd=>(z,v)=>Sb.side(z,v,sd);
    [-1,1].forEach(sd=>{const f=sdz(sd);
      // кромка борта — трубка по краю проёма
      const P=[];for(let k=0;k<=16;k++){const z=z0+0.07+(z1-0.05-z0-0.07)*k/16;P.push(Sb.pt(z,0.8,sd));}tube2(M,P,0.022,shade(col,-0.1),'paint',6);
      b81Rib(M,tt=>f(z0+0.2+(z1-z0-0.4)*tt,0.8),0,1,16,0.03,0.003,'#d6dadf','chrome');
      // штамповка борта: два продольных ребра
      [0.62,0.84].forEach(v=>b81Rib(M,tt=>{const z=z0+0.2+(z1-z0-0.4)*tt;return f(z,w25ay(Sb,z,v));},0,1,20,0.018,0.004,shade(col,-0.18),'paint',{h:0.006}));
      // шов кабины/кузова, дверь, ручка, зеркало
      w25Door(X,Sc,sd,G.zc-0.06,G.zCb+0.1,G.yf+0.1,G.belt-0.04,col,{hz:0.1});
      const [mp]=Sc.side(G.zWb-0.05,G.belt+0.0,sd),mh=[mp[0]+sd*0.17,mp[1]+0.17,mp[2]-0.02];b81Tube(M,[mp,mh],0.009,'#d6dadf','chrome',5);mRB(M,mh[0]-0.02,mh[1]-0.09,mh[2]-0.05,mh[0]+0.02,mh[1]+0.09,mh[2]+0.0,0.012,'#d6dadf','chrome');});
    // задний борт: штамповка, ручка, шарниры; бампер и фонари
    const tail=(x,yy)=>Sb.end(x,yy,false);
    b81Patch(M,tail,-0.62,0.62,0.7,0.94,10,2,0.005,shade(col,-0.1),'paint');b81Rib(M,tt=>tail(-0.62+1.24*tt,0.82),0,1,10,0.03,0.006,'#d6dadf','chrome',{h:0.005});
    [-1,1].forEach(sd=>{MTAG.l=1;b81Patch(M,tail,sd>0?0.62:-0.78,sd>0?0.78:-0.62,0.72,0.92,2,3,0.006,'#b3140c','lens',{l:1});MTAG.l=0;M.lamps.push([sd*0.7,0.82,z0-0.02]);});
    b81Plate(M,tail,-0.22,0.22,0.5,0.62,{num:S.num});
    const ptx=[];for(let k=0;k<=10;k++){const x=-0.84+1.68*k/10,[q]=tail(w25c(x,-0.7,0.7),0.46);ptx.push([x,0.46,q[2]-0.08+(Math.abs(x)>0.7?(Math.abs(x)-0.7)*1.4:0)]);}tube2(M,ptx,0.036,'#d6dadf','chrome',7);}
  else b81Plate(M,(x,yy)=>Sb.end(x,yy,false),-0.22,0.22,0.5,0.62,{num:S.num});
  return {len:[z0-0.18,G.zN+0.28],track:G.t};};

/* ---------- цистерна b20 ---------- */
W25_KIND.tank=(X,C)=>{const {M,S,K,hi,y,col,B,tube}=X,G=w25Conv(X,C),e2=C.era===2,e0=C.era===0;w25Cab(X,G,{});
  const by=Math.max(G.yf+0.02,2*G.r+0.07),z1=G.zCb-0.14,z0=G.zR-0.95,rx=0.84,ry=0.62,yc=by+0.1+ry;
  [-1,1].forEach(sd=>B(sd*0.4-0.05,G.yf-0.05,z0+0.1,sd*0.4+0.05,by,z1-0.1,K.chassis,'paint'));
  // седла: поперечные стойки между рамой и баком
  [z1-0.35,(z0+z1)/2,z0+0.4].forEach(z=>mRB(M,-0.62,by,z-0.1,0.62,by+0.14,z+0.1,0.03,'#2a2b2e','paint'));
  wkTank(X,rx,ry,yc,z1,z0,col,'paint');
  if(hi){// пояса, люки, трап, сливной шкаф, поручень
    const ring=(z,k)=>{const P=[];for(let i=0;i<=28;i++){const a=i/28*Math.PI*2;P.push([Math.cos(a)*rx*k,yc+Math.sin(a)*ry*k,z]);}tube2(M,P,0.016,e2?'#d6dadf':shade(col,-0.3),e2?'chrome':'paint',4);};
    [0.18,0.45,0.72].forEach(f=>ring(z1-(z1-z0)*f,1.004));
    [0.3,0.62].forEach(f=>{const z=z1-(z1-z0)*f;mLathe(M,[0,yc+ry-0.01,z],'y',[[0.22,0],[0.22,0.07],[0.18,0.1],[0.001,0.11]],14,shade(col,0.1),'paint');mLathe(M,[0,yc+ry+0.1,z],'y',[[0.03,0],[0.03,0.04],[0.001,0.045]],8,'#2a2b2e','metal');});
    tube2(M,[[-0.55,yc+ry*0.86,z1-0.12],[-0.55,yc+ry*0.86+0.22,z1-0.12],[-0.55,yc+ry*0.86+0.22,z0+0.3],[-0.55,yc+ry*0.86,z0+0.3]],0.012,'#d6dadf','chrome',5);
    // трап сзади
    [-1,1].forEach(sd=>tube2(M,[[sd*0.2,by-0.05,z0-0.05],[sd*0.2,yc+ry*0.8,z0-0.05]],0.012,'#2a2b2e','metal',4));for(let k=0;k<7;k++)tube2(M,[[-0.2,by+0.1+k*0.17,z0-0.05],[0.2,by+0.1+k*0.17,z0-0.05]],0.009,'#2a2b2e','metal',4);
    // сливной шкаф и шланг, фонари
    mRB(M,-0.5,by-0.1,z0-0.12,0.5,by+0.36,z0+0.04,0.02,'#3a3b3e','paint');[-0.3,-0.1,0.1,0.3].forEach(x=>mLathe(M,[x,by+0.12,z0-0.12],'z',[[0.03,0],[0.03,-0.05],[0.001,-0.06]],8,'#c9a24a','metal'));}
  X.tailLamp(0.74,by+0.2,z0-0.05);X.tailLamp(-0.74,by+0.2,z0-0.05);if(S.num)X.plate([0,by+0.15,z0-0.13],[0,0,-1],[1,0,0],0.3,0.22);
  [-1,1].forEach(sd=>hi&&mSweep(M,sd*(G.t/2+C.tw*0.6),arcPath(G.r,G.zR,G.r+0.06,Math.PI*0.2,Math.PI*0.95,10),C.tw*2.4+0.1,0.03,e2?shade(col,-0.1):'#141518',[G.r,G.zR],{skirt:0.02}));
  return {len:[z0-0.2,G.zN+0.3],track:G.t+0.34};};

/* ---------- самосвал b21: опрокидной кузов с бортами, козырьком над кабиной (с 1936), гидроподъёмником, шарнирами ---------- */
W25_KIND.dump=(X,C)=>{const {M,S,K,hi,y,col,B,tube}=X,G=w25Conv(X,C),e2=C.era===2,e0=C.era===0;w25Cab(X,G,{});
  const by=Math.max(G.yf+0.02,2*G.r+0.07)+0.04,z1=G.zCb-0.08,z0=G.zR-0.85,bw=0.97,H=0.78,fl=by+0.08,sc=e0?'#7a5a38':col,sm=e0?'wood':'paint',cc=shade(col,-0.2);
  [-1,1].forEach(sd=>B(sd*0.4-0.05,G.yf-0.05,z0+0.1,sd*0.4+0.05,by-0.04,z1-0.1,K.chassis,'paint'));
  // подрамник и шарнир опрокидывания
  [-1,1].forEach(sd=>B(sd*0.55-0.06,by-0.04,z0+0.05,sd*0.55+0.06,by+0.02,z1-0.2,'#2a2b2e','paint'));if(hi)mLathe(M,[0,by+0.02,z0+0.04],'x',[[0.045,-0.6],[0.045,0.6]],8,'#3a3b3e','metal',{two:true});
  mRB(M,-bw,by+0.02,z0-0.03,bw,fl,z1,0.025,cc,'paint');
  if(hi){const dc=[];for(let k=1;k<9;k++){const xx=-bw+2*bw*k/9;dc.push({a:[xx,fl+0.002,z0+0.04],b:[xx,fl+0.002,z1-0.04],w:0.01,c:shade(cc,-0.3)});}mFace(M,[[-bw+0.03,fl+0.001,z0+0.03],[bw-0.03,fl+0.001,z0+0.03],[bw-0.03,fl+0.001,z1-0.03],[-bw+0.03,fl+0.001,z1-0.03]],cc,'paint',[0,fl-1,0],false,dc);}
  [-1,1].forEach(sd=>{const x=sd*bw;mRB(M,x-0.03,fl,z0-0.03,x+0.03,fl+H,z1,0.02,sc,sm);
    if(hi){const ns=Math.round((z1-z0)/0.5);for(let k=0;k<=ns;k++){const z=z0+0.03+(z1-z0-0.06)*k/ns;mRB(M,sd*(bw+0.025)-0.012,fl+0.05,z-0.03,sd*(bw+0.025)+0.012,fl+H-0.04,z+0.03,0.008,e0?'#5a4028':shade(col,-0.2),e0?'wood':'paint');}
      mRB(M,x-0.05,fl+H-0.03,z0-0.04,x+0.05,fl+H+0.03,z1+0.02,0.012,shade(col,-0.25),'paint');}});
  // передний щит выше бортов, с козырьком над кабиной (с 1936)
  const hf=H+(e0?0.3:0.38);mRB(M,-bw,fl,z1-0.07,bw,fl+hf,z1,0.025,sc,sm);
  if(!e0){const zr=G.zc-0.1,yA=fl+hf,yB=G.roof+0.1,P=[[-bw,yA,z1-0.04],[bw,yA,z1-0.04],[bw*0.92,yB,zr],[-bw*0.92,yB,zr]];mFace(M,P,col,'paint',[0,yA-1,z1-1],true);
    [-1,1].forEach(sd=>mFace(M,[[sd*bw,yA,z1-0.04],[sd*bw*0.92,yB,zr],[sd*bw*0.92,yB-0.05,zr],[sd*bw,yA-0.08,z1-0.04]],shade(col,-0.1),'paint',[0,yA,z1],true));
    mRB(M,-bw*0.92,yB-0.05,zr,bw*0.92,yB,zr+0.04,0.01,shade(col,-0.1),'paint');}
  // задний борт на шарнирах: рёбра и запоры
  mRB(M,-bw,fl,z0-0.07,bw,fl+H,z0,0.02,sc,sm);
  if(hi){[-1,1].forEach(sd=>[0.2,0.4,0.6].forEach(k=>mRB(M,sd*bw*k-0.014,fl+0.05,z0-0.085,sd*bw*k+0.014,fl+H-0.05,z0-0.06,0.006,shade(col,-0.25),'paint')));
    [-1,1].forEach(sd=>{tube2(M,[[sd*(bw-0.02),fl+0.1,z0-0.08],[sd*(bw-0.02),fl+H-0.06,z0-0.08]],0.014,'#2a2b2e','metal',4);mBox(M,sd*bw-0.04,fl+H*0.5-0.04,z0-0.1,sd*bw+0.04,fl+H*0.5+0.04,z0-0.07,'#d6dadf','chrome');});
    // гидроподъёмник: цилиндр и шток
    mLathe(M,[0,G.yf+0.03,z1+0.5],'y',[[0.065,0],[0.065,0.33],[0.04,0.34]],12,'#3a3b3e','metal',{two:true});mLathe(M,[0,G.yf+0.35,z1+0.5],'y',[[0.034,0],[0.034,0.3],[0.001,0.31]],10,'#d6dadf','chrome',{two:true});}
  X.tailLamp(0.82,by+0.2,z0-0.09);X.tailLamp(-0.82,by+0.2,z0-0.09);if(S.num)X.plate([0,by+0.18,z0-0.1],[0,0,-1],[1,0,0],0.3,0.22);
  if(hi)[-1,1].forEach(sd=>mSweep(M,sd*(G.t/2+C.tw*0.6),arcPath(G.r,G.zR,G.r+0.06,Math.PI*0.2,Math.PI*0.95,10),C.tw*2.4+0.1,0.03,e2?shade(col,-0.1):'#141518',[G.r,G.zR],{skirt:0.02}));
  return {len:[z0-0.2,G.zN+0.3],track:G.t+0.34};};

/* ---------- пожарный автомобиль b17: открытая кабина до 1935, закрытая позже; кузов с отсеками, лестница, рукава, насос ---------- */
W25_KIND.fire=(X,C)=>{const {M,S,K,hi,y,col,B,tube}=X,e0=C.era===0,e2=C.era===2;C.open=e0;C.wb=3.9;C.hood=C.hood+0.02;
  const G=w25Conv(X,C);w25Cab(X,G,{});
  const by=Math.max(G.yf+0.1,0.9),z1=G.zCb-0.98,z0=G.zR-0.85,bw=0.9,Hb=0.92,wh='#e8e4d8',dk=shade(col,-0.35),ch='#d6dadf';
  [-1,1].forEach(sd=>B(sd*0.4-0.05,G.yf-0.05,z0+0.1,sd*0.4+0.05,by,G.zCb-0.05,K.chassis,'paint'));
  // кормовой пост: сиденье бойцов позади кабины, рядом — ящики, борта низкие
  const fl=by+0.04;mRB(M,-bw,by,z1,bw,fl,G.zCb-0.03,0.02,dk,'paint');
  mRB(M,-0.7,fl,G.zCb-0.45,0.7,fl+0.28,G.zCb-0.05,0.04,K.leather,'leather');mRB(M,-0.7,fl+0.28,G.zCb-0.5,0.7,fl+0.72,G.zCb-0.45,0.05,K.leather,'leather');
  [-1,1].forEach(sd=>{mRB(M,sd*bw-0.025,fl,z1,sd*bw+0.025,fl+0.36,G.zCb-0.03,0.015,col,'paint');X.mechF(sd*0.32,fl+0.25,G.zCb-0.1);});
  // кузов: отсеки с жалюзийными дверями, насосная панель, рукавная площадка
  mRB(M,-bw,by,z0,bw,by+Hb,z1+0.02,0.03,col,'paint');
  [-1,1].forEach(sd=>{const x=sd*(bw+0.004),zs=[z0+0.12,(z0+z1)/2-0.1,z1-0.12];
    if(hi){[[z0+0.14,z0+0.8],[z0+0.9,z0+1.55],[z0+1.65,z1-0.12]].forEach(([za,zb],i)=>{if(zb-za<0.3)return;mRB(M,x-0.006*sd,by+0.14,za,x+0.012*sd,by+Hb-0.12,zb,0.012,shade(col,-0.08),'paint');
        const nl=Math.round((Hb-0.26)/0.075);for(let k=1;k<nl;k++)tube2(M,[[x+sd*0.014,by+0.14+(Hb-0.26)*k/nl,za+0.03],[x+sd*0.014,by+0.14+(Hb-0.26)*k/nl,zb-0.03]],0.004,shade(col,-0.35),'paint',3);
        mRB(M,x+sd*0.012-0.01,by+0.1+(Hb-0.2)*0.4,zb-0.05,x+sd*0.012+0.015*sd,by+0.1+(Hb-0.2)*0.6,zb-0.0,0.004,ch,'chrome');});
      // насосная панель на правом борту: ряд манометров
      if(sd>0){const zp=z0+1.62,yp=by+Hb*0.55;mRB(M,x-0.004,yp-0.17,zp-0.2,x+0.018,yp+0.17,zp+0.2,0.01,'#2a2b2e','paint');[-0.1,0.1].forEach((dz,i)=>b81Gauge(M,[x+0.02,yp+0.07,zp+dz],[1,0,0],0.04,{val:0.3+0.3*i,ticks:8}));
        [-0.1,0.1].forEach(dz=>mLathe(M,[x+0.02,yp-0.08,zp+dz],'x',[[0.035,0],[0.035,0.02],[0.01,0.03]],10,'#c9a24a','metal'));}
      // подножка вдоль борта и поручни
      mRB(M,x-0.02,by-0.03,z0+0.1,x+0.16*sd,by+0.0,z1-0.1,0.008,K.dark,'paint');}});
  // крыша: рукавная постель, лестница на кронштейнах, сирена и мигалка
  const yT=by+Hb;
  mRB(M,-bw+0.05,yT,z0+0.1,bw-0.05,yT+0.06,z1-0.05,0.02,'#2a2a2a','paint');
  if(hi){for(let k=0;k<12;k++)tube2(M,[[-bw+0.1,yT+0.08,z0+0.2+k*0.12],[bw-0.1,yT+0.08,z0+0.2+k*0.12]],0.03,'#8a1c14','cloth',5);
    [-1,1].forEach(sd=>{tube2(M,[[sd*0.34,yT+0.34,G.zCb-0.5],[sd*0.34,yT+0.34,z0-0.5]],0.014,'#c9a24a','metal',5);[0.9,0.0,-0.9].forEach(dz=>tube2(M,[[sd*0.34,yT+0.06,(z0+z1)/2+dz],[sd*0.34,yT+0.34,(z0+z1)/2+dz]],0.01,'#2a2b2e','metal',4));});
    for(let z=G.zCb-0.5;z>z0-0.5;z-=0.3)tube2(M,[[-0.34,yT+0.34,z],[0.34,yT+0.34,z]],0.009,'#c9a24a','metal',4);
    if(e0){mLathe(M,[0.0,G.Hh0+0.02,G.zc+0.35],'y',[[0.001,0.0],[0.04,0.03],[0.07,0.09],[0.09,0.14],[0.1,0.15],[0.08,0.14],[0.001,0.1]],14,'#c9a24a','metal',{two:true});}
    else{mLathe(M,[0,yT+0.1,z1+0.15],'y',[[0.07,0],[0.09,0.05],[0.06,0.1],[0.001,0.11]],12,'#8a8f96','metal');MTAG.l=2;mLathe(M,[0,yT+0.0,G.zc-0.3],'y',[[0.001,0.18],[0.07,0.14],[0.09,0.06],[0.1,0.0]],12,'#d2231c','lens');MTAG.l=0;}}
  // задняя площадка и поручни, фонари
  mRB(M,-0.8,by-0.05,z0-0.4,0.8,by-0.02,z0+0.02,0.01,K.dark,'paint');if(hi)[-1,1].forEach(sd=>{tube2(M,[[sd*0.8,by-0.02,z0-0.38],[sd*0.8,by+0.82,z0-0.38],[sd*0.8,by+0.86,z0+0.02]],0.014,ch,'chrome',5);});
  X.tailLamp(0.74,by+0.5,z0-0.01);X.tailLamp(-0.74,by+0.5,z0-0.01);if(S.num)X.plate([0,by+0.3,z0-0.02],[0,0,-1],[1,0,0],0.3,0.22);
  if(hi)[-1,1].forEach(sd=>mSweep(M,sd*(G.t/2+0.02),arcPath(G.r,G.zR,G.r+0.06,Math.PI*0.2,Math.PI*0.95,10),C.tw*1.5+0.14,0.03,'#141518',[G.r,G.zR],{skirt:0.02}));
  return {len:[z0-0.45,G.zN+0.3],track:G.t+(C.dual?0.34:0)};};

/* ---------- тягач с полуприцепом b13 ---------- */
W25_KIND.semi=(X,C)=>{const {M,S,K,hi,y,col,B,tube}=X,e0=C.era===0,e2=C.era===2;C.dual=0;const G=w25Conv(X,C);w25Cab(X,G,{});
  // в шейдере вращаются шесть колёс: сдвоенные делят номер со своим внутренним колесом
  const dxw=C.tw+0.03,tF=G.t/2;w25Twin(X,-(tF+dxw),G.zR,G.r,C.tw,2);w25Twin(X,tF+dxw,G.zR,G.r,C.tw,4);
  const by=Math.max(G.yf+0.05,2*G.r+0.06),zk=G.zR+0.12,zf=G.zR+0.75,zT0=G.zR-5.1,zTa=zT0+1.0,r=G.r,tw=C.tw,t=G.t,dk=shade(col,-0.4);
  [-1,1].forEach(sd=>B(sd*0.4-0.05,G.yf-0.05,G.zR-0.9,sd*0.4+0.05,by,G.zCb-0.05,K.chassis,'paint'));
  // седло и опорная плита
  mLathe(M,[0,by+0.01,zk],'y',[[0.0,0],[0.37,0],[0.37,0.05],[0.001,0.06]],hi?16:8,'#3a3b3e','metal');mRB(M,-0.5,by-0.04,zk-0.5,0.5,by+0.0,zk+0.5,0.03,'#2a2b2e','paint');
  // полуприцеп: рама, колёса тележки, опоры, платформа или фургон
  const dh=by+0.13;
  [-1,1].forEach(sd=>B(sd*0.45-0.05,dh-0.2,zT0,sd*0.45+0.05,dh,zf-0.05,K.chassis,'paint'));
  [-1,1].forEach(sd=>{X.WH(sd*t/2,r,zTa,r,tw,false,false);w25Twin(X,sd*(t/2+tw+0.03),zTa,r,tw,M.wheels.length);});tube([[-t/2,r,zTa],[t/2,r,zTa]],0.05,K.chassis,'paint',hi?8:4);
  [-1,1].forEach(sd=>{tube([[sd*0.62,dh-0.1,zf+0.15],[sd*0.62,0.3,zf+0.12]],0.04,'#3a3b3e','metal',5);if(hi)mRB(M,sd*0.62-0.1,0.26,zf+0.04,sd*0.62+0.1,0.3,zf+0.2,0.01,'#2a2b2e','paint');});
  const bw=1.04;
  if(e2){ // фургон: гладкие борта с рёбрами и задними дверями
    const Hh=2.2,zA=zf-0.05;mRB(M,-bw,dh,zT0,bw,dh+0.06,zA,0.02,K.chassis,'paint');
    const secs=[[zA,0.96],[zA-0.05,1.0],[zA-0.6,1.04],[zT0+0.05,1.04],[zT0,1.0]].map(([z,w])=>({z,p:rsec(w,w*0.98,dh+0.06,dh+Hh,0.04,0.1,hi?3:1,'o')}));
    mLoft2(M,secs,shade(col,0.35),'paint',{wrap:true});mCap(M,secs[0],shade(col,0.35),'paint',1);mCap(M,secs[4],shade(col,0.35),'paint',-1);
    if(hi){[-1,1].forEach(sd=>{const nr=Math.round((zA-zT0-0.2)/0.55);for(let k=0;k<=nr;k++){const z=zA-0.25-(zA-zT0-0.4)*k/nr;mRB(M,sd*1.05-0.012,dh+0.3,z-0.02,sd*1.05+0.015,dh+Hh-0.15,z+0.02,0.006,shade(col,0.1),'paint');}
        mRB(M,sd*1.04-0.01,dh+0.9,zT0+0.1,sd*1.04+0.02,dh+1.0,zA-0.2,0.01,col,'paint');});
      tube2(M,[[0,dh+0.2,zT0-0.012],[0,dh+Hh-0.2,zT0-0.012]],0.008,'#0b0b0d','matte',3);}
    X.tailLamp(0.84,dh+0.45,zT0-0.04);X.tailLamp(-0.84,dh+0.45,zT0-0.04);
  }else{ // платформа с низкими бортами и грузом под брезентом
    const Hh=0.4;mRB(M,-bw,dh,zT0,bw,dh+0.08,zf-0.05,0.02,'#6a4a2c','wood');
    [-1,1].forEach(sd=>mRB(M,sd*bw-0.025,dh+0.08,zT0,sd*bw+0.025,dh+0.08+Hh,zf-0.05,0.01,'#8a6a44','wood'));mRB(M,-bw,dh+0.08,zf-0.1,bw,dh+0.08+Hh+0.2,zf-0.05,0.01,'#5a4028','wood');mRB(M,-bw,dh+0.08,zT0-0.04,bw,dh+0.08+Hh,zT0,0.01,'#8a6a44','wood');
    const tc=e0?'#4a4a34':'#5a5a46',zA2=zf-0.15,zB2=zT0+0.2,tarp=[[zA2,0.55,1.15],[zA2-0.25,0.9,1.5],[zA2-0.6,0.98,1.62],[zB2+0.6,0.98,1.62],[zB2+0.25,0.9,1.5],[zB2,0.55,1.15]].map(([z,w,h])=>({z,p:rsec(w,w,dh+0.1,dh+h+0.1,0.05,0.2,hi?3:1,'o')}));
    mLoft2(M,tarp,tc,'cloth',{wrap:true});mCap(M,tarp[0],tc,'cloth',1);mCap(M,tarp[5],tc,'cloth',-1);
    if(hi)for(let k=0;k<7;k++){const z=zA2-0.4-k*(zA2-zB2-0.8)/6;tube2(M,[[-0.99,dh+0.45,z],[-0.9,dh+1.1,z],[0,dh+1.78,z],[0.9,dh+1.1,z],[0.99,dh+0.45,z]],0.012,'#d9c27a','cloth',4);}
    X.tailLamp(0.84,dh+0.3,zT0-0.04);X.tailLamp(-0.84,dh+0.3,zT0-0.04);}
  if(S.num)X.plate([0,dh+0.25,zT0-0.05],[0,0,-1],[1,0,0],0.3,0.22);
  if(hi)[-1,1].forEach(sd=>{mSweep(M,sd*(t/2+tw*0.6),arcPath(r,zTa,r+0.06,Math.PI*0.15,Math.PI*0.9,10),tw*2.4+0.1,0.03,'#141518',[r,zTa],{skirt:0.02});mSweep(M,sd*(t/2+tw*0.6),arcPath(r,G.zR,r+0.06,Math.PI*0.2,Math.PI*0.95,10),tw*2.4+0.1,0.03,'#141518',[r,G.zR],{skirt:0.02});});
  return {len:[zT0-0.2,G.zN+0.3],track:t+0.34};};
