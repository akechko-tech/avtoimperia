/* ===== 0.81 · 3D (81.6): закрытые легковые 1922–1939 — седан b4/b5, «коуч»-купе b9, лимузин b11, таксомотор b23, обтекаемый b30, малый b31 («closed20») =====
   Один строитель на три облика эпохи (годы плавно переходят друг в друга):
   — 1922–1929: высокий коробчатый кузов, плоское ветровое стекло с козырьком, отдельные крылья и подножки, высокий узкий радиатор с пробкой,
     фары-барабаны на перекладине, запаска сбоку или на сундуке-решётке, деревянные или проволочные колёса, тканевая крыша;
   — 1930–1934: ниже и длиннее, решётка с наклоном и «домиком» сверху, глубокие крылья с юбками, двухцветная окраска, фары-чаши на стойках, боковые запаски;
   — 1935–1939: обтекаемые формы — решётка-«водопад», фары вживаются в крылья, покатая корма со встроенным багажником, двухцветные колёса с белой боковиной.
   Салон: диван с прострочкой, перегородка у лимузина, таксометр и крышевой фонарь у такси, щиток с приборами эпохи, руль, водитель в одежде года.
   Облик — общий для своего класса и эпохи, без копии конкретной модели и без эмблем. */

// 0.81 · 3D: 1930–1939 — отдельный строитель closed30 (46m6-closed30.js)
B81_PICK.push(S=>S&&S.style==='sedan'&&S.y>=1922&&S.y<1930?'closed20':'');

/* ---------- шасси: рама, мосты, рессоры, колёса (колёса — b81Wheel) ---------- */
function c20Chassis(X,wb,t,r,tw,yf,wst,wo,fw){const {M,K,hi,B,tube}=X,zF=wb/2,zR=-wb/2;
  [-1,1].forEach(sd=>{if(hi){b81Wheel(X,sd*t/2,r,zF,r,tw,true,wst,wo);b81Wheel(X,sd*t/2,r,zR,r,tw,false,wst,wo);}else{[[zF,true],[zR,false]].forEach(([z,st])=>{const cx=sd*t/2;M.wheels.push([cx,r,z,st?-r:r]);MTAG.w=M.wheels.length;const C=[cx,r,z],ref=()=>C,A=a=>sd*a;mLathe(M,C,'x',[[r*0.7,A(-tw*0.5)],[r,A(-tw*0.25)],[r,A(tw*0.25)],[r*0.7,A(tw*0.5)]],8,'#18181a','tyre',{ref});mLathe(M,C,'x',[[r*0.7,A(tw*0.5)],[0.001,A(tw*0.5)]],8,wst==='wood'?'#8a6440':'#cfd2d6',wst==='wood'?'wood':'chrome',{ref:()=>[cx-sd,r,z]});MTAG.w=0;});}});
  [-1,1].forEach(sd=>{B(sd*fw-0.035,yf-0.14,zR-0.25,sd*fw+0.035,yf,zF+0.02,K.chassis,'paint');tube([[sd*fw,yf-0.07,zF],[sd*fw,yf-0.1,zF+0.22],[sd*fw*0.96,yf-0.2,zF+0.36]],0.03,K.chassis,'paint',4);});
  B(-t/2+0.06,r-0.03,zF-0.035,t/2-0.06,r+0.035,zF+0.035,K.chassis,'paint');tube([[-t/2+0.05,r,zR],[t/2-0.05,r,zR]],0.045,K.chassis,'paint',hi?8:4);
  if(hi){mLathe(M,[0,r,zR],'z',[[0,-0.13],[0.1,-0.1],[0.15,0],[0.1,0.1],[0.05,0.2],[0,0.21]],10,K.chassis,'paint');
    [-1,1].forEach(sd=>[[zF,r],[zR,r]].forEach(([z,ry])=>{const L=0.46,P=[];for(let k=0;k<=6;k++){const u=k/6*2-1;P.push([sd*fw,ry+0.07-0.06*(1-u*u),z+u*L]);}tube(P,0.022,'#2a2b2e','paint',4);}));
    tube([[0.22,yf-0.2,zF-0.2],[0.22,0.27,zF-0.9],[0.22,0.27,zR-0.1]],0.03,'#3a3b3e','metal',6);mLathe(M,[0.22,0.27,zR+0.55],'z',[[0.07,-0.3],[0.09,-0.2],[0.09,0.2],[0.07,0.3]],10,'#3a3b3e','metal');}
  B(-0.2,Math.max(0.14,yf-0.3),zF-0.9,0.2,yf-0.08,zF+0.1,'#2a2b2e','paint');}

/* ---------- крылья (по ходу): arcPath над колесом, спуск к подножке или к борту ---------- */
function c20Fenders(X,o){const {M,K,hi,B}=X,zF=o.wb/2,zR=-o.wb/2,r=o.r,R=r+o.gap,fc=o.fc,fw=o.fw,cr=o.crown,yb=o.boardY;let zb=zF-r-0.1;
  [-1,1].forEach(sd=>{const x=sd*o.t/2,fa=arcPath(r,zF,R,o.a0,Math.PI*o.a1,hi?14:4),e=fa[fa.length-1];
    const fp=o.board?fa.concat(bez2(e,[yb+0.03,e[1]-0.05],[yb,zb-0.14],hi?6:3)):fa.concat(bez2(e,[e[0]-0.08,e[1]-0.12],[o.tailY,e[1]-o.tailZ],hi?6:3));
    mSweep(M,x,fp,fw,cr,fc,[r,zF],{skirt:o.skirt||0.03});
    const ra=arcPath(r,zR,R+(o.rGap||0),Math.PI*(o.rb0||0.26),Math.PI*(o.rb1||1.1),hi?14:4),s0=ra[0],zs=zR+r+0.2;
    const rp=o.board?[[yb,zs]].concat(bez2([yb,zs],[s0[0]-0.02,s0[1]+0.12],s0,hi?5:2)).concat(ra.slice(1)):[[o.tailY,zR+o.rTail]].concat(bez2([o.tailY,zR+o.rTail],[s0[0]-0.02,s0[1]+0.18],s0,hi?5:2)).concat(ra.slice(1));
    mSweep(M,x,rp,fw*(o.rw||1),cr,fc,[r,zR],{skirt:o.skirt||0.03});
    if(o.board){const z0=zR+r+0.2,z1=zb-0.16,f=B(x-sd*fw/2,yb-0.03,z0,x+sd*fw/2,yb,z1,K.dark,'paint');
      if(hi){f.t.deco=[];for(let k=1;k<6;k++){const xx=x-sd*fw/2+sd*fw*k/6;f.t.deco.push({a:[xx,yb+0.002,z0+0.04],b:[xx,yb+0.002,z1-0.04],w:0.012,c:'#2a2a2a'});}
        mFace(M,[[x-sd*fw/2,yb-0.01,z0],[x-sd*fw/2,yb-0.01,z1],[sd*0.45,yb+0.2,z1],[sd*0.45,yb+0.2,z0]],K.dark,'paint',[0,yb+1,(z0+z1)/2],true);}}});
  return zb;}

/* ---------- решётка радиатора: рамка, сердцевина с бруcками, наклон и выпуклость в плане ---------- */
// z — плоскость низа; w — полуширина; yb,yt — низ и верх; slant — откат верха назад; bulge — выпуклость в плане; top — арка сверху; bars — число брусков
function c20Grille(X,z,w,yb,yt,o){const {M,K,hi}=X,N=hi?12:4,Mx=hi?10:4,fr=o.frame||K.bright,fm=o.frameM||K.brightMat;
  const wy=y=>{const t=(y-yb)/(yt-yb);return w*(o.taper?1-(o.taper*t):1)*(t>0.9?Math.sqrt(Math.max(0,1-Math.pow((t-0.9)/0.1,2)*(o.arch||0.2))):1);};
  const zz=(x,y)=>{const t=(y-yb)/(yt-yb);return z-o.slant*t-(o.bulge||0)*(1-Math.pow(x/(w*(1-(o.taper||0)*t)+1e-6),2));};
  const G=[];for(let i=0;i<=N;i++){const y=yb+(yt-yb)*i/N,row=[],ww=wy(y);for(let j=0;j<=Mx;j++){const x=-ww+2*ww*j/Mx;row.push([x,y,zz(x,y)]);}G.push(row);}
  mGrid(M,G,'#17181a','matte',{ref:c=>[c[0],c[1],c[2]-1]});
  // бруски: вертикальные или поперечные
  if(hi){const nb=o.bars||13;for(let k=0;k<nb;k++){const f=-1+2*(k+0.5)/nb,P=[];for(let i=0;i<=8;i++){const y=yb+0.02+(yt-yb-0.04)*i/8,t=(y-yb)/(yt-yb),x=f*w*(1-(o.taper||0)*t)*0.96;if(Math.abs(x)<wy(y)-0.01)P.push([x,y,zz(x,y)+0.014]);}if(P.length>1)mTube(M,P,o.barR||0.0055,3,o.barC||fr,o.barM||fm);}
    (o.rows||[]).forEach(f=>{const y=yb+(yt-yb)*f,P=[];for(let j=0;j<=10;j++){const x=-wy(y)*0.96+1.92*wy(y)*j/10;P.push([x,y,zz(x,y)+0.014]);}mTube(M,P,0.006,3,fr,fm);});}
  // рамка по контуру
  const L=[];for(let i=0;i<=N;i++){const y=yb+(yt-yb)*i/N;L.push([-wy(y)-0.004,y,zz(-wy(y),y)+0.01]);}const Rr=[];for(let i=N;i>=0;i--){const y=yb+(yt-yb)*i/N;Rr.push([wy(y)+0.004,y,zz(wy(y),y)+0.01]);}
  const T=[];for(let j=0;j<=Mx;j++){const x=-w+2*w*j/Mx;T.push([x,yt,zz(x,yt)+0.01]);}
  mTube(M,L.concat(T.slice(1,-1).map(p=>[p[0]*wy(yt)/w||p[0],yt,p[2]])).concat(Rr),o.fr||0.016,hi?6:3,fr,fm);
  mTube(M,[[-w,yb,zz(-w,yb)+0.01],[w,yb,zz(w,yb)+0.01]],0.016,hi?6:3,fr,fm);}

/* ---------- щиток 1930–1939: металл в цвет кузова, хромовая полоса, блок приборов, радио, часы, бардачок ---------- */
function c20Dash(X,o){const {M,hi}=X,{x,zf,ytop,ybot,hw,col,trim,era}=o,N=[0,0.1,-1];
  mRBox(M,-hw,ybot,zf,hw,ytop-0.03,zf+0.2,0.03,col,'paint');if(!hi)return;mTube(M,[[-hw,ytop-0.03,zf+0.01],[hw,ytop-0.03,zf+0.01]],0.026,8,shade(col,-0.45),'paint');
  mTube(M,[[-hw+0.03,ytop-0.1,zf-0.004],[hw-0.03,ytop-0.1,zf-0.004]],0.008,4,'#dfe2e6','chrome');
  const cy=ytop-0.2,cz=zf-0.008;
  if(era>=1){ // приборы в одном овальном блоке: спидометр и четыре малых
    mRBox(M,x-0.21,cy-0.1,cz-0.012,x+0.21,cy+0.1,cz+0.02,0.04,'#d6d9dd','chrome');mRBox(M,x-0.195,cy-0.085,cz-0.02,x+0.195,cy+0.085,cz+0.02,0.035,'#17181a','paint');
    b81Gauge(M,[x,cy,cz-0.024],N,0.066,{val:0.35,face:'#1a1b1d'});[-0.14,0.14].forEach((dx,i)=>[0.035,-0.035].forEach((dy,j)=>b81Gauge(M,[x+dx,cy+dy,cz-0.024],N,0.026,{val:0.3+0.2*(i+j),ticks:6})));
  }else{[-0.1,0.1].forEach((dx,i)=>b81Gauge(M,[x+dx,cy,cz-0.012],N,0.056,{val:0.3+0.2*i,face:'#efe8d6',tick:'#1a1a1a',rim:'#b8bcc2'}));[-0.2,0.2].forEach((dx,i)=>b81Gauge(M,[x+dx,cy-0.02,cz-0.012],N,0.03,{val:0.5,ticks:6}));}
  // радио с решёткой динамика и двумя ручками (по центру), часы и бардачок у пассажира
  const rx=0.0,ry=ytop-0.21;mRBox(M,rx-0.12,ry-0.07,zf-0.012,rx+0.12,ry+0.07,zf+0.01,0.012,'#cfd3d8','chrome');for(let k=0;k<5;k++)mTube(M,[[rx-0.1,ry-0.05+k*0.02,zf-0.016],[rx+0.1,ry-0.05+k*0.02,zf-0.016]],0.003,3,'#8a8e94','chrome');
  mRBox(M,rx-0.08,ry+0.035,zf-0.018,rx+0.08,ry+0.06,zf-0.012,0.004,'#e8dfc8','paint');[-1,1].forEach(sd=>mLathe(M,[rx+sd*0.1,ry+0.045,zf-0.012],'z',[[0.014,0],[0.014,-0.018],[0.001,-0.024]],10,'#e7e2d6','paint'));
  b81Gauge(M,[-x,cy,zf-0.012],N,0.04,{val:0.6,ticks:12,face:'#efe9da',tick:'#2a2a2a'});
  b81Rib(M,t=>[[-x-0.17+0.34*t,ybot+0.08,zf-0.004],[0,0,-1]],0,1,4,0.006,0.001,'#1a1a1a','matte');b81Rib(M,t=>[[-x-0.17+0.34*t,ybot+0.22,zf-0.004],[0,0,-1]],0,1,4,0.006,0.001,'#1a1a1a','matte');
  mLathe(M,[-x,ybot+0.19,zf-0.006],'z',[[0.012,0],[0.012,-0.008],[0.001,-0.01]],8,'#dfe2e6','chrome');
  [-0.1,-0.05,0.05,0.1].forEach(dx=>mLathe(M,[x+dx,ybot+0.05,zf-0.004],'z',[[0.011,0],[0.011,-0.018],[0.001,-0.02]],8,'#ebe5d8','paint'));}

/* ---------- облик ---------- */
B81_KINDS.closed20=X=>{const {M,S,K,hi,y,B,tube}=X,V=b81Var(S),b=S.b||'b5',col=S.color||'#3a4a6a',chrome='#d3d7dc',dk='#141518';
  const cls=b==='b11'?'limo':b==='b23'?'taxi':b==='b9'?'coupe':b==='b31'?'micro':b==='b30'?'aero':'sedan',micro=cls==='micro',aero=cls==='aero'||!!S.aero,limo=cls==='limo',taxi=cls==='taxi',coupe=cls==='coupe';
  const aero0=b==='b30'||!!S.aero,q=Math.min(1,Math.max(0,(y-1922)/17)),era=y<1930&&!aero0?0:y<1935&&!aero0?1:2,lux=!!S.lux||limo,two=(lux||(S.hp||0)>=3)&&era>=1&&!taxi,hk=(S.hp===undefined?0:([-0.1,-0.05,0,0.1,0.22,0.36][S.hp]||0))+o10vo(V,10,-0.1,0.16);
  // размеры
  const wb=({sedan:2.85,limo:3.1,coupe:2.6,taxi:2.85,aero:3.0,micro:2.0})[cls]+(micro?0:hk),zF=wb/2,zR=-wb/2,r=micro?0.29:0.355-0.03*q,tw=micro?0.13:0.16+0.03*q,t=micro?1.10+0.04*q:1.40+0.06*q,tF=t/2,yf0=r+(micro?0.05:0.065);
  const roofH=(micro?1.56:era===0?1.76-0.12*q:era===1?1.64-0.012*(y-1930):Math.max(1.5,1.57-0.012*(y-1935))-(aero?0.01:0))+o10vo(V,11,-0.07,0.07),hipY=roofH-1.03,fy=hipY-(micro?0.24:era===0?0.25:0.21),yf=Math.min(yf0,fy-0.03);
  const sx=micro?0.24:0.28+0.02*era,hw=(micro?0.55:0.63+0.012*q*4)*o10vm(V,12,0.95,1.04);     // место водителя, полуширина кузова
  const wst=S.wheel==='wire'?'wire':S.wheel==='disc'||S.wheel==='alloy'?'disc':(y<1927?'wood':'disc');X.setWt(wst);
  const z1=zF+(micro?0.17:era===0?0.14+0.17*q:era===1?0.2:0.26),zWb=micro?zF-0.62:era===0?zF-0.925+0.1*q:z1-wb*(coupe?0.5:0.535),zWt=zWb-(era===0?0.1+0.3*Math.pow(q,1.4):era===1?0.12:0.22+0.012*(y-1935)),z0=zR-(micro?0.5:era===0?0.5+0.1*q:0.58);
  const belt0=(era===0||micro?roofH-0.76:roofH-0.66)+o10vo(V,13,-0.04,0.05),dB=era===0&&!micro?0.07:0,belt=belt0+dB,hoodY=(era===0?belt0+0.07:era===1?belt0-0.03:belt0-0.09)+o10vo(V,14,-0.04,0.06); // dB: подоконная линия выше у 1920-х (окна ~40 % боковины, не 45+)
  // цвета: тканевая крыша 1920-х, двухцветная окраска 1930-х
  const roofC=era===0&&cls!=='aero'&&b!=='b5'?shade(col,-0.55):V&&era===0?o10vp(V,15,[col,shade(col,-0.55),shade(col,-0.55),'#2a2622'],col):col,lowC=two?shade(col,-0.32):col,fendC=era===0&&y<1928?dk:two?lowC:col,trimC=era===0?'#a9adb2':chrome;
  // ---------- рамы профилей ----------
  const dL=era===0?(coupe?0.34:0):era===1?(coupe?0.6:0.02):(aero?0.35:coupe?0.7:0.5),zRb=z0+dL+0.04,rlen=era===0?0.32:era===1?0.3:aero?1.0:0.6,zRt=zRb+rlen*(micro?0.7:1);
  const hwF=era===2?0.43:era===1?0.4:0.37;
  const hwP=[[z0,0],[z0+0.012,0.3*hw],[z0+0.06,0.82*hw],[z0+0.16+(era===2?0.2:0),0.96*hw],[zR+0.1,hw],[zWb-0.1,hw],[zWb+0.03,hw*(era===2?0.97:0.99)],[zWb+0.26,(era===2?0.78:0.7)*hw*0+hwF+0.14],[zWb+0.65,hwF+0.03],[z1-0.3,hwF],[z1-0.08,hwF-0.01],[z1-0.01,hwF*0.8],[z1,0]];
  if(era===2){hwP.splice(hwP.length-3,3,[z1-0.25,hwF-0.02],[z1-0.1,hwF-0.06],[z1-0.04,hwF*0.7],[z1,0]);hwP[3][1]=0.97*hw;hwP[3][0]=z0+0.55;hwP[2][1]=0.76*hw;hwP[2][0]=z0+0.16;hwP[1][1]=0.4*hw;}
  if(era===1){hwP[3][0]=z0+0.3;hwP[2][1]=0.78*hw;}
  const hwf0=b81Mono(hwP.filter((p,i,a)=>i===0||p[0]-a[i-1][0]>0.004)),hwf=hi?hwf0:z=>Math.abs(z-zR)<0.45?Math.min(hwf0(z),tF-0.11):hwf0(z);
  const ysf=b81Mono([[z0,0.62],[z0+0.1,0.5],[zR-0.1,fy-0.02],[zWb,fy-0.02],[zWb+0.3,0.55],[z1-0.2,0.6],[z1,0.58]]);
  const ytP=[[z0,era===2?0.8:0.9],[z0+0.12,era===2?0.93:1.0],[zRb,belt+0.07],[zWb-0.2,belt+0.1],[zWb,belt+0.1],[zWb+0.25,hoodY+0.01],[(zWb+z1)/2,hoodY-0.005],[z1-0.2,hoodY-0.02-0.02*era],[z1,hoodY-0.07-0.06*era]];
  const ytf=b81Mono(ytP),ymf=b81Mono([[z0,0.7],[zR,0.78],[zWb-0.1,belt-0.14],[zWb+0.3,belt-0.14],[z1-0.3,hoodY-0.16],[z1,hoodY-0.24]]);
  const arches=hi?[[zR,r,r+0.06+0.01*era]]:[];
  const Zc=[zRb,zWb],doorZ=[];
  const nB=micro||coupe?[]:(era===2?[zWb-1.02]:limo?[zWb-1.0]:[zWb-1.05]);if(!micro&&!coupe&&!limo&&era<=1&&!aero)nB.push(zRb+0.55);
  const yR=b81Mono([[zRb,roofH-0.05],[zRt,roofH-0.01],[(zRt+zWt)/2,roofH],[zWt,roofH-0.02-(era===2?0.02:0)]]);
  let Sh,Hs;
  if(hi){
  Sh=b81Shell(M,{z0,z1,col,N:15,n:era===0?3.2:era===1?2.8:2.4,tuck:0.08,sL:0.34,endK0:era===2?2.6:1.4,endK1:era===2?1.8:1.2,hw:hwf,ys:ysf,ym:ymf,yt:ytf,arches,cut:{z0:zRb,z1:zWb,s:0.5},
    extraZ:hi?[zWb+0.2,zRb+0.2]:[],bulk:[[zWb,'#2a2420',-1],[zRb,'#4a3f36',1]],inner:hi?{z0:zRb,z1:zWb,c:era===0?'#6f5c46':'#74604e'}:undefined,floor:{xin:0.45},
    cls:(z,s,sd)=>(two&&s<0.3&&z>zWb-1.4&&z<zWb+0.05)?{c:lowC,m:'paint'}:null});
  // торец капота у радиатора — заглушка
  {const ring=[];for(let k=0;k<=12;k++){const [x,yy]=Sh.sec(z1,k/12);ring.push([x,yy,z1]);}for(let k=11;k>=1;k--){const [x,yy]=Sh.sec(z1,k/12);ring.push([-x,yy,z1]);}mFace(M,ring,'#18191b','matte',[0,0.8,z1-1]);}
  Hs=b81House(M,Sh,{s0:0.5,zRb,zRt,zWt,zWb,yR,tum:era===0?0.93:era===1?0.92:0.88,ru:era===0?(b==='b5'?2.8:3.6):era===1?4:3.2,uS:0.56,rc:era===0?0.14:era===1?0.1:0.15,bow:era===0?0.01:0.02,
    rear:era===2&&!coupe&&!aero?'fast':'notch',qRear:aero?0.12:0.3,zB:nB,col,roof:roofC,frame:trimC,belt:era===0?lowC:chrome,beltM:era===0?'paint':'chrome',bpil:era===0?roofC:col,cpil:roofC,drip:era===0?roofC:chrome,lin:era===0?'#9a8a6a':'#d4cab6',glass:'#5a6c74',frontPow:era===0?0.8:1,rearPow:era===0?0.7:1});
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.56,rear:era===2&&!coupe&&!aero?'fast':'notch'},{col:era===0?'#2a2b2e':chrome,mat:era===0?'paint':'chrome',r:0.007});
  }
  else{ // простой уровень: кузов несколькими mLoft2 и плоскостями стёкол (без b81Shell/b81House)
    const ys0=Math.max(0.3,fy-0.02),rs=(w,wt,yb,yt,rb,rt)=>rsec(w,wt,yb,yt,rb,rt,1,'o'),wT=hw*(era===0?0.93:era===1?0.92:0.88),gc='#5a6c74';
    const hl=[{z:z1-0.01,p:rs(hwF*0.8,hwF*0.78,ys0+0.22,hoodY-0.1,0.02,0.05)},{z:z1-0.14,p:rs(hwF,hwF*0.96,ys0+0.2,hoodY-0.03,0.02,0.1)},{z:zWb,p:rs(hw*0.98,hw*0.95,ys0,belt+0.05,0.02,0.1)}];
    mLoft2(M,hl,col,'paint',{wrap:true});mCap(M,hl[0],col,'paint',1);
    const bl=[{z:zWb,p:rs(hw,hw*0.97,ys0,belt,0.03,0.05)},{z:z0+0.14,p:rs(hw*0.97,hw*0.93,ys0,belt+(era===2?0.03:0.06),0.03,0.07)},{z:z0,p:rs(hw*0.8,hw*0.74,ys0+0.1,belt+(era===2?0.0:0.03),0.03,0.07)}];
    mLoft2(M,bl,lowC===col?col:lowC,'paint',{wrap:true});mCap(M,bl[2],col,'paint',-1);
    [-1,1].forEach(sd=>mFace(M,[[sd*hw*0.995,belt,zWb],[sd*hw*0.995,belt,zRb],[sd*wT,roofH-0.04,zRt],[sd*wT,roofH-0.04,zWt]],gc,'glass',[0,belt,(zWb+zRb)/2],true));
    mFace(M,[[-hw*0.97,belt,zWb],[hw*0.97,belt,zWb],[wT*0.96,roofH-0.04,zWt],[-wT*0.96,roofH-0.04,zWt]],gc,'glass',[0,belt,zWb-1],true);
    mFace(M,[[-hw*0.95,belt,zRb],[hw*0.95,belt,zRb],[wT*0.9,roofH-0.04,zRt],[-wT*0.9,roofH-0.04,zRt]],gc,'glass',[0,belt,zRb+1],true);
    mFace(M,[[-wT,roofH,zWt-0.02],[wT,roofH,zWt-0.02],[wT,roofH,zRt+0.0],[-wT,roofH,zRt+0.0]],roofC,'paint',[0,roofH-1,(zWt+zRt)/2],true);
    mFace(M,[[-wT,roofH-0.04,zWt-0.02],[wT,roofH-0.04,zWt-0.02],[wT,roofH-0.04,zRt],[-wT,roofH-0.04,zRt]],roofC,'paint',[0,roofH+1,(zWt+zRt)/2]);
    [zWb-0.02,zRb+0.02].concat(nB).forEach(zz=>[-1,1].forEach(sd=>B(sd*(hw+wT)/2-0.02,belt,zz-0.025,sd*(hw+wT)/2+0.02,roofH-0.04,zz+0.025,col,'paint')));
    Sh={end:(x,yy,front)=>[[x,yy,front?z1:z0],[0,0,front?1:-1]],side:(z,yy,sd)=>[[sd*hw,yy,z],[sd,0,0]],top:(x,z)=>[[x,belt,z],[0,1,0]],secX:()=>hw};Hs={at:()=>[[0,0,0],[0,1,0]]};}
  // ---------- шасси, крылья, подножки ----------
  c20Chassis(X,wb,t,r,tw,yf,wst,{ww:era>=1&&(two||lux||y>=1935),discC:era===2?lowC:shade(col,-0.18)},micro?0.3:0.36);
  const zb=c20Fenders(X,{wb,t,r,fc:fendC,fw:(era===2?0.3:era===1?0.24:0.27)*o10vm(V,30,0.85,1.22),crown:(era===2?0.055:era===1?0.03:0.045)+o10vo(V,31,-0.012,0.025),gap:(era===2?0.065:0.06)+o10vo(V,32,-0.015,0.03),a0:era===2?-0.5:-0.35,a1:era===2?0.8:0.72,rb0:era===2?0.24:0.26,rb1:era===2?1.04:1.1,rGap:0,
    board:true,boardY:yf-0.06,tailY:yf+0.02,tailZ:0.42,rTail:r+0.3,rw:1,skirt:era>=1?0.045:0.035});
  M.wheels.forEach((w,i)=>0);
  // ---------- перёд: радиатор/решётка, капот, фары ----------
  const gz=z1+0.11;
  if(era===2)c20Grille(X,gz,0.33,0.46,hoodY-0.02,{slant:0.08,bulge:0.07,taper:0.12,bars:15,barR:0.0045,arch:0.5,rows:[0.2],frame:chrome,frameM:'chrome',fr:0.02});
  else if(era===1)c20Grille(X,gz,0.31*o10vm(V,17,0.9,1.08),yf+0.1,hoodY+0.1,{slant:0.1,bulge:0.025,taper:0.04,bars:14,arch:0.7,frame:lux?chrome:K.bright,frameM:'chrome',fr:0.022});
  else c20Grille(X,gz,0.3*o10vm(V,17,0.88,1.1),yf+0.08,hoodY+0.08+o10vo(V,18,-0.03,0.07),{slant:o10vo(V,19,0,0.06),bulge:o10vo(V,20,0,0.04),bars:13+(V?V.pick(21,[-4,-2,0,2,5]):0),taper:o10vo(V,22,0,0.08),arch:V?V.pick(23,[0.1,0.1,0.4,0.7]):0.1,frame:K.bright,frameM:K.brightMat,fr:0.024+o10vo(V,24,-0.004,0.006)});
  if(era<2){const ytp=era===1?hoodY+0.1:hoodY+0.08,zc=gz-(era===1?0.1:0);
    if(hi)mRBox(M,-0.29,ytp-0.015,zc-0.14,0.29,ytp+0.03,zc+0.02,0.02,K.bright,K.brightMat);
    mLathe(M,[0,ytp+0.03,zc-0.06],'y',[[0.04,0],[0.045,0.02],[0.04,0.045],[0,0.05]],hi?10:6,K.bright,K.brightMat);
    if(hi&&(lux||era===1)){mSphere(M,0,ytp+0.1,zc-0.06,0.03,K.bright,'metal',1.3);mFace(M,[[0,ytp+0.08,zc-0.06],[-0.075,ytp+0.15,zc-0.14],[0,ytp+0.12,zc-0.02]],K.bright,'metal',null,true);mFace(M,[[0,ytp+0.08,zc-0.06],[0.075,ytp+0.15,zc-0.14],[0,ytp+0.12,zc-0.02]],K.bright,'metal',null,true);}}
  // фары и подфарники
  if(era===0){const lz=z1-0.12,ly=hoodY-0.08,lx=0.5+o10vo(V,25,-0.06,0.06),lr=0.105*o10vm(V,26,0.85,1.18);[-1,1].forEach(sd=>X.headlamp(sd*lx,ly,lz,lr,o10vp(V,27,['drum','drum','bowl'],'drum')));if(o10vp(V,28,[1,1,0],1))b81Tube(M,[[-lx,ly-0.12,lz-0.1],[lx,ly-0.12,lz-0.1]],0.016,K.bright,K.brightMat);}
  else if(era===1||y<1938){const lx=micro?0.36:0.56,lz=z1-(micro?0.1:0.22),ly=hoodY-0.06;[-1,1].forEach(sd=>{X.headlamp(sd*lx,ly,lz,0.125,'bowl');b81Tube(M,[[sd*lx,ly-0.13,lz-0.1],[sd*(lx-0.02),yf+0.2,lz-0.12]],0.016,K.bright,K.brightMat);});b81Tube(M,[[-lx,ly-0.1,lz-0.15],[lx,ly-0.1,lz-0.15]],0.013,K.bright,K.brightMat);}
  else{[-1,1].forEach(sd=>{const a=0.62,Rr=r+0.065,py=r+Math.sin(a)*Rr+0.05,pz=zF+Math.cos(a)*Rr+0.02,px=sd*(tF-0.02),N=b81nrm([sd*0.12,0.3,0.95]);
      b81Head50(M,[px,py,pz],N,fendC,0.085);const [p,n]=Sh.end(sd*0.2,0.5,true);b81Lamp(M,b81add(p,n,0.0),n,0.03,{lens:'#e8b45a',l:0});});}
  // капот: петля, жалюзи, ремни/хром
  if(hi)b81Rib(M,tt=>Sh.top(0,zWb+0.2+(z1-zWb-0.3)*tt),0,1,hi?10:3,0.016,0.004,chrome,'chrome',{h:0.008});
  if(hi){if(era<2)[-1,1].forEach(sd=>{const n=Math.round((z1-zWb-0.5)/0.075)+(V?V.pick(29,[-3,-2,0,1,3]):0);for(let k=0;k<n;k++){const z=zWb+0.35+k*0.075;b81Patch(M,(zz,yy)=>Sh.side(zz,yy,sd),z,z+0.028,hoodY-0.34,hoodY-0.1,1,3,0.004,'#141414','matte');}});
  else[-1,1].forEach(sd=>{for(let k=0;k<4;k++){const z=zWb+0.55+k*0.05;b81Patch(M,(zz,yy)=>Sh.side(zz,yy,sd),z,z+0.02,hoodY-0.3,hoodY-0.14,1,3,0.004,chrome,'chrome');}b81Rib(M,tt=>Sh.side(zWb+0.4+(z1-zWb-0.6)*tt,hoodY-0.32,sd),0,1,6,0.012,0.004,chrome,'chrome',{h:0.006});});}
  // бамперы
  X.bumper(z1+(era===2?0.24:0.28),0.72,yf-0.02);if(hi)X.bumper(zR-(0.68+(micro?-0.02:0)),0.72,yf-0.02);
  // ---------- задняя часть: фонари, номер, запаска, сундук ----------
  const tail=(x,yy)=>Sh.end(x,yy,false);
  if(era===0||era===1){
    if(!limo&&!taxi&&!coupe||era===0){// сундук на решётке (1920-е) или встроенный багажник у запаски (1930-е)
      }
  }
  if(era<=1&&!micro&&!coupe&&o10vp(V,33,[1,1,0],1)){const tz=z0-0.0;[-1,1].forEach(sd=>{tube([[sd*0.5,yf+0.12,z0],[sd*0.5,yf+0.2,z0-0.3]],0.012,dk,'paint',4);});if(hi)mRBox(M,-0.5,yf+0.18,z0-0.3,0.5,yf+0.22,z0-0.0,0.01,dk,'paint');
    mRBox(M,-0.49,yf+0.22,z0-0.28,0.49,yf+0.7,z0-0.02,0.04,limo?shade(col,-0.4):'#3a2c22','leather');if(hi){[0.22,0.58].forEach(yy=>mTube(M,[[-0.49,yf+yy,z0-0.285],[0.49,yf+yy,z0-0.285]],0.008,3,'#1a120c','leather'));[-0.3,0.3].forEach(xx=>mTube(M,[[xx,yf+0.22,z0-0.285],[xx,yf+0.7,z0-0.285]],0.008,3,'#1a120c','leather'));}}
  const rz=era<=1&&!micro&&!coupe&&o10vp(V,33,[1,1,0],1)?z0-0.31:z0;
  if(hi&&era<=1&&(coupe||lux&&!limo||(V&&rz===z0&&V.pick(34,[0,1])))&&!micro)X.spare(0,yf+0.52,z0-0.14,r*0.98,tw,'z');
  if(hi&&(lux&&era<2||(limo&&era===2)||(V&&!limo&&V.pick(35,[0,0,1])))){[-1,1].forEach(sd=>{if(V&&V.pick(36,[0,1,2])===1&&sd>0)return;X.spare(sd*(hwF+0.17),yf+0.38,zWb+0.62,r*0.98,tw,'x');if(hi)mTube(M,[[sd*(hwF+0.17),yf+0.38-r*0.9,zWb+0.62],[sd*(hwF+0.07),yf+0.1,zWb+0.62]],0.014,K.bright,K.brightMat,4);});}
  [-1,1].forEach(sd=>X.tailLamp(sd*(era===2?0.52:0.5),yf+0.26+(era===0?0.0:0.12),era===2?z0-0.0:rz-0.0));
  if(rz!==z0)b81Plate(M,(x,yy)=>[[x,yy,rz-0.012],[0,0,-1]],-0.17,0.17,yf+0.02,yf+0.14,{num:S.num});else b81Plate(M,tail,-0.2,0.2,0.46,0.56,{num:S.num});
  if(era>=1&&hi){[-1,1].forEach(sd=>b81Rib(M,tt=>tail(sd*0.5+sd*0.1*tt,0.7+0.1*tt),0,1,3,0.01,0.004,chrome,'chrome'));
    b81Rib(M,tt=>Sh.top(-0.36+0.72*tt,z0+0.3),0,1,8,0.006,0.002,'#0b0b0d','matte');}
  // ---------- боковина: пояс, двери, ручки, швы, уплотнитель ----------
  const dz0=zWb-0.03;
  if(hi)[-1,1].forEach(sd=>{const sdz=(z,yy)=>Sh.side(z,yy,sd),hb=belt-0.02;
    b81Rib(M,tt=>sdz(zRb+0.04+(zWb-zRb-0.08)*tt,hb-0.03),0,1,hi?14:4,(era===0?0.012:0.02)*o10vm(V,40,0.8,2.2),0.004,era===0?o10vp(V,41,[lowC,shade(col,0.45),K.bright,shade(col,-0.7)],lowC):chrome,era===0&&!(V&&V.pick(41,[0,0,1,0]))?'paint':era===0?K.brightMat:'chrome',{h:0.006});
    if(era>=1)b81Rib(M,tt=>sdz(zRb+0.04+(zWb-zRb-0.08)*tt,yf+0.14),0,1,hi?14:4,0.014,0.004,chrome,'chrome',{h:0.006});
    const seams=nB.concat([dz0]);if(coupe||micro)seams.push(zWb-1.05+(micro?0.3:0));
    seams.forEach(zz=>b81Rib(M,tt=>sdz(zz,yf+0.06+(hb-yf-0.1)*tt),0,1,hi?8:3,0.009,0.003,'#08080a','matte'));
    // низ двери — завал; ручки и петли
    const hz=[nB.length?nB[0]+0.14:zWb-0.78,nB.length?nB[0]-0.2:zWb-1.0];hz.forEach((zz,i)=>{if(i===1&&(coupe||micro||(!nB.length)))return;const [p,n]=sdz(zz,hb-0.1);
      mTube(M,[b81add(p,n,0.006),b81add(p,n,0.03),b81add(b81add(p,n,0.03),[0,0,-1],0.13)],0.0105,4,chrome,'chrome');});
    if(hi)[yf+0.14,(yf+hb)/2,hb-0.06].forEach(yy=>{const [p]=sdz(dz0,yy);mBox(M,p[0]-0.009,yy-0.04,dz0-0.011,p[0]+0.009,yy+0.04,dz0+0.011,chrome,'chrome');});
    // зеркало на стойке
    const [mp,mn]=sdz(zWb+0.04,belt+0.18);if(hi){b81Tube(M,[b81add(mp,mn,0.0),b81add(mp,[sd*0.1,0.12,0.04],1)],0.008,'#2a2a2c','paint');const c=b81add(mp,[sd*0.1,0.12,0.04],1);mRBox(M,c[0]-0.015,c[1]-0.045,c[2]-0.02,c[0]+0.025,c[1]+0.045,c[2]+0.02,0.01,chrome,'chrome');}
    // ландо: S-образные накладки на заднюю стойку (лимузин)
    if(limo&&hi){const z=zRb+0.34;[0,1].forEach(()=>0);const P=[];for(let k=0;k<=10;k++){const a=k/10*Math.PI*2.0,[p,n]=Hs.at(z+Math.cos(a)*0.03,0.2+0.14*k/10,sd);P.push(b81add(p,n,0.012));}b81Tube(M,P,0.006,K.bright,K.brightMat);}});
  // козырёк над стеклом (1920-е) и ветровое стекло/дворник
  if(era===0&&hi){const zt=zWt+0.02,yy=yR(zWt)+0.01,w=hw*0.9;mFace(M,[[-w,yy-0.03,zt-0.012],[w,yy-0.03,zt-0.012],[w*0.99,yy-0.1,zt+0.2],[-w*0.99,yy-0.1,zt+0.2]],roofC,'paint',[0,yy-1,zt],true);
    mTube(M,[[-w,yy-0.03,zt-0.012],[w,yy-0.03,zt-0.012]],0.008,4,K.bright,K.brightMat);}
  if(hi)b81Wipers(M,Hs,zWb-0.015,'#1a1a1c');
  if(taxi){ // крышевой фонарь и шашечный пояс
    const zs=zWb-1.0,yy=yR(zs)+0.02;mRBox(M,-0.2,yy,zs-0.12,0.2,yy+0.12,zs+0.12,0.02,'#efe8d0','paint');MTAG.l=2;mRBox(M,-0.21,yy+0.02,zs-0.1,0.21,yy+0.1,zs+0.1,0.015,'#f4ecd0','lens');MTAG.l=0;
    if(hi)[-1,1].forEach(sd=>{for(let k=0;k<12;k++)if(k%2===0)b81Patch(M,(zz,yy2)=>Sh.side(zz,yy2,sd),zRb+0.15+k*0.12,zRb+0.15+(k+1)*0.12,belt-0.17,belt-0.09,1,1,0.005,'#101012','paint');});}
  // ---------- салон ----------
  const fz=zWb-0.52,seat1=fz-0.12;
  mFace(M,[[-0.55,fy,zRb+0.04],[0.55,fy,zRb+0.04],[0.55,fy,zWb],[-0.55,fy,zWb]],'#2c2420','cloth',[0,fy-1,0]);
  const cl=V?o10vp(V,37,['#8a7a62','#6a4a3a','#4a5a48','#6a6a76','#9a8a6a'],'#8a7a62'):era===0?'#8a7a62':era===1?'#7a6a58':'#87715c',dcl=taxi?'#2a2420':limo?'#241d19':cl;
  X.seat(0,seat1,hipY,limo?0.5:0.54,0.42,0.38,{col:dcl});
  if(!coupe&&!micro){const pz=limo?zRb+0.78:zRb+0.62;X.seat(0,pz,hipY+0.02,0.55,0.46,0.4,{col:cl});if(hi){b81Pleats(M,-0.5,0.5,hipY+0.02,pz-0.44,pz-0.02,4,shade(cl,-0.25));[-1,1].forEach(sd=>mRBox(M,sd*0.58-0.04,hipY+0.12,pz-0.46,sd*0.58+0.04,hipY+0.2,pz-0.04,0.02,shade(cl,-0.1),'leather'));}}
  if(hi)b81Pleats(M,-0.5,0.5,hipY,seat1-0.4,seat1-0.02,4,shade(cl,-0.25));
  if(limo){ // перегородка за шофёром: нижняя глухая панель и стекло, откидные сиденья
    const zp=seat1-0.62,w=hw-0.04;mFace(M,[[-w,fy,zp],[w,fy,zp],[w,belt-0.05,zp],[-w,belt-0.05,zp]],'#241d19','leather',[0,fy,zp+1],true);
    mFace(M,[[-w,belt-0.05,zp],[w,belt-0.05,zp],[w,roofH-0.1,zp],[-w,roofH-0.1,zp]],'#a7bcc6','glass',[0,belt,zp+1],true);
    if(hi){mTube(M,[[-w,belt-0.05,zp],[w,belt-0.05,zp]],0.01,4,K.bright,K.brightMat);mTube(M,[[0,belt-0.05,zp],[0,roofH-0.1,zp]],0.008,4,K.bright,K.brightMat);[-1,1].forEach(sd=>mRBox(M,sd*0.3-0.17,fy+0.15,zp-0.34,sd*0.3+0.17,fy+0.27,zp-0.02,0.03,cl,'leather'));}}
  // щиток и руль: 1920-е — доска с катушками/приборами, дальше — металлическая панель с блоком приборов
  if(era===0){if(hi)b81Dash10(M,{z:zWb-0.01,y0:yf+0.12,y1:belt+0.02,w:hw*0.9,sx,y});X.steer(sx,belt0+0.1,seat1+0.5,0.2,0.88);}
  else{c20Dash(X,{x:sx,zf:zWb-0.04,ytop:belt+0.04,ybot:yf+0.18,hw:hw*0.92,col,trim:'#4a3a2e',era});
    if(era===1)X.steer(sx,belt+0.08,seat1+0.5,0.19,0.86);else b81Steer(M,sx,belt+0.08,seat1+0.5,0.2,0.84,1938);}
  b81Column(M,{x:sx,y:belt+0.02,z:seat1+0.55,era:1938,fy:fy,zp:zWb-0.4});
  if(taxi&&hi){const mx=sx-0.22,my=belt+0.1,mz=zWb-0.06;mRBox(M,mx-0.055,my-0.05,mz-0.05,mx+0.055,my+0.05,mz,0.012,K.bright,K.brightMat);mLathe(M,[mx,my,mz-0.052],'z',[[0.04,0],[0.04,-0.006],[0.001,-0.007]],10,'#efe8d6','paint');
    tube([[mx+0.04,my+0.05,mz-0.02],[mx+0.04,my+0.2,mz-0.02]],0.005,'#2a2a2a','metal',4);mFace(M,[[mx+0.04,my+0.2,mz-0.02],[mx+0.04,my+0.2,mz-0.1],[mx+0.04,my+0.145,mz-0.1],[mx+0.04,my+0.145,mz-0.02]],'#c2201a','paint',null,true);}
  b81Inside(M,{x:sx,fy,zDash:zWb-0.1,zHead:zWb-0.5,yHead:roofH-0.04,visor:'#cfc8b8',mini:1});
  X.drvF(sx,hipY,seat1-0.2,seat1+0.28,belt0+0.1);b81Legs(X,sx,hipY,seat1-0.2,zWb-0.12,fy+0.06,era===0?'#4a4238':'#3a3a42');if(S.mech&&limo)X.mechF(-sx,hipY,seat1-0.2);
  M.eye=[sx,hipY+0.72,seat1-0.08];M.eyeDown=0.55;M.exh=[[0.22,0.26,z0-0.1]];
  return {len:[zR-(micro?0.75:0.8),zF+0.5],track:t};};
