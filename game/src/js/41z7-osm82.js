/* ================= 0.82 · живой заезд, 82.28 п. 2: ОБОРУДОВАНИЕ — ПО НАСТОЯЩЕЙ ТРАССЕ =================
   OSM82 (41z3a-osm82-data.js, © участники OpenStreetMap, ODbL) — где у нынешнего автодрома стоят трибуны, отбойники и гравий, но только там,
   где нынешняя трасса идёт по линии года гонки. Нынешнее не старше гонки, поэтому берём с оглядкой на год:
     — трибуны: 1950–1965 — у старта; 1966–1971 — у старта и самые большие; с 1972 — все; облик и высота — своего года (49m-dress82.js);
     — отбойник: с 1972 года — на прямых там, где он и сейчас; в поворотах до 1989 года зона вылета не шире правила эпохи (их расширяли позже);
     — гравий — с 1975 года (правило эпохи), плюс там, где он есть и сейчас.
   Где карты нет или она пуста — правило эпохи (DRESS82). */
// развернуть «!k.» и «~k.»
const OSM82_C={};function osm82Get(T){const id=T.real&&T.closed?realIdOf(T.rc):null,O=id&&typeof OSM82!=='undefined'?OSM82[id]:null;if(!O||Math.abs(O.len-T.len)>Math.max(14,T.len*0.02))return null;
  if(!OSM82_C[id]){const x=s=>s?s.replace(/([!~])([0-9a-z]+)\./g,(m,k,v)=>(k==='!'?'0':'1').repeat(parseInt(v,36))):'',num=s=>{const a=x(s);return a?Float32Array.from(a,c=>parseInt(c,36)):null;};
    const med=A=>{if(!A)return null;const n=A.length,R=new Float32Array(n);for(let i=0;i<n;i++){const w=[];for(let k=-3;k<=3;k++){const v=A[(i+k+n)%n];if(v)w.push(v);}if(w.length>=2){w.sort((a,b)=>a-b);R[i]=w[w.length>>1];}}return R;};
    OSM82_C[id]={L:med(num(O.L)),R:med(num(O.R)),gL:num(O.gL),gR:num(O.gR),ok:O.ok?num(O.ok):null,st:O.st||[],n:O.n};}
  return OSM82_C[id];}
// номер точки выгрузки для точки трассы: в игре круг начинается с линии финиша (SF81)
const osm82Sf=T=>{const id=realIdOf(T.rc);return (typeof SF81!=='undefined'&&SF81[id])||0;};
function osm82Idx(T,O,i,sf){const s=((i*T.step+sf)%T.len+T.len)%T.len;return Math.min(O.n-1,Math.round(s/T.len*O.n)%O.n);}
function osmBar82(T,Q,D,er,kd,y){if(er<3||kd==='oval'||kd==='city')return;const O=osm82Get(T);if(!O)return;const B=Q.sd>0?O.L:O.R,Gv=Q.sd>0?O.gL:O.gR,n=T.n,sf=osm82Sf(T);let c=0;
  for(let i=0;i<n;i++){const j=osm82Idx(T,O,i,sf);if(O.ok&&!O.ok[j])continue;const a=B?B[j]:0;
    if(a>0&&Q.o[i]){Q.o[i]=Q.turn[i]?(er<4?Math.min(Math.max(a,3),Q.o[i]):clamp(a,Math.min(3.5,D.mx),D.mx)):clamp(a,2,er<4?9:D.mx);c++;}}
  if(Gv&&D.grav&&y>=D.grav)for(let i=0;i<n;i++){const j=osm82Idx(T,O,i,sf);if(O.ok&&!O.ok[j]||!Q.o[i])continue;const g=Gv[j*2],h=Gv[j*2+1];if(h>g&&g<9){Q.turn[i]=1;if(!/^tyres/.test(Q.b[i]))Q.b[i]=D.turn;Q.o[i]=clamp(Math.max(Q.o[i],Math.min(h,D.mx)),6,D.mx);}}
  T.osm82bar=(T.osm82bar||0)+c;}
// трибуны: модулями по 16 м на своих местах
function osmStands82(T,kd,er){T.osm82n=0;const y=T.rc.y;if(y<1950||!T._add)return;const O=osm82Get(T);if(!O||!O.st.length)return;const n=T.n,st=T.step,sf=osm82Sf(T),ix=j=>((j%n)+n)%n,f=T.finishIdx*st,L=T.len;
  const at=s=>((s-sf)%L+L)%L,df=s=>{const d=Math.abs(at(s)-f)%L;return Math.min(d,L-d);};let S=O.st.map(q=>({s:q[0],e:q[1],l:q[2],d:df(q[0])}));
  if(er<=1)S=S.filter(q=>q.d<280);else if(er===2){const b=S.slice().sort((a,c)=>c.l-a.l).slice(0,Math.ceil(S.length/3));S=S.filter(q=>q.d<280||b.includes(q));}
  S.sort((a,b)=>a.d-b.d);let c=0;const mx=kd==='oval'?130:[6,10,24,44,64][er];
  // овал: трибуны прежней расстановки шли по всему кругу — остаются у старта, остальные уступают место настоящим
  if(kd==='oval'&&S.reduce((v,q)=>v+q.l/16,0)>=12){const keep=i=>{const d=((i-T.finishIdx)%n+n)%n;return Math.min(d,n-d)*st<150;};for(let i=0;i<n;i++){if(keep(i))continue;T.spr[i]=T.spr[i].filter(it=>it.t!=='stand');for(const o of (T.segCol&&T.segCol[i])||[])if(o.kind==='stand'&&o.x<9e6){o.x=1e7;o.z=1e7;}}}
  for(const q of S){const m=clamp(Math.round(q.l/16),1,14),sd=q.e>0?1:-1;for(let k=0;k<m&&c<mx;k++){const j=ix(Math.round(at(q.s+(k-(m-1)/2)*16.4)/st)),pX=T.pit&&sd===T.pit.sd?Math.max(...[-2,-1,0,1,2].map(d=>Math.max(T.pitX?T.pitX[ix(j+d)]:0,T.pitFlat?T.pitFlat[ix(j+d)]:0))):0,e=Math.max(Math.abs(q.e)+3.6,ev82O(T,j,sd)+4.8,pX>0?T.W/2+pX+17:0);/* на стороне боксов — за их зданием */if(e>T.W/2+60)continue;
      if(!ev82Free(T,j,sd*e,7.2,1))continue;ev82Clear(T,j,sd*e,8.5);if(T._add(j,'stand',sd*e,0,'s',0)){const Z=T.spr[j];Z[Z.length-1].b82=1;c++;}}}
  T.osm82n=c;}
{const f0=dressAdd82;dressAdd82=function(T,kd,er){try{osmStands82(T,kd,er);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
