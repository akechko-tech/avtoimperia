/* ===== 0.81 · 3D (81.6): рабочие машины 1896–1924 — фургоны b6, b18, b19, грузовики b7, b8, автобусы b14, b16 («work10») =====
   Кабина шофёра эпохи: до 1915 года — открытая, с выгнутым щитом, ветровым стеклом и крышей-козырьком на стойках; позже — закрытая,
   с дверями, рамками и прозрачными окнами. Фургон — деревянный кузов с выгнутыми боками, карнизом, филёнками и рейками, вывеской-табличкой;
   санитарный — красный крест в белом круге на боках и сзади; почтовый — табличка и полоса. Грузовик — платформа с досчатыми бортами
   на стойках, цельнолитые шины до 1926 года, у ранних — цепная передача на задние колёса. Автобус — кузов с рядом окон в рамках, скруглённая
   крыша с карнизом, скамьи вдоль бортов, задняя площадка с поручнями. Латунные радиатор и фары-барабаны до 1914 года, подножки, щиток b81Dash10.
   Облик — общий для своего класса и эпохи, без копии конкретной модели и без эмблем. */

B81_PICK.push(S=>S&&(S.style==='van'||S.style==='truck'||S.style==='bus')&&['b6','b7','b8','b14','b16','b18','b19'].indexOf(S.b)>=0&&S.y<1925?'work10':'');

/* ---------- кузов-«ящик»: сечения вдоль машины, стёкла вырезами, торцы-стенки, ступень над колёсами (автобус) ---------- */
// o: z0 (корма), z1 (перед), yS (низ), yB (пояс), yR (карниз), W (полуширина), Wn+yK (узкий низ до высоты yK — над колёсами шире), crown, tum, lip,
// panes [[za,zb]] — окна по бортам, seams — швы, open — без крыши (кабина), openz [za,zb] — борта открыты (площадка), noRear — без задней стенки,
// front/rearGlass — стекло в торцах, noIn — без обивки изнутри, rr/rc — скругление кормы
function w10Box(X,o){const {M,K,hi}=X,lip=o.lip===undefined?0.03:o.lip,bul=o.bul===undefined?0.012:o.bul,tk=o.tk===undefined?0.05:o.tk,tum=o.tum===undefined?0.06:o.tum,C=o.crown===undefined?0.08:o.crown,
  yS=o.yS,yB=o.yB,yR=o.yR,W=o.W,z0=o.z0,z1=o.z1,open=!!o.open,step=o.yK>yS,yK=step?o.yK:yS,Wn=step?o.Wn:W,xR=W-tum;
  const xs=y=>{if(step&&y<yK){const t=Math.max(0,(y-yS)/(yK-yS));return Wn*(1-tk*Math.pow(1-t,2.2))+bul*0.5*Math.sin(Math.PI*t);}
    if(y<=yB){const t=Math.max(0,(y-yK)/(yB-yK));return W*(1-(step?0.012:tk)*Math.pow(1-t,2.2))+bul*Math.sin(Math.PI*t);}
    if(open)return W;const t=Math.min(1,(y-yB)/(yR-yB));return W-tum*t+0.01*Math.sin(Math.PI*t);};
  const rows=[],R=(y,tag,x)=>rows.push({y,x:x===undefined?xs(y):x,tag});
  if(step){(hi?[0,0.35,0.7]:[0]).forEach(t=>R(yS+(yK-yS)*t,'low'));R(yK-0.0004,'low');R(yK+0.0004,'low');
    (hi?[0.25,0.55,0.85,1]:[1]).forEach((t,i,a)=>R(yK+(yB-yK)*t,i===a.length-1?'belt':'low'));}
  else(hi?[0,0.16,0.4,0.68,0.9,1]:[0,1]).forEach((t,i,a)=>R(yS+(yB-yS)*t,i===a.length-1?'belt':'low'));
  let y0=0,x0=0,pw=2.4;
  if(!open){const yw0=yB+0.055,yw1=yR-0.05,nw=hi?2:1;for(let k=0;k<=nw;k++){const y=yw0+(yw1-yw0)*k/nw;R(y,k===0?'w0':k===nw?'w1':'wm');}
    R(yR,'rail');if(hi){R(yR+0.014,'lip',xR+lip*0.8);R(yR+0.034,'lip',xR+lip);}
    y0=yR+0.04;x0=xR+lip-0.012;const na=hi?5:1;for(let k=0;k<=na;k++){const a=k/na*Math.PI/2;R(y0+C*Math.pow(Math.sin(a),2/pw),k===0?'roof0':k===na?'apex':'roof',k===na?0:x0*Math.pow(Math.cos(a),2/pw));}}
  const J=rows.length,I=t=>rows.findIndex(r=>r.tag===t),iW0=I('w0'),iW1=I('w1'),iRail=I('rail'),iR0=I('roof0');
  const roofY=x=>{const r=Math.min(1,Math.abs(x)/x0);return y0+C*Math.pow(Math.max(0,1-Math.pow(r,pw)),1/pw);};
  const cc=(d,Rd,cm)=>d>=Rd?1:cm+(1-cm)*Math.sqrt(Math.max(0,1-Math.pow(1-d/Rd,2)));
  const rr=o.rr||0.12,rc=o.rc||0.9,rf=o.rf||0.001,rcf=o.rcf||0.9;
  const cAt=z=>Math.min(o.noRear?1:cc(z-z0,rr,rc),cc(z1-z,rf,rcf));
  const at=(z,y,sd)=>{const e=0.004,c=cAt(z),x=xs(y)*c,xa=xs(y+e)*c;return [[sd*x,y,z],b81nrm([sd,-(xa-x)/e,0])];};
  const Z=[z0,z1],pn=o.panes||[];if(hi)[0.02,0.05,0.1,0.16].forEach(d=>{Z.push(z0+d*rr/0.12,z1-d*rf/0.12);});else if(!o.noRear)Z.push(z0+0.06);
  pn.forEach(([a,b])=>Z.push(a,b));if(hi)(o.seams||[]).forEach(z=>Z.push(z-0.004,z+0.004));if(o.openz)Z.push(o.openz[0],o.openz[1]);
  const step2=hi?0.38:1.3;for(let z=z0+step2;z<z1-0.05;z+=step2)Z.push(z);
  const zs=Z.filter(z=>z>=z0-1e-6&&z<=z1+1e-6).sort((a,b)=>a-b).filter((z,i,a)=>i===0||z-a[i-1]>(hi?0.006:0.02));
  const cols=[];for(let j=0;j<J;j++)cols.push([j,1]);for(let j=J-2;j>=0;j--)cols.push([j,-1]);
  const G=zs.map(z=>cols.map(([j,sd])=>[sd*rows[j].x*cAt(z),rows[j].y,z]));
  const NO=[];for(let j=0;j<J-1;j++){const a=rows[j],b=rows[j+1],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;NO.push([dy/l,-dx/l]);}
  const glass={c:shade(K.glass,-0.22),m:'glass',two:true},lin=o.lin||'#cdbf9c',roofC=o.roofC||o.col,paintC=o.col;
  const inPane=z=>pn.some(([a,b])=>z>a-1e-6&&z<b+1e-6),inn=hi&&!o.noIn;
  const paint=(c,m,i2)=>i2&&inn?{c,m:m||'paint',in:0.014,ic:lin,im:'cloth'}:{c,m:m||'paint'};
  b81Grid(M,G,(i,j)=>{const zc=(zs[i]+zs[i+1])/2,[ja,da]=cols[j],[jb,db]=cols[j+1],jlo=Math.min(ja,jb),jhi=da===db?Math.max(ja,jb):J-1,jl=da===db?jlo:J-2;
      if(open&&da!==db)return null;
      if(o.openz&&zc>o.openz[0]&&zc<o.openz[1]&&jhi<=(iRail<0?J-1:iRail))return null;
      if(iW0>=0&&jl>=iW0&&jhi<=iW1&&inPane(zc))return glass;
      if(iRail>=0&&jl>=iRail+2)return paint(roofC,'paint',true);
      return paint(paintC,'paint',true);},
    (c,i,j)=>{const [ja,da]=cols[j],[jb,db]=cols[j+1],jl=da===db?Math.min(ja,jb):J-2,sd=da+db>=0?1:-1,n=NO[Math.min(J-2,jl)];return [c[0]-sd*n[0],c[1]-n[1],c[2]];});
  // торцевые стенки: от строки jmin до jmax; kind — стекло в окне
  const wall=(zE,dir,jmin,jmax,kind,uw)=>{const U=hi?[-1,-uw-0.12,-uw,-uw/2,0,uw/2,uw,uw+0.12,1]:kind?[-1,-uw,uw,1]:[-1,1],c=cAt(zE),Gw=[];for(let r=jmin;r<=jmax;r++)Gw.push(U.map(u=>[u*rows[r].x*c,rows[r].y,zE]));
    if(Gw.length<2)return;b81Grid(M,Gw,(i,j)=>{const ri=i+jmin,uc=Math.abs((U[j]+U[j+1])/2),inW=iW0>=0&&ri>=iW0&&ri<iW1&&uc<uw;if(inW&&kind)return glass;return paint(paintC,'paint',true);},c2=>[c2[0],c2[1],c2[2]-dir]);};
  if(o.front!==false)wall(z1,1,0,J-1,o.front,o.fuw||0.8);
  if(!o.noRear)wall(z0,-1,0,J-1,o.rearGlass?'glass':null,o.ruw||0.55);
  else if(iRail>=0)wall(z0,-1,iRail,J-1,null,0.5);
  mFace(M,[[-xs(yS)*cAt(z0),yS+0.012,z0],[xs(yS)*cAt(z0),yS+0.012,z0],[xs(yS),yS+0.012,z1],[-xs(yS),yS+0.012,z1]],'#17181a','matte',[0,yS+1,(z0+z1)/2]);
  return {at,xs,roofY,rows,cAt,x0,y0,C,xR,iW0,iW1,iRail,wall,zs,J};}

/* ---------- мелочи ---------- */
function w10Line(M,P,n,r,col,mat,seg){const pts=[];for(let k=0;k<=n;k++)pts.push(P(k/n));mTube(M,pts,r,seg||3,col,mat||'paint');}
// ряд «букв» вывески: узкие столбики разной высоты (надписи — без настоящих слов и без марок)
function w10Text(M,f,u0,u1,v0,v1,n,col,seed,lift){let h=seed|0;const w=(u1-u0)/n;for(let k=0;k<n;k++){h=(h*1103515245+12345)&0x7fffffff;if((h>>9)%7===0)continue;const a=u0+k*w+w*0.16,b=u0+(k+1)*w-w*0.16,vv=v0+(((h>>5)%3===0)?(v1-v0)*0.3:0);
    b81Patch(M,f,a,b,vv,v1,1,1,lift,col,'paint');}}
// табличка на борту: рамка, поле, два ряда «букв»; f(u,v) — точка и нормаль на поверхности (u — вдоль, v — вверх)
function w10Sign(X,f,u0,u1,v0,v1,field,rim,ink,seed,rows){const {M,hi}=X;if(!hi)return;
  b81Patch(M,f,u0-0.018,u1+0.018,v0-0.018,v1+0.018,3,2,0.004,rim,'paint');b81Patch(M,f,u0,u1,v0,v1,3,2,0.007,field,'paint');
  const nr=rows||2,hh=(v1-v0)/(nr+0.6);for(let r=0;r<nr;r++){const va=v1-(r+0.55)*hh-hh*0.1,vb=va+hh*0.78,wi=(u1-u0)*(r===0?0.8:0.62),uc=(u0+u1)/2;w10Text(M,f,uc-wi/2,uc+wi/2,va,vb,r===0?9:7,ink,seed+r*17,0.011);}}
// красный крест в белом круге: диск и кольцо ложатся на саму поверхность (точки круга берутся с неё), крест — две планки поверх
function w10Cross(X,f,uc,vc,r){const {M,hi}=X;if(!hi)return;
  const disc=(r0,r1,lift,col,rows)=>{const G=[],Nn=[],K=24;for(let i=0;i<=rows;i++){const rr=Math.max(0.0005,r0+(r1-r0)*i/rows),row=[],nr=[];for(let k=0;k<=K;k++){const a=k/K*Math.PI*2,[p,n]=f(uc+Math.cos(a)*rr,vc+Math.sin(a)*rr);row.push(b81add(p,n,lift));nr.push(n);}G.push(row);Nn.push(nr);}
    b81Grid(M,G,()=>({c:col,m:'paint'}),(c,i,j)=>b81add(c,Nn[i][j],-1));};
  disc(0,r,0.005,'#f3f1ea',3);disc(r,r*1.09,0.004,'#7a1e18',1);
  const a=r*0.2,b=r*0.66;b81Patch(M,f,uc-a,uc+a,vc-b,vc+b,1,3,0.009,'#b8271f','paint');b81Patch(M,f,uc-b,uc+b,vc-a,vc+a,3,1,0.009,'#b8271f','paint');}
// груша клаксона с раструбом
function w10Horn(X,x,yy,z,sd){const {M,K,hi}=X;if(!hi)return;const B=K.bright,BM=K.brightMat,P=[[x,yy,z]];for(let k=1;k<=8;k++){const a=k/8*Math.PI*1.6;P.push([x+sd*Math.sin(a)*0.05,yy+0.06*k/8+Math.cos(a)*0.05-0.05,z+k*0.045]);}mTube(M,P,0.011,5,B,BM);
  const e=P[P.length-1];mLathe(M,[e[0],e[1],e[2]],'z',[[0.013,0],[0.03,0.07],[0.065,0.13],[0.07,0.14]],10,B,BM,{two:true});mSphere(M,x,yy,z-0.06,0.04,'#1c1c1e','leather');}
// крылья спереди (и сзади у фургона) и подножка-доска вдоль борта
function w10Wings(X,wb,t,rF,rR,o){const {M,K,hi}=X,fw=o.w||0.3,fc=K.fender,crown=o.crown||0.035,yrb=o.boardY;
  [-1,1].forEach(sd=>{const x=sd*t/2,zb=wb/2-rF-0.08,fa=arcPath(rF,wb/2,rF+0.07,-0.35,Math.PI*0.72,hi?12:5),e=fa[fa.length-1];
    mSweep(M,x,fa.concat(bez2(e,[yrb+0.02,e[1]-0.05],[yrb,zb-0.18],hi?5:2)),fw,crown,fc,[rF,wb/2],{skirt:0.02});
    if(o.rear){const ra=arcPath(rR,-wb/2,rR+0.07,Math.PI*0.28,Math.PI*1.2,hi?12:5),s0=ra[0];
      mSweep(M,x,[[yrb,-wb/2+rR+0.2]].concat(bez2([yrb,-wb/2+rR+0.2],[s0[0]-0.02,s0[1]+0.12],s0,hi?4:2)).concat(ra.slice(1)),fw,crown,fc,[rR,-wb/2],{skirt:0.02});}
    if(o.board&&hi){const z0=-wb/2+rR+0.2,z1=zb-0.16,f=X.B(x-sd*fw/2,yrb-0.03,z0,x+sd*fw/2,yrb,z1,K.dark,'paint');
      if(hi){const top=f.t;top.deco=[];for(let k=1;k<6;k++){const xx=x-sd*fw/2+sd*fw*k/6;top.deco.push({a:[xx,yrb+0.002,z0+0.04],b:[xx,yrb+0.002,z1-0.04],w:0.012,c:'#2a2a2a'});}
        mFace(M,[[x-sd*fw/2,yrb-0.01,z0],[x-sd*fw/2,yrb-0.01,z1],[sd*0.42,o.frameY,z1],[sd*0.42,o.frameY,z0]],K.dark,'paint',[0,yrb+1,(z0+z1)/2],true);}}});}
// цепная передача на задние колёса: звёздочка на колесе, звёздочка на промежуточном валу, две ветви цепи
function w10Chain(X,wb,t,rR,yf,tw){const {M,hi}=X,dk='#2a2b2e';[-1,1].forEach(sd=>{const xw=sd*(t/2-tw*0.5-0.05),zW=-wb/2,zC=-wb/2+0.66,yC=yf-0.13,rw=0.2,rc=0.085;
    mLathe(M,[xw,rR,zW],'x',[[rw,-0.02],[rw,0.02],[rw*0.7,0.024]],hi?20:8,dk,'metal',{two:true});mLathe(M,[xw,yC,zC],'x',[[rc,-0.02],[rc,0.02],[rc*0.6,0.026]],hi?12:6,dk,'metal',{two:true});
    const dy=yC-rR,dz=zC-zW,L=Math.hypot(dy,dz),ny=-dz/L,nz=dy/L;[1,-1].forEach(k=>mTube(M,[[xw,rR+ny*rw*k,zW+nz*rw*k],[xw,yC+ny*rc*k,zC+nz*rc*k]],0.011,hi?5:3,'#3a3b3f','metal'));});
  mTube(M,[[-t/2+0.2,yf-0.13,-wb/2+0.66],[t/2-0.2,yf-0.13,-wb/2+0.66]],0.03,hi?8:4,dk,'metal');}
// скамья вдоль борта: сиденье из реек, спинка у стенки
function w10Bench(X,sd,za,zb,fy,xw){const {M,K,hi}=X;if(zb-za<0.2)return;const x=sd*(xw-0.2);mRBox(M,x-0.17,fy,za,x+0.17,fy+0.34,zb,0.012,'#4a3320','wood');
  if(!hi)return;const n=Math.max(3,Math.round((zb-za)/0.1));for(let k=0;k<3;k++)mRBox(M,x-0.17+k*0.115,fy+0.34,za,x-0.17+k*0.115+0.105,fy+0.365,zb,0.006,K.wood,'wood');
  for(let k=0;k<2;k++)mRBox(M,sd*(xw-0.04)-0.014,fy+0.52+k*0.2,za+0.03,sd*(xw-0.04)+0.014,fy+0.66+k*0.2,zb-0.03,0.006,K.wood,'wood');
  [za+0.06,zb-0.06].forEach(z=>mTube(M,[[sd*(xw-0.05),fy+0.34,z],[sd*(xw-0.05),fy+0.9,z]],0.012,4,'#4a3320','wood'));}

/* ---------- облик ---------- */
B81_KINDS.work10=X=>{const {M,S,K,hi,y,col,crew,B,tube}=X,b=S.b,bus=S.style==='bus',truck=S.style==='truck',V=b81Var(S),vs=(i,a,b)=>V?V.span(i,a,b):1,vo=(i,a,b)=>V?V.span(i,a,b):0,amb=b==='b18',mail=b==='b19',school=b==='b16',big=b==='b8'||bus,heavy=truck||bus;
  const wb=(bus?3.4:truck?(b==='b8'?3.6:3.2):2.55)*vs(0,0.93,1.1),t=1.45*vs(14,0.95,1.06),rF=(heavy?0.46:0.44)*vs(1,0.94,1.07),rR=(heavy?0.5:0.44)*vs(1,0.94,1.07),tw0=heavy?0.12:0.08,solid=(truck&&y<1926)||bus,yf=rR+0.16;
  if(truck)X.setWt(S.wheel==='disc'&&y>=1912?'disc':'wood');else if(y<1912)X.setWt('wood');
  X.chassis(wb,t,rF,rR,tw0,{dual:big,solid,yf,fw:0.42,zEng0:wb/2-0.9,zEng1:wb/2});
  const chain=truck&&(b==='b7'?y<1919:y<1923);if(chain&&hi)w10Chain(X,wb,t,rR,yf,tw0);
  // перёд: радиатор (латунный до 1914), капот, фары-барабаны на кронштейнах
  const zr=wb/2+0.3+vo(4,-0.05,0.12),zd=wb/2-0.5,yt=yf+0.62+vo(21,-0.05,0.08),hy=yt-0.05;
  X.radiator(zr,0.34*vs(2,0.86,1.16),yf,yt,y<1906||(V&&y<1914&&V.r(3)>0.65)?'honey':'vert',{apron:true});X.hood(zr-0.04,zd,0.36*vs(2,0.86,1.16),0.4,yf,yt,yt+0.02,{louv:hi?(V?V.pick(5,[3,5,7,9]):6):0,r:V?V.span(20,0.06,0.16):0.1});
  const lk=y<1920&&!(V&&y>=1912&&V.r(7)>0.6)?'drum':'bowl';[-1,1].forEach(sd=>{X.headlamp(sd*0.42*vs(22,0.9,1.12),hy,zr-0.15,0.1*vs(6,0.8,1.25),lk);if(hi)tube([[sd*0.42,hy-0.1,zr-0.16],[sd*0.36,yf+0.05,zr-0.12]],0.012,K.dark,'paint',4);});
  if(hi&&y>=1916&&(!V||V.r(11)>0.3)){X.bumper(zr+0.26,0.72,yf-0.02);}
  w10Wings(X,wb,t,rF,rR,{w:0.3*vs(10,0.75,1.45),crown:0.035*vs(23,0.7,1.6),boardY:yf-0.04,frameY:yf,rear:!heavy,board:!heavy});
    // ---------- кабина ----------
  const zc0=zd,zc1=zd-0.95,yS0=yf+0.05,fl=yS0+0.1,cw=0.62*vs(8,0.9,1.12),yB=yt+0.14,yRc=yf+1.5*vs(9,0.92,1.1),sx=0.25,openCab=y<1915,seatZ=zc1+0.5,seatY=fl+0.28;
  const closedBus=bus&&!openCab,lin='#cdbf9c';
  const z0=truck?-wb/2-0.95:bus?-wb/2-1.45:-wb/2-0.55;
  let Cc=null;
  if(!closedBus){
    Cc=w10Box(X,{z0:zc1,z1:zc0,yS:yS0,yB,yR:yRc,W:cw,crown:0.06,tum:0.07,open:openCab,col,roofC:truck||bus?K.dark:shade(col,-0.3),lin,rr:0.1,rc:0.88,front:openCab?false:'glass',fuw:0.82,rearGlass:!openCab&&hi,ruw:0.5,
      panes:openCab||!hi?[]:[[zc1+0.13,zc0-0.12]],seams:openCab?[]:[zc0-0.1,zc1+0.12]});}
  const eyeY=seatY+0.8;
    // щит кабины — выгнутый, с закруглённой кромкой (открытая кабина) и щиток приборов
  if(openCab){const wq=cw+0.006,secs=[[zc0+0.012,yB+0.16],[zc0-0.015,yB+0.13],[zc0-0.04,yB+0.08]].map(([z,top])=>({z,p:rsec(wq,wq*0.95,yS0+0.06,top,0.02,0.1,X.hi?3:1,'o')}));
    if(hi){mLoft2(M,secs,col,'paint',{wrap:true});mCap(M,secs[0],col,'paint',1);mCap(M,secs[2],col,'leather',-1);}else B(-wq,yS0+0.06,zc0-0.04,wq,yB+0.12,zc0+0.012,col,'paint');
    if(hi){const rim=K.leather;[-1,1].forEach(sd=>w10Line(M,tt=>Cc.at(zc1+0.01+(zc0-zc1-0.05)*tt,yB+0.006,sd)[0],10,0.016,rim,'leather',4));w10Line(M,tt=>[(tt*2-1)*(cw-0.01),yB+0.006,zc1+0.012],6,0.014,rim,'leather');}
    // ветровое стекло, стойки и козырёк-крыша
    if(y>=1908)X.windscreen(zc0-0.045,cw-0.05,yB+0.12,yB+0.66,{lean:0.03,stays:true});
    const rw=cw+0.07,secR=[[zc0+0.3,0],[zc0+0.24,1],[zc1-0.02,1],[zc1-0.08,0.5]].map(([z,k])=>({z,p:rsec(rw*(k<1?0.9:1),rw*0.86,yRc,yRc+0.07,0.02,0.045,hi?3:1,'o')}));
    if(hi){mLoft2(M,secR,K.dark,'paint',{wrap:true});mCap(M,secR[0],K.dark,'paint',1);mCap(M,secR[3],K.dark,'paint',-1);}else B(-rw,yRc,zc1-0.08,rw,yRc+0.07,zc0+0.3,K.dark,'paint');
    [-1,1].forEach(sd=>{tube([[sd*(cw-0.02),yB+0.1,zc0-0.045],[sd*(cw-0.03),yRc+0.01,zc0+0.02]],0.014,K.dark,'paint',4);tube([[sd*(cw-0.02),yB,zc1+0.04],[sd*(cw-0.02),yRc+0.01,zc1+0.04]],0.016,K.dark,'paint',4);
      if(hi)tube([[sd*(rw-0.02),yRc-0.01,zc1-0.01],[sd*(rw-0.02),yRc-0.01,zc0+0.2]],0.03,'#3a3226','cloth',5);});}   // скрученные боковые шторы
  else if(Cc&&hi){
    // закрытая кабина: рамки окон, ветровое стекло, двери со швами, петлями и ручками
    const bright=K.bright,bm=K.brightMat;
    [-1,1].forEach(sd=>{const at=(z,yy)=>Cc.at(z,yy,sd),yA=Cc.rows[Cc.iW0].y,yE=Cc.rows[Cc.iW1].y,lf=p=>b81add(p[0],p[1],0.004);
      const [za,zb2]=[zc1+0.13,zc0-0.12];w10Line(M,tt=>lf(at(za+(zb2-za)*tt,yA)),4,0.0065,bright,bm);w10Line(M,tt=>lf(at(za+(zb2-za)*tt,yE)),4,0.0065,bright,bm);
      w10Line(M,tt=>lf(at(za,yA+(yE-yA)*tt)),2,0.0065,bright,bm);w10Line(M,tt=>lf(at(zb2,yA+(yE-yA)*tt)),2,0.0065,bright,bm);
      [zc0-0.1,zc1+0.12].forEach(z=>w10Line(M,tt=>at(z,yS0+0.05+(Cc.rows[Cc.iRail].y-yS0-0.05)*tt)[0].map((v,k)=>k===0?v+sd*0.003:v),8,0.005,'#0b0b0d','matte'));
      [yS0+0.12,(yB+yS0)/2+0.08,yB+0.4].forEach(yy=>{const [p]=at(zc0-0.1,yy);mBox(M,p[0]-0.008,yy-0.035,zc0-0.111,p[0]+0.008,yy+0.035,zc0-0.089,bright,bm);});
      const [hp,hn]=at(zc1+0.2,yB-0.1);mTube(M,[b81add(hp,hn,0.006),b81add(hp,hn,0.026),b81add(b81add(hp,hn,0.026),[0,0,-1],0.1)],0.0075,4,bright,bm);
      w10Line(M,tt=>b81add(...at(zc1+0.01+(zc0-zc1-0.02)*tt,yB+0.012,sd),0.004),10,0.008,shade(col,0.22),'paint');
      w10Line(M,tt=>b81add(...at(zc1+0.01+(zc0-zc1-0.02)*tt,Cc.rows[Cc.iRail].y-0.004,sd),0.003),10,0.012,K.dark,'paint');});
    // рамка ветрового стекла (латунь до 1914 года, позже никель)
    const yA=Cc.rows[Cc.iW0].y,yE=Cc.rows[Cc.iW1].y,wq=Cc.rows[Cc.iW0].x*Cc.cAt(zc0)*0.8;
    w10Line(M,tt=>[-wq+2*wq*tt,yA,zc0+0.005],6,0.007,bright,bm);w10Line(M,tt=>[-wq+2*wq*tt,yE,zc0+0.005],6,0.007,bright,bm);w10Line(M,tt=>[0,yA+(yE-yA)*tt,zc0+0.006],3,0.006,bright,bm);}
    // щиток приборов на щите, руль, сиденье, шофёр
  const zDash=zc0-(openCab?0.044:0.02);if(hi)b81Dash10(M,{z:zDash,y0:fl+0.18,y1:yB-0.03,w:cw*0.8,sx,y});
  X.seat(0,seatZ,seatY,0.55,0.4,0.42,{});if(hi)b81Pleats(M,-0.5,0.5,seatY+0.002,seatZ-0.38,seatZ-0.02,5,shade(K.leather,-0.25));
  mFace(M,[[-cw+0.03,fl,zc1+0.03],[cw-0.03,fl,zc1+0.03],[cw-0.03,fl,zc0-0.03],[-cw+0.03,fl,zc0-0.03]],'#2c2420','cloth',[0,fl-1,0]);
  X.steer(sx,yt+0.28,zc0-0.2,0.19,0.8);X.drvF(sx,seatY-0.03,seatZ,zc0-0.24,yt+0.28);if(hi)b81Legs(X,sx,seatY-0.03,seatZ,zc0-0.13,fl,'#2a2e36');if(S.mech)X.mechF(-sx,seatY-0.03,seatZ);X.eyeAt(sx,seatY-0.03,seatZ);
  if(hi&&y<1916){const px=cw+0.07;[0,0.13].forEach((dz,i)=>tube([[px,yB-0.02,zc1+0.4+dz],[px+0.015,yB+0.4+i*0.04,zc1+0.34+dz]],0.011,K.bright,K.brightMat,4));mRBox(M,px-0.03,yB-0.06,zc1+0.28,px+0.03,yB-0.02,zc1+0.6,0.01,K.dark,'paint');}
  if(y<1918)w10Horn(X,-(cw+0.05),yB-0.05,zc0-0.12,-1);
  [-1,1].forEach(sd=>{X.sideLamp(sd*(cw+0.08),yt,zc0-0.05);if(hi)tube([[sd*(cw+0.01),yt-0.05,zc0-0.05],[sd*(cw+0.07),yt-0.05,zc0-0.05]],0.01,K.dark,'paint',4);});
  // ступени у кабины (грузовик, автобус): доска на кронштейнах
  if(heavy&&hi)[-1,1].forEach(sd=>{const xs0=sd*(cw+0.07);mRBox(M,xs0-0.1,yf-0.1,zc1+0.1,xs0+0.1,yf-0.07,zc0-0.1,0.008,K.dark,'paint');if(hi)[zc1+0.18,zc0-0.18].forEach(z=>mTube(M,[[sd*(cw-0.02),yf-0.02,z],[xs0,yf-0.085,z]],0.01,4,K.dark,'paint'));});
    // ---------- кузов ----------
  const lum=hex=>{const n=parseInt((hex||'#444444').slice(1),16);return ((n>>16)*0.3+(n>>8&255)*0.59+(n&255)*0.11)/255;};
  const dark=lum(col)<0.4,fieldC=dark?'#e8dcb4':'#2a2a30',rimC=dark?'#2a1c10':'#d8c070',inkC=dark?'#2a1c10':'#e8dcb4';
  let Bx=null;
  if(truck){
    const by=Math.max(yf,rR*2+0.04),bw=0.98*vs(24,0.92,1.04),z1=zc1-0.05,H=(b==='b8'?0.64:0.52)*vs(25,0.8,1.35),np=(b==='b8'?4:3)+(V&&V.r(26)>0.6?1:0),wood=K.wood,bd='#7a5a38';
    [-1,1].forEach(sd=>B(sd*0.4-0.05,yf-0.05,z0+0.1,sd*0.4+0.05,by,z1-0.1,K.chassis,'paint'));
    if(hi)for(let k=0;k<5;k++){const z=z0+0.25+(z1-z0-0.5)*k/4;B(-0.45,by-0.07,z-0.04,0.45,by,z+0.04,'#3a2a1c','wood');}
    mRBox(M,-bw,by,z0,bw,by+0.08,z1,0.02,'#6a4a2c','wood');
    if(hi){const dc=[];for(let k=1;k<9;k++){const xx=-bw+2*bw*k/9;dc.push({a:[xx,by+0.082,z0+0.04],b:[xx,by+0.082,z1-0.04],w:0.012,c:'#4a3320'});}mFace(M,[[-bw+0.03,by+0.082,z0+0.03],[bw-0.03,by+0.082,z0+0.03],[bw-0.03,by+0.082,z1-0.03],[-bw+0.03,by+0.082,z1-0.03]],'#7a5a38','wood',[0,by,0],false,dc);}
    const ph=H/np;
    [-1,1].forEach(sd=>{if(!hi)B(sd*bw-0.025,by+0.08,z0,sd*bw+0.025,by+0.08+H,z1,'#8a6a44','wood');else for(let k=0;k<np;k++)mRBox(M,sd*bw-0.025,by+0.08+k*ph+0.004,z0,sd*bw+0.025,by+0.08+(k+1)*ph-0.004,z1,0.008,k%2?bd:'#8a6a44','wood');
      if(hi){const ns=b==='b8'?6:5;for(let k=0;k<=ns;k++){const z=z0+0.06+(z1-z0-0.12)*k/ns;mRBox(M,sd*bw-0.04,by+0.04,z-0.035,sd*bw+0.04,by+0.08+H+0.05,z+0.035,0.01,'#5a4028','wood');mRBox(M,sd*bw+0.036,by+0.08,z-0.02,sd*bw+0.046,by+0.08+H-0.02,z+0.02,0.004,'#2a2b2e','metal');}
        tube([[sd*(bw+0.05),by+0.08+H*0.5,z0+0.1],[sd*(bw+0.05),by+0.08+H*0.5,z1-0.1]],0.007,'#2a2b2e','metal',3);}});
    if(!hi)B(-bw,by+0.08,z0-0.05,bw,by+0.08+H,z0,'#8a6a44','wood');else for(let k=0;k<np;k++)mRBox(M,-bw,by+0.08+k*ph+0.004,z0-0.05,bw,by+0.08+(k+1)*ph-0.004,z0,0.008,k%2?bd:'#8a6a44','wood');
    mRBox(M,-bw,by+0.08,z1-0.07,bw,by+0.08+H+0.28,z1,0.015,'#5a4028','wood');
    if(hi){[-1,1].forEach(sd=>{[by+0.2,by+0.08+H-0.1].forEach(yy=>mBox(M,sd*(bw-0.1)-0.04,yy-0.02,z0-0.06,sd*(bw-0.1)+0.04,yy+0.02,z0-0.045,K.bright,K.brightMat));tube([[sd*(bw-0.05),by+0.08+H-0.04,z0-0.06],[sd*(bw-0.05),by+0.15,z0-0.09],[sd*(bw-0.14),by+0.08+H-0.04,z0-0.07]],0.005,'#2a2b2e','metal',3);});
      [-1,1].forEach(sd=>{const sf=(u,v)=>[[sd*(bw+0.026),v,u],[sd,0,0]];w10Sign(X,sf,(z0+z1)/2-0.35,(z0+z1)/2+0.35,by+0.17,by+0.17+ph*1.25,fieldC,rimC,inkC,S.y+sd,2);});}
    // боковые брызговики
    [-1,1].forEach(sd=>mSweep(M,sd*(t/2+(big?tw0+0.05:0)),arcPath(rF,wb/2,rF+0.07,-0.3,Math.PI*0.7,hi?10:5),0.3,0.03,K.dark,[rF,wb/2]));
    X.tailLamp(0.78,by+0.2,z0-0.06);if(S.num)X.plate([0,by+0.2,z0-0.06],[0,0,-1],[1,0,0],0.3,0.22);
  }else{
    const zP=z0+0.85,mid=(z0+zc1)/2;
    if(!bus){ // фургон: деревянный кузов с выгнутыми боками, карнизом, филёнками, рейками и вывеской
      const z1=zc1-0.04,yBs=yf+0.8*vs(27,0.9,1.12),yRs=yf+1.46*vs(28,0.9,1.15),Wv=0.655*vs(29,0.93,1.06),mc=shade(col,dark?0.2:-0.25),lc=shade(col,dark?-0.2:0.15);
      Bx=w10Box(X,{z0,z1,yS:yS0,yB:yBs,yR:yRs,W:Wv,crown:0.08,tum:0.06,lip:0.034,bul:0.014,col,roofC:shade(col,-0.35),lin,noIn:true,rr:0.11,rc:0.9,rf:0.001,front:null});
      if(hi){
        [-1,1].forEach(sd=>{const at=(z,yy)=>Bx.at(z,yy,sd),ad=(z,yy,l)=>b81add(...at(z,yy),l);const za=z0+0.1,zb=z1-0.06,nz=Math.round((zb-za)/0.1);
          const hz=(yy,w,l,c,m)=>b81Rib(M,tt=>[ad(za+(zb-za)*tt,yy,0),at(za,yy)[1]],0,1,nz,w,l,c,m||'paint',{h:0.006});
          hz(yS0+0.07,0.03,0.004,mc);hz(yBs,0.04,0.005,mc);hz(yBs+0.08,0.014,0.004,lc);hz(yRs-0.09,0.03,0.004,mc);
          if(amb){hz(yBs-0.12,0.05,0.005,'#b8271f');hz(yBs-0.2,0.012,0.005,'#b8271f');}
          if(mail){hz(yBs-0.1,0.04,0.005,'#c9a24a','metal');}
          // вертикальные рейки: деление на поля (в зоне вывески и креста — без реек)
          const nf=Math.max(3,Math.round((zb-za)/0.45)),zk=k=>za+(zb-za)*k/nf,zc=(za+zb)/2,hs=amb?0.24:0.56;
          for(let k=0;k<=nf;k++){const z=zk(k);if(k>0&&k<nf&&Math.abs(z-zc)<hs)continue;b81Rib(M,tt=>at(z,yS0+0.07+(yRs-0.09-yS0-0.07)*tt),0,1,10,0.026,0.004,mc,'paint',{h:0.006});}
          // филёнки: рамки полей, внизу и вверху
          for(let k=0;k<nf;k++)[[yS0+0.15,yBs-0.08,amb],[yBs+0.14,yRs-0.17,!amb]].forEach(([ya,yb2,sk])=>{const a=zk(k)+0.05,c2=zk(k+1)-0.05;if(sk&&c2>zc-hs-0.05&&a<zc+hs+0.05)return;const r=0.007,l=0.003,ln=(f,n)=>b81Rib(M,f,0,1,n,r,l,lc,'paint');
            ln(tt=>at(a+(c2-a)*tt,ya),3);ln(tt=>at(a+(c2-a)*tt,yb2),3);ln(tt=>at(a,ya+(yb2-ya)*tt),3);ln(tt=>at(c2,ya+(yb2-ya)*tt),3);});
          // вывеска (лавка) — на верхних полях по бортам; санитарный — крест в круге
          const sf=(u,v)=>at(u,v);
          if(amb)w10Cross(X,sf,zc,(yBs-0.1+yS0+0.1)/2+0.05,0.2);
          else w10Sign(X,sf,zc-0.5,zc+0.5,yBs+0.22,yBs+0.5,fieldC,rimC,inkC,(mail?31:17)+sd,2);
          // скобы и рамки колёсных арок рядом с колёсами не нужны: крылья закрывают
          b81Rib(M,tt=>at(z0+0.02+(z1-z0-0.04)*tt,yRs+0.004),0,1,12,0.016,0.002,K.dark,'paint',{h:0.008});});
        // кормовая стенка: двустворчатая дверь со швом, петли-полосы, ручки, крест / табличка
        const zr0=z0-0.005,wR=(Bx.xs(yS0+0.1)*Bx.cAt(z0))*0.92,rf=(u,v)=>[[u,v,zr0],[0,0,-1]];
        b81Rib(M,tt=>rf(0,yS0+0.1+(yRs-yS0-0.2)*tt),0,1,10,0.012,0.004,'#0b0b0d','matte',{h:0.004});
        [0.25,0.8].forEach(k=>{const yy=yS0+0.1+(yRs-yS0-0.2)*k;[-1,1].forEach(sd=>b81Rib(M,tt=>rf(sd*wR*tt,yy),0.05,0.85,4,0.024,0.004,shade(col,-0.5),'paint',{h:0.006}));});
        [-1,1].forEach(sd=>{b81Rib(M,tt=>rf(sd*0.08,yS0+0.6+0.3*tt),0,1,3,0.016,0.012,K.bright,K.brightMat,{h:0.01});});
      }
      if(hi&&amb)w10Cross(X,(u,v)=>[[u,v,z0-0.008],[0,0,-1]],-0.3,yf+0.95,0.17);
      // подножка сзади, крыша: рейки багажника
      if(hi){mRBox(M,-0.45,yf-0.06,z0-0.2,0.45,yf-0.03,z0+0.04,0.01,K.dark,'paint');[-1,1].forEach(sd=>mTube(M,[[sd*0.3,yRs+0.12,z1-0.1],[sd*0.3,yRs+0.12,z0+0.1]],0.01,4,K.bright,K.brightMat));}
      X.tailLamp(0.5,yf+0.35,z0-0.03);if(S.num)X.plate([0,yf+0.22,z0-0.012],[0,0,-1],[1,0,0],0.3,0.22);
    }else{ // автобус
      const yBs=1.5*vs(27,0.94,1.07),yRs=2.2*vs(28,0.92,1.1),Wb=0.87*vs(29,0.94,1.06),Wn=0.66,yK=1.04,z1=closedBus?zc0:zc1-0.02,pn=[],sm=[];
      const nPn=(closedBus?(school?6:5):(school?5:4))+(V?V.pick(30,[-1,0,0,1]):0),zA=closedBus?zc0-0.12:z1-0.1,zEnd=zP+0.12,gap=0.1,Lp=(zA-zEnd-gap*(nPn-1))/nPn;
      if(hi)for(let k=0;k<nPn;k++){const hi2=zA-k*(Lp+gap);pn.push([hi2-Lp,hi2]);if(k<nPn-1)sm.push(hi2-Lp-gap/2);}else pn.push([zEnd,zA]);
      Bx=w10Box(X,{z0,z1,yS:yS0,yK,Wn,yB:yBs,yR:yRs,W:Wb,crown:0.2,tum:0.1,lip:0.04,bul:0.016,tk:0.04,col,roofC:school?shade(col,-0.1):'#d8d2c0',lin,rr:0.1,rc:0.92,front:closedBus?'glass':null,fuw:0.8,
        panes:pn,seams:sm,noRear:true,openz:[z0-0.01,zP],tum2:0});
      // перегородка за площадкой — со стеклом и дверью
      Bx.wall(zP,-1,0,Bx.J-1,null,0.5);
      if(hi){
        const fy=fl+0.02,xw=0.62;
        mFace(M,[[-xw,fl,z1-0.02],[xw,fl,z1-0.02],[xw,fl,z0],[-xw,fl,z0]],'#5a4026','wood',[0,fl-1,0]);
        const dc=[];for(let k=1;k<10;k++){const xx=-xw+2*xw*k/10;dc.push({a:[xx,fl+0.002,z0+0.03],b:[xx,fl+0.002,zP+0.1],w:0.01,c:'#3a2818'});}mFace(M,[[-xw,fl+0.004,zP+0.05],[xw,fl+0.004,zP+0.05],[xw,fl+0.004,z0+0.02],[-xw,fl+0.004,z0+0.02]],'#6a4c2e','wood',[0,fl-1,0],false,dc);
        // скамьи вдоль бортов и поручни над ними
        [-1,1].forEach(sd=>{w10Bench(X,sd,zP+0.15,closedBus?zc1-0.05:z1-0.12,fl,Wn);mTube(M,[[sd*0.3,2.04,zP+0.2],[sd*0.3,2.04,(closedBus?zc1:z1)-0.1]],0.01,4,K.bright,K.brightMat);});
        // шофёрское сиденье уже стоит; в закрытой кабине — перегородка за шофёром не нужна
        // боковая рама
        [-1,1].forEach(sd=>{const at=(z,yy)=>Bx.at(z,yy,sd),ad=(z,yy,l)=>b81add(...at(z,yy),l),za=z0+0.04,zb=z1-0.05,nz=Math.round((zb-za)/0.1);
          const hz=(yy,w,l,c,m)=>b81Rib(M,tt=>[ad(za+(zb-za)*tt,yy,0),at(za,yy)[1]],0,1,nz,w,l,c,m||'paint',{h:0.006});
          const ledge=shade(col,dark?0.25:-0.3);hz(yK+0.03,0.035,0.004,ledge);hz(yBs,0.045,0.005,ledge);hz(yRs+0.0,0.02,0.004,K.dark);
          if(school){hz(yBs-0.1,0.05,0.005,'#14140f');hz(yK+0.14,0.05,0.005,'#14140f');}else{hz(yBs-0.09,0.02,0.004,'#c9a24a','metal');}
          // окна: рамки
          const yA=Bx.rows[Bx.iW0].y,yE=Bx.rows[Bx.iW1].y,lf=p=>b81add(p[0],p[1],0.004);
          pn.forEach(([a,c2])=>{const ln=(f,n)=>w10Line(M,f,n,0.0065,K.bright,K.brightMat);ln(tt=>lf(at(a+(c2-a)*tt,yA)),4);ln(tt=>lf(at(a+(c2-a)*tt,yE)),4);ln(tt=>lf(at(a,yA+(yE-yA)*tt)),2);ln(tt=>lf(at(c2,yA+(yE-yA)*tt)),2);
            if(c2-a>0.45)ln(tt=>lf(at((a+c2)/2,yA+(yE-yA)*tt)),2);});
          sm.forEach(z=>b81Rib(M,tt=>at(z,yK+0.04+(yBs-yK-0.04)*tt),0,1,6,0.008,0.002,'#0b0b0d','matte'));
          // табличка-вывеска на нижнем поле борта (маршрут/объявление)
          const sf=(u,v)=>at(u,v),zc=(z0+z1)/2;w10Sign(X,sf,zc-0.55,zc+0.55,yK+0.12,yK+0.34,fieldC,rimC,inkC,41+sd,2);});
        // задняя площадка: стойки с поручнем, дуга, ступенька
        [-1,1].forEach(sd=>{const px=sd*0.72;tube([[px,fl+0.02,z0+0.08],[px,yRs-0.02,z0+0.08]],0.016,K.bright,K.brightMat,5);tube([[px,fl+0.55,z0+0.08],[px,fl+0.55,zP+0.04]],0.011,K.bright,K.brightMat,4);
          tube([[sd*0.3,2.0,z0+0.2],[sd*0.3,fl+0.04,z0+0.2]],0.012,K.bright,K.brightMat,4);});
        tube([[-0.72,fl+0.55,z0+0.08],[-0.4,fl+0.7,z0+0.08],[0.4,fl+0.7,z0+0.08],[0.72,fl+0.55,z0+0.08]],0.011,K.bright,K.brightMat,5);
        mRBox(M,-0.6,0.5,z0-0.2,0.6,0.53,z0+0.05,0.01,'#4a3320','wood');[-1,1].forEach(sd=>mTube(M,[[sd*0.55,0.53,z0-0.15],[sd*0.55,fl,z0+0.0]],0.01,4,K.dark,'paint'));
        // табличка маршрута над кабиной и сзади
        w10Sign(X,(u,v)=>[[u,v,z0-0.0],[0,0,-1]],-0.35,0.35,yRs-0.2,yRs-0.02,fieldC,rimC,inkC,57,1);
        if(closedBus)w10Sign(X,(u,v)=>[[u,v,z1+0.012],[0,0,1]],-0.35,0.35,yRs-0.2,yRs-0.02,fieldC,rimC,inkC,63,1);
      }
      X.tailLamp(0.72,fl+0.3,z0-0.03);if(S.num)X.plate([0,0.62,z0-0.2],[0,0,-1],[1,0,0],0.3,0.22);
    }}
  /* 81.6: глаза водителя выше кромки щита, руль виден целиком */if(M.eye)M.eye=[M.eye[0],M.eye[1]+0.08,M.eye[2]];M.eyeDown=1.1;M.exh=[[0.42,0.26,z0-0.12]];
  return {len:[z0-0.05,zr+0.12],track:t+(big?0.3:0)};};
