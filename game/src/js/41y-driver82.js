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
const DRV82={q0:0.54,q1:0.38,bq0:0.70,bq1:0.18,w:1.7,z:0.9,yr:0.25,latV:2.6,
  road:0.74,             // дорога общего пользования (дорожные гонки, ралли, подъёмы): обрывы, деревья, незаученные повороты — запас больше
  live:{kids:0.52,easy:0.62,normal:0.735,hard:0.90,hist:1.0},liveC:{kids:0.62,easy:0.74,normal:0.87,hard:0.97,hist:1.05}};   // 82.31: темп соперников, когда за рулём игрок: руки на экране не быстрее гонщика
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
// запас в поворотах по виду гонки и — когда за рулём игрок — по уровню сложности (82.31): в расчёте и без игрока уровень уже в силе машин
function pace82(c,T){const t=T.rc&&T.rc.t;let k=t==='road'||t==='rally'||t==='hill'?DRV82.road:1;if(R&&R.mode==='drive'&&!c.player&&!c.you)k*=(k<1?DRV82.live:DRV82.liveC)[(G&&G.diff)||'normal']||0.87;return k;}
// Руль и скорость: возвращает {vt, aNeed, aLat} — скорость профиля здесь, нужное замедление, доля сцепления, занятая поворотом
function drive82(c,trk,dt,sk){
  const {n,closed,step}=trk,v=Math.max(0,c.vx),pr=linePrec(c),P=pathOf82(trk,pr),RD=road82(trk),wr=R&&R.wetK!==undefined?R.wetK:R&&R.wx&&R.wx.rain?1:0,ix=j=>closed?((j%n)+n)%n:j<0?0:j>=n?n-1:j,D=DRV82;
  // ---------- сдвиг от линии: место в ряду на старте, обгон, обочина (laneT) — плавно, не быстрее 2,6 м/с поперёк ----------
  const eB=Math.max(0.3,trk.W/2-1.05-clamp((v-45)*0.02,0,0.5)),i0=c.idx,base=P.lat[i0];
  // на старте машины держат свой ряд 3 с, потом плавно сходятся на линию; дальше у каждого — чуть своя линия
  const tr=R&&R.t!==undefined?R.t-(c.relT&&c.relT<90?c.relT:0):99,fade=clamp(1-(tr-3)/9,0.12,1);
  let goal=c.laneT!==undefined?c.laneT-base:tr<3&&c.o82!==undefined?c.o82:(c.lane||0)*fade;
  if(c.o82===undefined||!(R&&R.t-c.t82<0.5))c.o82=clamp(c.lat-base,-trk.W,trk.W);if(R)c.t82=R.t;/* руль взял автопилот — путь от того места, где машина */
  if(c.o82===undefined)c.o82=clamp(c.lat-base,-trk.W,trk.W);
  // коридор: рядом чужая машина — не ближе корпуса с запасом (traffic82)
  if(c.cor82){const lo=c.cor82[0]-base,hi=c.cor82[1]-base;goal=lo>hi?(lo+hi)/2:clamp(goal,lo,hi);}
  {if(Math.abs(c.lat-(base+c.o82))>2.5)c.o82=c.lat-base;/* вынесло или поставили на дорогу — путь начинается от машины */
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
  if(c.pull81)want-=c.pull81*0.85;   // погнутая подвеска тянет — водитель держит руль с поправкой
  // зад пошёл в занос — руль по ходу заноса (контрруль), 0.34
  if(v>4&&c.slipR>0.2){const cs=Math.atan2(c.vy+c.a*c.r,Math.max(1,v)),kc=clamp((c.slipR-0.2)/0.25,0,0.9);want=want*(1-kc)+cs*kc;}
  const dmax=Math.min(0.6,Math.abs(Math.atan(c.L*g/Math.max(1,v*v)))*1.4+0.16),dr=(v<7?2.2:1.6+8/(4+v))*dt;c.delta+=clamp(clamp(want,-dmax,dmax)-c.delta,-dr,dr);
  // ---------- профиль скорости впереди «с конца» ----------
  const skS=typeof skA81==='function'?skA81(c,'spd',sk):sk,skB=typeof skA81==='function'?skA81(c,'brk',sk):sk,ord=c.order==='push'?1.03:c.order==='save'?0.94:1;
  const ty=c.grip*twAll(c)*(c.punct?0.85:1),q=clamp((D.q0+D.q1*skS)*ord,0.45,0.97)*(1-0.05*wr)*(c.dmg>30?1-(c.dmg-30)/700:1)*pace82(c,trk),muI=j=>(RD.dry[j]+(RD.wet[j]-RD.dry[j])*wr)*ty;
  const aK=c.aK82||0,aH=1+aK*v*v,muH=muI(i0)*aH,bh=brakeReal(c,muH,0.86)*clamp(D.bq0+D.bq1*skB,0.5,0.95)*Math.sqrt(pace82(c,trk)),v2=v*v,ds=step*2,m=Math.max(3,Math.min(120,Math.ceil((30+v*2.5+0.7*v2/Math.max(2,bh))/ds)));
  const VL=c._VL||(c._VL=new Float32Array(122)),bk=bh/Math.max(0.1,muH),dragK=c.kd/c.m,side=c.o82,lim=Math.min(c.vtop*1.05,c.vCap||1e9);let vn=lim;
  for(let it=m;it>=0;it--){const j=ix(i0+2*it),mj=muI(j)*(trk.patchAt&&trk.patchAt[j]&&patchHit82(trk,j,P.lat[j]+side)?0.72:1);let k=P.A[j];
    if(side>0.8||side<-0.8){const rk=P.Q[j],x=clamp((Math.abs(side)-0.8)/2.5,0,0.7);if(rk>k)k+=(rk-k)*x;/* в стороне от линии поворот круче */}
    const mg=mj*GRAV,kq=k+1e-5-q*mg*aK*0.8,vc=kq>1e-6?Math.sqrt(q*mg/kq):1e3,af=1+aK*vn*vn,u=Math.min(1,vn*vn*k/(mg*af*0.98)),a=Math.max(0.3,bk*mj*af*Math.sqrt(Math.max(0.03,1-u*u))+GRAV*RD.G[j]*0.95+dragK*vn*vn);
    vn=it===m?Math.min(vc,vn):Math.min(vc,lim,Math.sqrt(vn*vn+2*a*ds));VL[it]=vn;}
  c.bh82=bh;return {vt:VL[0],v1:VL[1],ds,mu,muH,aLat:Math.abs(v*c.r)/(g+0.01),kr,bh,grade:RD.G[i0]};}
// Лужа или грязь на пути машины в точке j (в дождевую лужу — только когда дорога мокрая)
function patchHit82(T,j,lat){const P=T.patches&&T.patches[T.patchAt[j]-1];if(!P||(P.rain&&(!R||(R.wetK||0)<0.45)))return false;return Math.abs(P.lat-lat)<P.b+0.8;}
/* ---------- движение в потоке ----------
   Было: полоса обгона выбиралась заново каждый такт (слева, справа, снова слева), дистанция — «газ сбросить, когда уже догнал»: 45 касаний
   на заезд. Стало: сторона обгона выбирается один раз и держится до конца обгона; в поворот двумя машинами в ряд не лезут, если не
   поравнялись раньше; рядом с чужой машиной (и машиной игрока) — коридор с запасом; дистанция — по тормозному пути до машины впереди. */
function latAt82(c,T,j){const P=pathOf82(T,linePrec(c));return P.lat[j]+(c.o82||0);}
function gap82(T,a,b){let g=b.prog-a.prog;if(T.closed){const len=T.len;if(g>len/2||g<-len/2){g=((g%len)+len)%len;if(g>len/2)g-=len;}}return g;}
// скорость, с которой ещё успеваешь не въехать в машину впереди: просвет — по расстоянию между корпусами, тормоз — свой, с запасом
function safeV82(c,o,g){const vb=Math.max(0,o.vx),v=Math.max(0,c.vx),d=g<16?Math.max(g,Math.hypot(o.x-c.x,o.z-c.z)):g,free=d-(c.L+(o.L||2.5))/2-2.4-v*(0.1+0.012*Math.max(0,v-vb)),a=Math.max(1.5,(c.bh82||4)*0.72);
  return free<=0?Math.max(0,vb-1.5):Math.sqrt(vb*vb*(o.brk>0.3?0.92:1)+2*a*free);}
function folV82(c){let v=c.vf82===undefined?1e9:c.vf82;if(c.follow&&c.follow!==c.fol82)v=Math.min(v,safeV82(c,c.follow,gap82(R.trk,c,c.follow)));return v;}
function aiTraffic(T){const W2=T.W/2-1.2,L=R.cars,n=T.n;
  for(const c of L){if((c.player&&R.mode==='drive'&&c.apit!==1)||c.dnf||c.fin!==null)continue;c.follow=null;c.fol82=null;c.cor82=null;c.vf82=1e9;
    if(c.pitT>0){c.laneT=undefined;c.pass82=null;continue;}
    // поломка, прокол со сменой: сначала к краю дороги, на обочину — когда ход уже малый; на спущенном «до боксов» — у края, не мешая
    if(c.stopT>0||c.tyreSwap||(c.punct&&!c.flat)){c.laneT=c.vx>11?-(T.W/2-1.3):-(T.W/2+0.6);c.pass82=null;continue;}
    if(c.wait||c.pitRail){c.laneT=undefined;continue;}
    const v=Math.max(0,c.vx),P=pathOf82(T,linePrec(c));let blk=null,bg=1e9,lo=-W2,hi=W2;
    for(const o of L){if(o===c||o.pitRail||o.parked||o.inWater===2||(o.dnf&&Math.abs(o.lat)>T.W/2+0.5)||(o.ghostT>0&&o.fin!==null))continue;let g=o.prog-c.prog;
      if(T.closed){const len=T.len;if(g>len/2||g<-len/2){g=((g%len)+len)%len;if(g>len/2)g-=len;}}/* круговых видно так же, как соседей по кругу (раньше — насквозь, до удара) */
      if(g>-6.5&&g<6.5){// бок о бок: держать просвет
        const d=o.lat-c.lat;if(Math.abs(d)>1.2||Math.abs(g)<4){if(d>0)hi=Math.min(hi,o.lat-2.15);else lo=Math.max(lo,o.lat+2.15);}}
      const slow=o.vx<v*0.6,far=slow?25+v*v/7:9+v*1.4;if(g<=1.5||g>far)continue;
      const my=P.lat[o.idx]+(c.o82||0),dl=Math.min(Math.abs(o.lat-c.lat),Math.abs(o.lat-my));if(dl<2.05&&g<bg){bg=g;blk=o;}
      if(Math.abs(o.lat-c.lat)<1.95||(g>8&&Math.abs(o.lat-my)<1.7&&!(c.pass82&&c.pass82.o===o))){const vs=safeV82(c,o,g);if(vs<c.vf82){c.vf82=vs;c.fol82=o;}}}
    if(lo>-W2||hi<W2)c.cor82=[Math.max(-T.W/2+0.7,lo),Math.min(T.W/2-0.7,hi)];
    let Q=c.pass82;if(Q&&(Q.o.dnf&&Q.o.parked||Q.o.pitRail||gap82(T,c,Q.o)<-5||gap82(T,c,Q.o)>60+v||R.t-Q.t0>(Q.o.vx<v*0.6?20:9)))Q=c.pass82=null;
    if(blk){
      // поворот впереди: до него ли успеть
      let k=0;const m=Math.min(30,Math.round((bg+v*0.9)/T.step));for(let d=0;d<=m;d+=2){const j=T.closed?(c.idx+d)%n:Math.min(n-1,c.idx+d),a=P.A[j];if(a>k)k=a;}
      const bend=k*v*v>(T.W>=12?9:3.2),slow=blk.vx<Math.max(6,v*0.5)||blk.stopT>0||blk.dnf||blk.punct;
      if(!Q||Q.o!==blk){const can=slow||(!bend&&v>blk.vx+0.4)||(!bend&&bg<14&&(c.vtop||0)>(blk.vtop||0)*1.02);Q=null;
        if(can){const sp=slow?3.1:2.55,l=blk.lat+sp,r=blk.lat-sp,E=slow?T.W/2-0.8:W2,okL=l<=E&&l<=hi+0.4,okR=r>=-E&&r>=lo-0.4,cl=Math.abs(l-c.lat),cr=Math.abs(r-c.lat);
          if(okL||okR)Q={o:blk,sd:okL&&(!okR||cl<=cr)?1:-1,t0:R.t,sp};}
        c.pass82=Q;}
      if(Q&&bend&&!slow&&gap82(T,c,Q.o)>5.5){Q=c.pass82=null;}
    }
    if(Q){c.laneT=clamp(Q.o.lat+Q.sp*Q.sd,-(T.W/2-0.8),T.W/2-0.8);}
    else{c.laneT=undefined;
      // яма с грязью впереди — объехать стороной, где хватает места (опытный пилот объезжает и лужи)
      if(T.patchAt)for(let d=3;d<=14;d+=2){const j=T.closed?(c.idx+d)%n:Math.min(n-1,c.idx+d),kk=T.patchAt[j];if(!kk)continue;const p=T.patches[kk-1];if(p.rain&&(R.wetK||0)<0.45)break;if(p.kind!=='mudhole'&&(c.sk||0.8)<0.7)break;
        const lt=P.lat[j]+(c.o82||0);if(Math.abs(lt-p.lat)>p.b+1)break;const l=p.lat+p.b+1.1,r=p.lat-p.b-1.1;if(l<=W2||r>=-W2)c.laneT=l<=W2&&(r<-W2||Math.abs(l-c.lat)<Math.abs(r-c.lat))?l:r;break;}}}}
/* ---------- сколько ехать машине до финиша по этой дороге ----------
   Заезд кончается, когда кончил игрок (финиш или сход). Остальных досчитывали по 0,6 наибольшей скорости: сошёл игрок на первом километре «Тарги» 1970
   года — «победитель» проезжал её в среднем на 333 км/ч, Монако 1984 — на 249. Теперь — профиль скорости по поворотам, разгону и тормозам машины. */
function etaProf82(c,T){const w=R&&R.wetK||0,k='e'+c.num+'|'+Math.round(c.grip*c.tk89*50)+'|'+Math.round((c.P||0)/3000)+'|'+Math.round(w*4)+(c.vk89<1?'|'+Math.round(c.vk89*400):'');const C=T.eta82||(T.eta82={});if(C[k])return C[k];
  const n=T.n,st=T.step,P=pathOf82(T,linePrec(c)),RD=road82(T),V=new Float32Array(n),tm=new Float32Array(n+1),q=clamp(DRV82.q0+DRV82.q1*aiSkill(c),0.45,0.97)*pace82(c,T),gr=c.grip*c.tk89*Math.max(0.85,twAll(c)/c.tk89)/* 0.89 (89.12): стёртость — с прежним полом, вид шин на мокром — целиком */,pe=c.pe89||1,gr0=gr/(c.rw89||1),lim=(c.vtop||40)*(c.vk89||1)/* 0.89: грунт до 1919 года — 77b-tyres89.js: ход (pe, vk); тормоз и тяга здесь — по сухой дороге, им поправка мокрой (rw) не нужна */,cl=!!T.closed;
  for(let i=0;i<n;i++){const mg=q*(RD.dry[i]+(RD.wet[i]-RD.dry[i])*w)*gr*GRAV,kq=P.A[i]+1e-4-mg*(c.aK82||0)*0.8;V[i]=kq>1e-6?Math.min(lim,Math.sqrt(mg/kq)):lim;}
  const b=(()=>{const f=c.aF82;c.aF82=1;const r=brakeReal(c,RD.dry[0]*gr0,0.86)*0.8;c.aF82=f;return r;})();for(let r=0;r<(cl?2:1);r++){for(let i=n-1;i>=0;i--){const j=i+1<n?i+1:cl?0:i;V[i]=Math.min(V[i],Math.sqrt(V[j]*V[j]+2*Math.max(0.6,b*aeroF82(c,V[j])+GRAV*RD.G[i])*st));}
    for(let i=0;i<n;i++){const j=i?i-1:cl?n-1:0,v=Math.max(3,V[j]),a=Math.min(RD.dry[i]*gr0*GRAV*0.5*aeroF82(c,v),(c.P||4e4)*pe*0.9/((c.m||900)*v))-(c.kd||0.4)*v*v/(c.m||900)-0.15-GRAV*RD.G[i];V[i]=Math.min(V[i],Math.sqrt(Math.max(9,v*v+2*a*st)));}}
  for(let i=0;i<n;i++)tm[i+1]=tm[i]+st/Math.max(2,V[i]);return C[k]=tm;}
function eta82(c,T){const tm=etaProf82(c,T),n=T.n,L=tm[n],from=Math.max(0,c.prog),to=T.raceLen,at=x=>{const u=(T.closed?x:x+(T.startIdx||0)*T.step)/T.step,k=T.closed?Math.floor(u/n):0,i=Math.max(0,Math.min(n,u-k*n));return k*L+tm[Math.floor(i)];};
  let t=Math.max(0,at(to)-at(from))*(T.closed?1.17:1.1);/* поток, обгоны, ошибки — по замеру против живого заезда */if(from<30)t+=4;/* разгон с места */
  if(T.pit&&c.fuelRate){const need=(to-from)*fuelPer83(c)-(c.fuel||0);if(need>0)t+=Math.ceil(need/90)*14;}/* заправка в боксах */return t;}
