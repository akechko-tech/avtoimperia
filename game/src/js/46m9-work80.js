/* ===== 0.81 · 3D (81.6), партия 6: грузовики, фургоны и автобусы с 1960 года («work80») =====
   Продолжение work25 (46m6-work25.js, до 1959 года): те же кузова b6, b7, b8, b12–b21, b38, b40, b43, b44 после 1959 года, плюс
   фургон с несущим кузовом b88, магистральные тягачи b86 и b87 и «грузовик 1947–1964» (workKind80 = 'truck48': b92 и прочие).
   У work25 приоритет: его выбор стоит раньше (файл идёт раньше по алфавиту), поэтому до 1959 года b7, b8 и другие остаются у него.
   Облик по десятилетиям — общими чертами, без копий моделей и эмблем:
     1960-е  — капотная кабина (ровный капот, горизонтальная решётка, круглые фары, хромовые бамперы) у лёгких и средних,
               бескапотная кабина над мотором у тяжёлых; автобусы и фургоны «вагонной» компоновки, плоское лобовое стекло;
     1970–89 — квадратные кабины: прямые рёбра, вертикальный нос, чёрная сетчатая решётка, прямоугольные фары, чёрные бамперы,
               большие зеркала, у тягача — спальная кабина и обтекатель на крыше;
     1990-е  — обтекаемые кабины: скруглённый нос и крыша, сильно наклонённое лобовое стекло, фары-«крылья» вокруг угла, бамперы в цвет кузова.
   Кабина и корпус — b81Shell + b81House (гладкая поверхность, прозрачные стёкла), салон и щиток эпохи (b81Dash70 с 1970-х), руль, водитель,
   вид «За рулём» изнутри. Грузовые части (платформа, цистерна, самосвал, пожарный, полуприцеп, пикап, школьный автобус) — из work25:
   на время сборки подменяем w25Conv и w25Cab нашими (капотная кабина w46Conv, кабина над мотором и вагонная — w46Box, салон — w46Cab).
   У легенды (S.lg): черты из legendTraits и разброс b81Var — решётка, фары, бампер, высота и посадка кабины, лобовое стекло, крыша, стойки, зеркала, фонари. */

const W46_B=['b6','b7','b8','b12','b13','b14','b16','b17','b18','b19','b20','b21','b38','b40','b43','b44'];
B81_PICK.push(S=>{if(!S||typeof S.y!=='number'||!S.b)return '';const st=S.style||'';if(st!=='van'&&st!=='truck'&&st!=='bus')return '';
  if(S.b==='b86'||S.b==='b87'||S.b==='b88'||S.b==='b93'||S.b==='b94')return 'work80';   // b93, b94 — грузовики 0.82 на 2 и 7 т (03m4-truck82.js)
  if(W46_B.indexOf(S.b)>=0&&S.y>=1960)return 'work80';
  if(typeof workKind80==='function'&&workKind80(S)==='truck48')return 'work80';   // «грузовик 1947–1964» прежнего строителя; b7 и b8 до 1959 года выбирает work25 раньше
  return '';});

// параметры десятилетия: n — квадратность сечения, rake — наклон лобового (вынос вперёд на пояс), hoodK — длина капота, drop — спад капота у носа,
// hw1/hw2 — ширина капота у кабины и у носа (вычитается из ширины кабины), nk — нос, tum — завал боков, ru и rc — скругление крыши
const W46P=[{n:4,rake:0.27,hoodK:1,drop:0.1,dn:0,hw1:0.02,hw2:0.08,nk:0.5,ed:0.12,tum:0.88,ru:3,rc:0.2},
  {n:6.5,rake:0.17,hoodK:0.94,drop:0.03,dn:0,hw1:0.01,hw2:0.03,nk:0.95,ed:0.03,tum:0.93,ru:4.6,rc:0.1},
  {n:3,rake:0.44,hoodK:0.8,drop:0.28,dn:0.06,hw1:0.04,hw2:0.14,nk:0.45,ed:0.14,tum:0.84,ru:2.3,rc:0.34}];
const w46lum=c=>{const n=parseInt((c||'#808080').slice(1),16);return (0.3*(n>>16)+0.59*(n>>8&255)+0.11*(n&255))/255;};

// простой уровень: подкладка «изнутри» у листов крыши и стоек снаружи не видна — убираем
function w46Strip(M,i0){if(MLOD)return;const c=MATS.cloth;for(let i=M.F.length-1;i>=i0;i--)if(M.F[i].mat===c)M.F.splice(i,1);}
function w46Cfg(S){const y=S.y||1965,dec=y<1970?0:y<1990?1:2,b=S.b,bb=b==='b86'||b==='b87'?'b13':b==='b88'?'b44':b==='b93'?'b7':b==='b94'?'b8':b;
  const C=w25Cfg(Object.assign({},S,{b:bb,y:Math.max(y,1950)}));const V=S.nv?null:b81Var(S);
  C.dec=dec;C.b=b;C.era=2;C.V=V;C.hood*=W46P[dec].hoodK;
  if(b==='b86'||b==='b87'){C.k='semi';C.cl='heavy';C.wb=3.4;}
  if(b==='b88'){C.k='cab';C.cl='van';}
  const cab=b==='b86'||b==='b87'||((b==='b12'||b==='b13'||b==='b17'||b==='b20'||b==='b21')&&dec>0)||(b==='b8'&&dec===2)||b==='b93'||(b==='b94'&&dec>0);
  C.cabo=cab&&C.k!=='pick'&&C.k!=='bus'&&C.k!=='van'&&C.k!=='cab';
  C.sleep=b==='b87'||(C.cl==='heavy'&&y>=1978&&(b==='b86'||b==='b13'))||(b==='b13'&&dec===2);
  return C;}

/* ---------- перёд: решётка, фары, бампер (общее для капотной и бескапотной кабины и коробов) ---------- */
function w46Rect(X,f,x0,x1,y0,y1,frame,lens,l){const M=X.M,hi=X.hi;if(hi)b81Patch(M,f,x0-0.012,x1+0.012,y0-0.012,y1+0.012,2,1,0.004,frame,'matte');b81Patch(M,f,x0,x1,y0,y1,hi?3:1,1,0.008,lens,'lens',{l});}
function w46Front(X,C,o){const {M,hi,col}=X,{nose,x0,yb,yt,yl,yBmp}=o,dec=C.dec,V=C.V,T=V?V.T:{},chrome='#d6dadf';
  const gk=T.g==='tall'?'vbars':T.g==='wide'?'bars':T.g==='mesh'?'mesh':T.g==='slot'||T.g==='none'?'slot':V?V.pick(60,dec===0?['bars','bars','vbars','mesh']:dec===1?['mesh','bars','slot','vbars']:['slot','mesh','slot','bars']):dec===0?'bars':dec===1?'mesh':'slot';
  const lk=T.l==='2round'?'round':T.l==='2rect'?'rect':T.l==='4round'?'dual':V?V.pick(63,dec===0?['round','round','dual','rect']:dec===1?['rect','rect','round','dual']:['wide','wide','rect','dual']):dec===0?'round':dec===1?'rect':'wide';
  const bk=T.bu==='plastic'?'black':T.bu==='integrated'||T.bu==='body'?'body':V?V.pick(64,dec===0?['chrome','chrome','black']:dec===1?['black','black','chrome','body']:['body','body','black']):dec===0?'chrome':dec===1?'black':'body';
  let gx=x0*(V?V.span(61,0.6,0.9):dec===2?0.78:0.82);if(lk!=='wide')gx=Math.min(gx,x0-0.3);else gx=Math.min(gx,x0-0.34);gx=Math.max(gx,0.22);
  b81Patch(M,nose,-gx,gx,yb,yt,hi?8:2,hi?3:1,0.004,'#141516','matte');
  if(gk==='bars'){const nb=V?V.pick(62,[2,3,4,5]):3;for(let k=0;k<nb;k++){const yy=yb+(yt-yb)*(k+0.5)/nb;b81Rib(M,tt=>nose(-gx+2*gx*tt,yy),0,1,hi?12:3,0.034,0.012,chrome,'chrome',{h:0.016});}}
  else if(gk==='vbars'){if(hi){for(let k=0;k<=9;k++){const x=-gx*0.95+1.9*gx*k/9;b81Rib(M,tt=>nose(x,yb+0.02+(yt-yb-0.04)*tt),0,1,5,0.018,0.008,chrome,'chrome',{h:0.008});}}else b81Rib(M,tt=>nose(-gx+2*gx*tt,(yb+yt)/2),0,1,3,0.04,0.01,chrome,'chrome');}
  else if(gk==='mesh'){if(hi){[0.25,0.5,0.75].forEach(f=>b81Rib(M,tt=>nose(-gx+2*gx*tt,yb+(yt-yb)*f),0,1,12,0.012,0.006,'#454950','paint'));for(let k=1;k<10;k++){const x=-gx+2*gx*k/10;b81Rib(M,tt=>nose(x,yb+(yt-yb)*tt),0,1,4,0.008,0.005,'#454950','paint');}}}
  else{b81Rib(M,tt=>nose(-gx+2*gx*tt,yt-0.05),0,1,hi?12:3,0.045,0.01,shade(col,-0.25),'paint',{h:0.01});if(hi)[0.3,0.55].forEach(f=>b81Rib(M,tt=>nose(-gx+2*gx*tt,yb+(yt-yb)*f),0,1,12,0.02,0.008,'#2a2b2e','paint',{h:0.006}));}
  if(hi&&dec<2&&gk!=='slot'){const fc=dec===0?chrome:'#1a1a1c',fm=dec===0?'chrome':'paint';[-1,1].forEach(sd=>b81Rib(M,tt=>nose(sd*gx,yb+(yt-yb)*tt),0,1,5,0.03,0.01,fc,fm,{h:0.012}));[yb,yt].forEach(yy=>b81Rib(M,tt=>nose(-gx+2*gx*tt,yy),0,1,12,0.03,0.01,fc,fm,{h:0.012}));}
  // фары и подфарники
  const xL=Math.min(x0-0.1,gx+0.22);
  [-1,1].forEach(sd=>{
    if(lk==='round'){const [p,n]=nose(sd*xL,yl);w25Head(X.M,p,n,col,0.085);}
    else if(lk==='dual'){[0.07,-0.07].forEach(dy=>{const [p,n]=nose(sd*xL,yl+dy);w25Head(X.M,p,n,col,0.058);});}
    else if(lk==='rect')w46Rect(X,nose,sd>0?xL-0.12:-xL-0.12+0.0,sd>0?xL+0.12:-xL+0.12,yl-0.06,yl+0.06,'#1a1a1c','#f2ecd8',2);
    else{const xa=Math.min(x0-0.04,gx+0.34);w46Rect(X,nose,sd>0?gx+0.05:-xa,sd>0?xa:-gx-0.05,yl-0.05,yl+0.05,'#1a1a1c','#f2ecd8',2);}
    if(hi){const [q,m2]=nose(sd*(lk==='wide'?Math.min(x0-0.06,gx+0.3):xL),yl-(lk==='wide'?0.11:0.15));w25Park(M,q,m2,0.03);}});
  // бампер
  const bz=x=>nose(w25c(x,-x0+0.1,x0-0.1),yBmp)[0][2];
  if(!hi){const z=bz(0);mBox(M,-x0-0.04,yBmp-0.06,z-0.01,x0+0.04,yBmp+0.06,z+0.12,bk==='chrome'?chrome:bk==='body'?col:'#1a1a1c',bk==='chrome'?'chrome':'paint');return {bk};}
  const ptx=[];for(let k=0;k<=12;k++){const x=-x0-0.08+(2*x0+0.16)*k/12;ptx.push([x,yBmp,bz(x)+0.1-(Math.abs(x)>x0-0.1?(Math.abs(x)-x0+0.1)*1.2:0)]);}
  if(bk==='chrome'){tube2(X.M,ptx,0.04,chrome,'chrome',7);tube2(X.M,ptx.map(q=>[q[0],q[1]-0.06,q[2]-0.01]),0.026,chrome,'chrome',6);}
  else if(bk==='black'){tube2(X.M,ptx,0.06,'#1c1d1f','paint',6);[-1,1].forEach(sd=>mBox(M,sd*(x0*0.55)-0.1,yBmp+0.05,bz(sd*x0*0.55)+0.0,sd*(x0*0.55)+0.1,yBmp+0.065,bz(sd*x0*0.55)+0.14,'#6a6d72','metal'));}
  else{tube2(X.M,ptx,0.065,col,'paint',7);tube2(X.M,ptx.map(q=>[q[0],q[1]-0.1,q[2]-0.03]),0.03,'#2a2b2e','paint',5);}
  return {bk};}

// зеркала на кронштейнах: p — точка у стойки, sd — сторона
function w46Mirror(X,C,p,sd){const {M,hi}=X;if(!hi)return;const big=C.dec>0,h=big?0.34:0.26,w=big?0.1:0.07,c=C.dec===0?'#d6dadf':'#1c1d1f',m=C.dec===0?'chrome':'paint';
  mTube(M,[[p[0],p[1]-0.05,p[2]],[p[0]+sd*0.16,p[1]+0.02,p[2]+0.06],[p[0]+sd*0.26,p[1]+0.05,p[2]+0.06]],0.01,4,c,m);
  mBox(M,p[0]+sd*0.26-w/2*0.5,p[1]-h*0.5+0.05,p[2]+0.05,p[0]+sd*0.26+w/2*0.5+(sd>0?0.02:0),p[1]+h*0.5+0.05,p[2]+0.12,c,m);}
// маркёрные огни на крыше и вертикальная труба
function w46Roof(X,C,G,o){const {M,hi}=X;if(!hi)return;const V=C.V;
  if(o.marks&&(!V||V.r(70)<0.7))[-0.34,0,0.34].forEach(x=>mBox(M,x-0.05,G.roof+0.005,G.zWt-0.2,x+0.05,G.roof+0.05,G.zWt-0.1,'#e8a53a','lens'));
  if(o.fair){const x=G.hwc*0.7,yb=G.roof-0.13,zA=G.zWt-0.05,zB=G.zEnd+0.12,y1=G.roof+o.fair,c=C.roofCol||X.col;
    mFace(X.M,[[-x,yb,zA],[x,yb,zA],[x*0.96,y1,zB],[-x*0.96,y1,zB]],c,'paint',[0,G.roof-1,(zA+zB)/2],true);mFace(M,[[-x*0.96,yb,zB],[x*0.96,yb,zB],[x*0.96,y1,zB],[-x*0.96,y1,zB]],c,'paint',[0,G.roof,zB+1],true);
    [-1,1].forEach(sd=>mFace(M,[[sd*x,yb,zA],[sd*x*0.96,yb,zB],[sd*x*0.96,y1,zB]],c,'paint',[0,G.roof+0.1,(zA+zB)/2],true));}
  if(o.stack)mTube(M,[[G.hwc+0.05,G.yf+0.1,G.zEnd-0.1],[G.hwc+0.05,G.roof+0.35,G.zEnd-0.1]],0.045,6,'#c9ccd1','chrome');}

/* ---------- капотная кабина (аналог w25Conv для 1960+): корпус капота и кабины, стёкла, перёд ---------- */
function w46Conv(X,C){const {M,S,K,hi,col}=X,dec=C.dec,P=W46P[dec],V=C.V,r=C.r,t=C.t,wb=C.wb,zF=wb/2,zR=-wb/2,long=C.k==='van'||C.k==='bus',pick=C.k==='pick',vs=(i,a,b,d)=>V?V.span(i,a,b):d;
  X.setWt('disc');const yf=r+0.16;
  w25Chassis(X,wb,t,r,C.tw,{dual:C.dual,solid:false,yf,fw:0.42,zEng0:zF-0.9,zEng1:zF});
  const zc=zF-(pick?0.34:0.42),Lc=C.Lc,zCb=zc-Lc,zN=zc+C.hood,zEnd=long?C.zRear:zCb;
  const belt=C.belt,roof=C.roof,hwc=C.hwc,sL=0.4,n=P.n,s0=0.62,aS=(s0-sL)/(1-sL)*Math.PI/2,fS=Math.pow(Math.sin(aS),2/n),xS=Math.pow(Math.cos(aS),2/n);
  const Hc=hwc/xS,ymC=belt-0.4,ytC=ymC+0.4/fS,hwh=hwc-P.hw1,hwn=hwc-P.hw2,Hh0=belt-0.02,Hh1=Hh0-P.drop,ymH=Hh0-0.34,ysC=pick?yf-0.1:yf-0.04,ysH=yf-0.14;
  const hwP=[[zEnd,0],[zEnd+0.006,Hc*0.5],[zEnd+0.04,Hc*0.88],[zEnd+0.12,Hc*0.98],[zEnd+0.3,Hc],[zc+0.02,Hc],[zc+0.16,hwh/xS],[zN-0.3,hwh/xS],[zN-0.12,(hwn+0.02)/xS],[zN-0.04,hwn/xS],[zN-0.004,hwn/xS*P.nk],[zN,0]];
  if(long)hwP.splice(1,2,[zEnd+0.004,Hc*0.62],[zEnd+0.03,Hc*0.94]);
  const hw=w25pt(hwP),ym=w25pt([[zEnd,ymC],[zc,ymC],[zc+0.18,ymH],[zN,ymH]]),yt=w25pt([[zEnd,ytC],[zc,ytC],[zc+0.04,Hh0+0.02],[zN-0.2,Hh1+0.02],[zN-0.04,Hh1-0.03-P.dn],[zN,Hh1-P.ed-P.dn*2]]),ys=w25pt([[zEnd,ysC],[zc,ysC],[zc+0.1,ysH],[zN,ysH]]);
  const arch=[[zF,r,r+0.06]].concat(long?[[zR,r,r+0.06]]:[]);
  const zRb=zEnd+0.01,rake=P.rake*(vs(40,0.8,1.25,1)),zWb=zc,zWt=zWb-rake,zRt=zEnd+(long?0.2:0.3),dkc=shade(col,-0.45),lin='#cbbd9a';
  const Sh=b81Shell(M,{z0:zEnd,z1:zN,col,n,tuck:0.05,sL,N:long?12:10,endK0:1.2,endK1:0.6,hw,ys,ym,yt,arches:hi?arch:[],cut:{z0:zEnd,z1:zWb,s:s0},extraZ:hi?[zc+0.12,zc-0.2].concat(C.xz||[]):[],bulk:[],
    inner:hi?{z0:zEnd+0.03,z1:zWb,c:C.inCol||'#5a5a56'}:undefined,floor:{xin:0.5},cls:C.cls});
  const roofC=C.roofCol||(V&&V.r(65)<0.22&&dec>0?(w46lum(col)>0.6?'#2c2e33':'#ecebe4'):col);
  const hi0=M.F.length;
  const Hs=b81House(M,Sh,{s0,zRb,zRt,zWt,zWb,yR:w25pt([[zRb,roof],[zWb,roof]]),tum:C.tum||P.tum,ru:C.ru||P.ru,uS:0.56,rc:C.rc||P.rc,bow:0.012,rear:C.noRearGlass?'small':'notch',zB:C.zB||[],col,roof:roofC,frame:dkc,belt:dkc,beltM:'paint',bpil:C.bpil||col,cpil:C.cpil||roofC,drip:roofC,lin,glass:'#5d7078',frontPow:0.9,cls:C.hcls});if(Hs)b81TailCap(M,Hs,zRb+0.01,col);
  w46Strip(M,hi0);
  const wall=(z,dir,c)=>{const R=[];for(let k=2;k<=10;k++)R.push(Sh.pt(z,s0*k/10,1));for(let k=10;k>=2;k--)R.push(Sh.pt(z,s0*k/10,-1));R.forEach(q=>{q[2]+=dir*0.004;});mFace(M,R,c,'matte',[0,0.7,z-dir]);};
  wall(zWb,-1,'#26211c');if(!long)wall(zEnd+0.02,1,'#2a241d');
  if(hi)arch.forEach(a=>b81ArchLip(M,Sh,a,dec===0?'#141518':shade(col,-0.15),0.014,{out:0.007}));
  // перёд
  const nose=(x,yy)=>Sh.end(x,yy,true),yG0=Hh1-0.12-0.32-P.dn,yG1=Hh1-0.05-P.dn*0.5;
  w46Front(X,C,{nose,x0:hwn,yb:yG0,yt:yG1,yl:dec===0?yG1+0.03:dec===1?(yG0+yG1)/2:yG1-0.02,yBmp:yf-0.02});
  if(hi){const sl=!V||V.r(66)<0.6;
    b81Rib(M,tt=>Sh.top(0,zc+0.05+(zN-zc-0.12)*tt),0,1,8,0.014,0.004,dec===0?'#d3d7dc':shade(col,-0.2),dec===0?'chrome':'paint',{h:0.008});
    if(dec===1)[-1,1].forEach(sd=>b81Rib(M,tt=>Sh.top(sd*(hwn-0.12),zc+0.2+(zN-zc-0.35)*tt),0,1,8,0.008,0.003,'#1c2430','matte'));
    if(!pick&&(dec>0||!sl))[-1,1].forEach(sd=>mBox(M,sd*(hwc-0.03)-0.12*(sd>0?0:1),yf-0.06,zCb+0.2,sd*(hwc-0.03)+0.12*(sd>0?1:0),yf-0.03,zc-0.2,'#2a2a2c','paint'));}
  // стекла: рамки (1960-е — хром), щётки, зеркала, трубы
  if(Hs&&hi&&dec===0)b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.56,rear:'notch'},{col:'#d6dadf',mat:'chrome',r:0.007});
  if(Hs&&hi)b81Wipers(M,Hs,zWb-rake*0.3,'#2a2b2e');
  [-1,1].forEach(sd=>{const [mp]=Sh.side(zWb-0.1,belt+0.02,sd);w46Mirror(X,C,mp,sd);});
  const G={Sh,Hs,zc,zCb,zN,zF,zR,zEnd,yf,r,t,belt,roof,hwc,Hh0,Hh1,hw,nose,rake,zWb,zWt,zRb,zRt,fl:yf+(pick?0.0:0.15),era:2,dec,trk:false};
  w46Extras(X,C,G,{sy:yf+0.35});
  if(!pick&&!long&&C.cl!=='light'&&(C.cl==='heavy'||(V&&V.r(67)<0.35)))w46Roof(X,C,G,{stack:dec<2});
  if(!long)w46Roof(X,C,G,{marks:dec>0&&C.cl!=='pick'&&!pick});
  return G;}

// общие черты легенды: козырёк над лобовым стеклом, цветная полоса по борту
function w46Extras(X,C,G,o){const {M,hi,col}=X,V=C.V;if(!V||o.noVisor===undefined&&false)return;
  if(V.r(71)<0.5&&G.zWt!==undefined)mBox(M,-G.hwc*0.92,G.roof-0.07,G.zWt-0.02,G.hwc*0.92,G.roof-0.02,G.zWt+0.2,shade(col,-0.35),'paint');
  if(hi&&V.r(72)<0.5)[-1,1].forEach(sd=>b81Rib(M,tt=>G.Sh.side(G.zEnd+0.2+(G.zWb-G.zEnd-0.5)*tt,o.sy,sd),0,1,16,0.06,0.005,V.r(73)<0.5?'#e8e4d8':shade(col,-0.4),'paint',{h:0.003}));}

/* ---------- кабина над мотором и вагонный короб (грузовик, фургон, микроавтобус, автобус) ---------- */
function w46Box(X,C,T){const {M,S,K,hi,col}=X,dec=C.dec,P=W46P[dec],V=C.V,vs=(i,a,b,d)=>V?V.span(i,a,b):d,bus=T==='bus',mini=T==='mini',van=T==='van',trk=T==='truck';
  const r=C.r,tw=C.tw,t=C.t,wb=bus?Math.max(C.wb,5.0):C.wb,zF=wb/2,zR=-wb/2,yf=r+0.16,lt=C.cl==='light';
  X.setWt('disc');w25Chassis(X,wb,t,r,tw,{dual:C.dual,yf,fw:0.42,zEng0:trk?zF-0.9:zR,zEng1:zF});
  let zN,zEnd,belt,roof,hwc,ysv,fl;
  if(trk){zN=zF+0.5;zEnd=zN-(C.sleep?2.45:lt?1.55:1.82);ysv=lt?0.78:0.92;belt=ysv+(lt?0.7:0.78);roof=belt+(C.sleep?1.3:lt?1.0:1.1);hwc=lt?0.92:1.07;fl=ysv+0.26;}
  else if(bus){zN=zF+0.98;zEnd=zR-2.1;ysv=0.3;belt=1.44;roof=2.72;hwc=1.04;fl=0.62;}
  else if(mini){zN=zF+0.6;zEnd=zR-0.85;ysv=0.3;belt=1.06;roof=1.98;hwc=0.82;fl=0.55;}
  else{zN=zF+0.66;zEnd=C.zRear!==undefined?C.zRear:zR-0.95;ysv=0.3;belt=1.18;roof=C.b==='b88'?2.36:2.16;hwc=C.b==='b88'?0.9:0.85;fl=0.62;}
  zN+=vs(30,-0.04,0.08,0);roof+=vs(31,-0.14,0.2,0);belt+=vs(32,-0.04,0.05,0);hwc+=vs(33,-0.05,0.06,0);
  const rake=P.rake*(trk?1:bus?0.75:0.85)*vs(40,0.8,1.25,1),zWb=zN-(bus?0.12:0.14),zWt=zWb-rake;
  const sL=0.4,n=P.n,s0=0.62,aS=(s0-sL)/(1-sL)*Math.PI/2,fS=Math.pow(Math.sin(aS),2/n),xS=Math.pow(Math.cos(aS),2/n),H=hwc/xS,ymC=belt-0.42,ytC=ymC+0.42/fS;
  const f0=dec===0?[0.34,0.12,0.03,0.004]:dec===1?[0.12,0.04,0.012,0.004]:[0.42,0.18,0.07,0.012];
  const hw=w25pt([[zEnd,0],[zEnd+0.005,H*0.55],[zEnd+0.04,H*0.9],[zEnd+0.16,H],[zN-f0[0],H],[zN-f0[1],H*0.97],[zN-f0[2],H*0.88],[zN-f0[3],H*(dec===2?0.5:0.6)],[zN,0]]);
  const ys=w25pt([[zEnd,ysv+0.06],[zEnd+0.2,ysv],[zN-0.1,ysv],[zN,ysv+0.04]]),ym=w25pt([[zEnd,ymC],[zN,ymC]]),yt=w25pt([[zEnd,ytC-0.04],[zWb,ytC],[zN-0.15,ytC-0.02],[zN-0.04,ytC-0.1],[zN,ytC-(dec===2?0.3:dec===1?0.1:0.24)]]);
  const lum=w46lum(col),two=V?V.r(65)<0.3:false,roofC=mini?shade(col,0.55):bus?(dec===0?'#e2ddd0':shade(col,0.3)):two?(lum>0.6?'#2c2e33':'#ecebe4'):trk?col:van?shade(col,-0.1):col,dk=shade(col,-0.4);
  const zB=[];if(hi&&(bus||mini)){const pn=bus?1.0:0.94;for(let z=zWb-1.42-(bus?0.2:0);z>zEnd+0.7;z-=pn)zB.push(z);}
  const zCab=zWb-(trk?(C.sleep?1.0:1.3):1.4);
  const hcls=van?(zc,uc)=>zc<zCab?w25Paint(uc>0.56?roofC:col):null:trk?(zc,uc)=>zc<zCab&&uc<0.56?w25Paint(col):null:mini?(zc,uc)=>zc<zWb-1.6&&zc>zWb-2.3&&uc<0.56?w25Paint(col):null:null;
  const arch=[[zF,r,r+0.07]].concat(trk?[]:[[zR,r,r+0.07]]);
  const Sh=b81Shell(M,{z0:zEnd,z1:zN,col,n,tuck:0.05,sL,N:bus?14:trk?10:10,endK0:1.2,endK1:1.4,hw,ys,ym,yt,arches:hi?arch:[],cut:{z0:zEnd,z1:zWb,s:s0},extraZ:hi?[zWb-0.2]:[],bulk:[],inner:hi?{z0:zEnd+0.03,z1:zWb,c:'#5a5a56'}:undefined,floor:{xin:0.6}});
  const hi0=M.F.length;
  const Hs=b81House(M,Sh,{s0,zRb:zEnd+0.01,zRt:zEnd+(bus?0.3:0.24),zWt,zWb,yR:w25pt([[zEnd,roof],[zWb,roof]]),tum:(bus?0.97:0.9)+(dec===1?0.03:dec===2?-0.04:0),ru:(bus?3.2:2.5)+(dec===1?1.6:dec===2?-0.3:0),uS:0.58,rc:(bus?0.2:mini?0.3:0.2)*(dec===1?0.5:dec===2?1.5:1),bow:0.01,
    rear:van||trk?'small':'notch',zB,col,roof:roofC,frame:dec===0?dk:'#1c1d1f',belt:dec===0&&!van?dk:col,beltM:'paint',bpil:col,cpil:roofC,drip:roofC,lin:'#c4bba4',glass:dec===2?'#4f6f72':'#5d7078',frontPow:0.85,cls:hcls});
  if(!trk)b81TailCap(M,Hs,zEnd+0.012,col);
  w46Strip(M,hi0);
  arch.forEach(a=>b81ArchLip(M,Sh,a,'#141518',0.014,{out:0.007}));
  if(hi)b81Wipers(M,Hs,zWb-rake*0.3,'#2a2b2e');
  if(hi&&dec===0)b81Frames(M,Hs,{zRb:zEnd+0.01,zRt:zEnd+(bus?0.3:0.24),zWt,zWb,uS:0.58,rear:'notch'},{col:'#d6dadf',mat:'chrome',r:0.007});
  // двери, пояс, молдинги
  const nose=(x,yy)=>Sh.end(x,yy,true),tail=(x,yy)=>Sh.end(x,yy,false),lc=shade(col,lum>0.5?-0.28:0.22);
  [-1,1].forEach(sd=>{const f=(z,v)=>Sh.side(z,v,sd),za=zEnd+0.12,zb=zWb-0.1;
    if(hi){const fy=trk?ysv+0.06:ysv+0.14;
      if(!trk)b81Rib(M,tt=>f(za+(zb-za)*tt,belt-0.03),0,1,16,0.04,0.004,dec===0?'#d6dadf':lc,dec===0?'chrome':'paint',{h:0.004});
      if(van&&dec===0){const nr=Math.round((zb-za)/0.21);for(let k=0;k<=nr;k++){const z=za+(zb-za)*k/nr;b81Rib(M,tt=>f(z,ys(z)+0.14+(belt-0.1-ys(z)-0.14)*tt),0,1,3,0.036,0.004,shade(col,-0.1),'paint',{h:0.012});}}
      if(van&&dec>0){[0.35,0.62].forEach(v=>b81Rib(M,tt=>{const z=za+(zb-za)*tt;return f(z,w25ay(Sh,z,v));},0,1,20,0.03,0.004,lc,'paint',{h:0.006}));}
      if(bus)w25Door(X,Sh,sd,zWb-0.1,zWb-0.82,fy,belt-0.05,col,{hz:0.1,hy:0.1}),w25Door(X,Sh,sd,zWb-1.0,zWb-1.7,fy,belt-0.05,col,{hz:0.1,hy:0.1});
      else{w25Door(X,Sh,sd,zWb-0.12,zWb-1.0,fy,belt-0.05,col,{hz:0.1,hy:0.1});if(!trk)w25Door(X,Sh,sd,zWb-1.1,zWb-1.9,fy,belt-0.05,col,{hz:0.1,hy:0.1});}
      if(trk){[ysv-0.02,ysv+0.3].forEach((yy,i)=>mBox(M,sd*(hwc-0.04)-0.15*(sd>0?0:1)-(sd>0?0:0.04),yy-0.025,zWb-0.95+i*0.04,sd*(hwc-0.04)+0.15*(sd>0?1:0)+(sd>0?0.04:0),yy+0.005,zWb-0.25,'#2a2b2e','metal'));}
      if(van){const fh=(z,u)=>Hs.at(z,u,sd),zm=(za+zCab)/2,b=C.b;
        if(b==='b18')w10Cross(X,fh,zm,0.3,0.2);else if(b==='b19')b81Rib(M,tt=>f(za+(zb-za)*tt,belt-0.13),0,1,14,0.03,0.005,'#c9a24a','metal',{h:0.003});else w10Sign(X,fh,zm-0.5,zm+0.5,0.1,0.4,lum>0.5?'#2a2a30':'#e8dcb4',lum>0.5?'#d8c070':'#2a1c10',lum>0.5?'#e8dcb4':'#2a1c10',17+sd,2);}}
    const [mp]=Sh.side(zWb-0.1,belt+0.02,sd);w46Mirror(X,C,mp,sd);});
  // перёд
  const yG0=trk?ysv+0.18:ysv+0.1,yG1=belt-0.1;
  w46Front(X,C,{nose,x0:hwc*(dec===2?0.9:0.97),yb:yG0,yt:yG1,yl:trk?yG0+(yG1-yG0)*0.5:belt-0.34,yBmp:ysv+(trk?0.12:0.06)});
  if(hi||S.num)b81Plate(M,nose,-0.22,0.22,yG0-0.02,yG0+0.14,{num:S.num});
  // зад короба
  if(!trk){
    [-1,1].forEach(sd=>{MTAG.l=1;const y0=ysv+0.5,y1=y0+(dec===0?0.14:dec===1?0.3:0.12);b81Patch(M,tail,sd>0?0.5:-0.68,sd>0?0.68:-0.5,y0,y1,2,2,0.006,'#b3140c','lens',{l:1});MTAG.l=0;M.lamps.push([sd*0.58,(y0+y1)/2,zEnd-0.02]);});
    if(hi||S.num)b81Plate(M,tail,-0.22,0.22,ysv+0.2,ysv+0.36,{num:S.num});
    if(hi){b81Rib(M,tt=>tail(0,ysv+0.15+(belt+0.5)*tt),0,1,8,0.01,0.004,'#0b0b0d','matte');
      const zq=tail(0,ysv+0.05)[0][2];tube2(M,[[-0.8,ysv+0.0,zq-0.04],[-0.7,ysv+0.0,zq-0.12],[0.7,ysv+0.0,zq-0.12],[0.8,ysv+0.0,zq-0.04]],0.035,dec===0?'#d6dadf':dec===1?'#1c1d1f':col,dec===0?'chrome':'paint',6);}
    if(bus&&hi)for(let k=0;k<5;k++)b81Patch(M,tail,-0.6,0.6,0.9+k*0.05,0.925+k*0.05,6,1,0.004,'#101011','matte');}
  const G={Sh,Hs,zc:zWb,zCb:zEnd,zN,zF,zR,zEnd,yf,r,t,belt,roof,hwc,Hh0:belt,Hh1:belt,hw,nose,rake,zWb,zWt,zRb:zEnd+0.01,zRt:zEnd+0.24,fl,era:2,dec,trk,type:T};w46Extras(X,C,G,{sy:ysv+(trk?0.45:0.45)});
  if(trk){G.roofCol=roofC;w46Roof(X,C,G,{marks:dec>0,fair:C.sleep?(dec===2?0.55:0.42):(dec===2&&C.cl!=='light'?0.3:0),stack:dec<2&&!lt&&(!V||V.r(67)<0.7)});}
  else{ // пол и сиденья пассажиров
    mFace(M,[[-hwc*0.9,fl,zEnd+0.05],[hwc*0.9,fl,zEnd+0.05],[hwc*0.9,fl,zWb-0.05],[-hwc*0.9,fl,zWb-0.05]],van?'#6a5a40':bus?'#4a3626':'#3a3028',van?'wood':bus?'wood':'cloth',[0,fl-1,0]);
    const zCbD=zWb-1.5;if(bus)w25Seats(X,zCbD-0.3,zEnd+0.5,fl,hwc*0.92,dec===0?'#4a6a5a':'#4a5a7a',0.78,roof,[zR,zF],r);else if(mini)w25Seats(X,zCbD,zEnd+0.35,fl,hwc*0.92,'#7a5a3a',0.85,roof,[zR],r);
    G.zCb=zCbD;}
  return G;}

// щиток 1970–1990-х для грузовых кабин: мягкая накладка, козырёк с двумя большими приборами, воздуховоды, блок радио и ряд клавиш, рычаг
function w46Dash(X,o){const {M,hi}=X,{x,zf,ytop,ybot,hw,fy,dec}=o,dk=dec===2?'#1c1d20':'#141416',N=[0,0.25,-1];
  mRBox(M,-hw,ybot,zf,hw,ytop-0.02,zf+0.26,0.04,dk,'leather');if(!hi)return;
  mTube(M,[[-hw,ytop-0.03,zf+0.02],[hw,ytop-0.03,zf+0.02]],0.03,6,dk,'leather');
  const cy=ytop-0.06,cz=zf-0.02;mRBox(M,x-0.2,cy-0.08,cz-0.04,x+0.2,cy+0.06,cz+0.02,0.035,dk,'leather');
  [-1,1].forEach(sd=>b81Gauge(M,[x+sd*0.075,cy-0.01,cz-0.042],N,0.056,{val:sd>0?0.4:0.3}));
  [-0.15,0.15].forEach(dx=>b81Gauge(M,[x+dx,cy-0.005,cz-0.03],N,0.022,{val:0.5,ticks:6}));
  [-hw+0.1,0,hw-0.1].forEach(xx=>{mRBox(M,xx-0.05,ytop-0.1,zf-0.012,xx+0.05,ytop-0.05,zf+0.01,0.008,'#232326','matte');});
  mRBox(M,-0.09,ytop-0.2,zf-0.014,0.09,ytop-0.12,zf+0.005,0.006,'#1e1e20','paint');[-0.05,0.05].forEach(dx=>mLathe(M,[dx,ytop-0.16,zf-0.014],'z',[[0.011,0],[0.011,-0.01],[0.001,-0.012]],8,'#9a9da2','chrome'));
  for(let k=0;k<5;k++){const tx=-0.08+k*0.04;mBox(M,tx-0.014,ytop-0.26,zf-0.012,tx+0.014,ytop-0.235,zf+0.003,'#3a3a3e','paint');}
  mTube(M,[[0,fy+0.14,zf-0.34],[0,fy+0.36,zf-0.38]],0.01,5,'#cfd3d8','chrome');mSphere(M,0,fy+0.37,zf-0.38,0.026,dk,'paint');}

/* ---------- салон кабины: пол, сиденья, щиток эпохи, руль, водитель, вид «За рулём» ---------- */
function w46Cab(X,G,o){o=o||{};const {M,S,K,hi,col}=X,{belt,fl,zWb,zCb,dec}=G,pk=!!o.pick,sx=0.27,hw=G.hwc*0.9,yTop=belt-0.04,zf=zWb-(pk?0.02:0.12),steerZ=zf-(pk?0.18:0.22),seatZ=steerZ-(pk?0.3:0.36),seatY=fl+(pk?0.26:0.3),steerY=seatY+(pk?0.4:0.47),tilt=G.trk?1.0:0.78;
  mFace(M,[[-hw,fl,zCb+0.03],[hw,fl,zCb+0.03],[hw,fl,zWb-0.05],[-hw,fl,zWb-0.05]],'#2c2c2e','cloth',[0,fl-1,0]);
  const sc=dec===0?'#5a4a3a':dec===1?'#4a4640':'#3b4048';
  if(dec===0){X.seat(0,seatZ,seatY,hw*0.78,0.42,pk?0.4:0.5,{col:sc});if(hi)b81Pleats(M,-hw*0.76,hw*0.76,seatY+0.002,seatZ-0.4,seatZ-0.02,5,shade(sc,-0.3));}
  else{X.seat(sx,seatZ,seatY,0.22,0.42,0.52,{bucket:1,col:sc});if(!G.bus1&&hi)X.seat(-sx,seatZ,seatY,0.22,0.42,0.52,{col:sc});}
  if(G.trk&&C_sleepOf(X)){const zb0=zCb+0.08,zb1=seatZ-0.48;if(zb1-zb0>0.4){mRBox(M,-hw*0.9,fl,zb0,hw*0.9,fl+0.16,zb1,0.03,'#3a3a40','cloth');if(hi)mRBox(M,-hw*0.85,fl+0.16,zb0+0.04,-hw*0.1,fl+0.24,zb0+0.5,0.05,'#d8d4c4','cloth');}}
  if(dec===0)w25Dash(X,{x:sx,zf,ytop:yTop+0.02,ybot:yTop-0.3,hw,col,era:2});
  else{w46Dash(X,{x:sx,zf,ytop:yTop,ybot:yTop-0.3,hw,fy:fl,dec});
    if(dec===2&&hi){mBox(M,sx-0.16,yTop-0.12,zf-0.032,sx+0.16,yTop-0.06,zf-0.02,'#0b1a2a','lens');[-0.1,-0.03,0.04,0.1].forEach(dx=>mBox(M,sx+dx-0.012,yTop-0.105,zf-0.036,sx+dx+0.012,yTop-0.075,zf-0.03,'#6fd0e8','lens'));}}
  if(hi)b81Steer(M,sx,steerY,steerZ,pk?0.2:G.trk?0.25:0.23,tilt,dec===0?1952:dec===1?1975:1995);else X.steer(sx,steerY,steerZ,0.22,tilt);
  if(dec===2&&hi)mRBox(M,sx-0.07,steerY-0.045,steerZ-0.05,sx+0.07,steerY+0.045,steerZ-0.015,0.02,'#1a1a1c','leather');
  if(hi)b81Column(M,{x:sx,y:steerY-0.12,z:steerZ+0.06,era:dec===0?1960:1975,fy:fl,zp:zf-0.1});
  X.drvF(sx,seatY-0.03,seatZ-0.06,steerZ-0.03,steerY);if(hi)b81Legs(X,sx,seatY-0.03,seatZ-0.06,zf-0.18,fl+0.02,'#2a2e36');if(S.mech||o.mate)X.mechF(-sx,seatY-0.03,seatZ-0.06);
  M.eye=[sx,seatY+0.72,seatZ+0.02];M.eyeDown=G.trk?0.5:0.35;
  return {seatY,steerY,seatZ,steerZ,zf};}
const C_sleepOf=X=>!!X._sleep;

/* ---------- сборка: подмена w25Conv и w25Cab на время работы грузовой части work25 ---------- */
// сдвоенные задние колёса: внутреннее — упрощённое (его почти не видно), вращается вместе с наружным
function w46Wheels(X,C){const W0=X.WH;X.WH=(cx,cy,cz,r,tw,solid,steer)=>{if(X.hi&&C.k==='semi'&&cz<0&&Math.abs(cx)<C.t/2+0.001)return w25WheelLo(X,cx,cz,r,tw,false);
    if(X.hi&&C.dual&&cz<0&&Math.abs(cx)<C.t/2+0.001&&X.M.wheels.length>0)return w25WheelLo(X,cx,cz,r,tw,false,X.M.wheels.length);return W0(cx,cy,cz,r,tw,solid,steer);};return ()=>{X.WH=W0;};}
function w46Run(X,C,name){const c0=w25Conv,k0=w25Cab,un=w46Wheels(X,C);X._sleep=C.sleep;
  w25Conv=(XX,CC)=>CC.cabo?w46Box(XX,CC,'truck'):w46Conv(XX,CC);w25Cab=(XX,G,o)=>w46Cab(XX,G,o);
  try{return W25_KIND[name](X,C);}finally{w25Conv=c0;w25Cab=k0;un();}}
function w46Vagon(X,C,T){const un=w46Wheels(X,C);try{const G=w46Box(X,C,T);G.bus1=T==='bus';X._sleep=false;w46Cab(X,G,{});return {len:[G.zEnd-0.22,G.zN+0.34],track:G.t+(C.dual?0.3:0)};}finally{un();}}

B81_KINDS.work80=b81Lite(X=>{const S=X.S,C=w46Cfg(S),b=C.b,k=C.k;let R=null;
  if(b==='b14')R=w46Vagon(X,C,'bus');
  else if(b==='b38')R=w46Vagon(X,C,'mini');
  else if(b==='b44'||b==='b88'||k==='cab')R=w46Vagon(X,C,'van');
  else if(k==='van'&&C.dec>0)R=w46Vagon(X,C,'van');
  else R=w46Run(X,C,{plat:'plat',pick:'pick',van:'van',bus:'bus',tank:'tank',dump:'dump',fire:'fire',semi:'semi'}[k]||'plat');
  if(!R)return null;X.M.exh=X.M.exh||[[0.42,0.26,R.len[0]+0.1]];return R;});
