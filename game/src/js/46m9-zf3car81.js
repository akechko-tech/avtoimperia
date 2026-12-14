/* ===== 0.81 · 3D (81.49): «Формула-3» и Formula Pacific — формульная машина малого класса =====
   Решение автора 14.12: открыть Гран-при Макао 1974–1999 и гонки «Формулы-3» своей машиной малого класса (правила и гонки — сессия
   «0.81 · трассы», КБ и класс — «0.81 · экономика»). Облик: формула своего года (formula60 / formula80), уменьшенная до размеров F3 —
   короче (~3,9–4,1 м вместо 4,3–4,5), уже (колея ~1,55–1,65 м), крылья меньше; колёса и пилот — в натуральную величину.
   Как включить: в спецификации машины (spec у carModel) — поле fcls:'f3' (или 'fp' — Formula Pacific) и то же значение в spec.key,
   чтобы кэш не путал её с машиной Гран-при. Без поля — облик не меняется. */
const F3CAR81={len:0.9,wid:0.88,hgt:0.96,wing:0.8};
(function(){const k0=body81Kind;body81Kind=function(S){
  if(S&&(S.fcls==='f3'||S.fcls==='fp')&&(S.style==='gp1912'||S.style==='gp1925')&&typeof S.y==='number'&&S.y>=1961&&S.y<=2000)return 'f3car81';
  return k0(S);};})();
// сжать кузов, сохранив колёса (f.w) и людей (f.l===3) в натуральную величину: группы переносятся целиком
function f3Shrink81(M,sx,sy,sz){if(!M||!M.F||!M.F.length)return;
  const grp={};M.F.forEach(f=>{const k=f.w?'w'+f.w:f.l===3?'c':'';if(!k)return;const g=grp[k]||(grp[k]={n:0,c:[0,0,0]});f.p.forEach(q=>{g.c[0]+=q[0];g.c[1]+=q[1];g.c[2]+=q[2];g.n++;});});
  for(const k in grp){const g=grp[k];g.c=g.c.map(v=>v/g.n);const w=k[0]==='w'&&M.wheels?M.wheels[+k.slice(1)-1]:null;if(w)g.c=[w[0],w[1],w[2]];
    // колесо: по колее и базе, высота оси — прежняя; пилот: вперёд-назад и вверх по кузову
    g.to=w?[w[0]*sx,w[1],w[2]*sz]:[g.c[0]*sx,g.c[1]*sy,g.c[2]*sz];}
  const T=q=>[q[0]*sx,q[1]*sy,q[2]*sz],nT=n=>{const v=[n[0]/sx,n[1]/sy,n[2]/sz],l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
  M.F.forEach(f=>{const k=f.w?'w'+f.w:f.l===3?'c':'';
    if(k){const g=grp[k];f.p=f.p.map(q=>[g.to[0]+q[0]-g.c[0],g.to[1]+q[1]-g.c[1],g.to[2]+q[2]-g.c[2]]);}
    else{f.p=f.p.map(T);if(f.n)f.n=nT(f.n);}
    if(f.deco)f.deco.forEach(d=>{if(d.a&&!k)d.a=T(d.a);if(d.b&&!k)d.b=T(d.b);});});
  if(M.wheels)M.wheels=M.wheels.map(w=>[w[0]*sx,w[1],w[2]*sz,w[3]]);
  if(M.lamps)M.lamps=M.lamps.map(T);if(M.exh)M.exh=M.exh.map(T);
  if(M.eye&&grp.c)M.eye=[M.eye[0]-grp.c.c[0]+grp.c.to[0],M.eye[1]-grp.c.c[1]+grp.c.to[1],M.eye[2]-grp.c.c[2]+grp.c.to[2]];
  if(M.len)M.len=[M.len[0]*sz,M.len[1]*sz];if(M.track)M.track*=sx;if(M.foot)M.foot=[M.foot[0]*sx,M.foot[1]*sx,M.foot[2]*sz,M.foot[3]*sz];}
B81_KINDS.f3car81=function(X){const S=X.S||{},y=X.y||S.y||1980,k=y>=1980?'formula80':'formula60',f=B81_KINDS[k];if(!f)return null;
  const r=f(X);try{f3Shrink81(X.M,F3CAR81.wid,F3CAR81.hgt,F3CAR81.len);if(r&&r.len)r.len*=F3CAR81.len;if(r&&r.track)r.track*=F3CAR81.wid;}catch(e){errQuiet(e);}
  return r;};
