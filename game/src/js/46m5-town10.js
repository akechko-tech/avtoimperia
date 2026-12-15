/* ===== 0.81 · 3D (81.6): закрытые кузова 1905–1921 — седан b4, лимузин b11, таксомотор b23 («town10») =====
   Каретный кузов: выгнутые стенки (завал бортов внутрь к крыше, выпуклая нижняя панель), скруглённая крыша с карнизом,
   пояс-молдинг, двери со швами, петлями и ручками, прозрачные стёкла в рамках (сквозь них виден салон: диван, перегородка),
   каретные фонари у места шофёра, багажник-решётка на крыше, подножки, крылья, латунные фары до 1914 года.
   Лимузин и таксомотор — шофёр впереди открыт (до ~1915 г. — только под козырьком), пассажирский салон сзади закрыт; ландоле — складной задний верх.
   Облик — общий для своего класса и эпохи, без копии конкретной модели и без эмблем. */

B81_PICK.push(S=>S&&S.style==='sedan'&&(S.b==='b4'||S.b==='b11'||S.b==='b23')&&S.y>=1905&&S.y<1922?'town10':'');

/* ---------- кузов-«карета»: сечения вдоль машины, стёкла вырезами, торцы-стенки ---------- */
// o: z0 (корма), z1 (передняя стенка салона), zF (передний край крыши; > z1 — навес над шофёром), yS (порог), yB (пояс), yR (карниз), W (полуширина),
// panes [[za,zb]] — стёкла боковин, leather [za,zb] — кожаный складной верх (ландоле), front 'glass'|'part', rearGlass, seams, rr/rc — скругление кормы
function t10Cabin(X,o){const {M,K,hi}=X,lip=0.03,bul=0.014,tk=0.075,tum=o.tum||0.075,C=o.crown||0.07,yS=o.yS,yB=o.yB,yR=o.yR,W=o.W,xR=W-tum,z0=o.z0,z1=o.z1,zF=o.zF;
  const roofC=o.roofC,paintC=o.col,ext=zF>z1+0.01;
  const xs=y=>{if(y<=yB){const t=Math.max(0,(y-yS)/(yB-yS));return W*(1-tk*Math.pow(1-t,2.2))+bul*Math.sin(Math.PI*t);}const t=Math.min(1,(y-yB)/(yR-yB));return W-tum*t+0.01*Math.sin(Math.PI*t);};
  // профиль по высоте: низ боковины → пояс → окна → карниз → скруглённая крыша
  const rows=[],R=(y,x,tag)=>rows.push({y,x,tag});
  (hi?[0,0.16,0.4,0.68,0.9,1]:[0,1]).forEach((t,i,a)=>{const y=yS+(yB-yS)*t;R(y,xs(y),i===a.length-1?'belt':'low');});
  const yw0=yB+0.055,yw1=yR-0.05,nw=hi?2:1;
  for(let k=0;k<=nw;k++){const y=yw0+(yw1-yw0)*k/nw;R(y,xs(y),k===0?'w0':k===nw?'w1':'wm');}
  R(yR,xR,'rail');if(hi)R(yR+0.014,xR+lip*0.8,'lip');if(hi)R(yR+0.034,xR+lip,'lip');
  const y0=yR+0.04,x0=xR+lip-0.012,pw=2.4,na=hi?5:1;
  for(let k=0;k<=na;k++){const a=k/na*Math.PI/2;R(y0+C*Math.pow(Math.sin(a),2/pw),k===na?0:x0*Math.pow(Math.cos(a),2/pw),k===0?'roof0':k===na?'apex':'roof');}
  const J=rows.length,I=(t)=>rows.findIndex(r=>r.tag===t),iBelt=I('belt'),iW0=I('w0'),iW1=I('w1'),iRail=I('rail');
  const roofY=x=>{const r=Math.min(1,Math.abs(x)/x0);return y0+C*Math.pow(Math.max(0,1-Math.pow(r,pw)),1/pw);};
  // скругление углов кузова по концам (торцы — плоские стенки)
  const cc=(d,Rd,cm)=>d>=Rd?1:cm+(1-cm)*Math.sqrt(Math.max(0,1-Math.pow(1-d/Rd,2)));
  const rr=o.rr||0.12,rc=o.rc||0.86,fr=ext?0.1:0.001,fc=0.82;
  const cAt=z=>Math.min(cc(z-z0,rr,rc),ext?cc(zF-z,fr,fc):1);
  const at=(z,y,sd)=>{const e=0.004,c=cAt(z),x=xs(y)*c,xa=xs(y+e)*c;return [[sd*x,y,z],b81nrm([sd,-(xa-x)/e,0])];};
  // станции вдоль z: концы, края окон и швов, ровные шаги
  const Z=[z0,z1,zF];(hi?[0.02,0.05,0.1,0.16]:[0.06]).forEach(d=>{Z.push(z0+d*rr/0.12);if(ext)Z.push(zF-d*0.1/0.1*(d<0.1?1:0));});
  (o.panes||[]).forEach(([a,b])=>Z.push(a,b));if(hi)(o.seams||[]).forEach(z=>Z.push(z-0.004,z+0.004));if(o.leather)Z.push(o.leather[0],o.leather[1]);
  const step=hi?0.38:0.7;for(let z=z0+step;z<zF-0.05;z+=step)Z.push(z);if(ext)Z.push(z1+0.01);
  const zs=Z.filter(z=>z>=z0-1e-6&&z<=zF+1e-6).sort((a,b)=>a-b).filter((z,i,a)=>i===0||z-a[i-1]>(hi?0.006:0.02));
  const cols=[];for(let j=0;j<J;j++)cols.push([j,1]);for(let j=J-2;j>=0;j--)cols.push([j,-1]);
  const G=zs.map(z=>cols.map(([j,sd])=>[sd*rows[j].x*cAt(z),rows[j].y,z]));
  // внешняя нормаль по профилю (для направления нормалей: вне тела)
  const NO=[];for(let j=0;j<J-1;j++){const a=rows[j],b=rows[j+1],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;NO.push([dy/l,-dx/l]);}
  const glass={c:shade(K.glass,-0.22),m:'glass',two:true},lin='#d9d1bf',leatherC='#1b1714';
  const inPane=z=>(o.panes||[]).some(([a,b])=>z>a-1e-6&&z<b+1e-6);
  const inLea=z=>o.leather&&z>o.leather[0]&&z<o.leather[1];
  const paint=(c,m,inn)=>inn&&hi?{c,m:m||'paint',in:0.014,ic:lin,im:'cloth'}:{c,m:m||'paint'};
  b81Grid(M,G,(i,j)=>{const zc=(zs[i]+zs[i+1])/2,[ja,da]=cols[j],[jb,db]=cols[j+1],jlo=Math.min(ja,jb),jhi=da===db?Math.max(ja,jb):J-1;
      const isIn=zc<z1-0.002,jl=da===db?jlo:J-2;
      if(zc>z1+0.002&&ext&&jhi<=iRail)return null;                    // над шофёром — только навес, борта открыты
      const win=jl>=iW0&&jhi<=iW1,roof=jl>=I('roof0')-0&&jl>=iRail+2;
      if(inLea(zc)&&(jl>=iW0)){return hi?{c:leatherC,m:'cloth',in:0.014,ic:'#2a2420',im:'cloth'}:{c:leatherC,m:'cloth'};}
      if(win&&inPane(zc))return glass;
      if(jl>=iRail+2)return paint(roofC,'paint',zc<z1+0.02);
      return paint(paintC,'paint',isIn);},
    (c,i,j)=>{const [ja,da]=cols[j],[jb,db]=cols[j+1],jl=da===db?Math.min(ja,jb):J-2,sd=da+db>=0?1:-1,n=NO[Math.min(J-2,jl)];return [c[0]-sd*n[0],c[1]-n[1],c[2]];});
  // торцевые стенки: передняя (лобовое стекло / перегородка) и задняя (заднее стекло)
  const wall=(zE,dir,jmax,kind,uw)=>{const U=hi?[-1,-uw-0.12,-uw,-uw/2,0,uw/2,uw,uw+0.12,1]:[-1,-uw,uw,1],c=cAt(zE),Gw=[];for(let r=0;r<=jmax;r++)Gw.push(U.map(u=>[u*rows[r].x*c,rows[r].y,zE]));
    b81Grid(M,Gw,(i,j)=>{const uc=Math.abs((U[j]+U[j+1])/2),inW=i>=iW0&&i<iW1&&uc<uw;if(inW&&kind)return glass;return paint(paintC,'paint',true);},(cc2)=>[cc2[0],cc2[1],cc2[2]-dir]);};
  if(o.front)wall(z1,1,ext?iRail:J-1,o.front,o.fuw||0.8);
  if(o.rearGlass)wall(z0,-1,J-1,'glass',o.ruw||0.55);else wall(z0,-1,J-1,null,0.5);
  // днище
  mFace(M,[[-xs(yS)*cAt(z0),yS+0.012,z0],[xs(yS)*cAt(z0),yS+0.012,z0],[xs(yS),yS+0.012,z1],[-xs(yS),yS+0.012,z1]],'#17181a','matte',[0,yS+1,(z0+z1)/2]);
  return {at,xs,roofY,rows,cAt,x0,y0,C,xR,iW0,iW1,iRail,wall};}

/* ---------- мелкие детали ---------- */
// каретный фонарь: латунное основание-кронштейн, усечённый стеклянный фонарь с огнём, колпак с шариком; l=2 — горит в темноте
function t10Lamp(X,x,y,z,sd){const {M,K,hi}=X;if(!hi)return;const a0=0.034,a1=0.046,hb=0.1,B=K.bright,BM=K.brightMat;
  mRBox(M,x-sd*0.045,y-0.1,z-0.03,x+sd*0.005,y-0.082,z+0.03,0.006,B,BM);                    // кронштейн к кузову
  mRBox(M,x-0.045,y-0.085,z-0.045,x+0.045,y-0.07,z+0.045,0.008,B,BM);                         // донце
  const yb=y-0.07,yt=y+0.055,Pb=[[-a0,-a0],[a0,-a0],[a0,a0],[-a0,a0]].map(([u,v])=>[x+u,yb,z+v]),Pt=[[-a1,-a1],[a1,-a1],[a1,a1],[-a1,a1]].map(([u,v])=>[x+u,yt,z+v]);
  MTAG.l=2;for(let k=0;k<4;k++){const k2=(k+1)%4;mFace(M,[Pb[k],Pb[k2],Pt[k2],Pt[k]],'#f4ecd0','lens',[x,(yb+yt)/2,z]);}MTAG.l=0;
  if(hi)Pb.forEach((p,k)=>mTube(M,[p,Pt[k]],0.004,3,B,BM));
  const cap=[[x-a1-0.008,yt,z-a1-0.008],[x+a1+0.008,yt,z-a1-0.008],[x+a1+0.008,yt,z+a1+0.008],[x-a1-0.008,yt,z+a1+0.008]],ap=[x,yt+0.04,z];
  for(let k=0;k<4;k++)mFace(M,[cap[k],cap[(k+1)%4],ap],B,BM,[x,yt-1,z]);
  if(hi){mSphere(M,x,yt+0.05,z,0.01,B,BM);}}
// груша клаксона
function t10Horn(X,x,yy,z){const {M,K,hi}=X;if(!hi)return;const B=K.bright,BM=K.brightMat,P=[[x,yy,z]];for(let k=1;k<=8;k++){const a=k/8*Math.PI*1.6;P.push([x+Math.sin(a)*0.06,yy+0.06*k/8+Math.cos(a)*0.05-0.05,z+k*0.05]);}mTube(M,P,0.012,5,B,BM);
  const e=P[P.length-1];mLathe(M,[e[0],e[1],e[2]],'z',[[0.014,0],[0.03,0.08],[0.07,0.14],[0.075,0.15]],10,B,BM,{two:true});mSphere(M,x,yy,z-0.06,0.045,'#1c1c1e','leather');}
// крылья и подножки (по образцу прежних, с тёмной эмалью), z-диапазон подножки возвращается
function t10Wings(X,wb,t,r,o){const {M,K,hi}=X,fw=o.w,R=r+0.07,crown=o.crown,yrb=o.boardY,fc=K.fender;let zb=0;
  [-1,1].forEach(sd=>{const x=sd*t/2;
    const fa=arcPath(r,wb/2,R,-0.35,Math.PI*0.72,hi?12:5),e=fa[fa.length-1];zb=wb/2-r-0.08;
    mSweep(M,x,fa.concat(bez2(e,[yrb+0.02,e[1]-0.05],[yrb,zb-0.18],hi?5:2)),fw,crown,fc,[r,wb/2],{skirt:0.02});
    const ra=arcPath(r,-wb/2,R,Math.PI*0.28,Math.PI*1.2,hi?12:5),s0=ra[0];
    mSweep(M,x,[[yrb,-wb/2+r+0.2]].concat(bez2([yrb,-wb/2+r+0.2],[s0[0]-0.02,s0[1]+0.12],s0,hi?4:2)).concat(ra.slice(1)),fw,crown,fc,[r,-wb/2],{skirt:0.02});
    const z0=-wb/2+r+0.2,z1=zb-0.16,f=X.B(x-sd*fw/2,yrb-0.03,z0,x+sd*fw/2,yrb,z1,K.dark,'paint');
    if(hi){const top=f.t;top.deco=[];for(let k=1;k<6;k++){const xx=x-sd*fw/2+sd*fw*k/6;top.deco.push({a:[xx,yrb+0.002,z0+0.04],b:[xx,yrb+0.002,z1-0.04],w:0.012,c:'#2a2a2a'});}
      mFace(M,[[x-sd*fw/2,yrb-0.01,z0],[x-sd*fw/2,yrb-0.01,z1],[sd*0.42,o.frameY,z1],[sd*0.42,o.frameY,z0]],K.dark,'paint',[0,yrb+1,(z0+z1)/2],true);}});
  return [-wb/2+r+0.2,zb-0.16];}
// решётка на крыше: латунные поручни на стойках и перекладины-рейки
function t10Rack(X,Cb,za,zb,w){const {M,K,hi}=X,B=K.bright,BM=K.brightMat,yy=x=>Cb.roofY(x)+0.055;
  [-1,1].forEach(sd=>{const P=[];for(let k=0;k<=(hi?8:1);k++){const z=za+(zb-za)*k/(hi?8:1);P.push([sd*w,yy(w),z]);}mTube(M,P,0.009,hi?5:3,B,BM);});
  if(hi)[za,zb].forEach(z=>mTube(M,[[-w,yy(w),z],[0,yy(0)+0.0,z],[w,yy(w),z]],0.009,5,B,BM));
  if(hi){[-1,1].forEach(sd=>{for(let k=0;k<=4;k++){const z=za+(zb-za)*k/4;mTube(M,[[sd*w,yy(w)-0.055,z],[sd*w,yy(w),z]],0.006,4,B,BM);}});
    for(let k=1;k<9;k++){const z=za+(zb-za)*k/9,P=[];for(let q=0;q<=6;q++){const x=-w+2*w*q/6;P.push([x,yy(x)-0.012,z]);}mTube(M,P,0.0055,3,'#7a5a30','wood');}
    mTube(M,[[0,yy(0)-0.012,za],[0,yy(0)-0.012,zb]],0.006,3,'#7a5a30','wood');}
}

/* ---------- облик ---------- */
B81_KINDS.town10=X=>{const {M,S,K,hi,y}=X,V=b81Var(S),b=S.b,col=S.color||'#23427a',limo=b==='b11',taxi=b==='b23',lux=K.lux,tube=X.tube,B=X.B;
  const hk=(S.hp===undefined?0:([-0.1,-0.05,0,0.1,0.22,0.36][S.hp]||0))+o10vo(V,10,-0.1,0.16),r0=y<1906?0.44:y<1914?0.42:y<1922?0.39:0.355,tw0=y<1906?0.08:y<1914?0.095:y<1922?0.11:0.14,r=r0+(lux?0.01:0);
  const yf=y<1914?r+0.12:r+0.08,wb=(limo?3.1:2.85)+hk,t=1.38;
  // шасси: рама, мосты, рессоры, колёса
  X.chassis(wb,t,r,r,tw0,{yf,fw:0.36,zEng0:wb/2-0.9,zEng1:wb/2+0.1});
    // перёд: радиатор и капот — как у серийных
  const zr=wb/2+0.2+o10vo(V,11,-0.04,0.08),Lh=0.95+hk,zd=zr-Lh,wh=0.34+o10vo(V,12,-0.04,0.03),yh=yf+0.56+(lux?0.04:0)+o10vo(V,13,-0.05,0.08);
  const rk0=y<1906?'honey':lux&&y>=1908?(y<1925?'round':'vee'):'vert',tg=V&&V.T.ok?V.T.g:'',rk=V?(tg==='oval'||tg==='round'?'round':tg==='horseshoe'||tg==='vee'?'vee':tg==='mesh'?'honey':o10vp(V,14,y<1906?['honey','vert']:['vert','round','vee','honey'],rk0)):rk0;
  X.radiator(zr,wh-0.02,yf-0.02,yh+(rk==='round'?0.05:0.02),rk,{mascot:lux&&y>=1911,apron:true});
  X.hood(zr-0.04,zd,wh,wh+0.03,yf,yh,yh+(y>=1911?0.03:0),{louv:hi?6+(V?V.pick(15,[-3,-2,0,1,3,4]):0):0,r:(y<1908?0.07:0.11)+o10vo(V,16,-0.02,0.03)});
  const bw=(y>=1920?0.7:0.66)*o10vm(V,17,0.95,1.04),rimY=yf+(y<1911?0.55:0.46),scY=yh+(y>=1911?0.06:0);
  let zb=zd;
  if(y>=1910){const zs=zd-0.35,n=hi?3:1,S0={z:zd,p:rsec(wh+0.03,(wh+0.03)*0.97,yf,yh+0.03,0.02,0.11,n,'o')},S1={z:zd-0.18,p:rsec(bw-0.06,(bw-0.06)*0.9,yf,scY,0.04,0.16,n,'o')},S2={z:zs,p:rsec(bw-0.05,(bw-0.05)*0.93,yf,scY,0.04,0.14,n,'o')};
    mLoft2(M,[S0,S1,S2],col,'paint',{wrap:true});zb=zs;}
  else B(-bw+0.06,yf-0.02,zd-0.05,bw-0.06,yh+0.05,zd+0.02,'#4a3220','wood');
  const zr0=-wb/2-0.58,yS=yf-0.03,yB=scY+(y<1915?0.04:-0.02)+o10vo(V,18,-0.03,0.05),W=0.625*o10vm(V,19,0.93,1.0);
  // кузов: положение стенок, окон и дверей по классу
  const C=0.07+o10vo(V,20,-0.02,0.04),yR=yf+1.27+o10vo(V,21,-0.1,0.1);
  const o={col,roofC:o10vp(V,22,[K.dark,K.dark,col,shade(col,-0.4)],K.dark),yS,yB,yR,W,crown:C,tum:0.075+o10vo(V,23,-0.025,0.03),panes:[],seams:[],front:null};
  let zP,seats1,sx=0.26,z1,seatBack;
  if(!limo&&!taxi){ // закрытый седан: водитель внутри, три окна по борту
    z1=zb+0.04;const L=wb-0.54,f=L/2.3;o.z1=z1;o.zF=z1+0.1;o.z0=z1-L;o.rr=0.14+o10vo(V,24,-0.04,0.08);o.rc=0.84;o.front='glass';o.fuw=0.78;o.rearGlass=true;o.ruw=0.5;
    let z=z1-0.07;const p1=[z-0.8,z];z-=0.8;const zB=z-0.045;z-=0.09;const p2=[z-0.62*f,z];z-=0.62*f;const zC=z-0.045;z-=0.09;const p3=[z-0.45*f,z];
    o.panes=[p1,p2,p3];o.seams=[z1-0.035,zB,zC];o.doors=[[z1-0.035,zB,1],[zB,zC,-1]];seats1=zb-0.32;seatBack=zb-0.78;
  }else if(limo){
    z1=zb-0.9;const L=wb-1.47;o.z1=z1;o.z0=z1-L;o.rr=0.2+o10vo(V,24,-0.05,0.08);o.rc=0.78;o.front='part';o.fuw=0.8;o.rearGlass=true;o.ruw=0.4;
    o.zF=y<1915?z1+0.38:Math.max(z1+0.9,zb+0.08);
    let z=z1-0.07;const p1=[z-0.74,z];z-=0.74;const zB=z-0.05;z-=0.1;
    const land=y<1914;o.panes=[p1];if(!land)o.panes.push([z-(L-0.07-0.74-0.1-0.22),z]);
    if(land)o.leather=[o.z0-0.01,zB-0.006];o.seams=[z1-0.035,zB];o.doors=[[z1-0.035,zB,1]];o.landau=land;seats1=zb-0.3;seatBack=zb-0.72;
  }else{ // таксомотор-ландоле
    z1=zb-0.64;const L=1.8;o.z1=z1;o.z0=z1-L;o.rr=0.22+o10vo(V,24,-0.05,0.08);o.rc=0.76;o.front='part';o.fuw=0.78;o.rearGlass=true;o.ruw=0.35;
    o.zF=z1+0.42;let z=z1-0.06;const p1=[z-0.74,z];z-=0.74;const zB=z-0.045;
    o.panes=[p1];o.leather=[o.z0-0.01,zB-0.006];o.seams=[z1-0.03,zB];o.doors=[[z1-0.03,zB,1]];o.landau=true;seats1=zb-0.22;seatBack=zb-0.58;
  }
  const Cb=t10Cabin(X,o),at=Cb.at,z0=o.z0,zF=o.zF;  // молдинги: пояс и порог — кант светлее кузова, у ландоле тёмный
  const mold=hi?shade(col,o10vp(V,36,[0.3,0.3,-0.4,0.55],0.3)):col;
  [-1,1].forEach(sd=>{if(!hi)return;
    b81Rib(M,tt=>at(z0+0.02+(z1-z0-0.04)*tt,yB+0.012,sd),0,1,12,0.016,0.0035,mold,'paint');
    b81Rib(M,tt=>at(z0+0.02+(z1-z0-0.04)*tt,yS+0.07,sd),0,1,12,0.008,0.0035,mold,'paint');
    b81Rib(M,tt=>at(z0+0.02+(z1-z0-0.04)*tt,yB-0.06,sd),0,1,12,0.006,0.0035,mold,'paint');
    // швы и рамки окон
    (o.seams||[]).forEach(z=>b81Rib(M,tt=>at(z,yS+0.05+(Cb.rows[Cb.iRail].y-yS-0.05)*tt,sd),0,1,hi?10:3,0.007,0.002,'#0b0b0d','matte'));
    (o.panes||[]).forEach(([za,zb2])=>{const yA=Cb.rows[Cb.iW0].y,yBb=Cb.rows[Cb.iW1].y,line=(f,nn)=>{const P=[];for(let k=0;k<=nn;k++)P.push(f(k/nn));mTube(M,P,0.0065,3,K.bright,K.brightMat);};
      const lift=p=>{return b81add(p[0],p[1],0.004);};
      line(tt=>lift(at(za+(zb2-za)*tt,yA,sd)),4);line(tt=>lift(at(za+(zb2-za)*tt,yBb,sd)),4);line(tt=>lift(at(za,yA+(yBb-yA)*tt,sd)),2);line(tt=>lift(at(zb2,yA+(yBb-yA)*tt,sd)),2);});
    // двери: петли и ручки
    (o.doors||[]).forEach(([zh,zl,hd])=>{const zHinge=hd>0?zh:zl,zLatch=hd>0?zl:zh;
      [yS+0.1,(yB+yS)/2+0.1,Cb.rows[Cb.iRail].y-0.12].forEach(yy=>{const [p,n]=at(zHinge,yy,sd);mBox(M,p[0]-0.008,yy-0.035,zHinge-0.011,p[0]+0.008,yy+0.035,zHinge+0.011,K.bright,K.brightMat);});
      const yh2=yB-0.11,zhd=zLatch+(zh>zl?0.07:-0.07)*(hd>0?1:1),[p,n]=at(zhd,yh2,sd);
      mTube(M,[b81add(p,n,0.006),b81add(p,n,0.026),b81add(b81add(p,n,0.026),[0,0,(zh>zl?-1:1)],0.1)],0.0075,4,K.bright,K.brightMat);
      const [q,m]=at(zhd,yh2,sd);mLathe(M,b81add(q,m,0.004),'x',[[0.02,0],[0.02,sd*0.004],[0.001,sd*0.006]],8,K.bright,K.brightMat);});
    // пояс над дверью — оконные ремни (кожаные ленты) у лимузина не рисуем; водосточный жёлоб
    b81Rib(M,tt=>at(z0+0.02+(zF-z0-0.04)*tt,Cb.rows[Cb.iRail].y-0.004,sd),0,1,10,0.012,0.003,shade(K.dark,0.15),'paint');});
    // ландоле: кожаный складной верх — каркас, кожаные дуги, латунные S-образные шарниры
  if(o.leather&&hi){const [za,zb2]=o.leather;
    [0.3,0.55,0.8].forEach(k=>{const z=za+(zb2-za)*k,P=[];for(let q=0;q<=14;q++){const x=-Cb.x0+2*Cb.x0*q/14;P.push([x,Cb.roofY(x)+0.006,z]);}mTube(M,P,0.007,4,'#0c0a09','leather');});
    [-1,1].forEach(sd=>{const zi=zb2-0.02;let [p,n]=at(zi,Cb.rows[Cb.iW0].y+0.02,sd);
      const pa=b81add(p,n,0.012),P=[pa,b81add(pa,[0,0.1,0.04],1),b81add(pa,[sd*0.01,0.2,-0.02],1),b81add(pa,[sd*0.004,0.3,0.03],1)];
      mTube(M,P,0.006,5,K.bright,K.brightMat);mSphere(M,pa[0],pa[1],pa[2],0.016,K.bright,K.brightMat);
      const [q,m]=at(zb2+0.0,Cb.rows[Cb.iRail].y-0.02,sd);mSphere(M,q[0]+sd*0.012,q[1],q[2],0.014,K.bright,K.brightMat);
      b81Rib(M,tt=>at(za+0.01+(zb2-za-0.02)*tt,Cb.rows[Cb.iW0].y-0.004,sd),0,1,10,0.01,0.003,K.bright,K.brightMat);});
    // стыки верха на крыше
    {const P=[];for(let q=0;q<=14;q++){const x=-Cb.x0+2*Cb.x0*q/14;P.push([x,Cb.roofY(x)+0.008,zb2]);}mTube(M,P,0.01,4,K.bright,K.brightMat);}}
    // подножки, крылья
  const bd=t10Wings(X,wb,t,r,{w:(y>=1920?0.3:0.26)*o10vm(V,25,0.85,1.25),crown:(y>=1916?0.05:0.035)+o10vo(V,26,-0.01,0.03),boardY:yf-0.06,frameY:yf});
  // решётка на крыше (лимузин, таксомобиль)
  if(limo||taxi?o10vp(V,27,[1,1,0],1):V&&V.pick(28,[0,0,1]))t10Rack(X,Cb,z0+0.2,z1+(limo?0.02:0.04)-0.15,0.32*o10vm(V,29,0.85,1.0));
  // перёд: фары, окна шофёра
  const hy=yh-0.02,hz=zr-0.12,hr=(lux?0.12:0.1)*o10vm(V,30,0.85,1.2),hkd=o10vp(V,31,['drum','drum','bowl'],'drum'),hx=0.42+o10vo(V,32,-0.04,0.04);
  if(y<1916){X.headlamp(hx,hy,hz,hr,hkd);X.headlamp(-hx,hy,hz,hr,hkd);}
  else{const by=yf+0.02;tube([[-0.46,by,zr-0.02],[0.46,by,zr-0.02]],0.014,K.bright,K.brightMat,5);X.headlamp(0.42,by+0.2,zr-0.02,hr+0.02,'bowl');X.headlamp(-0.42,by+0.2,zr-0.02,hr+0.02,'bowl');
    [-1,1].forEach(sd=>tube([[sd*0.42,by,zr-0.02],[sd*0.42,by+0.12,zr-0.02]],0.012,K.bright,K.brightMat,4));}
  // каретные фонари у места шофёра: по бортам у передней стойки / на приборной стенке
  if(y<1920&&o10vp(V,33,[1,1,0],1)){const zl=limo||taxi?zb+0.02:z1+0.1;[-1,1].forEach(sd=>t10Lamp(X,sd*(W+0.075),scY+0.1,zl,sd));}
  if(y<1918&&o10vp(V,34,[1,1,0],1))t10Horn(X,bw+0.04,scY-0.05,zb-0.1);
  // ветровое стекло шофёра (лимузин, таксомобиль)
  if((limo||taxi)&&y>=1908)X.windscreen(zb+0.02,bw-0.08,scY-0.01,scY+0.5,{split:y<1916,stays:true});
  if(limo||taxi){ // навес над шофёром: стойки (с 1915 года — до самого стекла)
    if(zF>z1+0.4&&hi)[-1,1].forEach(sd=>{const xf=sd*(W-0.12),yTop=Cb.rows[Cb.iRail].y;mTube(M,[[xf,scY+0.02,zF-0.06],[xf,yTop-0.02,zF-0.04]],0.014,K.dark,'paint');});}
  if(y>=1916){X.bumper(zr+0.28,0.72,yf-0.02);X.bumper(-wb/2-0.58-0.12,0.72,yf-0.02);}
  if(V&&hi&&y>=1908&&V.pick(37,[0,1,0])){const sdn=V.pick(38,[1,-1]);X.spare(sdn*(wh+0.08+tw0*0.58),yf+0.38,zd+0.1,r*0.97,tw0,'x');}
    // салон: пол, перегородка, диваны
  const lea=K.leather,cl=lux?'#7a6a50':o10vp(V,35,['#8a7a62','#6a4a3a','#4a5a48','#6a6a76','#9a8a6a'],'#8a7a62'),fy=yf+0.1;
  mFace(M,[[-0.58,fy,z0+0.02],[0.58,fy,z0+0.02],[0.58,fy,z1+(limo||taxi?0.0:0.02)],[-0.58,fy,z1+(limo||taxi?0.0:0.02)]],'#2c2420','cloth',[0,fy-1,0]);
  if((limo||taxi)&&hi)mFace(M,[[-0.55,fy,z1],[0.55,fy,z1],[0.55,fy,zb-0.03],[-0.55,fy,zb-0.03]],'#2a2420','leather',[0,fy-1,0]);
  X.seat(0,seats1+0.0,yf+0.38,0.52,limo||taxi?0.38:0.4,0.36,{});
  const pz=z0+0.62;
  X.seat(0,pz,yf+0.4,0.54,0.44,0.4,{col:cl});
  if((limo||taxi)&&hi){const zj=z1-0.04;[-1,1].forEach(sd=>{ // откидные сиденья у перегородки (спиной к шофёру)
      mRBox(M,sd*0.28-0.2,yf+0.2,zj-0.3,sd*0.28+0.2,yf+0.3,zj,0.03,cl,'leather');mRBox(M,sd*0.28-0.2,yf+0.3,zj-0.04,sd*0.28+0.2,yf+0.72,zj,0.04,cl,'leather');});}
  if(hi){[-1,1].forEach(sd=>{b81Pleats(M,sd*0.54-0.04,sd*0.54+0.04,yf+0.4,pz-0.4,pz-0.04,4,shade(cl,-0.25));});}
  // щиток, руль, водитель
  const sy=rimY+0.2;
  if(hi&&typeof b81Dash10==='function')b81Dash10(M,{z:zb+0.01,y0:yf+0.12,y1:scY-0.04,w:bw*0.82,sx,y});
  X.steer(sx,sy+0.1,seats1+0.3,0.19,0.85);
  if(taxi&&hi){ // таксометр-флажок: латунная коробка со шкалой и красным флажком «свободно»
    const mx=sx-0.2,my=scY+0.05,mz=zb-0.03;mRBox(M,mx-0.05,my-0.05,mz-0.05,mx+0.05,my+0.05,mz+0.0,0.012,K.bright,K.brightMat);
    mLathe(M,[mx,my,mz-0.052],'z',[[0.04,0],[0.04,-0.006],[0.001,-0.007]],10,'#efe8d6','paint');
    tube([[mx+0.04,my+0.05,mz-0.02],[mx+0.04,my+0.2,mz-0.02]],0.005,'#2a2a2a','metal',4);
    mFace(M,[[mx+0.04,my+0.2,mz-0.02],[mx+0.04,my+0.2,mz-0.1],[mx+0.04,my+0.145,mz-0.1],[mx+0.04,my+0.145,mz-0.02]],'#c2201a','paint',null,true);}
  X.drvF(sx,yf+0.36,seats1,seats1+0.25,sy+0.1);if(S.mech&&limo)X.mechF(-sx,yf+0.36,seats1);
  // корма: фонарь, номер
  X.tailLamp(bw-0.1,yf+0.2,z0-0.02);if(S.num)X.plate([0,yf+0.3,z0-0.012],[0,0,-1],[1,0,0],0.3,0.22);
  M.exh=[[0.42,0.26,z0-0.12]];
  M.eyeDown=0.55;return {len:[z0-0.15,zr+0.3],track:t};};
