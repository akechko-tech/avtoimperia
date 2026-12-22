/* ===== 0.81 · 3D (пункт 81.2): кузов — гладкая поверхность по профилям =====
   Автор: «3D-модель кузова должна повторять все изгибы и форму реального, а не быть квадратиком. Окна прозрачные, внутри видно водителя».
   Кузов строится сечениями вдоль машины (z — вперёд, x — вбок, +x — левый борт, y — вверх):
   — «корпус»: боковины, капот, крылья, багажник — одно гладкое тело; арки колёс — вырез в боковине, внутри — подкрылок;
   — «теплица»: стёкла и крыша над поясом, из той же поверхности (на краях сходится с капотом и багажником без щели);
   — стёкла — отдельными гранями (прозрачные: 48-gl.js, CAR), внутри — пол, сиденья, панель с приборами, руль и водитель.
   Нормали — по вершинам (гладкий свет). Мелкие детали (фары, решётка, ручки, швы) кладутся на саму поверхность: b81Patch, b81Rib.
   Образец этапа 2: клиновидное купе 1970-х, понтонный седан 1950-х, родстер 1930-х (здесь), мотоцикл 1960-х и истребитель 1940-х (46m2-moto-air81.js).
   Облик — общий для своего вида и эпохи, без копии конкретной настоящей модели и без чужих эмблем. */

const B81={hd:false};   // hd — самый подробный уровень: большой вид карточки
/* ---------- кривые по точкам ---------- */
// Монотонная кубическая кривая (Фритч — Карлсон) через точки [[z,v],…] по возрастанию z: гладкая, без «перехлёста»
function b81Mono(P){const n=P.length;if(n===1)return ()=>P[0][1];const d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/((P[i+1][0]-P[i][0])||1e-6));
  for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:(d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2));
  for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=0;m[i+1]=0;continue;}const a=m[i]/d[i],b=m[i+1]/d[i],s=a*a+b*b;if(s>9){const t=3/Math.sqrt(s);m[i]=t*a*d[i];m[i+1]=t*b*d[i];}}
  return z=>{if(z<=P[0][0])return P[0][1];if(z>=P[n-1][0])return P[n-1][1];let i=0;while(z>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(z-P[i][0])/h,t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*P[i][1]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*P[i+1][1]+(t3-t2)*h*m[i+1];};}
// Ломаная через точки (прямые линии клина)
function b81Lin(P){const n=P.length;return z=>{if(z<=P[0][0])return P[0][1];if(z>=P[n-1][0])return P[n-1][1];let i=0;while(z>P[i+1][0])i++;const t=(z-P[i][0])/(P[i+1][0]-P[i][0]);return P[i][1]+(P[i+1][1]-P[i][1])*t;};}
const b81ss=(e0,e1,x)=>{const t=Math.min(1,Math.max(0,(x-e0)/(e1-e0)));return t*t*(3-2*t);};
const b81add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const b81sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const b81nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
const b81crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

/* ---------- сетка с гладкими нормалями; cls(i,j,центр) — {c,m,two,in,ic,im} или null (грани нет) ---------- */
// ref(центр,i,j) — точка внутри тела (нормаль — от неё); in — толщина листа: с изнанки — второй слой цвета ic (обивка, потолок)
function b81Grid(M,G,cls,ref){const I=G.length,J=G[0].length,Nf=[];
  for(let i=0;i<I-1;i++){const row=[];for(let j=0;j<J-1;j++){const q=[G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j]];let n=newell(q);const c=mCenter(q),r=ref(c,i,j);
      if(n[0]*(c[0]-r[0])+n[1]*(c[1]-r[1])+n[2]*(c[2]-r[2])<0)n=[-n[0],-n[1],-n[2]];row.push(n);}Nf.push(row);}
  const VN=[];for(let i=0;i<I;i++){const row=[];for(let j=0;j<J;j++){let x=0,y=0,z=0;for(let di=i-1;di<=i;di++){if(di<0||di>=I-1)continue;for(let dj=j-1;dj<=j;dj++){if(dj<0||dj>=J-1)continue;const n=Nf[di][dj];x+=n[0];y+=n[1];z+=n[2];}}
      const l=Math.hypot(x,y,z)||1;row.push([x/l,y/l,z/l]);}VN.push(row);}
  const out=[];
  for(let i=0;i<I-1;i++)for(let j=0;j<J-1;j++){const n=Nf[i][j];if(Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2])<0.5)continue;const p=[G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j]];
    const r=cls(i,j,mCenter(p));if(!r)continue;const vn=[VN[i][j],VN[i][j+1],VN[i+1][j+1],VN[i+1][j]];
    const f={p,n,vn,col:hex2rgb(r.c),mat:MATS[r.m||'paint'],two:!!r.two,deco:null,w:MTAG.w,l:r.l!==undefined?r.l:MTAG.l};M.F.push(f);out.push(f);
    if(r.in){const pi=p.map((q,k)=>b81add(q,vn[k],-r.in));M.F.push({p:pi,n:[-n[0],-n[1],-n[2]],vn:vn.map(v=>[-v[0],-v[1],-v[2]]),col:hex2rgb(r.ic||'#3a3530'),mat:MATS[r.im||'cloth'],two:false,deco:null,w:0,l:MTAG.l});}}
  return out;}

/* ---------- деталь на поверхности: f(u,v) → [точка, нормаль]; сетка чуть над поверхностью ---------- */
function b81Patch(M,f,u0,u1,v0,v1,nu,nv,lift,col,mat,o){o=o||{};const G=[],Nn=[];
  for(let i=0;i<=nu;i++){const row=[],nr=[];for(let j=0;j<=nv;j++){const [p,n]=f(u0+(u1-u0)*i/nu,v0+(v1-v0)*j/nv);row.push(b81add(p,n,lift));nr.push(n);}G.push(row);Nn.push(nr);}
  return b81Grid(M,G,()=>({c:col,m:mat,l:o.l,two:o.two}),(c,i,j)=>b81add(c,Nn[i][j],-1));}
// 0.82: овал на поверхности (решётка-«рот»): у прямоугольника из-под овальной рамки торчали чёрные углы
function b81Oval(M,f,cx,cy,a,b,lift,col,mat){return b81Patch(M,(u,v)=>{const q=u*Math.PI*2,k=Math.max(0.001,v);return f(cx+a*k*Math.cos(q),cy+b*k*Math.sin(q));},0,1,0,1,MLOD===1?24:8,MLOD===1?5:1,lift,col,mat);}
// Полоса вдоль линии на поверхности: f(t) → [точка, нормаль]; w — ширина (шов, хром, уплотнитель)
function b81Rib(M,f,t0,t1,n,w,lift,col,mat,o){o=o||{};const G=[],Nn=[];let prev=null;
  for(let k=0;k<=n;k++){const t=t0+(t1-t0)*k/n,[p,nm]=f(t),q=f(Math.min(t1,t+(t1-t0)/n*0.5))[0],q0=f(Math.max(t0,t-(t1-t0)/n*0.5))[0],tg=b81nrm(b81sub(q,q0)),b=b81nrm(b81crs(nm,tg));
    const h=o.h||0;G.push([b81add(b81add(p,nm,lift),b,-w/2),b81add(b81add(p,nm,lift+h),b,0),b81add(b81add(p,nm,lift),b,w/2)].filter((_,i)=>h||i!==1));Nn.push(nm);}
  return b81Grid(M,G,()=>({c:col,m:mat,l:o.l}),(c,i)=>b81add(c,Nn[i],-1));}
// Тело вращения вокруг оси n через точку c: prof — [[радиус, смещение по оси],…] (фара, фонарь, патрубок)
function b81Rev(M,c,n,prof,seg,col,mat,o){o=o||{};n=b81nrm(n);const a=Math.abs(n[1])<0.9?[0,1,0]:[1,0,0],u=b81nrm(b81crs(a,n)),v=b81crs(n,u);const G=prof.map(([r,d])=>{const row=[];
    for(let k=0;k<=seg;k++){const t=k/seg*Math.PI*2,cs=Math.cos(t),sn=Math.sin(t);row.push([c[0]+n[0]*d+(u[0]*cs+v[0]*sn)*r,c[1]+n[1]*d+(u[1]*cs+v[1]*sn)*r,c[2]+n[2]*d+(u[2]*cs+v[2]*sn)*r]);}return row;});
  return b81Grid(M,G,()=>({c:col,m:mat,l:o.l}),(q,i)=>{const d=(prof[i][1]+prof[i+1][1])/2-(o.inv?-0.05:0.05);return [c[0]+n[0]*d,c[1]+n[1]*d,c[2]+n[2]*d];});}
// щётки стеклоочистителя: лежат внизу лобового стекла
function b81Wipers(M,Hs,z,col){[1,-1].forEach(sd=>{const a=Hs.at(z,0.55,sd),b=Hs.at(z+0.015,0.98,sd);b81Tube(M,[b81add(a[0],a[1],0.012),b81add(b[0],b[1],0.012)],0.006,col,'paint',4);});}
// водитель полулёжа (низкие спортивные машины): тело строится прямым и ЖЁСТКО поворачивается вокруг таза назад (без сжатия по высоте —
// пропорции человека одни; замечание автора 15.12). k — косинус наклона спины (0,88 ≈ 28° назад), lean оставлен для совместимости вызовов.
function b81Tilt(M,i0,py,pz,a){if(!(a>0))return;const c=Math.cos(a),s=Math.sin(a),T=q=>{const h=q[1]-py,d=q[2]-pz;return [q[0],py+h*c+d*s,pz+d*c-h*s];},N=n=>[n[0],n[1]*c+n[2]*s,n[2]*c-n[1]*s];
  for(let i=i0;i<M.F.length;i++){const f=M.F[i];if(f.l!==3)continue;f.p=f.p.map(T);if(f.n)f.n=N(f.n);if(f.vn)f.vn=f.vn.map(N);if(f.deco)f.deco.forEach(d=>{if(d.poly)d.poly=d.poly.map(T);if(d.a)d.a=T(d.a);if(d.b)d.b=T(d.b);});}}
function b81Recline(M,i0,seatY,zs,k,lean){b81Tilt(M,i0,seatY+0.02,zs,Math.acos(Math.min(1,Math.max(0.74,k))));}
// посадка: водитель + наклон спины; кисти заранее сдвинуты обратным поворотом, чтобы после наклона лечь на руль
let B81SIT=0;
function b81Sit(X,x,seatY,z,hz,hy,k,lean,lg){const M=X.M,a=Math.acos(Math.min(1,Math.max(0.74,k))),c=Math.cos(a),s=Math.sin(a),py=seatY+0.02,sh=lg?0.36*s:0,h=(hy===undefined?seatY+0.5:hy)-py,d=(hz===undefined?z+0.4:hz)-z-sh,i0=M.F.length;
  // таз сдвигается вперёд на sh, чтобы откинутая голова не уходила под задний свес крыши; кисти заранее сдвинуты обратным поворотом
  B81SIT=1;try{X.drvF(x,seatY,z,z+d*c+h*s,py+h*c-d*s);}finally{B81SIT=0;}b81Tilt(M,i0,py,z,a);
  if(sh)for(let i=i0;i<M.F.length;i++){const f=M.F[i];if(f.l!==3)continue;f.p=f.p.map(q=>[q[0],q[1],q[2]+sh]);if(f.deco)f.deco.forEach(e=>{if(e.poly)e.poly=e.poly.map(q=>[q[0],q[1],q[2]+sh]);if(e.a)e.a=[e.a[0],e.a[1],e.a[2]+sh];if(e.b)e.b=[e.b[0],e.b[1],e.b[2]+sh];});}
  if(M.eye&&X.crew){const q=M.eye,hh=q[1]-py,dd=q[2]-z;M.eye=[q[0],py+hh*c+dd*s,z+dd*c-hh*s+sh];}
  if(lg)b81Legs(X,x,seatY,z+sh,lg.zF,lg.yF,lg.c,lg.o);}
// ноги водителя: бедро и голень человеческой длины (0,45 и 0,44 м), колено поднято; ступня — на педали (zF, yF — подошва). Если педаль дальше, чем достают ноги, —
// ступня встаёт ближе (пилота не растягиваем). o.kneeMax — потолок колена (под скулой кузова), o.reach — доля длины ноги
function b81Legs(X,x,seatY,z,zF,yF,c,o){if(!X.crew)return;o=o||{};const {M,hi}=X,L1=0.45,L2=0.44,dmax=L1+L2,sp=o.sp||1,rs=o.rs||1,rch=Math.min(0.99,o.reach||0.96)*dmax;MTAG.l=3;
  [-1,1].forEach(sd=>{const H=[x+sd*0.1*sp,seatY+0.1,z+0.04],ay=yF+0.1,dy=ay-H[1];let dz=zF-H[2];
    const dmn=o.dmin||0.62,solve=dz=>{let d=Math.hypot(dz,dy);if(d>rch){dz=Math.sqrt(Math.max(0.01,rch*rch-dy*dy));d=rch;}else if(d<dmn){dz=Math.sqrt(Math.max(0.01,dmn*dmn-dy*dy));d=dmn;}const uz=dz/d,uy=dy/d,a=d/2,hh=Math.sqrt(Math.max(0,L1*L1-a*a));
      return {dz,kz:H[2]+a*uz-hh*uy,ky:H[1]+a*uy+hh*uz};};
    let r=solve(dz);if(o.kneeMax!==undefined)for(let it=0;it<40&&r.ky>o.kneeMax&&r.dz<rch;it++){dz+=0.02;r=solve(dz);}
    const Kn=[x+sd*0.17*sp,r.ky,r.kz],A=[x+sd*0.14*sp,ay,H[2]+r.dz];
    mTube(M,[H,Kn],[0.085*rs,0.07*rs],hi?8:4,c,'cloth');mTube(M,[Kn,A],[0.066*rs,0.052*rs],hi?8:4,c,'cloth');
    mRBox(M,A[0]-0.05*rs,yF,A[2]-0.07,A[0]+0.05*rs,yF+0.1,A[2]+0.19,0.02,'#2a1e16','leather');});MTAG.l=0;}
function b81Tube(M,path,r,col,mat,seg){return mTube(M,path,r,seg||(MLOD?8:4),col,mat||'paint');}

/* ---------- корпус: сечения вдоль машины ---------- */
// P: z0,z1 — корма и нос; hw(z) — полуширина; ys — низ боковины; ym — линия наибольшей ширины; yt — верх (капот, крышка багажника);
// n — «квадратность» плеча (2 — круглое, 8 — острое ребро); tuck — завал низа внутрь; arches — [[z,y,R]] арки; cut — {z0,z1,s} проём салона;
// cls(z,s,sd) — цвет и материал грани ({c,m}); inner — {z0,z1,c} обивка дверей изнутри; floor — {y,w}
let B81SHL=null;// последний построенный корпус с проёмом салона: по нему панель приборов ставит полку до лобового стекла (46n7)
function b81Shell(M,P){const hi=MLOD===1,hw=P.hw,ys=P.ys,ym=P.ym,yt=P.yt,nU=P.n||4,tuck=P.tuck===undefined?0.06:P.tuck,sL=P.sL||0.34,A=P.arches||[];
  const archY=z=>{let y=-9;A.forEach(([wz,wy,R])=>{const d=z-wz;if(Math.abs(d)<R)y=Math.max(y,wy+Math.sqrt(R*R-d*d));});return y;};
  const yb=z=>Math.min(Math.max(ys(z),archY(z)),ym(z)-0.02);
  const sec=(z,s)=>{const H=hw(z),Y0=yb(z),Ym=ym(z),Yt=yt(z);if(s<=sL){const t=s/sL;return [H*(1-tuck*(1-t)*(1-t)),Y0+(Ym-Y0)*t];}
    const a=(s-sL)/(1-sL)*Math.PI/2,e=2/nU,x=H*Math.pow(Math.max(0,Math.cos(a)),e);return [x,Ym+(Yt-Ym)*Math.pow(Math.sin(a),e)+(P.peak?P.peak(z,H>1e-4?x/H:0):0)];};
  const secX=(z,y)=>{const H=hw(z),Y0=yb(z),Ym=ym(z),Yt=yt(z);if(y<=Ym){const t=Math.min(1,Math.max(0,(y-Y0)/((Ym-Y0)||1e-4)));return H*(1-tuck*(1-t)*(1-t));}
    const q=Math.min(1,Math.max(0,(y-Ym)/((Yt-Ym)||1e-4)));return H*Math.pow(Math.max(0,1-Math.pow(q,nU)),1/nU);};
  // станции: равномерно, гуще у концов, по дугам арок и по краям проёма
  const Zs=[],N=hi?(B81.hd?64:(P.N||36)):12,z0=P.z0,z1=P.z1;for(let k=0;k<=N;k++)Zs.push(z0+(z1-z0)*k/N);
  (hi?[0.003,0.012,0.03,0.06,0.1,0.16]:[0.01,0.06]).forEach(d=>{Zs.push(z0+d*(P.endK0||1),z1-d*(P.endK1||1));});
  A.forEach(([wz,wy,R])=>{const K=hi?(B81.hd?18:10):4;for(let k=0;k<=K;k++)Zs.push(wz+Math.cos(k/K*Math.PI)*R*0.9995);Zs.push(wz-R*1.04,wz+R*1.04);});
  (P.extraZ||[]).forEach(z=>Zs.push(z));if(P.cut)Zs.push(P.cut.z0,P.cut.z1);
  const zs=Zs.filter(z=>z>=z0-1e-6&&z<=z1+1e-6).sort((a,b)=>a-b).filter((z,i,a)=>i===0||z-a[i-1]>0.004||(i===a.length-1&&z-a[i-1]>1e-5));/* 0.82: самый кончик носа не выбрасываем — без него в носу оставалась дыра (чёрная дуга над решёткой) */
  // 0.82: края проёма — ровно на своих станциях (отсев близких выбрасывал край, и у заднего или лобового стекла оставалась чёрная щель)
  if(P.cut)[P.cut.z0,P.cut.z1].forEach(c=>{let k=0;zs.forEach((z,i)=>{if(Math.abs(z-c)<Math.abs(zs[k]-c))k=i;});if(Math.abs(zs[k]-c)<0.0045&&k>0&&k<zs.length-1)zs[k]=c;});
  // столбцы по сечению: от низа левой боковины до середины верха и вниз по правой
  const ns=hi?(B81.hd?20:12):5,S=[];for(let k=0;k<=ns;k++)S.push(k/ns);S.push(sL);if(P.cut)S.push(P.cut.s);(P.extraS||[]).forEach(s=>S.push(s));
  const sv=S.sort((a,b)=>a-b).filter((s,i,a)=>i===0||s-a[i-1]>0.004),cols=[];sv.forEach(s=>cols.push([s,1]));for(let k=sv.length-2;k>=0;k--)cols.push([sv[k],-1]);
  const pt=(z,s,sd)=>{const [x,y]=sec(z,s);return [sd*x,y,z];};
  const G=zs.map(z=>cols.map(([s,sd])=>pt(z,s,sd)));const ctr=z=>[0,(ys(z)+yt(z))/2,Math.min(z1-0.35,Math.max(z0+0.35,z))];
  b81Grid(M,G,(i,j)=>{const zc=(zs[i]+zs[i+1])/2,[sa,da]=cols[j],[sb,db]=cols[j+1],sc=da===db?(sa+sb)/2:Math.max(sa,sb),sd=da+db>=0?1:-1;
      if(P.cut&&zc>P.cut.z0&&zc<P.cut.z1&&sc>P.cut.s-1e-6)return null;
      const r=P.cls?P.cls(zc,sc,sd):null,o=r||{c:P.col,m:'paint'};if(P.inner&&zc>P.inner.z0&&zc<P.inner.z1&&sc<(P.cut?P.cut.s:1)){o.in=0.035;o.ic=P.inner.c;o.im=P.inner.m||'leather';}return o;},
    c=>ctr(c[2]));
  // днище и подкрылки (в проём арки не видно «насквозь»)
  const fl=P.floor||{};const xin=fl.xin||0.5;
  for(let i=0;i<zs.length-1;i++){const za=zs[i],zb=zs[i+1],wa=archY(za)>ys(za)?xin:sec(za,0)[0],wb=archY(zb)>ys(zb)?xin:sec(zb,0)[0],ya=ys(za)+0.01,yb2=ys(zb)+0.01;
    if(wa<0.02&&wb<0.02)continue;mFace(M,[[-wa,ya,za],[wa,ya,za],[wb,yb2,zb],[-wb,yb2,zb]],'#18191b','matte',[0,ya+1,za]);}
  A.forEach(([wz,wy,R])=>{const K=hi?12:5;[-1,1].forEach(sd=>{const xo=sd*(hw(wz)+0.01),xi=sd*xin,G2=[],H2=[];
      for(let k=0;k<=K;k++){const a=k/K*Math.PI,zz=wz+Math.cos(a)*R,yy=wy+Math.sin(a)*R;G2.push([[xi,yy,zz],[sd*Math.min(Math.abs(xo),Math.max(xin+0.02,secX(zz,Math.max(yy,yb(zz)))+0.004)),yy,zz]]);/* 0.82: подкрылок не шире кузова в этом месте — не торчит вперёд крыла */H2.push([xi,wy,wz]);}
      const g=G2.map(r=>r);b81Grid(M,g.map(r=>[r[0],r[1]]),()=>({c:'#121314',m:'matte'}),c=>[c[0],c[1]+5,c[2]]);
      const half=[];for(let k=0;k<=K;k++){const a=k/K*Math.PI;half.push([xi,wy+Math.sin(a)*R,wz+Math.cos(a)*R]);}mFace(M,half,'#0e0f10','matte',[xi-sd,wy,wz]);});});
  // перегородки салона: моторный щит спереди и стенка за сиденьями (изнутри не видно колёс и пустоты под капотом)
  (P.bulk||[]).forEach(([z,c,dir])=>{const R=[];for(let k=0;k<=12;k++)R.push(pt(z,k/12,1));for(let k=11;k>=0;k--)R.push(pt(z,k/12,-1));R.forEach(q=>{q[2]+=dir*0.004;});mFace(M,R,c||'#151515','matte',[0,0.6,z-dir]);});
  // точки на поверхности: на боковине (z,y), на носу и корме (x,y), сверху (x,z) — с нормалью
  const nrmOut=(p,a,b,ref)=>{let n=b81nrm(b81crs(b81sub(a,p),b81sub(b,p)));if(n[0]*(p[0]-ref[0])+n[1]*(p[1]-ref[1])+n[2]*(p[2]-ref[2])<0)n=n.map(v=>-v);return n;};
  const side=(z,y,sd)=>{const e=0.004,p=[sd*secX(z,y),y,z],a=[sd*secX(z+e,y),y,z+e],b=[sd*secX(z,y+e),y+e,z];return [p,nrmOut(p,a,b,[0,y,z])];};
  // 0.82: ширина для носа и кормы — без подъёма кромки над колесом: иначе поиск проваливался в арку, и конец бампера ложился поперёк колеса
  const secE=(z,y)=>{const H=hw(z),Y0=Math.min(ys(z),ym(z)-0.02),Ym=ym(z);if(y<=Ym){const t=Math.min(1,Math.max(0,(y-Y0)/((Ym-Y0)||1e-4)));return H*(1-tuck*(1-t)*(1-t));}return secX(z,y);};
  // нос и корма — не дальше края своей колёсной арки
  const mid=(z0+z1)/2,zNa=Math.min(z1-0.12,Math.max(z1-0.9,...A.filter(a=>a[0]>mid).map(a=>a[0]+a[2]+0.03))),zTa=Math.max(z0+0.12,Math.min(z0+0.9,...A.filter(a=>a[0]<=mid).map(a=>a[0]-a[2]-0.03)));
  const endZ=(x,y,front)=>{const ax=Math.abs(x);let lo=front?(P.zN||zNa):z0,hi2=front?z1:(P.zT||zTa);
    for(let k=0;k<22;k++){const m=(lo+hi2)/2,w=secE(m,y);if(front?(w>ax):(w<ax))lo=m;else hi2=m;}return (lo+hi2)/2;};
  const end=(x,y,front)=>{const e=0.004,p=[x,y,endZ(x,y,front)],a=[x+e,y,endZ(x+e,y,front)],b=[x,y+e,endZ(x,y+e,front)];return [p,nrmOut(p,a,b,[0,y,front?z1-1:z0+1])];};
  const topY=(x,z)=>{const H=hw(z),Ym=ym(z),Yt=yt(z),r=Math.min(1,Math.abs(x)/H);return Ym+(Yt-Ym)*Math.pow(Math.max(0,1-Math.pow(r,nU/2)),2/nU)+(P.peak?P.peak(z,r):0);};
  const top=(x,z)=>{const e=0.004,p=[x,topY(x,z),z],a=[x+e,topY(x+e,z),z],b=[x,topY(x,z+e),z+e];return [p,nrmOut(p,a,b,[0,topY(0,z)-1,z])];};
  const R={sec,secX,yb,zs,pt,side,end,top,topY,archY,hw,ys,ym,yt};if(P.cut)B81SHL={M,Sh:R,zWb:P.cut.z1};return R;}

/* ---------- «теплица»: стёкла и крыша; на концах сходится с поверхностью корпуса ---------- */
// H: zRb (низ заднего стекла), zRt (верх), zWt (верх лобового), zWb (низ лобового); yR(z) — крыша; tum — завал боковин; ru — скругление крыши;
// s0 — плечо корпуса (= cut.s); rear — 'notch' (седан), 'fast' (фастбэк), 'small' (купе с мотором сзади); zB — центральные стойки
function b81House(M,Sh,H){const hi=MLOD===1,s0=H.s0,uS=H.uS||0.56,ru=H.ru||3,tum=H.tum||0.8;
  const k=z=>z<=H.zRb||z>=H.zWb?0:z<H.zRt?Math.pow((z-H.zRb)/(H.zRt-H.zRb),H.rearPow||1):z>H.zWt?Math.pow((H.zWb-z)/(H.zWb-H.zWt),H.frontPow||1):1;
  // 0.82: передняя стойка идёт от угла капота к углу крыши: столбец u = 0,47 (край лобового стекла) внизу — у борта, вверху — у водостока.
  // Раньше он весь лежал на середине высоты окна: стойка кончалась на полпути, а верхняя рамка лобового пересекала стекло поперёк обзора
  const uF=(z,u)=>{if(H.pil===0||z<=H.zWt+1e-6||z>=H.zWb)return u;const t=(z-H.zWt)/(H.zWb-H.zWt),up=(uS-0.02)*(1-t)+0.16*t;return u<=0.47?u/0.47*up:up+(u-0.47)/0.53*(1-up);};
  const pt=(z,u0,sd)=>{const u=uF(z,u0),kk=k(z),[bx,by]=Sh.sec(z,s0+(1-s0)*u),[xs,ysh]=Sh.sec(z,s0),yR=H.yR(z),rc=(yR-ysh)*(H.rc||0.2),xt=xs*tum;let tx,ty;
    if(u<=uS){const t=u/uS;tx=xs+(xt-xs)*t+Math.sin(t*Math.PI)*(H.bow||0.025);ty=ysh+(yR-rc-ysh)*t;}
    else{const a=(u-uS)/(1-uS)*Math.PI/2,e=2/ru;tx=xt*Math.pow(Math.max(0,Math.cos(a)),e);ty=yR-rc+rc*Math.pow(Math.sin(a),e);}
    return [sd*(bx+(tx-bx)*kk),by+(ty-by)*kk,z];};
  const zs=Sh.zs.filter(z=>z>=H.zRb-1e-6&&z<=H.zWb+1e-6);[H.zRt,H.zWt].concat(H.zB||[]).forEach(z=>{if(!zs.some(q=>Math.abs(q-z)<0.004))zs.push(z);});
  if(hi)[0.03,0.06].forEach(d=>{zs.push(H.zWb-d,H.zRb+d,H.zWt+d,H.zRt-d);});(H.zB||[]).forEach(z=>zs.push(z-0.045,z+0.045));
  const Z=zs.sort((a,b)=>a-b).filter((z,i,a)=>i===0||z-a[i-1]>0.004),nu=hi?(B81.hd?24:14):5,U=[];for(let q=0;q<=nu;q++)U.push(q/nu);U.push(uS,0.06,0.5,0.45);
  const uv=U.sort((a,b)=>a-b).filter((u,i,a)=>i===0||u-a[i-1]>0.004),cols=[];uv.forEach(u=>cols.push([u,1]));for(let q=uv.length-2;q>=0;q--)cols.push([uv[q],-1]);
  const G=Z.map(z=>cols.map(([u,sd])=>pt(z,u,sd)));
  const gl={c:H.glass||'#5d6f78',m:'glass',two:true},roof=H.roof||H.col,fr=H.frame||roof,lin=H.lin||'#cfc8b8';
  const paint=(c,m)=>({c,m:m||'paint',in:0.012,ic:lin,im:'cloth'});
  b81Grid(M,G,(i,j)=>{const zc=(Z[i]+Z[i+1])/2,[ua,da]=cols[j],[ub,db]=cols[j+1],uc=da===db?(ua+ub)/2:Math.max(ua,ub);
      if(H.cls){const r=H.cls(zc,uc);if(r)return r;}
      const bp=(H.zB||[]).some(z=>Math.abs(zc-z)<0.045);
      if(zc>H.zWt){if(zc>H.zWb-0.03)return paint(H.col);if(uc>0.47)return zc<H.zWt+0.035?paint(roof):gl;if(uc>0.4)return paint(fr);return uc<0.06?paint(H.belt||fr,H.beltM):(H.qFront===false?paint(H.col):gl);}
      if(zc<H.zRt){if(H.rear==='small'){if(uc>0.62&&zc>H.zRt-(H.rgl||0.3)&&zc<H.zRt-0.03)return gl;if(uc<0.4&&uc>0.06&&zc>H.zRt-(H.qRear||0)) return gl;return paint(uc>uS?roof:H.col);}
        if(uc>(H.rear==='notch'?0.6:0.47)&&zc>H.zRb+(H.rear==='notch'?0.1:0.04)&&zc<H.zRt-0.05)return gl;if(H.rear==='fast'&&uc<0.4&&uc>0.06&&zc>H.zRt-(H.qRear||0.25))return gl;return paint(uc>uS-0.02?roof:H.cpil||roof);}
      if(uc>uS+0.02)return paint(roof);if(uc>uS-0.03)return paint(H.drip||roof);if(uc<0.06)return paint(H.belt||fr,H.beltM);if(bp)return paint(H.bpil||fr);return gl;},
    c=>[0,Sh.ym(c[2])-0.1,c[2]]);
  const at=(z,u,sd)=>{const e=0.004,p=pt(z,u,sd),a=pt(z+e,u,sd),b=pt(z,Math.min(1,u+e),sd);let n=b81nrm(b81crs(b81sub(a,p),b81sub(b,p)));if(n[1]*1+n[0]*sd*0.3<0)n=n.map(v=>-v);return [p,n];};
  return {pt,at,k};}

// 0.82: заглушка между плоской кормой и крышей фургона или автобуса: без неё над задней дверью было видно салон насквозь
function b81TailCap(M,Hs,z,col){const L=[];for(let k=0;k<=12;k++)L.push(Hs.pt(z,k/12,1));for(let k=11;k>=0;k--)L.push(Hs.pt(z,k/12,-1));mFace(M,L,col,'paint',[0,L[0][1],z+1]);}
/* ---------- детали ---------- */
// фара — b81Lamp в 46m3-detail81.js
// табличка номера (без надписей: в студии — чистая; в гонке номер рисует numDeco)
function b81Plate(M,f,u0,u1,v0,v1,o){o=o||{};
  // в гонке на табличке — стартовый номер (цифры читаются снаружи: u — вправо для того, кто смотрит на табличку)
  if(o.num){const [p,n]=f((u0+u1)/2,(v0+v1)/2),c=b81add(p,n,0.008),u=n[2]<0?[-1,0,0]:[1,0,0],v=[0,1,0],w=(u1-u0)/2,h=(v1-v0)/2;
    const P=[b81add(b81add(c,u,-w),v,-h),b81add(b81add(c,u,w),v,-h),b81add(b81add(c,u,w),v,h),b81add(b81add(c,u,-w),v,h)];const fc=mFace(M,P,'#ecebe4','paint',b81add(c,n,-1));fc.deco=numDeco(o.num,b81add(c,n,0.002),u,v,h*1.5);return;}b81Patch(M,f,u0-0.012,u1+0.012,v0-0.012,v1+0.012,3,2,0.004,o.rim||'#202124','paint');b81Patch(M,f,u0,u1,v0,v1,3,2,0.007,o.c||'#ecebe4','paint');}
// колесо с протектором: риски поперёк шины и белая боковина, если нужна
function b81Tread(M,w,o){o=o||{};if(!MLOD)return;const [cx,cy,cz,r0]=w,r=Math.abs(r0),tw=o.tw||0.2,side=cx>=0?1:-1,K=28,dark='#0b0b0c';MTAG.w=o.wi||0;
  for(let k=0;k<K;k++){const a=k/K*Math.PI*2,c=Math.cos(a),s=Math.sin(a),R=r+0.0015,da=0.012;
    [[-0.42,-0.08],[0.08,0.42]].forEach(([t0,t1])=>{const off=(k%2?0.04:-0.04);mFace(M,[[cx+tw*(t0+off),cy+s*R,cz+c*R],[cx+tw*(t1+off),cy+Math.sin(a+da)*R,cz+Math.cos(a+da)*R],[cx+tw*(t1+off),cy+Math.sin(a+da*3)*R,cz+Math.cos(a+da*3)*R],[cx+tw*(t0+off),cy+Math.sin(a+da*2)*R,cz+Math.cos(a+da*2)*R]],dark,'tyre',[cx,cy,cz]);});}
  if(o.ww){const x=cx+side*tw*0.5+side*0.003;mLathe(M,[x,cy,cz],'x',[[r*0.86,0],[r*0.66,0]],32,'#f0eee6','paint',{ref:()=>[x-side,cy,cz]});}
  MTAG.w=0;}

/* ---------- облики ---------- */
// 0.81 · 3D (81.6): реестр новых обликов — файл вида кладёт сюда выбор `S=>'вид'|''` и строитель в B81_KINDS, общий код не трогая.
// Выбор из реестра идёт раньше прежних правил (и для грузовиков, автобусов, фургонов, мотоциклов)
const B81_PICK=[];
function body81Kind(S){if(!S)return '';for(const f of B81_PICK){try{const k=f(S);if(k)return k;}catch(e){errQuiet(e);}}
  if(S.style==='moto'||S.style==='bus'||S.style==='truck'||S.style==='van')return '';const y=S.y,b=S.b;
  if(b==='b73'&&y>=1971)return 'wedge70';
  if(b==='b32'&&y>=1946&&y<1966)return 'pontoon50';
  if(b==='b10'&&y>=1928&&y<1946&&(S.style==='sport'||S.style==='runabout'))return 'roadster30';
  return '';}
function body81Model(kind,X){const f=B81_KINDS[kind];B81.hd=!!(X.S&&X.S.lod==='hd');try{return f?f(X):null;}finally{B81.hd=false;}}
const B81_KINDS={};

/* ===== клиновидное купе 1970-х: мотор за сиденьями, кузов по пояс, острый нос, лобовое с сильным наклоном ===== */
B81_KINDS.wedge70=X=>{const {M,S,hi}=X,V=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,col=S.color||'#d8a417',blk='#151618',wb=2.45+vs(1,-0.08,0.12,0),zF=wb/2,zR=-wb/2,rF=0.322+vs(2,-0.012,0.015,0),rR=0.335+vs(2,-0.012,0.015,0),tF=0.75+vs(3,-0.025,0.03,0),tR=0.79+vs(3,-0.025,0.03,0),z0=-1.98-vs(4,-0.08,0.12,0),z1=2.2+vs(5,-0.1,0.15,0),
  dW=vs(6,-0.1,0.12,0),zWb=0.74+dW,zWt=-0.12+dW+vs(7,-0.06,0.06,0),zRb=-1.42+vs(8,-0.08,0.08,0),zRt=-0.55+vs(9,-0.1,0.1,0),rh=vs(10,-0.05,0.07,0),nh=vs(11,-0.04,0.05,0),lowC=V&&V.r(12)<0.4?col:blk;
  X.setWt('alloy');
  const yt=b81Mono([[z0,0.74],[z0+0.12,0.88],[z0+0.43,0.93+rh*0.4],[-0.2,0.9+rh*0.5],[0.75,0.83+rh*0.3],[z1-0.5,0.66+nh*0.5],[z1-0.1,0.52+nh],[z1,0.47+nh]]);
  const Sh=b81Shell(M,{z0,z1,col,n:6.5,tuck:0.13,sL:0.36,endK1:0.8,
    hw:b81Mono([[z0,0],[z0+0.004,0.5],[z0+0.03,0.82],[z0+0.12,0.9],[z0+0.53,0.95],[-1.2,0.955],[-0.4,0.93],[0.6,0.915],[1.2,0.93],[z1-0.45,0.9],[z1-0.15,0.8],[z1-0.04,0.6],[z1-0.01,0.36],[z1,0]]),
    ys:b81Lin([[z0,0.44],[z0+0.15,0.24],[z0+0.43,0.17],[z1-0.45,0.17],[z1-0.12,0.24],[z1,0.33]]),
    ym:z=>yt(z)-0.11-0.03*b81ss(-0.5,1.6,z),yt,
    arches:[[zF,rF,rF+0.028],[zR,rR,rR+0.03]],cut:{z0:zRb,z1:zWb,s:0.52},extraZ:[zWt,zRt,zWb-0.14,-0.4],bulk:[[zWb,'#111112',-1],[-0.7,'#111112',1]],
    inner:{z0:-1.0,z1:zWb-0.04,c:'#6a4a30'},floor:{xin:0.52},
    cls:(z,s,sd)=>s<0.06+vs(13,-0.02,0.05,0)&&z>-1.6&&z<z1-0.4?{c:lowC,m:V&&lowC===col?'paint':'matte'}:null});
  const Hs=b81House(M,Sh,{s0:0.52,zRb,zRt,zWt,zWb,yR:b81Mono([[zRb-0.08,1.0+rh*0.5],[zRt,1.065+rh],[zWt+0.02,1.072+rh],[zWb+0.06,1.04+rh*0.6]]),tum:vs(14,0.6,0.8,0.7),ru:3.2,uS:0.6,rc:vs(15,0.1,0.22,0.16),bow:0.02,
    rear:'small',rgl:vs(16,0.22,0.42,0.32),qRear:vs(17,0.15,0.4,0.28),col,roof:V&&V.r(18)<0.25?blk:col,frame:blk,belt:blk,beltM:'matte',lin:'#2a2a2c',glass:'#3c4a52'});
  // колёса: широкие, задние шире
  [-1,1].forEach(sd=>{b81Wheel(X,sd*tF,rF,zF,rF,0.205,true,'alloy');b81Wheel(X,sd*tR,rR,zR,rR,0.255,false,'alloy');});
  [[zF,rF,rF+0.028],[zR,rR,rR+0.03]].forEach(a=>b81ArchLip(M,Sh,a,blk,0.02,{out:0.012}));
  b81Rib(M,t=>{const [p,n]=Sh.end(-0.86+1.72*t,0.36,false);return [b81add(p,n,0.012),n];},0,1,hi?20:6,0.07,0.004,blk,'matte',{h:0.016});
  b81Rib(M,t=>{const [p,n]=Sh.end(-0.85+1.7*t,0.27,true);return [b81add(p,n,0.01),n];},0,1,hi?20:6,0.05,0.004,blk,'matte',{h:0.012});
  // нос: решётка-щель, указатели, номер, резиновая губа
  const nose=(x,y)=>Sh.end(x,y,true),tail=(x,y)=>Sh.end(x,y,false);
  const gw=0.6+vs(20,-0.12,0.14,0),gb=0.3+vs(21,-0.05,0.07,0),gh=0.06+vs(22,-0.02,0.07,0);b81Patch(M,nose,-gw,gw,gb,gb+gh,hi?10:3,2,0.003,blk,'matte');
  [-1,1].forEach(sd=>{b81Patch(M,nose,sd>0?gw:-gw-0.2,sd>0?gw+0.2:-gw,gb+0.03,gb+0.08,3,1,0.004,'#d98a1c','lens',{l:0});});
  b81Plate(M,nose,-0.25,0.25,0.22,0.29,{num:S.num});
  // фары: поднятые блоки (в 1970-е у клиновидных купе фары прятались и поднимались) — по две круглые фары в каждом
  [-1,1].forEach(sd=>{const hx0=0.42+vs(23,-0.1,0.12,0),hx1=hx0+vs(24,0.3,0.48,0.4),xa=sd*hx0,xb=sd*hx1,zb=z1-0.32+vs(25,-0.08,0.04,0),za=zb-vs(26,0.2,0.36,0.32),x0=Math.min(xa,xb),x1=Math.max(xa,xb),yb=Math.min(Sh.topY(x0,zb),Sh.topY(x1,zb))-0.01,hh=vs(27,0.09,0.14,0.12),nl=hi?vp(28,[1,2,2,3],2):Math.min(2,vp(28,[1,2,2,3],2)),lr=0.04*(nl===1?1.4:nl===3?0.8:1);
    mRBox(M,x0,yb,za,x1,yb+hh,zb,0.02,col,'paint');mRBox(M,x0+0.015,yb+0.015,zb-0.004,x1-0.015,yb+hh-0.015,zb+0.004,0.01,blk,'matte');
    for(let q=0;q<nl;q++){const t=(q+0.5)/nl;b81Lamp(M,[x0+(x1-x0)*t,yb+hh/2,zb+0.004],[0,0,1],lr,{rim:'#2a2a2c',rimM:'paint'});}});
  // крышка багажника спереди: шов
  [-1,1].forEach(sd=>b81Rib(M,t=>Sh.top(sd*0.38,1.1+(z1-1.3)*t),0,1,8,0.005,0.002,blk,'matte'));
  // боковина: двери, ручка, воздухозаборник, зеркала
  [-1,1].forEach(sd=>{const sdz=(z,y)=>Sh.side(z,y,sd);
    [zWb-0.04,-0.42+vs(29,-0.06,0.08,0)].forEach(zz=>b81Rib(M,t=>sdz(zz,0.24+t*(Sh.sec(zz,0.52)[1]-0.26)),0,1,8,0.006,0.002,blk,'matte'));
    b81Patch(M,(z,y)=>sdz(z,y),-0.36,-0.22,0.72,0.75,2,1,0.003,blk,'matte');
    if(!(V&&V.r(30)<0.2))b81Patch(M,(z,y)=>sdz(z,y),-1.02+vs(31,-0.1,0.1,0),-0.62+vs(31,-0.1,0.1,0)+vs(32,-0.1,0.2,0),0.6,0.7,4,2,0.003,'#0c0c0d','matte');
    const [mp]=sdz(0.58,0.84),hp=[mp[0]+sd*0.05,mp[1]+0.07,mp[2]-0.02];b81Tube(M,[mp,hp],0.012,blk,'paint');mRBox(M,hp[0]-0.035,hp[1]-0.035,hp[2]-0.05,hp[0]+0.035,hp[1]+0.035,hp[2]+0.03,0.015,blk,'paint');});
  // жалюзи над мотором, щётки
  const nlv=hi?vp(33,[4,5,7,9],7):Math.min(7,vp(33,[4,5,7,9],7));for(let q=0;q<nlv;q++){const z=-1.3+q*0.1;b81Patch(M,(z2,u)=>Hs.at(z2,u,1),z,z+0.04,0.66,1,1,3,0.004,'#101011','matte');b81Patch(M,(z2,u)=>Hs.at(z2,u,-1),z,z+0.04,0.66,1,1,3,0.004,'#101011','matte');}
  b81Wipers(M,Hs,0.64,blk);
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.6,rear:'small'},{col:'#0e0e0f',mat:'paint',r:0.007});
  // корма: чёрная панель, фонари, номер, четыре трубы
  const rp=vs(34,0.0,0.1,0),rpw=0.88+vs(35,-0.1,0.06,0);b81Patch(M,tail,-rpw,rpw,0.38,0.7+rp,hi?10:3,3,0.003,blk,'matte');
  [-1,1].forEach(sd=>{MTAG.l=1;b81Patch(M,tail,sd>0?0.5:-0.86,sd>0?0.86:-0.5,0.5,0.64,4,2,0.006,'#b3140c','lens',{l:1});MTAG.l=0;
    b81Patch(M,tail,sd>0?0.36:-0.48,sd>0?0.48:-0.36,0.5,0.64,2,2,0.006,'#d98a1c','lens',{l:0});M.lamps.push([sd*0.68,0.57,z0-0.02]);
    (V&&V.r(36)<0.4?[0.2]:[0.14,0.28]).forEach(x=>b81Rev(M,[sd*x,0.3,z0+0.05],[0,0,-1],[[0.034,0],[0.038,0.14],[0.03,0.15],[0.0,0.12]],hi?12:6,'#c8ccd0','chrome'));});
  b81Plate(M,tail,-0.25,0.25,0.42,0.5,{num:S.num});
  if(hi&&V&&V.r(37)<0.45){const zs=z0+0.28,ys=Sh.topY(0,zs);mRBox(M,-rpw*0.9,ys,z0+0.02,rpw*0.9,ys+0.04+0.03*V.r(38),zs,0.012,vp(39,[blk,col],blk),'paint');}
  // салон: пол, низкие ковши, панель, руль, рычаг; водитель полулёжа
  const fy=0.185;mFace(M,[[-0.6,fy,-1.0],[0.6,fy,-1.0],[0.6,fy,0.72],[-0.6,fy,0.72]],'#1c1b1a','cloth',[0,fy-1,0]);
  b81Dash70(M,X,{x:0.38,zf:0.38,ytop:0.68,ybot:0.42,hw:0.72,fy:0.185,col:'#6a4a30'});
  [-1,1].forEach(sd=>{const x=sd*0.36;mRBox(M,x-0.22,0.185,-0.36,x+0.22,0.23,0.1,0.03,'#7a5638','leather');mRBox(M,x-0.22,0.2,-0.46,x+0.22,0.8,-0.35,0.06,'#7a5638','leather');b81Pleats(M,x-0.2,x+0.2,0.233,-0.34,0.08,5,'#5e412a');});
  // приборы перед водителем: два круглых прибора в козырьке

  b81Steer(M,0.38,0.64,0.3,0.17,0.45,1973);b81Column(M,{x:0.38,y:0.6,z:0.32,era:1973,fy:0.185,zp:0.58});b81Inside(M,{x:0.38,fy:0.185,zDash:0.4,zHead:-0.12,yHead:1.04,visor:'#2a2a2c',mini:1});b81Sit(X,0.38,0.2,-0.2,0.32,0.64,0.78,0.3,{zF:0.66,yF:0.2,c:'#2a2e36'});
  M.eye=[0.38,0.95,-0.12];M.exh=[[0.2,0.3,z0]];return {len:[z0,z1],track:tR*2};};

/* ===== понтонный седан 1950-х: гладкие борта без отдельных крыльев, хром, двухцветная окраска ===== */
// 0.81 · 3D (81.6): у легенды — свои черты облика (46l3-legend-traits81.js): двухцветность, плавники, решётка, фары, молдинг, хром, бамперы
B81_KINDS.pontoon50=X=>{const {M,S,hi}=X,T=(typeof legendTraits==='function'&&legendTraits(S.lg))||{},V=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,col=S.color||'#4d6b86',
  two=T.t2==='0'?0:T.t2==='1'?1:V?(V.r(20)<(S.y>=1954?0.55:0.3)?1:0):S.y>=1952?1:0,roofC=two?(V&&V.r(21)<0.3?'#2f3238':'#ecebe4'):col,chrome='#d6dadf',wb=2.84+vs(1,-0.08,0.1,0),zF=wb/2,zR=-wb/2,r=0.345+vs(2,-0.01,0.014,0),tF=0.74+vs(3,-0.02,0.025,0),z0=-2.42-vs(4,-0.06,0.1,0),z1=2.4+vs(5,-0.08,0.1,0),
  dW=vs(6,-0.06,0.07,0),zWb=0.98+dW,zWt=0.5+dW+vs(7,-0.05,0.05,0),zRb=-1.28+vs(8,-0.07,0.07,0),zRt=-0.78+vs(9,-0.1,0.1,0)+(zRb+1.28)*0.5,yk=vs(10,-0.05,0.05,0),nk=vs(11,-0.03,0.04,0),wk=vs(12,-0.03,0.035,0);
  X.setWt('disc');
  const yt=b81Mono([[z0,0.74],[z0+0.07,0.88],[z0+0.3,0.96],[-1.2,0.99+nk*0.5],[0.95,1.0+nk],[z1-0.5,0.96+nk],[z1-0.12,0.88+nk*0.5],[z1,0.66+nk*0.5]]);
  const Sh=b81Shell(M,{z0,z1,col,n:4.2,tuck:0.12,sL:0.42,endK0:1.5,endK1:1.4,
    peak:(z,xr)=>0.05*b81ss(z1-1.0,z1-0.35,z)*(1-b81ss(z1-0.2,z1-0.04,z))*Math.exp(-Math.pow((xr-0.8)/0.14,2))+(T.fi==='none'?0:T.fi==='large'?0.11:T.fi?0.045:V?vs(13,0,0.12,0):0.045)*b81ss(-1.75,-2.3,z)*Math.exp(-Math.pow((xr-0.86)/0.1,2)),
    hw:b81Mono([[z0,0],[z0+0.006,0.45],[z0+0.04,0.7],[z0+0.16,0.84],[-1.6,0.9],[-0.2,0.92+wk],[1.2,0.91+wk],[z1-0.5,0.88+wk],[z1-0.18,0.8],[z1-0.06,0.62],[z1-0.015,0.38],[z1,0]]),
    ys:b81Mono([[z0,0.5],[z0+0.12,0.36],[-1.9,0.3],[z1-0.5,0.3],[z1-0.12,0.36],[z1,0.44]]),
    ym:z=>0.7+0.03*b81ss(-2.4,-1.6,z),yt,
    arches:[[zF,r,r+0.06],[zR,r,r+0.05]],cut:{z0:zRb,z1:zWb,s:0.62},extraZ:[zRt,zWt,-0.12,zWb+0.04],bulk:[[zWb,'#3a3330',-1],[zRb,'#3a3330',1]],
    inner:{z0:zRb+0.03,z1:zWb-0.03,c:'#6a5a4a'},floor:{xin:0.55}});
  const Hs=b81House(M,Sh,{s0:0.62,zRb,zRt,zWt,zWb,yR:b81Mono([[zRb-0.02,1.4+yk*0.6],[zRt,1.5+yk],[(zRt+zWt)/2,1.53+yk],[zWt,1.5+yk],[zWb+0.02,1.4+yk*0.6]]),tum:0.86,ru:2.6,uS:0.55,rc:0.18,bow:0.03,
    rear:'notch',zB:[-0.12],col,roof:roofC,frame:chrome,belt:chrome,beltM:'chrome',bpil:col,cpil:roofC,drip:chrome,lin:'#d8d0c0',glass:'#5e7078',frontPow:0.9});
  [-1,1].forEach(sd=>{b81Wheel(X,sd*tF,r,zF,r,0.19+vs(14,-0.015,0.02,0),true,'disc',{ww:V&&V.r(15)<0.4?0:1,discC:col});b81Wheel(X,sd*tF,r,zR,r,0.19+vs(14,-0.015,0.02,0),false,'disc',{ww:V&&V.r(15)<0.4?0:1,discC:col});});
  const nose=(x,y)=>Sh.end(x,y,true),tail=(x,y)=>Sh.end(x,y,false);
  // решётка: тёмный проём, хромовая рамка и три бруса
  const gw=vs(30,-0.08,0.1,0),gy=vs(31,-0.05,0.07,0);
  b81Patch(M,nose,-0.62-gw,0.62+gw,0.5+gy*0.4,0.7+gy,hi?12:3,2,0.004,'#141516','matte');
  const gC=T.c==='low'?col:chrome,gM=T.c==='low'?'paint':'chrome',g=T.g||(V&&hi?V.pick(32,['wide','wide','tall','oval','mesh','split']):'wide');
  if(g==='tall'||g==='split'){// высокая решётка: рамка и вертикальные прутья (у «split» — перемычка посередине)
    const tw=0.3+gw*0.6,tb=0.46+gy*0.2,tt=0.84+gy;b81Patch(M,nose,-tw,tw,tb,tt,hi?6:2,3,0.006,'#141516','matte');
    [-1,1].forEach(sd=>b81Rib(M,t=>nose(sd*(tw+0.01),tb+(tt-tb)*t),0,1,6,0.022,0.008,gC,gM,{h:0.012}));[tb,tt].forEach(y=>b81Rib(M,t=>nose(-tw-0.01+(tw*2+0.02)*t,y),0,1,hi?8:3,0.022,0.008,gC,gM,{h:0.012}));
    const nbr=hi?vp(33,[6,9,12,15],9):4;for(let k=1;k<nbr;k++){const x=-tw-0.01+(tw*2+0.02)*k/nbr;b81Rib(M,t=>nose(x,tb+0.01+(tt-tb-0.02)*t),0,1,4,0.01,0.01,gC,gM,{h:0.006});}
    if(g==='split')b81Rib(M,t=>nose(0,tb+(tt-tb)*t),0,1,4,0.03,0.012,col,'paint',{h:0.016});}
  else if(g==='oval'||g==='horseshoe'||g==='round'){// овал: эллиптическая рамка вокруг тёмного проёма и решётка-сетка
    const ox=0.5+gw*0.8,oy=0.12+gy*0.5,ov=t=>{const a=t*Math.PI*2;return nose(ox*Math.cos(a),0.6+gy*0.5+oy*Math.sin(a));};b81Rib(M,ov,0,1,hi?28:8,0.026,0.01,gC,gM,{h:0.012});
    [0.54,0.6,0.66].forEach(y=>b81Rib(M,t=>nose(-ox*0.88+ox*1.76*t,y+gy*0.5),0,1,hi?12:4,0.01,0.01,gC,gM,{h:0.005}));}
  else{const wx=0.64+gw,y0=0.5+gy*0.4,y1=0.7+gy;[y0,y1].forEach(y=>b81Rib(M,t=>nose(-wx+2*wx*t,y),0,1,hi?16:4,0.022,0.008,gC,gM,{h:0.01}));[-1,1].forEach(sd=>b81Rib(M,t=>nose(sd*wx,y0+(y1-y0)*t),0,1,4,0.022,0.008,gC,gM,{h:0.01}));
    if(g==='mesh'){for(let k=0;k<(hi?9:3);k++){const x=(-0.58-gw)+(1.16+2*gw)*k/(hi?8:2);b81Rib(M,t=>nose(x,y0+0.01+(y1-y0-0.02)*t),0,1,3,0.008,0.008,gC,gM,{h:0.005});}}
    const nh=hi?vp(34,[2,3,4],3):Math.min(2,vp(34,[2,3,4],3));for(let k=0;k<nh;k++){const y=y0+0.06+(y1-y0-0.12)*(nh>1?k/(nh-1):0.5);b81Rib(M,t=>nose(-wx+0.04+(2*wx-0.08)*t,y),0,1,hi?14:4,0.012,0.012,gC,gM,{h:0.006});}}
  // фары в «бровях» крыльев, подфарники
  const q4=T.l?T.l==='4round':hi&&V&&V.r(35)<0.3,lk=vs(36,0.85,1.2,1),lxo=vs(37,-0.05,0.05,0),lyo=vs(38,-0.04,0.04,0);
  [-1,1].forEach(sd=>{const [p,n]=nose(sd*(0.7+lxo),0.8+lyo);b81Head50(M,p,b81Fwd(n),col,(q4?0.075:0.095)*lk);if(q4){const [p2,n2]=nose(sd*(0.52+lxo),0.78+lyo);b81Lamp(M,p2,n2,0.06,{l:2});}const [q,m]=nose(sd*0.62,0.44);b81Lamp(M,q,m,0.035,{lens:'#e8b45a',l:0});});
  // бамперы с клыками
  const bump=(front)=>{const pts=[],yy=0.43+vs(39,-0.04,0.04,0),bx=0.86+vs(40,-0.06,0.08,0);for(let k=0;k<=(hi?14:5);k++){const x=-bx+2*bx*k/(hi?14:5),[p,n]=Sh.end(x,yy,front);pts.push(b81add(p,n,0.075));}
    const e0=pts[0],e1=pts[pts.length-1];pts.unshift([e0[0]+0.02,yy,e0[2]+(front?-0.16:0.16)]);pts.push([e1[0]-0.02,yy,e1[2]+(front?-0.16:0.16)]);
    const bk=(T.c==='high'?1.25:T.c==='low'?0.8:1)*vs(41,0.8,1.3,1);b81Tube(M,pts,0.045*bk,chrome,'chrome',hi?8:4);b81Tube(M,pts.map(p=>[p[0],p[1]-0.045*bk,p[2]]),0.03*bk,chrome,'chrome',hi?6:3);
    if(T.bu!=='blade'&&T.bu!=='wrap')[-1,1].forEach(sd=>{const [p,n]=Sh.end(sd*0.4,0.43,front);const c=b81add(p,n,0.1);b81Rev(M,[c[0],c[1]-0.04,c[2]],[0,1,0],[[0.035,-0.02],[0.04,0.06],[0.03,0.14],[0.012,0.17],[0,0.172]],hi?12:6,chrome,'chrome');});};
  bump(true);bump(false);
  // боковина: хромовая «стрела», двери, ручки, лючок бака
  const trm=T.tr||(V&&hi?V.pick(43,['strip','spear','spear','none']):'spear');
  [-1,1].forEach(sd=>{const sdz=(z,y)=>Sh.side(z,y,sd);
    if(trm!=='none')[[z1-0.3,zF+r+0.08],[zF-r-0.08,zR+r+0.07],[zR-r-0.07,-2.2]].forEach(([za,zb])=>b81Rib(M,t=>{const z=za+(zb-za)*t,g=(2.1-z)/4.3;return sdz(z,(trm==='strip'?0.66:0.62-0.05*b81ss(0.2,0.8,g))+vs(42,-0.04,0.04,0));},0,1,hi?10:3,0.022,0.004,chrome,'chrome',{h:0.008}));
    [0.95,-0.12,-1.22].forEach(zz=>b81Rib(M,t=>sdz(zz,0.31+t*(Sh.sec(zz,0.62)[1]-0.33)),0,1,8,0.005,0.002,'#1c2430','matte'));
    [0.18,-0.98].forEach(zz=>{const [p,n]=sdz(zz,0.86);b81Tube(M,[b81add(p,n,0.012),b81add(b81add(p,n,0.014),[0,0,-1],0.13)],0.011,chrome,'chrome',6);});
    const [mp]=sdz(0.88,0.98),hp=[mp[0]+sd*0.08,mp[1]+0.08,mp[2]];b81Tube(M,[mp,hp],0.01,chrome,'chrome');b81Rev(M,hp,[0,0,-1],[[0.05,-0.01],[0.055,0.01],[0,0.015]],hi?12:6,chrome,'chrome');});
  // крышка багажника и капот: швы, эмблема-«птичка» без марки, щётки
  [-1,1].forEach(sd=>{b81Rib(M,t=>Sh.top(sd*0.62,1.05+1.15*t),0,1,10,0.005,0.002,'#1c2430','matte');b81Rib(M,t=>Sh.top(sd*0.6,-1.32-0.95*t),0,1,8,0.005,0.002,'#1c2430','matte');});
  b81Wipers(M,Hs,0.9,'#2a2b2e');
  b81Frames(M,Hs,{zRb,zRt,zWt,zWb,uS:0.55,rear:'notch'});
  // корма: фонари на концах крыльев, номер, отражатели
  [-1,1].forEach(sd=>{MTAG.l=1;b81Patch(M,tail,sd>0?0.64:-0.8,sd>0?0.8:-0.64,0.6,0.84,3,4,0.006,'#b3140c','lens',{l:1});MTAG.l=0;M.lamps.push([sd*0.72,0.72,z0+0.04]);
    b81Rib(M,t=>tail(sd*0.62+sd*0.2*t,0.59),0,1,3,0.012,0.006,chrome,'chrome');});
  b81Plate(M,tail,-0.26,0.26,0.5,0.62,{num:S.num});b81Plate(M,nose,-0.26,0.26,0.32,0.4,{num:S.num});
  // салон: диваны, металлическая панель в цвет кузова с хромом и приборами, большой тонкий руль
  const fy=0.3;mFace(M,[[-0.82,fy,-1.3],[0.82,fy,-1.3],[0.82,fy,1.0],[-0.82,fy,1.0]],'#3a3330','cloth',[0,fy-1,0]);
  X.seat(0,0.0,0.53,0.74,0.45,0.52,{col:'#8a7460'});X.seat(0,-0.82,0.53,0.58,0.45,0.5,{col:'#8a7460'});b81Pleats(M,-0.72,0.72,0.535,-0.44,-0.02,6,'#6f5c4a');b81Pleats(M,-0.56,0.56,0.535,-1.26,-0.84,6,'#6f5c4a');[-1,1].forEach(sd=>mRBox(M,sd*0.86-0.05,0.62,-0.6,sd*0.86+0.05,0.7,0.1,0.03,'#7a6450','leather'));
  b81Dash50(M,X,{x:0.4,zf:0.62,ytop:1.0,ybot:0.74,hw:0.84,col,trim:'#5a4a3c'});

  b81Steer(M,0.4,0.98,0.36,0.21,0.62,1955);b81Column(M,{x:0.4,y:0.93,z:0.42,era:1955,fy:0.3,zp:0.8});b81Inside(M,{x:0.4,fy:0.3,zDash:0.62,zHead:0.5,yHead:1.48,mini:1});X.drvF(0.4,0.53,-0.25,0.38,0.98);b81Legs(X,0.4,0.53,-0.25,0.82,0.32,'#3a3a42');
  M.eye=[0.4,1.36,-0.2];M.exh=[[-0.4,0.3,z0+0.1]];return {len:[z0,z1],track:tF*2};};

/* ===== спортивный родстер 1930-х: длинный капот с жалюзи, отдельные крылья с подножкой, вырез дверей, складное стекло, спицы ===== */
B81_KINDS.roadster30=X=>{const {M,S,hi,K}=X,V=(S.nv?null:b81Var(S)),vs=(i,a,c,d)=>V?V.span(i,a,c):d,vp=(i,A,d)=>V?V.pick(i,A):d,T=V?V.T:{},col=S.color||'#8e2a24',chrome='#d3d7dc',wb=2.7+vs(1,-0.1,0.14,0),zF=wb/2,zR=-wb/2,r=0.36+vs(2,-0.015,0.02,0),tF=0.68+vs(3,-0.025,0.03,0),z0=-2.2-vs(4,-0.1,0.16,0),z1=1.46+vs(5,-0.1,0.18,0),
  fc=V&&V.r(6)<0.45?(V.r(7)<0.5?'#141416':shade(col,-0.4)):col,dW=vs(8,-0.05,0.07,0),wn=!hi?(S.wheel==='disc'?'disc':'wire'):T.w==='disc'?'disc':T.w==='wire'?'wire':V?(V.r(9)<0.3?'disc':'wire'):S.wheel==='disc'?'disc':'wire';
  X.setWt(wn);
  const Sh=b81Shell(M,{z0,z1,col,n:2.6,tuck:0.1,sL:0.3,endK0:1.6,
    hw:b81Mono([[z0,0],[z0+0.01,0.26],[z0+0.08,0.42],[z0+0.35,0.52],[-1.2,0.58],[-0.4,0.6+vs(13,-0.03,0.04,0)],[0.1,0.57],[0.35,0.45],[0.6,0.42+vs(14,-0.04,0.05,0)],[z1,0.4+vs(14,-0.04,0.05,0)]]),
    ys:b81Mono([[z0,0.68],[z0+0.2,0.52],[z0+0.5,0.47],[0.2,0.47],[0.45,0.6],[z1,0.6]]),
    ym:b81Mono([[z0,0.72],[-1.6,0.76],[0.2,0.8],[0.5,0.84],[z1,0.84]]),
    yt:b81Mono([[z0,0.76],[z0+0.12,0.9+vs(10,-0.03,0.04,0)],[-1.5,0.98+vs(10,-0.03,0.04,0)],[-0.6,1.0+vs(10,-0.03,0.04,0)],[0.1,1.04+vs(11,-0.03,0.03,0)],[0.45,1.08+vs(11,-0.03,0.03,0)],[z1,1.05+vs(12,-0.06,0.04,0)]]),
    arches:[[zR,r,r+0.08]],cut:{z0:-0.98,z1:0.08,s:0.5},extraZ:[0.35,0.45],bulk:[[0.08,'#2a2420',-1],[-0.98,'#4a3021',1]],inner:{z0:-0.98,z1:0.08,c:'#4a3021'},floor:{xin:0.4}});
  // торец капота у радиатора — заглушка
  {const ring=[];for(let k=0;k<=12;k++){const s=k/12;const [x,y]=Sh.sec(z1,s);ring.push([x,y,z1]);}for(let k=11;k>=1;k--){const s=k/12;const [x,y]=Sh.sec(z1,s);ring.push([-x,y,z1]);}mFace(M,ring,'#18191b','matte',[0,0.8,z1-1]);}
  // рама, мосты, рессоры, колёса
  X.chassis(wb,tF*2,r,r,0.14,{yf:0.56,fw:0.36,zEng0:0.4,zEng1:z1-0.3});
  M.wheels.forEach((w,i)=>b81Tread(M,w,{tw:0.14,wi:i+1}));
  // крылья: переднее стекает к подножке, подножка — к заднему
  [-1,1].forEach(sd=>{const x=sd*tF;
    const fp=arcPath(r,zF,r+0.07,0.12,Math.PI*0.72,hi?14:6).concat(bez2([r+Math.sin(Math.PI*0.72)*(r+0.07),zF+Math.cos(Math.PI*0.72)*(r+0.07)],[0.5,0.62],[0.42,0.4],hi?6:3)).concat([[0.42,0.0],[0.42,-0.6],[0.43,-0.86]]);
    mSweep(M,x,fp,0.25+vs(15,-0.04,0.06,0),0.06+vs(16,-0.015,0.03,0),fc,[r,zF],{skirt:vs(17,0.0,0.07,0.03)});
    const rp=bez2([0.43,-0.86],[0.45,-0.98],[r+Math.sin(Math.PI*0.24)*(r+0.08),zR+Math.cos(Math.PI*0.24)*(r+0.08)],hi?4:2).concat(arcPath(r,zR,r+0.08,Math.PI*0.24,Math.PI*0.92,hi?14:6));
    mSweep(M,x,rp,0.24+vs(18,-0.04,0.06,0),0.06+vs(19,-0.015,0.03,0),fc,[r,zR],{skirt:vs(20,0.0,0.07,0.03)});
    // резина на подножке
    b81Patch(M,(z,u)=>[[x+u,0.43+0.025,z],[0,1,0]],-0.62,-0.05,-0.1,0.1,3,1,0.004,'#1a1a1b','matte');});
  // радиатор с вертикальными жалюзи, фары на перекладине, бамперы
  const rw=0.4+vs(21,-0.06,0.08,0),rb=0.6+vs(22,-0.05,0.05,0),rt=1.14+vs(23,-0.1,0.1,0),lx=0.52+vs(24,-0.08,0.14,0),ly=0.98+vs(25,-0.06,0.05,0),lr=0.12*vs(26,0.8,1.2,1),zl=z1+0.06+vs(27,-0.05,0.07,0);
  X.radiator(z1+0.04,rw,rb,rt,hi?vp(28,['shutter','vee','coil','honey','shutter'],'shutter'):'shutter',{apron:1});
  [-1,1].forEach(sd=>X.headlamp(sd*lx,ly,zl,lr,hi&&V&&V.r(29)<0.25?'':'drum'));b81Tube(M,[[-lx,ly-0.12,zl-0.04],[lx,ly-0.12,zl-0.04]],0.016*vs(30,0.8,1.4,1),chrome,'chrome');
  if(!(V&&V.r(31)<0.2))X.bumper(z1+0.32,0.72+vs(32,-0.1,0.12,0),0.44+vs(33,-0.03,0.04,0));if(!(V&&V.r(34)<0.15))X.bumper(z0-0.22,0.72+vs(35,-0.1,0.12,0),0.5);
  // капот: петля посередине, жалюзи по бокам, ремни
  b81Rib(M,t=>Sh.top(0,0.36+(z1-0.38)*t),0,1,8,0.018*vs(36,0.6,1.7,1),0.004,chrome,'chrome',{h:0.008});
  [-1,1].forEach(sd=>{const lq=Math.min(vp(37,[6,8,9,11,13],9),hi?99:9),ls=vp(38,[0.065,0.075,0.085],0.085),lz=0.55+vs(39,-0.05,0.1,0);for(let q=0;q<lq&&lz+q*ls<z1-0.08;q++){const z=lz+q*ls;b81Patch(M,(zz,y)=>Sh.side(zz,y,sd),z,z+ls*0.36,0.66+vs(40,-0.03,0.04,0),0.92,1,3,0.004,'#141414','matte');}
    if(!(V&&V.r(41)<0.3))b81Rib(M,t=>{const [p,n]=Sh.top(sd*0.3*(1-t),0.9);return [p,n];},0,1,4,0.03,0.004,'#3a2618','leather');});
  // стекло: складное, в хромовой рамке; кант по вырезу; запаска на корме; фонарь; номер
  X.windscreen(0.12+dW,0.5+vs(42,-0.04,0.05,0),1.04+vs(12,-0.06,0.04,0)*0.5,1.38+vs(43,-0.08,0.1,0),{lean:0.1*vs(44,0.3,1.8,1),stays:1,split:V&&V.r(45)<0.3});
  {const P=[],ed=0.5;for(let k=0;k<=8;k++){const z=-0.98+1.06*k/8;P.push(Sh.pt(z,ed,1));}for(let k=0;k<=6;k++){const s=ed+(1-ed)*k/6;P.push(Sh.pt(0.08,s,1));}for(let k=5;k>=0;k--){const s=ed+(1-ed)*k/6;P.push(Sh.pt(0.08,s,-1));}
    for(let k=8;k>=0;k--){const z=-0.98+1.06*k/8;P.push(Sh.pt(z,ed,-1));}for(let k=0;k<=6;k++){const s=ed+(1-ed)*k/6;P.push(Sh.pt(-0.98,s,-1));}for(let k=5;k>=0;k--){const s=ed+(1-ed)*k/6;P.push(Sh.pt(-0.98,s,1));}
    b81Tube(M,P,0.024,'#3a2618','leather',hi?6:3);}
  const sp=hi?vp(46,['rear','rear','side','none'],'rear'):'rear';if(sp==='rear')X.spare(0,0.74,z0-0.1,0.36,0.14,'z');else if(sp==='side')[-1,1].forEach(sd=>X.spare(sd*0.58,0.8,zF-0.78,0.36,0.14,'x'));
  X.tailLamp(0.58,0.62,z0+0.12);X.tailLamp(-0.58,0.62,z0+0.12);
  b81Plate(M,(x,y)=>[[x,y,z0-0.1],[0,0,-1]],-0.2,0.2,sp==='rear'?0.3:0.5,sp==='rear'?0.42:0.62,{num:S.num});
  // салон: пол, обивка стенок, два ковша, деревянная панель с приборами, большой руль
  const fy=0.5;mFace(M,[[-0.5,fy,-0.98],[0.5,fy,-0.98],[0.5,fy,0.08],[-0.5,fy,0.08]],'#2a2420','cloth',[0,fy-1,0]);
  mFace(M,[[-0.52,fy,0.07],[0.52,fy,0.07],[0.5,1.0,0.07],[-0.5,1.0,0.07]],'#6a4a2c','wood',[0,0.8,0.5]);
  [0.16,0.3,-0.24].forEach((x,i)=>{b81Rev(M,[x,0.9,0.066],[0,0,-1],[[0.042,0],[0.046,0.008],[0.04,0.01],[0,0.01]],hi?14:6,chrome,'chrome');b81Rev(M,[x,0.9,0.066],[0,0,-1],[[0.038,0.011],[0,0.011]],hi?14:6,i===2?'#1a1a1a':'#efe8d8','paint');});
  [-1,1].forEach(sd=>X.seat(sd*0.27,-0.25,0.66,0.22,0.42,0.42,{bucket:1,col:vp(47,['#4a3021','#7a2f2a','#23282e','#6a5a40','#2e3a30'],undefined)}));
  X.steer(0.27,1.1,-0.08,0.2,0.55);[0.16,0.3].forEach((x,i)=>b81Needle(M,[x,0.9,0.054],[0,0,-1],0.038,i?2.0:1.1));X.drvF(0.27,0.66,-0.5,-0.06,1.1);b81Legs(X,0.27,0.66,-0.5,0.4,0.52,'#4a4238');
  M.eye=[0.27,1.46,-0.44];M.exh=[[0.4,0.32,z0]];return {len:[z0-0.25,1.82],track:tF*2};};

// 0.81 · 3D (81.6): простой уровень легенды не тяжелее прежнего. Строим с чертами легенды и без разброса (S.nv), оставляем модель с меньшим числом граней.
function b81Lite(f){return function(X){if(X.hi||!X.S||!X.S.lg||X.S.nv)return f(X);
  const M=X.M,snap=()=>{const o={};for(const k in M)o[k]=Array.isArray(M[k])?M[k].slice():M[k];return o},
    rest=o=>{for(const k in o){if(Array.isArray(o[k])&&Array.isArray(M[k])){const a=M[k],b=o[k];a.length=0;for(let i=0;i<b.length;i++)a.push(b[i]);}else M[k]=o[k];}for(const k in M)if(!(k in o))delete M[k];};
  const s0=snap();let w1,w2;
  const r1=f(Object.assign({},X,{setWt:v=>{w1=v;X.setWt(v);}})),s1=snap();
  rest(s0);const r2=f(Object.assign({},X,{S:Object.assign({},X.S,{nv:1}),setWt:v=>{w2=v;X.setWt(v);}})),s2=snap();
  if(s1.F.length<=s2.F.length){rest(s1);if(w1!==undefined)X.setWt(w1);return r1;}return r2;};}
B81_KINDS.pontoon50=b81Lite(B81_KINDS.pontoon50);B81_KINDS.roadster30=b81Lite(B81_KINDS.roadster30);B81_KINDS.wedge70=b81Lite(B81_KINDS.wedge70);
