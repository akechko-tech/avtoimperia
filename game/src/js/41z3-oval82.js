/* ================= 0.82 · живой заезд, 82.3: ОВАЛЫ — КРУГ СВОЕЙ ДЛИНЫ, ВИРАЖИ С УКЛОНОМ =================
   Где видно (видео автора, NASCAR, Норт-Уилксборо, апрель 1980 года): круг не тот, вместо стены — забор, знаки поворота 335–340 км/ч.
   1) Карта овала — контур из OpenStreetMap (внутренняя колея, нынешний год), а длину круга меряли у внешней стены и в разные годы по-разному:
      Норт-Уилксборо на карте 0,832 км, круг этапов 1,006 км. Форма та же — размер приводим к кругу года гонки (rc.lapY81, протокол этапа).
      Правим, когда расходится больше чем на 3 %, и только если форма точно та (0,75–1,35 длины карты).
   2) Виражи: уклон полотна (таблица по трассам и годам) держит машину — боковое ускорение g·(μ+tg)/(1−μ·tg); одна мера у колёс, у водителя
      игры, у знаков поворота и в 3D. Без него на «Дайтоне» и «Талладеге» соперники ползли, как по плоскому кругу. */
// уклон виража, градусы: число или [[с года, градусы], …]; источник — паспорта трасс (Википедия, Racing-Reference); без записи — 6 (оценка: полугрунтовые ярмарочные круги и малые овалы)
const BANK82={indy:9.2,m81s_indianapolis_motor_speedway:9.2,m81s_daytona:31,m81s_alabama_international_motor_speedway:33,m81s_charlotte_motor_speedway:24,m81s_atlanta_international_raceway:24,
  m81s_darlington_raceway:25,m81s_bristol_international_raceway:[[1961,22],[1969,36]],m81s_dover_downs_international_speedway:24,m81s_north_carolina_motor_speedway:[[1900,12],[1969,24]],
  m81s_michigan_international_speedway:18,m81s_richmond_fairgrounds_raceway:[[1900,6],[1968,8],[1988,14]],m81s_martinsville_speedway:12,m81s_north_wilkesboro_speedway:14,
  m81s_nashville_speedway:[[1900,18],[1970,35],[1973,18]],m81s_pocono:10,m81s_pocono_international_raceway:10,m81s_phoenix_international_raceway:10,m81s_texas_motor_speedway:24,
  m81s_las_vegas_motor_speedway:12,m81s_homestead_miami_speedway:6,m81s_new_hampshire_international_speedway:7,m81s_wisconsin_state_fair_park_speedway:9,m81s_nazareth_speedway:5,
  m81s_gateway_international_raceway:10,m81s_pikes_peak_international_raceway:10,m81s_twin_ring_motegi:10,m81s_thompson_speedway:20,m81s_hickory_speedway:12,m81s_south_boston_speedway:10,
  m81s_sanair_1990:11,m81s_bowman_gray_stadium:2,m81s_middle_georgia_raceway:15,m81s_indiana_state_fairgrounds_1670:2,m81s_duquoin_state_fairgrounds:2,m81s_indianapolis_raceway_park:12};
// карты дорожных колец у автодромов с овалом — не овал: уклона по таблице нет
const NOTOVAL82={m81s_daytona_5760:1,m81s_atlanta_international_raceway_3910:1,m81s_michigan_international_speedway_4880:1,m81s_rafaela_4740:0};
function ovalDeg82(id,y){if(!id||NOTOVAL82[id])return 0;const b=BANK82[id];if(b===undefined)return /^m81s_/.test(id)?6:0;if(typeof b==='number')return b;let v=b[0][1];for(const q of b)if(y>=q[0])v=q[1];return v;}
/* ---------- длина круга ---------- */
function ovalScale82(D,rc){if(!D||!D.closed||!rc||rc.t!=='oval'||!(rc.lapY81>0)||NOTOVAL82[D.id])return 0;const L=D.pts.length*D.step/1000,k=rc.lapY81/L;return Math.abs(k-1)>0.03&&k>0.75&&k<1.35?k:0;}
// контур из карты — ломаная с изломами (у «Дайтоны» — «поворот» радиусом 21 м посреди виража радиусом 300 м): сглаживаем, длину круга возвращаем
// и вставки, которых у овала нет (шикана дорожного кольца на задней прямой «Дайтоны», съезд внутрь поля): овал выпуклый — берём внешний обвод
function ovalHull82(P){const I=P.map((p,i)=>i).sort((a,b)=>P[a][0]-P[b][0]||P[a][1]-P[b][1]),cr=(o,a,b)=>(P[a][0]-P[o][0])*(P[b][1]-P[o][1])-(P[a][1]-P[o][1])*(P[b][0]-P[o][0]),H=[];
  for(const L of [I,I.slice().reverse()]){const t=H.length;for(const i of L){while(H.length>=t+2&&cr(H[H.length-2],H[H.length-1],i)<=0)H.pop();H.push(i);}H.pop();}
  const S=[...new Set(H)].sort((a,b)=>a-b),n=P.length,q=P.map(p=>p.slice());for(let k=0;k<S.length;k++){const a=S[k],b=S[(k+1)%S.length]+(k===S.length-1?n:0);for(let i=a+1;i<b;i++){const t=(i-a)/(b-a),o=q[i%n];o[0]=P[a][0]+(P[b%n][0]-P[a][0])*t;o[1]=P[a][1]+(P[b%n][1]-P[a][1])*t;}}return q;}
// точки — через равный путь (номера точек карты сохраняются: к ним привязаны сёла и мосты), затем сглаживание; длина круга — прежняя
function ovalSmooth82(P0){const n=P0.length,ln=(X,Z)=>{let s=0;for(let i=0;i<n;i++){const j=(i+1)%n;s+=Math.hypot(X[j]-X[i],Z[j]-Z[i]);}return s;},l0=ln(P0.map(p=>p[0]),P0.map(p=>p[1])),P=ovalHull82(P0);
  let X=P.map(p=>p[0]),Z=P.map(p=>p[1]);const even=()=>{const c=[0];for(let i=0;i<n;i++){const j=(i+1)%n;c.push(c[i]+Math.hypot(X[j]-X[i],Z[j]-Z[i]));}const L=c[n],x=[],z=[];let k=0;for(let i=0;i<n;i++){const d=i*L/n;while(k<n-1&&c[k+1]<d)k++;const t=(d-c[k])/((c[k+1]-c[k])||1),j=(k+1)%n;x.push(X[k]+(X[j]-X[k])*t);z.push(Z[k]+(Z[j]-Z[k])*t);}X=x;Z=z;};
  even();const m=Math.round(clamp(n*0.13,8,90));for(let q=0;q<m;q++){const x=X.slice(),z=Z.slice();for(let i=0;i<n;i++){const a=(i-1+n)%n,b=(i+1)%n;X[i]=(x[a]+2*x[i]+x[b])/4;Z[i]=(z[a]+2*z[i]+z[b])/4;}}even();
  // карта склеена с дорожным кольцом (Лас-Вегас, Мотеги, Санэр) — излом остаётся: тогда правильный овал той же длины, на том же месте и той же стороной
  {const T=[];for(let i=0;i<n;i++){const a=(i-1+n)%n,b=(i+1)%n;T.push(Math.abs(angWrap(Math.atan2(X[b]-X[i],Z[b]-Z[i])-Math.atan2(X[i]-X[a],Z[i]-Z[a]))));}const q=T.slice().sort((a,b)=>a-b);
    if(q[n-1]>q[Math.floor(n*0.9)]*2.2){let mx=0,mz=0,xx=0,zz=0,xz=0,ar=0;for(let i=0;i<n;i++){mx+=X[i]/n;mz+=Z[i]/n;}for(let i=0;i<n;i++){const j=(i+1)%n,x=X[i]-mx,z=Z[i]-mz;xx+=x*x;zz+=z*z;xz+=x*z;ar+=x*(Z[j]-mz)-(X[j]-mx)*z;}
      const th=0.5*Math.atan2(2*xz,xx-zz),ux=Math.cos(th),uz=Math.sin(th),d=ar>0?1:-1,Rr=l0*0.115,Ls=(l0-2*Math.PI*Rr)/2,at=u=>{u=((u%l0)+l0)%l0;let p,q;if(u<Ls){p=-Ls/2+u;q=-Rr;}else if(u<Ls+Math.PI*Rr){const a=(u-Ls)/Rr;p=Ls/2+Rr*Math.sin(a);q=-Rr*Math.cos(a);}else if(u<2*Ls+Math.PI*Rr){p=Ls/2-(u-Ls-Math.PI*Rr);q=Rr;}else{const a=(u-2*Ls-Math.PI*Rr)/Rr;p=-Ls/2-Rr*Math.sin(a);q=Rr*Math.cos(a);}
        q*=d;return [mx+ux*p-uz*q,mz+uz*p+ux*q];};
      let b=0,bd=1e18;for(let k=0;k<200;k++){const p=at(k*l0/200),e=(p[0]-X[0])**2+(p[1]-Z[0])**2;if(e<bd){bd=e;b=k*l0/200;}}for(let i=0;i<n;i++){const p=at(b+i*l0/n);X[i]=p[0];Z[i]=p[1];}}}
  const k=l0/ln(X,Z),cx=X.reduce((a,b)=>a+b,0)/n,cz=Z.reduce((a,b)=>a+b,0)/n;return P0.map((p,i)=>{const o=p.slice();o[0]=cx+(X[i]-cx)*k;o[1]=cz+(Z[i]-cz)*k;return o;});}
function isOval82(D,rc){return !!(D&&D.closed&&rc&&rc.t==='oval'&&!NOTOVAL82[D.id]&&(BANK82[D.id]!==undefined||/^m81s_/.test(D.id||'')));}
function ovalMap82(D,k){const C=D._ov82||(D._ov82={}),key=k.toFixed(4);if(C[key])return C[key];const S=ovalSmooth82(D.pts);
  const grid=G=>{if(!G||k===1)return G;const H=realGridH(G),o=Object.assign({},G,{x0:G.x0*k,z0:G.z0*k,S:G.S*k});o.H=H;return o;};
  const o=Object.assign({},D,{step:D.step*k,pts:S.map(p=>{p[0]*=k;p[1]*=k;return p;}),near:grid(D.near),far:grid(D.far)});if(k!==1)o.scale82=+k.toFixed(3);
  // приметы с координатами на карте — той же мерой
  if(k!==1&&Array.isArray(D.lm))o.lm=D.lm.map(q=>q&&typeof q==='object'&&!Array.isArray(q)&&q.x!==undefined?Object.assign({},q,{x:q.x*k,z:q.z*k}):q);
  delete o._ov82;delete o._wm;delete o._oy81;return C[key]=o;}
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{return isOval82(D,rc)?ovalMap82(D,ovalScale82(D,rc)||1):D;}catch(e){errQuiet(e);return D;}};}
/* ---------- уклон виража ---------- */
// по точкам трассы: B — tg уклона (0 на прямой), F — во сколько раз вираж держит крепче плоской дороги (шина 0,9), sd — внешняя сторона (+1 — влево от хода)
function bank82(T){if(!T||T.bank82!==undefined)return T?T.bank82:null;T.bank82=null;const rc=T.rc;if(!T.closed||!T.cfg||!T.cfg.oval||rc.track==='board'||rc.track==='brooklands')return null;
  const id=T.real&&T.real.d?T.real.d.id:'',deg=ovalDeg82(id,rc.y);const n=T.n,Ks=new Float32Array(n),B=new Float32Array(n),F=new Float32Array(n).fill(1);let sum=0;
  for(let i=0;i<n;i++){let k=0;for(let d=-6;d<=6;d++)k+=T.K[((i+d)%n+n)%n];Ks[i]=k/13;sum+=T.K[i];}
  const sg=sum>0?1:-1,A=Array.from(Ks,k=>k*sg).sort((a,b)=>a-b),pk=Math.max(1e-4,A[Math.floor(n*0.9)]),tg=Math.tan(deg*Math.PI/180);
  if(deg>0)for(let i=0;i<n;i++){const q=clamp((Ks[i]*sg/pk-0.12)/0.5,0,1);B[i]=tg*q*q*(3-2*q);F[i]=Math.min(2.6,(1+B[i]/0.9)/Math.max(0.2,1-0.9*B[i]));}
  let km=0;for(let i=0;i<n;i++)km=Math.max(km,Math.abs(Ks[i])/F[i]);
  return T.bank82={B,F,sd:-sg,deg,km};}
{const f0=surfUnder;surfUnder=function(c,trk,lat){const o=f0.apply(this,arguments),b=bank82(trk);if(b&&Math.abs(lat)<trk.W/2+1.5&&b.F[c.idx]>1)o.mu*=b.F[c.idx];return o;};}
{const f0=roadMuAt;roadMuAt=function(trk,i){const m=f0.apply(this,arguments),b=bank82(trk);return b?m*b.F[((i%trk.n)+trk.n)%trk.n]:m;};}
{const f0=road82;road82=function(T){if(T.road82)return T.road82;const o=f0.apply(this,arguments),b=bank82(T);if(b)for(let i=0;i<T.n;i++){o.dry[i]*=b.F[i];o.wet[i]*=b.F[i];}return o;};}
/* ---------- излом карты, которого на трассе не было: сдвиг полотна вбок на прямой (стык двух дорог в OpenStreetMap) ----------
   Монца, прямая боксов: на 130–200 м после старта дорога уходила вбок на 14 м под 18° (стык полосы овала и дорожного кольца) — знак «70, ТОРМОЗИ!» на прямой.
   Кусок [от, до] (номера точек карты от линии старта) — плавная кривая между концами, направления концов прежние. */
// До 1972 года в Монце не было шикан (Реттифило и Аскари — 1972, Роджа — 1976): на нынешней карте они есть, и круг 1971 года (в истории 249 км/ч) соперники
// ехали на 150. Для гонок до 1972 года — прямая до Кура Гранде, прямая к Лесмо и левый «Виалоне» вместо Аскари
const JOG82={monza:[[-14,52],[91,137,1971],[236,270,1975],[466,514,1971]]};
function jogFix82(D,rc){const y=rc&&rc.y||0,L=D&&D.closed&&JOG82[D.id]&&JOG82[D.id].filter(q=>!q[2]||y<=q[2]);if(!L||!L.length)return D;const C=D._jog82||(D._jog82={}),ck='j'+L.length;if(C[ck])return C[ck];const n=D.pts.length,P=D.pts.map(p=>p.slice()),q=i=>P[((i%n)+n)%n];
  for(const [a,b] of L){const A=q(a).slice(),B=q(b).slice(),A0=q(a-2),B1=q(b+2),L0=Math.hypot(B[0]-A[0],B[1]-A[1]),u=(p,r)=>{const l=Math.hypot(r[0]-p[0],r[1]-p[1])||1;return [(r[0]-p[0])/l*L0,(r[1]-p[1])/l*L0];},Ta=u(A0,A),Tb=u(B,B1);
    for(let i=a+1;i<b;i++){const t=(i-a)/(b-a),t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=t3-2*t2+t,h2=3*t2-2*t3,h3=t3-t2,o=q(i);for(const k of [0,1])o[k]=Math.round(h0*A[k]+h1*Ta[k]+h2*B[k]+h3*Tb[k]);}}
  const o=Object.assign({},D,{pts:P});delete o._wm;delete o._oy81;delete o._jog82;return C[ck]=o;}
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{return jogFix82(D,rc);}catch(e){errQuiet(e);return D;}};}
