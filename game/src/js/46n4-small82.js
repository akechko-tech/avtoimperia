/* ===== 0.82 · 3D (82.33 п. 2): малые машины сценариев — «Из руин» (1945) и «Маленькая машина» (1959) =====
     rear45 — обтекаемая малолитражка с мотором сзади: узкий корпус, четыре отдельных крыла, подножки, фары в ложбине у капота, лобовое из двух половин, покатая корма;
     box59  — двухобъёмная коробочка с мотором поперёк: колёса по углам, почти вертикальная корма, круглые фары по краям прямоугольной решётки.
   Прежде первую рисовали «коучем» 1922 года, вторую — общей малолитражкой. Размеры — по паспорту (4,07 × 1,54 × 1,50 и 3,05 × 1,41 × 1,35 м);
   облик — общий для типа машины, без эмблем. */
B81_KINDS.rear45=X=>{const {M,S,hi,y}=X,col=S.color||'#3a3f3a',blk='#141517',chr=y<1949?shade(col,-0.1):'#d6dadf',chm=y<1949?'paint':'chrome',H=1.5,z0=-2.0,z1=1.98,zF=1.2,zR=-1.2,r=0.33,tw=0.14,t=0.645,sx=0.3,
  zWb=0.6,zWt=0.24,zRt=-0.52,zRb=-1.86;X.setWt('disc');
  const yt=b81Mono([[z0,0.5],[z0+0.08,0.62],[-1.6,0.8],[-1.1,0.94],[-0.4,0.97],[zWb,0.97],[0.95,0.93],[1.35,0.82],[1.7,0.64],[1.9,0.47],[z1,0.38]]),
    hwf=b81Mono([[z0,0],[z0+0.02,0.2],[z0+0.1,0.34],[-1.6,0.5],[-1.0,0.6],[-0.3,0.63],[0.4,0.62],[0.9,0.56],[1.4,0.48],[1.75,0.39],[1.9,0.29],[1.965,0.15],[z1,0]]),
    ysf=b81Lin([[z0,0.42],[-1.7,0.3],[-1.3,0.26],[1.4,0.26],[1.8,0.3],[z1,0.34]]),yR=b81Mono([[zRb,0.8],[-1.2,1.3],[zRt,1.475],[-0.15,H],[zWt+0.02,1.475],[zWb+0.05,1.2]]);
  if(!hi)return s80Lo(X,{wn:'disc',z0,z1,zWb,zRb,hw:z=>Math.max(hwf(z),0.72*(b81ss(0.75,0.95,z)*(1-b81ss(1.5,1.7,z))+b81ss(-1.7,-1.5,z)*(1-b81ss(-0.95,-0.75,z)))),ys:ysf,yt,wheels:[[-t,r,zF,r,tw,true],[t,r,zF,r,tw,true],[-t,r,zR,r,tw,false],[t,r,zR,r,tw,false]],arch:[[zF,r,r*1.95],[zR,r,r*1.95]],
    cab:{zWb,zWt,zRt,zRb,roof:col,tum:0.86,yR},lamps:[[-0.435,0.7,1.54,0.09],[0.435,0.7,1.54,0.09]],tail:[0.6,0.6],drv:{x:sx,y:0.36,z:-0.2,hz:0.18,hy:0.86,sx,sy:0.86,sz:0.16,sr:0.2,st:0.75},eye:[sx,1.22,-0.1],len:[z0-0.06,z1+0.08],track:t*2});
  const Sh=b81Shell(M,{z0,z1,col,n:2.5,tuck:0.12,sL:0.36,N:40,endK0:1,endK1:1,hw:hwf,ys:ysf,ym:z=>Math.max(yt(z)-0.3,ysf(z)+0.03),yt,arches:[[zF,r,0.36],[zR,r,0.36]],cut:{z0:zRb,z1:zWb,s:0.52},extraZ:[zWt,zRt,-0.1],bulk:[[zWb,'#111112',-1],[-1.05,'#4a4034',1]],inner:{z0:-1.05,z1:zWb-0.04,c:'#7a7160'},floor:{xin:0.44}});
  const pn={c:col,m:'paint',in:0.012,ic:'#cfc8b8',im:'cloth'},Hs=b81House(M,Sh,{s0:0.52,zRb,zRt,zWt,zWb,yR,tum:0.84,ru:2.4,uS:0.62,rc:0.3,bow:0.03,rearPow:0.62,frontPow:0.9,rear:'fast',zB:[-0.3],qRear:0.5,col,roof:col,frame:col,belt:chr,beltM:chm,drip:col,lin:'#cfc8b8',glass:'#5a6e76',
    cls:(z,u)=>z<zRt-0.03&&u>0.43&&!(u>0.8&&z<-0.78&&z>-1.12)?pn:null});b81Wipers(M,Hs,zWb-0.1,blk);b81Tube(M,[0,0.5,1].map(q=>{const z=zWb-0.03-(zWb-zWt-0.03)*q,w=Hs.at(z,1,1);return b81add(w[0],w[1],0.004);}),0.014,col,'paint',6);
  [-1,1].forEach(sd=>{b81Wheel(X,sd*t,r,zF,r,tw,true,'disc');b81Wheel(X,sd*t,r,zR,r,tw,false,'disc');});
  // крылья: валик вокруг колеса — от корпуса наружу и вниз
  const fend=(sd,zc,a0,a1,R,xo)=>{const G=[],n=18,K=7;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,row=[];for(let k=0;k<=K;k++){const q=k/K*Math.PI/2,rad=R-0.14*(1-Math.cos(q)),x=0.3+(xo-0.3)*Math.sin(q);row.push([sd*x,r+Math.sin(a)*rad,zc+Math.cos(a)*rad]);}G.push(row);}
    b81Grid(M,G,()=>({c:col,m:'paint',in:0.01,ic:blk,im:'matte'}),c=>[c[0]*0.6,r,zc]);mTube(M,G.map(q=>q[K]),0.012,6,col,'paint');};
  [-1,1].forEach(sd=>{fend(sd,zF,-0.12,Math.PI+0.05,0.46,0.765);fend(sd,zR,-0.02,Math.PI+0.1,0.46,0.76);
    // подножка между крыльями
    mRBox(M,sd>0?0.5:-0.755,0.27,-0.76,sd>0?0.755:-0.5,0.305,0.78,0.012,'#1b1c1e','matte',2);b81Rib(M,q=>[[sd*0.757,0.288,-0.74+1.5*q],[sd,0,0]],0,1,4,0.02,0.002,chr,chm);
    // фара — в ложбине между капотом и крылом, линза смотрит вперёд; рядом — три молдинга
    const p=[sd*0.435,0.7,1.5];b81Rev(M,p,[sd*0.02,0.03,1],[[0.012,-0.34],[0.06,-0.24],[0.088,-0.12],[0.096,0],[0.09,0.05]],20,col,'paint');b81Lamp(M,b81add(p,[0,0.0,1],0.045),b81nrm([sd*0.02,0.03,1]),0.08,{rim:chr,rimM:chm});
    [0,1,2].forEach(k=>b81Rib(M,q=>Sh.side(1.42-0.34*q,0.56+k*0.055,sd),0,1,5,0.012,0.003,chr,chm,{h:0.005}));
    const s=(z,yy)=>Sh.side(z,yy,sd);[zWb-0.06,-0.34].forEach(z=>b81Rib(M,q=>s(z,0.32+q*(Sh.sec(z,0.52)[1]-0.33)),0,1,8,0.006,0.002,blk,'matte'));b81Tube(M,[b81add(s(-0.26,0.78)[0],[sd,0,0],0.02),b81add(s(-0.14,0.78)[0],[sd,0,0],0.02)],0.009,'#c9ccd0','chrome');
    b81Rib(M,q=>s(1.3-2.6*q,Math.min(0.88,yt(1.3-2.6*q)-0.1)),0,1,16,0.012,0.004,chr,chm,{h:0.004});
    MTAG.l=1;const zt=zR-0.4;b81Rev(M,[sd*0.6,0.62,zt],[0,0.15,-1],[[0.042,-0.02],[0.045,0.02],[0.034,0.032],[0.001,0.036]],14,'#b3140c','lens');MTAG.l=0;M.lamps.push([sd*0.6,0.62,zt-0.03]);});
  // бамперы на кронштейнах, клыки
  [[z1+0.1,1],[z0-0.1,-1]].forEach(([z,d])=>{const P=[];for(let k=0;k<=10;k++){const x=-0.72+1.44*k/10;P.push([x,0.37,z-d*0.16*Math.pow(Math.abs(x)/0.72,2.2)]);}b81Tube(M,P,0.03,chr,chm,8);[-1,1].forEach(sd=>{b81Tube(M,[[sd*0.3,0.37,z],[sd*0.26,0.35,z-d*0.3]],0.018,blk,'paint');mRBox(M,sd*0.3-0.02,0.32,z-0.03,sd*0.3+0.02,0.45,z+0.03,0.012,chr,chm,2);});});
  // капот: шов и ручка; сзади — крышка мотора с прорезями под окном, номер с фонарём
  b81Rib(M,q=>{const a=q*Math.PI,zz=0.72+1.0*Math.sin(a),x=-0.4*Math.cos(a)*(1-0.35*Math.sin(a));return Sh.top(x,zz);},0,1,24,0.006,0.003,blk,'matte');{const [p,n]=Sh.top(0,1.72);b81Rev(M,p,n,[[0.02,0],[0.024,0.02],[0.001,0.03]],10,chr,chm);}
  const rt=(x,z)=>{const u=1-Math.abs(x)/0.9,q=Hs.at(z,Math.max(0.6,u),x<0?-1:1);return [[x,q[0][1],q[0][2]],q[1]];};for(let k=0;k<6;k++)[-1,1].forEach(sd=>b81Rib(M,q=>rt(sd*(0.06+0.26*q),-1.2-k*0.055),0,1,5,0.02,0.005,blk,'matte',{h:0.004}));
  b81Rib(M,q=>rt(-0.38+0.76*q,-1.42),0,1,10,0.006,0.003,blk,'matte');b81Plate(M,(x,yy)=>Sh.end(x,yy,true),-0.2,0.2,0.4,0.46,{num:0});mRBox(M,-0.2,0.6,-1.97,0.2,0.68,-1.94,0.01,'#ecebe4','paint',1);
  // салон
  const fy=0.3;mFace(M,[[-0.5,fy,-1.0],[0.5,fy,-1.0],[0.5,fy,zWb+0.1],[-0.5,fy,zWb+0.1]],'#1c1b1a','cloth',[0,fy-1,0]);b81Dash50(M,X,{x:sx,zf:0.36,ytop:0.96,ybot:0.7,hw:0.52,col,trim:'#8a8370'});
  [-1,1].forEach(sd=>{mRBox(M,sd*sx-0.21,0.34,-0.32,sd*sx+0.21,0.46,0.1,0.04,'#8a7a5a','cloth',2);mRBox(M,sd*sx-0.2,0.36,-0.42,sd*sx+0.2,0.98,-0.31,0.05,'#8a7a5a','cloth',2);});mRBox(M,-0.5,0.36,-0.98,0.5,0.5,-0.62,0.04,'#8a7a5a','cloth',2);
  b81Steer(M,sx,0.9,0.18,0.2,0.75,1945);b81Column(M,{x:sx,y:0.86,z:0.24,era:1950,fy,zp:0.5});X.drvF(sx,0.44,-0.2,0.24,0.9);b81Legs(X,sx,0.44,-0.2,0.5,fy,'#2a2e36');
  if(S.num)[-1,1].forEach(sd=>{const [p,n]=Sh.side(0.1,0.62,sd);X.plate(b81add(p,n,0.02),n,[0,0,sd],0.32,0.32,true);});M.eye=[sx,1.23,-0.2];M.eyeDown=0.78;M.exh=[[0.2,0.3,z0]];return {len:[z0-0.13,z1+0.13],track:t*2};};

B81_KINDS.box59=X=>{const {M,S,hi,y}=X,col=S.color||'#b3262b',blk='#141517',chr='#d6dadf',H=1.345,z0=-1.46,z1=1.46,wb=2.035,zF=1.06,zR=zF-wb,r=0.25,tw=0.13,t=0.605,hw=0.7,sx=0.29,T=S.lg&&typeof legendTraits==='function'?legendTraits(S.lg)||{}:{},roofC=T.t2==='1'?'#ecebe4':col,race=!!S.num,
  zWb=0.6,zWt=0.18,zRt=-1.0,zRb=-1.33,belt=0.83;X.setWt('disc');
  const yt=b81Mono([[z0,0.6],[z0+0.03,0.74],[z0+0.1,0.8],[zRb,belt-0.005],[-0.3,belt],[zWb,belt+0.01],[0.9,0.815],[1.2,0.77],[z1-0.1,0.71],[z1-0.03,0.655],[z1,0.6]]),
    hwf=b81Mono([[z0,0],[z0+0.006,0.42],[z0+0.04,0.6],[z0+0.16,0.665],[zR,hw],[0,hw],[zF,hw-0.01],[z1-0.18,0.655],[z1-0.05,0.58],[z1-0.012,0.44],[z1-0.003,0.2],[z1,0]]),
    ysf=b81Lin([[z0,0.36],[z0+0.12,0.25],[z1-0.12,0.24],[z1,0.33]]),yR=b81Mono([[zRb-0.05,1.0],[zRt,H-0.012],[-0.4,H],[zWt,H-0.018],[zWb+0.05,1.1]]);
  if(!hi)return s80Lo(X,{wn:'disc',z0,z1,zWb,zRb,hw:hwf,ys:ysf,yt,wheels:[[-t,r,zF,r,tw,true],[t,r,zF,r,tw,true],[-t,r,zR,r,tw,false],[t,r,zR,r,tw,false]],arch:[[zF,r,r*2],[zR,r,r*2]],cab:{zWb,zWt,zRt,zRb,roof:roofC,tum:0.9,yR},lamps:[[-0.47,0.6,z1-0.01,0.085],[0.47,0.6,z1-0.01,0.085]],tail:[0.52,0.62],
    drv:{x:sx,y:0.3,z:-0.2,hz:0.18,hy:0.74,sx,sy:0.74,sz:0.16,sr:0.19,st:0.95},eye:[sx,1.1,-0.1],len:[z0-0.07,z1+0.07],track:t*2});
  const Sh=b81Shell(M,{z0,z1,col,n:3.4,tuck:0.07,sL:0.34,N:34,endK0:1,endK1:1,hw:hwf,ys:ysf,ym:z=>yt(z)-0.13,yt,arches:[[zF,r,r+0.04],[zR,r,r+0.04]],cut:{z0:zRb,z1:zWb,s:0.52},extraZ:[zWt,zRt,-0.3],bulk:[[zWb,'#111112',-1],[-1.0,'#3a3530',1]],inner:{z0:-1.0,z1:zWb-0.04,c:'#6a4a3a'},floor:{xin:0.42}});
  const Hs=b81House(M,Sh,{s0:0.52,zRb,zRt,zWt,zWb,yR,tum:0.87,ru:3.4,uS:0.68,rc:0.12,bow:0.012,rearPow:0.95,frontPow:0.95,rear:'notch',zB:[-0.36],col,roof:roofC,frame:roofC,belt:chr,beltM:'chrome',bpil:roofC,cpil:roofC,drip:chr,lin:'#d8d2c2',glass:'#5a6e76'});
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.68,rear:'notch'},{col:chr,mat:'chrome',r:0.006});b81Wipers(M,Hs,zWb-0.1,chr);
  [-1,1].forEach(sd=>{b81Wheel(X,sd*t,r,zF,r,tw,true,'disc');b81Wheel(X,sd*t,r,zR,r,tw,false,'disc');});[[zF,r,r+0.04],[zR,r,r+0.04]].forEach(a=>b81ArchLip(M,Sh,a,col,0.012,{out:0.008}));
  const nF=(x,yy)=>Sh.end(x,yy,true),tF=(x,yy)=>Sh.end(x,yy,false);
  // решётка-«усы» между фарами: рамка, частые прутья; фары — в углах передней кромки
  const gx=0.3,gy=0.5,gh=0.07;b81Patch(M,nF,-gx,gx,gy-gh,gy+gh,12,3,0.006,'#101112','matte');for(let k=-7;k<=7;k++)b81Rib(M,q=>nF(gx*k/7.6,gy-gh*0.95+gh*1.9*q),0,1,4,0.009,0.01,chr,'chrome',{h:0.005});
  [gy-gh,gy+gh].forEach(v=>b81Rib(M,q=>nF(-gx+2*gx*q,v),0,1,12,0.018,0.01,chr,'chrome',{h:0.01}));[-1,1].forEach(sd=>b81Rib(M,q=>nF(sd*gx,gy-gh+2*gh*q),0,1,4,0.018,0.01,chr,'chrome',{h:0.01}));
  [-1,1].forEach(sd=>{const [p,n]=b81Front(Sh,sd*0.475,0.59,{ny:0.5});b81Lamp(M,b81add(p,n,0.006),b81Fwd(n),0.088);const [q,m]=nF(sd*0.47,0.435);b81Rev(M,q,b81Fwd(m),[[0.036,0],[0.03,0.016],[0.001,0.022]],12,'#e2a23a','lens');
    const s=(z,yy)=>Sh.side(z,yy,sd);
    [zWb-0.06,-0.34].forEach(z=>b81Rib(M,v=>s(z,0.27+v*(Sh.sec(z,0.52)[1]-0.28)),0,1,8,0.006,0.002,blk,'matte'));b81Tube(M,[b81add(s(-0.24,0.7)[0],[sd,0,0],0.02),b81add(s(-0.13,0.7)[0],[sd,0,0],0.02)],0.008,chr,'chrome');
    b81Rib(M,v=>s(zR+r+0.06+(wb-2*r-0.12)*v,0.262),0,1,8,0.02,0.003,chr,'chrome',{h:0.005});
    {const [mp]=s(zWb-0.1,0.76),hp=[mp[0]+sd*0.05,mp[1]+0.1,mp[2]];b81Tube(M,[mp,hp],0.007,chr,'chrome');b81Rev(M,hp,[0,0,1],[[0.001,0.02],[0.04,0.012],[0.044,-0.01],[0.001,-0.014]],14,chr,'chrome');}
    const yL=0.63;[[yL,'#b3140c',1],[yL-0.13,'#e2a23a',0]].forEach(([v,c,l])=>{const [q2,m2]=tF(sd*0.53,v);b81Rev(M,q2,m2,[[0.056,-0.006],[0.058,0.012],[0.05,0.016]],14,chr,'chrome');MTAG.l=l;b81Rev(M,q2,m2,[[0.05,0.012],[0.036,0.026],[0.001,0.032]],14,c,'lens');MTAG.l=0;});M.lamps.push([sd*0.53,yL,z0-0.02]);});
  // бамперы, крышка багажника, номера
  [true,false].forEach(f=>{if(race&&f)return;const P=[];for(let k=0;k<=10;k++){const x=-0.57+1.14*k/10,[p,n]=Sh.end(x,0.335,f);P.push(b81add(p,n,0.045));}b81Tube(M,P,0.026,chr,'chrome',8);});
  b81Rib(M,q=>{const a=q*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return tF(0.4*Math.sign(c)*Math.pow(Math.abs(c),0.3),0.58+0.15*Math.sign(s)*Math.pow(Math.abs(s),0.3));},0,1,36,0.006,0.003,blk,'matte');b81Plate(M,tF,-0.2,0.2,0.5,0.57,{num:0});if(!race)b81Plate(M,nF,-0.2,0.2,0.375,0.43-0.0,{num:0});
  b81Rib(M,q=>Sh.top(-0.52+1.04*q,zWb+0.08),0,1,10,0.006,0.003,blk,'matte');[-1,1].forEach(sd=>b81Rib(M,q=>Sh.top(sd*0.52,zWb+0.08+(z1-0.12-zWb-0.08)*q),0,1,10,0.006,0.003,blk,'matte'));
  if(race){[-1,1].forEach(sd=>{const [p,n]=Sh.side(0.1,0.55,sd);X.plate(b81add(p,n,0.008),n,[0,0,sd],0.34,0.34,true);[0.13,0.36].forEach(x=>{const [q,m]=nF(sd*x,0.66);void m;b81Rev(M,[q[0],0.62,z1+0.07],[0,0,1],[[0.04,-0.05],[0.068,-0.01],[0.07,0.01]],14,blk,'paint');b81Lamp(M,[q[0],0.62,z1+0.075],[0,0,1],0.062,{l:2});});});}
  // салон: полка вместо панели, круглый прибор посередине, четыре места
  const fy=0.24;mFace(M,[[-0.55,fy,-0.96],[0.55,fy,-0.96],[0.55,fy,zWb+0.05],[-0.55,fy,zWb+0.05]],'#1c1b1a','cloth',[0,fy-1,0]);mRBox(M,-0.6,0.7,0.36,0.6,0.73,0.6,0.012,'#5a4a3a','leather',2);mRBox(M,-0.13,0.7,0.34,0.13,0.9,0.44,0.05,blk,'paint',2);b81Gauge(M,[0,0.8,0.335],[0,0.1,-1],0.075,{val:0.3,ticks:10,face:'#16171a'});
  const sc='#8a3a32';[-1,1].forEach(sd=>{mRBox(M,sd*sx-0.21,0.28,-0.3,sd*sx+0.21,0.4,0.12,0.04,sc,'leather',2);mRBox(M,sd*sx-0.2,0.3,-0.41,sd*sx+0.2,0.86,-0.29,0.05,sc,'leather',2);});mRBox(M,-0.55,0.28,-0.98,0.55,0.42,-0.6,0.04,sc,'leather',2);mRBox(M,-0.55,0.3,-1.08,0.55,0.86,-0.96,0.05,sc,'leather',2);
  b81Steer(M,sx,0.8,0.18,0.19,0.95,1960);b81Column(M,{x:sx,y:0.76,z:0.24,era:1955,fy,zp:0.48});X.drvF(sx,0.38,-0.2,0.2,0.82);b81Legs(X,sx,0.38,-0.2,0.48,fy,'#2a2e36');
  M.eye=[sx,1.1,-0.2];M.eyeDown=0.72;M.exh=[[0.0,0.26,z0]];return {len:[z0-0.07,z1+0.07],track:t*2};};
(function(){const k0=body81Kind;body81Kind=function(S){if(S&&S.lg==='sc_vw45')return 'rear45';if(S&&(S.lg==='au_mini59'||S.lg==='au_mini')&&S.y>=1955)return 'box59';return k0(S);};})();
