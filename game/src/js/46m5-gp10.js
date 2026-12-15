/* ===== 0.81 · 3D (81.6): гоночные машины Гран-при и больших гонок 1901–1924 =====
   Три стиля: gp1901 (1901–1906 — огромный мотор под высоким капотом, рама-лестница, два ковша на голой раме, бак за сиденьями),
   gp1907 (1907–1911 — ниже, длинный капот, круглый бак и запаски стопкой), gp1912 (1912–1924 — обтекаемый хвост «лодкой» или «пулей», механик рядом).
   У марок (mqLook) прежний облик: радиатор («совок» у Рено), форма бака, число запасок, хвост. В гонке: стартовый номер на капоте и хвосте,
   национальный цвет (S.color) и полоса страны (S.acc), механик (S.mech).
   Капот и корпус — b81Shell (гладкая поверхность), детали — латунь, кожаные ремни, соты радиатора, щиток b81Dash10. Облик свой, без эмблем марок. */

B81_PICK.push(S=>S&&(S.style==='gp1901'||S.style==='gp1907'||S.style==='gp1912')?'gp10':'');

function gpBox(M,x0,y0,z0,x1,y1,z1,r,c,m){mBox(M,x0,y0,z0,x1,y1,z1,c,m||'paint');}
const GP10={br:'#c9a24a',strap:'#3b2817',steel:'#3e3f43'};

// Ремень поверх капота/корпуса: от боковины через верх к другой боковине (z — станция, s0 — откуда начинается снизу, yc — центр сечения)
function gp10Over(M,Sh,z,s0,yc,w,col,hi){
  const f=t=>{const sd=t<0.5?-1:1,u=Math.abs(t*2-1),s=1-u*(1-s0),p=Sh.pt(z,s,sd),dx=p[0],dy=p[1]-yc,l=Math.hypot(dx,dy)||1;return [p,[dx/l,dy/l,0]];};
  b81Rib(M,f,0,1,hi?18:6,w,0.004,col,'leather',{h:0.006});
  if(!hi)return;[-1,1].forEach(sd=>{const p=Sh.pt(z,s0+(1-s0)*0.22,sd);gpBox(M,p[0]-0.01+sd*0.008,p[1]-0.03,z-0.019,p[0]+0.01+sd*0.008,p[1]+0.03,z+0.019,0.005,GP10.br,'metal');
    gpBox(M,p[0]-0.004+sd*0.014,p[1]-0.018,z-0.011,p[0]+0.004+sd*0.014,p[1]+0.018,z+0.011,0.002,'#2a1c10','leather');});}
// Жалюзи на боковинах капота: тёмные прорези рядами
function gp10Louvres(M,Sh,za,zb,ya,yb,n,col){if(!MLOD||n<1)return;[-1,1].forEach(sd=>{for(let k=0;k<n;k++){const z=za+(zb-za)*(k+0.5)/n;
  b81Patch(M,(zz,yy)=>Sh.side(zz,yy,sd),z-0.012,z+0.012,ya,yb,1,2,0.004,col,'matte');
  b81Patch(M,(zz,yy)=>Sh.side(zz,yy,sd),z+0.012,z+0.02,ya,yb,1,2,0.007,'#2c2c2e','paint');}});}
// Кольцо-ремень вокруг тела вращения (бак, запаска): ось ax, центр c, радиус R
function gp10Ring(M,c,ax,R,r,col,mat){if(!MLOD)return;const P=[],n=22;for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,u=Math.cos(a)*R,v=Math.sin(a)*R;P.push(ax==='x'?[c[0],c[1]+v,c[2]+u]:[c[0]+u,c[1]+v,c[2]]);}mTube(M,P,r,5,col||GP10.strap,mat||'leather');}
function gp10Cap(M,p,k,br){const R=k||1;mLathe(M,p,'y',[[0.05*R,0],[0.052*R,0.012*R],[0.036*R,0.02*R],[0.034*R,0.05*R],[0.046*R,0.056*R],[0.04*R,0.07*R],[0.001,0.074*R]],MLOD?12:6,br||GP10.br,'metal');}
// Ковш: подушка и спинка с прострочкой (поперёк подушки и ромбом по спинке) и латунными кнопками
function gp10Seat(X,x,z,ys,w,d,hb,col){const {M,hi}=X;X.seat(x,z,ys,w,d,hb,{bucket:true,col});if(!hi)return;const c=shade(col||X.K.leather,-0.3);
  b81Pleats(M,x-w+0.03,x+w-0.03,ys+0.005,z-d+0.05,z-0.05,5,c);
  [-0.55,0,0.55].forEach(k=>mTube(M,[[x+w*k,ys+0.005,z-d+0.03],[x+w*k,ys+0.005,z-0.03]],0.005,4,c,'leather'));
  const zf=z-d-0.012;for(let q=1;q<=4;q++){const yy=ys+hb*q/5;mTube(M,[[x-w*0.78,yy,zf],[x+w*0.78,yy,zf]],0.0055,4,c,'leather');}
  [-0.6,-0.2,0.2,0.6].forEach(k=>mTube(M,[[x+w*k,ys+0.04,zf],[x+w*k*1.12,ys+hb*0.88,zf]],0.0055,4,c,'leather'));
  for(let q=1;q<=3;q++)[-0.4,0.4].forEach(k=>mSphere(M,x+w*k,ys+hb*q/4.4,zf-0.004,0.0085,GP10.br,'metal'));
  mTube(M,[[x-w*0.85,ys+hb*0.98,zf-0.015],[x+w*0.85,ys+hb*0.98,zf-0.015]],0.014,6,GP10.br,'metal');}
// Груша клаксона на латунной трубе с раструбом
function gp10Horn(M,x,y,z,sd){if(!MLOD)return;const P=[[x,y,z]];for(let k=1;k<=9;k++){const a=k/9*Math.PI*1.5;P.push([x+sd*0.07*(1-Math.cos(a))*0.5,y+0.05*Math.sin(a*0.7)+0.012*k,z+k*0.04]);}
  mTube(M,P,0.012,5,GP10.br,'metal');const e=P[P.length-1];mLathe(M,[e[0],e[1],e[2]],'z',[[0.014,0],[0.032,0.07],[0.07,0.13],[0.078,0.14]],12,GP10.br,'metal',{two:true});mSphere(M,x,y,z-0.05,0.04,'#1c1c1e','leather');}
// Запаски стопкой на ремнях: n штук, ось z, центры от z0 назад с шагом dz; седло — две планки; на последней — круг с номером
function gp10Spares(X,n,sy,z0,r,dz,cradle){const {M,hi,S}=X;for(let k=0;k<n;k++)X.spare(0,sy,z0-k*dz,r,0.1,'z');if(!n)return;
  if(hi){const zl=z0-(n-1)*dz;[z0,zl].forEach((zz,i)=>{if(i&&n<2)return;gp10Ring(M,[0,sy,zz],'z',r+0.012,0.012,GP10.strap);gpBox(M,-0.02,sy+r+0.0,zz-0.022,0.02,sy+r+0.04,zz+0.022,0.004,GP10.br,'metal');});
    [-1,1].forEach(sd=>mTube(M,[[sd*0.16,sy-r*0.7,z0+0.06],[sd*0.16,sy-r*0.7,zl-0.06]],0.012,5,GP10.steel,'metal'));
    mTube(M,[[-0.3,sy-r*0.3,z0+0.1],[0.3,sy-r*0.3,z0+0.1]],0.012,5,GP10.steel,'metal');}
  X.plate([0,sy,z0-(n-1)*dz-0.058],[0,0,-1],[1,0,0],0.3,0.3,true);}
// Выхлоп: коллектор вдоль капота с патрубками, труба вдоль рамы, глушитель и раструб
function gp10Exh(X,o){const {M,hi}=X,e=o.ex,xm=e*o.xm,pc=o.col||'#5a5a5e',pm=o.mat||'metal';
  if(hi){mTube(M,[[xm,o.ym,o.zA],[xm,o.ym,o.zB]],0.032,8,pc,pm);for(let k=0;k<4;k++){const z=o.zA+(o.zB-o.zA)*(k+0.5)/4;mTube(M,[[e*o.xh,o.ym,z],[xm,o.ym,z]],0.022,5,pc,pm);mLathe(M,[e*(o.xh+0.012),o.ym,z],'x',[[0.034,0],[0.034,e*0.012],[0.024,e*0.012],[0.024,e*0.02]],8,GP10.steel,'metal');}}
  const P=[[xm,o.ym,o.zB],[xm+e*0.01,o.ym,o.zB-0.07],[xm+e*0.03,o.ym-0.1,o.zB-0.14],[xm+e*0.03,(o.ym+o.yr)/2,o.zB-0.2],[e*o.xr,o.yr+0.1,o.zB-0.3],[e*o.xr,o.yr+0.02,o.zB-0.5],[e*o.xr,o.yr,o.zB-0.8],[e*o.xr,o.yr,o.zE]];mTube(M,hi?P:[P[0],P[3],P[6],P[7]],0.036,hi?8:4,pc,pm);
  if(o.muff&&hi){const z0=o.muff[0],z1=o.muff[1];mLathe(M,[e*o.xr,o.yr,0],'z',[[0.001,z1],[0.055,z1-0.03],[0.07,z1-0.08],[0.07,z0+0.08],[0.055,z0+0.03],[0.001,z0]],hi?14:6,'#8f949a','chrome');}
  if(hi)mLathe(M,[e*o.xr,o.yr,o.zE],'z',[[0.036,0.0],[0.045,-0.06],[0.07,-0.2],[0.078,-0.24]],hi?12:6,pc,pm,{two:true});M.exh=[[e*o.xr,o.yr,o.zE-0.26]];}
// Рычаги снаружи у водителя (тормоз и передачи) на кулисе; ранние машины
function gp10Levers(M,x,y0,z,sd){if(!MLOD)return;gpBox(M,x-0.008,y0+0.0,z-0.03,x+0.008,y0+0.06,z+0.15,0.006,'#2a2a2e','metal');
  [0,0.1].forEach((dz,i)=>{const p=[[x,y0+0.02,z+dz],[x+sd*0.015,y0+0.25,z+dz-0.05],[x+sd*0.02,y0+0.42,z+dz-0.07]];mTube(M,p,0.011,5,GP10.br,'metal');mSphere(M,p[2][0],p[2][1]+0.02,p[2][2],0.026,i?'#1a1a1c':'#5a3a22',i?'paint':'wood');});}
// Латунный манометр бака с трубкой
function gp10Mano(M,c,n,r){b81Gauge(M,c,n,r,{val:0.45,ticks:10,rim:GP10.br,rimM:'metal',face:'#efe8d6',tick:'#1a1a1a'});}

B81_KINDS.gp10=function(X){const V=mqLook(X.S);return X.S.style==='gp1912'?gp10Late(X,V):gp10Early(X,V);};

/* ---------- 1901–1911: капот-«домик», голая рама, бак и запаски ---------- */
// простой капот для дальнего вида
function gp10LoHood(M,col,z0,z1,w0,w1,yb,yt0,yt1){const S=[0,1].map(k=>({z:z0+(z1-z0)*k,p:rsec(w0+(w1-w0)*k,(w0+(w1-w0)*k)*0.97,yb,yt0+(yt1-yt0)*k,0.01,0.1,1,'n')}));mLoft2(M,S,col,'paint');mCap(M,S[1],col,'paint',1);return null;}
// простой корпус для дальнего вида
function gp10LoHull(M,col,z0,z1,hwf,ysf,ytf,ymf,zc0,zc1,K){const zs=[z1,0.5,0.0,-0.5,-1.0,-1.35,z0+0.04,z0].filter((z,i,a)=>z<=z1&&z>=z0&&(i===0||z<a[i-1]-0.05)).sort((a,b)=>b-a);
  const S=zs.map(z=>({z,p:rsec(Math.max(0.01,hwf(z)),Math.max(0.01,hwf(z))*0.95,ysf(z),Math.max(ytf(z),ysf(z)+0.04),0.04,0.1,1,'o')}));mLoft2(M,S,col,'paint',{wrap:true});mCap(M,S[0],col,'paint',1);
  const fy=ytf(-0.3)-0.02;mFace(M,[[-0.28,fy,zc1],[0.28,fy,zc1],[0.3,fy-0.01,zc0],[-0.3,fy-0.01,zc0]],'#1a1512','leather',[0,0,-0.35]);return null;}
function gp10Early(X,V){const {M,S,K,hi,y,col}=X,late=S.style==='gp1907',wb=late?2.7:2.45,t=1.4,r=late?0.44:0.45,yf=r+0.14;
  X.chassis(wb,t,r,r,late?0.1:0.09,{yf,zEng0:0.1,zEng1:wb/2});
  const zr=wb/2+0.2,zd=0.12,yt=yf+((late?1.05:1.15)-yf)*V.hood,rk=V.rad||'honey',dash=rk==='dash',acc=S.acc;
  // капот: гладкая поверхность, плавно сужается к радиатору; у «совка» Рено — опускается к земле
  const hz0=zd,hz1=dash?zr+0.04:zr-0.03,hwB=0.4,hwF=dash?0.33:0.335,ytF=dash?yf+0.3:yt-(late?0.045:0.0);
  const ytf=b81Mono([[hz0,yt],[hz0+(hz1-hz0)*0.35,yt-0.004],[hz1,ytF]]),hwf=b81Mono([[hz0,0],[hz0+0.004,hwB],[hz0+(hz1-hz0)*0.5,(hwB+hwF)/2+0.008],[hz1-0.004,hwF],[hz1,0]]);
  const Sh=!hi?gp10LoHood(M,col,hz0,hz1,hwB,hwF,yf,yt,ytF):b81Shell(M,{z0:hz0,z1:hz1,col,n:late?2.8:3.1,tuck:0.045,sL:0.3,N:hi?22:7,hw:hwf,ys:()=>yf-0.01,ym:z=>Math.max(yf+0.06,ytf(z)-0.15),yt:ytf});
  const yc=(yf+yt)/2;
  if(dash){// Рено, Клеман-Байяр: радиаторы по бокам у щитка
    [-1,1].forEach(sd=>{const x0=sd*0.41,x1=sd*0.53;gpBox(M,Math.min(x0,x1),yf-0.02,zd-0.12,Math.max(x0,x1),yt,zd+0.12,0.02,'#26261f','matte');
      mTube(M,[[x1,yf-0.02,zd+0.13],[x1,yt,zd+0.13],[x1,yt,zd-0.13],[x1,yf-0.02,zd-0.13]],0.02,K.bright,K.brightMat,hi?5:3);
      if(hi)for(let k=1;k<8;k++)mTube(M,[[x1+sd*0.004,yf+(yt-yf)*k/8,zd-0.12],[x1+sd*0.004,yf+(yt-yf)*k/8,zd+0.12]],0.003,3,'#55575c','metal');});}
  else{X.radiator(zr,0.36,yf-0.02,ytF+0.02,rk,{});
    if(hi){// кронштейны радиатора к раме, латунная окантовка снизу
      [-1,1].forEach(sd=>mTube(M,[[sd*0.3,yf-0.04,zr-0.02],[sd*0.34,yf-0.1,zr-0.4],[sd*0.36,yf-0.02,zr-0.7]],0.012,4,GP10.steel,'metal'));}}
  // шов
  if(hi){b81Rib(M,t2=>Sh.top(0,hz0+0.03+(hz1-hz0-0.06)*t2),0,1,12,0.016,0.004,K.bright,K.brightMat,{h:0.007});
    gp10Louvres(M,Sh,hz0+0.1,hz0+(hz1-hz0)*0.55,yf+0.1,Math.max(yf+0.14,ytf(hz0)-0.2),V.louv===null?(dash?3:6):Math.min(6,V.louv),'#0e0e10');
    const ns=V.straps?3:2;for(let k=0;k<ns;k++)gp10Over(M,Sh,hz0+(hz1-hz0)*(0.28+0.4*k/Math.max(1,ns-1)*(ns>1?1:0)),0.2,yc,0.034,GP10.strap,true);
    if(V.flutes)[-1,1].forEach(sd=>b81Rib(M,t2=>Sh.side(hz0+0.05+(hz1-hz0-0.1)*t2,ytf(hz0)-0.2,sd),0,1,10,0.02,0.004,shade(col,-0.25),'paint',{h:0.01}));}
  // доска щитка: дерево с латунным кантом, на ней приборы
  mRBox(M,-0.44,yf-0.02,zd-0.03,0.44,yt+0.03,zd+0.03,0.022,'#4a2e18','wood');
  if(hi){mTube(M,[[-0.43,yt+0.03,zd],[0.43,yt+0.03,zd]],0.012,5,K.bright,K.brightMat);
    b81Dash10(M,{z:zd-0.012,y0:yt-0.26,y1:yt-0.012,w:0.4,sx:0.24,y});
    if(y<1914)gp10Mano(M,[-0.16,yt-0.075,zd-0.03-0.012],[0,0,-1],0.036);
    mTube(M,[[-0.2,yt-0.17,zd-0.03],[-0.2,yt-0.12,zd-0.03]],0.004,3,GP10.br,'metal');}
  // номер: круг на боках капота (в гонке)
  if(hi)[-1,1].forEach(sd=>{const z=zr-0.42,yy=(yf+Math.max(yf+0.06,ytf(z)-0.15))/2+0.02,[p,nn]=Sh.side(z,yy,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],0.3,0.26,true);});
  // сиденья: деревянное основание, рельсы, прострочка
  const zs=-0.3,sy=yf+0.28;
  if(hi){gpBox(M,-0.47,yf+0.0,zs-0.58,0.47,yf+0.07,zs+0.1,0.02,'#5a3a22','wood');[-1,1].forEach(sd=>mTube(M,[[sd*0.47,yf+0.07,zs-0.56],[sd*0.47,yf+0.07,zs+0.08]],0.012,4,GP10.br,'metal'));
    gpBox(M,-0.4,yf+0.0,-0.14,0.4,yf+0.03,zd-0.04,0.012,'#6a4a2c','wood');for(let k=0;k<5;k++)mTube(M,[[-0.38,yf+0.032,-0.12+k*0.045],[0.38,yf+0.032,-0.12+k*0.045]],0.005,3,'#3a2616','wood');}
  gp10Seat(X,0.24,zs,sy,0.2,0.4,0.36,K.leather);if(!V.solo)gp10Seat(X,-0.24,zs,sy,0.2,0.4,0.36,K.leather);
  mTube(M,[[-0.45,yf+0.02,-0.1],[0.45,yf+0.02,-0.1]],0.03,hi?6:3,K.chassis,'paint');
  if(y<1916)gp10Levers(M,0.5,yf+0.1,-0.34,1);
  // бак: поперечный цилиндр, продольная «торпеда» или ящик; горловина с латунной крышкой, ремни, манометр
  const tc=late?K.bright:col,tm=late?K.brightMat:'paint';let zBack=-1.29;
  if(V.tank==='xcyl'){const cy=yf+0.3,cz=-1.05;mLathe(M,[0,cy,cz],'x',[[0,-0.42],[0.2,-0.42],[0.24,-0.38],[0.24,0.38],[0.2,0.42],[0,0.42]],hi?18:8,tc,tm);
    if(hi){[-0.26,0.26].forEach(x=>gp10Ring(M,[x,cy,cz],'x',0.247,0.011));gp10Cap(M,[0.13,cy+0.24,cz],1,GP10.br);mTube(M,[[0.13,cy+0.235,cz],[0.13,cy+0.25,cz]],0.03,6,tc,tm);
      gp10Mano(M,[0.432,cy+0.05,cz],[1,0,0],0.04);mTube(M,[[0.43,cy+0.05,cz-0.05],[0.3,cy+0.24,cz-0.1]],0.004,3,GP10.br,'metal');}}
  else if(V.tank==='zcyl'){const cy=yf+0.33,cz=-1.12;mLathe(M,[0,cy,cz],'z',[[0,-0.36],[0.15,-0.35],[0.22,-0.3],[0.23,0.26],[0.19,0.33],[0,0.35]],hi?18:8,tc,tm);zBack=-1.48;
    if(hi){[-0.12,0.12].forEach(dz=>gp10Ring(M,[0,cy,cz+dz],'z',0.236,0.011));gp10Cap(M,[0,cy+0.225,cz+0.1],1,GP10.br);gp10Mano(M,[0.1,cy+0.18,cz+0.34],[0,0.2,1],0.035);}}
  else if(V.tank==='box'){gpBox(M,-0.38,yf+0.06,-1.32,0.38,yf+0.5,-0.8,0.07,col,'paint');zBack=-1.32;
    if(hi){[-1.1,-0.9].forEach(zz=>mTube(M,[[-0.384,yf+0.1,zz],[-0.384,yf+0.5,zz],[0.384,yf+0.5,zz],[0.384,yf+0.1,zz]],0.011,4,GP10.strap,'leather'));gp10Cap(M,[0.15,yf+0.5,-1.0],1,GP10.br);gp10Mano(M,[-0.2,yf+0.35,-0.797],[0,0,1],0.035);}}
  const nSp=V.spare,spy=yf+0.36,sz0=zBack-0.08;gp10Spares(X,nSp,spy,sz0,r,0.12);
  if(!nSp)X.plate([0,yf+0.3,zBack-0.012],[0,0,-1],[1,0,0],0.26,0.2);
  // цепная звёздочки и цепи к задним колёсам
  if((!late||V.chain)&&hi)[-1,1].forEach(sd=>{const x=sd*0.52;mLathe(M,[x,r,-wb/2],'x',[[0.13,-0.01],[0.13,0.01]],14,'#3a3a3e','metal');mTube(M,[[x,r+0.13,-wb/2],[x,yf-0.02,-0.25],[x,yf-0.18,-0.25],[x,r-0.13,-wb/2]],0.012,3,'#2a2a2e','metal');});
  // руль квадрантой, водитель, механик
  X.steer(0.24,yt+0.1,0.02,0.19,0.8);if(hi){mLathe(M,[0.24,yt+0.1,0.02],'z',[[0.045,0],[0.045,-0.012],[0.001,-0.016]],12,GP10.br,'metal');}
  X.drvF(0.24,yf+0.3,zs,0.0,yt+0.1);if(S.mech&&!V.solo)X.mechF(-0.24,yf+0.3,zs);X.eyeAt(0.24,yf+0.3,zs);
  gp10Horn(M,-0.36,yt-0.12,zd+0.08,-1);
  // выхлоп вдоль капота, труба вдоль рамы, глушитель, раструб
  const ex=V.exh,ymE=Math.max(yf+0.14,ytf(hz0+0.2)-0.2);
  gp10Exh(X,{ex,xm:hwB+0.04,xh:hwB-0.005,ym:ymE,zA:hz0+0.24,zB:hz0+0.62,xr:0.56,yr:yf-0.15,zE:-1.3,col:late?'#6a6a70':'#4a4a4e',muff:late?[-0.95,-0.35]:null});
  X.tailLamp(-ex*0.36,yf+0.1,-1.3);
  // полоса капота
  if(acc&&!hi)mTube(M,[[0,yt+0.012,zd],[0,ytF+0.012,zr-0.05]],0.04,3,acc,'paint');
  else if(acc){const f2=t2=>{const [p,nn]=Sh.top(0,hz0+0.02+(hz1-hz0-0.04)*t2);return [p,nn];};b81Rib(M,f2,0,1,hi?14:5,0.07,0.003,acc,'paint',{});}
  M.eyeDown=0.55;return {len:[Math.min(late?-1.6:-1.55,sz0-nSp*0.12-0.1),zr+0.12],track:t};}

/* ---------- 1912–1924: обтекаемый корпус «лодкой», «пулей» или длинный ---------- */
function gp10Late(X,V){const {M,S,K,hi,y,col}=X,wb=2.65,t=1.35,r=0.41,yf=r+0.06,tw=0.11;
  X.chassis(wb,t,r,r,tw,{yf,fw:0.3,zEng0:0.2,zEng1:wb/2});
  const zr=wb/2+0.14,top=1.02,w=0.3,yb=yf-0.02,tl=V.tail,rk=V.rad&&V.rad!=='dash'&&V.rad!=='coil'?V.rad:'vert',acc=S.acc;
  const solo=!S.mech||V.solo,sx=solo?0.1:0.18,zc0=-0.72,zc1=0.02;
  // профиль по хвосту: [z, полуширина], низ и верх
  let z0,HW,YS,YT;const F=[[zr-0.006,w*0.93],[zr-0.05,w-0.005],[0.5,w+0.03],[0.05,w+0.1],[-0.4,w+0.12]];
  const T0=[[zr,0]].concat(F);
  if(tl==='round'){z0=-1.33;HW=T0.concat([[-0.95,w+0.1],[-1.18,w+0.04],[-1.27,w*0.7],[-1.31,w*0.3],[z0,0]]);YS=[[zr,yb],[-1.1,yb],[z0,yb+0.1]];YT=[[zr,top-0.03],[0.5,top+0.01],[0.1,top+0.02],[-0.3,top-0.05],[-0.8,top-0.07],[-1.2,top-0.12],[z0,top-0.2]];}
  else if(tl==='boat'){z0=-1.66;HW=T0.concat([[-0.9,w+0.07],[-1.3,w*0.55],[-1.58,w*0.14],[z0,0]]);YS=[[zr,yb],[-0.7,yb],[-1.3,yb+0.14],[z0,yb+0.4]];YT=[[zr,top-0.03],[0.5,top+0.01],[0.1,top+0.02],[-0.3,top-0.05],[-0.9,top-0.07],[-1.3,top-0.12],[z0,yb+0.46]];}
  else if(tl==='long'){z0=-2.38;HW=T0.concat([[-0.9,w+0.08],[-1.5,w*0.62],[-2.05,w*0.3],[-2.32,w*0.05],[z0,0]]);YS=[[zr,yb],[-1.2,yb],[-1.9,yb+0.16],[z0,yb+0.38]];YT=[[zr,top-0.03],[0.5,top+0.01],[0.1,top+0.02],[-0.3,top-0.05],[-0.9,top-0.07],[-1.5,top-0.12],[-2.05,top-0.22],[z0,yb+0.44]];}
  else{z0=-1.6;HW=T0.concat([[-0.9,w+0.07],[-1.2,w*0.62],[-1.45,w*0.28],[-1.56,w*0.06],[z0,0]]);YS=[[zr,yb],[-1.0,yb],[-1.4,yb+0.12],[z0,yb+0.3]];YT=[[zr,top-0.03],[0.5,top+0.01],[0.1,top+0.02],[-0.3,top-0.05],[-0.9,top-0.08],[-1.3,top-0.16],[z0,yb+0.36]];}
  const ysf=b81Mono(YS.slice().reverse().map(a=>a).sort((a,b)=>a[0]-b[0])),ytf=b81Mono(YT.slice().sort((a,b)=>a[0]-b[0])),hwf=b81Mono(HW.slice().sort((a,b)=>a[0]-b[0]));
  const ymf=z=>ysf(z)+(ytf(z)-ysf(z))*0.52;
  const Sh=!hi?gp10LoHull(M,col,z0,zr,hwf,ysf,ytf,ymf,zc0,zc1,K):b81Shell(M,{z0,z1:zr,col,n:2.5,tuck:0.07,sL:0.34,endK0:1.5,N:hi?30:10,hw:hwf,ys:ysf,ym:ymf,yt:ytf,cut:{z0:zc0,z1:zc1,s:0.64},extraZ:[0.3,-0.3,-0.95],bulk:[[zc1,'#2a2420',-1],[zc0,K.leather,1]],inner:{z0:zc0,z1:zc1,c:shade(K.leather,-0.2)},floor:{xin:0.45}});
  // радиатор с сотами и латунным кантом, у переднего края капота
  X.radiator(zr,w,yb+0.06,top,rk,{});
  if(hi){[-1,1].forEach(sd=>mTube(M,[[sd*0.22,yb+0.1,zr-0.02],[sd*0.25,yb,zr-0.4]],0.011,4,GP10.steel,'metal'));}
  // кожаные ремни, шов, жалюзи, фиксаторы
  if(hi){b81Rib(M,t2=>Sh.top(0,0.05+(zr-0.1)*t2),0,1,12,0.015,0.004,K.bright,K.brightMat,{h:0.007});
    gp10Louvres(M,Sh,0.1,0.62,ysf(zr)+0.08,ymf(0.5)-0.02,7,'#0e0e10');
    const yc=(yb+top)/2;gp10Over(M,Sh,0.55,0.2,yc,0.032,GP10.strap,true);gp10Over(M,Sh,1.0,0.2,yc,0.032,GP10.strap,true);}
  // кант кокпита: кожаный валик по бортам и сзади; пол; сиденья-ковши
  const cs=0.64;
  if(hi){[-1,1].forEach(sd=>{const P=[];for(let k=0;k<=12;k++){const z=zc0+(zc1-zc0)*k/12,p=Sh.pt(z,cs,sd);P.push([p[0]+sd*0.006,p[1]+0.008,z]);}mTube(M,P,0.022,6,K.leather,'leather');});
    const P=[];for(let k=0;k<=16;k++){const tt=k/16,sd=tt<0.5?-1:1,u=Math.abs(tt*2-1),p=Sh.pt(zc0,cs+(1-cs)*(1-u),sd);P.push([p[0],p[1]+0.008,zc0-0.004]);}mTube(M,P,0.016,5,K.leather,'leather');}
  const fy=yb+0.1;mFace(M,[[-0.3,fy,zc0+0.02],[0.3,fy,zc0+0.02],[0.3,fy,zc1-0.02],[-0.3,fy,zc1-0.02]],'#241c16','leather',[0,fy-1,0]);
  const ss=yb+0.24,zS=-0.05,sw=solo?0.15:0.14;if(hi){gp10Seat(X,sx,zS,ss,sw,0.42,0.3,K.leather);if(!solo)gp10Seat(X,-sx,zS,ss,sw,0.42,0.3,K.leather);}
  // щиток кокпита: приборы, маслёнка, манометр
  if(hi){b81Dash10(M,{z:zc1+0.012,y0:top-0.3,y1:top-0.015,w:0.27,sx,y});gp10Mano(M,[-sx*0.6,top-0.1,zc1-0.006],[0,0,-1],0.032);}
  // небольшой обтекатель перед водителем
  if(hi){const gx0=sx-0.12,gx1=sx+0.12;mFace(M,[[gx0,top+0.03,zc1+0.04],[gx1,top+0.03,zc1+0.04],[gx1-0.01,top+0.19,zc1-0.02],[gx0+0.01,top+0.19,zc1-0.02]],K.glass,'glass',[sx,top+0.1,zc1-1],true);
    mTube(M,[[gx0,top+0.03,zc1+0.04],[gx0+0.01,top+0.19,zc1-0.02],[gx1-0.01,top+0.19,zc1-0.02],[gx1,top+0.03,zc1+0.04]],0.009,4,K.bright,K.brightMat);}
  // «горб» за головой пилота (Миллер)
  const n3=hi?3:1,sxh=sx;if(V.hump)mLoft2(M,[{z:zc0,dx:sxh,p:rsec(0.13,0.1,top-0.1,top+0.2,0.02,0.1,n3,'n')},{z:zc0-0.35,dx:sxh,p:rsec(0.1,0.07,top-0.1,top+0.1,0.02,0.07,n3,'n')},{z:zc0-0.7,dx:sxh,p:rsec(0.04,0.03,top-0.12,top-0.04,0.01,0.02,n3,'n')}],col,'paint');
  X.steer(sx,top+0.13,-0.02,0.19,0.95);if(hi)mLathe(M,[sx,top+0.13,-0.02],'z',[[0.045,0],[0.045,-0.012],[0.001,-0.016]],12,GP10.br,'metal');
  X.drvF(sx,yb+0.28,-0.22,0.08,top+0.13);if(!solo)X.mechF(-sx,yb+0.28,-0.22);X.eyeAt(sx,yb+0.28,-0.22);
  if(y<1916)gp10Levers(M,w+0.12,yb+0.2,-0.5,1);
  // выхлоп: широкая труба вдоль борта, с хромом
  const ex=V.exh,xe=ex*(w+0.1);
  if(hi){const ze=Sh.side(0.55,ymf(0.55)-0.1,ex);mTube(M,[[ex*(w+0.04),ysf(0.6)+0.14,0.8],[xe+ex*0.02,yb+0.17,0.55],[xe+ex*0.06,yb+0.12,0.3]],0.042,8,'#9ea3aa','chrome');}
  mTube(M,[[xe,yb+0.12,0.6],[ex*(w+0.16),yb+0.1,-0.2],[ex*(w+0.17),yb+0.08,-1.1]],0.04,hi?8:4,'#9ea3aa','chrome');
  if(hi){[0.1,-0.5].forEach(zz=>mTube(M,[[ex*(w+0.12),yb+0.1,zz],[ex*(w+0.07),yb+0.28,zz]],0.008,4,GP10.steel,'metal'));
    mLathe(M,[ex*(w+0.17),yb+0.08,-1.1],'z',[[0.04,0],[0.05,-0.06],[0.075,-0.18],[0.08,-0.22]],12,'#9ea3aa','chrome',{two:true});}
  M.exh=[[ex*(w+0.17),yb+0.08,-1.34]];
  // запаски хвоста — одна на ремнях над палубой; у округлого — две стопкой с номером
  let lz=Math.max(z0+0.06,-1.52),lx=-ex*0.12,ly=yb+0.2,zt=z0;
  if(tl==='round'){gp10Spares(X,2,yb+r+0.02,z0-0.1,r,0.12);lx=-ex*0.22;ly=yb+0.02;lz=z0-0.02;zt=z0-0.4;}
  else if(tl!=='long'){const zz=-1.1;X.spare(0,top-0.02,zz,r,0.1,'z');if(hi){gp10Ring(M,[0,top-0.02,zz],'z',r+0.012,0.012,GP10.strap);[-1,1].forEach(sd=>mTube(M,[[sd*0.1,top-0.18,zz+0.0],[sd*0.1,top-0.02-r*0.9,zz]],0.012,4,GP10.steel,'metal'));}}
  // шнуровка с латунными люверсами на палубе за сиденьями, горловина бака
  if(hi&&tl!=='round'){const zA=-0.8,zB=-0.98,xl=0.1;if(tl==='long'||true){const rowZ=[];for(let k=0;k<=5;k++)rowZ.push(zA+(zB-zA)*k/5);
      b81Patch(M,(x,z)=>Sh.top(x,z),-xl,xl,zB-0.01,zA,2,3,0.003,shade(K.leather,-0.1),'leather');
      rowZ.forEach((z,k)=>{[-1,1].forEach(sd=>{const [p,nn]=Sh.top(sd*xl,z);mSphere(M,p[0]+nn[0]*0.004,p[1]+nn[1]*0.004,p[2],0.0075,GP10.br,'metal');});
        if(k<5){const [a,na]=Sh.top(-xl,z),[b,nb]=Sh.top(xl,rowZ[k+1]),[c,nc]=Sh.top(xl,z),[d,nd]=Sh.top(-xl,rowZ[k+1]);mTube(M,[b81add(a,na,0.006),b81add(b,nb,0.006)],0.0035,3,'#d8cfae','cloth');mTube(M,[b81add(c,nc,0.006),b81add(d,nd,0.006)],0.0035,3,'#d8cfae','cloth');}});}}
  if(hi){const zf=tl==='long'?-1.3:-1.05,[p]=Sh.top(0.0,zf);if(tl!=='round'&&tl!=='long')gp10Cap(M,[0.16,Sh.topY(0.16,-0.62)+0.0,-0.62],0.9,GP10.br);else gp10Cap(M,[0,Sh.topY(0,zf),zf],0.9,GP10.br);}
  if(tl==='long'&&hi){mTube(M,[[sx,top+0.1,-0.1],[sx+0.12,top+0.42,0.05]],0.01,4,'#8a8f96','chrome');mFace(M,[[sx+0.04,top+0.38,0.07],[sx+0.14,top+0.38,0.04],[sx+0.14,top+0.45,0.04],[sx+0.04,top+0.45,0.07]],'#d8dde2','chrome',[sx,top+0.43,-1],true);}
  // номер: круги на капоте и хвосте; полоса цвета страны по борту и носу
  if(hi)[-1,1].forEach(sd=>{[[1.0,(ysf(1.0)+ymf(1.0))/2+0.02,0.26],[-0.83,(ysf(-0.83)+ymf(-0.83))/2+0.02,0.2]].forEach(([z,yy,dd])=>{const [p,nn]=Sh.side(z,yy,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],dd+0.04,dd,true);});});
  if(acc&&!hi)mTube(M,[[0,top+0.014,0.06],[0,top+0.014,zr-0.04]],0.035,3,acc,'paint');
  else if(acc){[-1,1].forEach(sd=>b81Rib(M,t2=>Sh.side(zr-0.15-(zr-0.15-(z0*0.55))*t2,ymf(0.3)-0.04,sd),0,1,hi?16:6,0.04,0.003,acc,'paint',{}));
    b81Rib(M,t2=>{const [p,nn]=Sh.top(0,0.1+(zr-0.14)*t2);return [p,nn];},0,1,hi?12:5,0.05,0.003,acc,'paint',{});}
  X.tailLamp(lx,ly,lz);
  M.eyeDown=0.55;return {len:[Math.min(-1.62,zt-0.04),zr+0.1],track:t};}
