/* ===== 0.81 · 3D (81.6): открытые машины 1895–1921 — новый облик уровня образца =====
   Виды: vet00 — экипаж «вис-а-ви» (1895–1900, румпель, высокий деревянный ящик);
         open10 — двухместный runabout (в том числе «изогнутый передок»), тонно с входом сзади, фаэтон/туринг («торпедо» после 1910 года),
                  родстер/рейсэбаут (два ковша без кузова, круглый бак, запаски).
   Кузов — гладкая поверхность по сечениям (b81Shell): выгнутые борта, закруглённая корма, вырез салона с кожаным кантом; внутри — сиденья
   с прострочкой и подлокотниками, щиток b81Dash10, руль или румпель; снаружи — латунные фары-барабаны и боковые керосиновые фонари,
   клаксон-груша, рычаги справа, подножки с ковриками и ящиками, складной верх-гармошка, ветровое стекло в латунной рамке на растяжках.
   Облик — общий для своего вида и эпохи, без копии конкретной модели и без эмблем марок. */

/* ---------- выбор вида ---------- */
B81_PICK.push(S=>{if(!S||typeof S.y!=='number'||S.y>=1922)return '';const st=S.style,b=S.b||'';
  if(st==='sport')return (b==='b10'||b==='b1')?'open10':'';
  if(st!=='carriage'&&st!=='runabout'&&st!=='tonneau'&&st!=='tourer')return '';
  if(b!=='b1'&&b!=='b2'&&b!=='b3'&&b!=='b10')return '';
  return st==='carriage'?'vet00':'open10';});

/* ---------- общие мелочи ---------- */
// 0.81 · 3D (81.6): разброс черт по легенде. V=null (обычная машина) — прибавка 0, множитель 1, выбор — первый.
function o10vo(V,i,a,b){return V?V.span(i,a,b):0;}
function o10vm(V,i,a,b){return V?V.span(i,a,b):1;}
function o10vp(V,i,arr,def){return V?V.pick(i,arr):(def===undefined?arr[0]:def);}
// шарик (рукоятка, головка болта): лёгкое тело вращения
function o10Ball(M,x,y,z,r,col,mat){mLathe(M,[x,y,z],'y',[[0.001,-r],[r*0.95,-r*0.3],[r*0.95,r*0.3],[0.001,r]],6,col,mat);}
// доля s вдоль сечения b81Shell, при которой кромка выреза лежит на доле q подъёма плеча
function o10CutS(sL,n,q){const a=Math.asin(Math.min(1,Math.pow(q,n/2)));return sL+(1-sL)*a/(Math.PI/2);}
// мягкий кант по краю выреза салона: замкнутая петля по поверхности корпуса
function o10Rim(X,Sh,cut,ed,rad,col,mat){if(!Sh)return;const {M,hi}=X,P=[],K=hi?12:5,KS=hi?6:3,za=cut.z0,zb=cut.z1;
  for(let k=0;k<=K;k++)P.push(Sh.pt(za+(zb-za)*k/K,ed,1));
  for(let k=1;k<=KS;k++)P.push(Sh.pt(zb,ed+(1-ed)*k/KS,1));
  for(let k=KS-1;k>=0;k--)P.push(Sh.pt(zb,ed+(1-ed)*k/KS,-1));
  for(let k=K;k>=0;k--)P.push(Sh.pt(za+(zb-za)*k/K,ed,-1));
  for(let k=1;k<=KS;k++)P.push(Sh.pt(za,ed+(1-ed)*k/KS,-1));
  for(let k=KS-1;k>=1;k--)P.push(Sh.pt(za,ed+(1-ed)*k/KS,1));
  P.push(P[0]);b81Tube(M,P,rad,col,mat,hi?6:3);}
// заглушка торца капота за радиатором
function o10Cap(M,Sh,z,col){if(!Sh)return;const ring=[];for(let k=0;k<=12;k++){const [x,y]=Sh.sec(z,k/12);ring.push([x,y,z]);}for(let k=11;k>=1;k--){const [x,y]=Sh.sec(z,k/12);ring.push([-x,y,z]);}mFace(M,ring,col||'#18191b','matte',[0,0.8,z-1]);}
// кузов: подробный уровень — гладкая поверхность b81Shell; простой — несколько сечений (мало граней)
function o10Mk(X,P){if(X.hi){P.N=P.N||24;return b81Shell(X.M,P);}o10Lo(X,P);return null;}
function o10Lo(X,P){const {M}=X,{z0,z1,col,hw,ys,ym,yt,cut}=P,srt=a=>a.slice().sort((p,q)=>p-q).filter((z,i,A)=>i===0||z-A[i-1]>0.03);let zc=z0+0.012;
  if(cut){zc=cut.z1;const zs=srt([z0+0.012,z0+0.07,z0+0.3,(z0+zc)/2,zc-0.25,zc]),secs=zs.map(z=>({z,p:rsec(hw(z)*0.94,hw(z),ys(z),ym(z)+0.12,0.04,0.02,1,'u')}));mLoft2(M,secs,col,'paint');mCap(M,secs[0],col,'paint',-1);}
  const zs2=srt([zc,zc+0.12,zc+0.3,(zc+z1)/2,z1-0.15]);if(z1-zs2[zs2.length-1]>0.02)zs2.push(z1);else zs2[zs2.length-1]=z1;
  const sc=zs2.map(z=>({z,p:rsec(hw(z),hw(z)*0.97,ys(z),yt(z),0.03,0.1,1,'o')}));mLoft2(M,sc,col,'paint',{wrap:true});mCap(M,sc[0],cut?'#2a1c12':col,cut?'leather':'paint',-1);mCap(M,sc[sc.length-1],'#18191b','matte',1);}
// сиденье: подушка с прострочкой, спинка с валиком и пуговичной стёжкой, подлокотники; dir=1 — смотрит вперёд, −1 — назад
function o10Seat(X,o){const {M,hi}=X,cx=o.x,yS=o.y,zf=o.zf,d=o.d,w=o.w,hb=o.hb,dir=o.dir||1,c=o.col,c2=shade(c,-0.3),zb=zf-dir*d,zlo=Math.min(zf,zb),zhi=Math.max(zf,zb),bz0=Math.min(zb,zb-dir*0.13),bz1=Math.max(zb,zb-dir*0.13);
  if(hi&&o.fy!==undefined&&yS-0.14>o.fy+0.02)mRBox(M,cx-w+0.03,o.fy,zlo+0.03,cx+w-0.03,yS-0.13,zhi-0.03,0.02,c2,'leather');
  mRBox(M,cx-w,yS-0.13,zlo,cx+w,yS,zhi,0.05,c,'leather');
  if(o.bucket){const back=rsec(w*0.86,w,yS-0.02,yS+hb,0.05,w*0.55,hi?3:1,'o'),secs=[{z:bz0,dx:cx,p:back},{z:bz1,dx:cx,p:back.map(q=>[q[0]*1.0,q[1]])}];mLoft2(M,secs,c,'leather',{wrap:true});mCap(M,secs[0],c,'leather',-1);mCap(M,secs[1],c,'leather',1);}
  else mRBox(M,cx-w,yS-0.02,bz0,cx+w,yS+hb,bz1,0.05,c,'leather');
  if(!hi)return;
  const zs=zb+dir*0.006;
  // прострочка подушки и спинки
  b81Pleats(M,cx-w+0.04,cx+w-0.04,yS+0.004,zlo+0.03,zhi-0.03,5,c2);
  for(let k=1;k<=3;k++){const yy=yS+hb*k/4.2+0.01;mTube(M,[[cx-w+0.05,yy,zs],[cx+w-0.05,yy,zs]],0.0055,3,c2,'leather');}
  const nv=Math.max(2,Math.round(w*5));for(let k=1;k<nv;k++){const xx=cx-w+0.05+(2*w-0.1)*k/nv;mTube(M,[[xx,yS+0.04,zs],[xx,yS+hb-0.07,zs]],0.0045,3,c2,'leather');
    for(let q=1;q<=3;q++){const yy=yS+hb*q/4.2+0.01,zz=zs+dir*0.003;mFace(M,[[xx-0.009,yy,zz],[xx,yy-0.009,zz],[xx+0.009,yy,zz],[xx,yy+0.009,zz]],shade(c,-0.5),'paint',[xx,yy,zz-dir]);}}
  // валик по верху спинки, закруглённые концы
  mTube(M,[[cx-w+0.015,yS+hb-0.03,(bz0+bz1)/2],[cx-w*0.5,yS+hb+0.002,(bz0+bz1)/2],[cx+w*0.5,yS+hb+0.002,(bz0+bz1)/2],[cx+w-0.015,yS+hb-0.03,(bz0+bz1)/2]],0.036,6,c,'leather');
  // подлокотники: мягкий валик сбоку подушки
  if(o.arms){[-1,1].forEach(sd=>{if(o.arms===sd)return;const xa=cx+sd*(w+0.005);mRBox(M,xa-0.032,yS+0.11,zlo+0.05,xa+0.032,yS+0.19,zhi-0.06,0.025,c,'leather');mTube(M,[[xa,yS+0.19,zlo+0.07],[xa,yS+0.2,zhi-0.08]],0.02,5,c,'leather');});}}
// латунные приклёпанные накладки дерева и «ящики»: подножка с ковриком вдоль борта (sd — сторона, x0…x1 — поперёк, z0…z1 — вдоль)
function o10Board(X,sd,x0,x1,z0,z1,by,o){const {M,hi}=X;o=o||{};
  b81Patch(M,(z,u)=>[[sd*u,by,z],[0,1,0]],x0,x1,z0,z1,hi?4:1,hi?10:1,0.003,o.mat||'#3a1c14','cloth');
  // латунная окантовка рифлёного ковра
  if(hi){const e=(x)=>{mTube(M,[[sd*x,by+0.01,z0],[sd*x,by+0.01,z1]],0.006,4,X.K.bright,X.K.brightMat);};e(x1-0.004);e(x0+0.004);
    for(let k=1;k<7;k++){const z=z0+(z1-z0)*k/7;mTube(M,[[sd*(x0+0.01),by+0.009,z],[sd*(x1-0.01),by+0.009,z]],0.0035,3,'#241008','cloth');}}}
// ящик под подножкой (инструмент, аккумулятор): дерево или окрашенный металл, ремешок
function o10Box(X,x0,x1,y0,y1,z0,z1,c,m){const {M,hi}=X;mRBox(M,Math.min(x0,x1),y0,z0,Math.max(x0,x1),y1,z1,0.012,c,m||'paint');
  if(hi){const xo=Math.abs(x1)>Math.abs(x0)?x1:x0;[0.2,0.8].forEach(t=>{const z=z0+(z1-z0)*t;mTube(M,[[xo,y1-0.01,z],[xo,y0+0.01,z]],0.006,3,'#2a1c10','leather');});
    mTube(M,[[xo,(y0+y1)/2+0.012,z0+(z1-z0)*0.5-0.02],[xo,(y0+y1)/2+0.012,z0+(z1-z0)*0.5+0.02]],0.008,4,X.K.bright,X.K.brightMat);}}
// крыло, переходящее в подножку и в заднее крыло (одна лента); lite — тонкие «велосипедные» крылья без подножки
function o10Fenders(X,o){const {M,hi,K}=X,{r,zF,zR,tx,bY}=o,R=r+(o.gap||0.065),col=o.col||K.fender,cr=o.crown||0.02,n=hi?12:3;
  [-1,1].forEach(sd=>{const x=sd*tx;
    if(o.lite){mSweep(M,x,arcPath(r,zF,R,-0.25,Math.PI*0.64,n),o.w||0.14,cr,col,[r,zF],{skirt:0.012});mSweep(M,x,arcPath(r,zR,R,Math.PI*0.3,Math.PI*1.1,n),o.w||0.14,cr,col,[r,zR],{skirt:0.012});
      if(hi)[zF,zR].forEach(z=>mTube(M,[[x,r+R,z],[x-sd*0.1,r+R-0.04,z],[x-sd*0.13,r+0.12,z]],0.011,4,K.chassis,'paint'));return;}
    const fp=arcPath(r,zF,R,0.1,Math.PI*0.72,n),e=fp[fp.length-1],zA=zF-R-0.04,zB=zR+R+0.04;
    let path=fp.concat(bez2(e,[bY+0.08,e[1]-0.04],[bY,zA],hi?5:2));path.push([bY,(zA+zB)/2],[bY,zB]);
    const ra=arcPath(r,zR,R,Math.PI*0.26,Math.PI*0.96,n),s0=ra[0];path=path.concat(bez2([bY,zB],[bY+0.01,zB-0.1],[s0[0],s0[1]],hi?4:1)).concat(ra.slice(1));
    mSweep(M,x,path,o.w||0.25,cr,col,[r,zF],{skirt:0.025});
    // коврик на подножке и ящик под ней
    if(o.board!==false){const xin=Math.abs(x)-(o.w||0.25)*0.38,xout=Math.abs(x)+(o.w||0.25)*0.38;o10Board(X,sd,xin,xout,zB+0.02,zA-0.02,bY+cr+0.002,{});
      if(o.box!==false&&(sd>0||o.box===2))o10Box(X,sd*(Math.abs(x)-0.06),sd*(Math.abs(x)+0.07),bY-0.2,bY-0.015,zB+0.16,zB+0.62,K.dark,'paint');}
    // кронштейны крыльев к раме
    if(hi)[zA-0.12,zB+0.12].forEach((z)=>mTube(M,[[sd*(Math.abs(x)-0.22),bY-0.01,z],[x,bY-0.01,z]],0.01,4,K.chassis,'paint'));});}
// боковой керосиновый фонарь: латунное основание, стеклянный цилиндр с огнём, колпак с трубой и кольцом
function o10Oil(X,x,y,z,sd){const {M,hi,K}=X,br=K.bright,bm=K.brightMat,seg=hi?8:5;
  if(!hi){MTAG.l=2;mLathe(M,[x,y,z],'y',[[0.045,-0.06],[0.047,0.07],[0.03,0.1],[0.001,0.14]],5,br,bm);MTAG.l=0;return;}
  mLathe(M,[x,y,z],'y',[[0.001,-0.07],[0.04,-0.07],[0.046,-0.055],[0.05,-0.03]],seg,br,bm);
  MTAG.l=2;mLathe(M,[x,y,z],'y',[[0.043,-0.03],[0.046,0.02],[0.043,0.07]],seg,'#e9dfb8','lens',{two:true});MTAG.l=0;
  mLathe(M,[x,y,z],'y',[[0.05,0.065],[0.05,0.08],[0.03,0.1],[0.03,0.125],[0.042,0.135],[0.001,0.145]],seg,br,bm);
  if(hi){const cc=[sd*0.01,0,0];mTube(M,[[x-sd*0.05,y-0.03,z],[x-sd*0.12,y-0.04,z]],0.008,4,br,bm);mRBox(M,x-sd*0.16,y-0.1,z-0.03,x-sd*0.1,y+0.03,z+0.03,0.008,br,bm);}}
// клаксон: латунный раструб и резиновая груша; p — точка крепления, dir — на какую сторону раструб
function o10Horn(X,x,y,z){const {M,hi,K}=X;if(!hi)return;
  const P=[],R=[];for(let k=0;k<=8;k++){const a=k/8,ang=a*Math.PI*0.5;P.push([x+Math.sin(ang)*0.07,y+0.05*Math.sin(a*Math.PI),z+0.05+a*0.34]);R.push(0.012+0.005*a+0.062*Math.pow(a,3.2));}
  mTube(M,P,R,10,K.bright,K.brightMat);mSphere(M,x,y,z-0.04,0.042,'#1c1c1e','leather');mTube(M,[[x,y,z-0.01],[x,y-0.1,z+0.02]],0.008,4,K.bright,K.brightMat);}
// рычаги снаружи справа: тормоз и переключение скоростей в латунной кулисе
function o10Levers(X,x,y,z){const {M,hi,K}=X;if(!hi)return;
  mRBox(M,x-0.012,y-0.02,z-0.1,x+0.012,y+0.035,z+0.18,0.005,K.dark,'paint');
  [0,0.12].forEach((dz,i)=>{mTube(M,[[x,y,z+dz],[x+0.012,y+0.2,z+dz-0.04],[x+0.02,y+0.36,z+dz-0.09-i*0.03]],0.011,hi?5:3,'#2a2a2e','metal');if(hi)o10Ball(M,x+0.02,y+0.375,z+dz-0.1-i*0.03,0.024,i?'#2a1c10':K.bright,i?'wood':K.brightMat);});
  if(hi)mTube(M,[[x+0.003,y+0.02,z-0.08],[x+0.003,y+0.02,z+0.16]],0.006,4,K.bright,K.brightMat);}
// ветровое стекло: две створки в латунной раме, стойки с накладками и растяжки к капоту
function o10Screen(X,o){const {M,hi,K}=X,{z,w,yb,h}=o,lean=o.lean||0.09,fr=K.bright,fm=K.brightMat,ym=yb+h*0.5;
  const pane=(ya,yz,la,lz)=>{mFace(M,[[-w,ya,z-la],[-w,yz,z-lz],[w,yz,z-lz],[w,ya,z-la]],K.glass,'glass',[0,(ya+yz)/2,z-1],true);};
  pane(yb,ym,0,lean*0.5);pane(ym+0.012,yb+h,lean*0.5,lean);
  const rr=hi?0.0125:0.016;
  b81Tube(M,[[-w,yb,z],[-w,yb+h,z-lean],[w,yb+h,z-lean],[w,yb,z]],rr,fr,fm,hi?5:3);b81Tube(M,[[-w,ym,z-lean*0.5],[w,ym,z-lean*0.5]],rr*0.9,fr,fm,hi?5:3);
  if(!hi)return;
  b81Tube(M,[[0,yb,z],[0,yb+h,z-lean]],0.009,fr,fm,4);mRBox(M,-w-0.04,yb-0.035,z-0.045,w+0.04,yb-0.002,z+0.045,0.01,K.wood,'wood');
  [-1,1].forEach(sd=>{const x=sd*w;mRBox(M,x-0.03,yb-0.012,z-0.03,x+0.03,yb+0.012,z+0.03,0.006,fr,fm);o10Ball(M,x,yb+h+0.008,z-lean,0.016,fr,fm);
    // растяжка: от верха стойки вперёд и вниз к капоту
    mTube(M,[[x,yb+h-0.02,z-lean],[x+sd*0.02,yb+h*0.45,z+(o.stayZ||0.3)*0.55],[x+sd*0.045,yb+(o.stayY||0.0),z+(o.stayZ||0.3)]],0.0065,4,fr,fm);
    o10Ball(M,x+sd*0.045,yb+(o.stayY||0.0),z+(o.stayZ||0.3),0.014,fr,fm);});}
// складной верх-гармошка: сложен за задним сиденьем — сукно, дуги, шарниры и кожаные ремни
function o10Fold(X,z,yb,w,o){const {M,hi,K}=X;o=o||{};const cl=o.col||K.canvas,n=hi?3:2,ln=o.len||0.4;
  mRBox(M,-w+0.03,yb,z-ln,w-0.03,yb+0.16,z,0.06,cl,'cloth');
  if(!hi)return;
  for(let k=0;k<n;k++){const zz=z-ln*(0.12+0.76*k/(n-1));mTube(M,[[-w+0.035,yb+0.02,zz],[-w+0.03,yb+0.13,zz],[0,yb+0.18,zz],[w-0.03,yb+0.13,zz],[w-0.035,yb+0.02,zz]],0.013,5,K.dark,'paint');}
  [-1,1].forEach(sd=>{const x=sd*(w-0.02);mTube(M,[[x,yb+0.06,z-ln*0.1],[x+sd*0.012,yb+0.2,z-ln*0.5],[x+sd*0.014,yb+0.07,z-ln*0.92]],0.009,4,K.dark,'paint');
    mTube(M,[[x,yb+0.0,z-ln*0.55],[x,yb+0.2,z-ln*0.55]],0.007,3,'#2a1c10','leather');o10Ball(M,x,yb+0.2,z-ln*0.55,0.014,K.bright,K.brightMat);});
  mTube(M,[[-w+0.04,yb+0.1,z-ln*0.5],[0,yb+0.2,z-ln*0.5],[w-0.04,yb+0.1,z-ln*0.5]],0.008,4,'#2a1c10','leather');}
// запаска или бак у рейсэбаута, выхлоп справа
function o10Exhaust(X,x,y0,zFrom,zTo,yE){const {M,hi}=X;mTube(M,[[x,y0,zFrom],[x+0.03,y0-0.05,zFrom-0.6],[x+0.03,yE,zTo+0.2]],0.03,hi?6:4,'#4a4a4e','metal');
  mLathe(M,[x+0.03,yE,(zTo+0.3+zTo)/2],'z',[[0.001,0.22],[0.05,0.2],[0.058,0.1],[0.058,-0.1],[0.045,-0.2],[0.001,-0.22]],hi?10:6,'#5a5a5e','metal');}

/* ===== экипаж «вис-а-ви» 1895–1900 ===== */
B81_KINDS.vet00=function(X){const {M,S,K,hi,y}=X,col=S.color||'#2b3a2c',br=K.bright,bm=K.brightMat,V=b81Var(S);
  X.setWt('wood');
  const wb=1.7,t=1.22,rF=0.36,rR=0.46,yf=0.62+o10vo(V,30,-0.02,0.05),tx=t/2,zF=wb/2,zR=-wb/2;
  X.chassis(wb,t,rF,rR,0.06,{yf,fw:0.35,zEng0:-0.6,zEng1:-0.1});
  const z0=-1.0+o10vo(V,31,-0.13,0.1),z1=0.8+o10vo(V,32,-0.08,0.12),yb=yf+0.02,rim=1.08+o10vo(V,33,-0.08,0.1),bw=0.5+o10vo(V,34,-0.04,0.04);
  const R=b81Mono([[z0,rim+0.1+o10vo(V,35,-0.06,0.1)],[z0+0.18,rim+0.04],[-0.5,rim],[0.3,rim],[z1-0.25,rim+0.02],[z1-0.05,rim+0.16+o10vo(V,36,-0.05,0.08)],[z1,rim+0.1]]);
  const hw=b81Mono([[z0,0],[z0+0.005,0.26],[z0+0.04,0.4],[z0+0.16,bw-0.02],[-0.4,bw+0.01],[0.2,bw+0.01],[z1-0.2,bw-0.02],[z1-0.05,0.4],[z1-0.006,0.26],[z1,0]]);
  const sL=0.55,nn=3,cutS=o10CutS(sL,nn,0.5),cut={z0:z0+0.12,z1:z1-0.14,s:cutS};
  const Sh=o10Mk(X,{z0,z1,col,n:nn,tuck:0.09,sL,endK0:1.4,endK1:1.4,hw,ys:z=>yb+0.05*b81ss(z0+0.2,z0,z)+0.05*b81ss(z1-0.2,z1,z),ym:z=>R(z)-0.1,yt:z=>R(z)+0.1,cut,extraZ:[-0.3,0.2],
    bulk:[[cut.z0,'#2a1c12',1],[cut.z1,'#2a1c12',-1]],inner:{z0:cut.z0,z1:cut.z1,c:'#2e1e14',m:'leather'},floor:{xin:0.45}});
  o10Rim(X,Sh,cut,cutS,0.024,K.leather,'leather');
  // внутри: пол с половиком
  const fy=yb+0.1;mFace(M,[[-bw+0.06,fy,cut.z0],[bw-0.06,fy,cut.z0],[bw-0.06,fy,cut.z1],[-bw+0.06,fy,cut.z1]],'#4a2a1c','cloth',[0,fy-1,0]);
  // обшивка борта: филёнки и молдинги в цвет потемнее, золотая линия
  if(hi)[-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd),dk=shade(col,-0.45);
    (V&&V.r(54)>0.5?[[-0.78,-0.14],[0.02,0.56],[-0.12,0.0]].slice(0,2+(V.r(55)>0.6?1:0)):[[-0.78,-0.14],[0.02,0.56]]).forEach(([a,b])=>{const P=(t)=>t;b81Rib(M,tt=>sdz(a+(b-a)*tt,yb+0.12),0,1,6,0.012,0.003,dk,'paint',{h:0.004});b81Rib(M,tt=>sdz(a+(b-a)*tt,rim-0.14),0,1,6,0.012,0.003,dk,'paint',{h:0.004});
      [a,b].forEach(zz=>b81Rib(M,tt=>sdz(zz,yb+0.12+(rim-0.26)*tt),0,1,6,0.012,0.003,dk,'paint',{h:0.004}));b81Rib(M,tt=>sdz(a+(b-a)*tt,(yb+rim)/2),0,1,6,0.004,0.002,'#c9a24a','metal');});
    // накладка вентиляции мотора под задним сиденьем
    for(let q=0;q<5;q++){const z=-0.78+q*0.1;b81Patch(M,(zz,yy)=>Sh.side(zz,yy,sd),z,z+0.04,yb+0.04,yb+0.11,1,1,0.004,'#141414','matte');}
    // латунная ручка двери-подножки
    const [hp,hn]=sdz(-0.3,rim-0.12);b81Tube(M,[b81add(hp,hn,0.008),b81add(hp,hn,0.03),b81add(b81add(hp,hn,0.03),[0,0,1],0.07),b81add(b81add(hp,hn,0.008),[0,0,1],0.07)],0.006,br,bm,4);});
  // ступеньки и подножка
  [-1,1].forEach(sd=>{mRBox(M,sd*(bw+0.02)-0.07+(sd>0?0.05:0.0),yb-0.16,-0.55,sd*(bw+0.02)+0.07+(sd>0?0.0:-0.05),yb-0.13,-0.1,0.01,K.dark,'paint');});
  // крылья-щитки над задними колёсами (кожаные с латунной кромкой) и передними — небольшие
  {const fwv=o10vm(V,42,0.8,1.5),fcv=o10vp(V,43,[K.dark,K.dark,col],K.dark);[-1,1].forEach(sd=>{mSweep(M,sd*tx,arcPath(rR,zR,rR+0.06+o10vo(V,44,0,0.04),Math.PI*0.18,Math.PI*0.96,hi?12:3),0.14*fwv,0.02,fcv,[rR,zR],{skirt:0.015});if(hi&&o10vp(V,45,[1,1,0],1))mSweep(M,sd*tx,arcPath(rF,zF,rF+0.05,-0.15,Math.PI*0.6,10),0.1*fwv,0.015,fcv,[rF,zF],{skirt:0.012});});}
  // передний щит-фартук и подножка спереди
  mRBox(M,-bw+0.04,yb-0.2,z1+0.0,bw-0.04,yb-0.05,z1+0.03,0.01,K.dark,'paint');
  // сиденья: водительское сзади лицом вперёд, пассажирское спереди лицом назад
  const sc=K.lux?K.leather:o10vp(V,37,['#6e4426','#5a2a22','#2f3a2a','#3a3a46','#7a5a34'],'#6e4426'),yS=yb+0.38;
  o10Seat(X,{x:0,y:yS,zf:-0.18,d:0.42,w:bw-0.07,hb:0.5+o10vo(V,38,-0.06,0.08),dir:1,col:sc,arms:o10vp(V,39,[1,1,0],1),fy:fy});
  o10Seat(X,{x:0,y:yS,zf:0.12,d:0.38,w:bw-0.07,hb:0.46+o10vo(V,40,-0.06,0.08),dir:-1,col:sc,arms:o10vp(V,41,[1,0],1),fy:fy});
  // румпель: изогнутый рычаг с деревянной рукоятью
  const tx0=o10vp(V,46,[0.2,0.2,-0.2],0.2),gz=-0.04+o10vo(V,47,-0.04,0.06),gy=yS+0.48+o10vo(V,48,-0.06,0.08);
  b81Tube(M,[[tx0,yb+0.06,0.3],[tx0,yb+0.28,0.2],[tx0,yb+0.5,0.1],[tx0-0.01,gy-0.04,gz+0.06],[tx0-0.02,gy,gz]],0.017,'#2a2a2e','metal',hi?6:4);
  if(hi){mLathe(M,[tx0-0.02,gy,gz],'z',[[0.012,0.03],[0.03,0.0],[0.032,-0.12],[0.02,-0.16],[0.001,-0.17]],8,'#5a3a22','wood');mRBox(M,tx0-0.05,yb+0.04,0.26,tx0+0.05,yb+0.09,0.36,0.01,br,bm);}
  // боковые керосиновые фонари на кронштейнах у переднего сиденья; задний фонарь
  [-1,1].forEach(sd=>{if(hi&&o10vp(V,49,[1,1,0],1))o10Oil(X,sd*(bw+0.1),rim+0.08,z1-0.28+o10vo(V,50,-0.1,0.1),sd);if(hi)mTube(M,[[sd*bw,rim-0.04,z1-0.28],[sd*(bw+0.06),rim+0.0,z1-0.28],[sd*(bw+0.1),rim+0.0,z1-0.28]],0.008,4,br,bm);});
  X.tailLamp(0.38,yb+0.35,z0-0.015);
  if(o10vp(V,51,[1,1,0],1))o10Horn(X,bw+0.06,rim-0.2,z1-0.55);
  // водитель на заднем сиденье, механик — рядом
  X.drvF(0.2,yS,zf0(-0.18,0.3),gz,gy);if(S.mech)X.mechF(-0.2,yS,zf0(-0.18,0.3));X.eyeAt(0.2,yS,-0.5);
  M.eye=[0.2,yS+0.98,-0.6];M.eyeDown=0.32;/* 81.6: водитель вис-а-ви сидит высоко — смотрит поверх спинки переднего сиденья */
  {const ex0=o10vp(V,52,[0.4,0.4,-0.4],0.4);M.exh=[[ex0,0.3,z0-0.05]];if(hi)o10Exhaust(X,ex0,yb-0.1,0.0,z0-0.05,0.3+o10vo(V,53,-0.04,0.08));}
  return {len:[z0-0.05,z1+0.1],track:t};};
function zf0(zf,off){return zf-off;}

/* ===== runabout, тонно, туринг, рейсэбаут ===== */
var zRearEnd=-1.7;
B81_KINDS.open10=function(X){const {M,S,K,hi,y}=X,st=S.style,col=S.color||'#7a2420',br=K.bright,bm=K.brightMat,lux=!!K.lux,strip=!!S.strip,V=b81Var(S);
  const run=st==='runabout',ton=st==='tonneau',tour=st==='tourer',sport=st==='sport',raceabout=sport&&y<1920,boatster=sport&&!raceabout;
  const hk=(S.hp===undefined?0:([-0.1,-0.05,0,0.1,0.22,0.36][S.hp]||0))+o10vo(V,10,-0.1,0.16),curved=run&&y<1908&&(S.hp||0)<=1;
  const r0=y<1901?0.46:y<1906?0.44:y<1914?0.42:y<1922?0.39:0.355,r=r0+(lux?0.01:0),tw=y<1906?0.08:y<1914?0.095:y<1922?0.11:0.14;
  const yf=y<1914?r+0.12:y<1922?r+0.08:r+0.03,wb=(run?1.95:sport?(raceabout?2.75:2.6):ton?2.25:2.9)+hk,t=run?1.3:1.38,tx=t/2,zF=wb/2,zR=-wb/2;
  const zr=wb/2+(run?0.08:0.2)+o10vo(V,11,-0.04,0.08),Lh=(run?0.5:sport?1.15:0.95)+hk,zd=zr-Lh,wh=(run?0.29:sport?0.31:0.34)+o10vo(V,12,-0.035,0.035),yh=yf+(run?0.45:sport?0.52:0.56)+(lux?0.04:0)+o10vo(V,13,-0.05,0.08);
  const rk0=y<1901?'coil':y<1906?'honey':lux&&y>=1908?(y<1925?'round':'vee'):y>=1922&&!run?'shutter':'vert',tg=V&&V.T.ok?V.T.g:'',rk=V&&y>=1901?(tg==='oval'||tg==='round'?'round':tg==='horseshoe'||tg==='vee'?'vee':tg==='mesh'?'honey':o10vp(V,14,y<1906?['honey','vert','honey']:y<1922?['vert','round','vee','honey','vert']:['shutter','vert','vee'],rk0)):rk0;
  const bwOld=tour?(y>=1920?0.7:0.66):ton?0.62:run?0.5:0.47,bw=Math.min(bwOld*o10vm(V,15,0.86,1.05),0.585),zr0=-wb/2-(sport?(raceabout?0.35:0.75):run?0.35:ton?0.62:0.58)-o10vo(V,16,-0.02,0.1);
  const rimOff=(run?0.42:sport?(raceabout?0.3:0.36):y<1911?0.55:0.46)+o10vo(V,17,-0.07,0.09),rimY=yf+rimOff,scY=yh+(y>=1911?0.06:0),torp=(y>=1910||sport)&&!run&&!curved;
  X.chassis(wb,t,r,r,tw,{yf,fw:0.36,zEng0:wb/2-0.9,zEng1:wb/2+0.1});
  const fy=yf+0.1,sc=lux?K.leather:o10vp(V,18,['#6e4426','#5a3a22','#5a2a22','#2f3a2a','#3a3a46','#7a5a34'],y<1915?'#6e4426':'#5a3a22'),tiller=curved&&y<1905,wood=K.wood;
  const hood=!curved;
  // ----- план по продольной оси -----
  const ramp=torp?0.35:0.12,zc=hood?zd-ramp:zd-0.6;                // zc — где кузов достигает полной ширины
  const cutS=o10CutS(0.55,3,0.5);
  let zdash,zf,seatBack,cut,z0,Sh=null;
  if(raceabout){zdash=zd+0.02;zf=zdash-0.31;}else{zdash=zc+0.02;zf=zdash-0.31;}
  const yS=yf+(sport?0.27:run?0.32:0.34)+(boatster?0.0:0.04);
  const dF=0.42;seatBack=zf-dF-0.14;
  // ----- радиатор и фары (не у «изогнутого передка») -----
  if(hood){X.radiator(zr,wh-0.02,yf-0.02,yh+(rk==='round'?0.05:0.02),rk,{mascot:lux&&y>=1911,apron:!strip&&!sport});}
  // ----- кузов -----
  if(raceabout){
    // капот и торпедо-перегородка — гладким телом; салон — рама с двумя ковшами
    z0=zd-0.12;const hwb=b81Mono([[z0,0],[z0+0.006,0.2],[z0+0.05,0.31],[zd,wh+0.01],[zr-0.05,wh],[zr-0.04,wh]]);
    Sh=o10Mk(X,{z0,z1:zr-0.04,col,n:3,tuck:0.06,sL:0.5,hw:hwb,ys:()=>yf,ym:z=>yh-0.1,yt:()=>yh,extraZ:[zd,zd-0.05],floor:{xin:0.3}});
    o10Cap(M,Sh,zr-0.04);
    // днище-рама под сиденьями: лонжероны, брусья и пол, борта по краю
    mRBox(M,-0.46,yf-0.02,z0-0.7,0.46,yf+0.05,z0+0.02,0.03,col,'paint');
    [-1,1].forEach(sd=>b81Tube(M,[[sd*0.455,yf+0.05,z0+0.0],[sd*0.455,yf+0.15,z0-0.15],[sd*0.455,yf+0.12,z0-0.65]],0.025,col,'paint',hi?6:3));
  }else if(curved){
    // «изогнутый передок»: выгнутый щиток поднимается от носа к сиденью, мотор под сиденьем
    z0=zr0;const z1=zF+0.05,zs=zdash;
    const R=b81Mono([[z0,rimY+0.06],[z0+0.12,rimY+0.03],[zs-0.9,rimY-0.04],[zs-0.5,rimY],[zs,rimY+0.06],[zs+0.12,rimY+0.2],[zs+0.35,yf+0.42],[zs+0.52,yf+0.28],[z1-0.08,yf+0.12],[z1,yf+0.06]]);
    const hwc=b81Mono([[z0,0],[z0+0.005,0.2],[z0+0.05,0.4],[z0+0.16,bw-0.02],[0,bw],[zs+0.2,bw],[z1-0.25,bw-0.06],[z1-0.07,0.3],[z1-0.01,0.14],[z1,0]]);
    cut={z0:z0+0.5,z1:zs-0.02,s:cutS};
    Sh=o10Mk(X,{z0,z1,col,n:3,tuck:0.1,sL:0.55,hw:hwc,ys:z=>yf-0.02+0.06*b81ss(z0+0.25,z0,z)+0.08*b81ss(z1-0.5,z1,z),ym:z=>R(z)-0.1,yt:z=>R(z)+0.1*(1-b81ss(zs,zs+0.1,z)),cut,extraZ:[zs+0.05,zs+0.2],
      bulk:[[cut.z0,'#2a1c12',1],[cut.z1,'#2a1c12',-1]],inner:{z0:cut.z0,z1:cut.z1,c:'#2e1e14',m:'leather'},floor:{xin:0.4}});
    o10Rim(X,Sh,cut,cutS,0.022,K.leather,'leather');
    // рёбра-«завитки» на щитке и латунный кант носа
    if(hi){[-1,1].forEach(sd=>b81Rib(M,tt=>Sh.side(z1-0.1-(z1-0.1-zs)*tt,yf+0.12+0.3*Math.sin(tt*1.4)*0.5,sd),0,1,8,0.012,0.003,br,bm,{h:0.003}));}
  }else{
    // кузов с капотом; у тонно и туринга закрытая корма и вырез салона
    const dRear=ton?0.5:tour?0.5:0.0,rear=ton||tour;
    let cz0;
    if(tour||ton){cz0=seatBack-0.58-0.5-0.14-0.08;}      // сзади: второй ряд
    else cz0=seatBack-0.12-0.08;                          // runabout: за спинкой — палуба с ящиком
    cut={z0:cz0,z1:zdash-0.01,s:cutS};
    z0=run?zr0:Math.min(zr0,cz0-0.2);if(run)z0=zr0;
    const rollR=ton?0.12:0;
    const Rl=[[z0,rimY+(ton?0.16:0.08)],[z0+0.2,rimY+(ton?0.12:0.05)],[cz0+0.1,rimY+(ton?0.08:0.03)],[cz0+0.7,rimY+(ton?0.02:0)],[zc+0.4,rimY],[zc+0.08,Math.max(rimY,yh-0.02)],[zd,yh-0.0],[zr-0.04,yh]];
    if(run){Rl.splice(0,Rl.length,[z0,rimY+0.0],[cz0,rimY+0.02],[seatBack+0.05,rimY+0.0],[zc+0.3,rimY],[zc+0.08,yh-0.02],[zd,yh],[zr-0.04,yh]);}
    const R=b81Mono(Rl.filter((p,i,a)=>i===0||p[0]-a[i-1][0]>0.001).sort((a,b)=>a[0]-b[0]));
    const bwb=bw+(ton?0.005:0);
    const hwp=[[z0,0],[z0+0.006,bwb*0.5],[z0+0.05,bwb*0.82],[z0+0.16,bwb*0.97],[z0+0.3,bwb],[zc+0.1,bwb],[zc,bwb-(torp?0.0:0.0)],[zd,wh+0.012],[zr-0.1,wh],[zr-0.04,wh]];
    if(torp){hwp.splice(5,3,[zc+0.1,bwb],[zc,bwb-0.01],[zd+0.02,wh+0.015]);}
    const hwf=b81Mono(hwp.filter((p,i,a)=>i===0||p[0]-a[i-1][0]>0.001).sort((a,b)=>a[0]-b[0]));
    Sh=o10Mk(X,{z0,z1:zr-0.04,col,n:3,tuck:0.09,sL:0.55,hw:hwf,
      ys:z=>yf-0.02+(rear?0.14*b81ss(z0+0.25,z0,z):0.08*b81ss(z0+0.2,z0,z)),ym:z=>R(z)-0.1,
      yt:z=>R(z)+0.1*(1-b81ss(cut.z1,cut.z1+0.14,z))*(z<cut.z1+0.14?1:0),cut,extraZ:[zc,zc+0.1,zd],
      bulk:[[cut.z0,'#2a1c12',1],[cut.z1,'#2a1c12',-1]],inner:{z0:cut.z0,z1:cut.z1,c:'#2e1e14',m:'leather'},floor:{xin:0.45},endK0:1.3});
    o10Cap(M,Sh,zr-0.04);
    o10Rim(X,Sh,cut,cutS,0.024,K.leather,'leather');
    // капот: шарнир по центру, жалюзи по бокам, ремни у спортивных
    if(hi){b81Rib(M,tt=>Sh.top(0,zd+0.02+(zr-0.06-zd)*tt),0,1,8,0.016,0.004,br,bm,{h:0.007});
      [-1,1].forEach(sd=>{const nl=(sport?9:6)+(V?V.pick(19,[-3,-2,0,1,3,4]):0);for(let q=0;q<nl;q++){const z=zd+0.1+q*(Lh-0.26)/nl;b81Patch(M,(zz,yy)=>Sh.side(zz,yy,sd),z,z+0.03,yh-0.24,yh-0.1,1,3,0.004,'#121212','matte');}});
      if(sport)[-1,1].forEach(sd=>{const zz=zd+(zr-zd)*0.4+(sd>0?0.12:-0.04);b81Tube(M,[[sd*(wh+0.012),yf+0.06,zz],[sd*(wh+0.014),yh-0.08,zz],[sd*(wh-0.08),yh+0.012,zz],[0,yh+0.016,zz]],0.011,4,'#3a2a1c','leather');});}
  }
  // ----- интерьер -----
  const sxD=0.24,yHand=yS+0.4;
  const wallZ0=cut?cut.z0:null;
  if(!raceabout){
    mFace(M,[[-bw+0.06,fy,cut.z0],[bw-0.06,fy,cut.z0],[bw-0.06,fy,cut.z1],[-bw+0.06,fy,cut.z1]],'#4a2a1c','cloth',[0,fy-1,0]);
    if(hi)for(let k=0;k<5;k++){const x=-bw+0.14+(2*bw-0.28)*k/4;mTube(M,[[x,fy+0.004,cut.z0+0.04],[x,fy+0.004,cut.z1-0.04]],0.006,3,'#2a1008','cloth');}
  }else{
    mFace(M,[[-0.4,yf+0.052,zd-0.14],[0.4,yf+0.052,zd-0.14],[0.4,yf+0.052,zd-0.75],[-0.4,yf+0.052,zd-0.75]],'#3a2418','cloth',[0,yf-1,0]);
  }
  // сиденья
  const sw=run?0.42:tour||ton?0.5:0.2;
  if(raceabout){[-1,1].forEach(sd=>o10Seat(X,{x:sd*0.23,y:yS,zf:zf+0.04,d:0.38,w:0.2,hb:0.38,dir:1,col:sc,bucket:1,fy:yf+0.05}));}
  else if(run){o10Seat(X,{x:0,y:yS,zf:zf,d:dF,w:0.42,hb:0.4,dir:1,col:sc,arms:1,fy:fy});}
  else{
    o10Seat(X,{x:0,y:yS,zf:zf,d:dF,w:0.5,hb:0.42,dir:1,col:sc,arms:1,fy:fy});
    const zf2=seatBack-0.58,d2=0.5;
    if(boatster){/* родстер: одно ряд */}
    else o10Seat(X,{x:0,y:yS+0.04,zf:zf2,d:d2,w:0.5,hb:0.46,dir:1,col:sc,arms:1,fy:fy});
  }
  // щиток, руль/румпель
  if(!raceabout&&!curved){const lateD=y>=1910||sport;if(hi)b81Dash10(M,{z:zdash,y0:yf+0.12,y1:rimY+0.1,w:bw*0.82,sx:sxD,y});}
  else if(curved&&hi){/* румпель, приборов нет */}
  else if(raceabout&&hi)b81Dash10(M,{z:zdash,y0:yf+0.08,y1:yh+0.02,w:0.36,sx:sxD,y});
  const wy=yS+0.44;
  if(tiller){const tx0=0.2;b81Tube(M,[[tx0,yf+0.1,zdash+0.1],[tx0,yf+0.34,zdash-0.04],[tx0,yS+0.3,zdash-0.2],[tx0-0.01,yS+0.46,zdash-0.36],[tx0-0.02,yS+0.5,zdash-0.46]],0.017,'#2a2a2e','metal',hi?6:4);
    if(hi)mLathe(M,[tx0-0.02,yS+0.5,zdash-0.46],'z',[[0.012,0.03],[0.028,0.0],[0.03,-0.1],[0.018,-0.14],[0.001,-0.15]],8,'#5a3a22','wood');}
  else X.steer(sxD,wy,zdash-0.26,0.19,0.85);
  // водитель, механик
  const zt=zf-0.27;
  X.drvF(sxD,yS,zt,tiller?zdash-0.46:zdash-0.26,tiller?yS+0.5:wy);
  if(S.mech&&!(raceabout&&false))X.mechF(-sxD,yS,zt);
  X.eyeAt(sxD,yS,zt);M.eye=[sxD,wy+0.25,zdash-(tiller?0.8:0.62)];
  // ветровое стекло: у родстера — небольшое откидное
  if(!strip&&y>=1904&&!curved||(curved&&y>=1906)){const bY0=raceabout?yh+0.04:Math.max(rimY,yh-0.02)+0.1;
    if(raceabout){if(y>=1911){const zz=zdash-0.04;mFace(M,[[0.1,yh+0.06,zz],[0.38,yh+0.06,zz],[0.38,yh+0.3,zz-0.06],[0.1,yh+0.3,zz-0.06]],K.glass,'glass',[0.2,yh,zz-1],true);b81Tube(M,[[0.1,yh+0.06,zz],[0.1,yh+0.3,zz-0.06],[0.38,yh+0.3,zz-0.06],[0.38,yh+0.06,zz]],0.009,br,bm,4);}}
    else o10Screen(X,{z:zdash+0.05,w:bw-0.1,yb:Math.max(rimY,yh-0.02)+0.1,h:0.5+o10vo(V,20,-0.1,0.1),lean:0.1+o10vo(V,21,-0.05,0.07),stayZ:0.28,stayY:0.0});}
  // ----- крылья, подножки, ящики -----
  if(!strip){
    if(raceabout)o10Fenders(X,{r,zF,zR,tx,bY:yf,col:y>=1912?col:K.fender,lite:true,w:tw+0.1,crown:0.02});
    else if(curved&&y<1906)o10Fenders(X,{r,zF,zR,tx,bY:yf,lite:true,w:0.16,crown:0.02});
    else o10Fenders(X,{r,zF,zR,tx,bY:yf-0.06+o10vo(V,22,-0.01,0.02),w:(run?0.22:tour||ton?0.26:0.22)*o10vm(V,23,0.82,1.3),crown:0.03+o10vo(V,24,-0.008,0.014),col:o10vp(V,25,[K.fender,K.fender,col],K.fender),gap:0.065+o10vo(V,26,0,0.03),box:o10vp(V,27,[2,2,false],2)});
  }
  // 0.81: запасное колесо на подножке сбоку (часть легенд)
  if(V&&hi&&hood&&!strip&&(tour||ton)&&y>=1906&&V.pick(57,[0,1,1,0])){const sdn=V.pick(58,[1,-1]);X.spare(sdn*(wh+0.08+tw*0.58),yf+0.38,zd+0.1,r*0.97,tw,'x');}
  // ----- кузов сзади: дверь тонно, рёбра дверей, палуба runabout, бак и запаски рейсэбаута -----
  if(Sh&&cut&&hi){
    [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd),dk=shade(col,-0.5);
      const doors=ton?[[cut.z0+0.12,cut.z0+0.8]]:tour?(y>=1910?[[zf+0.0,zf-0.74],[zf2d(seatBack),zf2d(seatBack)-0.7]]:[[zf2d(seatBack)+0.1,zf2d(seatBack)-0.6]]):[];
      doors.forEach(([a,b])=>{const ya=yf+0.0,yz=rimY-0.015;const wd=y<1914?K.wood:dk,wmat=y<1914?'wood':'matte';[a,b].forEach(zz=>b81Rib(M,tt=>sdz(zz,ya+(yz-ya)*tt),0,1,6,0.018,0.003,wd,wmat,{h:0.004}));
        b81Rib(M,tt=>sdz(a+(b-a)*tt,yf+0.0),0,1,6,0.016,0.003,wd,wmat,{h:0.004});b81Rib(M,tt=>sdz(a+(b-a)*tt,yz),0,1,6,0.016,0.003,wd,wmat,{h:0.004});
        const [hp,hn]=sdz(a+(b-a)*0.18,rimY-0.1);b81Tube(M,[b81add(hp,hn,0.006),b81add(hp,hn,0.026),b81add(b81add(hp,hn,0.026),[0,0,Math.sign(b-a)*0.07],1),b81add(b81add(hp,hn,0.006),[0,0,Math.sign(b-a)*0.07],1)],0.006,br,bm,4);});
      // кант-молдинг по поясу и тонкая линия в цвет потемнее
      const za=Math.max(z0+0.3,cut.z0-0.0),zb2=zr-0.14;{const bc=o10vp(V,62,[shade(col,-0.35),shade(col,0.45),br,shade(col,-0.7)],shade(col,-0.35));b81Rib(M,tt=>sdz(cut.z0+(cut.z1-cut.z0)*tt,rimY-0.075+o10vo(V,63,-0.03,0.04)),0,1,10,o10vm(V,64,0.8,2.2)*0.008,0.003,bc,bc===br?bm:'paint',{h:0.004});}});
  }
  if(ton&&hi){ // дверь сзади: вход в тонно, подножка и латунная ручка
    const tail=(x,yy)=>Sh.end(x,yy,false),dk=shade(col,-0.5);
    [-0.2,0.2].forEach(x=>b81Rib(M,tt=>tail(x,yf+0.02+(rimY-yf-0.06)*tt),0,1,6,0.018,0.003,K.wood,'wood',{h:0.004}));
    [yf+0.02,rimY-0.04].forEach(yy=>b81Rib(M,tt=>tail(-0.2+0.4*tt,yy),0,1,6,0.016,0.003,K.wood,'wood',{h:0.004}));
    const [hp,hn]=tail(0.14,rimY-0.14);b81Tube(M,[b81add(hp,hn,0.006),b81add(hp,hn,0.03),b81add(b81add(hp,hn,0.03),[-0.07,0,0],1)],0.007,br,bm,4);
    const [sp]=tail(0,yf-0.02);mRBox(M,-0.26,yf-0.2,sp[2]-0.2,0.26,yf-0.17,sp[2]+0.0,0.01,K.dark,'paint');
    b81Patch(M,(x,z)=>[[x,yf-0.168,z],[0,1,0]],-0.22,0.22,sp[2]-0.18,sp[2]-0.02,5,2,0.003,'#3a1c14','cloth');}
  // складной верх у туринга сзади
  if(tour&&!strip&&hi)o10Fold(X,cut.z0+0.02,rimY,bw,{len:0.34+o10vo(V,59,-0.06,0.1),col:o10vp(V,60,[K.canvas,shade(K.canvas,-0.3),shade(K.canvas,0.1)],K.canvas)});
  if(tour&&!strip&&!hi)o10Fold(X,cut.z0+0.02,rimY,bw,{len:0.34,col:K.canvas});
  // runabout: палуба с ящиком и ремнями, у родстера 1920-х — крышка хвоста
  if(run&&!curved&&hi){const zz=(cut.z0+z0)/2+0.05;[-1,1].forEach(sd=>b81Tube(M,[[sd*0.3,Sh.topY(sd*0.3,zz)+0.005,cut.z0-0.04],[sd*0.3,Sh.topY(sd*0.3,zz)+0.012,z0+0.08]],0.01,'#3a2a1c','leather',4));
    mTube(M,[[-0.35,Sh.topY(0.35,zz)+0.012,zz],[0.35,Sh.topY(0.35,zz)+0.012,zz]],0.012,4,'#3a2a1c','leather');}
  if(boatster){ /* низкий двухместный кузов задней частью: палуба и запаска */ }
  // раундшаровый бак и запаски рейсэбаута
  if(raceabout){
    const zT=zf+0.04-0.38-0.13-0.3,yT=yf+0.34;
    const tk=o10vm(V,61,0.86,1.14);mLathe(M,[0,yT,zT],'x',[[0,-0.46*tk],[0.22*tk,-0.46*tk],[0.27*tk,-0.4*tk],[0.28*tk,0.4*tk],[0.22*tk,0.45*tk],[0,0.46*tk]],hi?16:8,col,'paint');
    if(hi){[-0.3*tk,0.3*tk].forEach(xx=>mLathe(M,[xx,yT,zT],'x',[[0.28*tk,-0.026],[0.292*tk,-0.02],[0.292*tk,0.02],[0.28*tk,0.026]],16,br,bm));
      mLathe(M,[0,yT+0.27,zT],'y',[[0.001,0.0],[0.055,0.0],[0.055,0.03],[0.035,0.055],[0.001,0.055]],10,br,bm);
      [-1,1].forEach(sd=>mTube(M,[[sd*0.4,yf+0.04,zT-0.2],[sd*0.34,yT-0.1,zT-0.15],[sd*0.1,yT-0.28,zT]],0.012,4,'#2a2a2e','metal'));}
    const zs0=zT-0.3-0.02;X.spare(0,yf+0.38,zs0,r,tw,'z');if(hi)X.spare(0,yf+0.38,zs0-0.13,r,tw,'z');
    if(S.num)X.plate([0,yf+0.38,zs0-0.13-0.06],[0,0,-1],[1,0,0],0.3,0.3,true);
    zRearEnd=zs0-0.2;
  }
  // ----- фары, фонари, клаксон, рычаги, выхлоп -----
  const hy=yh-0.02,hz=zr-0.12,hr=(lux?0.12:0.1)*o10vm(V,29,0.85,1.2);
  if(hood&&y>=1901&&!strip){
    [-1,1].forEach(sd=>{X.headlamp(sd*(wh+0.1),hy,hz,hr,o10vp(V,28,['drum','drum','bowl'],'drum'));
      if(hi)b81Tube(M,[[sd*(wh-0.02),yh-0.06,hz-0.28],[sd*(wh+0.05),yh-0.1,hz-0.12],[sd*(wh+0.1),hy-hr*0.9,hz-0.06]],0.011,4,K.dark,'paint');});
    if(y<1916&&!sport&&o10vp(V,56,[1,1,0],1))[-1,1].forEach(sd=>o10Oil(X,sd*(bw+0.02),Math.max(rimY,yh-0.02)+0.17,zdash+0.0,sd));
    if(sport&&y<1916&&hi)[-1,1].forEach(sd=>o10Oil(X,sd*(wh+0.1),hy+hr+0.14,hz-0.02,sd));}
  if(curved){[-1,1].forEach(sd=>{if(hi)o10Oil(X,sd*(bw+0.08),yf+0.46,zF+0.0,sd);if(hi)mTube(M,[[sd*bw,yf+0.4,zF-0.02],[sd*(bw+0.08),yf+0.4,zF-0.02]],0.008,4,br,bm);});}
  if(y<1918&&!strip&&hi)o10Horn(X,bw+0.05,Math.max(rimY,yh-0.02)-0.05,zdash-0.1);
  if(y>=1916&&!sport&&!strip){X.bumper(zr+0.28,0.72,yf-0.02);X.bumper(zr0-0.12,0.72,yf-0.02);}
  if(!sport||!raceabout)if(!raceabout)o10Levers(X,bw+0.03,rimY-0.06,zf-0.12);
  if(raceabout)o10Levers(X,0.5,yS-0.05,zf-0.12);
  const zEnd=raceabout?zRearEnd:(Sh?z0:zr0);
  X.tailLamp(bw-0.1,yf+0.2,zEnd-0.02);if(!raceabout&&S.num)X.plate([0,yf+0.3,zEnd-0.012],[0,0,-1],[1,0,0],0.3,0.22);
  if(S.acc&&S.num&&hood)b81Tube(M,[[0,yh+0.012,zd],[0,yh+0.012,zr-0.05]],0.03,S.acc,'paint',4);
  M.exh=[[0.46,yf-0.18,zEnd-0.04]];if(hi)o10Exhaust(X,0.46,yf-0.12,0.2,zEnd-0.04,yf-0.2);
  return {len:[zr0-0.15,zr+0.3],track:t};};
function zf2d(seatBack){return seatBack-0.58;}
