/* ================= 0.82 · живой заезд, 82.38: ВОДИТЕЛЬ МАШИНЫ ПОД УПРАВЛЕНИЕМ ИГРЫ =================
   Слово автора (20 декабря): «Компьютер ужасно водит, когда его видно на экране». Замер (game/test/race82bench.js, Гран-при Германии 1966):
   до финиша доезжала треть машин, по 50 вылетов на заезд, всегда в одних и тех же поворотах. Причины по телеметрии:
   1) руль: на скорости выше 108 км/ч к точке прицела на линии ещё раз прибавлялась кривизна поворота (правка 0.60) — руль закладывал
      дугу вдвое круче нужной, и машина уходила за внутреннюю бровку;
   2) скорость: замедление бралось «по паспорту тормозов», без спуска (на 10 % спуска — минус 1 м/с²) и без предела осей по блокировке;
      кривизна смотрелась через точку — пик крутого поворота мог выпасть;
   3) обгон: полоса обгона считалась от оси дороги и менялась каждый такт (то слева, то справа) — машина металась поперёк дороги в повороте.
   Теперь: путь машины — гоночная линия со своей точностью (pathOf82: сдвиг, кривизна и направление в каждой точке) плюс плавный сдвиг
   обгона; руль — нужная кривизна пути + возврат к пути (по сдвигу и направлению), угол колёс — из обратной модели шины; скорость —
   профиль «с конца» по пути, с уклоном, мокрым и лужами впереди и пределом тормозов по осям. */
const DRV82={q0:0.70,q1:0.20,bq0:0.70,bq1:0.18,w:1.7,z:0.9,yr:0.25,latV:2.6};
// Ось дороги без зубцов карты: у настоящих карт точки через 4 м, и поворот ломаной собран в отдельных вершинах (R 20–60 м среди дуги
// R 150 м) — путь новичка, что жмётся к оси, повторял эти зубцы. Сглаженная ось — средняя по ±7 точкам (28 м), сдвиг не больше метра
function axis82(T){if(T.axis82)return T.axis82;const n=T.n,cl=!!T.closed,S=new Float32Array(n),P=T.pts,ix=j=>cl?((j%n)+n)%n:j<0?0:j>=n?n-1:j,lim=Math.min(1,Math.max(0.2,T.W/2-1.6));
  for(let i=0;i<n;i++){let x=0,z=0,w=0;const h=cl?7:Math.min(7,i,n-1-i);for(let d=-h;d<=h;d++){const q=P[ix(i+d)],k=1-Math.abs(d)/(h+1);x+=q[0]*k;z+=q[2]*k;w+=k;}S[i]=clamp((x/w-P[i][0])*T.N[i][0]+(z/w-P[i][2])*T.N[i][1],-lim,lim);}
  return T.axis82=S;}
// Путь машины с точностью pr: lat — сдвиг от оси дороги, X/Z — точки, H — курс, K — кривизна в знаке поворота машины (r/v), A — наибольшая
// кривизна пары точек (профиль скорости считается через точку), Q — кривизна сглаженной оси (для того, кто едет в стороне от линии)
function pathOf82(T,pr){const k=Math.round(clamp(pr,0,1)*10),C=T.path82||(T.path82={});if(C[k])return C[k];const L=lineOf(T),S=axis82(T),n=T.n,cl=!!T.closed,q=k/10,lat=new Float32Array(n),X=new Float32Array(n),Z=new Float32Array(n),H=new Float32Array(n),A=new Float32Array(n);
  const ix=j=>cl?((j%n)+n)%n:j<0?0:j>=n?n-1:j;for(let i=0;i<n;i++){lat[i]=L.lat[i]*q+S[i]*(1-q);X[i]=T.pts[i][0]+T.N[i][0]*lat[i];Z[i]=T.pts[i][2]+T.N[i][1]*lat[i];}
  const crv=(X,Z,H)=>{const K=new Float32Array(n),K1=new Float32Array(n);for(let i=0;i<n;i++){const a=ix(i-2),b=ix(i+2);H[i]=Math.atan2(X[b]-X[a],Z[b]-Z[a]);}
    for(let i=0;i<n;i++){const a=ix(i-1),b=ix(i+1);K1[i]=a===b?0:angWrap(H[b]-H[a])/Math.max(1,Math.hypot(X[b]-X[i],Z[b]-Z[i])+Math.hypot(X[i]-X[a],Z[i]-Z[a]));}
    for(let i=0;i<n;i++)K[i]=(K1[ix(i-1)]+2*K1[i]+K1[ix(i+1)])/4;return K;};
  const K=crv(X,Z,H);for(let i=0;i<n;i++)A[i]=Math.max(Math.abs(K[i]),Math.abs(K[ix(i+1)]));
  if(!T.axK82){const x=new Float32Array(n),z=new Float32Array(n);for(let i=0;i<n;i++){x[i]=T.pts[i][0]+T.N[i][0]*S[i];z[i]=T.pts[i][2]+T.N[i][1]*S[i];}const q0=crv(x,z,new Float32Array(n));T.axK82=q0.map((v,i)=>Math.max(Math.abs(v),Math.abs(q0[ix(i+1)])));}
  return C[k]={lat,X,Z,H,K,A,Q:T.axK82};}
// Дорога для скорости: сцепление сухое и мокрое по покрытию, тряска, уклон — один раз на гонку
function road82(T){if(T.road82)return T.road82;const n=T.n,cl=!!T.closed,dry=new Float32Array(n),wet=new Float32Array(n),G=new Float32Array(n),P=T.pts,ix=j=>cl?((j%n)+n)%n:j<0?0:j>=n?n-1:j;
  for(let i=0;i<n;i++){const S=SURF[roadSurfKey(T,i)],tun=T.tunAt&&T.tunAt[i],rg=T.rg,wa=rg?rg.wash[i]+rg.cob[i]*0.6:0,k=1-clamp(wa/0.012,0,1.4)*0.07;dry[i]=S.mu*k;wet[i]=S.mu*k*(tun?1:(S.wet||1));
    const a=ix(i-2),b=ix(i+2);let d=b-a;if(d<=0)d+=n;G[i]=clamp((P[b][1]-P[a][1])/(Math.max(1,d)*T.step),-0.4,0.4);}
  return T.road82={dry,wet,G};}
// сколько угла увода нужно шине, чтобы дать долю x своего предела (обратная tyreSat)
function slipFor82(x){x=clamp(x,-0.97,0.97);return Math.atanh(x)/PHY.tk;}
// Руль и скорость: возвращает {vt, aNeed, aLat} — скорость профиля здесь, нужное замедление, доля сцепления, занятая поворотом
function drive82(c,trk,dt,sk){
  const {n,closed,step}=trk,v=Math.max(0,c.vx),pr=linePrec(c),P=pathOf82(trk,pr),RD=road82(trk),wr=R&&R.wetK!==undefined?R.wetK:R&&R.wx&&R.wx.rain?1:0,ix=j=>closed?((j%n)+n)%n:j<0?0:j>=n?n-1:j,D=DRV82;
  // ---------- сдвиг от линии: место в ряду на старте, обгон, обочина (laneT) — плавно, не быстрее 2,6 м/с поперёк ----------
  const eB=Math.max(0.3,trk.W/2-1.05-clamp((v-45)*0.02,0,0.5)),i0=c.idx,base=P.lat[i0];
  let goal=c.laneT!==undefined?c.laneT-base:(c.lane||0)*(c.start82===undefined?1:c.start82);
  if(c.o82===undefined||c.ghost82){c.o82=clamp(c.lat-base,-trk.W,trk.W);c.ghost82=0;}
  {const far=Math.abs(c.lat-(base+c.o82))>2.5;if(far)c.o82=c.lat-base;/* вынесло или поставили на дорогу — путь начинается от машины */
    const vm=Math.min(D.latV,0.6+v*0.12)*dt;c.o82+=clamp(goal-c.o82,-vm,vm);}
  const out=c.laneT!==undefined&&Math.abs(c.laneT)>trk.W/2?Math.abs(c.laneT):eB;   // сошедшие и ремонт съезжают на обочину
  // ---------- руль ----------
  const ahead=v*0.16,fi=(c.segT||0)+ahead/step,ia=ix(i0+Math.floor(fi)),ib=ix(ia+1),fr=fi-Math.floor(fi),mix=(A)=>A[ia]+(A[ib]-A[ia])*fr;
  const latP=j=>clamp(P.lat[j]+c.o82,-out,out),kr=mix(P.K),hd=P.H[i0]+angWrap(P.H[ix(i0+1)]-P.H[i0])*(c.segT||0);
  // отклонение от пути — по самой линии пути (а не по ломаной оси): поперёк её курса
  const oN=latP(i0)-P.lat[i0],eP=(()=>{const ch=Math.cos(hd),sh=Math.sin(hd);return -((c.x-P.X[i0])*ch-(c.z-P.Z[i0])*sh)-oN;})();
  const mu=Math.max(0.15,c.muNow||RD.dry[i0]*c.grip),g=mu*GRAV;let want,kd;
  if(v>7){const e=eP,course=c.yaw+Math.atan2(c.vy,Math.max(1,v)),ed=-v*Math.sin(angWrap(course-hd)),w=D.w*clamp(1.35-v/110,0.6,1.2);
    let ay=v*v*kr+clamp(w*w*clamp(e,-3,3)+2*D.z*w*ed,-0.7*g,0.7*g);ay=clamp(ay,-0.97*g,0.97*g);kd=ay/(v*v);
    // передним колёсам — угол увода, который даёт нужную боковую силу, от того, куда они катятся сейчас (снос машины уже учтён)
    const x=ay/g+clamp((kd*v-c.r)*D.yr,-0.35,0.35);want=Math.atan2(c.vy+c.a*c.r,v)+slipFor82(clamp(x,-0.95,0.95));}
  else{const look=6+v*0.8,ti=ix(i0+Math.round(look/step)),tp=trk.pts[ti],tn=trk.N[ti],o=latP(ti),dx=tp[0]+tn[0]*o-c.x,dz=tp[2]+tn[1]*o-c.z,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),lz=dx*fx+dz*fz,lx=dx*fz-dz*fx;
    kd=2*lx/Math.max(16,lz*lz+lx*lx);want=Math.atan(c.L*kd);}
  // зад пошёл в занос — руль по ходу заноса (контрруль), 0.34
  if(v>4&&c.slipR>0.2){const cs=Math.atan2(c.vy+c.a*c.r,Math.max(1,v)),kc=clamp((c.slipR-0.2)/0.25,0,0.9);want=want*(1-kc)+cs*kc;}
  const dmax=Math.min(0.6,Math.abs(Math.atan(c.L*g/Math.max(1,v*v)))*1.4+0.16),dr=(v<7?2.2:1.6+8/(4+v))*dt;c.delta+=clamp(clamp(want,-dmax,dmax)-c.delta,-dr,dr);
  // ---------- профиль скорости впереди «с конца» ----------
  const skS=typeof skA81==='function'?skA81(c,'spd',sk):sk,skB=typeof skA81==='function'?skA81(c,'brk',sk):sk,ord=c.order==='push'?1.03:c.order==='save'?0.94:1;
  const ty=c.grip*twAll(c)*(c.punct?0.85:1),q=clamp((D.q0+D.q1*skS)*ord,0.45,0.97)*(1-0.05*wr)*(c.dmg>30?1-(c.dmg-30)/700:1),muI=j=>(RD.dry[j]+(RD.wet[j]-RD.dry[j])*wr)*ty;
  const muH=muI(i0),bh=brakeReal(c,muH,0.86)*clamp(D.bq0+D.bq1*skB,0.5,0.95),v2=v*v,ds=step*2,m=Math.max(3,Math.min(120,Math.ceil((30+v*2.5+0.7*v2/Math.max(2,bh))/ds)));
  const VL=c._VL||(c._VL=new Float32Array(122)),bk=bh/Math.max(0.1,muH),dragK=c.kd/c.m,side=c.o82,lim=Math.min(c.vtop*1.05,c.vCap||1e9);let vn=lim;
  for(let it=m;it>=0;it--){const j=ix(i0+2*it),mj=muI(j)*(trk.patchAt&&trk.patchAt[j]&&patchHit82(trk,j,P.lat[j]+side)?0.72:1);let k=P.A[j];
    if(side>0.8||side<-0.8){const rk=P.Q[j],x=clamp((Math.abs(side)-0.8)/2.5,0,0.7);if(rk>k)k+=(rk-k)*x;/* в стороне от линии поворот круче */}
    const mg=mj*GRAV,vc=Math.sqrt(q*mg/(k+1e-5)),u=Math.min(1,vn*vn*k/(mg*0.98)),a=Math.max(0.3,bk*mj*Math.sqrt(Math.max(0.03,1-u*u))+GRAV*RD.G[j]*0.95+dragK*vn*vn);
    vn=it===m?Math.min(vc,vn):Math.min(vc,lim,Math.sqrt(vn*vn+2*a*ds));VL[it]=vn;}
  return {vt:VL[0],v1:VL[1],ds,mu,muH,aLat:Math.abs(v*c.r)/(g+0.01),kr,bh,grade:RD.G[i0]};}
// Лужа или грязь на пути машины в точке j (в дождевую лужу — только когда дорога мокрая)
function patchHit82(T,j,lat){const P=T.patches&&T.patches[T.patchAt[j]-1];if(!P||(P.rain&&(!R||(R.wetK||0)<0.45)))return false;return Math.abs(P.lat-lat)<P.b+0.8;}
