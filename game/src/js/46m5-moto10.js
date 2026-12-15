/* ===== 0.81 · 3D (81.6): мотоциклы 1895–1924 — новый облик уровня образца =====
   Вид moto10: трицикл на велосипедной раме (до 1902, мотор за задней осью, два колеса сзади), одиночка с седлом (mb0),
   с плетёной коляской (mb1), с коляской-ванной с крылом (mb2), с двухместной коляской (mb3).
   Все различия по деталям прежнего строителя (motoModel3, 46d-moto3d.js) сохранены: мотор S.me, рама S.mf, передача S.mt (ремень или цепь),
   шины S.mw, сторона коляски S.sd.
   Рама — гладкие трубы с косынками и муфтами; бак между трубами с латунными крышками, ручным насосом масла и бандажами;
   мотор с рёбрами, карбюратор, магнето (или катушка с батареей), ремень или цепь, педали до ~1910 и подножки позже;
   седло на пружинах; руль с рычагами-тросами и грушей клаксона; карбидная фара-барабан с генератором ацетилена; ящик с инструментом;
   коляска — плетёная корзина (рисунок из полос) или стальная ванна с крылом; ездок в одежде года. */

B81_PICK.push(S=>S&&S.style==='moto'&&S.y<1925&&['mb0','mb1','mb2','mb3'].includes(S.b)?'moto10':'');

const m10Q=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// Плавная кривая (Catmull-Rom) через точки: sub — число отрезков между соседними точками
function m10Curve(P,sub){if(!sub||P.length<3)return P;const n=P.length,out=[];
  for(let i=0;i<n-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(n-1,i+2)];
    for(let k=0;k<sub;k++){const t=k/sub,t2=t*t,t3=t2*t;out.push([0,1,2].map(j=>0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)));}}
  out.push(P[n-1]);return out;}
// Плоская лента (ремень) по внешним касательным двух шкивов: c=[z,y], r — радиусы; xb — середина, w — полуширина
function m10Belt(M,xb,c1,r1,c2,r2,w,col,mat){const dz=c2[0]-c1[0],dy=c2[1]-c1[1],L=Math.hypot(dz,dy)||1,uz=dz/L,uy=dy/L,k=(r1-r2)/L,q=Math.sqrt(Math.max(0,1-k*k));
  [1,-1].forEach(s=>{const mz=uz*k-s*uy*q,my=uy*k+s*uz*q,p1=[c1[0]+mz*r1,c1[1]+my*r1],p2=[c2[0]+mz*r2,c2[1]+my*r2];
    mFace(M,[[xb-w,p1[1],p1[0]],[xb+w,p1[1],p1[0]],[xb+w,p2[1],p2[0]],[xb-w,p2[1],p2[0]]],col,mat,null,true);});}
// Цепь по внешним касательным (тонкие трубки)
function m10Chain(M,xb,c1,r1,c2,r2,col,rad){const dz=c2[0]-c1[0],dy=c2[1]-c1[1],L=Math.hypot(dz,dy)||1,uz=dz/L,uy=dy/L,k=(r1-r2)/L,q=Math.sqrt(Math.max(0,1-k*k));
  [1,-1].forEach(s=>{const mz=uz*k-s*uy*q,my=uy*k+s*uz*q;mTube(M,[[xb,c1[1]+my*r1,c1[0]+mz*r1],[xb,c2[1]+my*r2,c2[0]+mz*r2]],rad,3,col,'metal');});}
// Открытый корпус по сечениям: от угла a0 до a1 (без верха), кромки — по тем же станциям; обе стороны видны
function m10Hull(M,zs,sec,a0,a1,K,col,mat,dx){const G=zs.map(z=>{const row=[];for(let k=0;k<=K;k++){const [x,y]=sec(z,a0+(a1-a0)*k/K);row.push([x+dx,y,z]);}return row;}),
  ctr=zs.map(z=>{const [x0,y0]=sec(z,0),[x1,y1]=sec(z,Math.PI);return [dx+(x0+x1)/2,(y0+y1)/2,z];});
  return b81Grid(M,G,()=>({c:col,m:mat||'paint',two:true}),(c,i)=>ctr[i]);}

B81_KINDS.moto10=function(X){const {M,S,K,hi,y}=X,col=S.color||'#2a3a4a',dark=K.dark||'#141518',brass='#c9a24a',chrome='#cfd3d8',cop='#b8743a',blk='#1a1816',steel='#4e4f53',
    alu=y<1912?'#b7b2a6':'#aeb2b8',fin='#8d9096',iron='#73767c',hd=!!(typeof B81!=='undefined'&&B81.hd);
  const F=S.mf||(y<1901?'mf1':y<1906?'mf2':y<1913?'mf3':'mf4'),E=S.me||(y<1900?'me1':y<1905?'me2':y<1907?'me3':y<1912?'me5':'me6'),
    T=S.mt||(y<1903?'mt1':y<1910?'mt2':y<1914?'mt3':'mt4');
  const V=b81Var(S),vs=(i,a,b)=>V?V.span(i,a,b):1,b=S.b,side=b!=='mb0',tri=!side&&F==='mf1'&&y<1902,late=F==='mf5'||F==='mf6',cradle=F==='mf4'||late,sprung=!(F==='mf1'||F==='mf2'),sd=S.sd<0?-1:1,race=!!S.num;
  const wb=(({mf1:1.15,mf2:1.2,mf3:1.3,mf4:1.35,mf5:1.35,mf6:1.4})[F]||1.3)*vs(0,0.93,1.09),r=(y<1905?0.36:late?0.34:0.345)*vs(1,0.95,1.06);
  // шины: велосипедные до 1910 года — узкие
  const tw=({mw1:0.045,mw2:y<1910?0.055:0.065,mw3:0.09})[S.mw]||(y<1904?0.045:y<1910?0.055:y<1923?0.065:0.085);
  const zF=wb/2,zR=-wb/2,rk=(late?0.47:0.4)+(V?V.span(7,-0.06,0.07):0),Lf=(late?0.385:0.4)*vs(8,0.92,1.12),hl=late?0.13:0.14;
  const HB=[zF-Math.sin(rk)*Lf,r+Math.cos(rk)*Lf],HT=[HB[0]-Math.sin(rk)*hl,HB[1]+Math.cos(rk)*hl],SC=[zR+(late?0.55:0.5),HT[1]-(late?0.07:0.02)],BB=[late?-0.02:-0.05,late?0.27:0.3];
  const P=(x,q)=>[x,q[1],q[0]],sg=hi?8:4,fr=hi?0.016:0.02,sgR=hi?(hd?14:10):6;
  const T0=(p,rad,c,m,s)=>mTube(M,p,rad,s||sg,c||dark,m||'paint'),fT=(a,b2,rr)=>T0([a,b2],rr||fr),cT=(pts,rr,sub)=>T0(m10Curve(pts,hi?(sub||3):0),rr||fr);
  const rev=(c,n,prof,seg,c1,m)=>b81Rev(M,c,n,prof,seg||sgR,c1,m||'metal');
  // закрытый цилиндр вокруг оси n с центром c
  const rod=(c,n,len,rr,c1,m,seg)=>rev(c,n,[[0.001,-len/2],[rr,-len/2],[rr,len/2],[0.001,len/2]],seg,c1,m);
  const ball=(x0,y0,z0,rr,c1,m)=>mLathe(M,[x0,y0,z0],'y',[[0.001,-rr],[rr*0.95,-rr*0.3],[rr*0.95,rr*0.3],[0.001,rr]],hi?8:5,c1,m||'metal');
  // колёса велосипедного типа; рисуются с признаком «рулевого» (у него нет тормозного барабана), знак радиуса затем возвращается
  const XW={M,S:Object.assign({},S,{y:Math.min(y,1917)}),K,hi};
  // у простого вида — лёгкое колесо: шина и четыре диаметра-спицы
  const wheelLo=(cx,cy,cz,rad,front)=>{M.wheels.push([cx,cy,cz,front?-rad:rad]);MTAG.w=M.wheels.length;
    mLathe(M,[cx,cy,cz],'x',[[rad-0.035,-tw*0.45],[rad,-tw*0.22],[rad,tw*0.22],[rad-0.035,tw*0.45]],10,K.tyre,'tyre',{ref:()=>[cx,cy,cz]});
    for(let k=0;k<3;k++){const a=k/3*Math.PI,d=[Math.sin(a),Math.cos(a)],q=[-d[1],d[0]],R=rad-0.04,e=0.007;
      mFace(M,[[cx,cy+d[0]*R+q[0]*e,cz+d[1]*R+q[1]*e],[cx,cy-d[0]*R+q[0]*e,cz-d[1]*R+q[1]*e],[cx,cy-d[0]*R-q[0]*e,cz-d[1]*R-q[1]*e],[cx,cy+d[0]*R-q[0]*e,cz+d[1]*R-q[1]*e]],'#aeb2b8','metal',null,true);}
    MTAG.w=0;};
  const wheel=(cx,cy,cz,front,rad)=>{rad=rad||r;if(!hi){wheelLo(cx,cy,cz,rad,front);return;}b81Wheel(XW,cx,cy,cz,rad,tw,true,'wire');if(!front){const w=M.wheels[M.wheels.length-1];w[3]=Math.abs(w[3]);}};
  wheel(0,r,zF,true);
  if(tri){wheel(-0.37,r,zR,false);wheel(0.37,r,zR,false);}else wheel(0,r,zR,false);
  const rearW=M.wheels.length,tagW=f=>{MTAG.w=rearW;f();MTAG.w=0;};   // детали, вращающиеся с задним колесом

  // ---------- рама: гладкие трубы, муфты и косынки ----------
  fT(P(0,HB),P(0,HT),0.025);                                         // рулевая колонка
  fT(P(0,HT),P(0,SC),0.018);                                         // верхняя труба
  let rb=BB;
  if(tri){fT(P(0,HB),P(0,BB));fT(P(0,SC),P(0,BB));
    [-1,1].forEach(s=>{fT(P(0,BB),[s*0.14,r,zR+0.03],fr*0.9);fT(P(0,SC),[s*0.14,r+0.02,zR],fr*0.9);fT([s*0.14,r,zR+0.03],[s*0.37,r,zR],fr*0.8);});
    fT([-0.37,r,zR],[0.37,r,zR],0.022);ball(0,r,zR,0.045,dark,'paint');}
  else{
    if(cradle){const lo=0.16,zb=BB[0]-0.14,rr=F==='mf5'?0.026:fr;rb=[zb-0.1,lo+0.1];
      [-1,1].forEach(s=>cT([[s*0.012,HB[1],HB[0]],[s*0.035,HB[1]-0.04,HB[0]-0.05],[s*0.07,HB[1]-0.21,HB[0]-0.14],[s*0.07,lo+0.13,HB[0]-0.2],[s*0.07,lo,HB[0]-0.3],[s*0.07,lo,zb],[s*0.05,rb[1],rb[0]]],rr,3));fT(P(0,SC),P(0,rb),rr);}
    else if(F==='mf2'||F==='mf3'){const m=[BB[0]+0.14,BB[1]+0.02];cT([P(0,HB),P(0,m),P(0,BB)],fr,4);fT(P(0,SC),P(0,BB));}
    else{fT(P(0,HB),P(0,BB));fT(P(0,SC),P(0,BB));}
    [-1,1].forEach(s=>{fT([s*0.03,rb[1],rb[0]],[s*0.075,r,zR],fr*0.85);fT([s*0.03,SC[1]-0.02,SC[0]],[s*0.075,r+0.01,zR],fr*0.85);});}
  // муфты на стыках (латунные на рулевой, чёрные на остальных) и косынки-пластины
  if(hi){const ax3=(a,b2)=>{const d=b81nrm([0,b2[1]-a[1],b2[0]-a[0]]);return d;};
    const hn=ax3(HB,HT);rev(P(0,HB),hn,[[0.034,-0.02],[0.027,0.0],[0.027,0.03]],10,brass,'metal');rev(P(0,HT),hn,[[0.027,-0.03],[0.027,0],[0.034,0.02]],10,brass,'metal');
    rev([0,BB[1],BB[0]],[1,0,0],[[0.034,-0.07],[0.03,-0.065],[0.03,0.065],[0.034,0.07]],12,dark,'paint');          // каретка
    const gus=(a,b2,c2)=>mFace(M,[P(0,a),P(0,b2),P(0,c2)],dark,'paint',null,true);
    const tv=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    gus(HT,tv(HT,SC,0.22),tv(HT,HB,0.45));gus(HB,tv(HB,BB,0.2),tv(HB,HT,0.35));
    gus(SC,tv(SC,HT,0.2),tv(SC,BB,0.18));gus(BB,tv(BB,HB,0.14),tv(BB,SC,0.14));}
  // ---------- вилка: тяги, траверса, пружинная — с витыми пружинами ----------
  [-1,1].forEach(s=>hi?T0([[s*0.066,HB[1],HB[0]],[s*0.067,(HB[1]+r)/2,(HB[0]+zF)/2],[s*0.068,r,zF]],[0.014,0.012,0.011]):fT([s*0.066,HB[1],HB[0]],[s*0.068,r,zF],0.013));
  fT([-0.066,HB[1]+0.01,HB[0]],[0.066,HB[1]+0.01,HB[0]],0.016);
  if(sprung){const a=[HT[0]+0.06,HT[1]-0.03];[-1,1].forEach(s=>fT([s*0.07,a[1],a[0]],[s*0.074,r+0.06,zF+0.05],0.009));
    if(hi)[-1,1].forEach(s=>mLathe(M,[s*0.07,HT[1]-0.09,HT[0]+0.06],'y',[[0.014,-0.06],[0.019,-0.045],[0.014,-0.03],[0.019,-0.015],[0.014,0],[0.019,0.015],[0.014,0.03],[0.019,0.045],[0.014,0.06]],8,chrome,'chrome'));}

  // ---------- мотор ----------
  const ez=tri?zR-0.24:(HB[0]+BB[0])/2+(late?-0.04:-0.06)+(E==='me4'?-0.05:0),ey=tri?r+0.04:BB[1]+0.09;
  const dirA=ang=>[0,Math.cos(ang),Math.sin(ang)],axp=(ang,L)=>[0,ey+Math.cos(ang)*L,ez+Math.sin(ang)*L];
  const plugs=[];
  // цилиндр с рёбрами; c — основание, n — ось, L — длина, rr — радиус
  const cylF=(c,n,L,rr,nf,col2)=>{const prof=[];
    if(hi){prof.push([rr*1.4,0],[rr*1.4,0.014],[rr*1.0,0.016]);for(let k=0;k<nf;k++){const t=0.026+(L-0.075)*k/Math.max(1,nf-1);prof.push([rr,t],[rr*1.42,t+0.002],[rr*1.42,t+0.006],[rr,t+0.008]);}
      prof.push([rr*1.12,L-0.044],[rr*1.2,L-0.03],[rr*1.0,L-0.012],[rr*0.62,L-0.002],[0.001,L+0.003]);}
    else{prof.push([rr*1.3,0],[rr*1.4,L*0.5],[rr*1.0,L],[0.001,L+0.003]);}
    rev(c,n,prof,hi?10:5,col2||fin,'metal');
    const tip=b81add(c,n,L+0.002);if(hi){rev(tip,n,[[0.014,0],[0.014,0.014],[0.008,0.02]],6,brass,'metal');rev(b81add(tip,n,0.018),n,[[0.006,0],[0.006,0.03]],6,'#e6e2d6','paint');}
    plugs.push(b81add(tip,n,hi?0.05:0.0));};
  const crank=(w,R)=>{rev([0,ey,ez],[1,0,0],hi?[[0.001,-w],[R*0.82,-w],[R,-w*0.55],[R,w*0.55],[R*0.82,w],[0.001,w]]:[[0.001,-w],[R,-w*0.5],[R,w*0.5],[0.001,w]],hi?16:6,alu,'metal');
    if(hi){rev([w+0.001,ey,ez],[1,0,0],[[R*0.6,0],[R*0.6,0.012],[R*0.2,0.014],[0.001,0.014]],12,iron,'metal');}};
  let exh=[],inlet=[];
  if(E==='me4'){// «четвёрка» FN: длинный картер вдоль рамы, четыре цилиндра в ряд
    mRBox(M,-0.06,ey-0.07,ez-0.19,0.06,ey+0.05,ez+0.19,0.025,alu,'metal',hi?2:3);
    (hi?[-0.135,-0.045,0.045,0.135]:[-0.09,0.09]).forEach(dz=>cylF([0,ey+0.05,ez+dz],[0,1,0],0.16,0.03,hi?4:2));exh=[[0.07,ey+0.15,ez+0.17]];inlet=[[-0.04,ey+0.12,ez]];}
  else if(E==='me8'){// «боксер» поперёк рамы
    rev([0,ey+0.02,ez],[0,0,1],hi?[[0.001,-0.15],[0.09,-0.14],[0.11,-0.08],[0.11,0.1],[0.09,0.14],[0.001,0.15]]:[[0.001,-0.15],[0.11,-0.1],[0.11,0.1],[0.001,0.15]],hi?14:6,alu,'metal');
    [-1,1].forEach(s=>cylF([s*0.09,ey+0.06,ez+0.04],[s,0,0],0.18,0.042,hi?5:2));exh=[[0.29,ey+0.06,ez+0.06],[-0.29,ey+0.06,ez+0.06]];inlet=[[0,ey+0.14,ez]];}
  else if(E==='me5'||E==='me6'||E==='me10'){// V-образный «твин»
    const big=E==='me10'?1.18:1;crank(0.065,0.115*big);[0.38,-0.38].forEach(a=>cylF(axp(a,0.07),dirA(a),0.18*big,0.038*big,hi?6:2));const q=axp(0.38,0.2*big);exh=[[0.07,q[1],q[2]+0.03]];inlet=[[-0.05,ey+0.12,ez]];}
  else{// одноцилиндровый
    const two=E==='me7'||E==='me11',L=E==='me9'?0.29:two||E==='me1'?0.2:0.25,a=tri?0:E==='me1'?0.08:0.16;crank(0.06,0.1);cylF(axp(a,0.07),dirA(a),L-0.07,two?0.042:0.04,hi?(E==='me9'?7:5):2);
    if(E==='me9'&&hi){const q=axp(a,L);fT([0.05,ey+0.05,ez-0.04],[0.05,q[1],q[2]-0.035],0.006);rev([0.0,q[1]-0.03,q[2]-0.005],[0,1,0.2],[[0.028,0],[0.03,0.012],[0.02,0.026],[0.001,0.03]],10,alu,'metal');}   // штанги и коробка коромысел
    const q=axp(a,L*0.8);exh=[[0.07,q[1],q[2]+0.035]];inlet=[[-0.04,q[1]-0.02,q[2]]];}
  if(T==='mt4'||T==='mt5'){const g0=E==='me8'?ez-0.33:ez-0.27;mRBox(M,-0.055,ey-0.03,g0,0.055,ey+0.09,g0+0.14,0.02,alu,'metal',2);
    if(hi)rev([0.057,ey+0.03,g0+0.07],[1,0,0],[[0.04,0],[0.04,0.012],[0.001,0.012]],10,iron,'metal');}
  // зажигание: катушка с батареей у ранних, магнето — позже
  const coil=E==='me1'||(E==='me2'&&y<1906),mag=!coil;
  const hv=[0,0,0];
  if(mag&&hi){const mz=E==='me8'?ez+0.0:ez-0.15,my=E==='me8'?ey+0.16:ey+0.1,mx=E==='me8'?0:0.0;
    mLathe(M,[mx,my,mz],'x',[[0.001,-0.075],[0.04,-0.075],[0.045,-0.05],[0.045,0.05],[0.04,0.075],[0.001,0.075]],hi?12:6,'#2b2c30','metal');
    mLathe(M,[mx,my,mz],'x',[[0.047,-0.012],[0.047,0.012]],hi?12:6,brass,'metal');
    if(hi){mLathe(M,[mx+0.075,my,mz],'x',[[0.03,0],[0.032,0.012],[0.02,0.026],[0.001,0.028]],10,brass,'metal');rev([mx,my+0.04,mz],[0,1,0],[[0.016,0],[0.018,0.016],[0.012,0.026]],8,'#e6e2d6','paint');
      fT([-0.06,my-0.04,mz],[-0.06,ey,mz-0.05],0.006);fT([0.06,my-0.04,mz],[0.06,ey,mz-0.05],0.006);}   // кронштейн
    hv[0]=mx;hv[1]=my+0.07;hv[2]=mz;}
  else if(coil){const cy2=BB[1]+0.17,tq=(cy2-BB[1])/(SC[1]-BB[1]),cx2=-0.062,cz2=BB[0]+(SC[0]-BB[0])*tq+0.13;
    mRBox(M,cx2-0.04,cy2-0.05,cz2-0.1,cx2+0.04,cy2+0.05,cz2+0.1,0.012,'#5a2e18','wood',2);
    if(hi){[-0.06,0.06].forEach(dz=>mLathe(M,[cx2,cy2+0.05,cz2+dz],'y',[[0.008,0],[0.008,0.018],[0.005,0.022]],6,brass,'metal'));
      [-0.06,0.06].forEach(dz=>mRBox(M,cx2-0.043,cy2-0.052,cz2+dz-0.008,cx2+0.043,cy2+0.052,cz2+dz+0.008,0.003,brass,'metal',1));   // латунные полосы
      mRBox(M,cx2-0.035,cy2-0.12,cz2-0.08,cx2+0.035,cy2-0.05,cz2+0.08,0.01,blk,'paint',1);}                // батарея в ящике
    hv[0]=cx2;hv[1]=cy2+0.07;hv[2]=cz2;}
  // провод высокого напряжения к свечам
  if(hi)plugs.forEach((pl,i)=>T0(m10Curve([[hv[0]+(i?0.02:-0.02),hv[1],hv[2]],[pl[0]*0.5+hv[0]*0.5,Math.max(hv[1],pl[1])+0.05,(pl[2]+hv[2])/2],pl],4),0.0035,blk,'leather',4));
  // карбюратор слева, подводящая труба, рычаги и тросы
  const cb=[-0.1,ey-0.025,tri?ez-0.04:ez+0.02];
  rod([cb[0],cb[1]-0.02,cb[2]],[0,1,0],0.06,0.03,brass,'metal',hi?10:5);if(hi)rev([cb[0],cb[1]+0.045,cb[2]],[0,1,0],[[0.03,0],[0.026,0.01],[0.01,0.02],[0.001,0.022]],10,brass,'metal');
  if(hi){rev([cb[0],cb[1]+0.002,cb[2]],[0,0,1],[[0.012,-0.07],[0.014,-0.04],[0.014,0.04],[0.012,0.07]],8,'#8a6a2c','metal');   // смесительная камера
}
  if(hi)inlet.forEach(q2=>{T0(m10Curve([[cb[0]+0.01,cb[1]+0.002,cb[2]],[cb[0]/2+q2[0]/2,cb[1]+0.04,(cb[2]+q2[2])/2],q2],hi?3:0),0.014,'#8a6a2c','metal',hi?6:4);});
  // ---------- передача: ремень на шкив у обода, цепь на звёздочку или кардан ----------
  const gzE=T==='mt4'||T==='mt5'?ez-0.2:ez;
  if(!tri){
    if(T==='mt5'){T0(m10Curve([[0.08,ey,gzE-0.08],[0.08,(ey+r)/2,(gzE+zR)/2],[0.08,r,zR+0.06]],hi?3:0),0.022,dark,'paint');ball(0.08,r,zR,0.055,dark,'paint');}
    else if(T==='mt1'||T==='mt2'){const xr=-(tw/2+0.014),xe=xr,R2=r*0.8,R1=0.058;
      tagW(()=>{mLathe(M,[xr,r,zR],'x',hi?[[R2-0.018,-0.014],[R2+0.01,-0.014],[R2+0.012,0],[R2+0.01,0.014],[R2-0.018,0.014]]:[[R2+0.01,-0.012],[R2+0.01,0.012]],hi?30:8,steel,'metal');   // шкив на ободе
        if(hi)for(let k=0;k<12;k++){const a=k/12*Math.PI*2;fT([xr+0.002,r+Math.sin(a)*0.04,zR+Math.cos(a)*0.04],[xr+0.002,r+Math.sin(a)*(R2-0.018),zR+Math.cos(a)*(R2-0.018)],0.0025);}});
      if(hi)mLathe(M,[xe,ey,gzE],'x',[[0.001,-0.03],[R1,-0.03],[R1+0.006,-0.012],[R1+0.006,0.012],[R1,0.03],[0.001,0.03]],14,alu,'metal');
      // ремень: плоская лента (у клинового — толще)
      m10Belt(M,xr,[gzE,ey],R1+0.004,[zR,r],R2+0.012,T==='mt2'?0.014:0.019,'#5a3d22','leather');
      if(T==='mt2'&&hi){const mz=(gzE+zR)/2,my=(ey+r)/2-0.05;rev([xr-0.03,my,mz],[1,0,0],[[0.001,0],[0.03,0],[0.03,0.02],[0.001,0.02]],12,steel,'metal');fT([xr,ey-0.02,gzE-0.05],[xr-0.03,my,mz],0.006);}}   // натяжной ролик
    else{const xr=-0.075,R2=0.085;
      if(hi){tagW(()=>mLathe(M,[xr,r,zR],'x',[[0.001,-0.005],[R2,-0.005],[R2+0.004,0],[R2,0.005],[0.001,0.005]],18,'#3a3a3e','metal'));
        mLathe(M,[xr,ey,gzE],'x',[[0.001,-0.005],[0.05,-0.005],[0.052,0],[0.05,0.005],[0.001,0.005]],12,'#3a3a3e','metal');}
      if(hi)m10Chain(M,xr,[gzE,ey],0.052,[zR,r],R2+0.004,'#2a2a2e',0.0055);else m10Belt(M,xr,[gzE,ey],0.052,[zR,r],R2+0.004,0.006,'#2a2a2e','metal');
      if(hi)mRBox(M,xr-0.012,r-0.02,zR+0.05,xr+0.012,r+0.02,zR+0.4,0.008,'#2d2e31','metal');}}   // кожух цепи (низ)
  else{// трицикл: шестерня на оси и ведущая шестерня мотора
    tagW(()=>mLathe(M,[0.13,r,zR],'x',hi?[[0.001,-0.008],[0.15,-0.008],[0.156,0],[0.15,0.008],[0.001,0.008]]:[[0.15,-0.008],[0.15,0.008]],hi?24:8,steel,'metal'));
    mLathe(M,[0.13,ey,ez],'x',hi?[[0.001,-0.012],[0.082,-0.012],[0.088,0],[0.082,0.012],[0.001,0.012]]:[[0.082,-0.012],[0.082,0.012]],hi?16:6,brass,'metal');}

  // ---------- бак между трубами: латунные крышки, перегородка бензин/масло, ручной насос ----------
  const tW=vs(2,0.82,1.25),tD=vs(3,0.75,1.3),ty=z=>SC[1]+(HT[1]-SC[1])*(z-SC[0])/(HT[0]-SC[0]),z0=SC[0]+0.1+(V?V.span(9,-0.03,0.1):0),z1=HT[0]-0.05-(V?V.span(10,0,0.08):0);
  const tcol=col;let tankPump=null,tankTop=null;
  if(!tri){
    const ks=hi?[0,0.1,0.25,0.5,0.75,0.92,1]:[0,0.5,1],wt0=b81Mono([[0,0.035],[0.1,0.066],[0.5,0.074],[0.9,0.066],[1,0.04]]),dp0=b81Mono([[0,0.14],[0.1,0.2],[0.5,0.18],[0.9,0.12],[1,0.09]]),dp=k=>dp0(k)*tD;
    const zs=ks.map(k=>z0+(z1-z0)*k),sec=(z,a)=>{const k=(z-z0)/(z1-z0),yt=ty(z)-0.016,yb=yt-dp(k);return b81Ell(wt0(k)*tW,(yt-yb)/2,(yt+yb)/2,V?V.pick(11,[2.2,2.6,3.2]):2.6)(a);};
    b81Pod(M,zs,sec,tcol,'paint',{K:hi?18:8});
    [0,1].forEach(e=>{const z=e?z1:z0,pts=[];for(let k=0;k<=(hi?18:8);k++)pts.push(sec(z,k/(hi?18:8)*Math.PI*2));mFace(M,pts.map(q=>[q[0],q[1],z]),tcol,'paint',[0,pts[0][1],z+(e?-1:1)]);});
    if(hi){[0.14,0.62,0.96].forEach(k=>{const z=z0+(z1-z0)*k,pts=[];for(let j=0;j<=24;j++){const q=sec(z,j/24*Math.PI*2),dd=0.004,cx2=0,cy2=(ty(z)-0.016)-dp(k)/2;const l=Math.hypot(q[0]-cx2,q[1]-cy2)||1;pts.push([q[0]+(q[0]-cx2)/l*dd,q[1]+(q[1]-cy2)/l*dd,z]);}
        mTube(M,pts,0.0035,4,brass,'metal');});   // латунные бандажи; средний — перегородка бензин/масло
      }
    // крышки: бензин — крупная, масло — малая, рядом
    const zp=z0+(z1-z0)*0.62,zo=z0+(z1-z0)*0.2,tyt=(z)=>ty(z)-0.016+0.0;
    rev([0,tyt(zp),zp],[0,1,0],hi?[[0.034,0],[0.036,0.006],[0.03,0.014],[0.018,0.02],[0.001,0.022]]:[[0.034,0],[0.03,0.014],[0.001,0.02]],hi?12:6,brass,'metal');
    if(hi)rev([0,tyt(zo),zo],[0,1,0],[[0.024,0],[0.026,0.005],[0.02,0.011],[0.001,0.014]],10,brass,'metal');
    if(hi){fT([0.0,tyt(zp)+0.02,zp],[0.012,tyt(zp)+0.028,zp+0.024],0.003);   // цепочка
      rev([0.0,tyt(zo)+0.0,zo-0.05],[0,1,0],[[0.011,0],[0.011,0.03]],6,'#9fb3b8','glass');mLathe(M,[0,tyt(zo)+0.03,zo-0.05],'y',[[0.014,0],[0.014,0.01],[0.001,0.012]],6,brass,'metal');}   // масленка-капельница
    tankPump=[0.088,ty(z0+(z1-z0)*0.2)-0.1,z0+(z1-z0)*0.2];tankTop=tyt;}
  else{const zc=(HT[0]+SC[0])/2,yc=(HT[1]+SC[1])/2-0.12;
    rev([0,yc,zc],[0,0,1],hi?[[0.001,-0.17],[0.07,-0.16],[0.075,-0.12],[0.075,0.12],[0.07,0.16],[0.001,0.17]]:[[0.001,-0.17],[0.075,-0.12],[0.075,0.12],[0.001,0.17]],hi?14:6,tcol,'paint');
    if(hi){[-0.1,0.0,0.1].forEach(dz=>rev([0,yc,zc+dz],[0,0,1],[[0.078,-0.003],[0.078,0.003]],14,brass,'metal'));}
    rev([0,yc+0.075,zc],[0,1,0],hi?[[0.03,0],[0.032,0.006],[0.024,0.014],[0.001,0.018]]:[[0.03,0],[0.001,0.016]],hi?10:6,brass,'metal');
    if(hi)rev([0,yc+0.07,zc-0.1],[0,1,0],[[0.02,0],[0.022,0.005],[0.001,0.012]],8,brass,'metal');
    tankPump=[0.08,yc,zc-0.05];}
  // ручной насос масла: латунный цилиндр с Т-образной рукояткой и медной трубкой к картеру
  {const [px,py,pz]=tankPump;rod([px+0.012,py,pz],[0,1,0],0.1,0.016,brass,'metal',hi?10:4);
    if(hi){fT([px+0.012,py+0.05,pz],[px+0.012,py+0.09,pz],0.004);fT([px-0.02,py+0.09,pz],[px+0.044,py+0.09,pz],0.006);ball(px-0.02,py+0.09,pz,0.009,blk,'leather');ball(px+0.044,py+0.09,pz,0.009,blk,'leather');
      T0(m10Curve([[px+0.012,py-0.05,pz],[px+0.05,py-0.1,pz-0.02],[0.05,ey+0.08,ez+0.0],[0.0,ey+0.02,ez+0.0]],4),0.0035,cop,'metal',4);}}   // медная трубка
  // ---------- карбидная фара-барабан и генератор ацетилена ----------
  if(!race){const lz=HB[0]+0.13,ly=HB[1]+0.1,lr=0.07*vs(5,0.8,1.3);
    fT([0,HB[1]+0.01,HB[0]+0.01],[0,ly-0.06,lz-0.08],0.009);fT([-0.05,HB[1]+0.015,HB[0]],[0.05,HB[1]+0.015,HB[0]],0.007);
    rev([0,ly,lz-0.015],[0,0,1],hi?[[0.001,-0.1],[lr*0.96,-0.1],[lr,-0.09],[lr,0.05],[lr*1.02,0.054]]:[[lr*0.96,-0.1],[lr,0.054]],hi?(hd?24:16):7,brass,'metal');   // барабан
    if(hi)b81Lamp(M,[0,ly,lz+0.04],[0,0,1],lr*0.96,{rim:brass,rimM:'metal'});else b81Rev(M,[0,ly,lz+0.04],[0,0,1],[[lr*0.96,0.012],[0.001,0.02]],7,'#f2ecd8','lens',{l:2});
    if(hi){rev([0,ly+lr,lz-0.04],[0,1,0],[[0.016,0],[0.016,0.02],[0.024,0.028],[0.014,0.04],[0.001,0.044]],8,brass,'metal');   // дымоход
      [-1,1].forEach(s=>ball(s*lr*1.0,ly,lz-0.04,0.008,brass,'metal'));}
    // генератор: нижняя ёмкость с карбидом и верхняя с водой на левой стороне нижней трубы
    const dtp=[0,(HB[1]+r)/2+0.02,(HB[0]+zF)/2-0.01],gx=-0.1,gy=dtp[1],gzz=dtp[2];
    rod([gx,gy,gzz],[0,1,0],0.13,0.032,brass,'metal',hi?10:5);if(hi)rod([gx,gy+0.1,gzz],[0,1,0],0.07,0.022,brass,'metal',10);
    if(hi){rev([gx,gy+0.138,gzz],[0,1,0],[[0.02,0],[0.024,0.006],[0.001,0.012]],8,brass,'metal');
      T0(m10Curve([[gx,gy+0.1,gzz+0.02],[gx-0.03,gy+0.3,gzz+0.06],[-0.02,ly-0.04,lz-0.08]],4),0.004,blk,'leather',4);   // шланг к горелке
      fT([gx+0.04,gy+0.02,gzz],[-0.05,dtp[1]+0.02,gzz-0.005],0.005);}}
  // ---------- седло на пружинах ----------
  const sz=SC[0]-0.03,sy=SC[1]+(late?0.06:0.075)*vs(13,0.7,1.4);
  fT([0,SC[1],SC[0]],[0,sy-0.04,sz],0.013);
  if(hi)rev([0,SC[1]+0.01,SC[0]],[0,1,0.3],[[0.02,0],[0.022,0.012],[0.02,0.024]],8,brass,'metal');
  if(!hi){mRBox(M,-0.1,sy-0.03,sz-0.17,0.1,sy+0.012,sz+0.05,0.02,K.leather,'leather');mRBox(M,-0.035,sy-0.03,sz+0.05,0.035,sy+0.0,sz+0.17,0.015,K.leather,'leather');[-1,1].forEach(s=>fT([s*0.065,sy-0.04,sz-0.11],[s*0.01,sy-0.05,sz-0.01],0.008));}
  else{const zs=[0,0.2,0.45,0.7,0.88,1],wd0=b81Mono([[0,0.12],[0.25,0.115],[0.5,0.09],[0.8,0.045],[1,0.03]]),wd=k=>wd0(k)*vs(16,0.8,1.3),za=sz-0.17,zb=sz+0.17;
    const zz=zs.map(k=>za+(zb-za)*k),sec=(z,a)=>{const k=(z-za)/(zb-za),yt=sy+0.012-0.012*k,yb=sy-0.03;return b81Ell(wd(k),(yt-yb)/2,(yt+yb)/2,2.8)(a);};
    b81Pod(M,zz,sec,K.leather,'leather',{K:hi?14:8});
    [0,1].forEach(e=>{const z=e?zb:za,pts=[];for(let k=0;k<=(hi?14:8);k++){const q=sec(z,k/(hi?14:8)*Math.PI*2);pts.push([q[0],q[1],z]);}mFace(M,pts,K.leather,'leather',[0,sy,z+(e?-1:1)]);});
    if(hi){[-1,1].forEach(s=>{const pts=zz.map(z=>{const q=sec(z,s>0?0:Math.PI);return [q[0],q[1],z];});mTube(M,pts,0.004,4,'#2b1d14','leather');});   // кант
      b81Pleats(M,-0.07,0.07,sy+0.012,sz-0.09,sz+0.06,5,'#2b1d14');
      [-1,1].forEach(s=>mLathe(M,[s*0.065,sy-0.075,sz-0.11],'y',[[0.017,-0.035],[0.022,-0.023],[0.017,-0.012],[0.022,0],[0.017,0.012],[0.022,0.024],[0.017,0.034]],8,chrome,'chrome'));   // пружины
      [-1,1].forEach(s=>fT([s*0.065,sy-0.04,sz-0.11],[s*0.01,sy-0.05,sz-0.01],0.005));
      mLathe(M,[0,sy-0.07,sz+0.12],'y',[[0.013,-0.03],[0.018,-0.02],[0.013,-0.01],[0.018,0],[0.013,0.01],[0.018,0.02],[0.013,0.03]],8,chrome,'chrome');}   // передняя пружина
    }
  // ---------- руль: загнут назад; рычаги и тросы, ручки, груша клаксона, спидометр ----------
  const hy=HT[1]+0.05,hz=HT[0]-0.01,gw=0.27*vs(4,0.8,1.22),gz=hz-(race?0.08:y<1915?0.2:0.15),gy=hy+(race?-0.03:y<1912?0.06:0.03);
  fT([0,HT[1],HT[0]],[0,hy,hz],0.016);
  if(hi)rev([0,hy-0.012,hz],[0,1,0],[[0.02,-0.01],[0.02,0.03],[0.012,0.034]],8,brass,'metal');
  const barM=y<1914?chrome:dark,barMat=y<1914?'chrome':'paint';
  T0(m10Curve([[-gw,gy,gz],[-gw*0.55,hy+0.005,hz-0.03],[-0.07,hy,hz],[0.07,hy,hz],[gw*0.55,hy+0.005,hz-0.03],[gw,gy,gz]],hi?3:0),0.011,barM,barMat);
  [-1,1].forEach(s=>{T0([[s*gw,gy,gz],[s*(gw+0.015),gy-0.005,gz-0.1]],0.016,'#2b1d14','leather');if(hi){ball(s*(gw+0.015),gy-0.005,gz-0.104,0.016,'#2b1d14','leather');}});
  {// рычаги: слева — газ и опережение зажигания на колодке у колонки, справа — тормоз у ручки; тросы идут вниз вдоль колонки
    const lv=(x0,len,col2)=>{mLathe(M,[x0,hy+0.008,hz-0.02],'x',[[0.011,-0.012],[0.011,0.012]],6,brass,'metal');fT([x0,hy+0.01,hz-0.02],[x0,hy+0.03,hz-0.02-len],0.0045);ball(x0,hy+0.031,hz-0.02-len,0.008,col2,'leather');};
    if(hi){lv(-0.13,0.05,'#2b1d14');lv(-0.17,0.07,'#2b1d14');
      [[-0.13,0],[-0.17,1]].forEach(([x0,k])=>T0(m10Curve([[x0,hy+0.01,hz-0.022],[x0*0.5-0.03,HT[1]+0.01,HT[0]+0.03+k*0.01],[-0.062-k*0.01,(HB[1]+HT[1])/2,(HB[0]+HT[0])/2+0.03],[cb[0]+0.02,cb[1]+0.04,cb[2]]],3),0.0028,blk,'leather',4));
      fT([gw*0.72,gy+0.01,gz-0.01],[gw*0.72+0.012,gy+0.012,gz-0.07],0.006);mRBox(M,gw*0.72-0.012,gy-0.004,gz-0.02,gw*0.72+0.012,gy+0.014,gz+0.0,0.004,chrome,'chrome');   // рычаг тормоза
      T0(m10Curve([[gw*0.72+0.01,gy+0.012,gz-0.06],[0.09,hy-0.05,hz-0.03],[0.07,(HB[1]+HT[1])/2,(HB[0]+HT[0])/2+0.02],[0.0,2*r+0.03,zF-0.03]],3),0.003,blk,'leather',4);
      mRBox(M,-0.014,2*r+0.002,zF-0.045,0.014,2*r+0.016,zF-0.005,0.004,blk,'leather');}   // колодка ложечного тормоза
    else{fT([-0.13,hy+0.01,hz-0.02],[-0.13,hy+0.03,hz-0.08],0.006);}
    // груша клаксона — справа у колонки: резиновая груша и латунная труба-раструб
    const hb=[0.16,hy-0.07,hz-0.03];
    if(hi){mLathe(M,hb,'z',[[0.001,-0.04],[0.028,-0.03],[0.034,-0.004],[0.026,0.03],[0.01,0.042],[0.001,0.044]],10,'#1a1a1c','leather');
      T0(m10Curve([[hb[0],hb[1]+0.004,hb[2]+0.042],[hb[0]+0.03,hb[1]+0.0,hb[2]+0.09],[hb[0]+0.07,hb[1]-0.01,hb[2]+0.12]],3),0.009,brass,'metal');
      rev([hb[0]+0.07,hb[1]-0.01,hb[2]+0.12],[0.7,0.0,0.8],[[0.009,0],[0.016,0.03],[0.03,0.075],[0.04,0.1]],12,brass,'metal');}
    else rod(hb,[0,0,1],0.08,0.03,'#1a1a1c','leather',5);
    if(y>=1910&&hi){// спидометр в латунном кожухе на стойке
      const sp=[0.03,hy+0.07,hz-0.02];fT([0.03,hy+0.008,hz-0.015],[sp[0],sp[1]-0.03,sp[2]],0.006);
      b81Gauge(M,sp,[0,0.5,-0.85],0.04,{rim:brass,rimM:'metal',val:0.32,ticks:16});}}
  // ---------- крылья над колёсами ----------
  if(sprung||side||y>=1906){const fc=late||side?col:dark,fw=tw+0.05*vs(6,0.6,1.7),R=r+0.045*vs(12,0.7,1.5);
    mSweep(M,0,arcPath(r,zF,R,0.3,2.5,hi?9:4),fw,0.016,fc,[r,zF]);
    if(!tri)mSweep(M,0,arcPath(r,zR,R,0.5,3.7,hi?12:5),fw,0.016,fc,[r,zR]);
    if(hi)[[zF,0.3],[zR,3.6]].forEach(([z,a])=>{if(tri&&z===zR)return;const q=[r+Math.sin(a)*R,z+Math.cos(a)*R];[-1,1].forEach(s=>fT([s*fw/2,q[0],q[1]],[s*0.07,r,z],0.005));});}
  // ---------- выхлоп и глушитель справа (у «боксера» — по обе стороны); у трицикла — бочонок за мотором ----------
  M.exh=[];const mfR=vs(14,0.75,1.4),mfL=vs(15,0.8,1.35);
  if(!tri)exh.forEach(p0=>{const s=p0[0]<0?-1:1,ys=r-0.05,x=s*0.11;M.exh.push([x+s*0.02,ys,zR+0.13]);
    T0(m10Curve([p0,[s*Math.max(0.09,Math.abs(p0[0])*0.85),ey-0.03,p0[2]+(E==='me8'?-0.04:0.08)],[x,ey-0.13,ez-0.1],[x+s*0.02,ys,zR+0.3]],hi?3:0),0.017,steel,'metal',hi?8:4);
    if(hi)rev([x+s*0.02,ys,zR+0.3],[0,0,1],[[0.001,-0.16],[0.034,-0.15],[0.04,-0.11],[0.04,0.12],[0.03,0.15],[0.001,0.16]].map(q=>[q[0]*mfR,q[1]*mfL]),12,'#5b5e64','metal');else T0([[x+s*0.02,ys,zR+0.16],[x+s*0.02,ys,zR+0.44]],0.04,'#5b5e64','metal',4);
    if(hi)[-0.1,0.0,0.1].forEach(dz=>rev([x+s*0.02,ys,zR+0.3+dz],[0,0,1],[[0.043,-0.004],[0.043,0.004]],12,steel,'metal'));});
  else{rev([0.15,r+0.02,zR-0.35],[0,0,1],hi?[[0.001,-0.08],[0.035,-0.07],[0.035,0.07],[0.001,0.08]]:[[0.035,-0.07],[0.035,0.07]],hi?10:5,'#5b5e64','metal');M.exh.push([0.15,r+0.02,zR-0.44]);
    if(hi)T0(m10Curve([exh.length?[0.04,ey+0.05,ez]:[0.04,ey+0.1,ez],[0.1,ey+0.0,ez-0.12],[0.14,r+0.02,zR-0.3]],3),0.014,steel,'metal',6);}
  // ---------- педали велосипедного типа (до ~1910) или подножки ----------
  const pedals=tri||T==='mt1'||(T==='mt2'&&y<1910);let feet;
  if(pedals){const cr=0.16;feet=[-1,1].map(s=>{const a=s<0?-0.5:2.64,p=[s*0.15,BB[1]+Math.sin(a)*cr,BB[0]+Math.cos(a)*cr];
      fT([s*0.05,BB[1],BB[0]],[s*0.1,p[1],p[2]],0.012);if(hi)fT([s*0.1,p[1],p[2]],[s*0.17,p[1],p[2]],0.006);
      mRBox(M,Math.min(s*0.1,s*0.2),p[1]-0.012,p[2]-0.04,Math.max(s*0.1,s*0.2),p[1]+0.012,p[2]+0.04,0.008,dark,'paint',1);
      if(hi)mRBox(M,Math.min(s*0.11,s*0.19),p[1]+0.012,p[2]-0.036,Math.max(s*0.11,s*0.19),p[1]+0.016,p[2]+0.036,0.002,'#2b2b2e','leather',1);return p;});
    if(hi&&!tri){mLathe(M,[0.062,BB[1],BB[0]],'x',[[0.001,-0.004],[0.07,-0.004],[0.074,0],[0.07,0.004],[0.001,0.004]],16,steel,'metal');   // цепное колесо педалей
      tagW(()=>mLathe(M,[0.062,r,zR],'x',[[0.001,-0.004],[0.034,-0.004],[0.036,0],[0.034,0.004],[0.001,0.004]],10,steel,'metal'));m10Chain(M,0.062,[BB[0],BB[1]],0.074,[zR,r],0.036,'#2a2a2e',0.0045);}}
  else{const p=[0.2,BB[1]+0.03,BB[0]+0.12];
    [-1,1].forEach(s=>{fT([s*0.05,p[1],p[2]],[s*0.22,p[1],p[2]],0.013);mRBox(M,s>0?0.1:-0.32,p[1]-0.012,p[2]-0.1,s>0?0.32:-0.1,p[1]+0.008,p[2]+0.12,0.01,'#3a3a3e','metal',1);
      if(hi){for(let k=0;k<4;k++)mRBox(M,s>0?0.12:-0.3,p[1]+0.008,p[2]-0.08+k*0.05,s>0?0.3:-0.12,p[1]+0.012,p[2]-0.06+k*0.05,0.002,'#1a1a1c','leather',1);}});
    feet=[[-0.18,p[1]+0.01,p[2]],[0.18,p[1]+0.01,p[2]]];}
  // ---------- ящик с инструментом на багажнике, задний фонарь, номера у гоночного ----------
  if(!race){const bx=0,by=tri?r+0.03:2*r+0.07,bz=tri?zR+0.0:zR-0.04,hw=tri?0.1:0.075,hl2=0.14;
    if(!tri&&hi){[-1,1].forEach(s=>{fT([s*0.045,SC[1]-0.03,SC[0]-0.02],[s*0.07,by-0.0,bz+hl2],0.007);fT([s*0.07,by,bz+hl2],[s*0.07,by,bz-hl2],0.006);fT([s*0.07,by,bz-hl2],[s*0.075,r+0.02,zR],0.006);});}
    mRBox(M,bx-hw,by,bz-hl2,bx+hw,by+0.1,bz+hl2,0.015,'#3a2a1c','leather',hi?2:3);
    if(hi){[-0.07,0.07].forEach(dz=>mRBox(M,bx-hw-0.003,by-0.002,bz+dz-0.012,bx+hw+0.003,by+0.102,bz+dz+0.012,0.004,'#251a12','leather',1));   // ремни
      mRBox(M,bx-0.014,by+0.07,bz+hl2-0.003,bx+0.014,by+0.092,bz+hl2+0.006,0.003,brass,'metal',1);   // латунный замок
      [-1,1].forEach(s=>ball(s*(hw+0.006),by+0.09,bz,0.008,brass,'metal'));
      X.tailLamp(0,by+0.035,bz-hl2-0.015);}
    else M.lamps.push([0,by+0.04,bz-hl2-0.04]);}
  if(race&&hi){fT([0,HT[1]-0.03,HT[0]+0.02],[0,HT[1]-0.03,HT[0]+0.115],0.008);X.plate([0,HT[1]-0.03,HT[0]+0.12],[0,0,1],[-1,0,0],0.24,0.19,true);
    const rp=tri?[0,r+0.3,zR-0.42]:[0,2*r+0.045+0.075,zR-0.1];X.plate(rp,[0,0,-1],[1,0,0],0.2,0.15,true);}
  // ---------- коляска: рама к третьему колесу, корзина или стальная ванна, сиденье, пассажир ----------
  let swx=0;
  if(side){const two=b==='mb3',wick=b==='mb1',steelB=!wick,sx=sd*(two?0.78:0.72),swz=zR+0.45,rs=r*0.92,bc=wick?'#b8925a':col,yb=0.27,yt=y<1914?0.68:0.64,w=two?0.34:0.26,zn=zF-0.02,zt=zR-(two?0.12:0.02),Ls=zn-zt;
    swx=sd*(two?1.2:1.06);wheel(swx,rs,swz,false,rs);
    const sw=swx-sd*0.08;
    // рама: три узла на раме мотоцикла с шаровыми зажимами, диагонали к оси колеса
    const n1=[sd*0.04,BB[1]-0.02,BB[0]+0.05],n2=[sd*0.05,r+0.02,zR+0.1],n3=[sd*0.03,SC[1]-0.12,SC[0]-0.02],n4=(q=>[sd*0.045,q[1],q[0]])(m10Q(HB,BB,0.5));
    fT(n1,[sw,rs,swz],0.02);fT(n2,[sw,rs,swz],0.02);fT(n3,[sx,yb+0.2,SC[0]-0.04],0.016);fT([sw,rs,swz],[sw,yb+0.06,swz],0.02);
    fT(n4,[sx,yb+0.2,zn-0.35],0.016);fT([sx,yb+0.2,zn-0.35],[sx,yb+0.2,SC[0]-0.04],0.016);
    if(hi){[n1,n2,n3,n4].forEach(n=>ball(n[0],n[1],n[2],0.026,dark,'paint'));ball(sw,rs,swz,0.03,dark,'paint');
      [-1,1].forEach(k=>T0(m10Curve([[sx+k*0.12,yb+0.02,zt+0.25],[sx+k*0.13,yb-0.03,zt+0.55],[sx+k*0.12,yb+0.02,zt+0.85]],4),0.006,steel,'metal',4));}   // рессоры
    // корпус
    const zs=[];const nz=hi?11:5;for(let k=0;k<=nz;k++)zs.push(zt+Ls*k/nz);
    const wf=b81Mono([[0,0.82*w],[0.08,0.96*w],[0.45,w],[0.75,0.86*w],[0.92,0.5*w],[1,0.07*w]]),bmf=b81Mono([[0,yb+0.06],[0.15,yb+0.01],[0.6,yb],[0.85,yb+0.07],[1,yb+0.18]]),
      tpf=b81Mono([[0,yt-0.02],[0.4,yt],[0.8,yt-0.05],[1,yb+0.28]]);
    const nE=steelB?2.3:2.7,eE=2/nE,sec=(z,a)=>{const f=(z-zt)/Ls;return b81Ell(wf(f),(tpf(f)-bmf(f))/2,(tpf(f)+bmf(f))/2,nE)(a);};
    const qr=0.74,ar=Math.asin(Math.pow(qr,1/eE)),KK=hi?24:8,a1=-Math.PI-ar;
    m10Hull(M,zs,sec,ar,a1,KK,bc,wick?'wood':'paint',sx);
    // торцы
    [[zt,-1],[zn,1]].forEach(([z,e])=>{const pts=[];for(let k=0;k<=KK;k++){const q=sec(z,ar+(a1-ar)*k/KK);pts.push([sx+q[0],q[1],z]);}mFace(M,pts,bc,wick?'wood':'paint',[sx,(yb+yt)/2,z-e]);});
    // нутро: пол и обивка
    const zc0=zn-0.62,zc1=zt+0.08,xin=w-0.05;
    mFace(M,[[sx-xin,yb+0.075,zc0+0.2],[sx+xin,yb+0.075,zc0+0.2],[sx+xin,yb+0.075,zc1],[sx-xin,yb+0.075,zc1]],'#1a1512','leather',[sx,yb-1,(zc0+zc1)/2],true);
    const rimPts=side2=>{const out=[];zs.forEach(z=>{const q=sec(z,side2>0?ar:Math.PI-ar);out.push([sx+q[0]+side2*0.0,q[1]+0.0,z]);});return out;};
    const rimC=wick?'#7d5c32':shade(col,-0.25),rimM=wick?'wood':'paint';
    if(hi){const R1=rimPts(1),R2=rimPts(-1).reverse();   // валик по кромке: правый борт к носу, левый обратно, перемычка у кормы
      mTube(M,R1.concat(R2),hi?0.014:0.012,hi?8:4,rimC,rimM);
      mTube(M,[R2[R2.length-1],R1[0]],hi?0.014:0.012,hi?8:4,rimC,rimM);}
    // сиденье с подушкой и спинка
    const seatZ=zt+0.04+(two?0.0:0.0),cushH=0.06,seatY=yb+0.14;
    mRBox(M,sx-xin+0.02,yb+0.075,zt+0.09,sx+xin-0.02,yb+0.075+cushH,zt+0.5,0.025,K.leather,'leather',2);
    mRBox(M,sx-xin+0.02,yb+0.1,zt+0.02,sx+xin-0.02,yb+0.42,zt+0.1,0.03,K.leather,'leather',2);
    if(hi){const nzz=two?4:3;for(let k=1;k<nzz;k++){const xx=sx-xin+0.02+(2*xin-0.04)*k/nzz;mTube(M,[[xx,yb+0.12,zt+0.103],[xx,yb+0.4,zt+0.103]],0.0035,4,'#251a12','leather');}   // прострочка спинки
      b81Pleats(M,sx-xin+0.04,sx+xin-0.04,yb+0.075+cushH+0.001,zt+0.12,zt+0.48,5,'#251a12');}
    // плетение: поперечные полосы двух тонов и вертикальные стойки по бортам
    if(wick&&hi){const lv=[-0.78,-0.5,-0.22,0.06,0.34,0.62],zk=[];for(let f=0.06;f<0.9;f+=0.045)zk.push(zt+Ls*f);
      const surf=(z,q,s)=>{const f=(z-zt)/Ls,w2=wf(f),h=(tpf(f)-bmf(f))/2,cy=(tpf(f)+bmf(f))/2,a=Math.asin(Math.sign(q)*Math.pow(Math.abs(q),1/eE)),cx=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),eE);
        const yq=cy+h*q;return [sx+s*(w2*Math.abs(cx)+0.0045),yq,z];};
      lv.forEach((q,i)=>[-1,1].forEach(s=>mTube(M,zs.slice(1,-2).map(z=>surf(z,q,s)),0.0055,3,i%2?'#7d5c32':'#9c7842','wood')));
      zk.forEach((z,i)=>[-1,1].forEach(s=>{const qs=[-0.88,-0.5,-0.1,0.3,qr];mTube(M,qs.map(q=>{const p=surf(z,q,s);p[0]+=s*(i%2?0.003:0);return p;}),0.0042,3,i%2?'#d0ae74':'#bf9a5f','wood');}));}
    else if(steelB&&hi){// стальная ванна: полоса-молдинг по борту, нижний кант
      [-1,1].forEach(s=>{const pts=zs.slice(1,-1).map(z=>{const f=(z-zt)/Ls,w2=wf(f),h=(tpf(f)-bmf(f))/2,cy=(tpf(f)+bmf(f))/2,a=0.0,xq=w2+0.003;return [sx+s*xq,cy+h*0.18,z];});mTube(M,pts,0.004,4,'#e8e4d8','paint');});}
    // крыло над колесом коляски у стальной; у плетёной — нет
    if(steelB)mSweep(M,swx,arcPath(rs,swz,rs+0.05,0.35,2.6,hi?8:4),tw+0.07,0.016,col,[rs,swz]);
    // ветровой щиток у стальных: стекло в латунной рамке
    if(steelB&&hi){const gz2=zc0+0.3,gy0=yt+0.0;
      mFace(M,[[sx-xin+0.04,gy0,gz2],[sx+xin-0.04,gy0,gz2],[sx+xin-0.04,gy0+0.17,gz2-0.04],[sx-xin+0.04,gy0+0.17,gz2-0.04]],'#a9c3d2','glass',null,true);
      mTube(M,[[sx-xin+0.04,gy0,gz2],[sx-xin+0.04,gy0+0.17,gz2-0.04],[sx+xin-0.04,gy0+0.17,gz2-0.04],[sx+xin-0.04,gy0,gz2]],0.005,4,brass,'metal');}
    // пассажир(ы): одежда года, ноги в нутре
    if(X.crew){const pk=(c0,cap)=>Object.assign({},crewKit51(S,true),{top:'coat',cap:cap,coat:c0,own:true});
      const pass=(x0,kit)=>{MTAG.l=3;mCrew3(M,x0,seatY,zt+0.3,kit,true,S,null);
        [-1,1].forEach(s=>{const hp=[x0+s*0.09,seatY+0.04,zt+0.3],F2=[x0+s*0.11,yb+0.12,zt+0.3+0.66],kn=legKnee(hp,F2,0.44,0.45);kn[0]=x0+s*0.11;
          mTube(M,[hp,kn],[0.075,0.058],hi?8:4,shade(kit.coat,-0.3),'cloth');mTube(M,[kn,F2],[0.056,0.044],hi?8:4,shade(kit.coat,-0.3),'cloth');
          mRBox(M,F2[0]-0.04,F2[1]-0.05,F2[2]-0.08,F2[0]+0.04,F2[1]+0.03,F2[2]+0.1,0.025,'#2b1d14','leather',1);});MTAG.l=0;};
      if(two){pass(sx-0.16,pk('#a89e86',y<1912?'cap':'helmet'));if(hi)pass(sx+0.16,pk('#8e8670','cap'));}
      else pass(sx,pk('#a89e86','cap'));}}
  // ---------- ездок: пыльник, кепка или кожаный шлем, очки; ноги — на педалях или подножках ----------
  if(X.crew){const base=crewKit51(S,false),helmet=y>=1912,kit=Object.assign({},base,{top:'coat',coat:helmet?'#4a3321':'#aaa088',cap:helmet?'helmet':'cap',hat:helmet?'#4a3322':'#6a6258',goggles:true,glove:'#4a3321',belt:'#2a1e16'});
    if(y>=1906){// 0.81, пункт 4.11: 1910-е — светлый пыльник, твидовая норфолк или кожа; кепка или кожаный шлем-«капор» с очками, краги
      const r10=mulberry32(hashStr('m10|'+(S.num|0)+(S.mq||'')+(S.cc||'')+y)),u10=r10(),v=u10<0.25?0:u10<0.65?1:2,pk=a=>a[Math.floor(r10()*a.length)];
      if(v===0)Object.assign(kit,{coat:pk(['#d8d0bc','#cfc8b4','#dcd6c6']),cap:'cap',hat:pk(['#6a5e44','#5a5a48','#4a4038']),belt:'#8a7a60',glove:'#5b3e28',scarf:pk(['#ece6d4','#b8322a',0])});
      else if(v===1)Object.assign(kit,{coat:pk(['#7a6a4a','#6e6450','#8a7a5a','#6a6a52']),cap:'cap',hat:pk(['#7a6a4a','#6e6450']),belt:'#4a3a28',glove:'#5b3e28',scarf:0});
      else Object.assign(kit,{coat:pk(['#4a3321','#3a2c20','#5a4630']),cap:'helmet',hat:pk(['#5a3f28','#4a3524','#6a4a2e']),glove:'#4a3321'});}
    const ln=race?(y<1908?0.25:y<1920?0.45:0.6):0.1,hip=[0,sy+0.04,sz-0.03],g=[0,gy-0.003,gz-0.05];
    const h0=rotYZ(g,hip,-ln),f0=M.F.length;MTAG.l=3;mCrew3(M,0,sy,sz-0.03,kit,false,S,[h0[0],h0[1],h0[2],gw+0.008]);mRotYZ(M,f0,hip,ln);
    const tr=shade(kit.coat,-0.3),sgl=hi?(hd?14:10):4,mid=(a,b2,t)=>m10Q(a,b2,t);
    feet.forEach(ft=>{const s=ft[0]<0?-1:1,hp=[s*0.09,sy+0.05,sz],F2=[ft[0],ft[1]+0.07,ft[2]-0.02],kn=legKnee(hp,F2,0.44,0.45);kn[0]=s*Math.max(0.15,Math.abs(kn[0]));
      if(hi){mTube(M,[hp,mid(hp,kn,0.35),mid(hp,kn,0.75),kn],[0.08,0.072,0.062,0.056],sgl,tr,'cloth');
        mTube(M,[kn,mid(kn,F2,0.3),mid(kn,F2,0.75),F2],[0.056,0.05,0.042,0.04],sgl,tr,'cloth');
        mTube(M,[[F2[0],F2[1]+0.07,F2[2]],[F2[0],F2[1]-0.02,F2[2]]],[0.045,0.046],sgl,'#2e2218','leather');}   // краги/гетры
      else{mTube(M,[hp,kn],[0.075,0.058],4,tr,'cloth');mTube(M,[kn,F2],[0.056,0.044],4,tr,'cloth');}
      mRBox(M,ft[0]-0.04,ft[1]+0.005,ft[2]-0.09,ft[0]+0.04,ft[1]+0.085,ft[2]+0.1,0.025,'#2b1d14','leather',hi?2:3);});
    MTAG.l=0;M.eye=rotYZ([0,sy+0.84,sz+0.03],hip,ln);}
  // размеры: длина, колея, пятно тени; крен в повороте — только у одиночного мотоцикла
  const zb=tri?zR-0.45:zR-r-0.1;M.len=[zb,zF+r+0.15];M.track=tri?0.82:side?(b==='mb3'?1.34:1.2):0.3;M.lean=tri||side?0:1;
  M.foot=side?(sd>0?[-0.28,swx+0.12,M.len[0],M.len[1]]:[swx-0.12,0.28,M.len[0],M.len[1]]):tri?[-0.5,0.5,M.len[0],M.len[1]]:[-0.3,0.3,M.len[0]+0.05,M.len[1]-0.05];
  if(!M.eye)M.eye=[0,sy+0.84,sz];M.eyeDown=2.2;
  return {len:M.len,track:M.track,lean:side||tri?0:1};};
