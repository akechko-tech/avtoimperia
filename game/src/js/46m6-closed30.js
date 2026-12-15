/* ===== 0.81 · 3D (81.6): закрытые легковые 1930–1939 («closed30») — седан b4/b5, «коуч» b9, лимузин b11, таксомотор b23, обтекаемый b30, малый b31 =====
   Два облика эпохи:
   — 1930–1934: высокий строгий кузов; длинный капот от узкой маски радиатора к широкому торпедо; тонкие длинные крылья, стекающие в подножку;
     высокая слегка наклонная решётка в хромовой рамке; фары-чаши на перекладине; почти плоская крыша с тканевой вставкой; плоское, почти вертикальное
     лобовое стекло (до 1932 года — с козырьком); прямоугольные окна со скруглёнными углами в стойках; вертикальная задняя стенка, за ней сундук на решётке или запаска;
   — 1935–1939: обтекаемый кузов; нос-«водопад» (с 1937 года — острый «нос корабля»), капот-«аллигатор»; фары-«пули» у капота (1935–1937) или в крыльях (1938–1939);
     глубокие каплевидные крылья с юбкой, узкая подножка; наклонное лобовое стекло (с 1936 года — из двух половин, углом); покатая корма со встроенным багажником.
   Кузов ниже пояса — b81Shell; «теплица» своя: одна поверхность «лобовое — крыша — задняя стенка» рёбрами (стёкла в ней — плоские панели в рамках),
   боковины — плоские панели со стойками и стёклами. Облик — общий для класса и эпохи, без копии конкретной модели и без эмблем. */

B81_PICK.push(S=>S&&S.style==='sedan'&&S.y>=1930&&S.y<1940?'closed30':'');

const c30cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const c30mono=P=>b81Mono(P.slice().sort((a,b)=>a[0]-b[0]).filter((p,i,a)=>i===0||p[0]-a[i-1][0]>0.004));
// сечение корпуса — те же формулы, что у b81Shell (нужны и на простом уровне, где b81Shell не строится)
function c30Sec(P){const e=2/P.n,sL=P.sL,y0=z=>Math.min(P.ys(z),P.ym(z)-0.02);
  const sec=(z,s)=>{const H=P.hw(z),Y0=y0(z),Ym=P.ym(z),Yt=P.yt(z);if(s<=sL){const t=s/sL;return [H*(1-P.tuck*(1-t)*(1-t)),Y0+(Ym-Y0)*t];}
    const a=(s-sL)/(1-sL)*Math.PI/2;return [H*Math.pow(Math.max(0,Math.cos(a)),e),Ym+(Yt-Ym)*Math.pow(Math.sin(a),e)];};
  const secX=(z,y)=>{const H=P.hw(z),Y0=y0(z),Ym=P.ym(z),Yt=P.yt(z);if(y<=Ym){const t=c30cl((y-Y0)/((Ym-Y0)||1e-4),0,1);return H*(1-P.tuck*(1-t)*(1-t));}
    const q=c30cl((y-Ym)/((Yt-Ym)||1e-4),0,1);return H*Math.pow(Math.max(0,1-Math.pow(q,P.n/2)),2/P.n);};
  return {sec,secX};}
// прямоугольник со скруглёнными углами по четырём вершинам в пространстве: путь рамки и «уголки» (закрывают углы стекла)
function c30Round(P,rad,k){const path=[],fil=[];for(let i=0;i<4;i++){const p=P[i],u=b81nrm(b81sub(P[(i+3)%4],p)),v=b81nrm(b81sub(P[(i+1)%4],p)),r=rad[i],arc=[];
    for(let q=0;q<=k;q++){const f=q/k*Math.PI/2;arc.push(b81add(b81add(p,u,r*(1-Math.sin(f))),v,r*(1-Math.cos(f))));}path.push(...arc);fil.push([p].concat(arc));}
  return {path,fil};}
// стекло в рамке: уголки в цвет кузова поверх стекла и тонкая рамка по контуру
function c30Pane(M,P,rad,nrm,o){if(!MLOD)return;const R=c30Round(P,rad,B81.hd?5:3),L=q=>b81add(q,nrm,o.lift||0.003);
  R.fil.forEach(f=>mFace(M,f.map(L),o.col,'paint',null,true));const pp=R.path.map(q=>b81add(q,nrm,0.004));pp.push(pp[0]);mTube(M,pp,o.r||0.008,3,o.fc,o.fm);}
// крыло: гребень по пути path [[y,z],…] над колесом wc; внутрь — фартук к кузову (xin,yin), наружу — плечо и отбортовка вниз
function c30Fender(M,sd,o){const hi=MLOD===1,P=o.path,n=P.length,N=[],G=[],U=hi?[0,0.35,0.7,1]:[0,1],V=hi?[0.3,0.55,0.8,1]:[0.6,1];let top=0;
  for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],ty=b[0]-a[0],tz=b[1]-a[1],tl=Math.hypot(ty,tz)||1;N.push([-tz/tl,ty/tl]);if(P[i][0]>P[top][0])top=i;}
  if(N[top][0]<0)N[top]=[-N[top][0],-N[top][1]];
  for(let i=top+1;i<n;i++)if(N[i][0]*N[i-1][0]+N[i][1]*N[i-1][1]<0)N[i]=[-N[i][0],-N[i][1]];
  for(let i=top-1;i>=0;i--)if(N[i][0]*N[i+1][0]+N[i][1]*N[i+1][1]<0)N[i]=[-N[i][0],-N[i][1]];
  for(let i=0;i<n;i++){const Y=P[i][0],Z=P[i][1],[ny,nz]=N[i],f=o.f(i,Y,Z),row=[];
    U.forEach(u=>{const k=Math.sin(u*Math.PI/2);row.push([sd*(f.xi+(f.xc-f.xi)*u),f.yi+(Y-f.yi)*k,Z]);});
    V.forEach(v=>{const d=f.ds*(1-Math.cos(v*Math.PI/2));row.push([sd*(f.xc+(f.xo-f.xc)*Math.sin(v*Math.PI/2)),Y-ny*d,Z-nz*d]);});
    if(f.yv!==undefined)row.push([sd*f.xo,Math.min(f.yv,Y-ny*f.ds-0.012),Z-nz*f.ds]);else row.push([sd*f.xo,Y-ny*(f.ds+f.vl),Z-nz*(f.ds+f.vl)]);G.push(row);}
  mGrid(M,G,o.col,'paint',{two:true,ref:(c,i)=>[c[0]-sd*0.5,c[1]-N[i][0],c[2]-N[i][1]]});return {G,N};}
// фара-чаша или «пуля»: корпус — тело вращения, спереди — ободок и рассеиватель
function c30Bowl(M,p,r,L,c,m,top){const hi=MLOD===1,seg=hi?(B81.hd?24:16):6,d=[0,0,1],pr=[[0.001,-L],[r*0.42,-L*0.93],[r*0.76,-L*0.68],[r*0.96,-L*0.3],[r*1.03,-0.012]];
  if(top)mLathe(M,p,'z',pr,Math.max(4,seg>>1),c,m,{a0:-0.17,a1:Math.PI+0.17});else b81Rev(M,p,d,pr,seg,c,m);
  if(hi)b81Lamp(M,b81add(p,d,-0.012),d,r*0.86);else{MTAG.l=2;b81Rev(M,p,d,[[r,-0.012],[0.001,0.02]],seg,'#f2ecd8','lens');MTAG.l=0;}}
// маска радиатора 1930–1934: кольцо-оболочка, сердцевина, вертикальные прутья; наклон назад, V в плане, остриё снизу
function c30Grille(X,o){const {M,hi}=X,N=hi?12:5,Mx=hi?8:2,t01=y=>(y-o.yb)/(o.yt-o.yb);
  const wy=y=>{const t=t01(y);return o.w*(1-o.taper*(1-t))*(t>0.84?Math.sqrt(Math.max(0.05,1-Math.pow((t-0.84)/0.16,2)*o.arch)):1)*(t<0.14?1-o.point*Math.pow(1-t/0.14,1.5):1);};
  const zz=(x,y)=>o.z-o.slant*t01(y)-o.bulge*Math.abs(x)/o.w,G=[];
  for(let i=0;i<=N;i++){const y=o.yb+(o.yt-o.yb)*i/N,w=wy(y),row=[];for(let j=0;j<=Mx;j++){const x=-w+2*w*j/Mx;row.push([x,y,zz(x,y)]);}G.push(row);}
  mGrid(M,G,'#17181a','matte',{ref:c=>[c[0],c[1],c[2]-1]});
  if(hi){const nb=o.bars;for(let k=0;k<nb;k++){const f=-1+2*(k+0.5)/nb,P=[];for(let i=0;i<=5;i++){const y=o.yb+0.03+(o.yt-o.yb-0.07)*i/5,x=f*o.w*(1-o.taper)*0.97;if(Math.abs(x)<wy(y)-0.008)P.push([x,y,zz(x,y)+0.01]);}if(P.length>1)mTube(M,P,0.005,3,o.fc,o.fm);}
    {const P=[];for(let i=0;i<=6;i++){const y=o.yb+0.01+(o.yt-o.yb-0.03)*i/6;P.push([0,y,zz(0,y)+0.014]);}mTube(M,P,0.011,4,o.fc,o.fm);}}
  // оболочка: по контуру — задний край у капота, передняя кромка, отбортовка внутрь к сердцевине
  const L=[],C=[0,(o.yb+o.yt)/2];for(let i=0;i<=N;i++){const y=o.yb+(o.yt-o.yb)*i/N;L.push([-wy(y),y]);}for(let i=N;i>=0;i--){const y=o.yb+(o.yt-o.yb)*i/N;L.push([wy(y),y]);}L.push(L[0]);
  const R=L.map(([x,y])=>{const dx=x-C[0],dy=(y-C[1])*0.6,l=Math.hypot(dx,dy)||1,ox=dx/l,oy=dy/l,zf=zz(x,y);return [[x+ox*0.016,y+oy*0.016,Math.min(o.zb,zf-0.02)],[x+ox*0.02,y+oy*0.02,zf+0.012],[x+ox*0.008,y+oy*0.008,zf+0.03],[x-ox*0.012,y-oy*0.012,zf+0.016]];});
  mGrid(M,R,o.sc,o.sm,{ref:c=>[0,C[1],o.zb-0.1]});
  return {wy,zz};}
// колесо простого уровня: шина и диск
function c30WheelLo(M,cx,r,z,tw,st,dc){const sd=cx>=0?1:-1,C=[cx,r,z],A=a=>sd*a;M.wheels.push([cx,r,z,st?-r:r]);MTAG.w=M.wheels.length;
  mLathe(M,C,'x',[[r*0.66,A(-tw*0.5)],[r,A(-tw*0.26)],[r,A(tw*0.26)],[r*0.66,A(tw*0.5)]],8,'#18181a','tyre',{ref:()=>C});
  mLathe(M,C,'x',[[r*0.66,A(tw*0.5)],[0.001,A(tw*0.56)]],8,dc,'paint',{ref:()=>[cx-sd,r,z]});MTAG.w=0;}

B81_KINDS.closed30=X=>{const {M,S,K,hi,y,B,tube}=X,b=S.b||'b5',V=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,TT=V&&V.T.ok?V.T:{},col=S.color||'#2f3f5a',chrome='#d3d7dc',dk='#141518',PI=Math.PI,ss=b81ss;
  const limo=b==='b11',taxi=b==='b23',coupe=b==='b9',micro=b==='b31',aero=b==='b30'||!!S.aero,late=y>=1935||aero;
  const e=c30cl((y-(late?1935:1930))/4,0,1),lux=!!S.lux||limo||aero||(S.hp||0)>=4,hk=(micro||S.hp===undefined?0:([-0.08,-0.04,0,0.05,0.1,0.16][S.hp]||0))+vs(0,-0.07,0.09,0)*(micro?0.4:1);
  const door2=coupe||micro,six=!door2&&(limo||aero||b==='b5'||(taxi&&late)),sc=micro?0.72:1;
  // ---------- размеры ----------
  const wb=(micro?2.15:limo?3.15:coupe?2.7:aero?3.0:2.85)+hk,zF=wb/2,zR=-wb/2;
  const r=(micro?0.3:late?0.352:0.37-0.012*e)+vs(10,-0.01,0.014,0),tw=(micro?0.13:late?0.17:0.15)+vs(12,-0.01,0.02,0),t=micro?1.14:late?1.44:1.42,tF=t/2,XO=tF+tw/2+0.065;
  const H=(micro?0.575:late?(aero?0.785:0.775):0.69+0.012*e)+vs(4,-0.02,0.025,0);                      // наибольшая полуширина кузова (под поясом)
  const roofH=(micro?(late?1.5-0.03*e:1.56-0.03*e):late?1.545-0.045*e-(aero?0.01:0):1.62-0.05*e)+(limo?0.015:0)+vs(3,-0.04,0.04,0);
  const rr=late?0.11:0.135,yWt=roofH-rr,hWin=micro?0.37:late?0.4-0.01*e:0.4-0.01*e,belt=yWt-hWin;
  const kD=late?0.95:0.96,hip=roofH-(late?0.985:1.0),fy=hip-(late?0.22:0.24);
  const zG=late?zF+(micro?0.3:aero?0.46:0.4)+vs(11,-0.06,0.08,0):zF+(micro?0.07:0.1)+0.04*e+vs(11,-0.03,0.05,0);          // нос (1935+) или лицо решётки внизу (1930–1934)
  const hoodL0=micro?(late?1.12:1.02):limo?(late?1.74:1.64):coupe?(late?1.62:1.5):aero?1.76:late?1.66:1.56;
  const hoodL=hoodL0+vs(1,-0.1,0.12,0);
  const zWb=zG-hoodL,rake=late?0.19+0.04*e+(aero?0.03:0):0.045+0.05*e,zWt=zWb-rake;
  let cabL=micro?(late?1.64:1.52):limo?(late?2.5:2.2):coupe?(late?2.02:1.7):aero?2.3:late?2.25:1.92;cabL+=vs(2,-0.08,0.1,0)*(micro?0.5:1);
  const zRb=zWb-cabL,tailL=late?(micro?0.36:aero?0.82:coupe?0.58:limo?0.64:0.62):0,z0=zRb-tailL;
  // ---------- цвета ----------
  const two=V&&!taxi&&(TT.t2==='1'||(TT.t2===undefined&&V.r(6)<0.4)),twoC=V?(V.r(7)<0.5?dk:shade(col,-0.38)):dk,
    fendC=(late?taxi:(taxi||(y<1933&&!lux)))?dk:two&&V.r(8)<0.65?twoC:col,upC=col,roofP=two&&V.r(8)>=0.35?twoC:col,trimC=late||lux?chrome:'#1b1b1d',trimM=late||lux?'chrome':'paint',lin=late?'#cfc6b4':'#b9ad94',gls='#5d6f78';
  const seatC=taxi?'#3a2c22':limo?'#8a7a64':late?'#87715c':'#7a6a58',doorC=taxi?'#3a2e26':late?'#7c6852':'#6f5f4e';
  const wst=TT.w==='wire'?'wire':TT.w==='disc'?'disc':TT.w==='wood'&&y<1933?'wood':V&&!TT.w&&V.r(14)<0.3&&y>=1932?'wire':S.wheel==='wire'?'wire':S.wheel==='wood'&&y<1933?'wood':'disc';X.setWt(wst);
  const PT=(c,m)=>hi?{c,m:m||'paint',in:0.014,ic:lin,im:'cloth'}:{c,m:m||'paint'},GL={c:gls,m:'glass',two:true};
  // ---------- корпус ниже пояса: профили ----------
  const nS=late?2.9:3.6,sL=0.34,s0=0.5,eS=2/nS,a0=(s0-sL)/(1-sL)*PI/2,ca0=Math.cos(a0),f0=Math.pow(Math.sin(a0),eS),tuck=late?0.07:0.05;
  const crC=0.105,ytC=belt+(1-f0)*crC,ysC=fy+(late?0.045:0.02),yHS=Math.max(ysC+0.12,r+(late?0.2:0.21)),nT=late?4.2:5,ex=2/nT;
  const wG=micro?0.25:0.3+0.01*e,slant=late?0:0.04+0.08*e;
  let hwf,ysf,ytf,crf,z1,zQ=0,Rc=0;
  if(!late){Rc=micro?0.17:0.22;zQ=z0+Rc;z1=zG-slant-0.03;
    const hb=c30mono([[zQ,H*0.975],[zQ+0.45,H*0.995],[zWb-0.3,H],[zWb+0.02,H*0.975],[zWb+0.3,H*0.86],[(zWb+0.3+z1)/2,(H*0.86+wG)/2],[z1,wG]]),hq=hb(zQ);
    hwf=z=>z<zQ?hq*Math.pow(Math.max(0,1-Math.pow((zQ-z)/Rc,2/ex)),ex/2):hb(z);
    ysf=c30mono([[z0,fy+0.22],[zQ,fy+0.07],[zR+0.25,ysC],[zWb+0.02,ysC],[zWb+0.3,yHS],[z1,yHS]]);
    ytf=c30mono([[z0,ytC],[zWb,ytC],[zWb+0.3,ytC-0.012],[z1,ytC-0.07]]);
    crf=c30mono([[zWb+0.02,crC],[zWb+0.3,0.17],[z1,0.2]]);}
  else{z1=zG;const sharp=y>=1937||aero,kx=H/0.775,zc=zWb+0.3;
    const np=sharp?[[0.006,0.035],[0.06,0.11],[0.2,0.215],[0.45,0.32]]:[[0.005,0.1],[0.04,0.19],[0.14,0.27],[0.42,0.345]];
    hwf=c30mono([[zG,0]].concat(np.map(([d,w])=>[zG-d,w*kx]),[[(zG-0.45+zc)/2,(np[3][1]*kx+H*0.84)/2],[zc,H*0.84],[zWb+0.02,H*0.97],[zWb-0.3,H],[zRb+0.9*sc,H],[zRb+0.35*sc,H*0.98],[zRb,H*0.9],
      [z0+tailL*0.5,H*0.74],[z0+tailL*0.17,H*0.56],[z0+0.03,H*0.4],[z0+0.006,H*0.24],[z0,0]]));
    ysf=c30mono([[z0,fy+0.22],[zRb,fy+0.05],[zR+0.3,ysC],[zWb+0.02,ysC],[zWb+0.3,yHS],[zG-0.3,yHS],[zG,yHS-0.08]]);
    const yT0=micro?0.54:0.57,tf=aero?[[0.08,0.2],[0.3,0.42],[0.65,0.72]]:[[0.1,0.3],[0.3,0.55],[0.62,0.8]],yHM=ytC-0.1;
    ytf=c30mono([[z0,yT0]].concat(tf.map(([u,g])=>[z0+tailL*u,yT0+(ytC-yT0)*g]),[[zRb,ytC],[zWb,ytC],[zWb+0.3,ytC-0.02],[zG-0.5,yHM],[zG-0.14,yHM-0.07],[zG-0.03,yHM-0.17],[zG,yHM-0.3]]));
    crf=c30mono([[z0,0.1],[z0+tailL*0.3,0.24],[z0+tailL*0.8,0.2],[zRb,crC],[zWb+0.02,crC],[zWb+0.3,0.2],[zG-0.3,0.26],[zG,0.16]]);}
  const ymf=z=>ytf(z)-crf(z),Bd=c30Sec({hw:hwf,ys:ysf,ym:ymf,yt:ytf,n:nS,tuck,sL}),sec=Bd.sec,secX=Bd.secX,by=z=>sec(z,s0)[1],bxf=z=>sec(z,s0)[0];
  const tumK=late?0.17:0.07,sideX=(z,yy)=>{const [bx,byy]=sec(z,s0);return yy<=byy?secX(z,yy):bx-(yy-byy)*tumK;};
  const lowC=limo&&!late?shade(col,0.0):col,checker=taxi;
  let Sh=null;
  if(hi){Sh=b81Shell(M,{z0,z1,col,N:late?17:15,n:nS,tuck,sL,endK0:late?1.6:1.3,endK1:late?1.7:1,hw:hwf,ys:ysf,ym:ymf,yt:ytf,arches:[[zR,r,r+0.055]],
      cut:{z0:late?zRb:z0-1,z1:zWb,s:s0},extraZ:[zWb+0.3].concat(late?[zG-0.5]:[zQ]),bulk:late?[[zWb,'#2a2420',-1],[zRb,'#4a3f36',1]]:[[zWb,'#2a2420',-1]],
      inner:{z0:(late?zRb:z0)+0.03,z1:zWb,c:doorC},floor:{xin:micro?0.36:0.46}});
    if(!late){const ring=[];for(let k=0;k<=12;k++){const [x,yy]=sec(z1,k/12);ring.push([x,yy,z1]);}for(let k=11;k>=1;k--){const [x,yy]=sec(z1,k/12);ring.push([-x,yy,z1]);}mFace(M,ring,'#18191b','matte',[0,0.8,z1-1]);}}
  else{// простой уровень: тот же корпус редкой сеткой
    const Z=late?[z0,z0+0.03,z0+tailL*0.3,zRb,zR,zWb,zWb+0.3,zG-0.45,zG-0.12,zG-0.02,zG]:[z0].concat([0.55,0.9,0.985].map(c=>zQ-Rc*Math.pow(1-Math.pow(c,2/ex),ex/2)),[zQ,zR,zWb,zWb+0.3,z1]),SV=[0,0.34,0.5,0.8,1],cols=[];
    SV.forEach(s=>cols.push([s,1]));for(let k=SV.length-2;k>=0;k--)cols.push([SV[k],-1]);const c0=late?zRb:z0-1;
    b81Grid(M,Z.map(z=>cols.map(([s,sd])=>{const [x,yy]=sec(z,s);return [sd*x,yy,z];})),(i,j)=>{const zc=(Z[i]+Z[i+1])/2,sm=cols[j][1]===cols[j+1][1]?(cols[j][0]+cols[j+1][0])/2:1;return zc>c0&&zc<zWb&&sm>s0?null:{c:col,m:'paint'};},
      c=>[0,ysf(c[2])+0.2,c30cl(c[2],z0+0.4,z1-0.4)]);
    mFace(M,[[-H*0.9,ysC,zR-0.3],[H*0.9,ysC,zR-0.3],[H*0.9,ysC,zWb],[-H*0.9,ysC,zWb]],'#18191b','matte',[0,ysC+1,0]);
    if(!late){const ring=[[wG,yHS,z1],[wG,ytf(z1)-0.1,z1],[0,ytf(z1),z1],[-wG,ytf(z1)-0.1,z1],[-wG,yHS,z1]];mFace(M,ring,'#18191b','matte',[0,0.8,z1-1]);}}
  // ---------- «теплица»: лобовое — крыша — задняя стенка одной поверхностью рёбрами ----------
  const byA=by(zWb),yWs=ytf(zWb),vee=late&&(y>=1936||aero)&&!micro?(aero?0.11:0.075):0,D=(late?0.045:0.05)+vee,vv=vee/D,Rf=late?0.2:0.1,gx=0.9,cRW=micro?0.5:late?0.56:0.55,pA=late?0.06:0.055,zA=zWt-Rf;
  const zRW0=zRb+0.11*sc,zRW1=zRW0+(aero?0.36:0.27)*sc,zC1=zRW1+0.07*sc,zG0=zRb+0.02;let yRf;
  if(!late){const zP=zWt-0.5;yRf=z=>roofH-(z>zP?0.02*Math.pow((z-zP)/(zA-zP),2):0.035*Math.pow((zP-z)/(zP-zQ),2));}
  else{const sl=aero?0.62:0.85,yW0=ytC+0.07,Ln=z=>yW0+sl*(z-zRW0),dz=0.04*sc;
    yRf=c30mono([[zRb,ytC],[zRW0-dz,Ln(zRW0-dz)],[zRW0,yW0],[(zRW0+zRW1)/2,Ln((zRW0+zRW1)/2)],[zRW1,Ln(zRW1)],[zRW1+dz,Ln(zRW1+dz)],[zRW1+0.22*sc,roofH-0.075],[zRW1+0.52*sc,roofH-0.02],[zWt-0.55,roofH],[zA,roofH-0.02]]);}
  const rows=[],tau1=0.035/(yWt-byA),tau2=1-0.03/(yWt-yWs);
  const wsR=(tau,band)=>({zC:zWb+(zWt-zWb)*tau,yC:yWs+(yWt-yWs)*tau,zE:zWb+(zWt-zWb)*tau-D,yE:byA+(yWt-byA)*tau,v:vv,flat:gx,band});
  rows.push({shz:zWb,band:'sill'},wsR(tau1,'ws'),wsR(tau2,'head'),wsR(1,'arc'));
  {const nF=hi?4:2,rrF=yRf(zA)-yWt;for(let k=1;k<=nF;k++){const f=k/nF*PI/2,zC=zWt-Rf*(1-Math.cos(f));rows.push({zC,yC:yWt+rrF*Math.sin(f),zE:Math.min(zWt-D,zC),yE:yWt,v:vv*(1-k/nF),band:k<nF?'arc':'roof'});}}
  let iRW=0;
  const zHd=zWb-(micro?0.58:0.62)-0.24,roofZ=(za,zb,n)=>{const Z=[];for(let k=1;k<=n;k++)Z.push(za+(zb-za)*k/n);if(hi&&zHd<za-0.06&&zHd>zb+0.06){const i=Z.findIndex(z=>Math.abs(z-zHd)<0.07);if(i>=0&&i<n-1)Z[i]=zHd;else Z.push(zHd);}return Z.sort((a,b)=>b-a);};
  if(!late){const ZR=roofZ(zA,zQ,hi?6:2),nR=ZR.length;ZR.forEach((z,k0)=>{const k=k0+1;rows.push({zC:z,yC:yRf(z),zE:z,yE:yWt,band:k<nR?'roof':'arcR',ins:k<nR});});
    const Rv=micro?0.16:0.19,yRq=yRf(zQ),yWl=yRq-Rv,nA=hi?5:2,yB0=by(zQ);
    for(let k=1;k<=nA;k++){const f=k/nA*PI/2;rows.push({zC:zQ-Rc*Math.sin(f),yC:yRq-Rv*(1-Math.cos(f)),zE:zQ,yE:yWt-(yWt-yWl)*(1-Math.cos(f)),band:k<nA?'arcR':'wall'});}
    iRW=rows.length;[[yWl-0.025,'rw'],[yB0+0.11,'wall'],[yB0+0.03,'wall']].forEach(([yy,band])=>rows.push({zC:z0,yC:yy,zE:zQ,yE:yy,flat:cRW,band}));rows.push({edge:1});}
  else{const zE0=zC1+0.25*sc,ZL=roofZ(zA,zE0,hi?6:2);(hi?[zC1+0.12*sc,zC1,zRW1+0.04*sc]:[zC1]).forEach(z=>ZL.push(z));
    const iw=ZL.length;ZL.push(zRW1,zRW0);if(hi)ZL.push(zRb+0.07*sc);
    ZL.forEach((z,k)=>{const byy=by(z),tq=c30cl((z-zG0)/(zC1-zG0),0,1);
      rows.push({zC:z,yC:yRf(z),zE:z,yE:byy+(yWt-byy)*(1-(1-tq)*(1-tq)),n:nT+(nS-nT)*ss(zE0,zRb,z),kb:ss(zRW0,zRb,z),band:k<iw?'roof':k===iw?'rw':'deck',flat:k===iw||k===iw+1?cRW:0});});
    iRW=rows.length-(hi?3:2);rows.push({shz:zRb});}
  const shPt=(z,c,sd)=>{const Ym=ymf(z),Yt=ytf(z),ap=Math.acos(Math.min(1,Math.pow(c,1/eS)*ca0));return [sd*c*hwf(z)*Math.pow(ca0,eS),Ym+(Yt-Ym)*Math.pow(Math.sin(ap),eS),z];};
  const topPt=(R,c,sd)=>{if(R.shz!==undefined)return shPt(R.shz,c,sd);
    if(R.edge){const z=zQ-Rc*Math.pow(Math.max(0,1-Math.pow(c,2/ex)),ex/2),[x,yy]=sec(z,s0);return [sd*x,yy,z];}
    const er=2/(R.n||nT),sa=Math.pow(Math.max(0,1-Math.pow(c,2/er)),er/2),v=R.v||0,fl=R.flat&&c<=R.flat+1e-6;
    let p=[sd*sideX(R.zE,R.yE)*c,fl?R.yC:R.yE+(R.yC-R.yE)*sa,R.zE+(R.zC-R.zE)*((1-v)*(fl?1:sa)+v*(1-c))];
    if(R.kb){const q=shPt(R.zC,c,sd);p=[p[0]+(q[0]-p[0])*R.kb,p[1]+(q[1]-p[1])*R.kb,p[2]+(q[2]-p[2])*R.kb];}return p;};
  const CL=(hi?[1,0.999,0.99,0.965,gx,0.75,cRW,0.3,0]:[1,0.985,gx,cRW,0]),cols=[];CL.forEach(c=>cols.push([c,1]));for(let k=CL.length-2;k>=0;k--)cols.push([CL[k],-1]);
  const insert=!late&&!(V&&V.r(13)<0.3),roofC=roofP;
  b81Grid(M,rows.map(R=>cols.map(([c,sd])=>topPt(R,c,sd))),(i,j)=>{const bd=rows[i].band,cm=(cols[j][0]+cols[j+1][0])/2;
      if(bd==='ws')return cm<gx?GL:PT(upC);if(bd==='rw')return cm<cRW?GL:PT(upC);
      if(bd==='roof'&&insert&&rows[i].ins&&cm<0.75)return hi?{c:'#1f1e1d',m:'leather',in:0.014,ic:lin,im:'cloth'}:{c:'#1f1e1d',m:'leather'};return PT(roofC);},
    c=>[0,belt-0.15,c30cl(c[2],(late?zRb:z0)+0.45,zWb-0.45)]);
  // рамки лобового и заднего стекла
  if(hi){const R1=rows[1],R2=rows[2],nw=b81nrm([0,rake,yWt-yWs]),P=(R,c,sd)=>topPt(R,c,sd),fo={col:upC,fc:trimC==='#1b1b1d'&&!late?chrome:trimC,fm:'chrome',r:0.009};
    if(vee){[-1,1].forEach(sd=>c30Pane(M,[P(R1,0,1),P(R1,gx,sd),P(R2,gx,sd),P(R2,0,1)],[0.004,0.04,0.045,0.004],b81nrm([sd*vee/0.6,rake,yWt-yWs]),fo));
      mTube(M,[b81add(P(rows[0],0,1),nw,0.006),b81add(P(rows[3],0,1),nw,0.006)],0.012,5,chrome,'chrome');}
    else c30Pane(M,[P(R1,gx,-1),P(R1,gx,1),P(R2,gx,1),P(R2,gx,-1)],[0.035,0.035,0.035,0.035],nw,fo);
    const Ra=rows[iRW],Rb=rows[iRW+1],nr=late?b81nrm([0,0.7,-0.7]):[0,0,-1],fr={col:upC,fc:trimC,fm:trimM,r:0.008},rc=late?0.06:0.045;
    if(late&&!aero&&!micro&&y<1938){[-1,1].forEach(sd=>c30Pane(M,[P(Ra,0.04,sd),P(Ra,cRW,sd),P(Rb,cRW,sd),P(Rb,0.04,sd)],[rc*0.5,rc,rc,rc*0.5],nr,fr));
      mFace(M,[P(Ra,0.04,-1),P(Ra,0.04,1),P(Rb,0.04,1),P(Rb,0.04,-1)].map(q=>b81add(q,nr,0.003)),upC,'paint',null,true);}
    else c30Pane(M,[P(Ra,cRW,-1),P(Ra,cRW,1),P(Rb,cRW,1),P(Rb,cRW,-1)],[rc,rc,rc,rc],nr,fr);}
  // ---------- боковины «теплицы»: плоские панели — стойки и стёкла ----------
  const zSf=f=>zWb+(zWt-zWb)*f-D,zB=zWb-(coupe?1.2:micro?0.88:1.05),zEnd=late?zC1:zQ,zGl=late?zC1+0.07*sc:(six||door2?zQ+0.09:zQ+(limo?0.3:0.26));
  const SC=[{z:f=>f<1e-6?zWb:zSf(f),k:'p'},{z:f=>zSf(f)-pA,k:'g'},{z:()=>zB+0.03,k:'p'},{z:()=>zB-0.03,k:'g'}];
  if(!door2&&(six||!late)){const zCp=six?zGl+(zB-zGl)*(late?0.36:0.42):zGl+0.03;SC.push({z:()=>zCp+0.03,k:'p'});if(six)SC.push({z:()=>zCp-0.03,k:'g'});}
  if(SC[SC.length-1].k==='g')SC.push({z:()=>zGl,k:'p'});SC.push({z:()=>zEnd,k:'p'});
  const hS=yWt-byA,FR=hi?[0,0.022/hS,1-0.035/hS,1]:[0,1],gB=hi?1:0;
  [-1,1].forEach(sd=>{const sp=(z,f)=>{const yb_=by(z),yy=yb_+(yWt-yb_)*f;return [sd*sideX(z,yy),yy,z];},G=SC.map(c=>FR.map(f=>sp(c.z(f),f)));
    b81Grid(M,G,(i,j)=>SC[i].k==='g'&&j===gB?GL:PT(upC),c=>[0,c[1],c[2]]);
    if(hi)SC.forEach((c,i)=>{if(c.k!=='g')return;const P=[G[i][1],G[i+1][1],G[i+1][2],G[i][2]],last=i>=SC.length-3,rq=late&&last?0.1:0.04;
      c30Pane(M,P,[i===1&&late?0.02:0.035,late&&last?0.06:0.035,rq,i===1&&late?0.05:0.035],[sd,tumK,0],{col:upC,fc:trimC,fm:trimM,r:0.007});});
    // задняя стойка за последним окном (1935+): панель от пояса до спадающей кромки крыши
    if(late){const Rs=rows.filter(R=>R.shz===undefined&&R.zC<=zC1+1e-6),G2=Rs.map(R=>{const q=topPt(R,1,sd),z=q[2],yb_=by(z);return [[sd*bxf(z),yb_,z],[sd*sideX(z,(yb_+q[1])/2),(yb_+q[1])/2,z],q];});
      G2.push([0,0,0].map(()=>[sd*bxf(zRb),by(zRb),zRb]));b81Grid(M,G2,()=>PT(upC),c=>[0,c[1],c[2]+0.3]);}
    // водосток над окнами
    if(hi){const P=[];rows.forEach(R=>{if(R.shz!==undefined||R.edge||R.band==='ws'||R.band==='head'||R.flat)return;if(late&&R.zC<zC1-0.01)return;const q=topPt(R,1,sd);P.push([q[0]+sd*0.007,q[1]+0.014,q[2]]);});
      if(P.length>2)mTube(M,P,0.008,4,late?shade(col,-0.25):dk,'paint');}});
  // ---------- шасси ----------
  const ww=V?(lux||V.r(15)<0.4||(late&&(S.hp||0)>=3)):lux||(late&&(S.hp||0)>=3),discC=late?col:shade(col,-0.12),yf=fy-0.02,fwR=micro?0.3:0.38,yFh=r+0.12;
  [-1,1].forEach(sd=>{if(hi){b81Wheel(X,sd*tF,r,zF,r,tw,true,wst,{ww,discC});b81Wheel(X,sd*tF,r,zR,r,tw,false,wst,{ww,discC});}
    else{c30WheelLo(M,sd*tF,r,zF,tw,true,wst==='wire'?'#7d8187':discC);c30WheelLo(M,sd*tF,r,zR,tw,false,wst==='wire'?'#7d8187':discC);}
    B(sd*fwR-0.035,yf-0.1,zR-0.3,sd*fwR+0.035,yf,zWb+0.25,K.chassis,'paint');tube([[sd*fwR,yf-0.05,zWb+0.2],[sd*fwR,yFh,zF-0.42],[sd*fwR,yFh,zF+0.3]],0.045,K.chassis,'paint',hi?6:4);});
  B(-tF+0.07,r-0.03,zF-0.035,tF-0.07,r+0.035,zF+0.035,K.chassis,'paint');tube([[-tF+0.06,r,zR],[tF-0.06,r,zR]],0.045,K.chassis,'paint',hi?8:4);
  B(-0.2,Math.max(0.17,yf-0.28),zF-0.75,0.2,yHS+0.02,zF-0.02,'#1b1c1e','matte');
  if(hi){mLathe(M,[0,r,zR],'z',[[0,-0.13],[0.1,-0.1],[0.15,0],[0.1,0.1],[0.05,0.2],[0,0.21]],10,K.chassis,'paint');
    [-1,1].forEach(sd=>[zF,zR].forEach(z=>{const P=[];for(let k=0;k<=6;k++){const u=k/6*2-1;P.push([sd*fwR,r+0.075-0.06*(1-u*u),z+u*0.46]);}tube(P,0.02,'#2a2b2e','paint',4);}));
    tube([[0.2,Math.max(0.24,yf-0.1),zF-0.3],[0.24,0.25,zF-0.95],[0.24,0.25,zR-0.25]],0.026,'#3a3b3e','metal',6);mLathe(M,[0.24,0.25,zR+0.6],'z',[[0.065,-0.28],[0.085,-0.2],[0.085,0.2],[0.065,0.28]],10,'#3a3b3e','metal');
    tube([[0,Math.max(0.24,yf-0.1),zF-0.75],[0,r+0.02,zR+0.2]],0.03,K.chassis,'paint',6);}
  [-1,1].forEach(sd=>{const za=zWb+0.02,zb=late?zG-0.32:z1,n=hi?8:3,G=[];for(let k=0;k<=n;k++){const z=za+(zb-za)*k/n,x=secX(z,ysf(z))-0.006,yl=ysC-0.02+(yFh-0.05-ysC+0.02)*ss(zWb+0.25,zF-0.35,z);G.push([[sd*x,ysf(z)+0.015,z],[sd*(x-0.012),yl,z]]);}
    mGrid(M,G,fendC,'paint',{two:true,ref:c=>[0,c[1],c[2]]});});
  // ---------- крылья и подножки ----------
  const Rw=r+0.065,yb=ysC+0.014,nA=hi?(B81.hd?16:12):4,nTl=hi?7:3,zTail=zWb+(late?-0.02:0.08),zBr=zR+Rw+(late?0.2:0.26),dsF=late?0.085:0.065,dsR=late?0.07:0.05;
  const fa=arcPath(r,zF,Rw,late?-0.2:-0.12,PI*(late?0.7:0.72),nA),eP=fa[fa.length-1],fpath=fa.concat(bez2(eP,[yb+0.025,eP[1]-(late?0.4:0.45)],[yb,zTail],nTl));
  const ra=arcPath(r,zR,Rw,PI*0.27,PI*(late?0.8:1.1),nA),sP=ra[0];let rpath=[[yb,zBr]].concat(bez2([yb,zBr],[sP[0]-0.03,sP[1]+0.13],sP,hi?5:2),ra.slice(1));
  if(late){const eR=ra[ra.length-1];rpath=rpath.concat(bez2(eR,[eR[0]-0.15,eR[1]-0.14],[yb+0.07,zR-r-(micro?0.28:0.46)],hi?6:3));}
  const pN=P=>{const n=P.length,N=[];let top=0;for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],ty=b[0]-a[0],tz=b[1]-a[1],tl=Math.hypot(ty,tz)||1;N.push([-tz/tl,ty/tl]);if(P[i][0]>P[top][0])top=i;}
    if(N[top][0]<0)N[top]=[-N[top][0],-N[top][1]];for(let i=top+1;i<n;i++)if(N[i][0]*N[i-1][0]+N[i][1]*N[i-1][1]<0)N[i]=[-N[i][0],-N[i][1]];for(let i=top-1;i>=0;i--)if(N[i][0]*N[i+1][0]+N[i][1]*N[i+1][1]<0)N[i]=[-N[i][0],-N[i][1]];return N;};
  const NF=pN(fpath),NR=pN(rpath),skirt=late&&lux&&!taxi,iTopR=(hi?5:2)+Math.round(nA*0.28),Ro=r+0.02;
  const arch=(Z,zc)=>{const d=Math.abs(Z-zc);return d<Ro?r+Math.sqrt(Ro*Ro-d*d)*0.94:0;};
  [-1,1].forEach(sd=>{
    // переднее крыло: гребень над колесом, внутрь — пологая полка до боковины капота, назад — длинный хвост к подножке
    c30Fender(M,sd,{path:fpath,col:fendC,f:(i,Y,Z)=>{const ft=i>nA?(i-nA)/nTl:0,fr=c30cl((Z-zF)/Rw,0,1),lw=i>nA?0:c30cl((r+0.14-Y)/0.2,0,1);let xi,yi=Y-(late?0.1+0.1*fr*fr:0.11)*(1-ft)*(1-lw);if(late&&Z<=z1){const q=ss(zG-0.5,zG-0.3,Z);yi+=(Math.max(yi,ysf(Z)+0.01)-yi)*q;}
        if(Z>z1-0.02){const q=c30cl((Z-z1)/(zF+Rw-z1+1e-3),0,1);xi=wG+0.02+(tF-0.2-wG)*q*q+0.06*lw;}
        else xi=Math.max(0.03,secX(Z,Math.max(yi,ysf(Z)+0.01))-0.012);
        const xo=XO-(late?Math.min(0.09,XO-tF-0.056)*fr*fr*fr:0.05*lw*lw),xc=c30cl(tF-(late?0.01:0.05),xi+0.03,xo-0.03),ds=(dsF+(late?0.04*fr:0))*(1-ft)*(1-0.6*lw)+0.022*ft,o={xi,yi,xc,xo,ds,vl:0.03*(1-ft)+0.028*ft};
        if(late){const ys_=Y-NF[i][0]*ds,ar=arch(Z,zF);o.yv=ft>0?ys_-0.03-0.05*(1-ft):Math.max(ar,Math.min(ys_-0.012-0.05*(1-lw),r-0.07));}return o;}});
    // заднее крыло: подъём от подножки, гребень; у 1935+ — «капля» с глубокой отбортовкой, у дорогих — закрытая юбкой
    c30Fender(M,sd,{path:rpath,col:fendC,f:(i,Y,Z)=>{const bk=c30cl((zR-Z)/Rw,0,1),up=i>=iTopR?1:c30cl((Y-yb)/0.25,0,1);let yi=Y,xi=secX(Z,yi)-0.012;if(!late&&Z<zQ)xi=Math.max(xi,hwf(zQ)*0.95);if(late)xi=Math.max(xi,tF-0.12);
        const xo=late?Math.min(XO,Math.max(xi+0.03,hwf(Math.max(Z,z0+0.02))+0.1-0.09*ss(zR-Rw*0.9,zR-Rw-0.4,Z))):XO,xc=c30cl(tF+0.01,xi+0.02,xo-0.02),ds=0.02+(dsR-0.02)*up,o={xi,yi,xc,xo,ds,vl:0.028+0.012*up+0.03*bk};
        if(late){const ys_=Y-NR[i][0]*ds,ar=skirt?0:arch(Z,zR);o.yv=Math.max(ar,Math.min(ys_-0.04,skirt?yb+0.01:r-0.04));}return o;}});
    if(skirt&&hi)mTube(M,[[sd*(XO+0.002),yb+0.04,zR+Rw*0.7],[sd*(XO+0.002),yb+0.04,zR-Rw*0.7]],0.007,3,chrome,'chrome');
    // подножка: резиновый коврик с рёбрами, хромовая кромка
    const x0=sd*(H*0.9),x1=sd*(XO-0.004),f=B(Math.min(x0,x1),yb-0.035,zBr-0.02,Math.max(x0,x1),yb,zTail+0.02,late?fendC:dk,'paint');
    if(hi){f.t.deco=[];const nk=late?3:6;for(let k=1;k<nk;k++){const xx=x0+(x1-x0)*(0.25+0.7*k/nk);f.t.deco.push({a:[xx,yb+0.002,zBr+0.05],b:[xx,yb+0.002,zTail-0.05],w:0.012,c:'#2c2c2e'});}
      mTube(M,[[x1,yb-0.012,zBr],[x1,yb-0.012,zTail]],0.009,4,chrome,'chrome');}});
  // ---------- перёд ----------
  const yBm=r+(late?0.07:0.12);
  if(!late){const yGt=ytf(z1)+0.014,yGb=r+0.075,gc=lux||y>=1932;
    const g=c30Grille(X,{z:zG,zb:z1+0.012,w:wG+0.014+vs(16,-0.03,0.04,0),yb:yGb+vs(17,-0.02,0.03,0),yt:yGt+vs(18,-0.05,0.06,0),slant:slant*vs(19,0.5,1.7,1),bulge:(0.015+0.035*e)*vs(20,0.4,1.8,1),taper:vs(21,0.0,0.12,0.05),arch:vs(22,0.4,1.0,0.72),point:vs(23,0.05,0.2,0.1)+0.45*e*vs(24,0.4,1.2,1),bars:micro?11:vp(25,[11,13,15,17,19],15),fc:chrome,fm:'chrome',sc:gc?chrome:col,sm:gc?'chrome':'paint'});
    // пробка радиатора и фигурка без марки
    const zc=zG-slant-0.035;mLathe(M,[0,yGt+0.012,zc],'y',[[0.036,0],[0.04,0.016],[0.034,0.034],[0,0.04]],hi?10:6,chrome,'chrome');
    if(hi&&lux){mSphere(M,0,yGt+0.075,zc,0.022,chrome,'chrome',1.3);[-1,1].forEach(sd=>mFace(M,[[0,yGt+0.06,zc],[sd*0.07,yGt+0.11,zc-0.09],[0,yGt+0.09,zc+0.03]],chrome,'chrome',null,true));}
    // фары-чаши на перекладине, стойки к крыльям
    const lx=wG+(micro?0.17:0.2)+vs(26,-0.03,0.07,0),ly=yGt-(micro?0.17:0.2)+vs(27,-0.05,0.04,0),lz=zG-slant*0.6-0.02,lr=(micro?0.095:0.118)*vs(28,0.85,1.18,1),lk=vs(29,1.0,1.8,1.35);
    [-1,1].forEach(sd=>{c30Bowl(M,[sd*lx,ly,lz],lr,lr*lk,V&&V.r(30)<0.3?col:chrome,V&&V.r(30)<0.3?'paint':'chrome');tube([[sd*lx,ly-lr,lz-0.08],[sd*(lx+0.02),yHS+0.1,lz-0.1]],0.014,chrome,'chrome',hi?5:3);});
    tube([[-lx,ly-lr*0.9,lz-0.09],[-lx*0.5,ly-lr-0.04,lz-0.02],[0,ly-lr-0.055,lz+0.03+slant*0.4],[lx*0.5,ly-lr-0.04,lz-0.02],[lx,ly-lr*0.9,lz-0.09]],0.012,chrome,'chrome',hi?5:3);
    if(hi&&lux)[-1,1].forEach(sd=>b81Rev(M,[sd*(lx-0.03),ly-lr-0.12,lz-0.02],[0,0,1],[[0.012,-0.16],[0.02,-0.06],[0.045,0.0],[0.05,0.012]],10,chrome,'chrome'));
    // фартук между лонжеронами и двойной бампер
    mFace(M,[[-wG,yGb+0.02,zG-0.02],[wG,yGb+0.02,zG-0.02],[fwR,yFh-0.04,zF+0.3],[-fwR,yFh-0.04,zF+0.3]],'#101113','matte',[0,0,zF],true);
    X.bumper(zG+0.36,(micro?0.6:0.78)+vs(31,-0.06,0.1,0),yBm);if(hi)[-1,1].forEach(sd=>tube([[sd*fwR,yFh,zF+0.28],[sd*fwR,yBm,zG+0.35]],0.016,K.chassis,'paint',4));}
  else{const nose=hi?(x,yy)=>Sh.end(x,yy,true):(x,yy)=>{let lo=zG-0.6,hh=zG;for(let k=0;k<14;k++){const m=(lo+hh)/2;if(secX(m,yy)>Math.abs(x))lo=m;else hh=m;}return [[x,yy,(lo+hh)/2],[0,0,1]];};
    const sharp=y>=1937||aero,yG0=ysf(zG)+0.03,yG1=sharp?ymf(zG-0.3)+0.06:ytf(zG-0.2)-0.03,wB=(micro?0.17:sharp?0.24:0.21)*vs(32,0.85,1.2,1),wTp=(micro?0.05:sharp?0.13:0.07)*vs(33,0.5,1.5,1),wAt=v=>wB+(wTp-wB)*Math.pow(v,sharp?2:1.4);
    const gf=(u,v)=>{const yy=yG0+(yG1-yG0)*v;return nose(u*wAt(v),yy);};
    b81Patch(M,gf,-1,1,0,1,hi?(sharp?12:8):2,hi?8:3,0.004,'#141516','matte');
    if(hi){if(sharp){const nb=micro?6:vp(34,[6,8,9,11,13],9);for(let k=0;k<nb;k++){const v=(k+0.5)/nb;b81Rib(M,tt=>gf(tt,v),-1,1,14,0.012,0.006,chrome,'chrome',{h:0.008});}b81Rib(M,tt=>gf(0,tt),0,1,8,0.02,0.01,chrome,'chrome',{h:0.012});}
      else{const nb=micro?4:vp(34,[4,5,6,8],6);for(let k=-nb;k<=nb;k++){const u=k/nb;b81Rib(M,tt=>gf(u,tt),0.02,0.98,8,k===0?0.022:0.009,0.006,chrome,'chrome',{h:k===0?0.014:0.007});}}
      // капот-«аллигатор»: хромовый гребень от носа к торпедо, боковые «стрелы»
      b81Rib(M,tt=>Sh.top(0,zG-0.2-(zG-0.26-zWb)*tt),0,1,12,0.016,0.004,chrome,'chrome',{h:0.009});
      [-1,1].forEach(sd=>{for(let k=0;k<3;k++){const yy=tt=>by(zWb+0.42)-0.1-k*0.045+0*tt;b81Rib(M,tt=>Sh.side(zWb+0.42+(0.5-k*0.06)*tt,yy(tt)-0.02*tt,sd),0,1,6,0.012,0.004,chrome,'chrome',{h:0.007});}});}
    // фары: «пули» у капота (1935–1937) или в крыльях (1938–1939 и у обтекаемого)
    if(y>=1938||aero){[-1,1].forEach(sd=>{const a=0.9,py=r+Math.sin(a)*(Rw+0.045),pz=zF+Math.cos(a)*(Rw+0.045)+0.02,lr=(micro?0.082:0.098)*vs(28,0.85,1.2,1);c30Bowl(M,[sd*(tF-0.03),py,pz],lr,lr*vs(29,2.4,3.8,3.2),fendC,'paint',1);
        if(hi){const q=nose(sd*0.3,yG0+0.06);b81Lamp(M,[sd*(tF-0.2),py-0.17,pz+0.04],[0,0,1],0.028,{lens:'#e8b45a',l:0});}});}
    else{const zL=zG-(micro?0.32:0.44),lx=hwf(zL)+0.13,ly=ytf(zL)-0.11,lr=(micro?0.085:0.105)*vs(28,0.85,1.2,1);[-1,1].forEach(sd=>{c30Bowl(M,[sd*lx,ly,zL+0.1],lr,lr*vs(29,1.8,3.2,2.5),col,'paint');
        tube([[sd*lx,ly-lr*0.9,zL-0.02],[sd*(lx+0.01),ysf(zL)+0.05,zL-0.04]],0.02,col,'paint',hi?6:3);});}
    // бампер: одна широкая хромовая полоса с клыками
    const zB1=zG+(micro?0.14:0.1),bw=(micro?0.6:0.83)+vs(31,-0.07,0.08,0),bt=vs(35,0.026,0.044,0.034),bp=[[-bw,yBm,zB1-0.12],[-bw*0.95,yBm,zB1-0.05],[-bw*0.6,yBm,zB1-0.012],[0,yBm,zB1],[bw*0.6,yBm,zB1-0.012],[bw*0.95,yBm,zB1-0.05],[bw,yBm,zB1-0.12]];
    mTube(M,bp,bt,hi?7:3,chrome,'chrome');if(hi&&!(V&&V.r(36)<0.25))[-1,1].forEach(sd=>{b81Rev(M,[sd*0.3,yBm-0.07,zB1+0.02],[0,1,0],[[0.03,0],[0.036,0.06],[0.03,0.13],[0.012,0.16],[0,0.162]],10,chrome,'chrome');tube([[sd*fwR,yFh,zF+0.28],[sd*fwR,yBm,zB1-0.03]],0.016,K.chassis,'paint',4);});}
  // ---------- капот, пояс, двери ----------
  if(hi){const hb=(z,sd)=>by(z)-0.028;
    if(!late){b81Rib(M,tt=>Sh.top(0,zWb+0.3+(z1-zWb-0.31)*tt),0,1,8,0.014,0.004,lux?chrome:shade(col,-0.4),lux?'chrome':'paint',{h:0.007});
      [-1,1].forEach(sd=>{const ls=vp(40,[0.045,0.06,0.075],0.06),n=Math.round((z1-zWb-0.62)/ls);for(let k=0;k<n;k++){const z=zWb+0.42+k*ls;b81Patch(M,(zz,yy)=>Sh.side(zz,yy,sd),z,z+ls/3,yHS+0.07+vs(41,-0.03,0.06,0),ymf(z)-0.05,1,2,0.004,'#121213','matte');}
        b81Rib(M,tt=>Sh.side(zWb+0.31+(z1-zWb-0.32)*tt,ymf(zWb+0.31+(z1-zWb-0.32)*tt)+0.0,sd),0,1,6,0.006,0.002,'#0c0c0e','matte');});}
    // шов капота у торпедо
    {const z=zWb+0.3,P=[];for(let k=0;k<=14;k++){const [x,yy]=sec(z,0.1+0.9*k/14);P.push([x+0.003,yy+0.003,z]);}for(let k=13;k>=0;k--){const [x,yy]=sec(z,0.1+0.9*k/14);P.push([-x-0.003,yy+0.003,z]);}mTube(M,P,0.004,3,'#0c0c0e','paint');}
    const zM0=(late?zRb+0.1:zQ)+0.02,zM1=late?zG-0.55:z1-0.03;
    [-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd);
      // поясной молдинг от кормы до радиатора
      b81Rib(M,tt=>{const z=zM0+(zM1-zM0)*tt;return sdz(z,hb(z)+vs(37,-0.06,0.015,0));},0,1,22,(late?0.016:0.03)*vs(38,0.6,1.8,1),0.004,late?(V&&V.r(39)<0.3?shade(col,-0.4):chrome):(fendC===dk?dk:shade(col,-0.35)),late&&!(V&&V.r(39)<0.3)?'chrome':'paint',{h:late?0.008:0.006});
      if(lux&&!late)b81Rib(M,tt=>{const z=zM0+(zM1-zM0)*tt;return sdz(z,hb(z)+0.004);},0,1,22,0.005,0.012,'#d8cfae','paint');
      // швы дверей, ручки, петли
      const zD0=zWb-0.015,seams=[zD0,zB],yd0=ysC+0.05;if(!door2)seams.push(late?zGl+0.05:Math.max(zR+r+0.1,zGl+0.02));
      seams.forEach(zz=>{const dz=Math.abs(zz-zR),ya=dz<Rw+0.03?r+Math.sqrt((Rw+0.03)*(Rw+0.03)-dz*dz)+0.02:yd0,y0s=Math.max(yd0,ya);if(y0s<hb(zz)-0.1)b81Rib(M,tt=>sdz(zz,y0s+(hb(zz)-0.02-y0s)*tt),0,1,6,0.009,0.003,'#08080a','matte');});
      const hz=door2?[zB+0.1]:(late?[zB+0.1,zB-0.1]:[zB+0.1,zB-0.1]);hz.forEach((zz,i)=>{const [p,n]=sdz(zz,hb(zz)-0.09);mTube(M,[b81add(p,n,0.004),b81add(p,n,0.03),b81add(b81add(p,n,0.03),[0,0,i?-1:1],0.13)],0.0105,4,chrome,'chrome');});
      if(!late)[zD0].concat(door2?[]:[seams[2]]).forEach(zz=>[yd0+0.1,hb(zz)-0.1].forEach(yy=>{const [p]=sdz(zz,yy);mBox(M,p[0]-0.008,yy-0.035,zz-0.01,p[0]+0.008,yy+0.035,zz+0.01,chrome,'chrome');}));
      // шашечный пояс такси
      if(checker){const zc0=zRb+(late?0.5:0.3),n=Math.floor((zWb-0.1-zc0)/0.1);for(let k=0;k<n;k+=2)b81Patch(M,sdz,zc0+k*0.1,zc0+(k+1)*0.1,hb(zB)-0.14,hb(zB)-0.06,1,1,0.004,'#101012','paint');
        for(let k=1;k<n;k+=2)b81Patch(M,sdz,zc0+k*0.1,zc0+(k+1)*0.1,hb(zB)-0.22,hb(zB)-0.14,1,1,0.004,'#101012','paint');}
      // зеркало на стойке со стороны водителя
      if(sd>0){const f=0.3,q=[sd*sideX(zSf(f)-0.02,byA+hS*f),byA+hS*f,zSf(f)-0.02],c=[q[0]+sd*0.1,q[1]+0.05,q[2]+0.03];tube([q,c],0.007,chrome,'chrome',4);mLathe(M,c,'z',[[0.001,-0.012],[0.044,-0.008],[0.05,0],[0.044,0.008],[0.001,0.012]],10,chrome,'chrome');}});
    // щётка стеклоочистителя: до 1935 года — сверху, позже — снизу
    {const R=late?rows[1]:rows[2],p=topPt(R,0.45,1),q=topPt(late?rows[2]:rows[1],0.62,1),n=[0,0,1],m=[p[0]+(q[0]-p[0])*0.62,p[1]+(q[1]-p[1])*0.62,p[2]+(q[2]-p[2])*0.62+0.014];
      tube([[p[0],p[1],p[2]+0.014],m],0.005,'#1a1a1c','paint',3);tube([[m[0]-0.07,m[1]+(late?0.05:-0.05),m[2]],[m[0]+0.07,m[1]+(late?-0.03:0.03),m[2]]],0.006,'#1a1a1c','paint',3);}
    // козырёк над лобовым стеклом (до 1933 года)
    if(!late&&(V?V.r(43)<0.6&&y<1934:y<1933)){const w=sideX(zWt-D,yWt)*0.97,zv=zWt+0.004,G=[];for(let k=0;k<=3;k++){const u=k/3;G.push([[-w,yWt+0.055-0.06*u*u,zv+0.14*u],[w,yWt+0.055-0.06*u*u,zv+0.14*u]]);}
      mGrid(M,G,'#1f1e1d','leather',{two:true,ref:c=>[0,c[1]-1,c[2]]});[-1,1].forEach(sd=>mFace(M,[[sd*w,yWt+0.055,zv],[sd*w,yWt-0.005,zv+0.14],[sd*w,yWt-0.02,zv]],'#1f1e1d','leather',null,true));}
    // лючок вентиляции на торпедо, подфарники на торпедо у дорогих (1930–1934)
    {const [p,n]=Sh.top(0,zWb+0.15);mBox(M,-0.13,p[1]+0.002,zWb+0.08,0.13,p[1]+0.008,zWb+0.22,shade(col,-0.25),'paint');}
    if(!late&&lux)[-1,1].forEach(sd=>{const [p,n]=Sh.side(zWb+0.16,by(zWb+0.16)+0.0,sd);c30Bowl(M,[p[0]+sd*0.03,p[1]+0.06,p[2]+0.03],0.036,0.07,chrome,'chrome');});}
  // ---------- корма ----------
  const yPl=fy+0.1;
  if(!late){const zBk=z0-(door2?0.42:0.5);
    B(-0.42,yf-0.12,z0-0.04,0.42,fy+0.2,z0+0.26,dk,'paint');                                         // бак между лонжеронами
    if(!door2){// сундук на решётке
      const y0=fy+0.16,y1=belt-0.12,za=z0-0.4,zb=z0-0.035,tc=limo?'#1f1f22':'#33271f';
      if(hi){mRBox(M,-0.47,y0,za,0.47,y1,zb,0.035,tc,'leather');[-0.3,0.3].forEach(xx=>mTube(M,[[xx,y0,zb],[xx,y1+0.004,zb-0.03],[xx,y1+0.004,za+0.03],[xx,y0,za-0.004]],0.009,3,'#15100c','leather'));
        [-1,1].forEach(sd=>{tube([[sd*0.4,y0-0.02,z0+0.02],[sd*0.4,y0-0.02,za-0.04]],0.013,dk,'paint',4);mBox(M,sd*0.47-0.004,(y0+y1)/2-0.03,(za+zb)/2-0.05,sd*0.47+0.006,(y0+y1)/2+0.03,(za+zb)/2+0.05,chrome,'chrome');});
        tube([[-0.4,y0-0.02,za-0.04],[0.4,y0-0.02,za-0.04]],0.013,dk,'paint',4);}
      else B(-0.47,y0,za,0.47,y1,zb,tc,'leather');}
    else{const sy=r+(micro?0.3:0.34);if(hi){X.spare(0,sy,z0-0.13,r*0.97,tw,'z');mLathe(M,[0,sy,z0-0.13],'z',[[r*0.55,-tw*0.32],[r*0.2,-tw*0.5],[0.001,-tw*0.52]],16,discC,'paint');tube([[0,sy,z0],[0,sy,z0-0.1]],0.03,dk,'paint',5);}
      else mLathe(M,[0,sy,z0-0.13],'z',[[r*0.97,tw*0.3],[r*0.97,-tw*0.3],[0.001,-tw*0.4]],8,'#18181a','tyre');}
    // запаски в нишах передних крыльев у лимузина
    if((limo||(V&&V.r(42)<0.3&&!door2&&!micro))&&hi)[-1,1].forEach(sd=>{const sz=zF-r-0.5,sx=sd*(hwf(sz)+0.14),sy=yb+r*0.97+0.03;X.spare(sx,sy,sz,r*0.97,tw,'x');mLathe(M,[sx,sy,sz],'x',[[r*0.56,sd*tw*0.3],[r*0.2,sd*tw*0.48],[0.001,sd*tw*0.5]],16,discC,'paint');
      tube([[sx,sy+r,sz],[sd*(hwf(sz)-0.01),sy+r+0.02,sz]],0.008,chrome,'chrome',4);});
    [-1,1].forEach(sd=>{const lx=sd*(tF-0.02),ly=r+Rw*0.72+0.07,lz=zR-Rw*0.72-0.02;if(hi){tube([[lx,ly-0.09,lz+0.06],[lx,ly-0.02,lz+0.01]],0.01,dk,'paint',4);X.tailLamp(lx,ly,lz);}
      else{MTAG.l=1;mFace(M,[[lx-0.05,ly-0.05,lz],[lx+0.05,ly-0.05,lz],[lx+0.05,ly+0.05,lz],[lx-0.05,ly+0.05,lz]],'#8a1c14','lens',[lx,ly,lz+1]);MTAG.l=0;M.lamps.push([lx,ly,lz-0.08]);}});
    if(hi){X.bumper(zBk,micro?0.6:0.78,yBm);[-1,1].forEach(sd=>tube([[sd*fwR,yf-0.05,zR-0.28],[sd*fwR,yBm,zBk+0.01]],0.016,K.chassis,'paint',4));
      b81Plate(M,(x,yy)=>[[x,yy,zBk-0.03],[0,0,-1]],-0.17,0.17,yBm+0.05,yBm+0.17,{num:S.num});b81Plate(M,(x,yy)=>[[x,yy,zG+0.385],[0,0,1]],-0.17,0.17,yBm-0.06,yBm+0.06,{num:S.num});}}
  else{const zB2=z0-0.1,bw=micro?0.6:0.8;
    if(hi){const tail=(x,yy)=>Sh.end(x,yy,false);
      mTube(M,[[-bw,yBm,zB2+0.2],[-bw*0.93,yBm,zB2+0.07],[-bw*0.6,yBm,zB2+0.015],[0,yBm,zB2],[bw*0.6,yBm,zB2+0.015],[bw*0.93,yBm,zB2+0.07],[bw,yBm,zB2+0.2]],0.034,7,chrome,'chrome');
      [-1,1].forEach(sd=>{b81Rev(M,[sd*0.3,yBm-0.07,zB2-0.02],[0,1,0],[[0.03,0],[0.036,0.06],[0.03,0.13],[0.012,0.16],[0,0.162]],10,chrome,'chrome');tube([[sd*fwR,yf-0.05,zR-0.28],[sd*fwR,yBm,zB2+0.03]],0.016,K.chassis,'paint',4);
        // фонари-«капли» на корме, петли и ручка крышки багажника
        const [p,n]=tail(sd*hwf(z0+tailL*0.35)*0.9,ymf(z0+tailL*0.3)+0.02);MTAG.l=1;b81Rev(M,b81add(p,n,-0.01),n,[[0.04,0],[0.045,0.02],[0.03,0.05],[0.001,0.06]],10,'#8a1c14','lens');MTAG.l=0;b81Rev(M,b81add(p,n,-0.012),n,[[0.05,0],[0.052,0.016],[0.045,0.02]],10,chrome,'chrome');M.lamps.push(b81add(p,n,0.08));
        const zt=z0+tailL*0.86,[h]=Sh.top(sd*0.3,zt);mBox(M,h[0]-0.012,h[1],zt-0.04,h[0]+0.012,h[1]+0.012,zt+0.04,chrome,'chrome');
        b81Rib(M,tt=>Sh.top(sd*hwf(z0+tailL*0.5)*0.74,z0+tailL*(0.3+0.62*tt)),0,1,7,0.005,0.002,'#0a0a0c','matte');});
      b81Rib(M,tt=>Sh.top(hwf(z0+tailL*0.5)*0.74*(2*tt-1),z0+tailL*0.92),0,1,8,0.005,0.002,'#0a0a0c','matte');
      {const [p,n]=tail(0,ymf(z0+tailL*0.2)+0.03);tube([b81add(p,[-0.07,0,0],1),b81add(b81add(p,n,0.03),[0,0,0],1),b81add(p,[0.07,0,0],1)],0.008,chrome,'chrome',4);}
      b81Plate(M,tail,-0.17,0.17,ysf(z0)+0.05,ysf(z0)+0.16,{num:S.num});b81Plate(M,(x,yy)=>[[x,yy,zG+(micro?0.18:0.14)],[0,0,1]],-0.17,0.17,yBm-0.05,yBm+0.06,{num:S.num});}
    else [-1,1].forEach(sd=>{const lx=sd*H*0.55,ly=ymf(z0+tailL*0.3),lz=z0+tailL*0.12;MTAG.l=1;mFace(M,[[lx-0.05,ly-0.05,lz],[lx+0.05,ly-0.05,lz],[lx+0.05,ly+0.05,lz],[lx-0.05,ly+0.05,lz]],'#8a1c14','lens',[lx,ly,lz+1]);MTAG.l=0;M.lamps.push([lx,ly,lz-0.08]);});}
  // фонарь такси на крыше
  if(taxi){const zs=zWt-0.45,yy=yRf(zs)-0.004;B(-0.17,yy,zs-0.06,0.17,yy+0.03,zs+0.06,dk,'paint');MTAG.l=2;if(hi)mRBox(M,-0.15,yy+0.03,zs-0.045,0.15,yy+0.13,zs+0.045,0.02,'#f1e7b8','lens');else B(-0.15,yy+0.03,zs-0.045,0.15,yy+0.13,zs+0.045,'#f1e7b8','lens');MTAG.l=0;}
  // ---------- салон ----------
  const sx=micro?0.25:late?0.34:0.3,seat1=zWb-(micro?0.58:0.62),hz=seat1-0.2,sw=micro?0.47:H-0.14,zBack=late?zRb+0.5*sc:z0+0.16;
  mFace(M,[[-H+0.12,fy,(late?zRb:z0)+0.05],[H-0.12,fy,(late?zRb:z0)+0.05],[H-0.12,fy,zWb],[-H+0.12,fy,zWb]],'#2c2420','cloth',[0,fy-1,0]);
  [-1,1].forEach(sd=>mFace(M,[[sd*(H-0.12),fy,zR+Rw+0.12],[sd*(H-0.12),fy,zWb],[sd*(H-0.04),ysC+0.03,zWb],[sd*(H-0.04),ysC+0.03,zR+Rw+0.12]],'#2c2420','cloth',[sd*3,fy-1,0]));
  X.seat(0,seat1,hip,sw,0.42,0.42,{col:limo?'#241d19':seatC});
  if(!micro||late){const pz=zBack+0.44;X.seat(0,pz,hip+0.02,sw,0.42,0.44,{col:seatC});if(hi){b81Pleats(M,-sw+0.05,sw-0.05,hip+0.024,pz-0.4,pz-0.03,4,shade(seatC,-0.25));for(let k=1;k<6;k++)mTube(M,[[-sw+0.06+2*(sw-0.06)*k/6,hip+0.06,zBack-0.02+0.022],[-sw+0.06+2*(sw-0.06)*k/6,hip+0.44,zBack-0.02+0.022]],0.005,3,shade(seatC,-0.25),'leather');}}
  if(hi){b81Pleats(M,-sw+0.05,sw-0.05,hip+0.004,seat1-0.38,seat1-0.03,4,shade(limo?'#241d19':seatC,-0.25));
    if(late&&!door2)mFace(M,[[-H*0.8,ytC-0.02,zRb+0.03],[H*0.8,ytC-0.02,zRb+0.03],[H*0.8,hip+0.42,zBack-0.1],[-H*0.8,hip+0.42,zBack-0.1]],'#6a5a48','cloth',[0,0,zBack],true);}
  if(limo){// перегородка за шофёром: глухой низ и стекло
    const zp=seat1-0.6,w=H-0.07;mFace(M,[[-w,fy,zp],[w,fy,zp],[w,belt-0.03,zp],[-w,belt-0.03,zp]],'#241d19','leather',[0,fy,zp+1],true);
    mFace(M,[[-w,belt-0.03,zp],[w,belt-0.03,zp],[w-hWin*tumK,yWt-0.03,zp],[-w+hWin*tumK,yWt-0.03,zp]],'#a7bcc6','glass',[0,belt,zp+1],true);
    if(hi){mTube(M,[[-w,belt-0.03,zp],[w,belt-0.03,zp]],0.012,4,chrome,'chrome');mTube(M,[[0,belt-0.03,zp],[0,yWt-0.03,zp]],0.007,4,chrome,'chrome');}}
  // щиток, руль, рычаги, педали
  {const zf=zWb-0.05,yt2=byA+0.01,yb2=yt2-0.27,dw=H*0.9,dc=late?col:(lux?'#5a3a22':col),dm=late?'paint':(lux?'wood':'paint'),N=[0,0.1,-1];
    B(-dw,yb2,zf,dw,yt2,zf+0.16,dc,dm);
    if(hi){mTube(M,[[-dw,yt2,zf+0.01],[dw,yt2,zf+0.01]],0.02,6,late?shade(col,-0.4):'#1b1b1d','paint');mTube(M,[[-dw+0.03,yb2+0.012,zf-0.004],[dw-0.03,yb2+0.012,zf-0.004]],0.007,3,chrome,'chrome');
      const cx=late?sx:0,cy=(yt2+yb2)/2+0.02;                                                           // 1930–1934: приборы овалом посередине; позже — перед водителем
      mRBox(M,cx-0.19,cy-0.075,zf-0.012,cx+0.19,cy+0.075,zf+0.01,0.06,chrome,'chrome');mBox(M,cx-0.17,cy-0.06,zf-0.016,cx+0.17,cy+0.06,zf-0.01,late?'#e9e2d0':'#17181a','paint');
      b81Gauge(M,[cx,cy,zf-0.018],N,0.052,{val:0.35,face:late?'#efe8d6':'#17181a',tick:late?'#1a1a1a':'#e9e6dc'});[-1,1].forEach((s2,i)=>b81Gauge(M,[cx+s2*0.115,cy,zf-0.018],N,0.034,{val:0.3+0.3*i,ticks:8,face:late?'#efe8d6':'#17181a',tick:late?'#1a1a1a':'#e9e6dc'}));
      if(late){const rx=0;for(let k=0;k<5;k++)mTube(M,[[rx-0.07,cy-0.05+k*0.022,zf-0.004],[rx+0.07,cy-0.05+k*0.022,zf-0.004]],0.004,3,chrome,'chrome');
        b81Rev(M,[-sx,cy,zf-0.004],N,[[0.04,-0.004],[0.042,0.006],[0.036,0.008],[0.001,0.008]],12,chrome,'chrome');b81Rev(M,[-sx,cy,zf-0.004],N,[[0.035,0.009],[0.001,0.009]],12,'#efe9da','paint');}
      else mBox(M,-dw+0.1,cy-0.05,zf-0.006,-dw+0.34,cy+0.05,zf,shade(dc==='#5a3a22'?'#5a3a22':col,-0.2),dm);
      [-0.09,-0.03,0.03,0.09].forEach(dx=>mLathe(M,[cx+dx,cy-0.1,zf-0.002],'z',[[0.01,0],[0.01,-0.016],[0.001,-0.018]],6,'#e6dfcf','paint'));
      // таксометр с флажком
      if(taxi){const mx=sx-0.24,my=yt2+0.07,mz=zf-0.01;mBox(M,mx-0.05,my-0.05,mz-0.05,mx+0.05,my+0.05,mz,chrome,'chrome');mLathe(M,[mx,my,mz-0.051],'z',[[0.036,0],[0.036,-0.005],[0.001,-0.006]],10,'#efe8d6','paint');
        tube([[mx+0.04,my+0.05,mz-0.02],[mx+0.04,my+0.17,mz-0.02]],0.005,'#2a2a2a','metal',3);mFace(M,[[mx+0.04,my+0.17,mz-0.02],[mx+0.04,my+0.17,mz-0.1],[mx+0.04,my+0.12,mz-0.1],[mx+0.04,my+0.12,mz-0.02]],'#c2201a','paint',null,true);}
      // рычаг передач и ручной тормоз на полу, педали
      tube([[0.02,fy,zf-0.22],[0.04,fy+0.36,zf-0.34]],0.008,chrome,'chrome',4);mSphere(M,0.04,fy+0.38,zf-0.345,0.022,'#141414','paint');tube([[-0.1,fy,zf-0.2],[-0.1,fy+0.3,zf-0.3]],0.008,'#2a2a2c','paint',4);
      [-0.11,0,0.1].forEach((dx,i)=>{const px=sx+dx,ph=i===2?0.15:0.12,zp=zf-0.14;tube([[px,fy+ph+0.1,zp+0.1],[px,fy+ph,zp]],0.007,'#2a2a2c','metal',3);mBox(M,px-(i===2?0.022:0.032),fy+ph-0.028,zp-0.012,px+(i===2?0.022:0.032),fy+ph+0.028,zp+0.004,'#1a1a1a','tyre');});
      // зеркало и козырьки
      mBox(M,-0.08,yWt-0.05,zWt-D-0.05,0.08,yWt-0.012,zWt-D-0.04,'#1a1a1a','paint');
      if(late)[-1,1].forEach(sd=>mFace(M,[[sd*0.14,yWt-0.012,zWt-D-0.03],[sd*0.5,yWt-0.012,zWt-D-0.03],[sd*0.5,yWt+0.0,zWt-D-0.17],[sd*0.14,yWt+0.0,zWt-D-0.17]],lin,'cloth',null,true));}
    const sy=belt+0.05,sz=seat1+0.48;if(late)b81Steer(M,sx,sy,sz,0.2,0.86,1938);else X.steer(sx,sy,sz,0.2,0.88);
    const i0=M.F.length;X.drvF(sx,hip,hz,seat1+0.3,sy+0.02);b81Recline(M,i0,hip,hz,kD,0.02);b81Legs(X,sx,hip,hz,zf-0.1,fy+0.05,late?'#3a3a42':'#40392f');
    M.eye=[sx,hip+0.8*kD-0.02,hz+0.1];M.eyeDown=0.55;}
  M.exh=[[0.24,0.25,(late?z0:z0-0.3)-0.05]];
  return {len:late?[z0-0.14,zG+(micro?0.18:0.14)]:[z0-(door2?0.46:0.54),zG+0.4],track:t};};

B81_KINDS.closed30=b81Lite(B81_KINDS.closed30);
