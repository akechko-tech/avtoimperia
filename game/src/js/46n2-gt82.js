/* ===== 0.82 · 3D (82.33 п. 2, 82.21): переднемоторное купе «гран туризмо» 1950–1970-х =====
   Легенды-купе на кузове «Спорт» (350 GT, 250 GTO, 2000GT…) рисовались американским пони-каром без фар в передней кромке, а в гонке —
   родстером; Espada — хардтопом. Вид gt60: длинный капот, кабина сдвинута назад, покатая корма (или ступенька, или срезанная), фары в
   передней кромке крыльев — круглые, под прозрачным колпаком или в поднимающихся крышках, решётка в кромке носа. Числа — размеры машин
   (длина, ширина, высота, база) и общие черты; фирменного дизайна и эмблем нет. */
const GT82={
  def:{len:4400,wid:1720,hgt:1250,wb:2450,rear:'fast',lamp:'round',nl:1,grl:'oval',bu:'blade',tl:'round',wn:'wire',gills:0,scoop:0,cab:0},
  lb_350:{len:4640,wid:1730,hgt:1220,wb:2550,lamp:'oval',grl:'slot',bu:'split',tl:'horiz',cab:0.04,gl:0.5},
  h80_ferrari_104:{len:4325,wid:1600,hgt:1210,wb:2400,lamp:'cover',grl:'oval',gw:0.62,bu:'none',tl:'round',gills:3,scoop:0,lip:1,cab:-0.06},
  h80_ferrari_106:{len:4425,wid:1760,hgt:1245,wb:2400,lamp:'pop',grl:'slot',bu:'split',tl:'round2',wn:'alloy',cab:-0.02,wedge:1},
  h80_lamborghini_206:{len:4730,wid:1860,hgt:1185,wb:2650,rear:'long',lamp:'round',nl:2,grl:'wide',bu:'split',tl:'horiz',wn:'alloy',cab:0.12,naca:1,seats:4,wedge:1},
  gm_stingray:{len:4554,wid:1768,hgt:1265,wb:2489,lamp:'pop',grl:'slot',bu:'split',tl:'round2',wn:'disc',gills:2,cab:-0.05,spine:1,crest:0.05},
  h80_toyoda_361:{len:4175,wid:1600,hgt:1160,wb:2330,lamp:'pop',nl:1,fog:1,grl:'slot',bu:'split',tl:'round',wn:'alloy',cab:-0.03,gills:0,pan:1},
  h80_volvo_372:{len:4400,wid:1700,hgt:1280,wb:2450,rear:'notch',lamp:'round',grl:'oval',gw:0.5,bu:'blade',tl:'small',wn:'disc',fins:1},
  h80_r_maserati_314:{len:4700,wid:1700,hgt:1300,wb:2600,rear:'notch',lamp:'round',grl:'oval',gw:0.56,bu:'blade',tl:'small',cab:0,gills:1},
  dt_240z:{len:4140,wid:1630,hgt:1283,wb:2305,lamp:'round',deep:1,grl:'oval',gw:0.6,bu:'blade',tl:'horiz',wn:'disc'},
  benz_300sl:{len:4520,wid:1790,hgt:1300,wb:2400,lamp:'round',grl:'oval',gw:0.62,bar:1,bu:'blade',tl:'small',wn:'disc',gills:2,brow:1},
  // машины сценариев (46n3-scenlook82.js)
  sc_lusso:{len:4410,wid:1750,hgt:1290,wb:2400,lamp:'round',grl:'oval',gw:0.62,bu:'split',tl:'round',cab:-0.03},
  sc_275gtb:{len:4325,wid:1725,hgt:1245,wb:2400,lamp:'cover',grl:'oval',gw:0.56,bu:'split',tl:'round',gills:4,wn:'alloy',cab:-0.05},
  sc_330gtc:{len:4470,wid:1675,hgt:1300,wb:2400,rear:'notch',lamp:'round',grl:'oval',gw:0.5,bu:'split',tl:'round2',gills:3,wn:'alloy',tgl:1},
  sc_365gtc4:{len:4550,wid:1780,hgt:1270,wb:2500,lamp:'pop',grl:'wide',bu:'full',tl:'round2',wn:'alloy',wedge:1,cab:0.05}};
function gt82P(S){return Object.assign({},GT82.def,GT82[S&&S.lg]||{});}

B81_KINDS.gt60=X=>{const {M,S,hi,y}=X,C=gt82P(S),col=S.color||'#9a1a1a',blk='#141517',chr='#d6dadf',L=C.len/1000,hw=C.wid/2000,H=C.hgt/1000,wb=C.wb/1000,race=!!S.num,
  r=0.315,fo=(L-wb)*0.44,zF=wb/2+0.06,zR=zF-wb,z1=zF+fo,z0=z1-L,t=hw-0.135,tw=y>=1967?0.21:0.18,belt=H*0.665,hood=belt-0.02,nose=C.wedge?0.5:0.56,wn=C.wn,sx=0.35,dz=C.cab||0,
  notch=C.rear==='notch',long=C.rear==='long',zWb=0.52+dz,zWt=-0.04+dz,zRt=(long?-0.95:notch?-0.62:-0.52)+dz,zRb=notch?zR-0.16:long?z0+0.14:z0+0.26,tailY=long?belt-0.03:belt-0.1;
  X.setWt(wn);
  const yt=s60Mono([[z0,tailY-0.1],[z0+0.06,tailY-0.02],[z0+0.4,(tailY+belt)/2+0.03],[zR,belt+0.015],[(zRt+zWb)/2,belt-0.01],[zWb,hood+0.02],[zF-0.25,hood+0.01],[zF+0.1,hood-(C.wedge?0.07:0.04)],[z1-0.3,nose+(C.wedge?0.09:0.12)],[z1-0.1,nose+0.045],[z1,nose]]);
  const hwf=b81Mono([[z0,0],[z0+0.005,hw*0.5],[z0+0.045,hw*0.8],[z0+0.22,hw*0.93],[zR-0.1,hw],[-0.4,hw*0.975],[0.4,hw*0.965],[zF,hw*0.985],[zF+0.34,hw*0.95],[z1-0.2,hw*0.83],[z1-0.07,hw*0.66],[z1-0.018,hw*0.42],[z1-0.004,hw*0.2],[z1,0]]),
    ysf=b81Lin([[z0,0.42],[z0+0.15,0.32],[z0+0.45,0.2],[z1-0.5,0.2],[z1-0.12,0.27],[z1,0.36]]);
  const yR=b81Mono([[zRb-0.08,H*0.88],[zRt-0.1,H-0.03],[(zRt+zWt)/2,H],[zWt+0.03,H-0.022],[zWb+0.06,H*0.9]]);
  const W=[[-t,r,zF,r,tw,true],[t,r,zF,r,tw,true],[-t,r,zR,r,tw,false],[t,r,zR,r,tw,false]];
  if(!hi)return s80Lo(X,{wn:wn==='wire'?'wire':'disc',z0,z1,zWb,zRb,hw:hwf,ys:ysf,yt,wheels:W,arch:[[zF,r,r*1.95],[zR,r,r*1.95]],cab:{zWb,zWt,zRt,zRb,roof:col,tum:0.84,yR},
    lamps:[[-hw*0.7,nose+0.03,z1-0.17,0.08],[hw*0.7,nose+0.03,z1-0.17,0.08]],tail:[hw*0.68,tailY-0.16],drv:{x:sx,y:0.24,z:-0.36+dz,hz:0.14+dz,hy:0.72,sx,sy:0.74,sz:0.12+dz,sr:0.19,st:0.6,rec:[0.92,0.2]},eye:[sx,1.02,-0.3+dz],len:[z0,z1],track:t*2});
  const bmp=(z,a,b,c,d)=>b81ss(a,b,z)*(1-b81ss(c,d,z)),cr=C.crest||0.028;
  const Sh=b81Shell(M,{z0,z1,col,n:3,tuck:0.1,sL:0.36,N:40,endK0:1.1,endK1:1.2,
    peak:(z,xr)=>(cr*bmp(z,zF-0.7,zF-0.2,zF+0.1,zF+0.6)+(cr+0.012)*bmp(z,zR-0.7,zR-0.25,zR+0.25,zR+0.8)+(C.fins?0.05*(1-b81ss(z0+0.1,zR+0.3,z)):0))*Math.exp(-Math.pow((xr-0.82)/0.18,2))+(C.spine||C.scoop?0.03:0.014)*Math.exp(-Math.pow(xr/0.2,2))*bmp(z,zWb-0.05,zWb+0.25,zF+0.1,z1-0.2),
    hw:hwf,ys:ysf,ym:z=>Math.max(yt(z)-0.22,0.3)+0.165*(bmp(z,zF-0.5,zF-0.28,zF+0.28,zF+0.5)+bmp(z,zR-0.5,zR-0.28,zR+0.28,zR+0.5)),yt,arches:[[zF,r,r+0.04],[zR,r,r+0.04]],
    cut:{z0:zRb,z1:zWb,s:0.53},extraZ:[zWt,zRt,zWb-0.14,-0.3+dz],bulk:[[zWb,'#111112',-1],[(C.seats===4?-1.35:-0.92)+dz,'#111112',1]],inner:{z0:(C.seats===4?-1.4:-0.94)+dz,z1:zWb-0.04,c:'#6b4a33'},floor:{xin:0.5}});
  const zg=notch?-9:long?zRt-0.62:zRt-0.62,lin='#cfc8b8',pn={c:col,m:'paint',in:0.012,ic:lin,im:'cloth'};
  const Hs=b81House(M,Sh,{s0:0.53,zRb,zRt,zWt,zWb,yR,tum:0.77,ru:2.8,uS:0.6,rc:0.2,bow:0.03,rearPow:notch?0.86:long?0.7:0.78,frontPow:0.82,rear:notch?'notch':'fast',qRear:long?0.55:0.36,col,roof:col,frame:col,belt:chr,beltM:'chrome',drip:chr,lin,glass:'#4a5e68',
    cls:(z,u)=>notch||z>=zRt-0.03?null:u>0.43&&(z<zg||u<0.68)?pn:null});
  b81Frames(M,Hs,{zRb:notch?zRb:Math.max(zRb,zg),zRt,zWt,zWb,uS:0.6,rear:notch?'notch':'fast'},{col:chr,mat:'chrome',r:0.006});b81Wipers(M,Hs,zWb-0.16,blk);
  W.forEach(w=>b81Wheel(X,w[0],w[1],w[2],w[3],w[4],w[5],wn));[[zF,r,r+0.04],[zR,r,r+0.04]].forEach(a=>b81ArchLip(M,Sh,a,col,0.012,{out:0.008}));
  const nF=(x,yy)=>Sh.end(x,yy,true),tF=(x,yy)=>Sh.end(x,yy,false),top=(u,v)=>Sh.top(u,v),ell=(f,cx,cy,a,b,p)=>t=>{const q=t*Math.PI*2,c=Math.cos(q),s=Math.sin(q);return f(cx+a*Math.sign(c)*Math.pow(Math.abs(c),p),cy+b*Math.sign(s)*Math.pow(Math.abs(s),p));},
    disk=(f,cx,cy,a,b,p,lift,c,m,o)=>{const g=(u,v)=>{const q=u*Math.PI*2,k=Math.max(0.001,v),cc=Math.cos(q),s=Math.sin(q);return f(cx+a*k*Math.sign(cc)*Math.pow(Math.abs(cc),p),cy+b*k*Math.sign(s)*Math.pow(Math.abs(s),p));};b81Patch(M,g,0,1,0,1,24,3,lift,c,m,o);};
  // решётка — в самой кромке носа, рамка по краю, ячейки
  const slot=C.grl==='slot'||C.grl==='wide',gw=hw*(C.gw||(C.grl==='wide'?0.92:slot?0.62:0.56)),gh=slot?0.05:0.095,gy=nose-(slot?0.13:0.105);
  disk(nF,0,gy,gw,gh,slot?0.35:0.8,0.012,'#101112','matte');b81Rib(M,ell(nF,0,gy,gw,gh,slot?0.35:0.8),0,1,40,0.018,0.012,race?col:chr,race?'paint':'chrome',{h:0.008});
  for(let k=1;k<(slot?3:5);k++){const yy=gy-gh+2*gh*k/(slot?3:5),ww=gw*Math.pow(Math.max(0,1-Math.pow(Math.abs((yy-gy)/gh),2/(slot?0.35:0.8))),(slot?0.35:0.8)/2)*0.97;b81Rib(M,t=>nF(-ww+2*ww*t,yy),0,1,12,0.005,0.015,'#8d9197','metal',{h:0.003});}
  if(!slot)for(let k=-4;k<=4;k++){const xx=gw*k/5,hh=gh*Math.sqrt(1-Math.pow(k/5,2))*0.95;b81Rib(M,t=>nF(xx,gy-hh+2*hh*t),0,1,4,0.005,0.014,'#8d9197','metal',{h:0.002});}
  if(C.bar)b81Rib(M,t=>nF(-gw*0.98+gw*1.96*t,gy),0,1,12,0.022,0.012,chr,'chrome',{h:0.012});
  // фары — парой, в передней кромке крыла
  const ly=nose+(C.lamp==='pop'?0.0:C.lamp==='oval'?-0.005:0.035),lx=hw*0.735;
  [-1,1].forEach(sd=>{
    if(C.lamp==='pop'){const xa=sd*hw*0.5,xb=sd*hw*0.86,za=z1-0.4,zb=z1-0.2;b81Patch(M,top,Math.min(xa,xb),Math.max(xa,xb),za,zb,5,3,0.004,shade(col,-0.07),'paint');[[xa,za,xb,za],[xa,zb,xb,zb],[xa,za,xa,zb],[xb,za,xb,zb]].forEach(q=>b81Rib(M,t=>top(q[0]+(q[2]-q[0])*t,q[1]+(q[3]-q[1])*t),0,1,5,0.006,0.005,blk,'matte'));
      const [p,n]=nF(sd*hw*0.74,nose-0.075);if(C.fog){b81Lamp(M,p,b81nrm([n[0]*0.3,n[1]*0.3,1]),0.07);}else{b81Patch(M,(u,v)=>nF(sd*hw*0.74+u,nose-0.085+v),-0.1,0.1,-0.028,0.028,4,2,0.004,'#e9ebe4','lens',{l:2});}}
    else{const one=(x,yy,q)=>{const [p,n]=nF(x,yy),fw=b81nrm([n[0]*0.35,n[1]*0.2,1]);
        if(C.lamp==='cover'){disk(nF,x,yy,0.105,0.09,0.95,0.002,'#17181a','matte');b81Lamp(M,b81add(p,n,-0.002),fw,q*0.8);const g=(u,v)=>{const a=u*Math.PI*2,k=Math.max(0.001,v),[pp,nn]=nF(x+0.108*k*Math.cos(a),yy+0.093*k*Math.sin(a));return [b81add(pp,nn,0.004+0.045*Math.sqrt(Math.max(0,1-k*k))),nn];};b81Patch(M,g,0,1,0,1,20,4,0,'#c9d8de','glass',{two:true});b81Rib(M,ell(nF,x,yy,0.108,0.093,1),0,1,24,0.01,0.005,shade(col,-0.1),'paint',{h:0.005});}
        else if(C.lamp==='oval'){disk(nF,x,yy,0.115,0.08,0.95,0.012,'#eef0ea','lens',{l:2});b81Rib(M,ell(nF,x,yy,0.12,0.085,0.95),0,1,28,0.018,0.01,chr,'chrome',{h:0.016});[-0.05,0,0.05].forEach(d=>b81Rib(M,t=>nF(x+d,yy-0.06+0.12*t),0,1,3,0.003,0.014,'#cdd1ca','lens'));}
        else{b81Rev(M,p,fw,[[q*1.28,-0.05],[q*1.3,-0.01],[q*1.18,0.006]],20,col,'paint');b81Lamp(M,p,fw,q);if(C.brow)b81Rib(M,t=>{const a=Math.PI*(0.1+0.8*t);return [[p[0]+Math.cos(a)*q*1.3,p[1]+Math.sin(a)*q*1.3,p[2]+0.02],[0,1,0.2]];},0,1,8,0.05,0.002,col,'paint');}};
      if(C.nl===2){one(sd*hw*0.8,ly-0.02,0.068);one(sd*hw*0.6,ly-0.022,0.068);}else one(sd*lx,ly,C.deep?0.082:0.085);}
    // указатель поворота — в кромке крыла под фарой, сбоку от решётки
    const ux=Math.max(gw+0.05,hw*0.7);b81Patch(M,(u,v)=>nF(sd*ux+u,gy-0.045+v),-0.045,0.045,-0.018,0.018,3,1,0.005,'#d98a1c','lens',{l:0});
    // бампер
    if(C.bu!=='none'&&!race){const xs=C.bu==='split'?[hw*0.48,hw*0.96]:[0.001,hw*0.96],pf=[],pr=[];for(let k=0;k<=8;k++){const x=sd*(xs[0]+(xs[1]-xs[0])*k/8);let [p,n]=nF(x,gy-gh-0.035);pf.push(b81add(p,n,0.04));[p,n]=tF(x,tailY-0.33);pr.push(b81add(p,n,0.04));}b81Tube(M,pf,0.024,chr,'chrome',10);b81Tube(M,pr,0.024,chr,'chrome',10);}});
  if(!race)b81Plate(M,nF,-0.22,0.22,gy-gh-0.1,gy-gh-0.04,{num:0});
  // капот: швы, воздухозаборник или гребень, решётки
  [-1,1].forEach(sd=>b81Rib(M,t=>top(sd*hw*0.62,zWb+0.06+(z1-0.24-zWb)*t),0,1,12,0.005,0.002,blk,'matte'));b81Rib(M,t=>top(-hw*0.62+hw*1.24*t,z1-0.18),0,1,12,0.005,0.006,blk,'matte');b81Rib(M,t=>top(-hw*0.62+hw*1.24*t,zWb+0.06),0,1,10,0.005,0.002,blk,'matte');
  if(C.scoop)b81Patch(M,top,-0.15,0.15,zF-0.2,zF-0.12,5,2,0.02,'#0c0c0d','matte');if(C.naca)[-1,1].forEach(sd=>b81Patch(M,(u,v)=>top(sd*0.28+(u-0.5)*0.13*(0.35+0.65*v),zF-0.25-0.24*v),0,1,0,1,4,5,0.005,'#0c0c0d','matte'));
  if(!C.naca&&!C.scoop&&y<1968)[-1,1].forEach(sd=>b81Patch(M,top,Math.min(sd*0.3,sd*0.46),Math.max(sd*0.3,sd*0.46),zWb+0.14,zWb+0.22,3,1,0.004,'#17181a','matte'));
  // боковина: дверь, ручка, жабры за передним колесом, порог, зеркало, заливная горловина
  const zd0=zWb-0.03,zd1=zWb-(long?1.42:1.18);[-1,1].forEach(sd=>{const s=(z,yy)=>Sh.side(z,yy,sd),bt=z=>Sh.sec(z,0.53)[1]-0.004;
    [zd0,zd1].forEach(zz=>b81Rib(M,t=>s(zz,0.27+t*(bt(zz)-0.27)),0,1,10,0.006,0.002,blk,'matte'));b81Rib(M,t=>s(zd1+(zd0-zd1)*t,0.27),0,1,10,0.006,0.002,blk,'matte');
    b81Patch(M,s,zd1+0.06,zd1+0.19,belt-0.115,belt-0.09,3,1,0.008,chr,'chrome');
    for(let k=0;k<(C.gills||0);k++){const z=zF-r-0.13-k*0.06;b81Rib(M,t=>s(z-0.05*t,0.44+(belt-0.62)*0+0.17*t),0,1,4,0.026,0.004,'#0c0c0d','matte');}
    b81Rib(M,t=>s(zR+r+0.1+(wb-2*r-0.2)*t,0.225),0,1,12,0.03,0.003,race?col:chr,race?'paint':'chrome',{h:0.004});
    const [mp]=s(zWb-0.14,belt-0.06),hp=[mp[0]+sd*0.06,mp[1]+0.1,mp[2]];b81Tube(M,[mp,hp],0.008,chr,'chrome');b81Rev(M,hp,[0,0,1],[[0.001,0.03],[0.035,0.018],[0.045,-0.01],[0.04,-0.02],[0.001,-0.02]],14,race?col:chr,race?'paint':'chrome');});
  // корма: швы крышки, фонари парой в задней кромке, номер, патрубки
  if(notch)b81Rib(M,t=>top(-hw*0.6+hw*1.2*t,zRb-0.05),0,1,10,0.005,0.002,blk,'matte');b81Rib(M,t=>tF(-hw*0.62+hw*1.24*t,tailY-0.11),0,1,10,0.005,0.002,blk,'matte');
  const fy0=tailY-0.17;if(C.pan||long)b81Patch(M,tF,-hw*0.84,hw*0.84,fy0-0.07,fy0+0.07,12,2,0.003,long?'#17181a':chr,long?'matte':'chrome');
  [-1,1].forEach(sd=>{MTAG.l=1;const rev=(x,q,c)=>{const [p,n]=tF(sd*x,fy0);MTAG.l=0;b81Rev(M,p,n,[[q*1.2,-0.01],[q*1.2,0.01],[q,0.014]],16,chr,'chrome');MTAG.l=1;b81Rev(M,p,n,[[q,0.012],[q*0.8,0.024],[0.001,0.028]],16,c,'lens');};
    if(C.tl==='round')rev(hw*0.7,0.056,'#b3140c');else if(C.tl==='round2'){rev(hw*0.77,0.05,'#b3140c');rev(hw*0.58,0.05,'#b3140c');}
    else if(C.tl==='small'){const x=hw*0.8;b81Patch(M,(u,v)=>tF(sd*x+u,fy0+0.03+v),-0.028,0.028,-0.07,0.07,3,4,0.008,'#b3140c','lens',{l:1});}
    else b81Patch(M,tF,sd>0?hw*0.42:-hw*0.82,sd>0?hw*0.82:-hw*0.42,fy0-0.035,fy0+0.035,6,2,0.008,'#b3140c','lens',{l:1});
    MTAG.l=0;M.lamps.push([sd*hw*0.7,fy0,z0-0.02]);[0.3,0.38].forEach(x=>b81Rev(M,[sd*x,0.29,z0+0.3],[0,-0.03,-1],[[0.022,0],[0.026,0.27],[0.02,0.275],[0,0.2]],12,'#c8ccd0','chrome'));});
  if(!race)b81Plate(M,tF,-0.22,0.22,fy0-0.09,fy0+0.0,{num:0});if(C.lip){const zl=z0+0.07;b81Rib(M,t=>{const x=-hw*0.74+hw*1.48*t,[p]=top(x,zl);return [[p[0],p[1]+0.018,p[2]-0.01],[0,0.4,-0.9]];},0,1,14,0.06,0.004,col,'paint',{h:0.006});}
  // салон
  const fy=0.21,dd=zWb-0.32;mFace(M,[[-0.56,fy,-0.92+dz],[0.56,fy,-0.92+dz],[0.56,fy,zWb+0.1],[-0.56,fy,zWb+0.1]],'#1c1b1a','cloth',[0,fy-1,0]);
  b81Dash50(M,X,{x:sx,zf:dd,ytop:belt-0.05,ybot:0.52,hw:hw*0.76,col:'#1e1f21',trim:'#6b4a33'});const sc=race?'#25272b':'#7a5638';
  [-1,1].forEach(sd=>{s80Bucket(M,sd*sx,fy,-0.16+dz,0.21,0.56,sc);if(C.seats===4)s80Bucket(M,sd*0.3,fy+0.04,-0.88+dz,0.2,0.5,sc);});
  b81Steer(M,sx,0.72,dd-0.05,0.185,0.5,y<1968?1962:1973);b81Column(M,{x:sx,y:0.7,z:dd,era:1962,fy,zp:dd+0.3});b81Inside(M,{x:sx,fy,zDash:dd,zHead:-0.2+dz,yHead:H-0.03,visor:'#2a2a2c',mini:1});
  b81Tube(M,[[0,0.36,-0.02+dz],[0,0.56,0.02+dz]],0.008,chr,'chrome',6);mSphere(M,0,0.575,0.022+dz,0.022,'#141414','leather');
  if(race)[-1,1].forEach(sd=>{const [p,nn]=Sh.side(-0.1+dz,0.52,sd);X.plate([p[0]+nn[0]*0.006,p[1],p[2]],nn,[0,0,sd],0.32,0.32,true);});
  if(race){const [p,nn]=top(0,zF-0.05);X.plate([p[0],p[1]+0.012,p[2]],nn,[-1,0,0],0.34,0.34,true);}
  b81Sit(X,sx,fy,-0.36+dz,dd-0.04,0.72,0.88,0.24,{zF:dd+0.2,yF:fy,c:'#2a2e36'});M.eye=[sx,H-0.19,-0.32+dz];M.eyeDown=0.42;M.exh=[[0.34,0.27,z0]];return {len:[z0,z1],track:t*2};};

(function(){const k0=body81Kind;body81Kind=function(S){if(S&&S.lg&&GT82[S.lg]&&typeof S.y==='number'&&S.y>=1950&&S.y<1990)return 'gt60';return k0(S);};})();
