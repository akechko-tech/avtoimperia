/* ===== 0.81 · 3D (81.6): особая техника 1902–1924 — «spec10» =====
   Тяжёлый грузовик 5 т (b12, «бульдог» на цепях), тягач с полуприцепом (b13), пожарный автомобиль (b17), автоцистерна (b20), самосвал (b21),
   тракторы колёсный (b24) и гусеничный (b25), бронеавтомобиль (b28), лёгкий танк (b29). Выбор — workKind51(S) при S.y<1925 и стиле truck.
   Облик уровня образца: гладкие кожухи и капоты по сечениям, листы брони и баки с рядами заклёпок, люки, рифлёные траки с катками,
   рычаги и сиденья трактора на рессоре, латунь пожарной машины (колокол, фонари, патрубки насоса), литые шины, цепная передача, кабина шофёра
   как у work10. Заклёпки — точки-«деко» на самой поверхности (на простом уровне их нет). Облик — общий для вида и эпохи, без копии
   конкретной модели и без эмблем. Вид «За рулём» у броневика и танка — снаружи (кабины для обзора нет). */

const SP10={};
B81_PICK.push(S=>{if(!S||S.style!=='truck'||!(S.y<1925)||typeof workKind51!=='function')return '';const k=workKind51(S);return ['heavy','semi','fire','tanker','dump','tractor','crawler','armored','ltank'].indexOf(k)>=0?'spec10':'';});
B81_KINDS.spec10=X=>{const f=SP10[workKind51(X.S)];return f?f(X):null;};

/* ---------- мелочи ---------- */
// заклёпки: точки-«деко» на ближайшей грани; pts — точки на поверхности (на простом уровне — нет)
function sp10In(P,q,n){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],c=b81crs(b81sub(b,a),b81sub(q,a)),d=c[0]*n[0]+c[1]*n[1]+c[2]*n[2];if(Math.abs(d)<1e-9)continue;const sg=d>0?1:-1;if(s===0)s=sg;else if(sg!==s&&Math.abs(d)>2e-4)return false;}return true;}
function sp10Dots(F,pts,r,col){if(!MLOD||!F||!F.length||!pts.length)return;
  pts.forEach(p=>{let best=null,bd=0.07,bq=null;for(let i=0;i<F.length;i++){const f=F[i],n=f.n,a=f.p[0],d=(p[0]-a[0])*n[0]+(p[1]-a[1])*n[1]+(p[2]-a[2])*n[2],ad=Math.abs(d);if(ad>=bd)continue;
      const q=[p[0]-n[0]*d,p[1]-n[1]*d,p[2]-n[2]*d];if(!sp10In(f.p,q,n))continue;best=f;bd=ad;bq=q;}
    if(best)(best.deco=best.deco||[]).push({dot:bq,r:r||0.012,c:col||'#8a8f96'});});}
// ряд заклёпок вдоль кривой fn(t)→[x,y,z], n штук
function sp10Row(F,fn,n,r,col){const P=[];for(let k=0;k<=n;k++)P.push(fn(k/n));sp10Dots(F,P,r,col);}
// ряд шестигранных болтов/заклёпок в виде тонких цилиндров на плоскости: центр c, нормаль nm (единичная)
function sp10Bolt(M,c,nm,r,h,col,mat){if(!MLOD)return;b81Rev(M,c,nm,[[r,0],[r,h],[0.001,h*1.4]],5,col||'#7a7e84',mat||'metal');}
// рессора-пакет: дугой от (x,y,z0) до (x,y,z1), листов k
function sp10Leaf(M,x,y,z0,z1,sag,k,col){for(let i=0;i<k;i++){const L=(z1-z0)*(1-i*0.12)/2,zc=(z0+z1)/2,P=[];for(let j=0;j<=6;j++){const u=j/6*2-1;P.push([x,y-i*0.012+sag*(1-u*u),zc+u*L]);}mTube(M,P,0.014,MLOD?4:3,col||'#2a2b2e','metal');}}
// сиденье на рессоре: стойки, пакет листов, ковш с подушкой и спинкой
function sp10Seat(X,x,y,z,o){o=o||{};const {M,K,hi}=X,w=o.w||0.23,iron=o.iron||'#3a3b3e',lc=o.col||K.leather;
  tube2(M,[[x,y-0.17,z],[x,y-0.1,z]],0.03,iron);if(hi){sp10Leaf(M,x,y-0.1,z-0.2,z+0.2,0.035,3,'#2a2b2e');[-1,1].forEach(s=>mTube(M,[[x,y-0.17,z+s*0.12],[x,y-0.11,z+s*0.19]],0.012,4,iron,'metal'));}
  mLathe(M,[x,y-0.07,z],'y',hi?[[0.0,0],[w,0.01],[w*1.06,0.04],[w*1.0,0.07],[w*0.9,0.075],[0,0.075]]:[[w,0],[w*1.0,0.07],[0,0.075]],hi?14:6,iron,'metal',{two:true});
  if(hi)mLathe(M,[x,y-0.02,z],'y',[[0,0.045],[w*0.92,0.03],[w*0.96,0.0],[w*0.8,-0.015],[0,-0.01]],14,lc,'leather',{two:true});
  if(o.back!==false){const bz=z-w*0.95;mRBox(M,x-w*0.82,y+0.02,bz-0.05,x+w*0.82,y+0.3,bz,0.05,lc,'leather');if(hi){mTube(M,[[x-w*0.6,y-0.03,bz-0.01],[x-w*0.6,y+0.02,bz-0.05]],0.011,4,iron,'metal');mTube(M,[[x+w*0.6,y-0.03,bz-0.01],[x+w*0.6,y+0.02,bz-0.05]],0.011,4,iron,'metal');b81Pleats(M,x-w*0.7,x+w*0.7,y+0.05,bz-0.052,bz-0.052,1,'#2a1c12');}}}
function tube2(M,P,r,c,m,s){return mTube(M,P,r,s||(MLOD?6:3),c,m||'metal');}
// рычаг с шариком; сектор-гребёнка при необходимости
function sp10Lever(X,x,y0,z,len,lean,col,quad){const {M,K,hi}=X,a=[x,y0,z],b=[x,y0+len*Math.cos(lean),z-len*Math.sin(lean)];tube2(M,[a,b],0.011,'#9a9ea4','chrome',hi?5:3);mSphere(M,b[0],b[1],b[2],0.026,col||'#1c1c1e','paint');
  if(hi){mLathe(M,a,'x',[[0.035,-0.02],[0.035,0.02]],8,'#2a2b2e','metal',{two:true});if(quad){const P=[];for(let k=0;k<=6;k++){const t=-0.5+k/6;P.push([x+0.025,y0+0.02+Math.cos(t)*len*0.62,z-Math.sin(t)*len*0.62]);}tube2(M,P,0.006,'#2a2b2e','metal',4);}}}
// подвеска трубчатого колокола, колокол и язык
function sp10Bell(X,x,y,z,r,col){const {M,hi}=X;mLathe(M,[x,y,z],'y',[[r*0.28,r*0.65],[r*0.34,r*0.4],[r*0.55,r*0.12],[r*0.82,-r*0.15],[r,-r*0.45],[r*1.04,-r*0.52],[r*0.88,-r*0.5],[r*0.7,-r*0.28]],hi?16:8,col,'metal',{two:true});
  mSphere(M,x,y-r*0.55,z,r*0.13,'#6a5a30','metal');}

/* ---------- перёд грузовой машины: шасси, радиатор, капот, фары, крылья ---------- */
function sp10Front(X,o){const {M,S,K,hi,y,B,tube}=X,wb=o.wb,t=o.t||1.45,rF=o.rF,rR=o.rR,tw0=o.tw,yf=rR+0.16;
  X.setWt(o.wt||(S.wheel==='disc'&&y>=1912?'disc':'wood'));
  X.chassis(wb,t,rF,rR,tw0,{dual:o.dual,solid:o.solid,yf,fw:0.42,zEng0:wb/2-0.9,zEng1:wb/2});
  if(o.chain&&hi)w10Chain(X,wb,t,rR,yf,tw0);
  const zr=wb/2+0.3,zd=wb/2-0.5,yt=yf+(o.hh||0.62),hy=yt-0.05,cw=0.62;
  X.radiator(zr,0.34,yf,yt,y<1906?'honey':'vert',{apron:true});X.hood(zr-0.04,zd,0.36,0.4,yf,yt-(o.snub||0),yt+0.02,{louv:hi?6:0,r:0.1,straps:!!o.straps});
  const lk=y<1920?'drum':'bowl';[-1,1].forEach(sd=>{X.headlamp(sd*0.42,hy,zr-0.15,0.1,lk);if(hi)tube([[sd*0.42,hy-0.1,zr-0.16],[sd*0.36,yf+0.05,zr-0.12]],0.012,K.dark,'paint',4);});
  if(hi&&y>=1916)X.bumper(zr+0.26,0.72,yf-0.02);
  if(hi)w10Wings(X,wb,t,rF,rR,{w:0.3,crown:0.035,boardY:yf-0.04,frameY:yf,rear:false,board:true});else [-1,1].forEach(sd=>mSweep(M,sd*t/2,arcPath(rF,wb/2,rF+0.07,-0.3,Math.PI*0.7,3),0.3,0.03,K.dark,[rF,wb/2]));
  // задние крылья над сдвоенными колёсами
  const dx=o.dual?tw0+0.03:0,ww=tw0*(o.dual?2.3:1.5)+0.16;
  if(hi)[-1,1].forEach(sd=>mSweep(M,sd*(t/2+dx/2),arcPath(rR,-wb/2,rR+0.09,Math.PI*0.12,Math.PI*0.96,10),ww,0.03,K.dark,[rR,-wb/2],{skirt:0.02}));
  return {wb,t,rF,rR,yf,yt,zr,zd,hy,cw};}

/* ---------- кабина шофёра (как у work10): до 1915 года — открытая со щитом, позже — закрытая с дверями и стёклами ---------- */
function sp10Cab(X,F,o){const {M,S,K,hi,y,col,B,tube}=X,{yf,yt,zd,cw}=F,zc0=zd,zc1=zd-0.95,yS0=yf+0.05,fl=yS0+0.1,yB=yt+0.14,yRc=yf+1.5,sx=0.25,openCab=o.open,seatZ=zc1+0.5,seatY=fl+0.28,roof=o.roof!==false,lin='#cdbf9c';
  const Cc=w10Box(X,{z0:zc1,z1:zc0,yS:yS0,yB,yR:yRc,W:cw,crown:0.06,tum:0.07,open:openCab,col,roofC:o.roofC||K.dark,lin,rr:0.1,rc:0.88,front:openCab?false:'glass',fuw:0.82,rearGlass:!openCab&&hi,ruw:0.5,
    panes:openCab||!hi?[]:[[zc1+0.13,zc0-0.12]],seams:openCab?[]:[zc0-0.1,zc1+0.12]});
  if(openCab){const wq=cw+0.006,secs=[[zc0+0.012,yB+0.16],[zc0-0.015,yB+0.13],[zc0-0.04,yB+0.08]].map(([z,top])=>({z,p:rsec(wq,wq*0.95,yS0+0.06,top,0.02,0.1,hi?3:1,'o')}));
    if(hi){mLoft2(M,secs,col,'paint',{wrap:true});mCap(M,secs[0],col,'paint',1);mCap(M,secs[2],col,'leather',-1);}else B(-wq,yS0+0.06,zc0-0.04,wq,yB+0.12,zc0+0.012,col,'paint');
    if(hi){const rim=K.leather;[-1,1].forEach(sd=>w10Line(M,tt=>Cc.at(zc1+0.01+(zc0-zc1-0.05)*tt,yB+0.006,sd)[0],10,0.016,rim,'leather',4));w10Line(M,tt=>[(tt*2-1)*(cw-0.01),yB+0.006,zc1+0.012],6,0.014,rim,'leather');}
    if(y>=1908)X.windscreen(zc0-0.045,cw-0.05,yB+0.12,yB+0.66,{lean:0.03,stays:true});
    if(roof){const rw=cw+0.07,secR=[[zc0+0.3,0],[zc0+0.24,1],[zc1-0.02,1],[zc1-0.08,0.5]].map(([z,k])=>({z,p:rsec(rw*(k<1?0.9:1),rw*0.86,yRc,yRc+0.07,0.02,0.045,hi?3:1,'o')}));
      if(hi){mLoft2(M,secR,K.dark,'paint',{wrap:true});mCap(M,secR[0],K.dark,'paint',1);mCap(M,secR[3],K.dark,'paint',-1);}else B(-rw,yRc,zc1-0.08,rw,yRc+0.07,zc0+0.3,K.dark,'paint');
      [-1,1].forEach(sd=>{tube([[sd*(cw-0.02),yB+0.1,zc0-0.045],[sd*(cw-0.03),yRc+0.01,zc0+0.02]],0.014,K.dark,'paint',4);tube([[sd*(cw-0.02),yB,zc1+0.04],[sd*(cw-0.02),yRc+0.01,zc1+0.04]],0.016,K.dark,'paint',4);
        if(hi)tube([[sd*(rw-0.02),yRc-0.01,zc1-0.01],[sd*(rw-0.02),yRc-0.01,zc0+0.2]],0.03,'#3a3226','cloth',5);});}}
  else if(hi){const bright=K.bright,bm=K.brightMat;
    [-1,1].forEach(sd=>{const at=(z,yy)=>Cc.at(z,yy,sd),yA=Cc.rows[Cc.iW0].y,yE=Cc.rows[Cc.iW1].y,lf=p=>b81add(p[0],p[1],0.004);
      const [za,zb2]=[zc1+0.13,zc0-0.12];w10Line(M,tt=>lf(at(za+(zb2-za)*tt,yA)),4,0.0065,bright,bm);w10Line(M,tt=>lf(at(za+(zb2-za)*tt,yE)),4,0.0065,bright,bm);
      w10Line(M,tt=>lf(at(za,yA+(yE-yA)*tt)),2,0.0065,bright,bm);w10Line(M,tt=>lf(at(zb2,yA+(yE-yA)*tt)),2,0.0065,bright,bm);
      [zc0-0.1,zc1+0.12].forEach(z=>w10Line(M,tt=>at(z,yS0+0.05+(Cc.rows[Cc.iRail].y-yS0-0.05)*tt)[0].map((v,k)=>k===0?v+sd*0.003:v),8,0.005,'#0b0b0d','matte'));
      [yS0+0.12,(yB+yS0)/2+0.08,yB+0.4].forEach(yy=>{const [p]=at(zc0-0.1,yy);mBox(M,p[0]-0.008,yy-0.035,zc0-0.111,p[0]+0.008,yy+0.035,zc0-0.089,bright,bm);});
      const [hp,hn]=at(zc1+0.2,yB-0.1);mTube(M,[b81add(hp,hn,0.006),b81add(hp,hn,0.026),b81add(b81add(hp,hn,0.026),[0,0,-1],0.1)],0.0075,4,bright,bm);
      w10Line(M,tt=>b81add(...at(zc1+0.01+(zc0-zc1-0.02)*tt,yB+0.012,sd),0.004),10,0.008,shade(col,0.22),'paint');
      w10Line(M,tt=>b81add(...at(zc1+0.01+(zc0-zc1-0.02)*tt,Cc.rows[Cc.iRail].y-0.004,sd),0.003),10,0.012,K.dark,'paint');});
    const yA=Cc.rows[Cc.iW0].y,yE=Cc.rows[Cc.iW1].y,wq=Cc.rows[Cc.iW0].x*Cc.cAt(zc0)*0.8;
    w10Line(M,tt=>[-wq+2*wq*tt,yA,zc0+0.005],6,0.007,bright,bm);w10Line(M,tt=>[-wq+2*wq*tt,yE,zc0+0.005],6,0.007,bright,bm);w10Line(M,tt=>[0,yA+(yE-yA)*tt,zc0+0.006],3,0.006,bright,bm);}
  const zDash=zc0-(openCab?0.044:0.02);if(hi)b81Dash10(M,{z:zDash,y0:fl+0.18,y1:yB-0.03,w:cw*0.8,sx,y});
  mFace(M,[[-cw+0.03,fl,zc1+0.03],[cw-0.03,fl,zc1+0.03],[cw-0.03,fl,zc0-0.03],[-cw+0.03,fl,zc0-0.03]],'#2c2420','cloth',[0,fl-1,0]);
  // сиденье на рессоре с прострочкой, руль, педали, рычаги снаружи справа
  X.seat(0,seatZ,seatY,0.55,0.4,0.42,{});if(hi)b81Pleats(M,-0.5,0.5,seatY+0.002,seatZ-0.38,seatZ-0.02,5,shade(K.leather,-0.25));
  if(hi){[-0.42,0.42].forEach(x=>sp10Leaf(M,x,seatY-0.13,seatZ-0.34,seatZ+0.02,0.03,3,'#2a2b2e'));}
  X.steer(sx,yt+0.28,zc0-0.2,0.19,0.8);X.drvF(sx,seatY-0.03,seatZ,zc0-0.24,yt+0.28);if(hi)b81Legs(X,sx,seatY-0.03,seatZ,zc0-0.13,fl,'#2a2e36');if(S.mech||o.mate)X.mechF(-sx,seatY-0.03,seatZ);X.eyeAt(sx,seatY-0.03,seatZ);
  if(hi&&y<1916){const px=cw+0.07;[0,0.13].forEach((dz,i)=>tube([[px,yB-0.02,zc1+0.4+dz],[px+0.015,yB+0.4+i*0.04,zc1+0.34+dz]],0.011,K.bright,K.brightMat,4));mRBox(M,px-0.03,yB-0.06,zc1+0.28,px+0.03,yB-0.02,zc1+0.6,0.01,K.dark,'paint');}
  if(y<1918)w10Horn(X,-(cw+0.05),yB-0.05,zc0-0.12,-1);
  [-1,1].forEach(sd=>{X.sideLamp(sd*(cw+0.08),yt,zc0-0.05);if(hi)tube([[sd*(cw+0.01),yt-0.05,zc0-0.05],[sd*(cw+0.07),yt-0.05,zc0-0.05]],0.01,K.dark,'paint',4);});
  if(hi)[-1,1].forEach(sd=>{const xs0=sd*(cw+0.07);mBox(M,xs0-0.1,yf-0.1,zc1+0.1,xs0+0.1,yf-0.07,zc0-0.1,K.dark,'paint');[zc1+0.18,zc0-0.18].forEach(z=>mTube(M,[[sd*(cw-0.02),yf-0.02,z],[xs0,yf-0.085,z]],0.01,4,K.dark,'paint'));});
  return {zc0,zc1,yB,yRc,fl,seatY,seatZ,Cc,yS0,sx};}

/* ---------- грузовая платформа с досчатыми бортами на стойках (тяжёлый грузовик и прицеп) ---------- */
function sp10Platform(X,o){const {M,K,hi,B,tube}=X,{bw,z0,z1,by,H,np}=o,ph=H/np,lt='#8a6a44',bd='#7a5a38',dkw='#5a4028',iron='#2a2b2e',yt=by+0.08+H;
  const nb=hi?6:3;for(let k=0;k<nb;k++){const z=z0+0.25+(z1-z0-0.5)*k/(nb-1);B(-bw+0.06,by-0.08,z-0.05,bw-0.06,by,z+0.05,'#3a2a1c','wood');}
  mRBox(M,-bw,by,z0,bw,by+0.08,z1,0.02,'#6a4a2c','wood');
  if(hi){const dc=[];for(let k=1;k<12;k++){const xx=-bw+2*bw*k/12;dc.push({a:[xx,by+0.082,z0+0.04],b:[xx,by+0.082,z1-0.04],w:0.012,c:'#4a3320'});}
    mFace(M,[[-bw+0.03,by+0.082,z0+0.03],[bw-0.03,by+0.082,z0+0.03],[bw-0.03,by+0.082,z1-0.03],[-bw+0.03,by+0.082,z1-0.03]],'#7a5a38','wood',[0,by,0],false,dc);}
  [-1,1].forEach(sd=>{
    for(let k=0;k<np;k++)B(sd*bw-0.025,by+0.08+k*ph+0.004,z0,sd*bw+0.025,by+0.08+(k+1)*ph-0.004,z1,k%2?bd:lt,'wood');
    if(hi){const ns=o.ns||6;for(let k=0;k<=ns;k++){const z=z0+0.07+(z1-z0-0.14)*k/ns;B(sd*bw-0.045,by+0.04,z-0.035,sd*bw+0.045,yt+0.05,z+0.035,dkw,'wood');
        const s=B(sd*bw+0.04,by+0.08,z-0.022,sd*bw+0.05,yt-0.03,z+0.022,iron,'metal');
        [by+0.2,yt-0.14].forEach(yy=>mBox(M,sd*bw+0.05,yy-0.02,z-0.03,sd*bw+0.062,yy+0.02,z+0.03,'#5a5e64','metal'));}
      tube([[sd*(bw+0.058),by+0.08+H*0.5,z0+0.1],[sd*(bw+0.058),by+0.08+H*0.5,z1-0.1]],0.007,iron,'metal',3);
      // верхняя обвязка борта и шарниры у заднего борта
      mRBox(M,sd*bw-0.04,yt,z0,sd*bw+0.04,yt+0.035,z1,0.012,dkw,'wood');
      [by+0.2,yt-0.14].forEach(yy=>mBox(M,sd*bw-0.06,yy-0.03,z0-0.05,sd*bw+0.06,yy+0.03,z0,iron,'metal'));}});
  // передний щит с решёткой, задний борт откидной на цепях
  mRBox(M,-bw,by+0.08,z1-0.07,bw,by+0.08+H+0.1,z1,0.015,dkw,'wood');
  if(hi){for(let k=0;k<=8;k++){const x=-bw+0.06+(2*bw-0.12)*k/8;B(x-0.02,by+0.08+H+0.1,z1-0.05,x+0.02,by+0.08+H+0.42,z1-0.01,lt,'wood');}B(-bw,by+0.08+H+0.42,z1-0.06,bw,by+0.08+H+0.47,z1,dkw,'wood');}
  for(let k=0;k<np;k++)B(-bw,by+0.08+k*ph+0.004,z0-0.05,bw,by+0.08+(k+1)*ph-0.004,z0,k%2?bd:lt,'wood');
  if(hi)[-1,1].forEach(sd=>{tube([[sd*(bw-0.05),yt-0.04,z0-0.06],[sd*(bw-0.04),by+0.17,z0-0.12],[sd*(bw-0.14),yt-0.04,z0-0.07]],0.005,iron,'metal',3);[by+0.2,yt-0.14].forEach(yy=>mBox(M,sd*(bw-0.1)-0.04,yy-0.02,z0-0.06,sd*(bw-0.1)+0.04,yy+0.02,z0-0.045,K.bright,K.brightMat));});}

/* ---------- тяжёлый грузовик 5 т «бульдог» (b12, 1916): капот-«бульдог», сдвоенные литые шины, цепи, высокие борта ---------- */
SP10.heavy=X=>{const {M,S,K,hi,y,col,B,tube}=X,solid=y<1926;
  const F=sp10Front(X,{wb:3.9,rF:0.48,rR:0.54,tw:0.15,dual:true,solid,hh:0.66,snub:0.1,chain:y<1923,straps:true}),C=sp10Cab(X,F,{open:y<1915,roofC:K.dark});
  const z1=C.zc1-0.05,z0=-F.wb/2-1.25,by=Math.max(F.yf,F.rR*2+0.06);
  sp10Platform(X,{bw:1.08,z0,z1,by,H:0.78,np:3,ns:6});
  // подножки у кабины, ящик для инструмента и топливный бак на раме, задний буфер-брус
  if(hi){const xs=0.74,zs=-F.wb/2+1.35;mRBox(M,-xs-0.2,F.yf-0.3,zs-0.35,-xs+0.05,F.yf-0.04,zs+0.35,0.02,K.dark,'paint');
    mLathe(M,[xs-0.05,F.yf-0.16,zs],'z',[[0,-0.42],[0.14,-0.38],[0.17,-0.3],[0.17,0.3],[0.14,0.38],[0,0.42]],14,shade(col,-0.25),'paint');
    [-0.3,0.3].forEach(dz=>tube([[xs-0.05,F.yf-0.14,zs+dz],[xs-0.05,F.yf-0.18,zs+dz]],0.19,'#2a2b2e','metal',10));
    mRBox(M,-0.9,F.yf-0.2,z0-0.15,0.9,F.yf-0.04,z0+0.05,0.02,K.dark,'paint');[-1,1].forEach(sd=>mLathe(M,[sd*0.8,F.yf-0.12,z0-0.17],'z',[[0.045,0],[0.045,0.04],[0.03,0.06]],8,'#2a2b2e','metal'));}
  X.tailLamp(0.78,by+0.22,z0-0.06);if(S.num)X.plate([0,by+0.22,z0-0.06],[0,0,-1],[1,0,0],0.3,0.22);
  M.eyeDown=1.0;M.exh=[[0.42,0.26,z0-0.12]];return {len:[z0-0.05,F.zr+0.12],track:F.t+0.34};};

/* ---------- тягач с полуприцепом (b13, 1918): седло, длинная платформа на собственной оси, груз под брезентом ---------- */
SP10.semi=X=>{const {M,S,K,hi,y,col,B,tube}=X,sol=y<1926,wb=2.9;
  const F=sp10Front(X,{wb,rF:0.46,rR:0.5,tw:0.13,dual:false,solid:sol,chain:y<1923}),C=sp10Cab(X,F,{open:y<1915}),by=Math.max(F.yf,F.rR*2+0.06),zt1=-0.1,zt0=-wb/2-5.3,za=zt0+1.15,rT=0.5;
  const twin=(tag,x,z,r)=>{MTAG.w=tag;mWheel2(M,x,r,z,r,0.13,'wood',K,sol);MTAG.w=0;};
  twin(2,-(F.t/2+0.16),-wb/2,F.rR);twin(4,F.t/2+0.16,-wb/2,F.rR);
  // рама тягача за кабиной: настил и седельное устройство
  mRBox(M,-0.6,by,-wb/2-0.25,0.6,by+0.06,C.zc1-0.04,0.02,'#6a4a2c','wood');
  if(hi)mLathe(M,[0,by+0.06,-wb/2+0.4],'y',[[0.0,0],[0.4,0.0],[0.42,0.04],[0.38,0.07],[0.0,0.08]],18,'#3a3b3e','metal');else mBox(M,-0.36,by+0.06,-wb/2+0.04,0.36,by+0.12,-wb/2+0.76,'#3a3b3e','metal');
  if(hi){[-1,1].forEach(sd=>mTube(M,[[sd*0.4,by+0.06,-wb/2+0.4],[sd*0.5,by+0.14,-wb/2+0.4]],0.03,5,'#2a2b2e','metal'));}
  const dy=0.17;
  [-1,1].forEach(sd=>{B(sd*0.42-0.05,by+0.06,zt0+0.1,sd*0.42+0.05,by+0.06+dy,zt1,K.chassis,'paint');
    X.WH(sd*F.t/2,rT,za,rT,0.13,sol,false);twin(M.wheels.length,sd*(F.t/2+0.16),za,rT);
    // опорные стойки прицепа
    tube([[sd*0.42,by+0.06,zt1-1.0],[sd*0.42,0.3,zt1-1.05]],0.035,K.chassis,'paint',4);if(hi){mLathe(M,[sd*0.42,0.18,zt1-1.05],'x',[[0.12,-0.04],[0.12,0.04]],8,'#3a3b3e','metal',{two:true});mTube(M,[[sd*0.42,0.12,zt1-1.05],[sd*0.42,0.02,zt1-1.05]],0.02,4,'#3a3b3e','metal');}
    if(hi)sp10Leaf(M,sd*(F.t/2-0.18),rT+0.05,za-0.5,za+0.5,0.05,4,'#2a2b2e');});
  tube([[-F.t/2,rT,za],[F.t/2,rT,za]],0.05,K.chassis,'paint',hi?8:4);
  const bw=1.05,H=0.6,byy=by+0.06+dy;
  sp10Platform(X,{bw,z0:zt0,z1:zt1,by:byy,H,np:3,ns:8});
  // груз под брезентом: гладкий свод по сечениям, увязан верёвками, с лямками и колышками
  const cz0=zt0+0.3,cz1=zt1-0.3,cy=byy+0.1,hh=0.95,sec=(z,k)=>({z,p:rsec(bw*0.92*k,bw*0.7*k,cy,cy+hh*k,0.08,0.4,hi?4:1,'o')});
  const Sx=[sec(cz1,0.9),sec(cz1-0.12,1),sec(cz0+0.12,1),sec(cz0,0.9)];mLoft2(M,Sx,'#8a8262','cloth',{wrap:true});mCap(M,Sx[0],'#8a8262','cloth',1);mCap(M,Sx[3],'#8a8262','cloth',-1);
  if(hi)for(let k=0;k<6;k++){const z=cz0+0.35+(cz1-cz0-0.7)*k/5,P=[];for(let q=0;q<=14;q++){const a=q/14*Math.PI,X0=Math.cos(a);P.push([X0*bw*0.94,cy+0.15+Math.sin(a)*(hh*0.98-0.12)*Math.pow(Math.abs(Math.sin(a)),0.4),z]);}mTube(M,P,0.012,4,'#4a4030','cloth');
    [-1,1].forEach(sd=>mSphere(M,sd*(bw*0.95),cy+0.12,z,0.02,'#2a2b2e','metal'));}
  X.tailLamp(0.78,byy+0.12,zt0-0.06);if(S.num)X.plate([0,byy+0.12,zt0-0.06],[0,0,-1],[1,0,0],0.3,0.22);
  M.exh=[[0.42,0.26,zt0-0.1]];return {len:[zt0-0.05,F.zr+0.12],track:F.t+0.34};};

/* ---------- пожарный автомобиль (b17, 1906): насос с латунным колпаком, катушка рукава, лестница, колокол, расчёт на подножках ---------- */
SP10.fire=X=>{const {M,S,K,hi,y,col,B,tube}=X,br=K.bright,bm=K.brightMat,gold='#d2ae52',dk=shade(col,-0.45);
  const F=sp10Front(X,{wb:3.4,rF:0.46,rR:0.5,tw:0.12,solid:y<1920}),C=sp10Cab(X,F,{open:true,roof:false,mate:true});
  const z1=C.zc1-0.05,z0=-F.wb/2-0.95,by=Math.max(F.yf,F.rR+0.36),yL0=by+0.1,yL1=by+0.58;
  [-1,1].forEach(sd=>B(sd*0.4-0.05,F.yf-0.05,z0+0.1,sd*0.4+0.05,by,z1-0.1,K.chassis,'paint'));
  mRBox(M,-0.93,by,z0,0.93,yL0,z1,0.03,col,'paint');
  // боковые шкафы с жалюзийными дверцами, латунными ручками и золотой полосой; поручни по верху
  const zl0=z0+0.05,zl1=z1-0.95;
  [-1,1].forEach(sd=>{const xo=sd*0.93,xi=sd*0.58,f=mRBox(M,Math.min(xo,xi)-(sd>0?0:0.0),yL0,zl0,Math.max(xo,xi),yL1,zl1,0.03,col,'paint');
    if(hi){const nD=4,L=(zl1-zl0-0.1)/nD,face=f.filter(q=>q.n[0]*sd>0.9),big=face.reduce((m,q)=>{const zs=q.p.map(v=>v[2]);return Math.max(...zs)-Math.min(...zs)>m[0]?[Math.max(...zs)-Math.min(...zs),q]:m;},[0,null])[1],dcAll=[];
      for(let d=0;d<nD;d++){const za=zl0+0.07+d*L,zb=za+L-0.03,dc=[];for(let k=1;k<9;k++){const yy=yL0+0.04+(yL1-yL0-0.08)*k/9;dc.push({a:[xo+sd*0.004,yy,za+0.02],b:[xo+sd*0.004,yy,zb-0.02],w:0.007,c:shade(col,-0.35)});}
        [[za,yL0+0.03,zb,yL1-0.03]].forEach(([a,ya,b,yb])=>[[a,ya,b,ya],[a,yb,b,yb],[a,ya,a,yb],[b,ya,b,yb]].forEach(([p,q,r2,s])=>dc.push({a:[xo+sd*0.005,q,p],b:[xo+sd*0.005,s,r2],w:0.011,c:gold})));
        dc.forEach(q=>dcAll.push(q));
        mLathe(M,[xo+sd*0.004,(yL0+yL1)/2,zb-0.07],'x',[[0.018,0],[0.018,sd*0.012],[0.008,sd*0.02]],8,br,bm);}
      if(big)big.deco=(big.deco||[]).concat(dcAll);
      tube([[sd*0.95,yL1+0.12,zl0+0.1],[sd*0.95,yL1+0.12,zl1-0.05]],0.011,br,bm,5);[zl0+0.1,(zl0+zl1)/2,zl1-0.05].forEach(z=>tube([[sd*0.95,yL1,z],[sd*0.95,yL1+0.12,z]],0.011,br,bm,4));
      // золотая полоса по верху шкафа
      mTube(M,[[sd*0.935,yL1-0.06,zl0+0.02],[sd*0.935,yL1-0.06,zl1-0.02]],0.005,4,gold,'metal');}
    // подножка вдоль борта с ковриком и кронштейнами
    mBox(M,sd*1.0-0.12,F.yf-0.1,zl0,sd*1.0+0.12,F.yf-0.07,z1-0.4,K.dark,'paint');if(hi)[zl0+0.1,(zl0+zl1)/2,z1-0.5].forEach(z=>mTube(M,[[sd*0.93,by-0.04,z],[sd*1.0,F.yf-0.08,z]],0.012,4,K.dark,'paint'));});
  // крышка шкафов и рукавное ложе между ними (катки рукава в чехле)
  mRBox(M,-0.56,yL0,z0+0.9,0.56,yL0+0.22,zl1-0.25,0.04,'#b9a070','cloth');
  if(hi)for(let k=0;k<8;k++){const z=z0+1.0+(zl1-0.35-z0-1.0)*k/7;mTube(M,[[-0.54,yL0+0.12,z],[0.54,yL0+0.12,z]],0.04,5,k%2?'#a99060':'#b9a070','cloth');}
  // насос: корпус-цилиндр поперёк, воздушный колпак, патрубки с заглушками, манометр
  const zp=zl1-0.18,yp=yL0+0.14;
  mLathe(M,[0,yp,zp],'x',[[0.14,-0.62],[0.16,-0.58],[0.16,0.58],[0.14,0.62]],hi?20:10,br,bm);
  mLathe(M,[0,yp+0.12,zp],'y',hi?[[0.17,0],[0.2,0.05],[0.21,0.4],[0.14,0.5],[0.07,0.56],[0.1,0.62],[0.13,0.74],[0.08,0.84],[0,0.86]]:[[0.2,0],[0.21,0.4],[0.1,0.6],[0,0.86]],hi?18:7,br,bm);
  if(hi){[0.12,0.36,0.62].forEach(h=>mLathe(M,[0,yp+0.12+h,zp],'y',[[0.215,0],[0.215,0.02]],18,gold,'metal',{two:true}));
    [-1,1].forEach(sd=>{tube([[sd*0.5,yp,zp],[sd*0.84,yp-0.02,zp],[sd*1.0,yp-0.12,zp+0.04]],0.045,br,bm,7);
      [0.64,0.8,0.96].forEach(x=>mLathe(M,[sd*x,yp-0.01,zp],'x',[[0.056,-0.008],[0.056,0.008]],10,gold,'metal',{two:true}));
      mLathe(M,[sd*1.03,yp-0.14,zp+0.04],'x',[[0.07,-0.02],[0.07,0.03],[0.055,0.05],[0,0.055]],10,br,bm,{two:true});
      mTube(M,[[sd*1.03,yp-0.14,zp+0.04],[sd*0.99,yp-0.02,zp-0.07],[sd*0.99,yp+0.1,zp-0.1]],0.004,4,'#6a5a30','metal');});
    b81Gauge(M,[0,yp+0.12,zp+0.185],[0,0,1],0.07,{});
    mFace(M,[[-0.3,yp-0.1,zp+0.162],[0.3,yp-0.1,zp+0.162],[0.3,yp+0.1,zp+0.162],[-0.3,yp+0.1,zp+0.162]],shade(col,-0.1),'paint',[0,yp,zp-1],true);
    [-0.2,0.2].forEach(x=>{mLathe(M,[x,yp-0.04,zp+0.19],'z',[[0.03,0],[0.03,0.02],[0.0,0.025]],8,gold,'metal');});}
  // катушка с рукавом позади: два щита, барабан с витками, рукоятка
  const zrl=z0+0.38,yrl=by+0.86;
  mLathe(M,[0,yrl,zrl],'x',[[0.12,-0.5],[0.12,0.5]],hi?10:6,dk,'metal');mLathe(M,[0,yrl,zrl],'x',[[0.29,-0.46],[0.3,-0.44],[0.3,0.44],[0.29,0.46]],hi?20:9,'#b9a070','cloth');
  if(hi)for(let k=0;k<8;k++)mLathe(M,[0,yrl,zrl],'x',[[0.303,-0.42+k*0.12],[0.303,-0.37+k*0.12]],20,k%2?'#a99060':'#c2ae80','cloth');
  [-1,1].forEach(sd=>{if(hi)mLathe(M,[sd*0.5,yrl,zrl],'x',[[0.4,0],[0.38,sd*0.012],[0.1,sd*0.02],[0,sd*0.024]],20,col,'paint',{two:true});tube([[sd*0.56,yL0+0.1,zrl-0.1],[sd*0.56,yrl,zrl],[sd*0.56,yrl,zrl+0.1]],0.026,col,'paint',5);
    if(hi){tube([[sd*0.56,yL0+0.1,zrl+0.14],[sd*0.56,yrl,zrl]],0.018,col,'paint',4);}});
  if(hi){tube([[0.52,yrl,zrl],[0.62,yrl+0.0,zrl],[0.66,yrl+0.2,zrl],[0.64,yrl+0.2,zrl-0.1]],0.009,br,bm,4);mSphere(M,0.64,yrl+0.2,zrl-0.12,0.025,'#4a3320','wood');}
  // лестница на стойках: два бруса, перекладины, латунные башмаки
  const yL=F.yt+1.12,zL1=C.zc0+0.35,zL0=z0-0.45;[z1-0.25,z0+0.75].forEach(z=>{[-1,1].forEach(sd=>tube([[sd*0.93,yL1+0.12,z],[sd*0.5,yL-0.04,z]],0.022,col,'paint',4));tube([[-0.5,yL-0.04,z],[0.5,yL-0.04,z]],0.022,col,'paint',4);if(hi)[-1,1].forEach(sd=>mLathe(M,[sd*0.24,yL-0.01,z],'y',[[0.04,0],[0.04,0.03]],8,br,bm,{two:true}));});
  [-1,1].forEach(sd=>tube([[sd*0.24,yL,zL0],[sd*0.24,yL,zL1]],0.028,'#b58a52','wood',hi?5:3));{const nr=hi?16:6;for(let k=0;k<=nr;k++){const z=zL0+0.1+(zL1-zL0-0.2)*k/nr;tube([[-0.24,yL,z],[0.24,yL,z]],0.014,'#9a7248','wood',3);}}
  if(hi)[-1,1].forEach(sd=>tube([[sd*0.24,yL,zL0],[sd*0.24,yL,zL1]],0.006,'#2a2b2e','metal',3));
  // колокол и прожектор на щитке, латунный фонарь у сиденья
  tube([[-0.42,F.yt+0.07,C.zc0-0.02],[-0.42,F.yt+0.4,C.zc0-0.02]],0.014,br,bm,4);if(hi)sp10Bell(X,-0.42,F.yt+0.4,C.zc0-0.02,0.1,gold);
  if(hi){const px=0.36,py=F.yt+0.14,pz=C.zc0+0.14;mLathe(M,[px,py,pz],'z',[[0.0,-0.1],[0.1,-0.08],[0.115,0.0],[0.115,0.12],[0.12,0.14]],18,br,bm);MTAG.l=2;mLathe(M,[px,py,pz+0.12],'z',[[0.108,0],[0.06,0.03],[0.0,0.04]],16,'#f2ecd8','lens');MTAG.l=0;tube([[px,py-0.12,pz],[px,F.yt+0.03,pz]],0.015,br,bm,5);}
  // расчёт: двое на скамье с водителем, двое на шкафах
  X.seat(0,z1-0.12,by+0.5,0.8,0.36,0.34,{});X.mechF(0.42,by+0.47,z1-0.12);X.mechF(-0.42,by+0.47,z1-0.12);
  if(hi){X.mechF(0.74,yL1+0.0,zl1-0.7);X.mechF(-0.74,yL1+0.0,zl1-0.7);}
  X.tailLamp(0.7,F.yf+0.25,z0-0.03);if(S.num)X.plate([0,by+0.4,z0-0.03],[0,0,-1],[1,0,0],0.3,0.22);
  if(hi){mRBox(M,-0.6,F.yf-0.06,z0-0.2,0.6,F.yf-0.03,z0+0.04,0.01,K.dark,'paint');}
  M.eyeDown=1.0;M.exh=[[0.42,0.26,z0-0.12]];return {len:[zL0-0.05,F.zr+0.12],track:F.t};};

/* ---------- автоцистерна (b20, 1910): клёпаный бак с поясами листов, люком, горловиной, сёдла, краны сзади ---------- */
SP10.tanker=X=>{const {M,S,K,hi,y,col,B,tube}=X,br=K.bright,bm=K.brightMat,dk=shade(col,-0.35);
  const F=sp10Front(X,{wb:3.3,rF:0.46,rR:0.5,tw:0.12,solid:y<1924}),C=sp10Cab(X,F,{open:y<1915});
  const z1=C.zc1-0.05,z0=-F.wb/2-0.95,by=Math.max(F.yf,F.rR+0.4),rx=0.86,ry=0.6,yc=by+0.14+ry,za=z1-0.1,zb=z0+0.1;
  [-1,1].forEach(sd=>B(sd*0.4-0.05,F.yf-0.05,z0+0.1,sd*0.4+0.05,by,z1-0.1,K.chassis,'paint'));
  // деревянные сёдла под бак со стяжными лентами
  const sad=[za-0.4,(za+zb)/2,zb+0.4];sad.forEach(z=>{mRBox(M,-0.74,by,z-0.1,0.74,by+0.22,z+0.1,0.02,'#5a4028','wood');
    if(hi){const P=[];for(let k=0;k<=14;k++){const a=Math.PI+k/14*Math.PI;P.push([Math.cos(a)*(rx+0.016),yc+Math.sin(a)*(ry+0.016),z+0.12]);}mTube(M,P,0.016,4,'#2a2b2e','metal');
      [-1,1].forEach(sd=>mBox(M,sd*(rx+0.02)-0.03,yc-0.06,z+0.09,sd*(rx+0.02)+0.03,yc+0.02,z+0.15,'#2a2b2e','metal'));}});
  // бак: пояса листов внахлёст (каждый чуть шире соседнего), выпуклые днища; поперечные швы и ряды заклёпок
  const NE=hi?22:11,ring=(k)=>{const p=[];for(let i=0;i<NE;i++){const a=i/NE*Math.PI*2;p.push([Math.cos(a)*rx*k,yc+Math.sin(a)*ry*k]);}return p;};
  const nc=5,zc=[];for(let i=0;i<=nc;i++)zc.push(za-0.22-(za-zb-0.44)*i/nc);
  let S0=[];const dish=[[0,0.42],[0.045,0.76],[0.1,0.9],[0.17,0.975],[0.22,1]];
  dish.forEach(([d,k])=>S0.push({z:za-d,p:ring(k)}));
  const sc=i=>i%2?1.014:1;
  for(let i=0;i<nc;i++){const k=sc(i);if(i===0)S0[S0.length-1]={z:za-0.22,p:ring(k)};else{S0.push({z:zc[i]+0.006,p:ring(sc(i-1))});S0.push({z:zc[i]-0.006,p:ring(k)});}if(i===nc-1)S0.push({z:zb+0.22,p:ring(k)});}
  dish.slice().reverse().slice(1).forEach(([d,k])=>S0.push({z:zb+d,p:ring(k*(k>0.99?sc(nc-1):1))}));
  if(!hi)S0=[0.42,0.8,1].map((k,i)=>({z:za-[0,0.06,0.22][i],p:ring(k)})).concat([{z:zb+0.22,p:ring(1)},{z:zb+0.06,p:ring(0.8)},{z:zb,p:ring(0.42)}]);
  const tf=mLoft2(M,S0,col,'paint',{wrap:true});mCap(M,S0[0],col,'paint',1);mCap(M,S0[S0.length-1],col,'paint',-1);
  if(hi){// заклёпки: двойной ряд по каждому поперечному шву, продольные ряды сверху и по бокам
    const ex=(z,k,a)=>[Math.cos(a)*rx*k,yc+Math.sin(a)*ry*k,z];
    for(let i=1;i<nc;i++)[-0.018,0.018].forEach(dz=>sp10Row(tf,t=>{const a=t*Math.PI*2;return ex(zc[i]+dz,1.012,a);},56,0.011,'#6a6e74'));
    [Math.PI/2,Math.PI*0.2,Math.PI*0.8,-Math.PI*0.2,Math.PI*1.2].forEach(a=>{for(let i=0;i<nc;i++)sp10Row(tf,t=>ex((i===0?za-0.22:zc[i])-(((i===0?za-0.22:zc[i])-(i===nc-1?zb+0.22:zc[i+1]))*t),1.008*(i%2?1.014:1),a),10,0.01,'#6a6e74');});
    // днища: кольцо заклёпок
    [za-0.04,zb+0.04].forEach(z=>sp10Row(tf,t=>ex(z,0.78,t*Math.PI*2),24,0.01,'#6a6e74'));}
  // люк: горловина с обоймой, откидная крышка на петле, барашковые болты
  const zm=(za+zb)/2,ym=yc+ry*1.014+0.0;if(hi)mLathe(M,[0,ym-0.04,zm],'y',[[0.25,0],[0.25,0.1],[0.27,0.11],[0.27,0.14],[0.2,0.15]],hi?20:9,shade(col,-0.12),'paint',{two:true});
  mLathe(M,[0,ym+0.1,zm],'y',hi?[[0.275,0],[0.27,0.03],[0.2,0.05],[0.0,0.055]]:[[0.27,0],[0.0,0.05]],hi?20:7,shade(col,-0.18),'paint',{two:true});
  if(hi){for(let k=0;k<8;k++){const a=k/8*Math.PI*2;sp10Bolt(M,[Math.cos(a)*0.24,ym+0.11,zm+Math.sin(a)*0.24],[0,1,0],0.016,0.02,'#8a8f96');}
    mRBox(M,-0.06,ym+0.14,zm+0.17,0.06,ym+0.19,zm+0.3,0.01,'#6a6e74','metal');mLathe(M,[0,ym+0.19,zm+0.22],'y',[[0.03,0],[0.035,0.02],[0,0.025]],8,'#2a2b2e','metal');
    mRBox(M,-0.05,ym+0.04,zm-0.34,0.05,ym+0.09,zm-0.22,0.01,'#6a6e74','metal');mLathe(M,[0,ym+0.03,zm+0.02],'y',[[0.01,0],[0.01,0.2]],6,'#2a2b2e','metal');
    // кран-крышка на передней части, указатель уровня
    const zq=za-0.4;mLathe(M,[0.34,yc+ry*0.97,zq],'y',[[0.07,0],[0.075,0.04],[0.06,0.07],[0,0.075]],10,br,bm);tube([[0.34,yc+ry*0.97+0.07,zq],[0.34,yc+ry*0.97+0.07,zq-0.1]],0.01,br,bm,4);
    // ступенька и скоба-поручень на борту, лестница сзади
    [-1,1].forEach(sd=>{mRBox(M,sd*(0.96)-0.1,by-0.02,z0+0.5,sd*0.96+0.1,by+0.02,z1-0.5,0.006,K.dark,'paint');[z0+0.6,z1-0.6].forEach(z=>mTube(M,[[sd*0.74,by,z],[sd*0.96,by-0.02,z]],0.01,4,K.dark,'paint'));});
    [-0.18,0.18].forEach(x=>tube([[x,by+0.05,zb-0.0],[x,yc+ry*0.9,zb-0.06]],0.014,'#2a2b2e','metal',5));for(let k=0;k<7;k++){const yy=by+0.12+k*0.17;tube([[-0.18,yy,zb-0.06],[0.18,yy,zb-0.06]],0.012,'#2a2b2e','metal',4);}
    // сливные краны с маховичками и патрубок
    [-1,1].forEach(sd=>{const x=sd*0.3;tube([[x,yc-ry+0.1,z0+0.2],[x,by+0.02,z0+0.04],[x,by-0.14,z0-0.06]],0.03,br,bm,6);mLathe(M,[x,by-0.14,z0-0.08],'z',[[0.045,0],[0.05,-0.03],[0.035,-0.05],[0,-0.055]],10,br,bm);
      mLathe(M,[x,by-0.03,z0+0.0],'y',[[0.03,0],[0.03,0.07],[0.045,0.075],[0.045,0.085],[0.0,0.09]],8,br,bm);tube([[x-0.07,by+0.07,z0+0.0],[x+0.07,by+0.07,z0+0.0]],0.007,'#2a2b2e','metal',3);});
    tube([[0,yc+ry-0.02,z1-0.3],[0,yc+ry+0.04,zm-0.3]],0.012,K.dark,'paint',3);}
  X.tailLamp(0.7,F.yf+0.25,z0-0.03);if(S.num)X.plate([0,by+0.3,z0-0.1],[0,0,-1],[1,0,0],0.3,0.22);
  M.eyeDown=1.0;M.exh=[[0.42,0.26,z0-0.12]];return {len:[z0-0.08,F.zr+0.12],track:F.t};};

/* ---------- самосвал (b21, 1912): стальной кузов-корыто с рёбрами и заклёпками, козырёк над кабиной, гидроподъёмник, откидной борт на цепях ---------- */
SP10.dump=X=>{const {M,S,K,hi,y,col,B,tube}=X,bc=shade(col,-0.08),dkc=shade(bc,-0.3),iron='#2a2b2e';
  const F=sp10Front(X,{wb:3.3,rF:0.46,rR:0.52,tw:0.14,dual:true,solid:y<1926}),C=sp10Cab(X,F,{open:y<1915});
  const z1=C.zc1-0.05,z0=-F.wb/2-0.7,by=Math.max(F.yf,F.rR*2+0.06),wb0=0.82,wt0=1.04,h=0.78,yb=by+0.08,yt=yb+h,n=hi?3:1;
  [-1,1].forEach(sd=>B(sd*0.42-0.05,F.yf-0.05,z0+0.1,sd*0.42+0.05,by,z1-0.1,K.chassis,'paint'));
  // подрамник и шарниры опрокидывания на корме
  mRBox(M,-0.7,by,z0+0.1,0.7,by+0.08,z1-0.15,0.01,K.chassis,'paint');
  if(hi)[-1,1].forEach(sd=>{mRBox(M,sd*0.7-0.05,by+0.08,z0-0.02,sd*0.7+0.05,by+0.2,z0+0.22,0.012,iron,'metal');mLathe(M,[sd*0.7,by+0.17,z0+0.04],'x',[[0.04,-0.07],[0.04,0.07]],10,'#8a8f96','metal',{two:true});});
  const sec=(z,k)=>({z,p:rsec(wb0,wt0,yb,yt,0.05,0.012,n,'u')});
  const A=sec(z1),Bk=sec(z0);const shell=mLoft2(M,[A,Bk],bc,'paint');mCap(M,A,bc,'paint',1);
  // внутри — вытертая сталь, днище
  if(hi){const ins=z=>({z,p:rsec(wb0-0.035,wt0-0.035,yb+0.04,yt-0.02,0.05,0.012,n,'u')});mLoft2(M,[ins(z1-0.035),ins(z0+0.02)],shade(bc,-0.38),'paint',{inv:true});}
  // продольные и поперечные рёбра жёсткости, борта усилены полосами, заклёпки
  const dots=[];
  if(hi){const nr=6;for(let k=0;k<nr;k++){const z=z1-0.18-(z1-z0-0.36)*k/(nr-1);[-1,1].forEach(sd=>{mRBox(M,sd*(wb0+(wt0-wb0)*0.5)-0.03+sd*0.004,yb+0.04,z-0.035,sd*(wb0+(wt0-wb0)*0.5)+0.03+sd*0.012,yt-0.02,z+0.035,0.008,dkc,'paint');
        for(let q=0;q<7;q++){const yy=yb+0.08+(h-0.16)*q/6,xx=sd*(wb0+(wt0-wb0)*(yy-yb)/h+0.016);dots.push([xx,yy,z-0.02],[xx,yy,z+0.02]);}});}
    [-1,1].forEach(sd=>{mTube(M,[[sd*(wt0+0.006),yt-0.01,z1-0.05],[sd*(wt0+0.006),yt-0.01,z0+0.05]],0.022,6,dkc,'paint');mTube(M,[[sd*(wb0+0.02),yb+0.06,z1-0.05],[sd*(wb0+0.02),yb+0.06,z0+0.05]],0.016,5,dkc,'paint');
      for(let q=0;q<28;q++){const z=z1-0.15-(z1-z0-0.3)*q/27;dots.push([sd*(wt0+0.01),yt-0.045,z]);}});
    sp10Dots(shell,dots,0.011,'#5a5e64');}
  // задний борт: на верхних петлях, с цепями-ограничителями и запорами
  const gate=mFace(M,[[-wb0,yb+0.04,z0-0.02],[wb0,yb+0.04,z0-0.02],[wt0,yt,z0-0.05],[-wt0,yt,z0-0.05]],bc,'paint',[0,yb+0.4,z0+1],true);
  if(hi){const dc=[];for(let k=1;k<4;k++){const f=k/4;dc.push({a:[-wb0-(wt0-wb0)*0,yb+0.04+h*f,z0-0.052],b:[wb0,yb+0.04+h*f,z0-0.052],w:0.012,c:dkc});}gate.deco=dc;
    [-1,1].forEach(sd=>{mLathe(M,[sd*(wt0-0.1),yt-0.02,z0-0.06],'x',[[0.035,-0.06],[0.035,0.06]],8,iron,'metal',{two:true});tube([[sd*(wt0-0.08),yt-0.05,z0-0.07],[sd*(wt0-0.1),yt-0.16,z0-0.14],[sd*(wt0+0.01),yt-0.26,z0-0.02]],0.007,3,iron,'metal');
      mLathe(M,[sd*(wb0-0.06),yb+0.1,z0-0.06],'z',[[0.02,0],[0.02,-0.05]],6,'#8a8f96','metal');mRBox(M,sd*(wb0-0.14),yb+0.06,z0-0.07,sd*(wb0+0.0),yb+0.14,z0-0.03,0.008,iron,'metal');});}
  // козырёк над кабиной: изогнутый лист на кронштейнах с отбортовкой
  {const a=[wt0,yt,z1],d=[F.cw+0.22,C.yRc+0.14,C.zc0-0.1],R=[];for(let k=0;k<=(hi?8:3);k++){const t=k/(hi?8:3),e=t*t*(3-2*t),px=(a[0]+(d[0]-a[0])*t),py=a[1]+(d[1]-a[1])*e+0.0,pz=a[2]+(d[2]-a[2])*t;R.push([[-px,py,pz],[0,py+0.03,pz],[px,py,pz]]);}
    mGrid(M,R,shade(bc,-0.1),'paint',{ref:()=>[0,yt-0.5,z1-0.4],two:true});
    if(hi){[-1,1].forEach(sd=>{const P=[];for(let k=0;k<=8;k++){const t=k/8,e=t*t*(3-2*t);P.push([sd*(a[0]+(d[0]-a[0])*t),a[1]+(d[1]-a[1])*e,a[2]+(d[2]-a[2])*t]);}mTube(M,P,0.016,5,dkc,'paint');});
      mTube(M,[[-d[0],d[1],d[2]],[d[0],d[1]+0.03,d[2]]],0.016,5,dkc,'paint');[-0.33,0.33].forEach(k=>tube([[wt0*k,yt+0.01,z1],[(F.cw+0.2)*k,C.yRc+0.14,C.zc0-0.1]],0.02,dkc,'paint',4));}}
  // гидроподъёмник: цилиндр и шток под передней частью кузова, поперечная балка
  if(hi){mTube(M,[[0,by+0.1,z1-0.75],[0,by+0.62,z1-0.32]],0.06,10,'#5a5e64','metal',{caps:1});mTube(M,[[0,by+0.4,z1-0.5],[0,yb+0.02,z1-0.28]],0.038,8,'#d6d9dd','chrome');
    mLathe(M,[0,by+0.08,z1-0.78],'x',[[0.05,-0.12],[0.05,0.12]],8,iron,'metal',{two:true});mRBox(M,-0.55,yb-0.02,z1-0.36,0.55,yb+0.03,z1-0.24,0.01,dkc,'paint');}
  else tube([[0,F.yf-0.05,z1-0.35],[0,yb,z1-0.3]],0.07,'#9ea3aa','chrome',4);
  // задние крылья-щитки и буфер
  X.tailLamp(0.7,F.yf+0.25,z0-0.03);if(S.num)X.plate([0,by+0.2,z0-0.07],[0,0,-1],[1,0,0],0.3,0.22);
  M.eyeDown=1.0;M.exh=[[0.42,0.26,z0-0.12]];return {len:[z0-0.08,F.zr+0.12],track:F.t+0.34};};

/* ---------- стальное колесо трактора: обод с косыми грунтозацепами и закраинами, заклёпки, спицы, ступица; ободное зубчатое кольцо у ведущих ---------- */
function sp10Steel(X,cx,r,cz,w,steer,o){o=o||{};const {M,hi}=X,side=cx>=0?1:-1,seg=hi?32:10,c=[cx,r,cz],col=o.col||'#8a2a22',rim=o.rim||'#55585d',iron='#3a3b3e';
  M.wheels.push([cx,r,cz,steer?-r:r]);MTAG.w=M.wheels.length;
  const band=mLathe(M,c,'x',[[r,-w/2],[r,w/2]],seg,rim,'metal',{two:true});
  const fl=[];[-1,1].forEach(sd=>fl.push(...mLathe(M,[cx+sd*w/2,r,cz],'x',hi?[[r-0.055,0],[r-0.045,sd*0.006],[r+0.012,sd*0.006],[r+0.012,0]]:[[r-0.05,0],[r+0.012,0]],seg,shade(rim,-0.15),'metal',{two:true})));
  if(hi){const nl=o.lugs?Math.round(r*34):o.rib?10:0;
    for(let k=0;k<nl;k++){const a=k/nl*Math.PI*2,da=o.rib?0.0:0.11,P=[[-w/2+0.012,a-da],[0,a],[w/2-0.012,a-da]].map(([x,aa])=>[cx+x,r+Math.sin(aa)*(r+0.02),cz+Math.cos(aa)*(r+0.02)]);mTube(M,P,o.rib?0.012:0.02,4,'#2a2b2e','metal');}
    // заклёпки по закраинам
    [-1,1].forEach(sd=>{const dots=[];const nd=Math.round(r*40);for(let k=0;k<nd;k++){const a=k/nd*Math.PI*2,rr=r-0.025;dots.push([cx+sd*(w/2+0.007),r+Math.sin(a)*rr,cz+Math.cos(a)*rr]);}sp10Dots(fl,dots,0.012,'#8a8f96');});}
  // ступица и спицы в два ряда, с втулкой и колпаком
  if(hi){mLathe(M,c,'x',[[0,-0.12],[0.08,-0.1],[0.095,-0.06],[0.095,0.06],[0.08,0.1],[0,0.12]],14,iron,'metal');mLathe(M,[cx+side*0.1,r,cz],'x',[[0.06,0],[0.05,side*0.03],[0,side*0.04]],10,'#c9a24a','metal');}else mLathe(M,c,'x',[[0.095,-0.1],[0.095,0.1]],6,iron,'metal',{two:true});
  const ns=o.spokes||(hi?10:6);for(let k=0;k<ns;k++){const a=k/ns*Math.PI*2,sn=Math.sin(a),cs=Math.cos(a),off=(k%2?1:-1)*w*0.26;
    mTube(M,hi?[[cx+off*0.3,r+sn*0.09,cz+cs*0.09],[cx+off*0.6,r+sn*(r*0.5),cz+cs*(r*0.5)],[cx+off,r+sn*(r-0.04),cz+cs*(r-0.04)]]:[[cx,r+sn*0.09,cz+cs*0.09],[cx+off,r+sn*(r-0.04),cz+cs*(r-0.04)]],hi?[0.022,0.018,0.014]:0.018,hi?5:3,col,'paint');}
  if(hi)mLathe(M,c,'x',[[r*0.62,-w*0.12],[r*0.62+0.02,-w*0.12],[r*0.62+0.02,w*0.12],[r*0.62,w*0.12]],hi?24:8,shade(col,-0.2),'paint',{two:true});
  if(o.gear&&hi)sp10Gear(M,cx-side*(w/2-0.03),r,cz,r*0.8,0.04,iron);
  MTAG.w=0;}
// зубчатое кольцо: диск с зубьями-«клиньями» по окружности (венец ведущего колеса)
function sp10Gear(M,cx,cy,cz,R,w,col){const n=Math.round(R*60),seg=n*2;mLathe(M,[cx,cy,cz],'x',[[R,-w/2],[R,w/2]],seg,col,'metal',{two:true});
  for(let k=0;k<n;k++){const a=(k+0.5)/n*Math.PI*2;mTube(M,[[cx,cy+Math.sin(a)*R,cz+Math.cos(a)*R],[cx,cy+Math.sin(a)*(R+0.03),cz+Math.cos(a)*(R+0.03)]],0.014,3,col,'metal');}}

/* ---------- колёсный трактор (b24): до 1914 года — клёпаная рама, огромные ведущие колёса, мотор с башней-радиатором; позже — малый безрамный ---------- */
SP10.tractor=X=>{const {M,S,K,hi,y,col,B,tube}=X,n=hi?3:1,iron='#4a4d52',trC=(()=>{try{const kit=crewKit51(S,false);return kit.bib||shade(kit.coat||'#4a4038',-0.3);}catch(_){return '#3a3a42';}})(),dk=shade(col,-0.35),V=b81Var(S),vs=(i,a,b2)=>V?V.span(i,a,b2):1;
  if(y<1915){const rR=0.86*vs(0,0.92,1.1),wR=0.42*vs(1,0.85,1.2),rF=0.5*vs(2,0.92,1.1),wF=0.16*vs(3,0.85,1.3),zR=-1.15,zF=1.35*vs(4,0.95,1.08),tR=1.75*vs(5,0.94,1.06),tF=1.25*vs(6,0.94,1.08),yf=0.86;
    [-1,1].forEach(sd=>{sp10Steel(X,sd*tR/2,rR,zR,wR,false,{lugs:1,col,spokes:hi?12:5,gear:1});sp10Steel(X,sd*tF/2,rF,zF,wF,true,{rib:1,col,spokes:hi?8:4});
      // рама-швеллер: клёпаная, с полками; кронштейны, листовая рессора передней оси
      const rl=mRBox(M,sd*0.42-0.05,yf-0.16,zR-0.5,sd*0.42+0.05,yf,zF+0.35,0.012,iron,'paint');if(hi){const dots=[];for(let k=0;k<22;k++)dots.push([sd*0.42+sd*0.052,yf-0.08,zR-0.45+(zF+0.3-zR+0.45)*k/21]);sp10Dots(rl,dots,0.012,'#7a7e84');}
      });
    tube([[-tR/2,rR,zR],[tR/2,rR,zR]],0.06,iron,'paint',hi?8:4);tube([[-tF/2,rF,zF],[tF/2,rF,zF]],0.045,iron,'paint',hi?8:4);B(-0.06,rF,zF-0.06,0.06,yf-0.1,zF+0.06,iron,'paint');
    // поперечина-рессора передней оси: пакет листов поперёк
    if(hi)for(let i=0;i<4;i++){const L=(tF*0.5)*(1-i*0.14),P=[];for(let j=0;j<=6;j++){const u=j/6*2-1;P.push([u*L,rF+0.2-0.05*u*u-i*0.012,zF-0.0]);}mTube(M,P,0.014,4,iron,'metal');}
    // мотор: гладкий кожух по сечениям с жалюзи, на верхней грани — головки цилиндров и свечи
    const P=(z,w,yb,yt,rt)=>({z,p:rsec(w,w*0.96,yb,yt,0.02,rt,n,'o')}),E=[P(1.02,0.4,yf,yf+0.7,0.14),P(0.95,0.46,yf,yf+0.78,0.16),P(-0.2,0.47,yf,yf+0.8,0.16),P(-0.3,0.45,yf,yf+0.74,0.14)];
    const eng=mLoft2(M,E,col,'paint',{wrap:true});mCap(M,E[0],col,'paint',1);mCap(M,E[3],col,'paint',-1);
    if(hi){[-1,1].forEach(sd=>{for(let k=0;k<6;k++){const z=-0.1+k*0.17;tube([[sd*0.475,yf+0.14,z],[sd*0.475,yf+0.66,z]],0.012,dk,'paint',3);}
        const dots=[];for(let k=0;k<14;k++)dots.push([sd*0.47,yf+0.08,-0.28+k*0.095],[sd*0.47,yf+0.7,-0.2+k*0.08]);sp10Dots(eng,dots,0.012,'#6a6e74');});
      [0.25,0.55,0.85].forEach(z=>{mLathe(M,[0,yf+0.8,z],'y',[[0.1,0],[0.11,0.03],[0.09,0.06],[0.0,0.065]],10,iron,'metal');mLathe(M,[0.0,yf+0.86,z],'y',[[0.012,0],[0.012,0.05]],6,'#d6d9dd','chrome');});}
    // радиатор-башня: высокий клёпаный кожух с латунной горловиной и жалюзи спереди; выхлопная труба с колпаком
    const rh=vs(7,0.8,1.2),Rr=[P(1.62,0.34,yf,yf+1.28*rh,0.08),P(1.55,0.37,yf,yf+1.33*rh,0.1),P(1.02,0.38,yf,yf+1.33*rh,0.1),P(0.98,0.36,yf,yf+1.28*rh,0.08)];
    const tw=mLoft2(M,Rr,shade(col,-0.12),'paint',{wrap:true});mCap(M,Rr[0],shade(col,-0.12),'paint',1);mCap(M,Rr[3],shade(col,-0.12),'paint',-1);
    if(hi){for(let k=0;k<12;k++)B(-0.28,yf+0.1+k*0.095,1.625,0.28,yf+0.14+k*0.095,1.65,shade(col,-0.45),'paint');
      const dots=[];[-1,1].forEach(sd=>{for(let k=0;k<18;k++)dots.push([sd*0.377,yf+0.08+k*0.07,1.4],[sd*0.377,yf+0.08+k*0.07,1.1]);});sp10Dots(tw,dots,0.012,'#6a6e74');
      mLathe(M,[0,yf+1.33*rh,1.3],'y',[[0.1,0],[0.11,0.025],[0.09,0.05],[0.0,0.055]],12,K.bright,K.brightMat);}
    mLathe(M,[0.0,yf+1.33*rh,1.3],'y',[[0.13,0],[0.12,0.6],[0.17,0.66],[0.17,0.7],[0,0.7]],hi?14:6,'#2a2b2e','paint');
    // маховик с закраиной и спицами слева; приводной шкив справа
    const pyf=yf+0.3,pzf=0.2;M.wheels.push([-0.62,pyf,pzf,0.46]);MTAG.w=M.wheels.length;
    mLathe(M,[-0.62,pyf,pzf],'x',[[0.46,-0.06],[0.46,0.06]],hi?24:10,iron,'metal',{two:true});if(hi)[-1,1].forEach(sd=>mLathe(M,[-0.62+sd*0.06,pyf,pzf],'x',[[0.4,0],[0.46,0],[0.46,sd*0.014]],24,'#2a2b2e','metal',{two:true}));
    if(hi)for(let k=0;k<6;k++){const a=k/6*Math.PI*2;mTube(M,[[-0.67,pyf+Math.sin(a)*0.07,pzf+Math.cos(a)*0.07],[-0.65,pyf+Math.sin(a)*0.42,pzf+Math.cos(a)*0.42]],[0.03,0.024],5,shade(col,-0.2),'paint');}
    if(hi)mLathe(M,[-0.69,pyf,pzf],'x',[[0.1,0],[0.08,-0.03],[0.0,-0.04]],12,'#c9a24a','metal',{two:true});MTAG.w=0;
    if(hi){mLathe(M,[0.7,pyf,pzf],'x',[[0.24,-0.06],[0.24,0.06]],20,iron,'metal',{two:true});mLathe(M,[0.7,pyf,pzf],'x',[[0.06,0.06],[0.05,0.14]],8,iron,'metal');}
    // топливный бак и бачок-маслёнка
    if(hi)mLathe(M,[0,yf+0.86,-0.45],'x',[[0,-0.4],[0.13,-0.37],[0.15,-0.3],[0.15,0.3],[0.13,0.37],[0,0.4]],hi?14:7,shade(col,-0.2),'paint');
    // площадка, сиденье на рессоре, руль с червячной передачей, рычаги, навес на стойках
    const sy=yf+0.62,sz=zR+0.1;mRBox(M,-0.62,yf,zR-0.6,0.62,yf+0.05,-0.3,0.02,'#6a4a2c','wood');if(hi){const dc=[];for(let k=1;k<10;k++){const xx=-0.62+1.24*k/10;dc.push({a:[xx,yf+0.052,zR-0.56],b:[xx,yf+0.052,-0.34],w:0.01,c:'#4a3320'});}mFace(M,[[-0.6,yf+0.052,zR-0.58],[0.6,yf+0.052,zR-0.58],[0.6,yf+0.052,-0.32],[-0.6,yf+0.052,-0.32]],'#7a5a38','wood',[0,yf,0],false,dc);}
    sp10Seat(X,0.18,sy,sz,{w:0.22});
    X.steer(0.18,sy+0.52,zR+0.62,0.21,0.5);X.drvF(0.18,sy+0.05,sz,zR+0.56,sy+0.52);wkLegs(X,0.18,sy+0.05,sz,zR+0.62,yf+0.05,trC);X.eyeAt(0.18,sy+0.05,sz);M.eye=[0.18,sy+0.82,sz+0.12];M.eyeDown=0.9;
    if(hi){sp10Lever(X,0.5,yf+0.05,zR+0.2,0.5,0.2,'#8a1c14',1);sp10Lever(X,0.56,yf+0.05,zR+0.2,0.44,-0.1,'#1c1c1e',1);sp10Lever(X,-0.45,yf+0.05,zR+0.2,0.46,0.15,'#1c1c1e',0);
      tube([[0.18,yf+0.05,zR+0.62],[0.18,sy+0.4,zR+0.62]],0.02,iron,'metal',5);}
    [-1,1].forEach(sd=>mSweep(M,sd*(tR/2-0.0),arcPath(rR,zR,rR+0.1,Math.PI*0.2,Math.PI*0.96,hi?10:5),wR+0.1,0.03,dk,[rR,zR],{skirt:0.02}));
    const yc=yf+1.95;[[zR-0.5],[0.95]].forEach(([z])=>[-1,1].forEach(sd=>tube([[sd*0.55,yf+0.02,z],[sd*0.62,yc,z]],0.025,iron,'paint',4)));
    if(hi){mRBox(M,-0.75,yc,zR-0.7,0.75,yc+0.05,1.15,0.03,K.canvas,'cloth');for(let k=0;k<8;k++)mTube(M,[[-0.75,yc+0.052,zR-0.7+k*(1.85/7)],[0.75,yc+0.052,zR-0.7+k*(1.85/7)]],0.006,3,'#1e1c18','cloth');}else mRBox(M,-0.75,yc,zR-0.7,0.75,yc+0.06,1.15,0.03,K.canvas,'cloth');
    M.exh=[[0,yf+2.05,1.3]];return {len:[zR-rR-0.05,zF+rF+0.05],track:tR+wR};}
  // с 1915 года: безрамный трактор — мотор и мост одним корпусом, капот-бак, сиденье на рессоре между крыльями
  const rR=0.62,wR=0.3,rF=0.36,wF=0.12,zR=-0.78,zF=0.86,tR=1.32,tF=1.02;
  [-1,1].forEach(sd=>{sp10Steel(X,sd*tR/2,rR,zR,wR,false,{lugs:1,col:'#8a2a22',spokes:hi?10:6,gear:1});sp10Steel(X,sd*tF/2,rF,zF,wF,true,{rib:1,col:'#8a2a22',spokes:hi?8:5});
    mSweep(M,sd*tR/2,arcPath(rR,zR,rR+0.09,Math.PI*0.18,Math.PI*0.98,hi?10:5),wR+0.08,0.02,col,[rR,zR],{skirt:0.02});});
  tube([[-tR/2,rR,zR],[tR/2,rR,zR]],0.09,iron,'paint',hi?8:4);tube([[-tF/2,rF,zF],[tF/2,rF,zF]],0.035,iron,'paint',hi?6:4);B(-0.05,rF-0.02,zF-0.05,0.05,0.5,zF+0.05,iron,'paint');
  const Pq=(z,w,yb,yt,rt)=>({z,p:rsec(w,w*0.94,yb,yt,0.02,rt,n,'o')}),Tk=[Pq(0.7,0.24,0.92,1.24,0.1),Pq(0.6,0.26,0.92,1.27,0.12),Pq(-0.1,0.26,0.92,1.27,0.12),Pq(-0.18,0.24,0.92,1.24,0.1)];
  mRBox(M,-0.2,0.42,zR-0.2,0.2,0.92,0.72,0.05,iron,'paint');mRBox(M,-0.27,0.4,zR-0.28,0.27,0.84,zR+0.28,0.08,iron,'paint');
  const hd=mLoft2(M,Tk,col,'paint',{wrap:true});mCap(M,Tk[0],col,'paint',1);mCap(M,Tk[3],col,'paint',-1);
  X.radiator(0.76,0.26,0.5,1.28,'vert',{});tube([[0.21,1.1,0.25],[0.24,1.2,0.25],[0.24,1.72,0.25]],0.03,'#2a2b2e','paint',hi?6:4);
  if(hi){mLathe(M,[-0.22,1.0,0.1],'x',[[0,-0.1],[0.07,-0.08],[0.07,0.08],[0,0.1]],8,'#2a2b2e','paint');B(-0.05,0.3,zR-0.75,0.05,0.36,zR-0.2,iron,'paint');
    for(let k=0;k<6;k++)[-1,1].forEach(sd=>tube([[sd*0.262,1.02,-0.05+k*0.1],[sd*0.262,1.2,-0.05+k*0.1]],0.007,shade(col,-0.4),'paint',3));
    sp10Dots(hd,[...Array(8)].flatMap((_,k)=>[[0.263,1.05,0.55-k*0.08],[-0.263,1.05,0.55-k*0.08]]),0.011,'#6a6e74');}
  const sy=1.02,sz=zR-0.32;tube([[0,0.84,zR-0.05],[0,0.92,zR-0.2],[0,sy-0.17,sz]],0.035,iron,'paint',4);sp10Seat(X,0,sy,sz,{w:0.22});
  X.steer(0,sy+0.4,sz+0.5,0.2,0.75);X.drvF(0,sy+0.04,sz,sz+0.44,sy+0.4);wkLegs(X,0,sy+0.04,sz,zR+0.28,0.58,trC);X.eyeAt(0,sy+0.04,sz);
  if(hi){sp10Lever(X,0.32,0.95,sz+0.2,0.42,0.2,'#8a1c14',1);sp10Lever(X,-0.34,0.95,sz+0.2,0.4,-0.1,'#1c1c1e',1);}
  M.exh=[[0.24,1.74,0.25]];return {len:[zR-rR-0.05,zF+rF+0.12],track:tR+wR};};

/* ---------- гусеница: лента звеньев с башмаками и рифлёными шпорами, борта, направляющие гребни; контур — wkLoop ---------- */
function sp10Track(X,x,w,loop,o){o=o||{};const {M,hi}=X,col=o.col||'#3a3b3e',L=(hi?loop:loop.filter((p,i)=>i%3===0)).map(p=>[p[0],p[1]+(hi?0.036:0)]),N=L.length,cz=L.reduce((a,p)=>a+p[0],0)/N,cy=L.reduce((a,p)=>a+p[1],0)/N,th=o.th||0.05,sh=hi?0.014:0;
  const nrm=i=>{const a=L[(i+N-1)%N],b=L[(i+1)%N],dz=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dz,dy)||1;return [dy/l,-dz/l];};
  const A=[],Bq=[],P=[];
  for(let i=0;i<N;i++){const p=L[i],q=L[(i+1)%N],n=nrm(i),n1=nrm((i+1)%N);
    if(hi){[[0,0,0],[0.14,sh,0],[0.86,sh,1]].forEach(([t,h,k])=>{const z=p[0]+(q[0]-p[0])*t,yy=p[1]+(q[1]-p[1])*t,nn=k?n1:n;const z2=z+nn[0]*h,y2=yy+nn[1]*h;A.push([x-w/2,y2,z2]);Bq.push([x+w/2,y2,z2]);});}
    else{A.push([x-w/2,p[1],p[0]]);Bq.push([x+w/2,p[1],p[0]]);}}
  mGrid(M,[A,Bq],col,'metal',{wrap:true,ref:()=>[x,cy,cz],two:true});
  // шпоры на башмаках — поперечные рифли
  if(hi)for(let i=0;i<N;i++){const p=L[i],q=L[(i+1)%N],n=nrm(i),t=0.5,z=p[0]+(q[0]-p[0])*t+n[0]*(sh+0.008),yy=p[1]+(q[1]-p[1])*t+n[1]*(sh+0.008);mTube(M,[[x-w/2+0.02,yy,z],[x+w/2-0.02,yy,z]],0.013,4,shade(col,-0.25),'metal');}
  const In=L.map(p=>{const dz=p[0]-cz,dy=p[1]-cy,d=Math.hypot(dz,dy)||1;return [p[0]-dz/d*th,p[1]-dy/d*th];});
  [-1,1].forEach(sd=>{const xx=x+sd*w/2;mGrid(M,[L.map(p=>[xx,p[1],p[0]]),In.map(p=>[xx,p[1],p[0]])],shade(col,-0.2),'metal',{wrap:true,ref:()=>[xx-sd,cy,cz],two:true});});
  if(hi)mGrid(M,[In.map(p=>[x-w/2,p[1],p[0]]),In.map(p=>[x+w/2,p[1],p[0]])],shade(col,-0.4),'metal',{wrap:true,ref:()=>[x,cy,cz],inv:true,two:true});
  // направляющие гребни по внутренней стороне
  if(hi)for(let i=0;i<N;i+=2){const p=In[i],q=In[(i+1)%N],c=[(p[0]+q[0])/2,(p[1]+q[1])/2],dz=c[0]-cz,dy=c[1]-cy,d=Math.hypot(dz,dy)||1;mBox(M,x-0.02,c[1]-dy/d*0.05-0.02,c[0]-dz/d*0.05-0.02,x+0.02,c[1]-dy/d*0.05+0.02,c[0]-dz/d*0.05+0.02,shade(col,-0.35),'metal');}
  return {L,In,cz,cy};}
// каток: стальной диск с резиновым ободом и болтами ступицы (стоит на месте)
function sp10Roller(X,cx,cy,cz,r,w,col,o){o=o||{};const {M,hi}=X,side=cx>=0?1:-1,seg=hi?16:7;
  if(!hi){mLathe(M,[cx,cy,cz],'x',[[r,-w/2],[r,w/2],[0.001,w/2]],seg,col,'metal',{two:true});return;}
  mLathe(M,[cx,cy,cz],'x',[[r,-w/2],[r,w/2]],seg,o.tyre||'#1c1c1e','tyre',{two:true});
  mLathe(M,[cx,cy,cz],'x',[[r-0.02,-w*0.5],[r*0.3,-w*0.3]],seg,col,'metal',{two:true});
  mLathe(M,[cx,cy,cz],'x',[[r-0.02,w*0.5],[r*0.35,w*0.3],[r*0.25,w*0.46],[0.001,w*0.5]],seg,col,'metal',{two:true});
  if(!o.small)for(let k=0;k<4;k++){const a=k/4*Math.PI*2+0.4;sp10Bolt(M,[cx+side*w*0.5,cy+Math.sin(a)*r*0.5,cz+Math.cos(a)*r*0.5],[side,0,0],0.012,0.012,'#8a8f96');}}
// ведущее колесо-звёздочка или направляющее колесо: тегируется как вращающееся
function sp10Drive(X,cx,cy,cz,r,w,col,teeth){const {M,hi}=X,side=cx>=0?1:-1,seg=hi?24:9;M.wheels.push([cx,cy,cz,r]);MTAG.w=M.wheels.length;
  if(!hi){mLathe(M,[cx,cy,cz],'x',[[r,-w/2],[r,w/2],[0.001,w/2+0.02]],seg,col,'metal',{two:true});MTAG.w=0;return;}
  mLathe(M,[cx,cy,cz],'x',[[r,-w/2],[r,w/2]],seg,col,'metal',{two:true});
  [-1,1].forEach(sd=>mLathe(M,[cx+sd*w/2,cy,cz],'x',[[r+0.02,0],[r+0.02,sd*0.014],[r*0.3,sd*0.02],[0.001,sd*0.05]],seg,shade(col,0.08),'paint',{two:true}));
  if(hi){for(let k=0;k<teeth;k++){const a=(k+0.5)/teeth*Math.PI*2;[-1,1].forEach(sd=>mTube(M,[[cx+sd*(w/2-0.03),cy+Math.sin(a)*r,cz+Math.cos(a)*r],[cx+sd*(w/2-0.03),cy+Math.sin(a)*(r+0.04),cz+Math.cos(a)*(r+0.04)]],0.017,3,col,'metal'));}
    for(let k=0;k<6;k++){const a=k/6*Math.PI*2;sp10Bolt(M,[cx+side*(w/2+0.022),cy+Math.sin(a)*r*0.55,cz+Math.cos(a)*r*0.55],[side,0,0],0.015,0.012,'#8a8f96');}}
  MTAG.w=0;}

/* ---------- гусеничный трактор (b25, 1908): две гусеницы с катками, кожух мотора, сиденье на рессоре, рычаги; до 1917 года — рулевое колесо впереди на длинной раме ---------- */
SP10.crawler=X=>{const {M,S,K,hi,y,col,B,tube}=X,n=hi?3:1,iron='#4a4d52',dk=shade(col,-0.35),early=y<1917,xT=0.74,wT=0.34,loop=wkLoop(1.05,0.32,0.3,-1.05,0.36,0.34,-0.95,0.95,0.11);
  const trC=(()=>{try{const kit=crewKit51(S,false);return kit.bib||shade(kit.coat||'#4a4038',-0.3);}catch(_){return '#3a3a42';}})();
  [-1,1].forEach(sd=>{sp10Track(X,sd*xT,wT,loop,{});sp10Drive(X,sd*xT,0.36,-1.05,0.3,wT*0.5,iron,10);sp10Drive(X,sd*xT,0.32,1.05,0.26,wT*0.5,iron,0);
    const rl=hi?[-0.7,-0.25,0.2,0.65]:[-0.4,0.3];rl.forEach(z=>sp10Roller(X,sd*(xT-0.02),0.2,z,0.12,wT*0.7,'#5a5e64'));if(hi)[-0.3,0.35].forEach(z=>sp10Roller(X,sd*(xT-0.02),0.5,z,0.06,wT*0.5,'#5a5e64',{small:1}));
    // рама тележки: балка с заклёпками
    const bm=mRBox(M,sd*(xT-wT*0.34)-0.02,0.1,-0.95,sd*(xT-wT*0.34)+0.02,0.3,0.95,0.01,'#232427','paint');});
  const fr=mRBox(M,-0.56,0.34,-1.2,0.56,0.6,1.15,0.02,'#232427','paint');
  // кожух мотора по сечениям: гладкий, с жалюзи по бокам и заклёпками по низу
  const P=(z,w,yt,rt)=>({z,p:rsec(w,w,0.6,yt,0.02,rt,n,'o')}),T=[P(1.28,0.33,1.26,0.1),P(1.2,0.35,1.3,0.12),P(0.15,0.35,1.3,0.12),P(0.1,0.33,1.26,0.1)];
  const cow=mLoft2(M,T,col,'paint',{wrap:true});mCap(M,T[0],col,'paint',1);mCap(M,T[3],col,'paint',-1);
  if(hi){for(let k=0;k<7;k++)[-1,1].forEach(sd=>mBox(M,sd*0.352-0.006,0.78,0.25+k*0.125,sd*0.352+0.006,1.14,0.25+k*0.125+0.07,shade(col,-0.5),'paint'));
    const dots=[];[-1,1].forEach(sd=>{for(let k=0;k<16;k++)dots.push([sd*0.351,0.68,0.2+k*0.07]);});sp10Dots(cow,dots,0.012,'#6a6e74');
    // люк заливной горловины и трубка выхлопа
    mLathe(M,[0,1.3,0.9],'y',[[0.07,0],[0.075,0.03],[0.06,0.05],[0,0.055]],10,K.bright,K.brightMat);}
  X.radiator(1.33,0.31,0.62,1.3,'vert',{});
  // бак за мотором и выхлопная труба
  if(hi)mLathe(M,[0,0.86,-0.12],'x',[[0,-0.5],[0.15,-0.46],[0.17,-0.4],[0.17,0.4],[0.15,0.46],[0,0.5]],14,col,'paint');
  mLathe(M,[0.3,1.25,0.5],'y',[[0.04,0],[0.04,1.0],[0.06,1.04],[0.0,1.06]],hi?8:5,'#2a2b2e','paint');
  // площадка оператора, сиденье на рессоре, рычаги фрикционов с секторами
  mRBox(M,-0.6,0.6,-1.2,0.6,0.66,0.0,0.015,'#6a4a2c','wood');if(hi){const dc=[];for(let k=1;k<10;k++){const xx=-0.6+1.2*k/10;dc.push({a:[xx,0.662,-1.18],b:[xx,0.662,-0.02],w:0.01,c:'#4a3320'});}mFace(M,[[-0.58,0.662,-1.18],[0.58,0.662,-1.18],[0.58,0.662,-0.02],[-0.58,0.662,-0.02]],'#7a5a38','wood',[0,0.6,0],false,dc);}
  sp10Seat(X,0,1.02+0.0,-0.55,{w:0.23});
  if(early){X.steer(0.22,1.5,-0.02,0.2,0.7);X.drvF(0.22,1.0,-0.55,-0.1,1.5);}else{[-1,1].forEach(sd=>sp10Lever(X,0.22+sd*0.12,0.66,-0.12,0.62,0.12,'#1c1c1e',1));X.drvF(0.22,1.0,-0.55,-0.16,1.3);}
  if(hi&&early){sp10Lever(X,-0.32,0.66,-0.15,0.5,0.1,'#8a1c14',1);sp10Lever(X,-0.42,0.66,-0.15,0.46,-0.1,'#1c1c1e',1);}
  wkLegs(X,0.22,1.0,-0.55,-0.1,0.66,trC);X.eyeAt(0.22,1.0,-0.55);
  // навес на стойках с холщовой крышей
  const yc=2.02;[[1.12],[-1.12]].forEach(([z])=>[-1,1].forEach(sd=>tube([[sd*0.55,0.6,z],[sd*0.66,yc,z]],0.024,iron,'paint',4)));
  {const R=[];for(let k=0;k<=6;k++){const u=k/6*2-1;R.push([[u*0.8,yc+0.1*(1-u*u),-1.35],[u*0.8,yc+0.1*(1-u*u),1.4]]);}mGrid(M,R,K.canvas,'cloth',{ref:()=>[0,0,0],two:true});
    if(hi){for(let k=0;k<=6;k++){const u=k/6*2-1;mTube(M,[[u*0.8,yc+0.1*(1-u*u)+0.004,-1.35],[u*0.8,yc+0.1*(1-u*u)+0.004,1.4]],0.006,3,'#1e1c18','cloth');}[-1.35,1.4].forEach(z=>mTube(M,[[-0.8,yc,z],[0,yc+0.1,z],[0.8,yc,z]],0.01,4,iron,'metal'));}}
  let zf=1.45;
  if(early){const zw=2.55,rw=0.4;tube([[0,0.72,1.2],[0,0.95,1.9],[0,1.0,zw]],0.05,iron,'paint',hi?6:4);[-1,1].forEach(sd=>tube([[sd*0.2,1.0,zw],[sd*0.2,rw,zw]],0.03,iron,'paint',4));tube([[-0.2,1.0,zw],[0.2,1.0,zw]],0.03,iron,'paint',4);
    sp10Steel(X,0.0001,rw,zw,0.3,true,{rib:1,col:shade(col,-0.1),spokes:hi?8:5});zf=zw+rw;
    // цепь рулевого привода от колонки к вилке
    if(hi)tube([[0.2,1.3,-0.02],[0.2,1.18,0.8],[0.2,1.04,2.4]],0.007,'#2a2b2e','metal',3);}
  M.exh=[[0.3,2.27,0.5]];return {len:[-1.45,zf+0.08],track:xT*2+wT};};

/* ---------- бронеавтомобиль (b28, 1905): клёпаные листы по сечениям, жалюзи радиатора, смотровые щели, дверь, башня с пулемётом ---------- */
SP10.armored=X=>{const {M,S,K,hi,y,col,B,tube}=X,wb=3.0,t=1.5,r=0.45,yf=r+0.16,zn=wb/2+0.38,zh=wb/2-0.5,zb=-wb/2-0.45,dk=shade(col,-0.4),pl=shade(col,-0.18),RV='#7a7e84';
  X.setWt(y<1914?'wood':'disc');X.chassis(wb,t,r,r,0.12,{solid:!hi||y<1912,yf,fw:0.4,zEng0:wb/2-0.9,zEng1:wb/2});
  const P=(z,w,yt,tw,yb)=>({z,p:rsec(w,tw===undefined?w*0.93:tw,yb===undefined?yf-0.04:yb,yt,0.01,0.03,1,'o')});
  // капот-кожух: наклонные листы, створки радиатора спереди
  const hood=[P(zn,0.36,yf+0.58),P(zn-0.07,0.4,yf+0.66),P(zh,0.45,yf+0.74)];const hf=mLoft2(M,hood,col,'paint',{wrap:true});mCap(M,hood[0],col,'paint',1);
  // корпус: борта с наклоном внутрь (завал), крыша плоская
  const SB=[[zh,0.72,yf+0.76,0.5],[zh-0.42,0.75,yf+1.34,0.66],[zb+0.3,0.75,yf+1.34,0.66],[zb,0.66,yf+1.14,0.56]],body=SB.map(a=>P(a[0],a[1],a[2],a[3]));
  const bf=mLoft2(M,body,col,'paint',{wrap:true});mCap(M,body[0],col,'paint',1);mCap(M,body[3],col,'paint',-1);
  // ширина борта на высоте yy в сечении z (по прямым листам)
  const wAt=(z,yy)=>{let i=0;while(i<SB.length-2&&z<SB[i+1][0])i++;const a=SB[i],b=SB[i+1],t=Math.min(1,Math.max(0,(a[0]-z)/(a[0]-b[0]))),wb0=a[1]+(b[1]-a[1])*t,wt0=a[3]+(b[3]-a[3])*t,y0=yf-0.04,y1=a[2]+(b[2]-a[2])*t;return wb0+(wt0-wb0)*Math.min(1,Math.max(0,(yy-y0)/(y1-y0)));};
  const hAt=(z,yy)=>{const a=0.36+(0.45-0.36)*(zn-z)/(zn-zh);return a;};
  if(hi){
    // створки радиатора — поперечные жалюзи в раме; болты рамы
    mRBox(M,-0.31,yf+0.03,zn-0.012,0.31,yf+0.55,zn+0.006,0.01,dk,'paint');for(let k=0;k<8;k++)mRBox(M,-0.27,yf+0.07+k*0.058,zn+0.0,0.27,yf+0.105+k*0.058,zn+0.03,0.005,shade(col,-0.3+k*0.02),'paint');
    // заклёпки: по краям капота, по швам корпуса
    const dh=[];[-1,1].forEach(sd=>{for(let k=0;k<10;k++){const z=zn-0.12-(zn-zh-0.2)*k/9,w=0.4+0.05*(zn-z)/(zn-zh);dh.push([sd*w*0.995,yf+0.12,z],[sd*w*0.995,yf+0.56,z]);}});sp10Dots(hf,dh,0.012,RV);
    const db=[];[-1,1].forEach(sd=>{[yf+0.06,yf+0.4,yf+1.22].forEach(yy=>{for(let k=0;k<30;k++){const z=zh-0.03-(zh-zb-0.06)*k/29;db.push([sd*wAt(z,yy),yy,z]);}});
      [zh-0.22,0.4,-0.45,-1.05,zb+0.18].forEach(z=>{for(let q=0;q<10;q++){const yy=yf+0.04+(1.18)*q/9;db.push([sd*wAt(z,yy),yy,z]);}});});
    sp10Dots(bf,db,0.012,RV);
    // крыша: ряд заклёпок и откидной люк
    const dr=[];for(let k=0;k<22;k++){const z=zh-0.2-(zh-zb-0.4)*k/21;dr.push([0.56,yf+1.34,z],[-0.56,yf+1.34,z]);}sp10Dots(bf,dr,0.012,RV);
    // смотровые щели с откидными заслонками, амбразуры с кругами, дверь с петлями и ручкой
    [-0.3,0.3].forEach(x=>{mRBox(M,x-0.15,yf+1.0,zh-0.33,x+0.15,yf+1.09,zh-0.24,0.006,'#0b0b0d','paint');mRBox(M,x-0.17,yf+1.095,zh-0.34,x+0.17,yf+1.125,zh-0.22,0.006,pl,'paint');});
    [-1,1].forEach(sd=>{const zs=[zh-0.78,-0.2,-0.95],xw=z=>sd*wAt(z,yf+1.05);
      [zh-0.78].forEach(z=>{mRBox(M,xw(z)-(sd>0?0.01:0.02),yf+1.02,z-0.14,xw(z)+(sd>0?0.02:0.01),yf+1.08,z+0.14,0.005,'#0b0b0d','paint');});
      [-0.55,-1.1].forEach(z=>{b81Rev(M,[xw(z),yf+0.9,z],[sd,0,0],[[0.06,0],[0.06,0.012],[0.04,0.016],[0.0,0.016]],14,pl,'paint');b81Rev(M,[xw(z)+sd*0.012,yf+0.9,z],[sd,0,0],[[0.026,0],[0.026,0.006]],8,'#0b0b0d','paint');});
      // дверь: рамка из полос, петли, ручка
      const zA=0.15,zB=-0.62,xd=z=>sd*(wAt(z,yf+0.5)+0.006);
      [[yf+0.08],[yf+1.12]].forEach(([yy])=>mTube(M,[[xd(zA),yy,zA],[xd(zB),yy,zB]],0.007,4,dk,'paint'));[zA,zB].forEach(z=>mTube(M,[[xd(z),yf+0.08,z],[xd(z),yf+1.12,z]],0.007,4,dk,'paint'));
      [yf+0.25,yf+0.95].forEach(yy=>mLathe(M,[xd(zA),yy,zA+0.01],'y',[[0.018,-0.04],[0.018,0.04]],6,'#2a2b2e','metal'));
      mTube(M,[[xd(zB)+sd*0.004,yf+0.55,zB+0.1],[xd(zB)+sd*0.03,yf+0.55,zB+0.1],[xd(zB)+sd*0.03,yf+0.7,zB+0.1]],0.007,4,K.bright,K.brightMat);
      // подножка
      mRBox(M,sd*0.82-0.1,yf-0.14,zA-0.7,sd*0.82+0.1,yf-0.11,zB+0.0,0.006,K.dark,'paint');});}
  // башня: вращающаяся, цилиндр с заклёпочными поясами, плоская крыша с люком, пулемёт на станке
  const zt=-0.55,ty=yf+1.34;
  const tw=mLathe(M,[0,ty,zt],'y',[[0.58,0],[0.585,0.02],[0.58,0.44],[0.5,0.5],[0.5,0.52],[0,0.52]],hi?20:8,col,'paint');
  if(hi)mLathe(M,[0,ty-0.01,zt],'y',[[0.62,0],[0.62,0.04],[0.585,0.045],[0.585,0.0]],20,dk,'paint');
  if(hi){const dt=[];[0.1,0.36].forEach(h=>{for(let k=0;k<30;k++){const a=k/30*Math.PI*2;dt.push([Math.cos(a)*0.585,ty+h,zt+Math.sin(a)*0.585]);}});sp10Dots(tw,dt,0.012,RV);
    // люк командира и перископ
    mLathe(M,[-0.14,ty+0.52,zt-0.12],'y',[[0.17,0],[0.17,0.05],[0.14,0.07],[0,0.07]],14,pl,'paint');mRBox(M,0.24,ty+0.52,zt-0.1,0.36,ty+0.62,zt-0.02,0.01,dk,'paint');
    // бойница и станок пулемёта: щит с прорезью, кожух с отверстиями, ствол
    mRBox(M,-0.17,ty+0.14,zt+0.5,0.17,ty+0.42,zt+0.62,0.04,pl,'paint');mRBox(M,-0.04,ty+0.24,zt+0.615,0.04,ty+0.3,zt+0.63,0.004,'#0b0b0d','paint');
    mLathe(M,[0,ty+0.27,zt+0.45],'z',[[0.035,0],[0.045,0.06],[0.045,0.55],[0.033,0.6],[0.02,0.64]],12,'#2a2b2e','metal');for(let k=0;k<7;k++)mLathe(M,[0,ty+0.27,zt+0.66+k*0.05],'z',[[0.048,0],[0.048,0.012]],10,'#1c1c1e','metal',{two:true});
    mLathe(M,[0,ty+0.27,zt+1.2],'z',[[0.012,0],[0.016,0.04],[0.018,0.06]],6,'#1c1c1e','metal');}
  else tube([[0,ty+0.27,zt+0.5],[0,ty+0.27,zt+1.12]],0.045,'#2a2b2e','metal',4);
  // крылья-щитки, фара, фонарь, ручки
  [-1,1].forEach(sd=>{mSweep(M,sd*t/2,arcPath(r,wb/2,r+0.08,-0.2,Math.PI*0.75,hi?10:3),0.3,0.01,col,[r,wb/2],{skirt:0.01});mSweep(M,sd*t/2,arcPath(r,-wb/2,r+0.08,Math.PI*0.25,Math.PI*1.15,hi?10:3),0.3,0.01,col,[r,-wb/2],{skirt:0.01});});
  X.headlamp(0,yf+0.86,zn-0.3,0.11,'drum');if(hi)tube([[0,yf+0.74,zn-0.3],[0,yf+0.66,zn-0.32]],0.02,K.dark,'paint',5);
  if(hi)[-1,1].forEach(sd=>{X.headlamp(sd*0.46,yf+0.54,zn-0.2,0.07,'drum');});
  X.tailLamp(0.5,yf+0.2,zb-0.03);
  // запасное колесо сзади и крюк
  if(hi){mLathe(M,[0,yf+0.5,zb-0.1],'z',[[0.38,0],[0.38,0.12],[0.14,0.12]],20,K.tyre,'tyre');mLathe(M,[0,yf+0.5,zb-0.1],'z',[[0.24,0.12],[0.24,0.13],[0.06,0.16]],14,shade(col,-0.1),'paint');}
  M.exh=[[0.42,0.3,zb-0.1]];M.eye=[-0.14,ty+0.88,zt-0.28];M.eyeDown=0.6;   // из люка командира
  return {len:[zb-0.08,zn+0.1],track:t+0.14};};

/* ---------- лёгкий танк (b29, 1917): высокие гусеницы с большим передним колесом, клёпаный корпус, вращающаяся башня с короткой пушкой, «хвост» ---------- */
SP10.ltank=X=>{const {M,S,K,hi,y,col,B,tube}=X,xT=0.7,wT=0.34,zi=1.5,yi=0.62,ri=0.5,zs=-1.45,ysp=0.42,rs=0.38,loop=wkLoop(zi,yi,ri,zs,ysp,rs,-1.25,1.05,0.115),dk=shade(col,-0.35),pl=shade(col,-0.15),RV='#7a7e84';
  [-1,1].forEach(sd=>{sp10Track(X,sd*xT,wT,loop,{});sp10Drive(X,sd*xT,yi,zi,ri-0.06,wT*0.5,'#8a6a44',0);sp10Drive(X,sd*xT,ysp,zs,rs-0.06,wT*0.5,'#4a4d52',12);
    const rl=hi?[-0.85,-0.45,-0.05,0.35,0.75]:[-0.6,0.2];rl.forEach(z=>sp10Roller(X,sd*(xT-0.02),0.2,z,0.13,wT*0.7,'#5a5e64'));if(hi)[-0.5,0.2].forEach(z=>sp10Roller(X,sd*(xT-0.02),0.78,z,0.07,wT*0.5,'#5a5e64',{small:1}));
    mRBox(M,sd*(xT-wT*0.34)-0.02,0.1,-1.0,sd*(xT-wT*0.34)+0.02,0.3,1.0,0.01,'#232427','paint');});
  const P=(z,w,yb,yt,tw)=>({z,p:rsec(w,tw===undefined?w*0.9:tw,yb,yt,0.01,0.025,1,'o')});
  const Hs=[[1.72,0.4,0.5,0.86],[1.25,0.5,0.34,1.12],[0.85,0.52,0.3,1.46],[-0.25,0.52,0.3,1.46],[-1.0,0.52,0.32,1.3],[-1.75,0.46,0.4,1.0]],H=Hs.map(a=>P(...a));
  const hull=mLoft2(M,H,col,'paint',{wrap:true});mCap(M,H[0],col,'paint',1);mCap(M,H[5],col,'paint',-1);
  const wAt=(z,yy)=>{let i=0;while(i<Hs.length-2&&z<Hs[i+1][0])i++;const a=Hs[i],b=Hs[i+1],t=Math.min(1,Math.max(0,(a[0]-z)/(a[0]-b[0]))),w0=a[1]+(b[1]-a[1])*t,wt=w0*0.9,yb=a[2]+(b[2]-a[2])*t,yt=a[3]+(b[3]-a[3])*t;return w0+(wt-w0)*Math.min(1,Math.max(0,(yy-yb)/(yt-yb)));};
  if(hi){const db=[];[-1,1].forEach(sd=>{[0.5,0.9].forEach(yy=>{for(let k=0;k<24;k++){const z=0.8-(1.0)*k/23*1.6;db.push([sd*wAt(z,yy),yy,z]);}});
      [1.2,0.8,0.0,-0.9,-1.55].forEach(z=>{for(let q=0;q<7;q++){const yy=0.42+q*0.1;db.push([sd*wAt(z,yy),yy,z]);}});});
    for(let k=0;k<10;k++){const x=-0.38+k*0.085,z=1.5;db.push([x,0.5+0.36*0.0+(0.62*(1.72-z)/0.47)*0.0+0.0,z]);}
    sp10Dots(hull,db,0.012,RV);
    // моторная палуба: жалюзи, горловина бака, люк и глушитель сзади; смотровой люк водителя спереди
    for(let k=0;k<6;k++)mBox(M,-0.3,1.455,-0.55-k*0.11,0.3,1.475,-0.5-k*0.11,dk,'paint');
    mBox(M,-0.2,1.14,1.08,0.2,1.2,1.2,'#0b0b0d','paint');mBox(M,-0.24,1.2,1.06,0.24,1.23,1.22,pl,'paint');
    [-1,1].forEach(sd=>{for(let k=0;k<5;k++)mBox(M,sd*0.505-0.008,0.78+k*0.1,-1.55,sd*0.505+0.008,0.84+k*0.1,-0.95,dk,'paint');});
    mLathe(M,[0.34,1.34,-1.28],'z',[[0.09,0.0],[0.09,0.5],[0.07,0.55],[0.0,0.56]],12,'#2a2b2e','metal');mRBox(M,0.26,1.3,-1.28,0.42,1.37,-0.78,0.01,dk,'paint');
    mLathe(M,[-0.34,1.4,-1.1],'y',[[0.06,0],[0.07,0.03],[0.0,0.04]],10,K.bright,'chrome');
    // буксирные скобы и инструментальный ящик
    [-1,1].forEach(sd=>mTube(M,[[sd*0.3,0.52,1.72],[sd*0.3,0.46,1.82],[sd*0.2,0.46,1.82]],0.012,4,'#2a2b2e','metal'));mRBox(M,0.56,0.6,-1.05,0.7,0.82,-0.3,0.01,dk,'paint');}
  else{B(-0.2,1.14,1.1,0.2,1.19,1.21,'#0e0e10','paint');}
  // башня: гранёная, с поясом заклёпок и колпаком; короткая пушка в маске
  const tz=0.3,ty=1.46;
  const tw=mLathe(M,[0,ty,tz],'y',[[0.5,0],[0.5,0.46],[0.44,0.54],[0.18,0.57],[0.18,0.68],[0.1,0.73],[0,0.74]],hi?10:8,col,'paint');
  mLathe(M,[0,ty-0.01,tz],'y',[[0.54,0],[0.54,0.05],[0.5,0.05],[0.5,0.0]],hi?20:8,dk,'paint');
  if(hi){const dt=[];[0.12,0.38].forEach(h=>{for(let k=0;k<30;k++){const a=k/30*Math.PI*2;dt.push([Math.cos(a)*0.5,ty+h,tz+Math.sin(a)*0.5]);}});sp10Dots(tw,dt,0.012,RV);
    // щели обзора в колпаке, люк и маска орудия
    for(let k=0;k<4;k++){const a=k/4*Math.PI*2+0.4;mBox(M,Math.cos(a)*0.18-0.03,ty+0.6,tz+Math.sin(a)*0.18-0.03,Math.cos(a)*0.18+0.03,ty+0.63,tz+Math.sin(a)*0.18+0.03,'#0b0b0d','paint');}
    mLathe(M,[0,ty+0.73,tz],'y',[[0.1,0],[0.1,0.03],[0.07,0.05],[0,0.05]],10,pl,'paint');}
  mRBox(M,-0.14,ty+0.14,tz+0.42,0.14,ty+0.4,tz+0.58,0.03,shade(col,-0.15),'paint');
  mLathe(M,[0,ty+0.27,tz+0.5],'z',[[0.045,0],[0.045,0.58],[0.052,0.6],[0.04,0.62]],hi?10:6,'#2a2b2e','metal');
  if(hi)mLathe(M,[0,ty+0.27,tz+0.56],'z',[[0.06,0],[0.06,0.3],[0.055,0.32]],12,'#232427','metal');
  // «хвост» для рвов: две дуги и перемычки
  [-1,1].forEach(sd=>tube([[sd*0.42,0.95,-1.72],[sd*0.4,0.8,-2.2],[sd*0.34,0.42,-2.62]],0.03,shade(col,-0.2),'paint',hi?5:3));tube([[-0.34,0.42,-2.62],[0.34,0.42,-2.62]],0.03,shade(col,-0.2),'paint',4);tube([[-0.4,0.8,-2.2],[0.4,0.8,-2.2]],0.025,shade(col,-0.2),'paint',4);
  M.exh=[[0.58,1.2,-1.42]];M.eye=[0,ty+0.95,tz-0.12];M.eyeDown=0.6;   // из люка башни
  return {len:[-2.68,zi+ri+0.05],track:xT*2+wT};};
