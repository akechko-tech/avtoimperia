/* ===== 0.82 · 3D (82.33, замечание к пробе №1): «пони-кар» — длинный капот, короткая корма, прямые грани =====
   «Mustang» 1964 года в газете первого дня «Форда против Феррари» рисовался видом us60p: круглый кузов с валиками над колёсами и фары
   «на крыльях» — как у купе середины 1950-х. Вид pony82 — для всего класса b71 и легенд-купе 1960–1980-х: ровный борт с одной
   выштамповкой, острая кромка крыла, вертикальные нос и корма, фары в передней плоскости по краям решётки, плавников нет.
   Эпохи: до 1970 — хром; 1970-е — чёрная отделка и ударные бамперы; 1980-е — прямоугольные фары, бамперы вровень, расширители арок.
   Числа — размеры машин (длина, ширина, высота, база) и общие черты класса; эмблем и надписей нет. */
const PONY82={
  A:{len:4620,wid:1735,hgt:1300,wb:2743,rear:'fast',lamp:'round',nl:1,grl:'box',tl:'vert3',wn:'disc',crease:1,scoop:1,bu:'chrome',cab:0},
  B:{len:4750,wid:1850,hgt:1275,wb:2743,rear:'fast',lamp:'round',nl:1,grl:'box',tl:'wide',wn:'alloy',crease:0,scoop:0,bu:'chrome',cab:-0.06,coke:1,black:1,hood:1},
  B2:{len:4720,wid:1830,hgt:1275,wb:2700,rear:'fast',lamp:'rect',nl:1,grl:'box',tl:'wide',wn:'alloy',crease:0,scoop:0,bu:'impact',cab:-0.06,coke:1,black:1,hood:1},
  C:{len:4560,wid:1760,hgt:1310,wb:2560,rear:'fast',lamp:'rect',nl:2,grl:'slot',tl:'wide',wn:'alloy',crease:0,scoop:0,bu:'body',cab:0,black:1,lip:1,flare:1},
  fd_mustang:{len:4613,wid:1732,hgt:1300,wb:2743,rear:'notch'},
  h80_ford_122:{len:4613,wid:1732,hgt:1300,wb:2743,rear:'notch'},
  gm_camaro:{len:4691,wid:1842,hgt:1306,wb:2743,rear:'notch',grl:'wide',tl:'pair',crease:0,scoop:0,coke:1,gills:1},
  h80_olds_276:{len:4780,wid:1820,hgt:1330,wb:2845,rear:'notch',nl:2,grl:'wide',tl:'round',crease:1,scoop:0,cab:0.08,hood:2},
  au_quattro:{len:4404,wid:1723,hgt:1344,wb:2524,rear:'fast',lamp:'rect',nl:2,grl:'slot',tl:'wide',wn:'alloy',scoop:0,crease:0,bu:'body',black:1,lip:1,flare:1,cab:0.12,fo:0.51,long:1}};
function pony82P(S){const y=S&&S.y||1965,L=S&&PONY82[S.lg];return Object.assign({},PONY82.A,y>=1980?PONY82.C:y>=1975?PONY82.B2:y>=1970?PONY82.B:{},L?(S.lg==='au_quattro'?L:Object.assign({},PONY82.A,L)):{});}

B81_KINDS.pony82=X=>{const {M,S,hi,y}=X,C=pony82P(S),col=S.color||'#a8231f',blk='#141517',chr=C.black?'#24262a':'#d6dadf',chm=C.black?'matte':'chrome',bright='#d6dadf',race=!!S.num,T=S.lg&&typeof legendTraits==='function'?legendTraits(S.lg)||{}:{},
  L=C.len/1000-(C.bu==='impact'?0.26:C.bu==='body'?0.13:0.2),hw=C.wid/2000-0.015,/* паспортная длина — с бамперами */H=C.hgt/1000,wb=C.wb/1000,r=0.318,zF=wb/2+0.06,zR=zF-wb,z1=zF+(L-wb)*(C.fo||0.455),z0=z1-L,t=hw-0.145,tw=C.black?0.215:0.18,wn=C.wn,sx=0.36,dz=C.cab||0,notch=C.rear==='notch',
  belt=H*0.685,nose=belt-0.105,zWb=zF-0.74+dz,zWt=zWb-0.44,zRt=(notch?zR+0.54:zR+0.52)+(C.long?-0.02:dz*0.5),zRb=notch?zR+0.06:C.long?z0+0.32:z0+0.36,tailY=belt-0.015,roofC=T.t2==='1'&&T.ok?'#ecebe4':col;
  X.setWt(wn);
  const cok=C.coke?1:0,yt=s60Mono([[z0,tailY-0.05],[z0+0.03,tailY-0.012],[z0+0.12,tailY],[zR,belt+0.012*(1+cok)],[-0.35,belt-0.012*cok],[zWb,belt+0.012],[zF-0.25,belt-0.005],[zF+0.25,belt-0.035],[z1-0.12,nose+0.018],[z1-0.03,nose-0.008],[z1,nose-0.05]]);
  const hwf=b81Mono([[z0,0],[z0+0.004,hw*0.45],[z0+0.014,hw*0.8],[z0+0.05,hw*0.905],[z0+0.3,hw*0.955],[zR,hw],[-0.3,hw*(1-0.035*cok)],[0.4,hw*(1-0.02*cok)],[zF,hw*0.99],[z1-0.3,hw*0.965],[z1-0.07,hw*0.93],[z1-0.018,hw*0.86],[z1-0.006,hw*0.5],[z1,0]]),
    ysf=b81Lin([[z0,0.42],[z0+0.12,0.34],[z0+0.5,0.215],[z1-0.45,0.215],[z1-0.1,0.27],[z1,0.33]]),yR=b81Mono([[zRb-0.08,H*0.9],[zRt-0.06,H-0.016],[(zRt+zWt)/2,H],[zWt+0.02,H-0.02],[zWb+0.06,H*0.9]]);
  const W=[[-t,r,zF,r,tw,true],[t,r,zF,r,tw,true],[-t,r,zR,r,tw,false],[t,r,zR,r,tw,false]],lx=C.nl===2?hw*0.74:hw*0.79,ly=nose-0.115;
  if(!hi)return s80Lo(X,{wn:'disc',z0,z1,zWb,zRb,hw:hwf,ys:ysf,yt,wheels:W,arch:[[zF,r,r*1.95],[zR,r,r*1.95]],cab:{zWb,zWt,zRt,zRb,roof:roofC,tum:0.86,yR},lamps:[[-lx,ly,z1-0.02,0.085],[lx,ly,z1-0.02,0.085]],tail:[hw*0.7,tailY-0.17],
    drv:{x:sx,y:0.28,z:-0.28+dz,hz:0.16+dz,hy:0.76,sx,sy:0.78,sz:0.2+dz,sr:0.19,st:0.7,rec:[0.95,0.2]},eye:[sx,1.06,-0.22+dz],len:[z0-0.05,z1+0.05],track:t*2});
  const bmp=(z,a,b,c,d)=>b81ss(a,b,z)*(1-b81ss(c,d,z));
  const Sh=b81Shell(M,{z0,z1,zN:z1-0.3,zT:z0+0.3,col,n:5.2,tuck:0.085,sL:0.38,N:40,endK0:0.8,endK1:0.8,
    peak:(z,xr)=>0.017*Math.exp(-Math.pow((xr-0.9)/0.09,2))*bmp(z,z0+0.03,z0+0.3,z1-0.3,z1-0.02)+(cok*0.028)*Math.exp(-Math.pow((xr-0.84)/0.15,2))*bmp(z,zR-0.6,zR-0.1,zR+0.2,zR+0.8)+0.012*(1-b81ss(0.42,0.5,xr))*bmp(z,zWb-0.05,zWb+0.2,zF+0.2,z1-0.15),
    hw:hwf,ys:ysf,ym:z=>yt(z)-0.085,yt,arches:[[zF,r,r+0.045],[zR,r,r+0.045]],cut:{z0:zRb,z1:zWb,s:0.52},extraZ:[zWt,zRt,-0.3+dz,z0+0.012,z1-0.012],bulk:[[zWb,'#111112',-1],[-1.3+dz,'#111112',1]],inner:{z0:-1.32+dz,z1:zWb-0.04,c:C.black?'#2a2b2e':'#5a2a26'},floor:{xin:0.5}});
  const lin=C.black?'#3a3b3e':'#d8d2c2',pn={c:roofC,m:'paint',in:0.012,ic:lin,im:'cloth'},zg=zRt-0.72;
  const Hs=b81House(M,Sh,{s0:0.52,zRb,zRt,zWt,zWb,yR,tum:0.8,ru:3.2,uS:0.64,rc:0.15,bow:0.018,rearPow:notch?0.92:0.86,frontPow:0.9,rear:notch?'notch':'fast',qRear:C.long?0.42:0.3,zB:C.long||C.black?[zWb-1.36]:[],bpil:C.black?blk:col,col,roof:roofC,frame:roofC,belt:chr,beltM:chm,cpil:roofC,drip:chr,lin,glass:'#4a5e68',
    cls:(z,u)=>notch||z>=zRt-0.03?null:u>0.43&&(z<zg||u<0.62)?pn:null});
  b81Frames(M,Hs,{zRb:notch?zRb:Math.max(zRb,zg),zRt,zWt,zWb,uS:0.64,rear:notch?'notch':'fast'},{col:chr,mat:chm,r:0.006});b81Wipers(M,Hs,zWb-0.13,C.black?blk:bright);
  W.forEach(w=>b81Wheel(X,w[0],w[1],w[2],w[3],w[4],w[5],wn));[[zF,r,r+0.045],[zR,r,r+0.045]].forEach(a=>b81ArchLip(M,Sh,a,col,C.flare?0.03:0.012,{out:C.flare?0.03:0.008}));
  const nF=(x,yy)=>Sh.end(x,yy,true),tF=(x,yy)=>Sh.end(x,yy,false),top=(u,v)=>Sh.top(u,v),
    frame=(f,x0,x1,ya,yb,w,h,c,m)=>{[[x0,ya,x1,ya],[x0,yb,x1,yb],[x0,ya,x0,yb],[x1,ya,x1,yb]].forEach(q=>b81Rib(M,k=>f(q[0]+(q[2]-q[0])*k,q[1]+(q[3]-q[1])*k),0,1,q[1]===q[3]?14:4,w,h,c,m,{h}));};
  // решётка — в передней плоскости между фарами, фары — по краям, у кромки крыла
  const wide=C.grl==='wide',slot=C.grl==='slot',gw=wide?hw*0.86:slot?hw*0.5:hw*0.6,gy0=nose-(slot?0.165:0.205),gy1=nose-(slot?0.075:0.055),gm=(gy0+gy1)/2;
  b81Patch(M,nF,-gw,gw,gy0,gy1,18,4,0.004,'#0f1011','matte');
  for(let k=1;k<(slot?3:6);k++)b81Rib(M,q=>nF(-gw*0.98+gw*1.96*q,gy0+(gy1-gy0)*k/(slot?3:6)),0,1,16,0.0045,0.008,C.black?'#3a3d42':'#8d9197',C.black?'matte':'metal',{h:0.003});
  if(!slot)for(let k=-11;k<=11;k++)b81Rib(M,q=>nF(gw*k/12,gy0+(gy1-gy0)*q),0,1,3,0.004,0.007,C.black?'#303338':'#7d8187',C.black?'matte':'metal',{h:0.003});
  if(C.grl==='box'&&!C.black){b81Rib(M,q=>nF(-gw*0.9+gw*1.8*q,gm),0,1,12,0.012,0.014,bright,'chrome',{h:0.006});}
  frame(nF,-gw,gw,gy0,gy1,0.014,0.012,race||C.black?blk:bright,race||C.black?'paint':'chrome');
  [-1,1].forEach(sd=>{
    if(C.lamp==='rect'){const xs=C.nl===2?[[hw*0.55,hw*0.685],[hw*0.72,hw*0.855]]:[[hw*0.64,hw*0.86]];b81Patch(M,nF,Math.min(sd*hw*0.53,sd*hw*0.88),Math.max(sd*hw*0.53,sd*hw*0.88),gy0+0.002,gy1+0.006,6,3,0.004,blk,'matte');
      xs.forEach(([a,b])=>{const u0=Math.min(sd*a,sd*b),u1=Math.max(sd*a,sd*b);b81Patch(M,nF,u0,u1,gy0+0.014,gy1-0.006,4,3,0.014,'#eef0ea','lens',{l:2});frame(nF,u0,u1,gy0+0.014,gy1-0.006,0.008,0.016,'#8d9197','metal');});}
    else (C.nl===2?[hw*0.83,hw*0.615]:[lx]).forEach(q=>{const R=C.nl===2?0.064:0.082,[p,n]=nF(sd*q,ly),fw=b81nrm([n[0]*0.15,0,1]);b81Rev(M,p,fw,[[R*1.42,-0.05],[R*1.4,0.004],[R*1.24,0.014],[R*1.2,0.0]],24,C.nl===2?blk:col,C.nl===2?'matte':'paint');b81Lamp(M,b81add(p,fw,0.004),fw,R,{rim:C.black?'#8d9197':bright});});
    // подфарник — в нижней панели под бампером
    const uy=gy0-0.155;b81Patch(M,nF,Math.min(sd*hw*0.48,sd*hw*0.66),Math.max(sd*hw*0.48,sd*hw*0.66),uy-0.02,uy+0.02,3,1,0.006,'#d98a1c','lens',{l:0});});
  // бамперы: тонкая хромированная балка с клыками; ударный брус 1970-х; накладка вровень 1980-х
  const by=gy0-0.075;[true,false].forEach(f=>{const yb=f?by:tailY-0.36;if(race&&C.bu!=='body')return;const P=[],K=16,q=C.bu==='impact'?0.045:C.bu==='body'?0.05:0.027,o=C.bu==='impact'?0.075:C.bu==='body'?0.018:0.045;
    const xm=Math.min(hw*0.9,Sh.secX(f?z1-0.06:z0+0.06,yb)-0.005);for(let k=0;k<=K;k++){const x=-xm+2*xm*k/K,[p,n]=Sh.end(x,yb,f);P.push(b81add(p,b81nrm([n[0]*0.6,0,n[2]]),o));}
    [-1,1].forEach(sd=>{const [p,n]=Sh.side(f?z1-0.15:z0+0.24,yb,sd),e=b81add(p,n,o*0.6);sd<0?P.unshift(e):P.push(e);});
    if(C.bu==='chrome'){[-0.02,0.02].forEach(d=>b81Tube(M,P.map(p=>[p[0],p[1]+d,p[2]]),q,bright,'chrome',10));[-1,1].forEach(sd=>{const [p,n]=Sh.end(sd*hw*0.4,yb,f),z=p[2]+(f?1:-1)*0.075;mRBox(M,sd*hw*0.4-0.022,yb-0.055,z-0.03,sd*hw*0.4+0.022,yb+0.06,z+0.03,0.016,bright,'chrome',2);void n;});}
    else{b81Tube(M,P,q,C.bu==='body'?shade(col,-0.04):blk,C.bu==='body'?'paint':'matte',10);b81Tube(M,P.map(p=>[p[0],p[1]-0.045,p[2]-(f?0.015:-0.015)]),q*0.8,C.bu==='body'?blk:shade(col,-0.1),C.bu==='body'?'matte':'paint',8);}});
  if(!race)b81Plate(M,nF,-0.16,0.16,by-0.13,by-0.055,{num:0});
  // капот и крышка багажника: швы
  [-1,1].forEach(sd=>b81Rib(M,q=>top(sd*hw*0.72,zWb+0.05+(z1-0.09-zWb-0.05)*q),0,1,12,0.005,0.002,blk,'matte'));b81Rib(M,q=>top(-hw*0.72+hw*1.44*q,z1-0.075),0,1,12,0.005,0.003,blk,'matte');b81Rib(M,q=>top(-hw*0.72+hw*1.44*q,zWb+0.05),0,1,10,0.005,0.002,blk,'matte');
  if(C.hood===1)[-1,1].forEach(sd=>b81Patch(M,top,Math.min(sd*0.12,sd*0.34),Math.max(sd*0.12,sd*0.34),zF-0.24,zF-0.15,4,2,0.014,'#0c0c0d','matte'));
  else if(C.hood===2)[-1,1].forEach(sd=>b81Rib(M,q=>top(sd*0.3,zF-0.5+0.9*q),0,1,10,0.02,0.012,bright,'chrome',{h:0.012}));
  if(notch){[-1,1].forEach(sd=>b81Rib(M,q=>top(sd*hw*0.74,z0+0.1+(zRb-0.05-z0-0.1)*q),0,1,8,0.005,0.002,blk,'matte'));b81Rib(M,q=>top(-hw*0.74+hw*1.48*q,zRb-0.05),0,1,10,0.005,0.002,blk,'matte');b81Rib(M,q=>top(-hw*0.74+hw*1.48*q,z0+0.07),0,1,10,0.005,0.002,blk,'matte');}
  if(C.lip)b81Rib(M,q=>{const x=-hw*0.76+hw*1.52*q,[p]=top(x,z0+0.07);return [[p[0],p[1]+0.03,p[2]-0.015],[0,0.5,-0.85]];},0,1,14,0.075,0.006,C.long?blk:col,C.long?'matte':'paint',{h:0.01});
  // борт: дверь, ручка, выштамповка с карманом перед задним колесом, порог, зеркало
  const zd0=zWb-0.06,zd1=zWb-1.36;[-1,1].forEach(sd=>{const s=(z,yy)=>Sh.side(z,yy,sd),bt=z=>Sh.sec(z,0.52)[1]-0.004;
    [zd0,zd1].forEach(zz=>b81Rib(M,q=>s(zz,0.29+q*(bt(zz)-0.29)),0,1,10,0.006,0.002,blk,'matte'));b81Rib(M,q=>s(zd1+(zd0-zd1)*q,0.29),0,1,10,0.006,0.002,blk,'matte');
    b81Patch(M,s,zd1+0.08,zd1+0.22,belt-0.135,belt-0.108,3,1,0.012,C.black?blk:bright,C.black?'matte':'chrome');
    if(C.crease){const za=z1-0.34,zb=zR+r+0.14,yA=belt-0.2,yB=belt-0.225;b81Rib(M,q=>s(za+(zb-za)*q,yA+(yB-yA)*q),0,1,24,0.02,0.012,shade(col,0.05),'paint',{h:0.011});
      if(C.scoop){b81Rib(M,q=>s(zb+0.42*(1-q),yB-0.17+0.015*q),0,1,10,0.018,0.011,shade(col,0.05),'paint',{h:0.01});b81Rib(M,q=>s(zb+0.03*Math.sin(q*Math.PI),yB-0.17+0.17*q),0,1,8,0.016,0.012,C.black?col:bright,C.black?'paint':'chrome',{h:0.009});b81Patch(M,s,zb+0.012,zb+0.085,yB-0.15,yB-0.02,3,4,0.003,shade(col,-0.45),'matte');}}
    for(let k=0;k<(C.gills?6:0);k++){const z=zR+r+0.16+k*0.032;b81Rib(M,q=>s(z,belt-0.31+0.13*q),0,1,4,0.01,0.003,blk,'matte');}
    if(C.black)b81Rib(M,q=>s(zR+r+0.12+(wb-2*r-0.24)*q,0.52),0,1,14,0.03,0.008,blk,'matte',{h:0.006});
    b81Rib(M,q=>s(zR+r+0.08+(wb-2*r-0.16)*q,0.238),0,1,12,0.03,0.003,race||C.black?blk:bright,race||C.black?'matte':'chrome',{h:0.004});
    const [mp]=s(zWb-0.2,belt-0.05),hp=[mp[0]+sd*0.05,mp[1]+0.095,mp[2]],mc=C.black?blk:bright,mm=C.black?'paint':'chrome';b81Tube(M,[mp,hp],0.008,mc,mm);b81Rev(M,hp,[0,0,1],[[0.001,0.03],[0.04,0.018],[0.052,-0.01],[0.046,-0.02],[0.001,-0.02]],14,race?col:mc,race?'paint':mm);});
  // корма: вертикальная панель, фонари по краям, номер под ней
  const ty=tailY-0.165,L1=(u0,u1,v0,v1,c)=>{MTAG.l=1;b81Patch(M,tF,Math.min(u0,u1),Math.max(u0,u1),v0,v1,4,4,0.013,c||'#b3140c','lens',{l:1});MTAG.l=0;frame(tF,Math.min(u0,u1),Math.max(u0,u1),v0,v1,0.008,0.016,C.black?blk:bright,C.black?'matte':'chrome');};
  if(C.black)b81Patch(M,tF,-hw*0.8,hw*0.8,ty-0.075,ty+0.075,14,2,0.003,blk,'matte');
  [-1,1].forEach(sd=>{if(C.tl==='vert3')[0.5,0.62,0.74].forEach(q=>L1(sd*hw*(q-0.04),sd*hw*(q+0.04),ty-0.075,ty+0.075));
    else if(C.tl==='pair')L1(sd*hw*0.42,sd*hw*0.78,ty-0.045,ty+0.045);
    else if(C.tl==='round')[0.56,0.74].forEach(q=>{const [p,n]=tF(sd*hw*q,ty);b81Rev(M,p,n,[[0.062,-0.01],[0.064,0.012],[0.055,0.016]],18,bright,'chrome');MTAG.l=1;b81Rev(M,p,n,[[0.055,0.013],[0.04,0.026],[0.001,0.03]],18,'#b3140c','lens');MTAG.l=0;});
    else{L1(sd*hw*0.5,sd*hw*0.78,ty-0.05,ty+0.05);L1(sd*hw*0.4,sd*hw*0.485,ty-0.05,ty+0.05,'#d98a1c');}
    M.lamps.push([sd*hw*0.62,ty,z0-0.02]);b81Rev(M,[sd*hw*0.52,0.27,z0+0.4],[0,-0.02,-1],[[0.022,0],[0.026,0.25],[0.02,0.255],[0,0.2]],12,'#c8ccd0','chrome');});
  if(C.tl==='vert3'&&!race){const [p,n]=tF(0,ty);b81Rev(M,p,n,[[0.05,-0.004],[0.052,0.014],[0.036,0.022],[0.001,0.024]],20,bright,'chrome');}
  b81Plate(M,tF,-0.16,0.16,tailY-0.33,tailY-0.255,{num:0});
  // салон на четверых
  const fy=0.23,dd=zWb-0.34;mFace(M,[[-0.6,fy,-1.3+dz],[0.6,fy,-1.3+dz],[0.6,fy,zWb+0.1],[-0.6,fy,zWb+0.1]],'#1c1b1a','cloth',[0,fy-1,0]);
  (C.black?b81Dash70:b81Dash50)(M,X,{x:sx,zf:dd,ytop:belt-0.05,ybot:0.56,hw:hw*0.8,fy,col:C.black?'#16171a':shade(col,-0.25),trim:'#6b4a33'});const sc=race?'#25272b':C.black?'#33353a':'#7a2a26';
  [-1,1].forEach(sd=>{s80Bucket(M,sd*sx,fy,-0.1+dz,0.22,0.6,sc);if(!race)s80Bucket(M,sd*0.3,fy+0.04,-0.84+dz*0.5,0.19,0.5,sc);});
  b81Steer(M,sx,0.77,dd-0.06,0.19,0.6,y<1968?1962:1973);b81Column(M,{x:sx,y:0.75,z:dd,era:y<1970?1962:1973,fy,zp:dd+0.3});b81Inside(M,{x:sx,fy,zDash:dd,zHead:-0.12+dz,yHead:H-0.03,visor:'#2a2a2c',mini:1});
  b81Tube(M,[[0,0.38,0.02+dz],[0,0.58,0.06+dz]],0.008,bright,'chrome',6);mSphere(M,0,0.595,0.062+dz,0.022,'#141414','leather');
  if(race){[-1,1].forEach(sd=>{const [p,nn]=Sh.side(-0.1+dz,0.56,sd);X.plate([p[0]+nn[0]*0.012,p[1],p[2]],nn,[0,0,sd],0.36,0.36,true);});const [p,nn]=top(0,zF-0.05);X.plate([p[0],p[1]+0.018,p[2]],nn,[-1,0,0],0.36,0.36,true);}
  b81Sit(X,sx,fy,-0.3+dz,dd-0.04,0.77,0.92,0.25,{zF:dd+0.2,yF:fy,c:'#2a2e36'});M.eye=[sx,H-0.19,-0.26+dz];M.eyeDown=0.46;M.exh=[[hw*0.52,0.26,z0]];return {len:[z0-0.06,z1+0.06],track:t*2};};
(function(){const k0=body81Kind;body81Kind=function(S){const k=k0(S);return k==='us60p'&&S&&(S.b==='b71'||PONY82[S.lg])?'pony82':k;};})();
