/* ===== 0.81 · 3D (81.6): гоночные машины Гран-при и прототипы на выносливость 1940–1959 =====
   Продолжение 46m6-gp25.js (1925–1939). Один вид gp40, три облика:
   1940–1953 — переднемоторная одноместная «сигара»: высокий корпус, большая овальная или прямоугольная решётка, проволочные колёса
               с огромными барабанами, выхлоп вдоль борта, открытые колёса, низкий экран; пилот в шлеме-«горшке» и очках (drvF по году);
   1954–1959 — ниже и обтекаемее, заголовник-обтекатель за пилотом, у части машин литые колёса (по марке);
   прототип на выносливость 1950–1959 — закрытые колёса: кузов-«понтон» с арками, плавник за водителем (с 1953), круглые фары
               под прозрачными колпаками, низкое обтекаемое стекло, номер в круге на носу и бортах.
   Облик марок: mqLook (решётка, хвост, сторона выхлопа). Эмблем нет — цвет, полоса страны (S.acc) и номер.
   Выбор: S.style gp1925/gp1912 и год 1940–1959 (как у workKind80, там их строила формульная машина f37/f55) и S.style==='sport' с S.mq
   в 1950–1959 (там — прототип p55). Оболочку, решётку, шасси, полосу берём у gp25 (46m6-gp25.js). */

B81_PICK.push(S=>{if(!S||typeof S.y!=='number'||S.y<1940||S.y>1959)return '';
  if(S.style==='gp1925'||S.style==='gp1912')return 'gp40';
  return S.style==='sport'&&S.mq&&S.y>=1950?'gp40':'';});
// gp1912 после 1939 года перехватывает gp10 (он берёт этот стиль в любой год) — выбор ставим перед ним
(function(){const k0=body81Kind;body81Kind=function(S){if(S&&S.style==='gp1912'&&typeof S.y==='number'&&S.y>=1940&&S.y<=1959)return 'gp40';return k0(S);};})();

B81_KINDS.gp40=function(X){const S=X.S,V=mqLook(S);return S.style==='sport'?gp40Proto(X,V):gp40Formula(X,V);};

/* ---------- формула 1940–1959 ---------- */
function gp40Formula(X,V){const {M,S,K,hi,y,col}=X,late=y>=1954,e=(y-1940)/19,h=hashStr(String(S.mq||'')+(S.num||0));
  const wb=late?2.35:2.5,t=late?1.46:1.42,rF=0.37,rR=late?0.385:0.4,yf=0.33,twF=late?0.15:0.16,twR=late?0.18:0.19,acc=S.acc;
  const mech=!!S.mech&&!V.solo,solo=!mech,sx=solo?0:0.17,zr=wb/2+(late?0.55:0.5),top=late?0.8-e*0.02:0.9-e*0.03,w=(late?0.31:0.34)+(mech?0.06:0),yb=late?0.34:0.37,ex=V.exh;
  const zc0=late?-0.58:-0.7,zc1=late?0.22:0.32,z0=late?-2.0:-2.2,oval=V.rad?(V.rad==='round'||V.rad==='honey'):(h&1)===0;
  X.setWt(hi&&late&&(h%2===1||S.wheel==='alloy')?'alloy':'wire');   // у простого вида — спицы: дешевле
  // профили: нос — большой овал с отбортовкой, максимум ширины у кокпита, хвост — капля; у поздних — ниже и уже нос
  const nh=late?0.5:0.64,tailW=V.tail==='round'||V.tail==='boat'?0.3:0.16;
  const HW=[[zr,w*nh],[zr-0.06,w*(nh+0.14)],[zr-0.35,w*0.9],[0.45,w],[0.0,w+0.01],[-0.5,w*0.95],[-1.0,w*0.78],[-1.5,w*0.5],[z0+0.3,w*tailW],[z0,0]];
  const YS=[[zr,yb-(late?0:0.02)],[0.2,yb],[-1.2,yb],[-1.7,yb+0.04],[z0,yb+0.12]];
  const YT=[[zr,top-(late?0.17:0.2)],[zr-0.2,top-(late?0.09:0.08)],[0.9,top],[0.4,top+0.01],[zc1+0.05,top],[zc0+0.05,top-0.02],[zc0-0.25,top+(late?0.03:0.06)],[-1.1,top-0.02],[-1.6,top-0.2],[z0,yb+0.2]];
  const ysf=b81Mono(YS.slice().sort((a,b)=>a[0]-b[0])),ytf=b81Mono(YT.slice().sort((a,b)=>a[0]-b[0])),hwf=b81Mono(HW.slice().sort((a,b)=>a[0]-b[0])),ymf=z=>ysf(z)+(ytf(z)-ysf(z))*0.5;
  const Sh=!hi?gp25LoHull(M,col,z0,zr,hwf,ysf,ytf,zc0,zc1,[0.4,-0.7,z0*0.8]):b81Shell(M,{z0,z1:zr,col,n:2.3,tuck:0.08,sL:0.36,endK0:1.5,N:32,hw:hwf,ys:ysf,ym:ymf,yt:ytf,cut:{z0:zc0,z1:zc1,s:0.66},extraZ:[0.9,0.3,-0.3,-1.0],bulk:[[zc1,'#2a2420',-1],[zc0,K.leather,1]],inner:{z0:zc0,z1:zc1,c:shade(K.leather,-0.2)},floor:{xin:0.45}});
  // решётка: большой овал (горизонтальные прутья) или прямоугольник (вертикальные)
  gp25Grille(X,Sh,zr,hwf,ysf,ytf,oval?'round':'vert');
  gp25Chassis(X,{wb,t,rF,rR,twF,twR,yf,yb});
  if(hi){b81Rib(M,t2=>Sh.top(0,0.05+(zr-0.1)*t2),0,1,14,0.014,0.004,K.bright,K.brightMat,{h:0.006});
    gp10Louvres(M,Sh,0.2,0.95,ymf(0.6)-0.02,ymf(0.6)+0.16,late?6:8,'#0e0e10');
    gp10Over(M,Sh,1.15,0.2,(yb+top)/2,0.03,GP10.strap,true);
    // отбортовка по овалу носа
    const P=[];for(let k=0;k<=12;k++)P.push(Sh.pt(zr-0.02,k/12,1));for(let k=11;k>=0;k--)P.push(Sh.pt(zr-0.02,k/12,-1));mTube(M,P.concat([P[0]]),0.012,5,K.paintMat?col:shade(col,0.1),'paint');}
  // кокпит: валик, пол, сиденье, щиток, низкий экран
  const cs=0.66;
  if(hi){[-1,1].forEach(sd=>{const P=[];for(let k=0;k<=12;k++){const z=zc0+(zc1-zc0)*k/12,p=Sh.pt(z,cs,sd);P.push([p[0]+sd*0.006,p[1]+0.008,z]);}mTube(M,P,0.022,6,K.leather,'leather');});
    const P=[];for(let k=0;k<=16;k++){const tt=k/16,sd=tt<0.5?-1:1,u=Math.abs(tt*2-1),p=Sh.pt(zc0,cs+(1-cs)*(1-u),sd);P.push([p[0],p[1]+0.008,zc0-0.004]);}mTube(M,P,0.016,5,K.leather,'leather');}
  const fy=yb+0.06;mFace(M,[[-0.3,fy,zc0+0.02],[0.3,fy,zc0+0.02],[0.3,fy,zc1-0.02],[-0.3,fy,zc1-0.02]],'#241c16','leather',[0,fy-1,0]);
  const ss=yb+(late?0.15:0.2),zS=zc0+0.46;
  if(hi){gp10Seat(X,sx,zS,ss,0.15,0.4,0.28,K.leather);if(!solo)gp10Seat(X,-sx,zS,ss,0.15,0.4,0.28,K.leather);
    const dz=zc1+0.012;mRBox(M,sx-0.2,top-0.2,dz-0.012,sx+0.2,top-0.02,dz,0.01,'#1d1d20','paint');
    [[-0.1,top-0.09,0.04],[0.0,top-0.09,0.04],[0.1,top-0.09,0.04],[-0.05,top-0.165,0.028],[0.05,top-0.165,0.028]].forEach(([gx,gy,gr],i)=>b81Gauge(M,[sx+gx,gy,dz-0.014],[0,0,-1],gr,{val:0.25+i*0.15,ticks:10,face:'#16161a'}));
    const gx0=sx-0.14,gx1=sx+0.14;mFace(M,[[gx0,top+0.01,zc1+0.04],[gx1,top+0.01,zc1+0.04],[gx1-0.02,top+0.1,zc1-0.0],[gx0+0.02,top+0.1,zc1-0.0]],K.glass,'glass',[sx,top+0.05,zc1-1],true);
    mTube(M,[[gx0,top+0.01,zc1+0.04],[gx0+0.02,top+0.1,zc1],[gx1-0.02,top+0.1,zc1],[gx1,top+0.01,zc1+0.04]],0.008,4,K.bright,K.brightMat);
    // тонкая тяга и рычаг справа
    mTube(M,[[sx+0.26,ss+0.1,zS+0.2],[sx+0.26,ss+0.24,zS+0.42]],0.012,4,'#6a6d72','metal');}
  // заголовник-обтекатель за пилотом (1954–1959)
  if(late){const hz=zc0+0.04,P=[{z:hz,p:rsec(0.13,0.1,ytf(hz)-0.04,top+0.17,0.02,0.07,hi?2:1,'n')},{z:-1.2,p:rsec(0.05,0.03,ytf(-1.2)-0.04,top+0.1,0.01,0.02,hi?2:1,'n')},{z:-1.75,p:rsec(0.02,0.01,ytf(-1.75)-0.04,ytf(-1.75)+0.02,0.005,0.008,hi?2:1,'n')}];
    if(!hi)P.pop();mLoft2(M,P,col,'paint');if(hi)mCap(M,P[0],col,'paint',1);}
  if(hi)b81Steer(M,sx,top+0.07,zc1-0.2,0.2,0.62,y);else X.steer(sx,top+0.07,zc1-0.2,0.2,0.62);
  X.drvF(sx,ss+0.02,zS,zc1-0.2+0.08,top+0.07);if(mech)X.mechF(-sx,ss+0.02,zS);X.eyeAt(sx,ss+0.02,zS);
  // выхлоп: хромовая труба вдоль борта с щитком, раструб сзади
  if(hi){const P=[];for(let k=0;k<=10;k++){const z=1.05-k*0.19,[p,nn]=Sh.side(z,ymf(z)-0.09,ex);P.push([p[0]+nn[0]*0.04,p[1]+nn[1]*0.04,z]);}mTube(M,P,0.032,8,GP25.ch,'chrome');
    for(let k=0;k<5;k++){const z=1.05-k*0.15-0.1,[p,nn]=Sh.side(z,ymf(z)-0.09,ex);mTube(M,[[p[0],p[1],z],[p[0]+nn[0]*0.04,p[1],z]],0.018,6,GP25.steel,'metal');}
    const pe=P[P.length-1];mTube(M,[pe,[pe[0]+ex*0.01,pe[1]-0.02,pe[2]-0.14],[ex*(w*0.5),yb+0.05,-1.95]],0.034,8,GP25.ch,'chrome');gp25Tail(M,ex*(w*0.5),yb+0.05,-1.95,ex);}
  else mTube(M,[[ex*(w+0.04),ymf(0.5)-0.05,1.0],[ex*w*0.5,yb+0.05,-1.95]],0.036,3,GP25.ch,'chrome');
  M.exh=[[ex*(w*0.5),yb+0.05,z0+0.1]];
  if(hi)gp25Filler(M,0,Sh.topY(0,-1.25),-1.25);
  // номер в круге: нос сверху, борта, хвост
  if(hi)[-1,1].forEach(sd=>{[[0.88,0.3],[-1.2,0.22]].forEach(([z,dd])=>{const yy=(ysf(z)+ymf(z))/2+0.03,[p,nn]=Sh.side(z,yy,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],dd+0.04,dd,true);});});
  if(hi){const z=zr-0.5,[p,nn]=Sh.top(0,z);X.plate([p[0],p[1]+0.006,p[2]],[0,1,0],[1,0,0],0.34,0.34,true);}
  gp25Stripe(X,Sh,acc,top,zr,z0,ymf,0.1);
  X.tailLamp(0,yb+0.16,z0+0.02);
  M.eyeDown=0.55;return {len:[z0-0.05,zr+0.1],track:t};}

/* ---------- прототип на выносливость 1950–1959: «понтон» с закрытыми колёсами ---------- */
function gp40Proto(X,V){const {M,S,K,hi,y,col}=X,mech=!!S.mech&&hi,sx=mech?0.2:0.04,acc=S.acc,wb=2.3,t=1.46,r=0.33,tw=0.17,zF=wb/2,zR=-wb/2,zf=zF+0.95,z0=-2.05,ex=V.exh;
  X.setWt(hi?'alloy':'wire');[-1,1].forEach(sd=>{X.WH(sd*t/2,r,zF,r,tw,false,true);X.WH(sd*t/2,r,zR,r,tw,false,false);});
  const HW=[[zf,0.36],[zf-0.1,0.56],[zf-0.4,0.74],[zf-0.9,0.83],[zF,0.84],[0.3,0.82],[-0.5,0.83],[zR,0.84],[zR-0.45,0.72],[zR-0.8,0.5],[z0+0.18,0.22],[z0,0]];
  const YS=[[zf,0.2],[zf-0.1,0.18],[-1.2,0.2],[z0+0.3,0.26],[z0,0.34]];
  const YT=[[zf,0.5],[zf-0.3,0.74],[zF,0.83],[0.4,0.82],[0.1,0.8],[-0.3,0.8],[-0.65,0.83],[zR,0.85],[zR-0.5,0.8],[z0+0.3,0.66],[z0,0.52]];
  const YM=[[zf,0.42],[zf-0.1,0.5],[zF,0.76],[0.5,0.72],[0.0,0.72],[zR,0.76],[zR-0.5,0.7],[z0,0.5]];
  const srt=a=>a.slice().sort((p,q)=>p[0]-q[0]),ysf=b81Mono(srt(YS)),ytf=b81Mono(srt(YT)),hwf=b81Mono(srt(HW)),ymr=b81Mono(srt(YM)),ymf=z=>Math.min(ymr(z),ytf(z)-0.04),top=0.8;
  const zc0=-0.62,zc1=0.18;
  const Sh=!hi?gp25LoHull(M,col,z0,zf,hwf,ysf,ytf,zc0,zc1,[0.8,-0.2,-1.2,z0*0.8]):b81Shell(M,{z0,z1:zf,col,n:2.3,tuck:0.07,sL:0.36,endK0:1.5,N:28,hw:hwf,ys:ysf,ym:ymf,yt:ytf,arches:[[zF,r,r+0.045],[zR,r,r+0.045]],
    cut:{z0:zc0,z1:zc1,s:0.86},extraZ:[1.4,0.8,0.3,-0.3,-1.0,-1.5],bulk:[[zc1,'#2a2420',-1],[zc0,K.leather,1]],inner:{z0:zc0,z1:zc1,c:shade(K.leather,-0.2)},floor:{xin:0.45}});
  // низ колёс и тормоза внутри арок
  if(hi)[-1,1].forEach(sd=>[zF,zR].forEach(z=>gp25Drum(X,sd*t/2,r,z,r*0.6,tw*1.1,sd)));
  // овальная пасть и круглые фары под колпаками
  gp25Grille(X,Sh,zf,hwf,ysf,ytf,'vert');
  [-1,1].forEach(sd=>{const lx=sd*0.5,lz=zf-0.15,ly=0.5;
    if(hi){b81Lamp(M,[lx,ly,lz],[sd*0.12,0.02,1],0.1,{rim:'#cfd3d8'});
      mLathe(M,[lx,ly,lz+0.02],'z',[[0.11,0],[0.116,0.035],[0.08,0.07],[0.001,0.09]],14,K.glass,'glass');}
    else mLathe(M,[lx,ly,lz],'z',[[0.09,0],[0.001,0.06]],6,'#e8ead8','lens');});
  const cs=0.88;
  if(hi){[-1,1].forEach(sd=>{const P=[];for(let k=0;k<=12;k++){const z=zc0+(zc1-zc0)*k/12,p=Sh.pt(z,cs,sd);P.push([p[0]+sd*0.006,p[1]+0.008,z]);}mTube(M,P,0.02,6,K.leather,'leather');});
    const P=[];for(let k=0;k<=16;k++){const tt=k/16,sd=tt<0.5?-1:1,u=Math.abs(tt*2-1),p=Sh.pt(zc0,cs+(1-cs)*(1-u),sd);P.push([p[0],p[1]+0.008,zc0-0.004]);}mTube(M,P,0.015,5,K.leather,'leather');
    b81Rib(M,t2=>Sh.top(0,0.2+(zf-0.5)*t2),0,1,14,0.014,0.004,K.bright,K.brightMat,{h:0.006});
    // воздухозаборник-«ноздря» на капоте и жалюзи
    }
  const fy=0.26;mFace(M,[[-0.3,fy,zc0+0.02],[0.3,fy,zc0+0.02],[0.3,fy,zc1-0.02],[-0.3,fy,zc1-0.02]],'#241c16','leather',[0,fy-1,0]);
  const ss=0.4,zS=-0.2;
  if(hi){gp10Seat(X,sx,zS,ss,0.15,0.4,0.28,K.leather);
    const dz=zc1+0.012;mRBox(M,sx-0.22,top-0.2,dz-0.012,sx+0.22,top-0.03,dz,0.01,'#1d1d20','paint');
    [[-0.12,top-0.1,0.04],[0.0,top-0.1,0.04],[0.12,top-0.1,0.04],[-0.06,top-0.17,0.026],[0.06,top-0.17,0.026]].forEach(([gx,gy,gr],i)=>b81Gauge(M,[sx+gx,gy,dz-0.014],[0,0,-1],gr,{val:0.2+i*0.17,ticks:10,face:'#16161a'}));
    // низкое обтекаемое стекло
    const gx0=sx-0.3,gx1=sx+0.3;mFace(M,[[gx0,top+0.0,zc1+0.05],[gx1,top+0.0,zc1+0.05],[gx1-0.04,top+0.13,zc1-0.02],[gx0+0.04,top+0.13,zc1-0.02]],K.glass,'glass',[sx,top+0.06,zc1-1],true);
    mTube(M,[[gx0,top+0.0,zc1+0.05],[gx0+0.04,top+0.13,zc1-0.02],[gx1-0.04,top+0.13,zc1-0.02],[gx1,top+0.0,zc1+0.05]],0.009,4,K.bright,K.brightMat);}
  if(hi)b81Steer(M,sx,0.78,zc1-0.22,0.19,0.55,y);else X.steer(sx,0.78,zc1-0.22,0.19,0.55);
  X.drvF(sx,ss+0.02,zS,zc1-0.22+0.08,0.78);if(mech)X.mechF(-sx,ss+0.02,zS);X.eyeAt(sx,ss+0.02,zS);
  // плавник за водителем (с 1953 года) и заголовник
  const fin=y>=1953,hz=zc0+0.02,fz=[hz,-1.0,-1.55,z0+0.25],fh=[0.14,0.24,0.3,0.06];
  const FP=fz.map((z,i)=>({z,p:rsec(i?0.05-i*0.008:0.16,i?0.03:0.12,ytf(z)-0.04,ytf(z)+(fin?fh[i]:(i?0.01:0.14)),0.01,0.02,hi?2:1,'n')}));
  mLoft2(M,FP,col,'paint');mCap(M,FP[0],col,'paint',1);
  // выхлопная труба под порогом справа/слева
  if(hi){mTube(M,[[ex*0.82,0.24,-0.2],[ex*0.9,0.2,-0.7],[ex*0.9,0.2,-1.1]],0.04,8,GP25.ch,'chrome');gp25Tail(M,ex*0.9,0.2,-1.1,ex);}
  M.exh=[[ex*0.9,0.2,-1.3]];
  // номер в круге: нос, борта, хвост
  if(hi){[-1,1].forEach(sd=>{[[0.45,0.34],[-1.3,0.26]].forEach(([z,dd])=>{const yy=(ysf(z)+ymf(z))/2+0.1,[p,nn]=Sh.side(z,yy,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],dd+0.04,dd,true);});});
    const [p,nn]=Sh.top(0,zf-0.55);X.plate([p[0],p[1]+0.006,p[2]],[0,1,0],[1,0,0],0.38,0.38,true);}
  gp25Stripe(X,Sh,acc,top,zf,z0,ymf,0.1);
  if(hi)[-1,1].forEach(sd=>{const [p,nn]=Sh.side(-1.75,0.5,sd);X.tailLamp(p[0]+nn[0]*0.01,p[1],p[2]);});else X.tailLamp(0,0.55,z0+0.05);
  M.eyeDown=0.55;return {len:[z0-0.05,zf+0.05],track:t+0.1};}
