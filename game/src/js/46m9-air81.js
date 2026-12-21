/* ===== 0.81 · 3D (81.2/81.6): самолёты на уровне образца — гладкий фюзеляж по сечениям, крыло с профилем, остекление, рули на шарнирах =====
   Общий код не правится: air3dMesh оборачивается — старый строитель отдаёт ту же структуру (op, pr, disc, pil, ail, elev, rud, whl, props, gear, hit …),
   а у схем, которые сделаны здесь, геометрия op/pr/pil/ail/elev/rud/whl строится заново. Размеры, шарниры, винты, кабина и шасси — по тем же G (air3dGeo).
   Сделаны: «ff» (истребитель-моноплан 1930–40-х), «fb» (биплан с тянущим винтом), «fs» (полутораплан), «ft» (триплан). Остальные схемы — прежний облик.
   Снимки: window.AIR81_CAP=[] — строитель складывает туда свои MB (для листа снимков, test/air81snap.py). */

const A81={n:0};
const a81c=(a,b,c)=>a<b?b:a>c?c:a;
const a81rgb=(h)=>Array.isArray(h)?h:hex2rgb(h);
const a81mul=(c,k)=>[a81c(c[0]*k,0,255),a81c(c[1]*k,0,255),a81c(c[2]*k,0,255)];
const a81mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const a81sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const a81add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const a81scl=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const a81dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const a81crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const a81nrm=(a)=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
const a81pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);

// Гладкая сетка точек R[i][j] (i — вдоль, j — по кругу): нормали в вершинах из разностей; наружу — по ctr(i) (центр сечения) или по знаку sgn.
// o: closed (замкнуть по j, по умолчанию да), col(i,j) | цвет, mat, ctr(i), flip, two (двусторонняя), capA/capB — закрыть торцы веером
function a81Grid(mb,R,o){o=o||{};const I=R.length,J=R[0].length,cl=o.closed!==false,Jn=cl?J:J-1,N=[];
  const at=(i,j)=>R[a81c(i,0,I-1)][cl?(j+J)%J:a81c(j,0,J-1)];
  let sg=0;
  for(let i=0;i<I;i++){N.push([]);for(let j=0;j<J;j++){const du=a81sub(at(i+1,j),at(i-1,j)),dv=a81sub(at(i,j+1),at(i,j-1));let n=a81crs(du,dv);
      if(Math.hypot(n[0],n[1],n[2])<1e-9){const q=at(i,j),c=o.ctr?o.ctr(i):q;n=a81sub(q,c);if(Math.hypot(n[0],n[1],n[2])<1e-9)n=[0,1,0];}
      n=a81nrm(n);N[i].push(n);if(o.ctr){const c=o.ctr(i),q=R[i][j];sg+=a81dot(n,a81sub(q,c));}}}
  let s=o.flip?-1:1;if(o.ctr)s=sg<0?-1:1;if(o.ctr&&o.flip)s=-s;
  const mat=o.mat===undefined?MID.paint:o.mat;
  for(let i=0;i<I-1;i++)for(let j=0;j<Jn;j++){const j2=cl?(j+1)%J:j+1,ci=typeof o.col==='function'?o.col(i,j):o.col!==undefined?o.col:o.c,cc=Array.isArray(ci)?ci:hex2rgb(ci||'#888');if(!cc)continue;
    const Pq=[R[i][j],R[i][j2],R[i+1][j2],R[i+1][j]],Nq=[N[i][j],N[i][j2],N[i+1][j2],N[i+1][j]];
    const g=newell(Pq),nm=a81nrm([Nq[0][0]+Nq[1][0]+Nq[2][0]+Nq[3][0],Nq[0][1]+Nq[1][1]+Nq[2][1]+Nq[3][1],Nq[0][2]+Nq[1][2]+Nq[2][2]+Nq[3][2]]);
    if(o.e)mb.e=o.e;const gs=a81dot(g,[nm[0]*s,nm[1]*s,nm[2]*s])<0;
    const vi=[];for(let k=0;k<4;k++){const nn=Nq[k];vi.push(mb.v(Pq[k][0],Pq[k][1],Pq[k][2],nn[0]*s,nn[1]*s,nn[2]*s,cc,mat));}
    if(!gs){mb.tri(vi[0],vi[1],vi[2]);mb.tri(vi[0],vi[2],vi[3]);}else{mb.tri(vi[0],vi[2],vi[1]);mb.tri(vi[0],vi[3],vi[2]);}
    if(o.two){const wi=[];for(let k=0;k<4;k++){const nn=Nq[k];wi.push(mb.v(Pq[k][0],Pq[k][1],Pq[k][2],-nn[0]*s,-nn[1]*s,-nn[2]*s,cc,mat));}
      if(!gs){mb.tri(wi[0],wi[2],wi[1]);mb.tri(wi[0],wi[3],wi[2]);}else{mb.tri(wi[0],wi[1],wi[2]);mb.tri(wi[0],wi[2],wi[3]);}}}
  const cap=(row,nz,ci)=>{const c=[0,0,0];row.forEach(p=>{c[0]+=p[0];c[1]+=p[1];c[2]+=p[2];});c[0]/=row.length;c[1]/=row.length;c[2]/=row.length;
    const cc=Array.isArray(ci)?ci:hex2rgb(ci||'#888'),k=row.length,i0=mb.n;mb.v(c[0],c[1],c[2],nz[0],nz[1],nz[2],cc,mat);for(let j=0;j<k;j++)mb.v(row[j][0],row[j][1],row[j][2],nz[0],nz[1],nz[2],cc,mat);
    const g=newell(row),rv=a81dot(g,nz)<0;for(let j=0;j<k;j++){const a=i0+1+j,b=i0+1+(j+1)%k;if(rv)mb.tri(i0,b,a);else mb.tri(i0,a,b);if(o.two){if(rv)mb.tri(i0,a,b);else mb.tri(i0,b,a);}}};
  if(o.capA){const r=R[0],c=o.ctr?o.ctr(0):r[0],c1=o.ctr?o.ctr(1):R[1][0];cap(r,a81nrm(a81sub(c,c1)),o.capA);}
  if(o.capB){const r=R[I-1],c=o.ctr?o.ctr(I-1):r[0],c1=o.ctr?o.ctr(I-2):R[I-2][0];cap(r,a81nrm(a81sub(c,c1)),o.capB);}}

// Труба по ломаной: радиусы rr (число или массив), sides граней; эллипс — rz вдоль хорды z (для стоек-«капель»)
function a81Tube(mb,pts,rr,sides,col,mat,o){o=o||{};const n=pts.length,R=[],ctr=[];sides=sides||8;
  for(let i=0;i<n;i++){const d=a81nrm(a81sub(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)])),zz=Math.abs(d[2])>0.92?[1,0,0]:[0,0,1];
    let e1=a81nrm(a81sub(zz,a81scl(d,a81dot(zz,d)))),e2=a81crs(d,e1);const r=Array.isArray(rr)?rr[i]:rr,rc=o.rz?r*o.rz:r,row=[];
    for(let k=0;k<sides;k++){const a=k/sides*6.2832;row.push(a81add(pts[i],a81add(a81scl(e1,Math.cos(a)*rc),a81scl(e2,Math.sin(a)*r))));}R.push(row);ctr.push(pts[i]);}
  a81Grid(mb,R,{col:col,mat:mat,ctr:i=>ctr[i],capA:col,capB:col});}
const a81Rod=(mb,a,b,r,col,mat,sides,o)=>a81Tube(mb,[a,b],r,sides||6,col,mat,o);
// тело вращения вокруг оси z в точке c: профиль [[z,r],...]
function a81Rev(mb,c,prof,col,mat,sides,o){o=o||{};const R=[];sides=sides||14;const ax=o.ax||[0,0,1];
  for(const [z,r] of prof){const row=[];for(let k=0;k<sides;k++){const a=k/sides*6.2832;row.push([c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r,c[2]+z]);}R.push(row);}
  a81Grid(mb,R,{col:o.cls||col,mat:mat,ctr:i=>[c[0],c[1],c[2]+prof[i][0]],capA:prof[0][1]<1e-4?null:col,capB:prof[prof.length-1][1]<1e-4?null:col});void ax;}
// сечение суперэллипс: центр (cx,cy,z), полуширина w, над центром hT, под ним hB; показатели nT, nB
function a81Ring(z,cx,cy,w,hT,hB,K,nT,nB){const r=[];for(let k=0;k<K;k++){const a=k/K*6.2832-1.5708,c=Math.cos(a),s=Math.sin(a);
  r.push([cx+w*a81pw(c,2/(s>=0?nT:nB)*(s>=0?1:1)),cy+(s>=0?hT*Math.pow(Math.abs(s),2/nT):-hB*Math.pow(Math.abs(s),2/nB)),z]);}return r;}
// профиль крыла: точка по хорде u (0 — передняя кромка, 1 — задняя), толщина th (доля хорды), кривизна cm
function a81Foil(u,th,cm,up){const yt=5*th*(0.2969*Math.sqrt(u)-0.126*u-0.3516*u*u+0.2843*u*u*u-0.1036*u*u*u*u),yc=cm*Math.sin(Math.PI*u)*(1-0.3*u);return yc+(up?yt:-yt);}
function a81Cos(n,pw){const a=[];for(let k=0;k<=n;k++){const t=k/n;a.push(pw?Math.pow(t,pw):0.5-0.5*Math.cos(t*Math.PI));}return a;}

// Поверхность по профилю: ts — параметры рядов (по размаху), f(t,u,up) → [x,y,z], участок хорды u0..u1 (u1 — число или функция от t)
function a81Skin(mb,ts,f,u0,u1,nU,o){o=o||{};const U=a81Cos(nU),rows=[],ctr=[],up1=typeof u1==='function'?u1:()=>u1,up0=typeof u0==='function'?u0:()=>u0;
  for(const t of ts){const a=up0(t),b=up1(t),pts=[];for(let k=nU;k>=0;k--)pts.push(f(t,a+(b-a)*U[k],true));for(let k=1;k<=nU;k++)pts.push(f(t,a+(b-a)*U[k],false));
    rows.push(pts);let cx=0,cy=0,cz=0;pts.forEach(p=>{cx+=p[0];cy+=p[1];cz+=p[2];});ctr.push([cx/pts.length,cy/pts.length,cz/pts.length]);}
  a81Grid(mb,rows,{col:o.col?(i,j)=>o.col(i,j,j<nU+1,ts[i]):o.c,mat:o.mat,ctr:i=>ctr[i],capA:o.capA,capB:o.capB,two:o.two});return rows;}
// тонкая полоска вдоль ломаной на поверхности (шов, лента, заклёпочный ряд)
function a81Line(mb,pts,nrm,w,col,mat){const cc=a81rgb(col);for(let i=0;i<pts.length-1;i++){const n=a81nrm(a81add(nrm[i],nrm[i+1]));mb.strip(pts[i],pts[i+1],w,n,cc,mat===undefined?MID.matte:mat,0.004);}}

// Общие данные облика самолёта: цвета, знаки, лётчик — как у прежнего строителя
function a81Ctx(md,y,c,G){const P=G.P,col=md.paint||'#d9cfb2',c0=cMul(hex2rgb(col),col==='#d9cfb2'?0.84:0.95),mil=['recon','fight','bomb','sea'].includes(md.role),
    mk=AIR_MARK[airMarkKey(c||'fr',y)]||AIR_MARK.fr,marked=mil&&y>=1914.6,mono=P.m.id==='m3'||P.m.id==='m5',metalSkin=P.m.id==='m4'||P.m.id==='m5';
  const X={md,y,c,G,P,col,c0,colD:cMul(c0,0.8),colU:cMul(c0,0.9),mil,mk,marked,mono,metalSkin,skinM:metalSkin?MID.metal:mono?MID.paint:MID.cloth,pilN:0,
    wood:'#8a5a32',alu:[174,178,182],dark:[26,26,28],steel:[110,114,120]};
  X.under=mil&&y>=1930?a81mix(c0,[176,190,196],0.6):a81mul(c0,1.04);
  X.mark=(mb0,x,yy,z,r,n,fy,fx)=>{let mb=mb0;
    if(fy&&n[1]!==0){// знак ложится на поверхность: многоугольник делится на сетку, вершины — по высоте профиля + 3 мм
      mb={poly:(P,nn,c,m)=>{const k=P.length;if(k<3)return;let cx=0,cz=0,off=0;P.forEach(q=>{cx+=q[0];cz+=q[2];off+=(q[1]-fy(q[0],q[2]))*n[1];});cx/=k;cz/=k;off/=k;
        const V=(px,pz)=>[px,fy(px,pz)+n[1]*off,pz],C=[cx,0,cz],A=P.map(q=>[q[0],0,q[2]]);
        for(let i=0;i<k;i++){const a=A[i],b=A[(i+1)%k],m1=[(a[0]+b[0])/2,0,(a[2]+b[2])/2],ma=[(a[0]+C[0])/2,0,(a[2]+C[2])/2],mbb=[(b[0]+C[0])/2,0,(b[2]+C[2])/2];
          for(const T of [[a,m1,ma],[m1,b,mbb],[ma,m1,mbb],[ma,mbb,C]])mb0.poly(T.map(q=>V(q[0],q[2])),n,c,m);}},e:mb0.e};}
    const Q=(dx,dz,off)=>n[1]!==0?[x+dx,(fy?fy(x+dx,z+dz):yy)+n[1]*off,z+dz]:[(fx?fx(yy+dz,z+dx):x)+n[0]*off,yy+dz,z+dx];
    if(mk.k80&&airMark3d80(mb,mk,Q,r,n))return;
    if(mk.cross){const a=r*0.95,w=r*0.3,W=hex2rgb('#f4f2ea'),B=hex2rgb('#141414');mb.poly([Q(-a,-a,0.004),Q(a,-a,0.004),Q(a,a,0.004),Q(-a,a,0.004)],n,W,MID.paint);
      mb.poly([Q(-w,-a*0.9,0.008),Q(w,-a*0.9,0.008),Q(w,a*0.9,0.008),Q(-w,a*0.9,0.008)],n,B,MID.paint);mb.poly([Q(-a*0.9,-w,0.008),Q(a*0.9,-w,0.008),Q(a*0.9,w,0.008),Q(-a*0.9,w,0.008)],n,B,MID.paint);return;}
    if(mk.star){const pts=[];if(mk.disc){const dp=[];for(let k=0;k<18;k++){const a=k/18*6.2832;dp.push(Q(Math.cos(a)*r*1.12,Math.sin(a)*r*1.12,0.004));}mb.poly(dp,n,hex2rgb(mk.disc),MID.paint);}
      for(let k=0;k<10;k++){const a=k/10*6.2832-Math.PI/2,rr=k%2?r*0.4:r;pts.push(Q(Math.cos(a)*rr,Math.sin(a)*rr,0.006));}
      const cc=hex2rgb(typeof mk.star==='string'?mk.star:'#c8102e');for(let k=0;k<10;k+=2)mb.poly([Q(0,0,0.006),pts[(k+9)%10],pts[k],pts[k+1]],n,cc,MID.paint);return;}
    mk.ring.forEach((cc,i)=>{const rr=r*(mk.rr?mk.rr[i]:1-i*0.33),pts=[];for(let k=0;k<14;k++){const a=k/14*6.2832;pts.push(Q(Math.cos(a)*rr,Math.sin(a)*rr,0.003*(i+1)));}mb.poly(pts,n,hex2rgb(cc),MID.paint);});};
  // лётчик — тот же экипаж, что и у прежнего строителя (в шлеме и одежде своего года), отдельной сеткой
  X.pm=new MB();X.pilot=(x,yy,z)=>{try{const M=new Mesh(),m0=MLOD;MLOD=1;const S={num:(hashStr(String(md.id||md.name||'a'))%9)+X.pilN*3,y:Math.floor(y),mq:'air',cc:c||'fr'};X.pilN++;
      mCrew3(M,x,yy-0.55,z,airKit51(S,mil&&y>=1914.6),false,S,[x,yy-0.18,z+0.3,0.09]);MLOD=m0;mbFromMesh(X.pm,M,{lift:0.003,step:0.001});}catch(e){errQuiet(e);}};
  return X;}

// Крыло (одна сторона sd): план — хорда c(x), задняя кромка прямая zTE(x), толщина th(x); ряды ts; кромка вырезана под элерон
function a81WingF(W,sd){return (x,u,up)=>{const c=W.chord(x),th=W.th(x);return [sd*x,W.y0+x*W.dh+a81Foil(u,th,W.cm,up)*c+(W.yOff?W.yOff(x):0),W.zTE(x)+c*(1-u)];};}
function a81Wing(X,mb,W){const hi=W.hi!==false,res=[];
  for(const sd of [-1,1]){const f=a81WingF(W,sd),xs=W.xs.slice();const cut=W.cut;let u1=1;
    if(cut){const e=0.025;[cut.xa-e,cut.xa,cut.xb,cut.xb+e].forEach(v=>xs.push(v));xs.sort((a,b)=>a-b);u1=x=>x>cut.xa-1e-6&&x<cut.xb+1e-6?1-cut.c/W.chord(x):1;}
    const rows=a81Skin(mb,xs,f,0,u1,hi?W.nU||9:5,{col:(i,j,upper,x)=>upper?(W.topCol?W.topCol(x,j):X.c0):X.under,mat:W.mat===undefined?X.skinM:W.mat,capB:X.c0});
    // нервюры под полотном (полоски на верхней поверхности) или панельные швы по металлу
    if(hi&&W.ribs){const nr=Math.max(2,Math.floor(W.x1/W.ribs));for(let r=1;r<nr;r++){const x=W.x1*r/nr*0.96;if(cut&&x>cut.xa-0.05&&x<cut.xb+0.05)continue;const pts=[],nm=[];
        const c=W.chord(x),uu=cut&&x>cut.xa?1-cut.c/c:1;for(let k=0;k<=6;k++){const u=0.05+(uu-0.08)*k/6;pts.push(a81add(f(x,u,true),[0,0,0]));const a=f(x,u+0.02,true),b=f(x,Math.max(0,u-0.02),true);nm.push(a81nrm(a81crs(a81sub(a,b),[1,0,0]).map((v,q)=>q===1?Math.abs(v):v)));}
        const nn=pts.map(()=>[0,1,0]);a81Line(mb,pts,nn,W.ribW||0.028,a81mul(X.c0,0.62),MID.matte);void nm;}}
    res.push(rows);}
  return res;}
// Рули: элерон (x от xa до xb, одна сторона, относительно оси навески) — клин заднего участка профиля
function a81Aileron(X,W){const mb=new MB(),cut=W.cut,f=a81WingF(W,1),yh=W.y0+(cut.xa+cut.xb)/2*W.dh,zh=W.zTE((cut.xa+cut.xb)/2)+cut.c;
  const f2=(x,u,up)=>{const p=f(x,u,up);return [p[0],p[1]-yh,p[2]-zh];};
  const xs=[];for(let k=0;k<=5;k++)xs.push(cut.xa+(cut.xb-cut.xa)*k/5);
  a81Skin(mb,xs,f2,x=>1-cut.c/W.chord(x),1,5,{c:X.c0,col:(i,j,u)=>u?X.c0:X.under,mat:W.mat===undefined?X.skinM:W.mat,capA:X.c0,capB:X.c0});
  return {mesh:a81M(mb,'ail'),h:[(cut.xa+cut.xb)/2,yh,zh],x:[cut.xa,cut.xb]};}

// Хвост: стабилизатор с рулём высоты и киль с рулём направления; возвращает данные шарниров
function a81Tail(X,mb,T){const out={},{hs,hc,z,yy,fh2,col}=T,f1=hc*0.9,zLE=z+hc*0.6,zH=zLE-f1*0.62,zTE=zLE-f1,cE=zH-zTE;
  const cs=x=>{const s=x/hs,r=s>0.85?Math.sqrt(Math.max(0.01,1-Math.pow((s-0.85)/0.15,2))):1;return Math.max(0.12,f1*(1-0.38*s)*r);};
  const thS=0.075,fS=(sd)=>(x,u,up)=>{const c=cs(x);return [sd*x,yy+a81Foil(u,thS,0,up)*c,zTE+c*(1-u)];};
  const xs=[];for(let k=0;k<=9;k++)xs.push(0.05+(hs-0.05)*Math.pow(k/9,0.9));const xe=hs*0.93;
  const u1=x=>x<=xe+1e-6?1-cE/cs(x):1;
  for(const sd of [-1,1])a81Skin(mb,xs.concat([xe]).sort((a,b)=>a-b),fS(sd),0,u1,6,{col:(i,j,u)=>u?X.c0:X.under,mat:X.skinM,capB:X.c0});
  // руль высоты: одна сетка на оба борта, относительно оси
  {const em=new MB(),fL=(x,u,up)=>{const p=fS(Math.sign(x)||1)(Math.abs(x),u,up);return [p[0],p[1]-yy,p[2]-zH];};const ex=[];for(let k=0;k<=8;k++)ex.push(-xe+2*xe*k/8);
    const fe=(x,u,up)=>{const ax=Math.abs(x),p=fS(1)(ax,u,up);return [x,p[1]-yy,p[2]-zH];};void fL;
    a81Skin(em,ex,fe,ax=>1-cE/cs(Math.abs(ax)),1,5,{col:(i,j,u)=>u?X.c0:X.under,mat:X.skinM,capA:X.c0,capB:X.c0});out.elev=a81M(em,'elev');out.elevH=[0,yy,zH];}
  // киль
  const yb=yy-0.08,yt=yy+fh2,zr=z-hc*0.95,fz=(h)=>{const s=(h-yb)/(yt-yb);return {le:z+hc*(0.7-0.95*s-0.35*s*s),c:null};};
  const finTE=zr,rudC=hc*0.4,thF=0.07;
  const fFin=(sd)=>(h,u,up)=>{const s=(h-yb)/(yt-yb),zl=z+hc*(0.75-1.0*Math.pow(s,1.15)),k=h>yb+(yt-yb)*0.9?Math.sqrt(Math.max(0.02,1-Math.pow((s-0.9)/0.1,2))):1,c0=(zl-(zr-rudC*(1-0.3*s)))*k,zt=zr-rudC*(1-0.3*s)*k+0;
    const ch=Math.max(0.15,c0);return [(up?1:-1)*a81Foil(u,thF,0,true)*ch*(sd||1),h,zt+ch*(1-u)];};
  const hs2=[];for(let k=0;k<=8;k++)hs2.push(yb+(yt-yb)*Math.pow(k/8,0.95));
  const uh=(h)=>{const s=(h-yb)/(yt-yb),zl=z+hc*(0.75-1.0*Math.pow(s,1.15)),k=s>0.9?Math.sqrt(Math.max(0.02,1-Math.pow((s-0.9)/0.1,2))):1,tot=Math.max(0.15,(zl-(zr-rudC*(1-0.3*s)))*k),rc=rudC*(1-0.3*s)*k;return 1-rc/tot;};
  const rd=X.mk.rud&&X.marked,band=(i,j,upper,h)=>{if(!rd)return X.c0;return X.c0;};void band;
  const finCol=(i,j,u,h)=>{if(!rd)return X.c0;return X.c0;};void finCol;
  // стыковочные точки по высоте киля (для знака и полос)
  const fFinXZ=(h,zz)=>{const s=(h-yb)/(yt-yb),zl=z+hc*(0.75-1.0*Math.pow(s,1.15)),k=s>0.9?Math.sqrt(Math.max(0.02,1-Math.pow((s-0.9)/0.1,2))):1,zt=zr-rudC*(1-0.3*s)*k,ch=Math.max(0.15,(zl-zt)),u=(zl-zz)/ch;return a81Foil(Math.max(0.001,Math.min(1,u)),thF,0,true)*ch;};
  const rdCols=rd?X.mk.rud.map(hex2rgb):null;
  a81Skin(mb,hs2,fFin(1),0,uh,6,{col:(i,j,u,h)=>{if(!rd)return X.c0;const s=(h-yb)/(yt-yb),zl=z+hc*(0.75-1.0*Math.pow(s,1.15));return X.c0;},mat:X.skinM,capB:X.c0});
  if(rd){const zw=hc*0.42/3;for(let i=0;i<3;i++)for(const sd of [1,-1]){const za=zr+zw*(2-i)+zw*0,zb=za+zw,h0=yy-0.05,h1=yy+fh2*0.9;
      const pa=[[sd*(fFinXZ(h0,za)+0.004),h0,za],[sd*(fFinXZ(h0,zb)+0.004),h0,zb],[sd*(fFinXZ(h1,zb)+0.004),h1,zb],[sd*(fFinXZ(h1,za)+0.004),h1,za]];mb.poly(pa,[sd,0,0],rdCols[i],MID.paint);}}
  else if(X.marked&&(X.mk.cross||X.mk.star)){const hh=yy+fh2*0.48,zz=z-hc*0.55,r=Math.min(0.42,fh2*0.3);for(const sd of [1,-1])X.mark(mb,sd*(fFinXZ(hh,zz)),hh,zz,r,[sd,0,0],null,(yq,zq)=>sd*(fFinXZ(yq,zq)));}
  // руль направления
  {const rm=new MB(),fr=(h,u,up)=>{const p=fFin(1)(h,u,up);return [p[0],p[1],p[2]-zr];};
    a81Skin(rm,hs2.map(h=>Math.min(h,yt-(yt-yb)*0.035)).filter((h,i,A)=>!i||h>A[i-1])/* 0.82: руль — до самого верха киля, без ступеньки */,fr,uh,1,5,{c:rd?hex2rgb('#ffffff'):X.c0,col:()=>rd?hex2rgb('#f2f0ea'):X.c0,mat:X.skinM,capA:X.c0,capB:X.c0});out.rud=a81M(rm,'rud');out.rudH=[0,0,zr];}
  out.zTail=zTE-rudC;return out;}

// Винт: лопасти с хордой, закруткой и профилем, втулка, обтекатель; крутится вокруг оси z
const a81M=(mb,tag)=>{if(window.AIR81_PARTS)window.AIR81_PARTS[tag]=mb;return g3Mesh(mb);};
function a81Prop(X,r0,nb,o){o=o||{};const pr=new MB(),y=X.y,metal=y>=1928,bl=metal?a81mul([172,176,180],1):hex2rgb(o.wood||'#8a5a32'),tipC=X.mil&&y>=1930?hex2rgb('#d6b42a'):metal?bl:hex2rgb('#c9a24a'),hub=hex2rgb('#5d6066');
  for(let q=0;q<nb;q++){const a=q/nb*6.2832+0.4,ca=Math.cos(a),sa=Math.sin(a),ts=[];for(let k=0;k<=7;k++)ts.push(0.13+0.87*k/7);
    const f=(t,u,up)=>{const rr=r0*t,c=r0*(metal?0.13:0.11)*(0.45+0.9*Math.sin(Math.PI*Math.min(0.97,0.12+t*0.85))),ph=1.15-0.95*t,cp=Math.cos(ph),sp=Math.sin(ph),s=(0.35-u)*c,th=a81Foil(u,metal?0.1:0.12,0,up)*c*0.5;
      // s — вдоль хорды (вперёд — по вращению), закрутка поворачивает хорду к оси
      return [ca*rr-sa*s*cp,sa*rr+ca*s*cp,s*sp+th*cp];};
    a81Skin(pr,ts,f,0,1,4,{col:(i,j,u,t)=>t>0.9?tipC:bl,mat:metal?MID.metal:MID.wood,capB:tipC});}
  const sp=o.spin;if(sp){a81Rev(pr,[0,0,0],[[-0.1,sp.r*0.96],[0.02,sp.r],[sp.l*0.35,sp.r*0.84],[sp.l*0.7,sp.r*0.5],[sp.l*0.93,sp.r*0.2],[sp.l,0]],o.spinCol||X.c0,MID.paint,16);}
  else{a81Rev(pr,[0,0,0],[[-0.06,0.08],[-0.03,0.11],[0.06,0.11],[0.14,0.07],[0.17,0]],hub,MID.metal,10);}
  return a81M(pr,'pr');}

// Колесо одно (ось x, радиус r0): шина с профилем, обод, ступица; до 1925 — проволочные спицы, потом диск с колпаком
function a81Wheel(X,r0,tw){const wm=new MB(),y=X.y,tyre=y<1912?[196,188,168]:[28,28,30],spoke=y<1926,N=18,S=6,rows=[];
  const cs=[[0,1],[0.55,0.86],[0.95,0.5],[1,0.12],[0.95,-0.3],[0.55,-0.7],[0,-0.92],[-0.55,-0.7],[-0.95,-0.3],[-1,0.12],[-0.95,0.5],[-0.55,0.86]];void cs;
  const tr=r0*0.3*(y<1920?0.7:1),rm=r0-tr;// радиус центра сечения шины
  for(let i=0;i<=N;i++){const a=i/N*6.2832,ca=Math.cos(a),sa=Math.sin(a),row=[];for(let k=0;k<S;k++){const b=k/S*6.2832,dx=Math.cos(b)*tw*0.5,dr=Math.sin(b)*tr;const rr=rm+dr;row.push([dx,ca*rr,sa*rr]);}rows.push(row);}
  a81Grid(wm,rows,{c:tyre,mat:MID.tyre,ctr:i=>[0,0,0]});
  const rimR=rm-tr*0.95,hubR=r0*0.2,met=hex2rgb('#aeb2b6'),rim=hex2rgb('#c6c9cc');
  if(spoke){for(let k=0;k<16;k++){const a=k/16*6.2832,ca=Math.cos(a),sa=Math.sin(a),sg=k%2?1:-1;a81Rod(wm,[sg*0.025,ca*hubR,sa*hubR],[-sg*0.012,ca*rimR,sa*rimR],0.008,met,MID.metal,4);}
    a81Rev(wm,[0,0,0],[[0,0]],met,MID.metal,6);}
  else{const R=[];for(const [x,r] of [[-0.03,rimR*0.98],[-0.04,rimR*0.7],[-0.02,hubR*1.6],[-0.075,hubR*1.2],[-0.08,hubR*0.5],[-0.085,0]]){const row=[];for(let k=0;k<16;k++){const a=k/16*6.2832;row.push([x,Math.cos(a)*r,Math.sin(a)*r]);}R.push(row);}
    a81Grid(wm,R,{c:rim,mat:MID.metal,ctr:i=>[R[i][0][0],0,0]});const R2=R.map(r=>r.map(p=>[-p[0],p[1],p[2]]));R2.pop();a81Grid(wm,R2,{c:rim,mat:MID.metal,ctr:i=>[R2[i][0][0],0,0]});}
  // втулка с осью
  const hr=[];for(const [x,r] of [[-0.1,0],[-0.1,hubR*0.5],[0.1,hubR*0.5],[0.1,0]]){const row=[];for(let k=0;k<10;k++){const a=k/10*6.2832;row.push([x,Math.cos(a)*r,Math.sin(a)*r]);}hr.push(row);}
  a81Grid(wm,hr,{c:hex2rgb('#9a9c9e'),mat:MID.metal,ctr:i=>[hr[i][0][0],0,0]});
  return a81M(wm,'whl');}

// Станции фюзеляжа: таблицы [t, полуширина (доля), верх (доля высоты), низ] → функция сечения по z
function a81Body(tbl,zF,zT,Wd,H,radial,dip,dy){dy=dy||0;const Lf=zF-zT,col=k=>b81Mono(tbl.map(r=>[r[0],r[k]])),fw=col(1),ft=col(2),fb=col(3),fn=tbl[0].length>4?col(4):null;
  const at=z=>{const t=a81c((zF-z)/Lf,0,1),w=Wd/2*fw(t),top0=H*ft(t)+dy,dp=dip?dip(z):0,top=top0-dp,bot=H*fb(t)+dy,n=fn?fn(t):0;return {t,w,top,top0,bot,cy:(top+bot)/2,hT:(top-bot)/2,hB:(top-bot)/2,nT:n||(t>0.6?2:2.3),nB:n||(t>0.6?2:2.6)};};
  return {at,zF,zT,Lf,side:(z,y)=>{const s=at(z),yy=y>s.cy?(y-s.cy)/s.hT:(s.cy-y)/s.hB,q=a81c(Math.abs(yy),0,0.999),n=y>s.cy?s.nT:s.nB;return s.w*Math.pow(1-Math.pow(q,n),1/n);}};}
function a81FuselageSkin(X,mb,B,zs,K,colF,o){o=o||{};const rows=[],ctr=[];for(const z of zs){const s=B.at(z);rows.push(a81Ring(z,0,s.cy,s.w,s.hT,s.hB,K,s.nT,s.nB));ctr.push([0,s.cy,z]);}
  return {rows,ctr,mesh:a81Grid(mb,rows,{col:colF,mat:o.mat===undefined?X.skinM:o.mat,ctr:i=>ctr[i],capA:o.capA,capB:o.capB})};}
// диск-цилиндр с осью x (хвостовое колесо, ось)
function a81Disc(mb,c,r,w,col,mat,N){const R=[];for(const x of [-w/2,-w*0.35,w*0.35,w/2]){const row=[],rr=Math.abs(x)>w*0.4?r*0.9:r;for(let k=0;k<(N||14);k++){const a=k/(N||14)*6.2832;row.push([c[0]+x,c[1]+Math.cos(a)*rr,c[2]+Math.sin(a)*rr]);}R.push(row);}
  a81Grid(mb,R,{c:col,mat:mat,ctr:i=>[c[0]+(i<2?-1:1)*0,c[1],c[2]],capA:col,capB:col});}

function a81Fighter(X,mb){const G=X.G,P=X.P,hi=true,H=G.fh,Wd=G.fwd,zF=G.zf+0.08,zT=G.zt,zn=G.zn,zc=G.zc,zl=G.zl,ch=G.ch,b=G.b,e=P.e,radial=e.cool==='a'||e.cool==='r',y=X.y,out={};
  const skin=X.mono?a81mix(X.c0,[0,0,0],0.0):X.c0,under=X.under,dark=X.dark;
  const R=Wd*0.52,tN=R/H;
  const tbl=radial?[[0,0.94,tN,-tN],[0.012,1.04,tN*1.02,-tN*1.02],[0.05,1.06,tN*1.04,-tN*1.04],[0.14,1.03,0.47,-0.5],[0.26,1,0.5,-0.5],[0.36,1,0.52,-0.5],[0.46,0.94,0.48,-0.48],[0.58,0.76,0.4,-0.4],[0.72,0.52,0.3,-0.28],[0.86,0.3,0.2,-0.14],[1,0.12,0.1,-0.02]]
    :[[0,0.46,0.3,-0.34],[0.015,0.7,0.37,-0.41],[0.06,0.88,0.43,-0.47],[0.16,0.97,0.47,-0.5],[0.26,1,0.5,-0.5],[0.36,1,0.52,-0.5],[0.46,0.94,0.48,-0.48],[0.58,0.76,0.4,-0.4],[0.72,0.52,0.3,-0.28],[0.86,0.3,0.2,-0.14],[1,0.12,0.1,-0.02]];
  const B=a81Body(tbl,zF,zT,Wd,H,radial);out.B=B;
  const zs=[];const nz=hi?34:16;for(let k=0;k<=nz;k++){const t=k/nz;zs.push(zF-(zF-zT)*(Math.pow(t,1.35)*0.7+t*0.3*t+0*t));}
  // z от носа к хвосту: плотнее у носа и капота
  const zl2=[];for(let k=0;k<=nz;k++){const t=Math.pow(k/nz,1.25);zl2.push(zF-(zF-zT)*t);}
  const K=hi?22:12,sk=(i,j)=>{return skin;};void sk;
  const F=a81FuselageSkin(X,mb,B,zl2,K,(i,j)=>{const a=j/K*6.2832-1.5708,s=Math.sin(a);return s<-0.35?under:skin;},{capA:radial?null:dark});
  // капот: швы и панели
  const ringPts=(z)=>{const s=B.at(z),r=a81Ring(z,0,s.cy,s.w,s.hT,s.hB,24,s.nT,s.nB);r.push(r[0]);return {pts:r,nm:r.map(p=>a81nrm([p[0],p[1]-s.cy,0]))};};
  if(hi){const zr=zF-(zF-zT)*0.155,rp=ringPts(zr);a81Line(mb,rp.pts.map(p=>[p[0],p[1],p[2]]),rp.nm,0.012,[30,30,32],MID.matte);
    const zr2=zF-(zF-zT)*0.46,rp2=ringPts(zr2);a81Line(mb,rp2.pts,rp2.nm,0.01,a81mul(skin,0.55),MID.matte);
    // продольный шов по борту и по верху
    for(const sd of [1,-1]){const pts=[],nm=[];for(let k=0;k<=18;k++){const z=zF-(zF-zT)*(0.02+0.9*k/18),s=B.at(z);pts.push([sd*B.side(z,s.cy+s.hT*0.0)*1.0,s.cy,z]);nm.push([sd,0,0]);}a81Line(mb,pts,nm,0.01,a81mul(skin,0.55),MID.matte);}}
  // нос: радиальный — тёмный воздухозаборник и цилиндры; рядный — кок за винтом, выхлопные патрубки, воздухозаборник
  const zS=G.props.length?G.props[0].z:zF+0.1,spR=radial?R*0.34:Wd*0.2;
  if(radial){const lipR=R*0.9,zi=zF-0.02;a81Rev(mb,[0,0,0],[[zF-0.18,lipR*0.2],[zF-0.18,lipR*0.88],[zi-0.01,lipR*0.9],[zi,lipR*0.2]],dark,MID.matte,hi?24:12);
    const nc=9;for(let k=0;k<nc&&hi;k++){const a=k/nc*6.2832,cx=Math.cos(a)*R*0.62,cy=Math.sin(a)*R*0.62;a81Rod(mb,[cx,cy,zF-0.16],[cx,cy,zF-0.02],R*0.075,[96,98,102],MID.metal,6);}
    // воздушные створки на задней кромке капота
    if(hi)for(let k=0;k<16;k++){const a=k/16*6.2832,ca=Math.cos(a),sa=Math.sin(a),r1=R*1.045,z1=zF-(zF-zT)*0.145,z2=z1-0.2;a81Rod(mb,[ca*r1,sa*r1,z1],[ca*r1*1.01,sa*r1*1.01,z2],0.07,a81mul(skin,0.7),MID.metal,4);}
  }else{if(hi)for(const sd of [1,-1])for(let k=0;k<6;k++){const z=zF-0.45-k*0.2,x=sd*(B.side(z,0.1*H)+0.015);
      a81Tube(mb,[[x-sd*0.02,0.1*H+0.01,z+0.06],[x+sd*0.015,0.1*H+0.0,z-0.01],[x+sd*0.045,0.1*H-0.012,z-0.12]],[0.03,0.034,0.03],6,[92,66,48],MID.metal);}
  }
  // рядный: радиатор под крылом
  if(!radial&&e.cool==='w'){const zr0=zl-ch*0.35,w0=0.32,rr=[];for(const [dz,w,h] of [[0.7,0.05,0.02],[0.45,w0,0.16],[0,w0,0.24],[-0.5,w0*0.9,0.2],[-0.85,0.12,0.02]]){const row=[];for(let k=0;k<12;k++){const a=k/12*6.2832;row.push([Math.cos(a)*w,-H*0.5-0.02-h*(0.5+0.5*Math.sin(a)),zr0+dz]);}rr.push(row);}
    a81Grid(mb,rr,{c:a81mul(under,0.92),mat:MID.paint,ctr:i=>[0,-H*0.5-0.1,zr0+[0.7,0.45,0,-0.5,-0.85][i]]});}
  // антенна и тяга
  if(hi)a81Rod(mb,[0,B.at(zc-1.6).top,zc-1.6],[0,B.at(zc-1.6).top+0.55,zc-2.1],0.012,dark,MID.metal,4);

  // фонарь-«капля»: стекло по сечениям с рамой; лётчик внутри
  const cz=[zc+0.66,zc+0.5,zc+0.25,zc-0.1,zc-0.5,zc-0.92,zc-1.3],ch0=[0.0,0.22,0.4,0.46,0.41,0.27,0.0];
  {const hf=b81Mono(cz.slice().reverse().map((z,i)=>[z,ch0[ch0.length-1-i]])),zs2=[];for(let k=0;k<=(hi?12:7);k++)zs2.push(cz[0]-(cz[0]-cz[cz.length-1])*k/(hi?12:7));
    const rows=[],ctr=[];const Kc=hi?14:6;for(const z of zs2){const s=B.at(z),h=Math.max(0.001,hf(z)),wc=s.w*0.84,base=s.top-0.02,row=[];for(let k=0;k<=Kc;k++){const a=k/Kc*Math.PI,c=Math.cos(a),sn=Math.sin(a);row.push([wc*c*(0.65+0.35*Math.min(1,h/0.3)),base+h*Math.pow(sn,0.85),z]);}rows.push(row);ctr.push([0,base,z]);}
    a81Grid(mb,rows,{c:hex2rgb('#6f8ea0'),mat:MID.glass,ctr:i=>ctr[i],closed:false,two:true});
    // рама: три дуги и продольные направляющие
    for(const z of [zc+0.5,zc-0.1,zc-0.55,zc-0.95]){const s=B.at(z),h=hf(z),wc=s.w*0.84,base=s.top-0.02,pts=[];for(let k=0;k<=10;k++){const a=k/10*Math.PI;pts.push([wc*Math.cos(a)*(0.65+0.35*Math.min(1,h/0.3)),base+h*Math.pow(Math.sin(a),0.85)+0.006,z]);}a81Tube(mb,pts,0.014,5,skin,MID.paint);}
    for(const sd of [1,-1]){const pts=[];for(let k=0;k<=8;k++){const z=cz[0]-(cz[0]-cz[cz.length-1])*k/8,s=B.at(z),h=hf(z);pts.push([sd*(s.w*0.84*(0.65+0.35*Math.min(1,h/0.3))*0.985),s.top-0.02+h*0.06,z]);}a81Tube(mb,pts,0.012,5,skin,MID.paint);}
    const top=[];for(let k=0;k<=10;k++){const z=cz[0]-(cz[0]-cz[cz.length-1])*k/10,s=B.at(z);top.push([0,s.top-0.02+hf(z)+0.004,z]);}a81Tube(mb,top,0.012,5,skin,MID.paint);}
  // кабина: сиденье, доска приборов, ручка, прицел
  {const s=B.at(zc),yb=s.top-0.02;a81Rod(mb,[0,yb-0.1,zc+0.5],[0,yb-0.1,zc+0.5],0.01,dark,MID.matte,4);
    mb.poly([[-s.w*0.6,yb-0.02,zc+0.62],[s.w*0.6,yb-0.02,zc+0.62],[s.w*0.6,yb+0.0,zc+0.4],[-s.w*0.6,yb+0.0,zc+0.4]],[0,1,0.1],dark,MID.matte);
    a81Rev(mb,[0,yb+0.04,zc+0.44],[[0,0.045],[0.05,0.05],[0.09,0.04],[0.1,0]],[34,36,38],MID.metal,8);
    mb.poly([[-0.05,yb+0.095,zc+0.5],[0.05,yb+0.095,zc+0.5],[0.05,yb+0.17,zc+0.46],[-0.05,yb+0.17,zc+0.46]],[0,0.4,-1],hex2rgb('#9fb8c6'),MID.glass);
    a81Rod(mb,[0,yb-0.35,zc-0.1],[0,yb+0.02,zc+0.12],0.014,dark,MID.metal,4);
    mb.poly([[-0.2,yb-0.18,zc-0.38],[0.2,yb-0.18,zc-0.38],[0.2,yb-0.1,zc-0.8],[-0.2,yb-0.1,zc-0.8]],[0,1,0],[70,52,36],MID.leather);}
  X.pilot(0,H*0.42,zc);
  // оружие: стволы над капотом, пушки в крыле
  if(P.a.gun>=0.6&&!P.a.obs&&P.a.id!=='w3'){for(const sd of P.a.id==='w6'?[-0.13,0.13]:[0.11,-0.11]){const z0=zn-0.95,z1=zn+0.22,s0=B.at(z0),s1=B.at(z1);a81Tube(mb,[[sd,s0.top-0.03,z0],[sd,s1.top-0.01,z1-0.05],[sd,s1.top-0.005,z1+0.04]],[0.04,0.055,0.03],6,skin,MID.paint);a81Rod(mb,[sd,s1.top,z1+0.02],[sd,s1.top,z1+0.2],0.022,dark,MID.metal,6);}}
  // крыло
  const x1=b/2,yw=-H*0.3,dh=(typeof AIR_MONO60!=='undefined'&&AIR_MONO60.ff?AIR_MONO60.ff.dih:0.035),zTE=zl-ch;
  const chord=x=>{const s=x/x1,r=s>0.9?Math.sqrt(Math.max(0.0016,1-Math.pow((s-0.9)/0.1,2))):1;return ch*(1-0.44*s)*r+0.02;};
  const W={chord,zTE:()=>zTE,th:x=>0.15-0.065*x/x1,cm:0.035,y0:yw,dh,xs:[],x1,hi,ribs:X.metalSkin?0.9:0.45,ribW:0.02,nU:hi?8:6};
  const nx=hi?12:8;for(let k=0;k<=nx;k++)W.xs.push(x1*Math.sin(k/nx*Math.PI/2));
  W.cut={xa:x1*0.58,xb:x1*0.93,c:ch*0.17};
  a81Wing(X,mb,W);const A=a81Aileron(X,W);out.ail=A.mesh;out.ailH=A.h;out.ailX=A.x;
  // закрылок: шов, знак на крыле, пушки
  const wf=a81WingF(W,1),topY=(x,z)=>{const c=chord(Math.abs(x)),u=a81c((zTE+c-z)/c,0.02,0.98);return a81WingF(W,1)(Math.abs(x),u,true)[1]+0.004;},botY=(x,z)=>{const c=chord(Math.abs(x)),u=a81c((zTE+c-z)/c,0.02,0.98);return a81WingF(W,1)(Math.abs(x),u,false)[1]-0.004;};
  if(hi)for(const sd of [1,-1]){const pts=[],nm=[];for(let k=0;k<=6;k++){const x=Wd*0.5+(x1*0.56-Wd*0.5)*k/6,c=chord(x);pts.push(a81WingF(W,sd)(x,0.78,true));nm.push([0,1,0]);}a81Line(mb,pts,nm,0.012,[34,36,36],MID.matte);}
  if(X.marked){const xm=x1*0.74,zm=zTE+chord(xm)*0.52,rr=Math.min(ch*0.38,0.8);let ym=-9,yn=9;for(let k=0;k<=8;k++){const z=zm-rr+2*rr*k/8;for(const dx of [-rr,0,rr]){ym=Math.max(ym,topY(xm+dx,z));yn=Math.min(yn,botY(xm+dx,z));}}
    for(const sd of [-1,1]){X.mark(mb,sd*xm,0,zm,rr,[0,1,0],(x,z)=>topY(x,z)+0.002);X.mark(mb,sd*xm,0,zm,rr,[0,-1,0],(x,z)=>botY(x,z)-0.002);}
    const zz=zT*0.4+0.1,ys=0;for(const sd of [1,-1])X.mark(mb,sd*0,ys,zz,Math.min(H*0.32,0.55),[sd,0,0],null,(yq,zq)=>sd*(B.side(zq,yq)+0.006));}
  if(P.a.gun>=1.5&&hi)for(const sd of [1,-1])for(const xx of [x1*0.3,x1*0.37]){const c=chord(xx);a81Rod(mb,[sd*xx,yw+xx*dh,zTE+c-0.02],[sd*xx,yw+xx*dh,zTE+c+0.3],0.045,[40,40,42],MID.metal,6);}
  // хвост
  {const hs=clamp(b*0.17,1.2,4.2),hc=clamp(ch*0.7,0.7,2.2),T=a81Tail(X,mb,{hs,hc,z:zT+1.4,yy:H*0.2,fh2:clamp(hc*1.1,0.8,2.6),col:skin});Object.assign(out,T);}
  // бомбы
  if(P.a.bomb>0){const nb=Math.min(8,Math.ceil(P.a.bomb/60));for(let i=0;i<nb;i++){const sd=i%2?1:-1,z=zl-0.3-Math.floor(i/2)*0.55;pBlob(mb,sd*0.25,-H*0.5-0.18,z,0.1,0.1,0.32,'#3d4034',()=>0.5,0,MID.paint);}}
  // шасси
  a81Gear(X,mb,out,{B,legTop:(x)=>[x,botY(x,G.gz)+0.02,G.gz+0.05],bottomY:()=>B.at(zT+1.5).bot});
  return out;}

// Шасси: колёса на тех же местах, что у прежнего строителя (G.gy, G.gz, G.wheelR), стойки и хвостовое колесо/костыль
function a81Gear(X,mb,out,o){const G=X.G,P=X.P,H=G.fh,Wd=G.fwd,big=G.big,B=o.B,y=X.y,g6=P.g.id==='g6',bi=o.bi,st=[88,92,98],dk=[40,42,46];
  const rT=bi?G.wheelR:Math.min(G.wheelR,clamp(0.32*G.b/10,0.26,big?0.6:0.4)),r=g6?Math.min(rT,big?0.6:0.42):rT,gy=G.gy-(G.wheelR-r),gz=G.gz,gx=g6?clamp(G.b*0.09,1.2,4.5):big?clamp(G.b*0.1,1.4,2.6):clamp(Wd*0.75,0.7,1.1),zm=g6?G.zl-G.ch*0.7:gz;
  if(G.sea){// поплавки: две лодки-«сигары» на стойках, как у прежнего строителя (G.floatY)
    const fl=clamp(G.L*0.62,3.5,9),zc0=G.zn-1.8,yy=G.floatY,gxs=big?1.6:1.15,hw=0.3,hh=0.24,nr=12,zr=[];
    for(let k=0;k<=nr;k++)zr.push(k/nr);
    for(const sd of [-1,1]){const rows=[],ctr=[];for(const t of zr){const z=zc0-fl*0.35+fl*0.5-t*fl,q=Math.sin(Math.PI*Math.min(1,Math.max(0.02,t<0.12?t/0.12*0.5+0.0:t>0.85?(1-t)/0.15*0.5:0.5)))||0.05,sc=t<0.12?Math.pow(t/0.12,0.6):t>0.8?Math.max(0.15,1-(t-0.8)/0.2*0.85):1;void q;
        const row=[];for(let j=0;j<12;j++){const a=j/12*6.2832;row.push([sd*gxs+Math.cos(a)*hw*sc,yy+Math.sin(a)*hh*sc*(Math.sin(a)<0?1.0:0.85)+(t>0.5?0.04*(t-0.5):0)-(t<0.12?-0.02*(1-t/0.12):0),z]);}rows.push(row);ctr.push([sd*gxs,yy,z]);}
      a81Grid(mb,rows,{c:X.under,mat:MID.paint,ctr:i=>ctr[i],capA:X.c0,capB:X.c0});
      for(const [zq,dz] of [[zc0,0.3],[zc0-fl*0.55,-0.1]]){const bq=B.at(zq+dz);a81Tube(mb,[[sd*gxs,yy+0.2,zq],[sd*Wd*0.4,bq.bot+0.05,zq+dz]],[0.034,0.03],8,[88,70,50],MID.wood,{rz:1.8});
        a81Rod(mb,[sd*gxs*0.9,yy+0.22,zq+0.2],[sd*Wd*0.4,bq.bot+0.05,zq-0.1],0.012,[70,72,76],MID.metal,4);}}
    out.wheelsList=[];return;}
  const W=[];
  for(const sd of [-1,1]){const wx=sd*gx;W.push({x:wx,y:gy,z:zm,r});
    if(bi){// V-образная ферма: две стойки обтекаемой формы к фюзеляжу, ось и обтекатель оси
      const fz=0.6,fb=0.7,yb=(z)=>B.at(z).bot+0.03,sx=sd*Wd*0.36;
      a81Tube(mb,[[wx,gy,zm],[sx,yb(zm+fz),zm+fz]],[0.034,0.034],8,st,MID.metal,{rz:2.4});a81Tube(mb,[[wx,gy,zm],[sx,yb(zm-fb),zm-fb]],[0.034,0.034],8,st,MID.metal,{rz:2.4});
      a81Rod(mb,[wx*0.2,gy,zm],[wx,gy,zm],0.05,st,MID.metal,8);
      for(const k of [0.35,0.65]){const q=[sx+(wx-sx)*k,yb(zm)+(gy-yb(zm))*k,zm];a81Rod(mb,[sx*0.97,yb(zm),zm],q,0.008,dk,MID.metal,4);}
      if(y>=1918)a81Disc(mb,[wx*0.2,gy,zm],0.001,0.01,dk,MID.metal,3);
    }else{// стойка с амортизатором, подкос и створка шасси
      const top=o.legTop(Math.abs(wx)*0.82);top[0]*=sd;
      a81Tube(mb,[top,[wx*0.97,gy+r*1.1,zm],[wx*0.998,gy+0.03,zm]],[0.05,0.042,0.032],8,st,MID.metal);
      a81Rod(mb,[top[0]*0.96,top[1]+0.02,top[2]-0.14],[wx*0.98,gy+r*0.7,zm+0.02],0.018,dk,MID.metal,5);
      a81Rod(mb,[wx*0.97,gy+r*1.2,zm],[wx*0.99,gy+r*0.55,zm-0.09],0.016,dk,MID.metal,5);
      const door=[[wx*0.9,top[1]-0.01,zm+0.2],[wx*0.9,top[1]-0.01,zm-0.2],[wx*0.95,gy+r*0.9,zm-0.14],[wx*0.95,gy+r*0.9,zm+0.14]];mb.poly(door,[sd,0,0],X.under,MID.paint);mb.poly(door,[-sd,0,0],X.under,MID.paint);
      a81Rod(mb,[wx*1.0,gy,zm],[wx*1.0+sd*0.0,gy,zm],0.001,dk,MID.metal,3);}}
  if(bi){a81Rod(mb,[-gx,gy,zm],[gx,gy,zm],0.04,[60,62,66],MID.metal,8);
    if(y>=1918){const pts=[];for(let k=0;k<=8;k++){const t=k/8*2-1;pts.push([t*gx*0.96,gy,zm]);}a81Tube(mb,pts,pts.map((p,k)=>0.05+0.07*Math.sin(Math.PI*Math.min(0.99,k/8))),8,X.c0,MID.paint,{rz:1.8});}}
  if(g6){const nzp=G.gz+0.2,nr=r*0.7,nb=B.at(nzp).bot;W.push({x:0,y:gy-r*0.3,z:nzp,r:nr});a81Tube(mb,[[0,nb+0.05,nzp-0.05],[0,gy-r*0.3+nr*0.9,nzp]],[0.05,0.035],8,st,MID.metal);}
  // хвост: костыль (биплан) или колесо на стойке
  const sk=G.gear;
  if(!g6){const zs=sk.skidZ;if(bi||y<1926){const zt=B.at(zs+0.5).bot;a81Tube(mb,[[0,zt-0.0,zs+0.55],[0,(zt-sk.skidY)*0.5+zt*0.5-0.02,zs+0.22],[0,-sk.skidY+0.03,zs+0.02]],[0.035,0.04,0.035],6,X.wood,MID.wood,{rz:1.6});
      a81Rod(mb,[0,-sk.skidY+0.03,zs+0.03],[0,-sk.skidY+0.0,zs-0.12],0.05,[70,72,76],MID.metal,6);}
    else{const rt=0.1,zt=B.at(zs+0.2).bot;a81Tube(mb,[[0,zt+0.08,zs+0.2],[0,-sk.skidY+rt*1.6,zs+0.04]],[0.045,0.03],6,st,MID.metal);a81Disc(mb,[0,-sk.skidY+rt,zs],rt,0.07,[28,28,30],MID.tyre,14);}}
  out.wheelsList=W;}

// ============ обёртка: прежний строитель отдаёт всё остальное (props, disc, gear, hit, …), здесь — новая геометрия корпуса ============
const A81_SCHEMES={ff:1,fb:1,fs:1,ft:1,fm:1,fr:1,fa:1,fk:1,fh:1,fj:1,fsw:1,fjl:1,fwb:1,fsst:1,f4g:1,fx:1,fhe:1,fw:1,fp:1,fc:1};
const A81_MONO=['fa','fk','fl','fh','fj','fsw','fjl','fwb','fsst','f4g'];
const a81old3=air3dMesh;
air3dMesh=function(md,y,c){const key=air3dKey(md,y,c),had=AIR3D_CACHE.has(key),out=a81old3(md,y,c);if(had||!out||out.a81)return out;
  try{if(window.AIR81_PARTS)for(const k in window.AIR81_PARTS)delete window.AIR81_PARTS[k];const G=air3dGeo(md,y);if(!['pull','boat','push'].includes(G.lay)||!A81_SCHEMES[G.f]||G.f==='fx'&&0)return out;
    const t0=out.op.tri,pt0=out.pil?out.pil.tri:0,X=a81Ctx(md,y,c,G),mb=new MB();let R;
    if(G.f==='ff')R=a81Fighter(X,mb);else if(A81_MONO.includes(G.f))R=a81Mono(X,mb);else if(G.f==='fhe')R=a81Heli(X,mb);else if(G.f==='fw')R=a81Boat(X,mb);else if(G.f==='fp'||G.f==='fc')R=a81Push(X,mb);else R=a81Biplane(X,mb);
    // винт, колёса
    const nb=(G.f==='ff'||G.f==='fa'||G.f==='fh'||G.f==='fk'&&y>=1934)&&y>=1934?3:2,pg=G.props[0],mono=['ff','fa','fk','fl','fh'].includes(G.f);let pr=null;if(pg){const rad=pg.r,sp=mono?{r:Math.min(0.3,rad*0.2),l:Math.min(0.62,rad*0.45)}:null;pr=a81Prop(X,rad,nb,{spin:sp,spinCol:X.c0});}
    const W=R.wheelsList||[],r0=W.length?W[0].r:0.3;let whl=null;if(W.length)whl=a81Wheel(X,r0,r0*(y<1925?0.22:0.38));
    const pil=a81M(X.pm,'pil'),op=a81M(mb,'op');
    air3dFreeOne({op:out.op,pr:out.pr,pil:out.pil,ail:out.ail,elev:out.elev,rud:out.rud,whl:out.whl});
    out.op=op;if(pr)out.pr=pr;out.pil=pil;if(R.ail){out.ail=R.ail;out.ailH=R.ailH;out.ailX=R.ailX;}else{out.ail=null;delete out.ailH;}
    if(R.elev){out.elev=R.elev;out.elevH=R.elevH;}else out.elev=null;if(R.rud){out.rud=R.rud;out.rudH=R.rudH;}else out.rud=null;
    if(whl){out.whl=whl;out.wheels=W.map(w=>({x:w.x,y:w.y,z:w.z,s:w.r/r0}));}
    out.a81=1;const S=mb.sphere();out.r=Math.max(out.r,S.r);out.tri81=[t0,pt0,op.tri,pil?pil.tri:0];
  }catch(e){if(typeof errQuiet==="function")errQuiet(e);if(window.AIR81_ERR)window.AIR81_ERR.push(String(e&&e.stack||e));}
  return out;};

// ============ биплан с тянущим винтом (fb), полутораплан (fs), триплан (ft) ============
function a81Biplane(X,mb){const G=X.G,P=X.P,e=P.e,f=G.f,y=X.y,H=G.fh,Wd=G.fwd,zn=G.zn,zt=G.zt,zf=G.zf,zc=G.zc,zl=G.zl,ch=G.ch,b=G.b,gap=G.gap,big=G.big,out={};
  const rows=f==='ft'?3:(f==='fm'||f==='fr')?1:2,stg=(f==='fx'||rows===1)?0:0.35,uy=H*0.5+(f==='ft'?gap*0.95:gap*0.75),zF=zf+0.06,cool=e.cool,skin=X.c0,dark=X.dark,alu=[158,162,168],wood=hex2rgb(X.wood);
  const hasNose=f!=='fx'||G.noseEng,rotary=hasNose&&cool==='r',radial=hasNose&&cool==='a',exposed=radial&&(y<1929||e.id==='a5'||e.id==='a9'),naca=radial&&!exposed,inl=hasNose&&!rotary&&!radial;
  const R=clamp(0.28+Math.sqrt(e.hp)/40,0.32,0.75),rc=Math.max(R*1.12,H*0.5,Wd*0.5);
  // кабины: одно или два сиденья, по старым местам лётчиков
  const seats=[zc];if(P.k.seats>1||P.a.obs)seats.push(zc-(big?2.4:1.15));
  const dip=z=>{let d=0;for(const sz of seats){const u=Math.abs(z-sz);if(u<0.62)d=Math.max(d,0.13*Math.min(1,(0.62-u)/0.12));}return d;};
  const nb=3.1;
  let tbl;const T=(zz)=>(zF-zz)/(zF-zt);
  const rnd=2.25;
  const tail=[[0.50,0.62,0.38,-0.32,3.2],[0.66,0.34,0.30,-0.14,3.0],[0.84,0.17,0.26,-0.06,2.8],[1,0.1,0.3,0.04,2.4]];
  const t1=T(zn-0.9),t2=T(zn-2.2),t3=T(zn*0.1-0.6),t4=T(zt*0.45),t5=T(zt*0.8);
  const frontR=Math.min(rc/H,0.6);
  if(rotary||naca||exposed)tbl=[[0,0.9*rc*2/Wd,frontR,-frontR,rnd],[0.012,1.0*rc*2/Wd,frontR,-frontR,rnd],[Math.max(0.05,t1*0.6),1.0*rc*2/Wd,frontR,-frontR,rnd],[t1,1.0,0.5,-0.5,nb],[t2,1,0.52,-0.52,nb],[t3,0.9,0.47,-0.48,nb],[t4,0.62,0.38,-0.32,3.2],[t5,0.32,0.3,-0.12,3.0],[1,0.12,0.3,0.05,2.4]];
  else tbl=[[0,0.78,0.42,-0.42,3.4],[0.01,0.9,0.46,-0.46,3.3],[t1,1.0,0.5,-0.5,nb],[t2,1,0.52,-0.52,nb],[t3,0.9,0.47,-0.48,nb],[t4,0.62,0.38,-0.32,3.2],[t5,0.32,0.3,-0.12,3.0],[1,0.12,0.3,0.05,2.4]];
  void tail;
  const B=a81Body(tbl.filter((r,i,a)=>!i||r[0]>a[i-1][0]+0.002),zF,zt,Wd,H,false,dip);out.B=B;
  const nz=f==='fx'?28:38,zz=[];for(let k=0;k<=nz;k++){const t=Math.pow(k/nz,1.2);zz.push(zF-(zF-zt)*t);}
  // сечения у кабин и по всей длине — плотнее
  for(const sz of seats)for(const d of [0.7,0.55,0.35,0.15,0,-0.15,-0.35,-0.55,-0.7])zz.push(sz-d);
  zz.sort((a,c)=>c-a);const zs2=zz.filter((z,i,a)=>!i||a[i-1]-z>0.02);
  const K=20,metalNose=(rotary||naca||exposed),nseS=zn-0.2;
  const inCock=z=>seats.some(sz=>Math.abs(z-sz)<0.6);
  const colF=(i,j)=>{const z=zs2[Math.min(i,zs2.length-1)],a=j/K*6.2832-1.5708,sn=Math.sin(a);if(sn>0.55&&inCock(z))return [58,42,30];
    if(metalNose&&z>zn-0.15)return alu;return skin;};
  a81FuselageSkin(X,mb,B,zs2,K,colF,{capA:rotary||naca?null:dark,capB:skin});
  // кокпиты: валик по краю, приборная доска, ветровое стекло
  seats.forEach((sz,si)=>{const pts=[],hw=B.at(sz).w*0.66;for(let k=0;k<=24;k++){const a=k/24*6.2832,x=Math.cos(a)*hw,zq=sz+Math.sin(a)*0.58,s=B.at(zq);pts.push([x,s.top0+0.004+ (dip(zq)>0.001?0:0),zq]);}
    // валик — по верху палубы на уровне неповреждённого верха фюзеляжа
    a81Tube(mb,pts.map(p=>{const q=B.at(p[2]);return [p[0],q.top0-0.015+0.0,p[2]];}),0.03,6,[84,60,40],MID.leather);
    if(si===0||P.k.seats<2){// ветровое стекло
      const zw=sz+0.5,q=B.at(zw),hw2=q.w*0.62,hh=0.2,gx=[];for(let k=0;k<=8;k++){const x=-hw2+2*hw2*k/8,zq=zw-Math.pow(Math.abs(x)/hw2,2.2)*0.12;gx.push([[x,q.top0-0.02,zq+0.02],[x,q.top0-0.02+hh,zq-0.11]]);}
      a81Grid(mb,gx.map(r=>[r[0],r[1]]),{c:hex2rgb('#a9c4d0'),mat:MID.glass,closed:false,two:true,ctr:i=>[0,q.top0,zw-0.3]});
      const top=gx.map(r=>r[1]),bot=gx.map(r=>r[0]);a81Tube(mb,top,0.012,5,[40,40,44],MID.metal);a81Tube(mb,bot,0.014,5,[40,40,44],MID.metal);
      for(const k of [0,8])a81Rod(mb,gx[k][0],gx[k][1],0.014,[40,40,44],MID.metal,5);}
    // приборная доска
    const q2=B.at(sz+0.34);mb.poly([[-hw*0.85,q2.top0-0.12,sz+0.46],[hw*0.85,q2.top0-0.12,sz+0.46],[hw*0.85,q2.top0-0.01,sz+0.4],[-hw*0.85,q2.top0-0.01,sz+0.4]],[0,0.4,-1],[34,34,36],MID.matte);});
  // лётчики и оружие
  X.pilot(0,H*0.42,zc);if(seats.length>1&&f!=='fx')X.pilot(0,H*0.42,seats[1]);
  if(P.a.gun>=0.6&&!P.a.obs&&P.a.id!=='w3'){for(const sd of P.a.id==='w6'?[-0.13,0.13]:[0.11]){const z0=zn-0.95,z1=zn+0.25,s0=B.at(z0),s1=B.at(z1);a81Tube(mb,[[sd,s0.top0-0.01,z0],[sd,s1.top0+0.03,z1-0.06],[sd,s1.top0+0.035,z1+0.02]],[0.032,0.04,0.03],6,[40,40,44],MID.metal);a81Rod(mb,[sd,s1.top0+0.035,z1],[sd,s1.top0+0.035,z1+0.18],0.02,[30,30,32],MID.metal,6);}}
  if(P.a.id==='w3'){const yy=uy+0.12;a81Rod(mb,[0,yy,zl-0.5],[0,yy,zl+0.7],0.06,dark,MID.metal,6);}
  if(P.a.obs){const zo=seats[seats.length-1],q=B.at(zo),r0=0.42,pts=[];for(let k=0;k<=20;k++){const a=k/20*6.2832;pts.push([Math.cos(a)*r0,q.top0+0.035,zo+Math.sin(a)*r0]);}
    a81Tube(mb,pts,0.022,6,[88,70,48],MID.wood);a81Rod(mb,[0,q.top0+0.04,zo-0.35],[0.05,q.top0+0.34,zo-0.9],0.025,dark,MID.metal,5);a81Rod(mb,[0.05,q.top0+0.34,zo-0.9],[0.05,q.top0+0.36,zo-1.45],0.05,dark,MID.metal,6);}
  // мотор: ротативный — открытый капот с цилиндрами, звезда — цилиндры с рёбрами, рядный — радиатор и патрубки
  const zN=zF;
  if(!hasNose){a81Rev(mb,[0,0,0],[[zF-0.1,Wd*0.05],[zF-0.06,Wd*0.3],[zF-0.4,Wd*0.45]].map(q=>q),skin,MID.paint,12);}
  else if(rotary){const nc=e.hp>100?9:7;a81Rev(mb,[0,0,0],[[zN-0.34,rc*0.15],[zN-0.34,rc*0.93],[zN-0.04,rc*0.93],[zN-0.0,rc*0.97],[zN+0.0,rc*0.96],[zN-0.02,rc*0.86],[zN-0.2,rc*0.8]],alu,MID.metal,28);
    a81Rev(mb,[0,0,0],[[zN-0.3,rc*0.8],[zN-0.1,rc*0.78],[zN-0.03,rc*0.16]].reverse(),[40,40,44],MID.matte,24);
    for(let k=0;k<nc;k++){const a=k/nc*6.2832,cx=Math.cos(a)*rc*0.58,cy=Math.sin(a)*rc*0.58;a81Rod(mb,[cx,cy,zN-0.3],[cx,cy,zN-0.04],rc*0.1,[70,72,76],MID.metal,8);
      a81Rod(mb,[cx*1.05,cy*1.05,zN-0.12],[cx*1.05,cy*1.05,zN-0.02],rc*0.075,[110,112,116],MID.metal,6);}
    a81Rev(mb,[0,0,0],[[zN-0.04,0.04],[zN+0.02,0.07],[zN+0.05,0.1],[zN+0.07,0]],[96,98,102],MID.metal,10);}
  else if(exposed){const nc=e.id==='a5'?3:e.hp>200?9:7,ra=e.id==='a5'?Math.PI:6.2832;a81Rev(mb,[0,0,0],[[zN-0.4,rc*0.7],[zN-0.3,rc*0.82],[zN-0.1,rc*0.5],[zN-0.0,rc*0.32],[zN+0.02,0.0]],[70,72,78],MID.metal,18);
    for(let k=0;k<nc;k++){const a=e.id==='a5'?Math.PI*(0.15+0.7*k/(nc-1)):k/nc*6.2832,ca=Math.cos(a),sa=Math.sin(a),r1=rc*0.3,r2=rc*1.0;
      a81Rod(mb,[ca*r1,sa*r1,zN-0.14],[ca*r2,sa*r2,zN-0.14],0.085,[86,88,92],MID.metal,8);for(let q=1;q<=4;q++){const rr=r1+(r2-r1)*(0.35+q*0.15);a81Rod(mb,[ca*rr,sa*rr,zN-0.14],[ca*(rr+0.005),sa*(rr+0.005),zN-0.14],0.145,[118,120,124],MID.metal,8);}
      a81Rod(mb,[ca*r2,sa*r2,zN-0.14],[ca*(r2+0.06),sa*(r2+0.06),zN-0.14],0.1,[60,60,64],MID.metal,8);}
    a81Rev(mb,[0,0,0],[[zN-0.05,0.0],[zN+0.0,0.09],[zN+0.07,0.09],[zN+0.09,0]],[96,98,102],MID.metal,10);}
  else if(naca){a81Rev(mb,[0,0,0],[[zN-0.2,rc*0.2],[zN-0.2,rc*0.84],[zN-0.02,rc*0.9],[zN,rc*0.2]],dark,MID.matte,24);a81Rev(mb,[0,0,0],[[zN-0.05,0.0],[zN,0.08],[zN+0.06,0.08],[zN+0.08,0]],[96,98,102],MID.metal,10);}
  else{// рядный: радиатор спереди (до 1930-х), патрубки сверху и по борту
    const hw=Wd*0.39,hh=H*0.4;a81Grid(mb,[[[-hw,-hh,zN+0.0],[hw,-hh,zN+0.0]],[[-hw,hh,zN+0.0],[hw,hh,zN+0.0]]],{c:[58,52,40],mat:MID.matte,closed:false,two:true,ctr:i=>[0,0,zN-0.2]});
    for(let k=-3;k<=3;k++)mb.strip([k*hw/3.3,-hh,zN+0.004],[k*hw/3.3,hh,zN+0.004],0.012,[0,0,1],[154,118,52],MID.metal,0.003);
    for(let k=-3;k<=3;k++)mb.strip([-hw,k*hh/3.3,zN+0.004],[hw,k*hh/3.3,zN+0.004],0.012,[0,0,1],[154,118,52],MID.metal,0.003);
    const fr=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh],[-hw,-hh]].map(q=>[q[0],q[1],zN+0.015]);a81Tube(mb,fr,0.022,6,[176,138,60],MID.metal);
    for(const sd of [1,-1]){const pts=[];for(let k=0;k<=8;k++){const z=zn+0.35-k*0.28,s=B.at(z);pts.push([sd*(s.w+0.025),s.cy+s.hT*0.45,z]);}if(y<1930)a81Tube(mb,pts,0.028,6,[96,70,52],MID.metal);}
    for(let k=0;k<(e.hp>200?6:4);k++){const z=zn+0.3-k*0.22,s=B.at(z);for(const sd of [1,-1])a81Tube(mb,[[sd*0.2,s.top0-0.01,z],[sd*0.2,s.top0+0.16,z-0.02],[sd*0.2,s.top0+0.32,z-0.12]],[0.026,0.03,0.03],6,[92,66,48],MID.metal);}}
  // оттяжки капота, ремни
  if(!rotary&&!naca)for(const sd of [1,-1]){const s0=B.at(zn-0.2);a81Rod(mb,[sd*0.18,s0.top0,zn-0.5],[sd*0.18,s0.top0+0.001,zn+0.25],0.012,[60,48,36],MID.leather,4);}
  // крылья
  const x1=b/2,tiers=[];
  for(let r=0;r<rows;r++){const k=f==='fs'&&r===rows-1?0.55:1,yy=rows===1?(f==='fr'?-H*0.35:H*0.18):rows===3?uy-r*gap*0.95:r===0?uy:-H*0.42,span=r===0?x1:x1*(f==='fs'?0.92:0.97),z=zl+(r===0?stg:0)-ch*(1-k)*0.2,cc=ch*k;
    const chord=x=>{const s=x/span,q=s>0.9?Math.sqrt(Math.max(0.0064,1-Math.pow((s-0.9)/0.1,2))):1;return cc*(0.4+0.6*q);};
    const W={chord,zTE:()=>z-cc,th:()=>(rows===1?(f==='fr'?0.07:0.1):0.08),cm:0.05,y0:yy,dh:0.008,xs:[],x1:span,hi:true,ribs:0.42,ribW:0.026,nU:6};
    const nx=9;for(let q=0;q<=nx;q++)W.xs.push(span*Math.sin(q/nx*Math.PI/2));
    if(r===0){W.cut={xa:span*0.55,xb:span*0.93,c:cc*0.22};}
    // краска/металл или полотно
    a81Wing(X,mb,W);tiers.push({W,yy,span,z,cc,r});
    if(r===0){const A=a81Aileron(X,W);out.ail=A.mesh;out.ailH=A.h;out.ailX=A.x;}}
  const wTop=(t,x,zq)=>{const W=t.W,c=W.chord(Math.abs(x)),u=a81c((W.zTE(0)+c-zq)/c,0.02,0.98);return a81WingF(W,1)(Math.abs(x),u,true)[1]+0.004;},wBot=(t,x,zq)=>{const W=t.W,c=W.chord(Math.abs(x)),u=a81c((W.zTE(0)+c-zq)/c,0.02,0.98);return a81WingF(W,1)(Math.abs(x),u,false)[1]-0.004;};
  if(X.marked){for(const [t,top] of [[tiers[0],true],[tiers[rows-1],false]]){const xm=t.span*0.7,zm=t.W.zTE(0)+t.W.chord(xm)*0.5,rr=Math.min(t.cc*0.38,0.8);let ym=-9,yn=9;for(let k=0;k<=8;k++){const zq=zm-rr+2*rr*k/8;for(const dx of [-rr,0,rr]){ym=Math.max(ym,wTop(t,xm+dx,zq));yn=Math.min(yn,wBot(t,xm+dx,zq));}}
      for(const sd of [-1,1])X.mark(mb,sd*xm,0,zm,rr,top?[0,1,0]:[0,-1,0],(x,z)=>top?wTop(t,x,z)+0.002:wBot(t,x,z)-0.002);}
    const zq=zt*0.4;for(const sd of [1,-1])X.mark(mb,0,0,zq,Math.min(H*0.32,0.55),[sd,0,0],null,(yq,zz2)=>sd*(B.side(zz2,yq)+0.006));}
  // стойки и расчалки между крыльями
  {const stt=[88,70,50],stw=X.mono?[170,172,176]:stt;void stw;const wire=(a,c)=>a81Rod(mb,a,c,0.014,[70,72,76],MID.metal,4);
    const atW=(t,x,zq,up)=>{const W=t.W,x2=Math.abs(x);const c=W.chord(x2),u=a81c((W.zTE(0)+c-zq)/c,0.1,0.9);return a81WingF(W,Math.sign(x)||1)(x2,u,up);};
    const lower=tiers[rows-1],upper=tiers[0];
    const bays=f==='fx'?[b*0.18,b*0.31,b*0.43]:b>11?[b*0.24,b*0.42]:[b*0.4];
    for(const sd of [-1,1]){
      for(let r=0;r<rows-1;r++){const tU=tiers[r],tL=tiers[r+1];
        for(const xs of bays){const zf1=zl-0.15,zr1=zl-ch+0.15,zfu=zf1+(r===0?stg:0),zru=zr1+(r===0?stg:0);
          if(f==='fs'){const pu=atW(tU,sd*xs,zfu-0.02,false),pu2=atW(tU,sd*xs,zru+0.02,false),pl=atW(tL,sd*xs*0.95,zl-ch*0.3,true);
            a81Tube(mb,[pl,pu],[0.03,0.03],8,stt,MID.wood,{rz:2.2});a81Tube(mb,[pl,pu2],[0.03,0.03],8,stt,MID.wood,{rz:2.2});}
          else{const a1=atW(tL,sd*xs,zf1,true),a2=atW(tU,sd*xs,zfu,false),b1=atW(tL,sd*xs,zr1,true),b2=atW(tU,sd*xs,zru,false);
            a81Tube(mb,[a1,a2],[0.032,0.032],8,stt,MID.wood,{rz:2.3});a81Tube(mb,[b1,b2],[0.032,0.032],8,stt,MID.wood,{rz:2.3});
            wire(a1,b2);wire(b1,a2);
            // несущие и обратные расчалки к фюзеляжу
            if(r===0){const ytop=B.at(zf1).top0,ybot=B.at(zf1).bot;wire([sd*Wd*0.3,ytop,zfu-0.02],a1);wire([sd*Wd*0.3,ybot,zf1],a2);
              const ytr=B.at(zr1).top0,ybr=B.at(zr1).bot;wire([sd*Wd*0.3,ytr,zru-0.02],b1);wire([sd*Wd*0.3,ybr,zr1],b2);}}}}
      // кабанные стойки к верхнему крылу
      if(rows>1){const cy0=B.at(zl-0.2).top0,cy1=B.at(zl-ch*0.7).top0;
      for(const [zq,ty] of [[zl-0.2,cy0],[zl-ch*0.7,cy1]]){const zu=zq+stg,pu=atW(upper,sd*0.45,zu,false);a81Tube(mb,[[sd*0.3,ty-0.03,zq],[pu[0],pu[1]+0.0,pu[2]]],[0.032,0.03],8,stt,MID.wood,{rz:2});}}}
    if(rows===1&&f==='fm'){const t0=tiers[0],ky=H*0.5+1.0,zk=zl-ch*0.3,yb2=-H*0.5-0.5;for(const sd of [-1,1]){const q=B.at(zk);a81Tube(mb,[[sd*0.2,q.top0-0.03,zk],[0,ky,zk]],[0.03,0.025],6,stt,MID.wood,{rz:1.6});
        for(const xs of [b*0.22,b*0.4]){const pt=atW(t0,sd*xs,zk,true),pb=atW(t0,sd*xs,zk,false);wire([0,ky,zk],pt);wire([0,yb2,zk],pb);}}}}
  if(f==='fx')G.props.forEach(p=>{if(!p.eng)return;const Rn=Math.max(R*0.9,0.38),yv=p.eng[1];a81Cowl(X,mb,p.eng[0],yv,p.z-0.1,Rn,2.0,skin);
    const up=tiers[0],lo=tiers[1],sd=Math.sign(p.eng[0]);for(const zq of [p.z-0.5,p.z-1.2]){a81Tube(mb,[[p.eng[0],yv+Rn*0.9,zq],[p.eng[0],tiers[0].yy-0.05,zq+0.3]],[0.03,0.03],6,[88,70,50],MID.wood,{rz:2});a81Tube(mb,[[p.eng[0],yv-Rn*0.9,zq],[p.eng[0],tiers[1].yy+0.05,zq+0.3]],[0.03,0.03],6,[88,70,50],MID.wood,{rz:2});void up;void lo;void sd;}});
  // хвост
  {const hs=clamp(b*0.17,1.2,4.2)*(big?1.35:1),hc=clamp(ch*0.7,0.7,2.2)*(big?1.35:1),T=a81Tail(X,mb,{hs,hc,z:zt+(big?2.2:1.4),yy:H*0.2,fh2:clamp(hc*1.1,0.8,2.6)*(big?1:1),col:skin});Object.assign(out,T);
    // расчалки стабилизатора к килю
    const zT=zt+(big?2.2:1.4);for(const sd of [-1,1]){a81Rod(mb,[0,H*0.2+clamp(hc*1.1,0.8,2.6)*0.78,zT-hc*0.2],[sd*hs*0.85,H*0.2,zT+hc*0.1],0.012,[70,72,76],MID.metal,4);a81Rod(mb,[0,-0.0,zT],[sd*hs*0.85,H*0.2,zT+hc*0.1],0.012,[70,72,76],MID.metal,4);}}
  if(P.a.bomb>0){const nb=Math.min(8,Math.ceil(P.a.bomb/60));for(let i=0;i<nb;i++){const sd=i%2?1:-1,z=zl-0.3-Math.floor(i/2)*0.55;pBlob(mb,sd*0.25,-H*0.5-0.18,z,0.1,0.1,0.32,'#3d4034',()=>0.5,0,MID.paint);}}
  a81Gear(X,mb,out,{B,bi:true});
  return out;}

// ============ свободнонесущие монопланы: fa, fk, fh, fj, fsw, fjl (поршневые и реактивные, с гондолами) ============
function a81Canopy(X,mb,B,zc,skin,sc){sc=sc||1;const hi=true,cz=[zc+0.66,zc+0.5,zc+0.25,zc-0.1,zc-0.5,zc-0.92,zc-1.3],ch0=[0.0,0.22,0.4,0.46,0.41,0.27,0.0].map(v=>v*sc),hf=b81Mono(cz.slice().reverse().map((z,i)=>[z,ch0[ch0.length-1-i]])),Kc=12,rows=[],ctr=[],zs2=[];
  for(let k=0;k<=12;k++)zs2.push(cz[0]-(cz[0]-cz[cz.length-1])*k/12);
  const pt=(z,k)=>{const s=B.at(z),h=Math.max(0.001,hf(z)),wc=s.w*0.84,base=s.top-0.02,a=k/Kc*Math.PI,c=Math.cos(a),sn=Math.sin(a);return [wc*c*(0.65+0.35*Math.min(1,h/0.3)),base+h*Math.pow(sn,0.85),z];};
  for(const z of zs2){const row=[];for(let k=0;k<=Kc;k++)row.push(pt(z,k));rows.push(row);ctr.push([0,B.at(z).top-0.02,z]);}
  a81Grid(mb,rows,{c:hex2rgb('#6f8ea0'),mat:MID.glass,ctr:i=>ctr[i],closed:false,two:true});
  for(const z of [zc+0.5,zc-0.1,zc-0.55,zc-0.95]){const pts=[];for(let k=0;k<=10;k++){const q=pt(z,k*Kc/10);pts.push([q[0],q[1]+0.006,q[2]]);}a81Tube(mb,pts,0.014,5,skin,MID.paint);}
  const top=[];for(let k=0;k<=10;k++){const z=cz[0]-(cz[0]-cz[cz.length-1])*k/10;top.push([0,pt(z,Kc/2)[1]+0.004,z]);}a81Tube(mb,top,0.012,5,skin,MID.paint);}
// точка на поверхности фюзеляжа: z, угол a (0 — правый борт, π/2 — верх), lift — выступ наружу
function a81Surf(B,z,a,lift){const s=B.at(z),c=Math.cos(a),sn=Math.sin(a),x=s.w*a81pw(c,2/(sn>=0?s.nT:s.nB)),y=s.cy+(sn>=0?s.hT*Math.pow(Math.abs(sn),2/s.nT):-s.hB*Math.pow(Math.abs(sn),2/s.nB));
  const k=1+(lift||0)/Math.max(0.2,s.w);return [x*k,s.cy+(y-s.cy)*k,z];}
// остекление по поверхности: z0..z1, углы a0..a1, nr×nc стёкол с переплётом
function a81Glaze(X,mb,B,z0,z1,a0,a1,nr,nc,col,frame){const rows=[];for(let i=0;i<=nr;i++){const z=z0+(z1-z0)*i/nr,row=[];for(let j=0;j<=nc;j++)row.push(a81Surf(B,z,a0+(a1-a0)*j/nc,0.012));rows.push(row);}
  a81Grid(mb,rows,{c:hex2rgb(col),mat:MID.glass,closed:false,two:true,ctr:i=>[0,B.at(rows[i][0][2]).cy,rows[i][0][2]]});
  for(let j=0;j<=nc;j++){const pts=rows.map(r=>[r[j][0],r[j][1],r[j][2]]);a81Tube(mb,pts,0.014,4,frame,MID.metal);}
  for(let i=0;i<=nr;i+=nr)a81Tube(mb,rows[i],0.014,4,frame,MID.metal);}
// капот поршневого мотора: кольцо с кромкой, тёмный воздухозаборник, зализ к гондоле
function a81Cowl(X,mb,x,yv,zFront,Rn,len,col){const mat=X.metalSkin?MID.metal:MID.paint,lc=X.metalSkin?[188,192,196]:col;
  a81Rev(mb,[x,yv,zFront],[[0.0,Rn*0.66],[-0.025,Rn*0.9],[-0.08,Rn*0.99],[-0.22,Rn*1.0],[-len*0.35,Rn*0.96],[-len*0.6,Rn*0.74],[-len*0.85,Rn*0.36],[-len,Rn*0.14]].map(q=>[q[0],q[1]]),col,mat,22);
  a81Rev(mb,[x,yv,zFront],[[-0.04,Rn*0.66],[-0.12,Rn*0.62],[-0.12,0.02]],[28,28,30],MID.matte,16);
  // цилиндры мотора за кромкой и створки охлаждения
  for(let k=0;k<9;k++){const a=k/9*6.2832;a81Rod(mb,[x+Math.cos(a)*Rn*0.45,yv+Math.sin(a)*Rn*0.45,zFront-0.14],[x+Math.cos(a)*Rn*0.45,yv+Math.sin(a)*Rn*0.45,zFront-0.05],Rn*0.1,[82,84,88],MID.metal,6);}
  const rp=[];for(let k=0;k<=18;k++){const a=k/18*6.2832;rp.push([x+Math.cos(a)*Rn*0.965,yv+Math.sin(a)*Rn*0.965,zFront-len*0.34]);}a81Tube(mb,rp,0.012,4,a81mul(col,0.55),MID.matte);void lc;}
function a81Pod(X,mb,x,yv,zFront,Rp,len,col,cone){const mat=X.metalSkin?MID.metal:MID.paint;
  a81Rev(mb,[x,yv,zFront],[[0.0,Rp*0.84],[-0.04,Rp*0.96],[-0.12,Rp*1.0],[-len*0.35,Rp*1.01],[-len*0.75,Rp*0.88],[-len*0.95,Rp*0.62],[-len,Rp*0.56]],col,mat,22);
  a81Rev(mb,[x,yv,zFront],[[-0.03,Rp*0.84],[-Rp*0.5,Rp*0.78],[-Rp*0.5,0.02]],[26,26,28],MID.matte,18);
  if(cone)a81Rev(mb,[x,yv,zFront],[[-Rp*0.25,0.0],[-Rp*0.25,Rp*0.1],[Rp*0.35,Rp*0.0]].reverse().concat([]),[150,152,158],MID.metal,12);
  a81Rev(mb,[x,yv,zFront-len],[[0,Rp*0.56],[-0.18,Rp*0.5],[-0.4,Rp*0.34],[-0.4,0.02]],[54,50,52],MID.metal,16);}
function a81Mono(X,mb){const G=X.G,P=X.P,e=P.e,f=G.f,Wd0=G.fwd,H0=G.fh,zn=G.zn,zt=G.zt,zF=G.zf+0.08,zc=G.zc,zl=G.zl,ch=G.ch,b=G.b,big=G.big,y=X.y,out={},jet=!!e.jet,skin=X.c0,dark=X.dark;
  const M6=(typeof AIR_MONO60!=='undefined'&&AIR_MONO60[f])||{},sw=M6.sw||0,dih=M6.dih===undefined?(f==='fk'?0.004:0.03):M6.dih,hiWing=f==='fl'||f==='fk'&&P.m.id!=='m4',closed=!!P.k.closed;
  const Lf=zF-zt,fighter=f==='fj'||f==='fsw'||f==='f4g',bomber=f==='fh'||(X.md.role==='bomb'),liner=!fighter;
  // пропорции фюзеляжа по назначению: диаметр ≈ 1/8,5 (транспорт), 1/9 (бомбардировщик), 1/10,5 (лайнер) длины; истребители — как было
  const D=fighter?Wd0:Math.max(Wd0,Lf/(f==='fsst'?13:f==='fwb'?7.5:f==='fjl'?10.5:f==='fh'?9:8.5)),Wd=D,H=fighter?H0:D*1.05;
  const noseEng=G.noseEng&&!jet&&G.props.length>0,R=clamp(0.28+Math.sqrt(e.hp)/40,0.32,0.75),rN=Math.max(R*1.12,0.5,fighter?0:Wd*0.4),wy0=hiWing?H0*0.55:f==='fk'?-H0*0.38:-H0*0.3;
  const dy=noseEng||fighter?0:hiWing?(wy0-0.12)-H/2:H*0.3;
  const glassNose=bomber&&!noseEng&&!jet,tN=Math.min(rN/H,0.6);
  const wf=[[0,0.3],[0.012,0.56],[0.04,0.8],[0.1,0.94],[0.2,1],[0.58,1],[0.72,0.8],[0.85,0.5],[0.95,0.26],[1,0.14]];
  let tbl;
  if(fighter)tbl=[[0,jet&&!G.pods.length?0.4:0.25,0.2,-0.2,2],[0.03,0.62,0.34,-0.34,2],[0.12,0.9,0.46,-0.46,2.2],[0.28,1,0.5,-0.5,2.3],[0.5,0.97,0.5,-0.49,2.3],[0.62,0.78,0.42,-0.4,2.1],[0.76,0.52,0.32,-0.26,2],[0.9,0.26,0.2,-0.1,2],[1,0.14,0.12,-0.02,2]];
  else if(noseEng){const r0=rN*2/Wd;tbl=[[0,0.9*r0,tN,-tN,2.2],[0.01,1.04*r0,tN*1.02,-tN*1.02,2.2],[0.05,1.04*r0,tN*1.02,-tN*1.02,2.2]].concat(wf.slice(3).map((q,i)=>[Math.max(0.1,q[0]+0.06*(1-q[0])),q[1],0.5*q[1],-0.5*q[1]+0.16*Math.max(0,(q[0]-0.6)/0.4),2.2]));}
  else tbl=wf.map(q=>[q[0],q[1],0.5*q[1],-0.5*q[1]+0.16*Math.max(0,(q[0]-0.6)/0.4),2.2]);
  tbl=tbl.filter((r,i,a)=>!i||r[0]>a[i-1][0]+0.003);
  const B=a81Body(tbl,zF,zt,Wd,H,false,null,dy);out.B=B;
  const zJ=glassNose?zF-Lf*0.075:zF,zz=[],nz=bomber?28:40;for(let k=0;k<=nz;k++)zz.push(zJ-(zJ-zt)*Math.pow(k/nz,1.15));
  const K=bomber?18:22,under=X.under,colF=(i,j)=>{const a=j/K*6.2832-1.5708;return Math.sin(a)<-0.4?under:skin;};
  a81FuselageSkin(X,mb,B,zz,K,colF,{capA:glassNose?[40,44,48]:skin,capB:skin});
  // нос: капот мотора; стеклянный нос бомбардировщика; воздухозаборник реактивного
  if(noseEng)a81Rev(mb,[0,0,0],[[zF-0.2,rN*0.2],[zF-0.2,rN*0.84],[zF-0.02,rN*0.9],[zF,rN*0.2]],dark,MID.matte,22);
  if(glassNose){const rr=[];for(let k=0;k<=5;k++){const z=zF-(zF-zJ)*k/5,s=B.at(z);rr.push(a81Ring(z,0,s.cy,s.w*1.004,s.hT*1.004,s.hB*1.004,K,s.nT,s.nB));}
    a81Grid(mb,rr,{c:hex2rgb('#9fb8c6'),mat:MID.glass,two:true,ctr:i=>[0,B.at(zF-(zF-zJ)*i/5).cy,zF-(zF-zJ)*i/5],capA:hex2rgb('#9fb8c6')});
    for(const q of [0,5,9,14]){const pts=rr.map(r=>r[q%K]);a81Tube(mb,pts,0.014,4,[48,50,54],MID.metal);}
    const sN=B.at(zF-(zF-zJ)*0.5);void sN;}
  if(jet&&!G.pods.length){const zi=zF-0.02,ri=Wd*0.16;a81Rev(mb,[0,0,0],[[zi,ri*1.0],[zi-0.4,ri*0.85],[zi-0.4,0.01]],dark,MID.matte,14);
    a81Rev(mb,[0,0,0],[[zt+0.3,Wd*0.2],[zt-0.12,Wd*0.15],[zt-0.3,Wd*0.1],[zt-0.3,0.01]],[48,46,48],MID.metal,14);}
  // кабина
  const dk='#2d3e4a',gl=liner&&y>=1930?dk:'#9fb8c6',fr=[44,46,50];
  if(fighter){a81Canopy(X,mb,B,zc,skin,1);X.pilot(0,H*0.42,zc);if(!closed&&(P.k.seats>1||P.a.obs))X.pilot(0,H*0.42,zc-1.15);}
  else{// остекление пилотов спереди сверху и по бортам
    const zw1=zc-0.3,zw0=zc+0.95;a81Glaze(X,mb,B,zw0,zw1,Math.PI/2+1.05,Math.PI/2-1.05,2,5,gl,fr);
    for(const sd of [1,-1]){const a=sd>0?0.62:Math.PI-0.62;a81Glaze(X,mb,B,zw0-0.1,zw1-0.2,a+(sd>0?0.38:-0.38),a-(sd>0?0.38:-0.38),1,2,gl,fr);}
    if(!closed){const ty=B.at(zc).top0-0.14;X.pilot(0,ty,zc);if(!bomber&&(P.k.seats>1||P.a.obs))X.pilot(0,ty,zc-(big?2.4:1.15));}
    if(closed||P.k.seats>2){const sp=Math.max(0.75,D*0.36),zE=zt+Lf*0.3;for(let z=zc-1.6;z>zE;z-=sp)for(const sd of [1,-1]){const a=sd>0?0.3:Math.PI-0.3,dA=0.07,ha=0.2;
        const q=(zq,aq)=>a81Surf(B,zq,aq,0.012),W1=[q(z+ha,a-dA),q(z-ha,a-dA),q(z-ha,a+dA),q(z+ha,a+dA)];mb.poly(sd>0?W1:W1.slice().reverse(),[sd,0,0],hex2rgb('#9fb8c6'),MID.glass);}}
    if(bomber&&!noseEng){const zq=zc-3.2,s=B.at(zq);a81Rev(mb,[0,s.top0,zq],[[0,0.0],[0.12,0.3],[0.4,0.3],[0.75,0.0]].map(q=>[q[0]-0.37,q[1]]),hex2rgb('#9fb8c6'),MID.glass,8);}}
  // крыло
  const wy=wy0,x1=b/2,cR=f==='fjl'?ch*1.25:ch,zLE0=zl+(sw?cR*0.25:0)+(f==='fk'?0.2:0),lerp=x=>x/x1,tip=s=>s>0.9?Math.sqrt(Math.max(0.0036,1-Math.pow((s-0.9)/0.1,2))):1;
  const chord=x=>Math.max(0.12,cR*(1-(sw?0.55:0.4)*lerp(x))*tip(lerp(x))),zLE=x=>zLE0-x*sw*0.8-(cR-chord(x))*0.5;
  const W={chord,zTE:x=>zLE(x)-chord(x),th:x=>(jet?0.09:0.12)-0.03*lerp(x),cm:jet?0.02:0.035,y0:wy,dh:dih,xs:[],x1,hi:true,ribs:1.2,ribW:0.018,nU:7,mat:X.metalSkin?MID.metal:undefined};
  const nx=12;for(let k=0;k<=nx;k++)W.xs.push(x1*Math.sin(k/nx*Math.PI/2));W.cut={xa:x1*0.6,xb:x1*0.93,c:cR*0.14};
  a81Wing(X,mb,W);const A=a81Aileron(X,W);out.ail=A.mesh;out.ailH=A.h;out.ailX=A.x;
  const surfY=(x,z,up)=>{const c=chord(Math.abs(x)),u=a81c((zLE(Math.abs(x))-z)/c,0.02,0.98);return a81WingF(W,1)(Math.abs(x),u,up)[1]+(up?0.003:-0.003);};
  if(X.marked){const xm=x1*0.72,zm=W.zTE(xm)+chord(xm)*0.5,rr=Math.min(cR*0.38,0.8);for(const sd of [-1,1]){X.mark(mb,sd*xm,0,zm,rr,[0,1,0],(x,z)=>surfY(x,z,true));X.mark(mb,sd*xm,0,zm,rr,[0,-1,0],(x,z)=>surfY(x,z,false));}
    for(const sd of [1,-1])X.mark(mb,0,0,zt*0.4,Math.min(H*0.32,0.55),[sd,0,0],null,(yq,zq)=>sd*(B.side(zq,yq)+0.006));}
  if(hiWing)for(const sd of [-1,1]){const xa=b*0.18,pt=[sd*xa,surfY(xa,zl-ch*0.35,false),zl-ch*0.35],q=B.at(zl-ch*0.35);a81Tube(mb,[[sd*q.w*0.8,q.bot+0.2,zl-ch*0.35],pt],[0.04,0.035],8,[88,90,96],MID.metal,{rz:2.2});}
  // моторы: капоты с винтами в крыле; реактивные подвески
  if(G.pods.length)G.pods.forEach(q=>{const x=q[0],Rp=clamp(b*0.022,0.42,0.9),len=Math.max(2.4,Rp*4.6),zq=zLE(Math.abs(x))+Rp*1.1,yv=surfY(x,zq-len*0.4,false)-Rp-0.1;
      a81Pod(X,mb,x,yv,zq,Rp,len,skin,f==='fj');a81Tube(mb,[[x,yv+Rp*0.9,zq-len*0.4],[x,surfY(x,zq-len*0.4,false)+0.03,zq-len*0.4]],[Rp*0.18,Rp*0.14],8,skin,MID.paint,{rz:3});});
  else G.props.forEach(p=>{if(!p.eng)return;const x=p.eng[0],Rn=Math.max(R*1.12,0.46),zte=W.zTE(Math.abs(x)),len=Math.max(2.4,(p.z-0.1)-(zte-0.7));a81Cowl(X,mb,x,p.eng[1],p.z-0.1,Rn,len,skin);});
  // хвост
  {const hs=clamp(b*0.17,1.2,4.2)*(big?1.35:1),hc=clamp(ch*0.7,0.7,2.2)*(big?1.35:1),T=a81Tail(X,mb,{hs,hc,z:zt+(big?2.2:1.4),yy:B.at(zt+1.4).cy+H*0.05,fh2:clamp(hc*1.1,0.8,2.6)*(big?1.35:1),col:skin});Object.assign(out,T);}
  if(P.a.bomb>0&&!bomber){const nb=Math.min(8,Math.ceil(P.a.bomb/60));for(let i=0;i<nb;i++){const sd=i%2?1:-1,z=zl-0.3-Math.floor(i/2)*0.55;pBlob(mb,sd*0.25,-H*0.5-0.18,z,0.1,0.1,0.32,'#3d4034',()=>0.5,0,MID.paint);}}
  const gzz=G.gz;a81Gear(X,mb,out,{B,legTop:(x)=>{const nx=G.props.find(p=>p.eng&&Math.abs(p.eng[0]-x)<1.2);return [x,Math.min(surfY(x,gzz,false),B.at(gzz).bot+0.25)+0.02,gzz+0.05];}});
  return out;}

// ============ вертолёт одновинтовой схемы (fhe): кабина-капля, хвостовая балка, несущий и рулевой винты ============
function a81Heli(X,mb){const G=X.G,P=X.P,Wd=Math.max(G.fwd,1.25),H=Math.max(G.fh,1.4),zF=G.zf+0.2,zt=G.zt,zc=G.zc,R0=G.b*0.5,skin=X.c0,out={},Lc=Math.min(G.L*0.5,4.2);
  const zB=zF-Lc;// конец кабины
  const tbl=[[0,0.36,0.26,-0.3,2],[0.04,0.7,0.4,-0.42,2],[0.14,0.94,0.5,-0.5,2.2],[0.4,1,0.5,-0.5,2.3],[0.72,0.8,0.42,-0.4,2.2],[0.9,0.4,0.25,-0.22,2],[1,0.2,0.12,-0.1,2]];
  const B=a81Body(tbl,zF,zB,Wd,H,false,null,0);out.B=B;
  const zz=[];for(let k=0;k<=18;k++)zz.push(zF-(zF-zB)*Math.pow(k/18,1.1));
  a81FuselageSkin(X,mb,B,zz,18,(i,j)=>Math.sin(j/18*6.2832-1.5708)<-0.4?X.under:skin,{capA:skin,capB:skin});
  // стёкла: фонарь спереди и по бортам
  a81Glaze(X,mb,B,zF-0.15,zc-0.5,Math.PI/2+1.45,Math.PI/2-1.45,3,6,'#9fb8c6',[44,46,50]);
  for(const sd of [1,-1]){const a=sd>0?0.25:Math.PI-0.25;a81Glaze(X,mb,B,zc+0.6,zB+0.5,a+(sd>0?0.45:-0.45),a-(sd>0?0.45:-0.45),2,2,'#9fb8c6',[44,46,50]);}
  if(!P.k.closed)X.pilot(0,H*0.3,zc);
  // хвостовая балка и киль, стабилизатор
  const zE=zt+0.2,pts=[];for(let k=0;k<=6;k++){const z=zB+0.2-(zB+0.2-zE)*k/6;pts.push([0,0.1-0.05*k/6*0+0.12*k/6,z]);}
  a81Tube(mb,pts,pts.map((p,k)=>0.26-0.17*k/6),10,skin,MID.paint);
  const T=a81Tail(X,mb,{hs:1.0,hc:0.8,z:zE+0.9,yy:0.25,fh2:1.1,col:skin});Object.assign(out,T);
  // рулевой винт на борту у хвоста
  {const zr=zE+0.35,yr=0.9;a81Rod(mb,[0.26,yr,zr],[0.34,yr,zr],0.12,[50,52,56],MID.metal,8);for(const sg of [1,-1])a81Tube(mb,[[0.36,yr,zr],[0.36,yr+sg*0.9,zr]],[0.03,0.02],4,[40,40,44],MID.metal,{rz:4});}
  // несущий винт: вал, втулка, три лопасти
  {const my=B.at(zc).top0+0.5,mz=zc-0.2;a81Tube(mb,[[0,B.at(zc).top0-0.1,mz],[0,my,mz]],[0.14,0.1],10,[56,58,62],MID.metal);a81Rev(mb,[0,my,mz],[[0.0,0.0],[0.12,0.22],[0.3,0.2],[0.36,0]].map(q=>[q[0]-0.18,q[1]]),[60,62,66],MID.metal,10);
    for(let k=0;k<3;k++){const a=k/3*6.2832+0.5,ca=Math.cos(a),sa=Math.sin(a),pp=[];for(let q=0;q<=4;q++){const r=0.3+(R0-0.3)*q/4;pp.push([ca*r,my+0.05-0.05*q/4,mz+sa*r]);}a81Tube(mb,pp,[0.025,0.025,0.022,0.02,0.015],4,[38,38,42],MID.metal,{rz:7});}}
  // посадочные лыжи (колёса — по прежней раскладке G)
  out.wheelsList=[];const gy=-(G.gear.gearY)+0.05;for(const sd of [-1,1]){a81Tube(mb,[[sd*0.75,gy,zc+1.0],[sd*0.75,gy,zc-1.0]],0.035,6,[60,62,66],MID.metal);for(const zq of [zc+0.6,zc-0.6])a81Tube(mb,[[sd*0.75,gy,zq],[sd*0.45,-H*0.45,zq]],0.03,6,[60,62,66],MID.metal);}
  return out;}

// ============ летающая лодка (fw) и толкающие «этажерки»/«утка» (fp, fc) ============
// крыло постоянной хорды со скруглёнными концами, элерон по желанию; возвращает W для расчёта высот
function a81Tier(X,mb,o){const x1=o.x1,cc=o.cc,chord=x=>{const s=x/x1,q=s>0.9?Math.sqrt(Math.max(0.0064,1-Math.pow((s-0.9)/0.1,2))):1;return cc*(0.4+0.6*q);};
  const W={chord,zTE:()=>o.z-cc,th:()=>o.th||0.08,cm:0.05,y0:o.yy,dh:o.dh===undefined?0.008:o.dh,xs:[],x1,hi:true,ribs:o.ribs===undefined?0.42:o.ribs,ribW:0.026,nU:6};
  for(let q=0;q<=9;q++)W.xs.push(x1*Math.sin(q/9*Math.PI/2));if(o.cut)W.cut={xa:x1*0.55,xb:x1*0.93,c:cc*0.22};
  a81Wing(X,mb,W);W.at=(x,zq,up)=>{const c=W.chord(Math.abs(x)),u=a81c((W.zTE(0)+c-zq)/c,0.1,0.9);return a81WingF(W,Math.sign(x)||1)(Math.abs(x),u,up);};return W;}
const a81St=(mb,a,b,r)=>a81Tube(mb,[a,b],[r||0.032,r||0.032],8,[88,70,50],MID.wood,{rz:2.3}),a81Wr=(mb,a,b)=>a81Rod(mb,a,b,0.014,[70,72,76],MID.metal,4);
function a81Float(mb,x,y,z,len,r,col){a81Rev(mb,[x,y,z],[[len,0.0],[len*0.8,r*0.6],[len*0.4,r],[-len*0.4,r],[-len*0.8,r*0.6],[-len,0.0]],col,MID.paint,10);}
function a81Boat(X,mb){const G=X.G,P=X.P,e=P.e,b=G.b,ch=G.ch,hl=G.hl,hw=G.fwd*0.9,hh=G.fh*0.9,z0=hl*0.42,z1=-hl*0.58,ly=G.ly,uy=G.uy,y=X.y,out={},skin=X.c0,R=clamp(0.28+Math.sqrt(e.hp)/40,0.32,0.75);
  // корпус: лодка с килевой линией и реданом, борта выше воды
  const st=[[z0+0.6,0.14,0.45,-0.4],[z0+0.15,hw*0.8,hh*0.8,-0.85],[z0*0.3,hw,hh,-1.05],[-0.14,hw,hh,-1.05],[-0.2,hw*0.98,hh*0.95,-0.88],[z1*0.5,hw*0.7,hh*0.75,-0.62],[z1*0.85,hw*0.4,hh*0.5,-0.3],[z1,0.1,0.3,-0.1]],rows=[],ctr=[];
  const ex=[];for(let i=0;i<st.length-1;i++){ex.push(st[i]);const a=st[i],c=st[i+1];if(a[0]-c[0]>0.8){for(const t of [0.33,0.66])ex.push([a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t,a[3]+(c[3]-a[3])*t]);}}ex.push(st[st.length-1]);
  for(const [z,w,h,yb] of ex){rows.push(a81Ring(z,0,yb+h/2,w,h/2,h/2,18,2.2,1.5));ctr.push([0,yb+h/2,z]);}
  a81Grid(mb,rows,{col:(i,j)=>{const a=j/18*6.2832-1.5708;return Math.sin(a)<-0.25?a81mul(skin,0.6):skin;},mat:X.metalSkin?MID.metal:MID.paint,ctr:i=>ctr[i],capA:skin,capB:skin});
  // кабина в носу: валик, стекло, двое лётчиков
  const zq=z0-0.6,sq=hh*0.5-1.05+hh*0.0;void sq;const ty=-1.05+hh;
  const pts=[];for(let k=0;k<=24;k++){const a=k/24*6.2832;pts.push([Math.cos(a)*hw*0.55,ty-0.02,zq+Math.sin(a)*0.7]);}a81Tube(mb,pts,0.03,6,[84,60,40],MID.leather);
  a81Grid(mb,[[[-hw*0.5,ty,zq+0.62],[hw*0.5,ty,zq+0.62]],[[-hw*0.45,ty+0.3,zq+0.5],[hw*0.45,ty+0.3,zq+0.5]]],{c:hex2rgb('#a9c4d0'),mat:MID.glass,closed:false,two:true,ctr:i=>[0,ty,zq]});
  X.pilot(0.35,0.25,zq);X.pilot(-0.35,0.25,zq);
  // крылья
  const zl=ch*0.4,Wu=a81Tier(X,mb,{x1:b/2,z:zl,cc:ch,yy:uy,th:0.08,cut:1}),Wl=a81Tier(X,mb,{x1:b*0.46,z:zl,cc:ch,yy:ly+0.1,th:0.08,dh:0.012});
  const A=a81Aileron(X,Wu);out.ail=A.mesh;out.ailH=A.h;out.ailX=A.x;
  for(const sd of [-1,1])for(const xs of [b*0.2,b*0.38]){const f1=zl-0.15,r1=zl-ch+0.2;const a1=Wl.at(sd*xs,f1,true),a2=Wu.at(sd*xs,f1,false),b1=Wl.at(sd*xs,r1,true),b2=Wu.at(sd*xs,r1,false);a81St(mb,a1,a2);a81St(mb,b1,b2);a81Wr(mb,a1,b2);a81Wr(mb,b1,a2);}
  // моторы между крыльями на стойках
  G.props.forEach(p=>{const Rn=Math.max(R*0.9,0.4);a81Cowl(X,mb,p.x,p.y,p.z-0.1,Rn,1.9,skin);for(const zq2 of [p.z-0.5,p.z-1.2]){a81St(mb,[p.x,p.y+Rn*0.9,zq2],[p.x,uy-0.05,zq2+0.3],0.03);a81St(mb,[p.x,p.y-Rn*0.9,zq2],[p.x,ly+0.12,zq2+0.3],0.03);}});
  // подкрыльевые поплавки и стойки к корпусу
  for(const sd of [-1,1]){a81Float(mb,sd*b*0.4,ly-0.35,ch*0.1,0.9,0.3,X.under);a81St(mb,[sd*b*0.4,ly-0.15,ch*0.1+0.3],Wl.at(sd*b*0.4,ch*0.1+0.3,false));a81St(mb,[sd*b*0.4,ly-0.15,ch*0.1-0.3],Wl.at(sd*b*0.4,ch*0.1-0.3,false));
    a81St(mb,[sd*hw*0.6,-0.2,0.5],Wl.at(sd*1.2,0.5,false));}
  // хвост
  {const hs=clamp(b*0.17,1.2,4.2)*1.15,hc=clamp(ch*0.7,0.7,2.2)*1.15,T=a81Tail(X,mb,{hs,hc,z:z1+1.4,yy:0.9,fh2:clamp(hc*1.1,0.8,2.6)*1.15,col:skin});Object.assign(out,T);
    a81Tube(mb,[[0,-0.1,z1+0.6],[0,0.5,z1+1.3],[0,0.9,z1+1.6]],[0.1,0.08,0.06],8,skin,MID.paint);}
  if(X.marked){const xm=b*0.46*0.7,zm=zl-ch*0.5,rr=Math.min(ch*0.38,0.8);for(const sd of [-1,1]){X.mark(mb,sd*xm,0,zm,rr,[0,1,0],(x,z)=>Wu.at(x,z,true)[1]+0.003);for(const s2 of [1]){X.mark(mb,sd*xm,0,zm,rr,[0,-1,0],(x,z)=>Wl.at(x,z,false)[1]-0.003);}
      X.mark(mb,0,-0.3,z0*0.5,0.45,[sd,0,0],null,(yq,zq2)=>sd*(hw+0.02));}}
  out.wheelsList=[];return out;}
function a81Push(X,mb){const G=X.G,P=X.P,e=P.e,b=G.b,ch=G.ch,y=X.y,f=G.f,uy=G.uy,ly=G.ly,zl=G.zl,tz=G.tz,ez=G.ez,ey=G.ey,out={},skin=X.c0,bu=b,bl=b*(f==='fc'?1:0.92);
  const Wu=a81Tier(X,mb,{x1:bu/2,z:zl,cc:ch,yy:uy,th:0.07,cut:1,dh:0.01}),Wl=a81Tier(X,mb,{x1:bl/2,z:zl,cc:ch,yy:ly,th:0.07,dh:0.005});
  const A=a81Aileron(X,Wu);out.ail=A.mesh;out.ailH=A.h;out.ailX=A.x;
  for(const xs of [0.9,bu*0.24,bu*0.42])for(const sd of [-1,1]){const a1=Wl.at(sd*xs,zl-0.15,true),a2=Wu.at(sd*xs,zl-0.15,false),b1=Wl.at(sd*xs,zl-ch+0.15,true),b2=Wu.at(sd*xs,zl-ch+0.15,false);a81St(mb,a1,a2);a81St(mb,b1,b2);a81Wr(mb,a1,b2);a81Wr(mb,b1,a2);}
  const wheelsL=[];
  if(f==='fp'){const nz0=G.nz0,nz1=G.nz1,cy=ly+0.25,zs=[nz1+0.4,nz1+0.2,nz1-0.4,(nz0+nz1)/2,nz0+0.3,nz0-0.2],ws=[0.08,0.3,0.42,0.42,0.3,0.1],rows=[];
    for(let i=0;i<zs.length;i++)rows.push(a81Ring(zs[i],0,cy,ws[i],0.36*Math.min(1,ws[i]/0.3+0.2),0.36*Math.min(1,ws[i]/0.3+0.2),14,2.3,2.3));
    a81Grid(mb,rows,{c:skin,mat:X.skinM,ctr:i=>[0,cy,zs[i]],capA:skin,capB:skin});
    for(const pz of [nz1-0.6,nz1+0.15]){const pts=[];for(let k=0;k<=20;k++){const a=k/20*6.2832;pts.push([Math.cos(a)*0.3,ly+0.6,pz+Math.sin(a)*0.28]);}a81Tube(mb,pts,0.025,6,[84,60,40],MID.leather);}
    X.pilot(0,ly+0.75,nz1-0.6);if(P.k.seats>1||P.a.obs)X.pilot(0,ly+0.75,nz1+0.15);
    if(y<1913){const Wc=a81Tier(X,mb,{x1:1.3,z:nz1+2.6,cc:0.9,yy:ly+0.4,th:0.04,ribs:0,dh:0});a81St(mb,[0.5,ly+0.4,nz1+2.1],[0.4,ly+0.3,nz1]);a81St(mb,[-0.5,ly+0.4,nz1+2.1],[-0.4,ly+0.3,nz1]);void Wc;}}
  else{X.pilot(0.3,ly+0.35,zl-0.2);if(P.k.seats>1)X.pilot(-0.3,ly+0.35,zl-0.2);
    a81Tier(X,mb,{x1:1.6,z:zl+3.3,cc:0.9,yy:ly+0.55,th:0.04,ribs:0,dh:0});a81Tier(X,mb,{x1:1.6,z:zl+3.3,cc:0.9,yy:ly+1.15,th:0.04,ribs:0,dh:0});
    for(const sd of [-1,1]){a81St(mb,[sd*1,ly+0.55,zl+2.9],[sd*0.5,ly,zl+0.4]);a81St(mb,[sd*1,ly+1.15,zl+2.9],[sd*0.5,uy,zl]);}}
  // двигатель и стойки к оперению (фермы)
  {const R=clamp(0.28+Math.sqrt(e.hp)/40,0.32,0.6);a81Rev(mb,[0,ey,ez-0.6],[[0.35,0.1],[0.25,R*0.9],[-0.1,R],[-0.35,R*0.5],[-0.4,0.05]],[104,108,112],MID.metal,14);
    a81Rev(mb,[0,ey,ez-0.6],[[0.2,0.0],[0.2,0.0]].map(q=>q),[70,72,76],MID.metal,4);}
  for(const sd of [-1,1]){a81Rod(mb,[sd*1.0,uy-0.05,zl-ch*0.6],[sd*0.45,ly+0.55,tz+0.4],0.06,[138,90,50],MID.wood,6);a81Rod(mb,[sd*1.0,ly+0.05,zl-ch*0.6],[sd*0.45,ly+0.05,tz+0.4],0.06,[138,90,50],MID.wood,6);
    a81St(mb,[sd*1.0,ly+0.05,zl-ch*0.6],[sd*1.0,uy-0.05,zl-ch*0.6],0.03);}
  if(f==='fc'){const rz=tz+0.2;for(const sd of [1,-1])mb.poly([[sd*0.02,ly-0.2,rz+0.6],[sd*0.02,ly+1.6,rz+0.6],[sd*0.02,ly+1.6,rz-0.5],[sd*0.02,ly-0.2,rz-0.5]],[sd,0,0],X.c0,MID.cloth);}
  else{a81Tier(X,mb,{x1:1.5,z:tz+1.0,cc:1.1,yy:ly+0.55,th:0.04,ribs:0,dh:0});a81Tier(X,mb,{x1:1.5,z:tz+1.0,cc:1.1,yy:ly+0.05,th:0.04,ribs:0,dh:0});
    const T=a81Tail(X,mb,{hs:clamp(b*0.17,1.2,4.2)*0.8,hc:clamp(ch*0.7,0.7,2.2)*0.8,z:tz+0.2,yy:ly+0.05,fh2:clamp(clamp(ch*0.7,0.7,2.2)*1.1,0.8,2.6)*0.8,col:skin});Object.assign(out,T);
    if(!P.g.sea&&!P.g.rail)a81Rod(mb,[0,ly+0.05,tz+0.45],[0,-G.gear.skidY,G.gear.skidZ],0.05,hex2rgb(X.wood),MID.wood,6);}
  // шасси: полозья (рельс), поплавки или колёса
  if(P.g.rail){for(const sd of [-1,1]){a81Rod(mb,[sd*0.6,ly-0.9,zl+2.8],[sd*0.6,ly-0.9,zl-ch-1.2],0.07,hex2rgb(X.wood),MID.wood,6);a81St(mb,[sd*0.6,ly-0.9,zl-0.4],[sd*0.6,ly,zl-0.4]);a81St(mb,[sd*0.6,ly-0.9,zl+1.4],[sd*0.6,ly,zl+0.4]);}}
  else if(P.g.sea){for(const sd of [-1,1]){const fl=clamp(G.L*0.62,3.5,9);a81Float(mb,sd*1.2,ly-1.2,zl-0.3-fl*0.35,fl*0.5,0.3,X.under);a81St(mb,[sd*1.2,ly-1.0,zl-0.3],[sd*0.4,ly+0.1,zl]);a81St(mb,[sd*1.2,ly-1.0,zl-0.3-fl*0.55],[sd*0.4,ly+0.1,zl-ch*0.6]);}}
  else{const gy=ly-1.15,r=0.33;for(const sd of [-1,1]){wheelsL.push({x:sd*0.75,y:gy,z:zl-0.35,r});a81St(mb,[sd*0.75,gy,zl-0.35],[sd*0.6,ly,zl-0.1]);a81Rod(mb,[sd*0.6,gy-0.25,zl+1.6],[sd*0.6,gy-0.25,zl-1.4],0.06,hex2rgb(X.wood),MID.wood,6);a81St(mb,[sd*0.6,gy-0.25,zl+1.3],[sd*0.6,ly,zl+0.2]);}}
  if(X.marked&&f==='fp'){X.mark(mb,0.45,ly+0.25,G.nz1-1.2,0.28,[1,0,0]);X.mark(mb,-0.45,ly+0.25,G.nz1-1.2,0.28,[-1,0,0]);}
  if(X.marked){const xm=bu/2*0.7,zm=zl-ch*0.5,rr=Math.min(ch*0.38,0.8);for(const sd of [-1,1]){X.mark(mb,sd*xm,0,zm,rr,[0,1,0],(x,z)=>Wu.at(x,z,true)[1]+0.003);X.mark(mb,sd*xm,0,zm,rr,[0,-1,0],(x,z)=>Wl.at(x,z,false)[1]-0.003);}}
  out.wheelsList=wheelsL;return out;}
