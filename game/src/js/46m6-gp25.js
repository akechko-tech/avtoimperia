/* ===== 0.81 · 3D (81.6): гоночные машины Гран-при и больших гонок 1925–1939 =====
   Продолжение 46m5-gp10.js (1901–1924). Один вид gp25, две эпохи:
   1925–1933 — узкий корпус, длинный капот с кожаными ремнями и жалюзи, высокий радиатор, воздухозаборник нагнетателя на капоте,
               хвост-«пуля» (или с запаской), выхлопная труба вдоль борта, проволочные колёса с крупными тормозными барабанами;
   1934–1939 — обтекаемый одноместный корпус «сигарой», решётка-«щит» с хромовой рамкой, независимая передняя подвеска
               (поперечные рычаги и пружины видны у колёс), широкие барабаны, низкий подголовник, номер в круге.
   Облик марок (mqLook): радиатор/решётка, хвост (point — пуля, round — со стопкой запасок, boat — «лодка», long — длинный), число запасок, сторона выхлопа, «горб».
   Механик — только если S.mech (гонки на выносливость). Эмблем марок нет — только цвет, полоса страны (S.acc) и номер.
   Выбор: S.style==='gp1925' и год до 1939 (с 1940-го — формульная машина 46k-formula80.js). Формула 1934–1939 у этого же стиля берётся сюда:
   её выбирал workKind80 по (style, y), а реестр B81_PICK идёт раньше. */

B81_PICK.push(S=>S&&S.style==='gp1925'&&(S.y||1925)<=1939?'gp25':'');

const GP25={steel:'#3e3f43',ch:'#9ea3aa'};

// Тормозной барабан внутри обода проволочного колеса: корпус с рёбрами охлаждения и щит
function gp25Drum(X,cx,cy,cz,R,hw,sd){const {M,hi}=X;if(!hi)return;
  const xo=cx-sd*hw*0.1,xi=cx-sd*hw*0.72;
  mLathe(M,[0,cy,cz],'x',[[0.001,xi],[R*0.96,xi],[R,xi+sd*hw*0.12],[R,xo-sd*hw*0.08],[R*0.9,xo],[0.001,xo]],20,'#4a4c50','metal',{ref:()=>[cx,cy,cz]});
  for(let k=1;k<=3;k++){const xx=xi+(xo-xi)*(0.2+0.2*k);mLathe(M,[0,cy,cz],'x',[[R*1.0,xx],[R*1.045,xx],[R*1.045,xx+sd*0.008],[R*1.0,xx+sd*0.008]],20,'#5a5c60','metal',{ref:()=>[cx,cy,cz]});}
  mLathe(M,[0,cy,cz],'x',[[R*1.06,xi],[R*1.06,xi+sd*0.012],[0.001,xi+sd*0.012]],20,'#2a2b2e','metal',{ref:()=>[cx,cy,cz]});}
// Пружина: витки вокруг прямой a—b
function gp25Coil(M,a,b,r,turns,tr,col){if(!MLOD)return;const P=[],n=turns*7,d=b81sub(b,a),L=Math.hypot(d[0],d[1],d[2])||1,Z=b81nrm(d),U=b81nrm(b81crs(Z,Math.abs(Z[0])<0.9?[1,0,0]:[0,0,1])),V=b81crs(Z,U);
  for(let k=0;k<=n;k++){const t=k/n,ang=t*turns*Math.PI*2;P.push([a[0]+d[0]*t+(U[0]*Math.cos(ang)+V[0]*Math.sin(ang))*r,a[1]+d[1]*t+(U[1]*Math.cos(ang)+V[1]*Math.sin(ang))*r,a[2]+d[2]*t+(U[2]*Math.cos(ang)+V[2]*Math.sin(ang))*r]);}
  mTube(M,P,tr,4,col||'#7c7f84','metal');}
// Горловина-цилиндр с латунной крышкой для бака; здесь — хромовая «пробка»
function gp25Filler(M,x,y,z){mLathe(M,[x,y,z],'y',[[0.001,0],[0.045,0],[0.045,0.016],[0.03,0.024],[0.03,0.04],[0.001,0.044]],MLOD?12:6,'#cfd3d8','chrome');}
// Воздухозаборник нагнетателя: труба с раструбом на капоте
function gp25Intake(X,x,top,z0,z1,ex){const {M,hi}=X;
  mTube(M,hi?[[x,top-0.02,z0],[x,top+0.07,z0+0.1],[x,top+0.14,(z0+z1)/2],[x,top+0.15,z1-0.06]]:[[x,top+0.0,z0],[x,top+0.15,z1-0.06]],0.05,hi?10:3,'#b9bec4','chrome');
  mLathe(M,[x,top+0.15,z1-0.06],'z',hi?[[0.05,0],[0.065,0.05],[0.092,0.1],[0.098,0.125]]:[[0.05,0],[0.098,0.125]],hi?14:6,'#b9bec4','chrome',{two:true});
  if(hi){mLathe(M,[x,top+0.15,z1+0.0],'z',[[0.085,0.0],[0.06,-0.02],[0.001,-0.03]],10,'#151516','matte');
    [z0+0.12,z1-0.18].forEach(zz=>mTube(M,[[x,top+0.03,zz],[x+ex*0.0,top+0.1,zz]],0.012,4,GP25.steel,'metal'));
    mLathe(M,[x,top+0.07,z0+0.15],'y',[[0.06,0],[0.062,0.012],[0.06,0.024]],12,'#9ea3aa','chrome');}}
// Круглая тормозная/топливная мелочь на борту: латунная трубка к раструбу (хвост выхлопа)
function gp25Tail(M,x,y,z,e,col){mLathe(M,[x,y,z],'z',[[0.04,0],[0.05,-0.06],[0.075,-0.18],[0.08,-0.22]],MLOD?12:6,col||GP25.ch,'chrome',{two:true});}

B81_KINDS.gp25=function(X){const V=mqLook(X.S);return X.S.y>=1934?gp25Mono(X,V):gp25Open(X,V);};

/* ---------- 1925–1933 ---------- */
// простой корпус для дальнего вида: пять-шесть шпангоутов и тёмная ниша кокпита
function gp25LoHull(M,col,z0,z1,hwf,ysf,ytf,zc0,zc1,zm){const zs=[z1].concat(zm,[z0+0.03]).filter((z,i,a)=>i===0||z<a[i-1]-0.05);
  const S=zs.map(z=>({z,p:rsec(Math.max(0.01,hwf(z)),Math.max(0.01,hwf(z))*0.95,ysf(z),Math.max(ytf(z),ysf(z)+0.04),0.04,0.1,1,'o')}));mLoft2(M,S,col,'paint',{wrap:true});mCap(M,S[0],col,'paint',1);
  const fy=ytf(-0.3)-0.02;mFace(M,[[-0.28,fy,zc1],[0.28,fy,zc1],[0.3,fy-0.01,zc0],[-0.3,fy-0.01,zc0]],'#1a1512','leather',[0,0,-0.35]);return null;}
function gp25LoSpare(M,y,z,r){mLathe(M,[0,y,z],'z',[[r,-0.05],[r,0.05]],8,'#141416','paint');}
function gp25Open(X,V){const {M,S,K,hi,y,col}=X,e=(y-1925)/8,wb=2.5+e*0.08,t=1.32,r=0.375,yf=r+0.07,tw=0.125;
  X.chassis(wb,t,r,r,tw,{yf,fw:0.3,zEng0:0.2,zEng1:wb/2});
  const zr=wb/2+0.12,top=0.98-e*0.07,w=0.265+e*0.02,yb=yf-0.02,tl=V.tail,rk=V.rad&&V.rad!=='dash'&&V.rad!=='coil'?V.rad:'vert',acc=S.acc;
  const mech=!!S.mech&&!V.solo,solo=!mech,sx=solo?0.08:0.16,zc0=-0.7,zc1=0.04,ex=V.exh;
  let z0,HW,YS,YT;const T0=[[zr,0],[zr-0.006,w*0.93],[zr-0.05,w-0.005],[0.5,w+0.02],[0.05,w+0.08],[-0.4,w+0.1]];
  if(tl==='round'){z0=-1.3;HW=T0.concat([[-0.95,w+0.08],[-1.15,w+0.03],[-1.25,w*0.7],[-1.29,w*0.3],[z0,0]]);YS=[[zr,yb],[-1.1,yb],[z0,yb+0.1]];YT=[[zr,top-0.03],[0.5,top],[0.1,top+0.01],[-0.3,top-0.05],[-0.8,top-0.08],[-1.15,top-0.13],[z0,top-0.2]];}
  else if(tl==='boat'){z0=-1.7;HW=T0.concat([[-0.9,w+0.06],[-1.3,w*0.55],[-1.6,w*0.14],[z0,0]]);YS=[[zr,yb],[-0.7,yb],[-1.3,yb+0.14],[z0,yb+0.4]];YT=[[zr,top-0.03],[0.5,top],[0.1,top+0.01],[-0.3,top-0.05],[-0.9,top-0.07],[-1.3,top-0.11],[z0,yb+0.46]];}
  else if(tl==='long'){z0=-2.35;HW=T0.concat([[-0.9,w+0.07],[-1.5,w*0.62],[-2.0,w*0.3],[-2.3,w*0.05],[z0,0]]);YS=[[zr,yb],[-1.2,yb],[-1.9,yb+0.16],[z0,yb+0.38]];YT=[[zr,top-0.03],[0.5,top],[0.1,top+0.01],[-0.3,top-0.05],[-0.9,top-0.07],[-1.5,top-0.12],[-2.0,top-0.2],[z0,yb+0.44]];}
  else{z0=-1.68;HW=T0.concat([[-0.9,w+0.06],[-1.2,w*0.62],[-1.45,w*0.28],[-1.62,w*0.06],[z0,0]]);YS=[[zr,yb],[-1.0,yb],[-1.4,yb+0.12],[z0,yb+0.3]];YT=[[zr,top-0.03],[0.5,top],[0.1,top+0.01],[-0.3,top-0.05],[-0.9,top-0.09],[-1.3,top-0.16],[z0,yb+0.36]];}
  const ysf=b81Mono(YS.slice().sort((a,b)=>a[0]-b[0])),ytf=b81Mono(YT.slice().sort((a,b)=>a[0]-b[0])),hwf=b81Mono(HW.slice().sort((a,b)=>a[0]-b[0])),ymf=z=>ysf(z)+(ytf(z)-ysf(z))*0.52;
  const Sh=!hi?gp25LoHull(M,col,z0,zr,hwf,ysf,ytf,zc0,zc1,[0.45,-0.3,-0.95,z0*0.78]):b81Shell(M,{z0,z1:zr,col,n:2.6,tuck:0.07,sL:0.34,endK0:1.5,N:30,hw:hwf,ys:ysf,ym:ymf,yt:ytf,cut:{z0:zc0,z1:zc1,s:0.64},extraZ:[0.3,-0.3,-0.95],bulk:[[zc1,'#2a2420',-1],[zc0,K.leather,1]],inner:{z0:zc0,z1:zc1,c:shade(K.leather,-0.2)},floor:{xin:0.45}});
  
  // радиатор: высокий и узкий, хромированная рамка, заводская пробка
  X.radiator(zr,w,yb+0.06,top+0.02,rk,{});
  const yc=(yb+top)/2;
  if(hi){[-1,1].forEach(sd=>mTube(M,[[sd*0.2,yb+0.1,zr-0.02],[sd*0.24,yb,zr-0.4]],0.011,4,GP25.steel,'metal'));
    b81Rib(M,t2=>Sh.top(0,0.05+(zr-0.1)*t2),0,1,12,0.015,0.004,K.bright,K.brightMat,{h:0.007});
    gp10Louvres(M,Sh,0.14,0.82,ysf(zr)+0.1,ymf(0.5)-0.02,V.louv?Math.min(9,V.louv+3):9,'#0e0e10');
    gp10Over(M,Sh,0.45,0.2,yc,0.032,GP10.strap,true);gp10Over(M,Sh,0.98,0.2,yc,0.032,GP10.strap,true);if(V.straps)gp10Over(M,Sh,1.2,0.2,yc,0.03,GP10.strap,true);}
  
  // нагнетатель: воздухозаборник на капоте (с 1927 года), у части марок — раньше
  if(y>=1927)gp25Intake(X,-ex*0.08,top,0.5,1.12,ex);
  
  // кокпит: кожаный валик по краю, пол, ковши
  const cs=0.64;
  if(hi){[-1,1].forEach(sd=>{const P=[];for(let k=0;k<=12;k++){const z=zc0+(zc1-zc0)*k/12,p=Sh.pt(z,cs,sd);P.push([p[0]+sd*0.006,p[1]+0.008,z]);}mTube(M,P,0.022,6,K.leather,'leather');});
    const P=[];for(let k=0;k<=16;k++){const tt=k/16,sd=tt<0.5?-1:1,u=Math.abs(tt*2-1),p=Sh.pt(zc0,cs+(1-cs)*(1-u),sd);P.push([p[0],p[1]+0.008,zc0-0.004]);}mTube(M,P,0.016,5,K.leather,'leather');}
  const fy=yb+0.1;mFace(M,[[-0.3,fy,zc0+0.02],[0.3,fy,zc0+0.02],[0.3,fy,zc1-0.02],[-0.3,fy,zc1-0.02]],'#241c16','leather',[0,fy-1,0]);
  const ss=yb+0.24,zS=-0.12;if(hi){gp10Seat(X,sx,zS,ss,0.14,0.42,0.3,K.leather);if(!solo)gp10Seat(X,-sx,zS,ss,0.14,0.42,0.3,K.leather);}
  // щиток: круглые приборы в хромовых ободках на тёмной доске
  if(hi){const dz=zc1+0.012,x0=solo?sx-0.18:-0.3,x1=solo?sx+0.18:0.3;mRBox(M,x0,top-0.27,dz-0.014,x1,top-0.012,dz,0.01,'#1d1d20','paint');
    [[sx-0.07,top-0.1,0.034],[sx+0.06,top-0.1,0.034],[sx-0.005,top-0.19,0.026]].forEach(([gx,gy,gr],i)=>b81Gauge(M,[gx,gy,dz-0.016],[0,0,-1],gr,{val:0.3+i*0.2,ticks:10,face:'#16161a'}));
    if(!solo)[[-sx-0.06,top-0.1,0.034],[-sx+0.06,top-0.1,0.034]].forEach(([gx,gy,gr],i)=>b81Gauge(M,[gx,gy,dz-0.016],[0,0,-1],gr,{val:0.5,ticks:10,face:'#16161a'}));}
  // низкий складной экран и небольшой обтекатель перед водителем
  if(hi){const gx0=sx-0.13,gx1=sx+0.13;mFace(M,[[gx0,top+0.03,zc1+0.04],[gx1,top+0.03,zc1+0.04],[gx1-0.01,top+0.17,zc1-0.01],[gx0+0.01,top+0.17,zc1-0.01]],K.glass,'glass',[sx,top+0.1,zc1-1],true);
    mTube(M,[[gx0,top+0.03,zc1+0.04],[gx0+0.01,top+0.17,zc1-0.01],[gx1-0.01,top+0.17,zc1-0.01],[gx1,top+0.03,zc1+0.04]],0.009,4,K.bright,K.brightMat);}
  // «горб» за головой пилота
  if(V.hump||tl==='point'&&!mech){const n3=hi?3:1;mLoft2(M,[{z:zc0,dx:sx,p:rsec(0.13,0.1,top-0.1,top+0.2,0.02,0.1,n3,'n')},{z:zc0-0.35,dx:sx,p:rsec(0.1,0.07,top-0.1,top+0.1,0.02,0.07,n3,'n')},{z:zc0-0.7,dx:sx,p:rsec(0.04,0.03,top-0.12,top-0.04,0.01,0.02,n3,'n')}],col,'paint');}
  
  if(hi)b81Steer(M,sx,top+0.12,0.0,0.19,0.95,1930);else X.steer(sx,top+0.12,0.0,0.19,0.95);
  X.drvF(sx,yb+0.28,-0.2,0.08,top+0.12);if(mech)X.mechF(-sx,yb+0.28,-0.2);X.eyeAt(sx,yb+0.28,-0.2);
  if(y<1930)gp10Levers(M,w+0.12,yb+0.2,-0.4,ex);
  
  // колёса: крупные тормозные барабаны
  gp25Wheels(X,wb,t,r,tw,0.12);
  // фары — только у машин на выносливость (механик)
  if(mech&&hi)[-1,1].forEach(sd=>{mTube(M,[[sd*0.2,yb+0.3,zr-0.05],[sd*0.34,yb+0.34,zr+0.0]],0.012,4,GP25.steel,'metal');b81Lamp(M,[sd*0.36,yb+0.34,zr-0.02],[0,0,1],0.075,{});});
  // выхлоп: хромовая труба вдоль борта на кронштейнах
  const xe=ex*(w+0.1);
  if(hi){mTube(M,[[ex*(w+0.04),ysf(0.6)+0.14,0.8],[xe+ex*0.02,yb+0.17,0.55],[xe+ex*0.06,yb+0.12,0.3]],0.042,8,GP25.ch,'chrome');
}
  mTube(M,[[xe,yb+0.12,0.6],[ex*(w+0.16),yb+0.1,-0.2],[ex*(w+0.17),yb+0.08,-1.1]],0.04,hi?8:4,GP25.ch,'chrome');
  if(hi){[0.1,-0.5].forEach(zz=>mTube(M,[[ex*(w+0.12),yb+0.1,zz],[ex*(w+0.07),yb+0.28,zz]],0.008,4,GP25.steel,'metal'));
    // накладка-щиток от ожога над трубой
    mTube(M,[[ex*(w+0.2),yb+0.2,0.35],[ex*(w+0.2),yb+0.2,-0.9]],0.007,4,'#d8dde2','chrome');
    gp25Tail(M,ex*(w+0.17),yb+0.08,-1.1,ex);}
  M.exh=[[ex*(w+0.17),yb+0.08,-1.34]];
  
  // запаска и хвост
  let lz=Math.max(z0+0.06,-1.52),lx=-ex*0.12,ly=yb+0.2,zt=z0;
  if(tl==='round'&&!hi){const n=V.spare>1?2:1;for(let k=0;k<n;k++)gp25LoSpare(M,yb+r+0.02,z0-0.1-k*0.12,r);lx=-ex*0.22;ly=yb+0.02;lz=z0-0.02;zt=z0-0.1-n*0.12-0.1;}
  else if(tl==='round'){gp10Spares(X,Math.max(1,V.spare>1?2:1),yb+r+0.02,z0-0.1,r,0.12);lx=-ex*0.22;ly=yb+0.02;lz=z0-0.02;zt=z0-0.1-(V.spare>1?0.24:0.12)-0.1;}
  else if(tl!=='long'&&(tl==='boat'?V.spare>0:(V.spare>1&&y<=1929))){const zz=tl==='boat'?-1.0:-1.08;if(hi)X.spare(0,top-0.02,zz,r,0.1,'z');else gp25LoSpare(M,top-0.02,zz,r);if(hi){gp10Ring(M,[0,top-0.02,zz],'z',r+0.012,0.012,GP10.strap);[-1,1].forEach(sd=>mTube(M,[[sd*0.1,top-0.18,zz],[sd*0.1,top-0.02-r*0.9,zz]],0.012,4,GP25.steel,'metal'));}}
  if(hi){const zf=tl==='long'?-1.3:-1.0;gp25Filler(M,tl==='long'||tl==='round'?0:0.16,Sh.topY(tl==='long'||tl==='round'?0:0.16,tl==='long'||tl==='round'?zf:-0.62),tl==='long'||tl==='round'?zf:-0.62);}
  if(tl==='long'&&hi){mTube(M,[[sx,top+0.1,-0.1],[sx+0.12,top+0.42,0.05]],0.01,4,'#8a8f96','chrome');mFace(M,[[sx+0.04,top+0.38,0.07],[sx+0.14,top+0.38,0.04],[sx+0.14,top+0.45,0.04],[sx+0.04,top+0.45,0.07]],'#d8dde2','chrome',[sx,top+0.43,-1],true);}
  // номер: круги на капоте и хвосте; полоса цвета страны
  if(hi)[-1,1].forEach(sd=>{[[0.98,(ysf(0.98)+ymf(0.98))/2+0.02,0.26],[-0.8,(ysf(-0.8)+ymf(-0.8))/2+0.02,0.2]].forEach(([z,yy,dd])=>{const [p,nn]=Sh.side(z,yy,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],dd+0.04,dd,true);});});gp25Stripe(X,Sh,acc,top,zr,z0,ymf,0.1);
  X.tailLamp(lx,ly,lz);
  M.eyeDown=0.55;return {len:[Math.min(-1.62,zt-0.04),zr+0.1],track:t};}

// колёса: барабаны и цвет страны на ободе не нужны — только барабаны
function gp25Wheels(X,wb,t,r,tw,k){const hi=X.hi;if(!hi)return;[-1,1].forEach(sd=>[wb/2,-wb/2].forEach(z=>gp25Drum(X,sd*t/2,r,z,r*(X.S.y>=1930?0.6:0.68)*0.93,tw*1.0,sd)));}
// полоса цвета страны по капоту и бортам
function gp25Stripe(X,Sh,acc,top,zr,z0,ymf,wid){const {M,hi}=X;if(!acc)return;
  if(!hi){mTube(M,[[0,top+0.014,0.06],[0,top+0.014,zr-0.04]],0.035,3,acc,'paint');return;}
  [-1,1].forEach(sd=>b81Rib(M,t2=>Sh.side(zr-0.15-(zr-0.15-(z0*0.5))*t2,ymf(0.3)-0.04,sd),0,1,16,0.035,0.003,acc,'paint',{}));
  b81Rib(M,t2=>{const [p,nn]=Sh.top(0,0.1+(zr-0.14)*t2);return [p,nn];},0,1,12,0.05,0.003,acc,'paint',{});}

/* ---------- 1934–1939: обтекаемый одноместный корпус ---------- */
function gp25Mono(X,V){const {M,S,K,hi,y,col}=X,e=(y-1934)/5,wb=2.68+e*0.06,t=1.4,rF=0.385,rR=0.4,yf=0.33,twF=0.15,twR=0.17,acc=S.acc;
  const mech=!!S.mech&&!V.solo,solo=!mech,sx=solo?0:0.17,zr=wb/2+0.38,top=0.93-e*0.04,w=0.34+(mech?0.06:0)+e*0.01,yb=0.37,tl=V.tail,ex=V.exh;
  const zc0=-0.68,zc1=0.3,z0=tl==='long'?-2.25:-2.0;
  // профили: нос — овальный «щит», максимум ширины у кокпита, хвост — капля; подголовник — выпуклость сразу за кокпитом
  const HW=[[zr,w*0.52],[zr-0.05,w*0.66],[zr-0.3,w*0.9],[0.45,w],[0.0,w+0.01],[-0.5,w*0.94],[-1.0,w*0.78],[-1.5,w*0.5],[z0+0.3,w*0.2],[z0,0]];
  const YS=[[zr,yb+0.01],[0.2,yb],[-1.2,yb],[-1.7,yb+0.04],[z0,yb+0.1]];
  const YT=[[zr,top-0.14],[zr-0.2,top-0.05],[0.9,top],[0.4,top+0.01],[zc1+0.05,top],[zc0+0.05,top-0.02],[zc0-0.25,top+0.07],[-1.1,top+0.0],[-1.6,top-0.2],[z0,yb+0.19]];
  const ysf=b81Mono(YS.slice().sort((a,b)=>a[0]-b[0])),ytf=b81Mono(YT.slice().sort((a,b)=>a[0]-b[0])),hwf=b81Mono(HW.slice().sort((a,b)=>a[0]-b[0])),ymf=z=>ysf(z)+(ytf(z)-ysf(z))*0.5;
  const Sh=!hi?gp25LoHull(M,col,z0,zr,hwf,ysf,ytf,zc0,zc1,[0.4,-0.7,z0*0.8]):b81Shell(M,{z0,z1:zr,col,n:2.3,tuck:0.08,sL:0.36,endK0:1.5,N:32,hw:hwf,ys:ysf,ym:ymf,yt:ytf,cut:{z0:zc0,z1:zc1,s:0.66},extraZ:[0.9,0.3,-0.3,-1.0],bulk:[[zc1,'#2a2420',-1],[zc0,K.leather,1]],inner:{z0:zc0,z1:zc1,c:shade(K.leather,-0.2)},floor:{xin:0.45}});
  
  // решётка-«щит» с рамкой и прутьями
  gp25Grille(X,Sh,zr,hwf,ysf,ytf,V.rad);
  // шасси: независимая передняя подвеска, задний мост на рессорах, барабаны шире
  gp25Chassis(X,{wb,t,rF,rR,twF,twR,yf,yb});
  
  // жалюзи, шов, ремень капота
  if(hi){b81Rib(M,t2=>Sh.top(0,0.05+(zr-0.1)*t2),0,1,14,0.014,0.004,K.bright,K.brightMat,{h:0.006});
    gp10Louvres(M,Sh,0.2,0.95,ymf(0.6)-0.02,ymf(0.6)+0.16,8,'#0e0e10');
    gp10Over(M,Sh,1.15,0.2,(yb+top)/2,0.03,GP10.strap,true);}
  // кокпит: кожаный валик, пол, сиденье, приборы, экран, подголовник
  const cs=0.66;
  if(hi){[-1,1].forEach(sd=>{const P=[];for(let k=0;k<=12;k++){const z=zc0+(zc1-zc0)*k/12,p=Sh.pt(z,cs,sd);P.push([p[0]+sd*0.006,p[1]+0.008,z]);}mTube(M,P,0.022,6,K.leather,'leather');});
    const P=[];for(let k=0;k<=16;k++){const tt=k/16,sd=tt<0.5?-1:1,u=Math.abs(tt*2-1),p=Sh.pt(zc0,cs+(1-cs)*(1-u),sd);P.push([p[0],p[1]+0.008,zc0-0.004]);}mTube(M,P,0.016,5,K.leather,'leather');}
  const fy=yb+0.08;mFace(M,[[-0.3,fy,zc0+0.02],[0.3,fy,zc0+0.02],[0.3,fy,zc1-0.02],[-0.3,fy,zc1-0.02]],'#241c16','leather',[0,fy-1,0]);
  const ss=yb+0.2,zS=-0.22;if(hi){gp10Seat(X,sx,zS,ss,0.15,0.4,0.28,K.leather);if(!solo)gp10Seat(X,-sx,zS,ss,0.15,0.4,0.28,K.leather);
    const dz=zc1+0.012;mRBox(M,sx-0.2,top-0.2,dz-0.012,sx+0.2,top-0.02,dz,0.01,'#1d1d20','paint');
    [[-0.1,top-0.09,0.04],[0.0,top-0.09,0.04],[0.1,top-0.09,0.04],[-0.05,top-0.165,0.028],[0.05,top-0.165,0.028]].forEach(([gx,gy,gr],i)=>b81Gauge(M,[sx+gx,gy,dz-0.014],[0,0,-1],gr,{val:0.25+i*0.15,ticks:10,face:'#16161a'}));
    // низкий обтекаемый экран
    const gx0=sx-0.14,gx1=sx+0.14;mFace(M,[[gx0,top+0.01,zc1+0.04],[gx1,top+0.01,zc1+0.04],[gx1-0.02,top+0.12,zc1-0.0],[gx0+0.02,top+0.12,zc1-0.0]],K.glass,'glass',[sx,top+0.06,zc1-1],true);
    mTube(M,[[gx0,top+0.01,zc1+0.04],[gx0+0.02,top+0.12,zc1],[gx1-0.02,top+0.12,zc1],[gx1,top+0.01,zc1+0.04]],0.008,4,K.bright,K.brightMat);}
  
  if(hi)b81Steer(M,sx,top+0.07,0.05,0.2,0.62,1936);else X.steer(sx,top+0.07,0.05,0.2,0.62);
  X.drvF(sx,yb+0.22,-0.26,0.08,top+0.07);if(mech)X.mechF(-sx,yb+0.22,-0.26);X.eyeAt(sx,yb+0.22,-0.26);
  
  // выхлоп: хромовая труба вдоль борта, прилегающая к корпусу, с раструбом сзади
  if(hi){const P=[];for(let k=0;k<=10;k++){const z=1.05-k*0.19,[p,nn]=Sh.side(z,ymf(z)-0.09,ex);P.push([p[0]+nn[0]*0.04,p[1]+nn[1]*0.04,z]);}mTube(M,P,0.032,8,GP25.ch,'chrome');
    for(let k=0;k<4;k++){const z=1.05-k*0.19*0.7-0.1,[p,nn]=Sh.side(z,ymf(z)-0.09,ex);mTube(M,[[p[0]+nn[0]*0.0,p[1],z],[p[0]+nn[0]*0.04,p[1],z]],0.018,6,GP25.steel,'metal');}
    const pe=P[P.length-1];mTube(M,[pe,[pe[0]+ex*0.01,pe[1]-0.02,pe[2]-0.14],[ex*(w*0.5),yb+0.05,-1.95]],0.034,8,GP25.ch,'chrome');gp25Tail(M,ex*(w*0.5),yb+0.05,-1.95,ex);}
  else mTube(M,[[ex*(w+0.04),ymf(0.5)-0.05,1.0],[ex*(w+0.05),ymf(-0.8)-0.05,-0.9],[ex*w*0.5,yb+0.05,-1.95]],0.036,4,GP25.ch,'chrome');M.exh=[[ex*(w*0.5),yb+0.05,-2.0]];
  // горловина бака сзади, номер в круге на носу, бортах и хвосте
  if(hi)gp25Filler(M,0,Sh.topY(0,-1.15),-1.15);
  if(hi)[-1,1].forEach(sd=>{[[0.88,0.3],[-1.15,0.22]].forEach(([z,dd])=>{const yy=(ysf(z)+ymf(z))/2+0.03,[p,nn]=Sh.side(z,yy,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],dd+0.04,dd,true);});});
  if(hi){const z=zr-0.5,[p,nn]=Sh.top(0,z);X.plate([p[0],p[1]+0.006,p[2]],[0,1,0],[1,0,0],0.34,0.34,true);}
  gp25Stripe(X,Sh,acc,top,zr,z0,ymf,0.1);
  X.tailLamp(ex*0.0,yb+0.18,z0+0.02);
  M.eyeDown=0.55;return {len:[z0-0.05,zr+0.1],track:t};}

// решётка-«щит» на носу: тёмный проём с хромовой рамкой по линии корпуса и прутьями
function gp25Grille(X,Sh,zr,hwf,ysf,ytf,kind){const {M,K,hi}=X;
  if(!hi){const w=hwf(zr)*0.9,y0=ysf(zr)+0.03,y1=ytf(zr)-0.02;mFace(M,[[-w,y0,zr+0.004],[w,y0,zr+0.004],[w*0.9,y1,zr+0.004],[-w*0.9,y1,zr+0.004]],'#121315','matte',[0,(y0+y1)/2,zr-1]);return;}
  const P=[];for(let k=0;k<=12;k++)P.push(Sh.pt(zr-0.006,k/12,1));for(let k=11;k>=0;k--)P.push(Sh.pt(zr-0.006,k/12,-1));
  mFace(M,P.map(p=>[p[0]*0.94,(p[1]-(ysf(zr)+ytf(zr))/2)*0.94+(ysf(zr)+ytf(zr))/2,p[2]+0.001]),'#121315','matte',[0,(ysf(zr)+ytf(zr))/2,zr-1]);
  const Q=P.concat([P[0]]).map(p=>[p[0],p[1],p[2]+0.004]);mTube(M,Q,0.014,6,'#d6dadf','chrome');
  const yc=(ysf(zr)+ytf(zr))/2;
  const nb=kind==='round'||kind==='honey'?0:7,half=hwf(zr)*0.82;
  for(let k=-Math.floor(nb/2);k<=Math.floor(nb/2)&&nb;k++){const x=k*half/(nb/2),y0=ysf(zr)+0.04,y1=Sh.topY(x,zr)-0.03;mTube(M,[[x,y0,zr+0.002],[x,y1,zr+0.002]],0.0055,4,'#8d9298','chrome');}
  if(kind==='round'||kind==='honey'||kind==='vee'){const nh=kind==='honey'?6:4;for(let k=1;k<nh;k++){const yy=ysf(zr)+0.03+(ytf(zr)-ysf(zr)-0.06)*k/nh,xx=Sh.secX(zr,yy)*0.9;mTube(M,[[-xx,yy,zr+0.002],[xx,yy,zr+0.002]],0.0055,4,'#8d9298','chrome');}}
  if(kind==='vee')mTube(M,[[0,ysf(zr)+0.03,zr+0.004],[0,ytf(zr)-0.03,zr+0.004]],0.01,5,'#d6dadf','chrome');
  // небольшой лючок для рукоятки и фары-«зенки» на крыльях не рисуем: у гоночной машины их нет
}
// шасси 1934–1939: колёса, поперечные рычаги, пружины, амортизаторы, задний мост, лонжероны
function gp25Chassis(X,o){const {M,K,hi}=X,{wb,t,rF,rR,twF,twR,yf,yb}=o,zF=wb/2,zR=-wb/2,fw=0.26;
  [-1,1].forEach(sd=>{X.WH(sd*t/2,rF,zF,rF,twF,false,true);X.WH(sd*t/2,rR,zR,rR,twR,false,false);});
  // лонжероны
  if(!hi)return;
  [-1,1].forEach(sd=>mRBox(M,sd*fw-0.03,yb-0.14,zR-0.3,sd*fw+0.03,yb-0.04,zF+0.25,0.012,K.chassis,'paint'));
  // задний мост — труба с дифференциалом и рессорами (де Дион)
  mTube(M,[[-t/2+0.06,rR,zR],[t/2-0.06,rR,zR]],0.04,8,K.chassis,'paint');
  mLathe(M,[0,rR,zR],'z',[[0.001,-0.12],[0.1,-0.09],[0.14,0],[0.1,0.1],[0.001,0.12]],12,K.chassis,'paint');
  [-1,1].forEach(sd=>{const P=[];for(let k=0;k<=6;k++){const u=k/6*2-1;P.push([sd*0.3,rR+0.09-0.06*(1-u*u),zR+u*0.5]);}mTube(M,P,0.02,4,'#2a2b2e','paint');
    mTube(M,[[sd*0.3,rR+0.09,zR],[sd*(t/2-0.08),rR,zR]],0.016,4,GP25.steel,'metal');
    // передняя независимая подвеска: нижний и верхний рычаги, пружина, амортизатор
    const hx=sd*(t/2-0.1);
    [[yf-0.12,0.14,rF-0.1],[yf+0.0,0.1,rF+0.17]].forEach(([y0,dz,y1],i)=>{
      mTube(M,[[sd*0.2,y0,zF+dz],[hx,y1,zF+0.0]],0.014,5,i?'#3a3b3f':K.chassis,'paint');mTube(M,[[sd*0.2,y0,zF-dz],[hx,y1,zF+0.0]],0.014,5,i?'#3a3b3f':K.chassis,'paint');});
    gp25Coil(M,[sd*0.26,yf-0.14,zF+0.18],[sd*0.28,yf+0.2,zF+0.18],0.035,6,0.0075,'#8a8e94');
    mTube(M,[[sd*0.34,yf-0.1,zF-0.16],[sd*0.4,yf+0.16,zF-0.16]],0.012,5,'#c9cdd2','chrome');
    mTube(M,[[sd*(t/2-0.14),rF,zF+0.2],[sd*(t/2-0.14),rF,zF-0.0]],0.011,4,'#2a2b2e','metal');
    // широкие барабаны
    [[zF,rF,twF],[zR,rR,twR]].forEach(([z,rr,tw])=>gp25Drum(X,sd*t/2,rr,z,rr*0.6*0.94,tw*1.3,sd));});
  mTube(M,[[-fw,yf-0.06,zF+0.2],[fw,yf-0.06,zF+0.2]],0.02,5,K.chassis,'paint');
}
