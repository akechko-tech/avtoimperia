/* ===== 0.83 · 3D (83.21): внедорожник 1946–1999 =====
   Автор: «Некрасивая 3D-модель бездорожника, как лего, сделай реалистичную». Было: до 1970 года кузов b77 рисовал старый строитель (короб без фар и дверей), позже — низкая машина с резиновой лентой поперёк колёс.
   Вид suv83 — один строитель на все годы: высокий прямой кузов на раме, почти отвесное лобовое стекло, плоский капот, круглые фары в панели решётки, рамки стёкол,
   наружные петли, водосток, глубокие арки, шина с высоким профилем, рама, мосты и рессоры снизу, запаска на корме.
   Четыре эпохи (1960-е, 1970-е, 1980-е, 1990-е), три уровня отделки (S.tl: 0 — «Народный», 1 — «Средний», 2 — «Роскошный»), полный привод (S.awd) — посадка выше и мосты видны.
   Точных копий и эмблем нет: общие черты машин своих лет. Легенды — как были (46m9-off80.js, 46n7-hatch82.js). */
const SUV83=[
  {len:4.16,w:0.865,hgt:1.80,wb:2.44,r:0.375,belt:1.13,nose:1.06,hood:0.98,rk:0.2,tum:0.95,rc:0.13,n:5.6,lamp:'round',grl:'panel',bu:'chrome',doors:2,spare:1},
  {len:4.42,w:0.885,hgt:1.79,wb:2.54,r:0.378,belt:1.15,nose:1.07,hood:1.02,rk:0.3,tum:0.93,rc:0.12,n:6.2,lamp:'round',grl:'wide',bu:'steel',doors:2,spare:0},
  {len:4.5,w:0.895,hgt:1.79,wb:2.6,r:0.382,belt:1.15,nose:1.06,hood:1.02,rk:0.38,tum:0.92,rc:0.12,n:6.6,lamp:'rect',grl:'wide',bu:'black',doors:4,spare:0,flare:1},
  {len:4.62,w:0.915,hgt:1.78,wb:2.72,r:0.385,belt:1.12,nose:1.01,hood:1.04,rk:0.52,tum:0.9,rc:0.17,n:4.2,lamp:'wrap',grl:'soft',bu:'body',doors:4,spare:0,flare:1}];
function suv83P(S){const y=S.y||1965,E=y<1970?0:y<1980?1:y<1990?2:3,P=Object.assign({E},SUV83[E]),h=String(S.key||'').length+(S.hp||0);
  const g={bars:'wide',mesh:'mesh',split:'split',shield:'panel',slot:'slot'}[String(S.bs||'').split('+')[0]];if(g&&!(E===0&&g==='wide'))P.grl=g;
  P.tl=S.tl===undefined?1:S.tl;P.awd=S.awd===undefined?1:S.awd;if(P.tl===2&&E>0)P.doors=4;if(P.tl===0){P.doors=E<3?2:4;}
  if(P.doors===4&&E===0){P.len+=0.34;P.wb+=0.3;}P.lift=P.awd?0:-0.07;P.h83=h;return P;}
B81_KINDS.suv83=function(X){const {M,S,hi}=X,C=suv83P(S),E=C.E,tl=C.tl,col=S.color||'#7a3b2a',blk='#141517',bright='#d6dadf',dl=C.lift,four=C.doors===4,race=!!S.num,
  bl=(typeof us6lum==='function'?us6lum(col):0.4)>0.72,roofC=E===0?(tl===0?col:bl?'#3b3f48':'#ecebe4'):tl===2&&E<3?(bl?'#3b3f48':shade(col,-0.35)):col,
  tr=E===0?{c:tl===0?'#e4e1d6':bright,m:tl===0?'paint':'chrome'}:E===1?{c:tl===0?'#2a2b2e':bright,m:tl===0?'matte':'chrome'}:{c:tl===2&&E===2?bright:blk,m:tl===2&&E===2?'chrome':'matte'},
  L=C.len-0.16,hw=C.w-0.01,r=C.r,wb=C.wb,zF=wb/2+0.02,zR=zF-wb,z1=zF+(L-wb)*0.44,z0=z1-L,tw=E===0?0.2:E===3?0.255:0.235,t=hw-0.03-tw/2,H=C.hgt+dl,belt=C.belt+dl,nose=C.nose+dl,ry=0.5+dl,
  zWb=z1-C.hood,zWt=zWb-C.rk,zRb=z0+0.045,zRt=z0+(E===3?0.26:E===2?0.17:0.12),sx=0.37,fy=ry+0.03,sy=fy+0.19,wn=tl===2&&E>0?'alloy':E===3&&tl>0?'alloy':'disc',zs=zWb-0.74,zB=four?zWb-0.98:zWb-1.14,zC=four?zB-0.82:null,Ra=r+0.085;
  X.setWt(wn);
  const yt=b81Mono([[z0,belt-0.03],[z0+0.05,belt-0.004],[z0+0.2,belt],[0,belt],[zWb,belt+0.004],[zWb+0.12,belt+0.004],[zF,belt-0.018],[z1-0.12,nose+0.014],[z1-0.03,nose-0.006],[z1,nose-0.05]]),
    hwf=b81Mono([[z0,0],[z0+0.003,hw*0.7],[z0+0.012,hw*0.93],[z0+0.05,hw*0.985],[z0+0.3,hw],[0,hw],[zF,hw*0.995],[z1-0.25,hw*(E===3?0.965:0.985)],[z1-0.05,hw*(E===3?0.9:0.965)],[z1-0.012,hw*(E===3?0.78:0.92)],[z1-0.003,hw*0.68],[z1,0]]),
    ysf=b81Lin([[z0,ry+0.09],[z0+0.12,ry+0.03],[zR-0.5,ry],[zF+0.45,ry],[z1-0.1,ry+0.04],[z1,ry+0.09]]),yR=b81Mono([[zRb-0.05,H-0.06],[zRt,H-0.014],[(zRt+zWt)/2,H],[zWt,H-0.014],[zWb+0.05,H-0.07]]);
  const W=[[-t,r,zF,r,tw,true],[t,r,zF,r,tw,true],[-t,r,zR,r,tw,false],[t,r,zR,r,tw,false]],lx=hw*0.79,ly=nose-0.155;
  const eye=[sx,sy+0.7,zs+0.02];
  if(!hi)return s80Lo(X,{wn,z0,z1,zWb,zRb,hw:hwf,ys:ysf,yt,wheels:W,arch:[[zF,r,r*2+0.02],[zR,r,r*2+0.02]],cab:{zWb,zWt,zRt,zRb,roof:roofC,tum:0.93,yR},lamps:[[-lx,ly,z1-0.01,0.09],[lx,ly,z1-0.01,0.09]],tail:[hw*0.88,belt-0.24],
    drv:{x:sx,y:sy,z:zs,hz:zs+0.44,hy:sy+0.42,sx,sy:sy+0.42,sz:zs+0.46,sr:0.2,st:0.85},eye,len:[z0-0.1,z1+0.1],track:t*2,sq:1,grl:[hw*0.6,ly-0.08,ly+0.08],bmp:{ys:[ry+0.05,ry+0.06],c:C.bu==='chrome'||C.bu==='steel'&&tl>0?bright:C.bu==='body'?shade(col,-0.05):blk,m:C.bu==='chrome'?'chrome':'paint'}});
  const bmp=(z,a,b,c,d)=>b81ss(a,b,z)*(1-b81ss(c,d,z));
  const Sh=b81Shell(M,{z0,z1,zN:z1-0.2,zT:z0+0.14,col,n:C.n,tuck:0.022,sL:0.46,N:44,endK0:0.6,endK1:0.6,
    peak:(z,xr)=>(E===0?0.03:0.014)*(1-b81ss(0.6,0.74,xr))*bmp(z,zWb-0.02,zWb+0.14,z1-0.2,z1-0.03),   // средняя часть капота выше крыльев
    hw:hwf,ys:ysf,ym:z=>yt(z)-0.05,yt,arches:[[zF,r,Ra],[zR,r,Ra]],cut:{z0:zRb,z1:zWb,s:0.54},extraZ:[zWt,zRt,zB,zWb-0.05].concat(zC?[zC]:[]),bulk:[[zWb,'#111112',-1]],inner:{z0:zRb+0.03,z1:zWb-0.04,c:E===0?shade(col,-0.1):E===3?'#4a4844':'#3a342c',m:E===0?'paint':'cloth'},floor:{xin:0.52}});
  // окна: каждое — в своей рамке; простенки, стойки и крыша — в цвет, стекло — не до самого края
  const side=[[E?zWt-0.004:zWb-0.16,zB+0.05]].concat(four?[[zB-0.05,zC+0.05]]:[]).concat([[(four?zC:zB)-0.05,zRt+0.12]]).map(q=>[Math.max(q[0],q[1]),Math.min(q[0],q[1])]),gl={c:'#46555c',m:'glass',two:true},pn=c=>({c,m:'paint',in:0.014,ic:E===0?'#d8d2c2':'#8a867c',im:'cloth'});
  const uS=0.7,Hs=b81House(M,Sh,{s0:0.54,zRb,zRt,zWt,zWb,yR,tum:C.tum,ru:E===3?4.2:5.5,uS,rc:C.rc,bow:0.006,rearPow:1,frontPow:1,rear:'fast',pil:1,col,roof:roofC,lin:'#cfc8b8',
    cls:(z,u)=>{if(z>zWt)return null;if(z<zRt)return u>0.5&&z>zRb+(zRt-zRb)*0.12&&z<zRb+(zRt-zRb)*0.8?gl:pn(u>uS?roofC:col);
      if(u>uS-0.02)return pn(roofC);if(u>0.1&&u<uS-0.12&&side.some(q=>z<q[0]&&z>q[1]))return gl;return pn(col);},frame:col,cpil:col,bpil:col,belt:col,qFront:E>0,glass:'#46555c'});
  const wc=E===0?'#e8e5da':tl===0?'#c9ccd0':'#aeb3ba';W.forEach(w=>b81Wheel(X,w[0],w[1],w[2],w[3],w[4],w[5],wn,wn==='disc'?{rim:0.56,rimC:wc,discC:wc}:{rim:E===3?0.6:0.57}));
  // крупные грунтозацепы по краям беговой дорожки
  W.forEach(([wx,wy,wz,wr],i)=>{MTAG.w=M.wheels.length-4+i+1;const n=30;for(let k=0;k<n;k++){const a=k/n*Math.PI*2,da=0.055;[-1,1].forEach(sd=>{const x0=wx+sd*tw*0.26,x1=wx+sd*tw*0.505,P=(x,q,rr)=>[x,wy+Math.sin(a+q)*rr,wz+Math.cos(a+q)*rr];
    mFace(M,[P(x0,-da,wr+0.004),P(x0,da,wr+0.004),P(x1,da*0.8,wr-0.012),P(x1,-da*0.8,wr-0.012)],'#1d1e20','tyre',[wx,wy,wz]);mFace(M,[P(x1,-da*0.8,wr-0.012),P(x1,da*0.8,wr-0.012),P(x1+sd*0.004,da*0.7,wr-0.045),P(x1+sd*0.004,-da*0.7,wr-0.045)],'#1d1e20','tyre',[wx,wy,wz]);});}MTAG.w=0;});
  const aL=Math.asin(Math.min(0.9,(ry+0.012-r)/Ra));[[zF,r,Ra],[zR,r,Ra]].forEach(a=>{if(C.flare){b81ArchLip(M,Sh,a,tl===2&&E===3?shade(col,-0.04):blk,0.034,{a0:aL,a1:aL,out:0.018,mat:tl===2&&E===3?'paint':'matte'});b81ArchLip(M,Sh,a,'#0b0b0c',0.012,{a0:aL,a1:aL,out:0.03,mat:'matte'});}else{b81ArchLip(M,Sh,a,shade(col,0.03),0.016,{a0:aL,a1:aL,out:0.008});}});
  const nF=(x,yy)=>Sh.end(x,yy,true),tF=(x,yy)=>Sh.end(x,yy,false),top=(u,v)=>Sh.top(u,v),
    frame=(f,x0,x1,ya,yb,w,h,c,m)=>{[[x0,ya,x1,ya],[x0,yb,x1,yb],[x0,ya,x0,yb],[x1,ya,x1,yb]].forEach(q=>b81Rib(M,k=>f(q[0]+(q[2]-q[0])*k,q[1]+(q[3]-q[1])*k),0,1,q[1]===q[3]?14:4,w,h,c,m,{h}));},
    wire=(f,n,rr,c,m,seg)=>{const P=[];for(let k=0;k<=n;k++)P.push(f(k/n));b81Tube(M,P,rr,c,m,seg||6);};
  // ----- рама, мосты, рессоры: видны снизу -----
  [-1,1].forEach(sd=>{mRBox(M,sd*0.44-0.035,ry-0.1,z0+0.1,sd*0.44+0.035,ry+0.02,z1-0.08,0.01,'#17181a','matte');
    [zF,zR].forEach(z=>{wire(q=>[sd*0.5,r+0.09-0.09*Math.sin(q*Math.PI)+0.02,z-0.44+0.88*q],10,0.018,'#1c1d1f','matte',4);b81Tube(M,[[sd*0.52,r+0.03,z],[sd*0.5,ry+0.12,z-0.05]],0.022,'#26282b','paint',8);});});
  [zF,zR].forEach(z=>{if(z===zF&&!C.awd){b81Tube(M,[[-t+0.08,r-0.02,z],[t-0.08,r-0.02,z]],0.025,'#1c1d1f','matte',8);return;}b81Tube(M,[[-t+0.08,r,z],[t-0.08,r,z]],0.042,'#1a1b1d','matte',8);mSphere(M,z===zF?0.2:0,r,z,0.125,'#1f2123','matte');});
  if(C.awd){mRBox(M,-0.05,ry-0.14,-0.24,0.2,ry+0.02,0.14,0.04,'#1f2123','matte');b81Tube(M,[[0.16,ry-0.06,0.1],[0.2,r,zF-0.1]],0.024,'#26282b','matte',8);b81Tube(M,[[0.05,ry-0.06,-0.2],[0,r,zR+0.1]],0.026,'#26282b','matte',8);}
  mRBox(M,-0.34,ry-0.1,z0+0.16,0.34,ry+0.04,zR-0.36<z0+0.3?z0+0.42:zR-0.3,0.04,'#1b1c1e','matte');b81Tube(M,[[0.4,ry-0.07,zR+0.5],[0.5,ry-0.09,zR-0.3],[0.52,ry-0.1,z0-0.02]],0.024,'#5a5c60','metal',8);
  // ----- нос: панель решётки, фары, указатели -----
  const wide=C.grl==='wide'||C.grl==='mesh'||C.grl==='split'||C.grl==='slot',gw=C.lamp==='wrap'?hw*0.52:C.grl==='panel'?hw*0.93:hw*(C.lamp==='rect'?0.56:0.6),gy0=ly-(C.grl==='panel'?0.12:C.grl==='slot'?0.055:0.1),gy1=ly+(C.grl==='panel'?0.115:C.grl==='slot'?0.055:0.1),
    gc=E===0?(tl===2?bright:'#ecebe4'):tl===2?bright:'#2a2c30',gm=E===0&&tl<2?'paint':tl===2?'chrome':'matte';
  b81Patch(M,nF,-gw,gw,gy0,gy1,20,4,0.003,C.grl==='panel'?(E===0?gc:'#1a1b1d'):'#0d0e0f',C.grl==='panel'&&E===0?gm:'matte');
  if(C.grl==='panel'){const n=9,g2=hw*0.56;b81Patch(M,nF,-g2,g2,gy0+0.035,gy1-0.035,14,3,0.006,'#0d0e0f','matte');for(let k=0;k<=n;k++)b81Rib(M,q=>nF(-g2+2*g2*k/n,gy0+0.035+(gy1-gy0-0.07)*q),0,1,3,0.026,0.014,gc,gm,{h:0.01});frame(nF,-gw,gw,gy0,gy1,0.014,0.012,E===0&&tl>0?bright:gc,E===0&&tl>0?'chrome':gm);}
  else{const bars=C.grl==='mesh'?7:C.grl==='slot'?2:C.grl==='split'?4:5;for(let k=1;k<bars;k++)b81Rib(M,q=>nF(-gw*0.98+gw*1.96*q,gy0+(gy1-gy0)*k/bars),0,1,16,C.grl==='mesh'?0.005:0.012,0.012,tl===0?'#3a3d42':bright,tl===0?'matte':E===3?'metal':'chrome',{h:0.006});
    if(C.grl==='mesh'||C.grl==='wide'&&E===1)for(let k=-9;k<=9;k++)b81Rib(M,q=>nF(gw*k/10,gy0+(gy1-gy0)*q),0,1,3,0.005,0.01,'#6a6e74','metal',{h:0.004});
    if(C.grl==='split')b81Patch(M,nF,-0.05,0.05,gy0-0.004,gy1+0.004,3,4,0.02,col,'paint');frame(nF,-gw,gw,gy0,gy1,0.016,0.014,tl===0?blk:E>=2&&tl<2?blk:bright,tl===0||E>=2&&tl<2?'matte':'chrome');}
  const R0=0.094;[-1,1].forEach(sd=>{
    if(C.lamp==='round'){const [p,n]=nF(sd*lx,ly),f=b81nrm([n[0]*0.08,0,1]);b81Rev(M,p,f,[[R0*1.34,-0.03],[R0*1.36,0.008],[R0*1.22,0.018],[R0*1.18,0.002]],28,tl===0&&E===1?blk:bright,tl===0&&E===1?'matte':'chrome');b81Lamp(M,b81add(p,f,0.004),f,R0,{rim:bright});
      const [q,m]=nF(sd*lx,ly-0.185);b81Lamp(M,q,b81nrm([m[0]*0.1,0,1]),0.034,{lens:E===0?'#ece6d2':'#e39a2c',l:0,rim:bright});}
    else if(C.lamp==='rect'){const u0=Math.min(sd*hw*0.62,sd*hw*0.9),u1=Math.max(sd*hw*0.62,sd*hw*0.9);b81Patch(M,nF,u0,u1,gy0,gy1,4,3,0.004,blk,'matte');b81Patch(M,nF,u0+0.012,u1-0.012,gy0+0.03,gy1-0.02,4,3,0.016,'#eef0ea','lens',{l:2});frame(nF,u0+0.012,u1-0.012,gy0+0.03,gy1-0.02,0.01,0.018,'#9a9ea4','metal');
      b81Patch(M,nF,u0+0.012,u1-0.012,gy0-0.055,gy0-0.015,3,1,0.008,'#e08a1c','lens',{l:0});}
    else{const u0=Math.min(sd*hw*0.56,sd*hw*0.9),u1=Math.max(sd*hw*0.56,sd*hw*0.9);b81Patch(M,nF,u0,u1,gy0+0.01,gy1-0.005,8,4,0.012,'#e9ece8','lens',{l:2});frame(nF,u0,u1,gy0+0.01,gy1-0.005,0.008,0.012,blk,'matte');
      b81Patch(M,(z,yy)=>Sh.side(z,yy,sd),z1-0.24,z1-0.1,gy0+0.02,gy1-0.01,4,3,0.006,'#e39a2c','lens',{l:0});}});
  // ----- бамперы -----
  const bumper=f=>{const yb=ry+(f?0.055:0.065),st=C.bu==='steel'||C.bu==='chrome',z=f?z1:z0,s=f?1:-1,bw=hw*(st?0.99:1.0),bc=C.bu==='chrome'?(tl===0?'#ecebe4':bright):C.bu==='steel'?(tl===0?blk:bright):C.bu==='body'?(tl===0?'#2a2c2f':shade(col,-0.05)):blk,bm=bc===bright?'chrome':C.bu==='black'||bc==='#2a2c2f'?'matte':'paint';
    if(st){const hh=E===0?0.062:0.07;mRBox(M,-bw,yb-hh,z+s*0.045-0.028,bw,yb+hh,z+s*0.045+0.028,0.024,bc,bm,4);[-1,1].forEach(sd=>mRBox(M,sd*bw-0.03,yb-hh,Math.min(z+s*0.045,z-s*0.16),sd*bw+0.03,yb+hh,Math.max(z+s*0.045,z-s*0.16),0.022,bc,bm,4));
      [-1,1].forEach(sd=>mRBox(M,sd*0.44-0.03,yb-0.05,Math.min(z,z+s*0.04),sd*0.44+0.03,yb+0.03,Math.max(z,z+s*0.04),0.01,'#1c1d1f','matte'));
      if(tl>0)[-1,1].forEach(sd=>mRBox(M,sd*hw*0.44-0.026,yb-0.085,z+s*0.09-0.02,sd*hw*0.44+0.026,yb+0.1,z+s*0.09+0.02,0.018,E===0?bright:blk,E===0?'chrome':'matte',3));
      if(E===0)[-1,1].forEach(sd=>mRBox(M,sd*0.44-0.016,yb-0.14,z+s*0.06-0.02,sd*0.44+0.016,yb-0.075,z+s*0.06+0.05,0.012,'#1c1d1f','matte'));}
    else{const P=[],K=34,q=0.07,xm=hw-0.03,zz=f?Math.min(z1-0.1,Math.max(z1-0.24,zF+Ra+0.075)):Math.max(z0+0.1,Math.min(z0+0.32,zR-Ra-0.075)),D=(z+s*0.035-zz),nn=E===3?0.42:0.3;   // дуга в плане: вдоль борта и вокруг угла
      for(let k=0;k<=K;k++){const a=Math.PI*(1-k/K),ca=Math.cos(a),sa=Math.sin(a);P.push([Math.sign(ca)*Math.pow(Math.abs(ca),nn)*xm,yb,zz+D*Math.pow(Math.max(0,sa),nn)]);}
      [0.045,-0.045].forEach(d=>{b81Tube(M,P.map(p=>[p[0],p[1]+d,p[2]]),q,bc,bm,12);[P[0],P[K]].forEach(e=>mSphere(M,e[0],e[1]+d,e[2],q*0.99,bc,bm));});b81Tube(M,P.slice(5,K-4).map(p=>[p[0]*1.03,p[1],p[2]+s*0.05]),0.024,E===3?blk:'#3a3c40','matte',6);
      if(f&&E===3)[-1,1].forEach(sd=>{const [p]=Sh.end(sd*hw*0.62,yb+0.06,true);b81Lamp(M,[p[0],yb,p[2]+0.125],[0,0,1],0.042,{l:0,rim:blk,rimM:'matte'});});}};
  bumper(true);bumper(false);if(!race){const z=z1+0.082;const pf=(x,yy)=>[[x,yy,z+0.02],[0,0,1]];b81Plate(M,pf,-0.17,0.17,ry+0.005,ry+0.095,{num:0});}
  // ----- капот: крышка, петли, защёлки, ребро -----
  const hx=hw*(E===0?0.67:0.8);[-1,1].forEach(sd=>b81Rib(M,q=>top(sd*hx,zWb+0.05+(z1-0.07-zWb-0.05)*q),0,1,14,0.007,0.002,blk,'matte'));b81Rib(M,q=>top(-hx+2*hx*q,z1-0.055),0,1,12,0.006,0.002,blk,'matte');b81Rib(M,q=>top(-hx+2*hx*q,zWb+0.05),0,1,12,0.007,0.002,blk,'matte');
  if(E<2){[-1,1].forEach(sd=>{b81Patch(M,top,Math.min(sd*hx*0.55,sd*hx*0.72),Math.max(sd*hx*0.55,sd*hx*0.72),zWb+0.02,zWb+0.11,3,2,0.01,shade(col,-0.06),'paint');b81Patch(M,(z,yy)=>Sh.side(z,yy,sd),z1-0.3,z1-0.24,belt-0.13,belt-0.06,2,3,0.012,'#3a3c40','metal');});}
  if(S.hp>=5||tl===2)[-1,1].forEach(sd=>b81Rib(M,q=>top(sd*hx*0.42,zWb+0.16+(z1-0.24-zWb-0.16)*q),0,1,12,0.03,0.012,shade(col,0.03),'paint',{h:0.011}));
  for(let k=-6;k<=6;k++)b81Patch(M,top,k*0.075-0.028,k*0.075+0.028,zWb+0.015,zWb+0.034,1,1,0.004,'#0c0c0d','matte');   // решётка обдува под стеклом
  // ----- борт: двери, петли, ручки, выштамповка, подножка, зеркала -----
  const zd0=zWb-0.02,zd2=four?Math.max(zC,zR+Ra+0.02):null,ys0=ry+0.075,crY=belt-0.125;
  [-1,1].forEach(sd=>{const s=(z,yy)=>Sh.side(z,yy,sd),bt=z=>Sh.sec(z,0.54)[1]-0.003,seam=(z,a,b)=>b81Rib(M,q=>s(z,a+(b-a)*q),0,1,10,0.008,0.002,'#0c0d0e','matte'),
      win=(z,a,b)=>wire(q=>{const [p,n]=Hs.at(z,a+(b-a)*q,sd);return b81add(p,n,0.002);},6,0.0045,'#0c0d0e','matte',4);
    seam(zd0,ys0,bt(zd0));seam(zB,ys0,bt(zB));b81Rib(M,q=>s(zB+(zd0-zB)*q,ys0),0,1,12,0.008,0.002,'#0c0d0e','matte');win(zB,0.02,uS-0.05);
    if(four){const y0=Math.max(ys0,Sh.archY(zC)+0.04);seam(zC,y0,bt(zC));win(zC,0.02,uS-0.05);b81Rib(M,q=>{const z=zC+(zB-zC)*q;return s(z,Math.max(ys0,Sh.archY(z)+0.04));},0,1,14,0.008,0.002,'#0c0d0e','matte');}
    // рамки стёкол — резина и, у дорогих, хром
    side.forEach(([a,b])=>{const u0=0.1,u1=uS-0.12,q0=E&&a===side[0][0]?[[a,u0],[b,u0],[b,u1],[a,u1],[zWt+0.004,0.39],[zWb-0.05,0.39],[zWb-0.05,0.07],[zWt+0.004,0.07],[a,u0]]:[[a,u0],[b,u0],[b,u1],[a,u1],[a,u0]];for(let i=0;i<q0.length-1;i++){const [za,ua]=q0[i],[zb2,ub]=q0[i+1];wire(q=>{const [p,n]=Hs.at(za+(zb2-za)*q,ua+(ub-ua)*q,sd);return b81add(p,n,0.003);},8,tl>0&&E<2?0.008:0.009,tl>0&&E<2?bright:blk,tl>0&&E<2?'chrome':'matte',5);}});
    wire(q=>{const [p,n]=Hs.at(zRt+0.02+(zWt-0.02-zRt-0.02)*q,uS+0.01,sd);return b81add(p,n,0.012);},14,0.011,E===0&&tl>0?roofC:shade(roofC,-0.12),'paint',6);   // водосток
    // выштамповка: у 1960-х — ребро под окнами, позже — накладка по борту
    if(E<3)b81Rib(M,q=>s(z1-0.1+(z0+0.06-z1+0.1)*q,crY),0,1,34,0.026,0.012,shade(col,0.03),'paint',{h:0.011});
    if(tl>0){const ym=E<2?crY-0.05:belt-0.215,za=z1-(E===3?0.28:0.16),zb2=z0+0.1,mc=E<2?bright:blk,mm=E<2?'chrome':'matte';b81Rib(M,q=>s(za+(zb2-za)*q,ym),0,1,34,E<2?0.02:0.05,0.01,mc,mm,{h:0.009});}
    // наружные петли и ручки
    const hinge=z=>[belt-0.1,ry+0.24].forEach(yy=>{const [p,n]=s(z,yy),c=b81add(p,n,0.014);mRBox(M,c[0]-0.014,yy-0.032,z-0.06,c[0]+0.014,yy+0.032,z+0.022,0.01,E===0?shade(col,-0.05):blk,E===0?'paint':'matte',2);b81Tube(M,[[c[0]+sd*0.006,yy-0.04,z],[c[0]+sd*0.006,yy+0.04,z]],0.011,E===0?shade(col,-0.1):blk,E===0?'paint':'matte',6);});
    if(E<2){hinge(zd0);if(four)hinge(zB);}
    [zB].concat(four?[zC]:[]).forEach(zz=>{const a=zz+0.05,b=zz+0.2,y=belt-0.095;if(E<2){const [p,n]=s(a+0.02,y),[p2,n2]=s(b,y);b81Rev(M,p,n,[[0.022,0],[0.024,0.012],[0.014,0.02],[0.001,0.02]],12,bright,'chrome');b81Tube(M,[b81add(p,n,0.014),b81add(p,n,0.036),b81add(p2,n2,0.036),b81add(p2,n2,0.028)],0.0095,bright,'chrome',8);}
      else{b81Patch(M,s,a,b,y-0.022,y+0.022,3,2,0.004,'#0c0c0d','matte');b81Rib(M,q=>s(a+0.012+(b-a-0.024)*q,y+0.004),0,1,4,0.02,0.018,E===3&&tl>0?col:blk,E===3&&tl>0?'paint':'matte',{h:0.012});}});
    {const [p,n]=s(zR+Ra-0.02<zRb+0.6?zR-0.05:zRb+0.55,belt-0.2);void n;void p;const zf=(zRb+zR)/2+0.02;if(sd<0)b81Patch(M,s,zf-0.075,zf+0.075,belt-0.25,belt-0.11,3,3,0.003,col,'paint'),[[zf-0.075,0],[zf+0.075,0]].forEach(q=>b81Rib(M,k=>s(q[0],belt-0.25+0.14*k),0,1,4,0.005,0.004,blk,'matte')),[belt-0.25,belt-0.11].forEach(yy=>b81Rib(M,k=>s(zf-0.075+0.15*k,yy),0,1,4,0.005,0.004,blk,'matte'));}   // лючок бензобака
    // порог и подножка
    b81Rib(M,q=>s(zR+Ra+0.03+(zF-zR-2*Ra-0.06)*q,ry+0.03),0,1,14,0.05,0.006,E===0?shade(col,-0.12):blk,E===0?'paint':'matte',{h:0.006});
    if(tl===2||E===2&&tl===1){const x=hw+0.03;mRBox(M,sd*x-0.055,ry-0.055,zR+Ra+0.08,sd*x+0.055,ry-0.025,zF-Ra-0.08,0.012,'#1c1d1f','matte');for(let k=0;k<4;k++)mRBox(M,sd*x-0.045+k*0.025,ry-0.026,zR+Ra+0.12,sd*x-0.035+k*0.025,ry-0.018,zF-Ra-0.12,0.002,'#8d9197','metal');}
    // зеркало
    const [mp]=s(zWb-0.1,belt-0.03);if(E===0){const hp=[mp[0]+sd*0.13,mp[1]+0.17,mp[2]+0.02];b81Tube(M,[mp,[mp[0]+sd*0.07,mp[1]+0.03,mp[2]+0.01],hp],0.0075,bright,'chrome',6);b81Rev(M,hp,[0,0,1],[[0.001,0.03],[0.045,0.022],[0.064,0],[0.062,-0.012],[0.001,-0.012]],18,bright,'chrome');}
    else{const w=E===1?0.055:0.095,hp=[mp[0]+sd*(0.025+w),mp[1]+0.11,mp[2]+0.02],mc=E===1&&tl>0?bright:E===3&&tl>0?col:blk,mm=E===1&&tl>0?'chrome':E===3&&tl>0?'paint':'matte';b81Tube(M,[mp,[hp[0]-sd*w*0.6,mp[1]+0.05,hp[2]]],0.012,blk,'matte',6);mRBox(M,hp[0]-w,hp[1]-0.075,hp[2]-0.03,hp[0]+w,hp[1]+0.075,hp[2]+0.05,0.028,mc,mm,4);mRBox(M,hp[0]-w+0.012,hp[1]-0.062,hp[2]-0.036,hp[0]+w-0.012,hp[1]+0.062,hp[2]-0.026,0.01,'#9fb0b8','chrome');}});
  // ----- крыша: рейлинги у дорогих, рёбра у простых -----
  if(tl===2||E===3&&tl===1)[-1,1].forEach(sd=>{const x=sd*hw*0.74,ya=H+0.055;b81Tube(M,[[x,H-0.02,zRt+0.12],[x,ya,zRt+0.2],[x,ya,zWt-0.24],[x,H-0.02,zWt-0.16]],0.016,E<2?bright:blk,E<2?'chrome':'matte',8);[0.35,0.68].forEach(q=>{const z=zRt+0.2+(zWt-0.24-zRt-0.2)*q;b81Tube(M,[[x,H-0.02,z],[x,ya,z]],0.012,E<2?bright:blk,E<2?'chrome':'matte',6);});});
  else for(let k=-2;k<=2;k++)b81Tube(M,[[k*0.24,H-0.006,zRt+0.12],[k*0.24,H+0.003,(zRt+zWt)/2],[k*0.24,H-0.006,zWt-0.1]],0.011,shade(roofC,-0.04),'paint',6);
  // ----- стёкла спереди и сзади: резина, дворники -----
  const loop=(z,uA)=>q=>{const u=1-(1-uA)*Math.abs(q*2-1),sd=q<0.5?1:-1,[p,n]=Hs.at(z,u,sd);return b81add(p,n,0.004);};
  wire(loop(zWb-0.032,0.48),20,0.012,blk,'matte');wire(loop(zWt+0.036,0.48),20,0.012,blk,'matte');b81Wipers(M,Hs,zWb-0.05,blk);
  // ----- корма: дверь или откидной борт, фонари, запаска, номер -----
  const ty=belt-0.13,LT=(u0,u1,v0,v1,c,l)=>{MTAG.l=l;b81Patch(M,tF,Math.min(u0,u1),Math.max(u0,u1),v0,v1,3,4,0.014,c,'lens',{l});MTAG.l=0;frame(tF,Math.min(u0,u1),Math.max(u0,u1),v0,v1,0.009,0.016,E<2&&tl>0?bright:blk,E<2&&tl>0?'chrome':'matte');};
  const dx=hw*0.76;[-dx,dx].forEach(x=>b81Rib(M,q=>tF(x,ry+0.15+(belt-0.03-ry-0.15)*q),0,1,8,0.008,0.002,'#0c0d0e','matte'));b81Rib(M,q=>tF(-dx+2*dx*q,ry+0.15),0,1,10,0.008,0.002,'#0c0d0e','matte');b81Rib(M,q=>tF(-dx+2*dx*q,belt-0.035),0,1,10,0.007,0.002,'#0c0d0e','matte');
  [-1,1].forEach(sd=>{const a=sd*hw*0.8,b=sd*hw*0.945;if(E===0){LT(a,b,ty-0.13,ty-0.005,'#b3140c',1);}else{LT(a,b,ty-0.14,ty+0.05,'#b3140c',1);LT(a,b,ty-0.22,ty-0.145,E===3?'#e9ece8':'#e08a1c',0);}M.lamps.push([sd*hw*0.87,ty-0.06,z0-0.02]);});
  {// задняя панель с окном: стойки-рамка
    const zg=zRb+(zRt-zRb)*0.12,zh=zRb+(zRt-zRb)*0.8;wire(loop(zg,0.5),16,0.01,blk,'matte');wire(loop(zh,0.5),16,0.01,blk,'matte');}
  if(C.spare&&tl>0||E>1&&tl===0){const zs2=z0-0.03,yc=ry+0.44,c=[0.08,yc,zs2],rs=r*0.96;b81Rev(M,c,[0,0,-1],[[rs*0.56,0],[rs*0.9,0.0],[rs,0.03],[rs,0.17],[rs*0.93,0.2],[rs*0.6,0.205],[rs*0.56,0.18]],36,'#141416','tyre');
    if(E===0||tl===0){b81Rev(M,c,[0,0,-1],[[rs*0.63,0.188],[rs*0.56,0.196],[rs*0.3,0.2],[0.001,0.206]],30,E===0?'#ecebe4':'#c9ccd0','paint');for(let k=0;k<5;k++){const a=k/5*Math.PI*2;b81Rev(M,[c[0]+Math.cos(a)*rs*0.2,c[1]+Math.sin(a)*rs*0.2,zs2-0.203],[0,0,-1],[[0.013,0],[0.013,0.012],[0.001,0.014]],6,'#8d9197','metal');}}
    b81Tube(M,[[c[0],yc,z0],[c[0],yc,zs2-0.05]],0.05,'#26282b','matte',8);}
  else{const [p,n]=tF(0,belt-0.12);b81Tube(M,[b81add([-0.09,p[1],p[2]],n,0.02),b81add([0.09,p[1],p[2]],n,0.02)],0.012,E<2&&tl>0?bright:blk,E<2&&tl>0?'chrome':'matte',8);}
  if(!race)b81Plate(M,tF,-hw*0.66,-hw*0.66+0.34,ry+0.2,ry+0.29,{num:0});
  // ----- салон -----
  const era=E===0?1962:1973,sc=['#5a4a3a','#4a4238','#3a3c42','#6a665c'][E],scx=tl===2?'#8a5a34':sc,hC=zs-0.02;
  [[-0.52,0.52,z0+0.14,zWb-0.06],[-hw+0.1,-0.52,zR+Ra+0.01,Math.min(zWb-0.06,zF-Ra-0.01)],[0.52,hw-0.1,zR+Ra+0.01,Math.min(zWb-0.06,zF-Ra-0.01)]].forEach(([a,b,c,d])=>mFace(M,[[a,fy,c],[b,fy,c],[b,fy,d],[a,fy,d]],'#26231f','cloth',[0,fy-1,(c+d)/2]));
  if(E===0)b81Dash50(M,X,{x:sx,zf:zWb-0.14,ytop:belt+0.0,ybot:belt-0.2,hw:hw-0.12,col,trim:bright});else b81Dash70(M,X,{x:sx,zf:zWb-0.2,ytop:belt+0.02,ybot:belt-0.22,hw:hw-0.12,fy,col:'#1c1b1a'});
  if(E===0&&tl===0){mRBox(M,-0.66,sy-0.14,hC-0.24,0.66,sy,hC+0.24,0.05,scx,'leather',4);mRBox(M,-0.66,sy-0.06,hC-0.34,0.66,sy+0.44,hC-0.22,0.05,scx,'leather',4);}
  else[-1,1].forEach(sd=>{const x=sd*sx;mRBox(M,x-0.24,sy-0.15,hC-0.24,x+0.24,sy,hC+0.24,0.055,scx,'leather',4);mRBox(M,x-0.23,sy-0.08,hC-0.36,x+0.23,sy+0.52,hC-0.22,0.06,scx,'leather',4);b81Pleats(M,x-0.2,x+0.2,sy+0.004,hC-0.2,hC+0.2,6,shade(scx,-0.2));if(E>0)mRBox(M,x-0.12,sy+0.54,hC-0.35,x+0.12,sy+0.7,hC-0.26,0.03,scx,'leather',4);});
  {const z2=hC-0.92;mRBox(M,-0.62,sy-0.13,z2-0.24,0.62,sy+0.01,z2+0.22,0.05,scx,'leather',4);mRBox(M,-0.62,sy-0.08,z2-0.35,0.62,sy+0.48,z2-0.22,0.05,scx,'leather',4);}
  b81Steer(M,sx,sy+0.4,zs+0.46,E===0?0.215:0.2,E===0?0.62:0.78,era);b81Column(M,{x:sx,y:sy+0.36,z:zs+0.5,era,fy,zp:zWb-0.16});b81Inside(M,{x:sx,fy,zDash:zWb-0.2,zHead:zWt-0.02,yHead:H-0.09,visor:'#cfc8b8',mini:1});
  X.drvF(sx,sy,zs-0.03,zs+0.42,sy+0.4);b81Legs(X,sx,sy,zs-0.03,zWb-0.18,fy,'#2a2e36');
  M.eye=eye;M.exh=[[0.52,ry-0.1,z0]];return {len:[z0-0.12,z1+0.12],track:t*2};};
B81_KINDS.suv83=b81Lite(B81_KINDS.suv83);
(function(){const k0=body81Kind;body81Kind=function(S){if(S&&S.b==='b77'&&!S.lg&&S.style!=='moto'&&!/^gp/.test(S.style||''))return 'suv83';return k0(S);};})();
// уровень отделки и полный привод — в облике модели
{const f0=modelSpec;modelSpec=function(md,prep,y,o){const S=f0.apply(this,arguments);try{if(S&&S.b==='b77'&&!S.lg){S.tl={t0:0,t1:1,t2:2}[md.t];if(S.tl===undefined)S.tl=1;S.awd=(byId(CHASSIS,md.c)||{}).awd?1:0;S.key+='|s'+S.tl+S.awd;}}catch(e){errQuiet(e);}return S;};}
