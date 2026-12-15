/* ===== 0.81 · 3D: голова пилота смотрит на трассу (замечание автора 15.12: «гонщики в болидах лежат, смотря в небо») =====
   f60Tilt (формулы 1961–2000) и b81Tilt (прототипы, кузовные гоночные, купе) откидывают тело пилота целиком — вместе с головой,
   и лицо уходит в небо. Здесь перед откидыванием голова (с шеей и шлемом) заранее наклоняется вперёд вокруг шеи так, что после
   откидывания она стоит почти ровно: взгляд вдоль машины, лёгкий наклон назад к подголовнику (не больше HEADUP81.keep).
   Голова — грани экипажа (метка l=3) выше «шеи»: верх фигуры минус HEADUP81.neck. Человек не сжимается — только поворот. */
const HEADUP81={keep:0.22,neck:0.3,head:0.27};
function headUp81(M,i0,a){if(!(a>HEADUP81.keep))return;let top=-1e9;
  for(let i=i0;i<M.F.length;i++){const f=M.F[i];if(f.l!==3||!f.p)continue;for(const q of f.p)if(q[1]>top)top=q[1];}
  if(!(top>-1e8))return;const cut=top-HEADUP81.head,ny=top-HEADUP81.neck,H=[];let zs=0,zn=0;
  for(let i=i0;i<M.F.length;i++){const f=M.F[i];if(f.l!==3||!f.p||!f.p.length)continue;let cy=0,cz=0;f.p.forEach(q=>{cy+=q[1];cz+=q[2];});cy/=f.p.length;cz/=f.p.length;
    if(cy>cut){H.push(f);zs+=cz;zn++;}}
  if(!zn)return;const nz=zs/zn,b=-(a-HEADUP81.keep),c=Math.cos(b),s=Math.sin(b),
    T=q=>{const h=q[1]-ny,d=q[2]-nz;return [q[0],ny+h*c+d*s,nz+d*c-h*s];},N=n=>[n[0],n[1]*c+n[2]*s,n[2]*c-n[1]*s];
  H.forEach(f=>{f.p=f.p.map(T);if(f.n)f.n=N(f.n);if(f.vn)f.vn=f.vn.map(N);if(f.deco)f.deco.forEach(d=>{if(d.poly)d.poly=d.poly.map(T);if(d.a)d.a=T(d.a);if(d.b)d.b=T(d.b);});});}
{const t0=f60Tilt;f60Tilt=function(M,i0,py,pz,a){headUp81(M,i0,a);return t0.apply(this,arguments);};}
{const t0=b81Tilt;b81Tilt=function(M,i0,py,pz,a){headUp81(M,i0,a);return t0.apply(this,arguments);};}
// Формулы 1961–1971: низкий борт кокпита давал наклон тела 53–58° — пилот «лежал» (замечание автора 16.12).
// Наклон ограничен 50°, как у 1975 и 1985, которые автор принял: борт считается не ниже нужного для этого угла.
const RECLINE81_MAX=0.87;
{const p0=f60Pilot;f60Pilot=function(X,S,kit,helm,o){
  if(o&&isFinite(o.bT)&&typeof crewBuild==='function'){const Bd=crewBuild(S,false,kit)||{},th=Bd.th||1,py=o.ss+0.02,lev=0.7*th-0.02,m=py+lev*Math.cos(RECLINE81_MAX);
    if(o.bT<m)o=Object.assign({},o,{bT:m});}
  return p0.call(this,X,S,kit,helm,o);};}
