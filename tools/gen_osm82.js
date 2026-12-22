// 0.82 · живой заезд, 82.28 п. 2: оборудование автодромов по OpenStreetMap — из выгрузки research/0.82/osm/<карта>.json (tools/media/osm82.py)
// в данные игры game/src/js/41z3a-osm82-data.js. Берётся только то, что стоит у нынешней трассы там, где она идёт по линии года гонки
// (рядом — highway=raceway): трибуны (место, длина, глубина), отбойники и стены (расстояние от края дороги), гравий.
// Журнал — research/0.82/osm82.tsv.   node tools/gen_osm82.js
const fs=require('fs'),path=require('path');global.window=global.window||{};
global.__ROOT=path.join(__dirname,'..');global.__TER=path.join(__ROOT,'docs/terrain');global.__DUMP=path.join(__ROOT,'research/0.82/osm');global.__FS=fs;
require(path.join(__ROOT,'game/test/harness.js'))(`{console.warn=function(){};ERRLOG.mute=1;window.REAL_TRACKS=window.REAL_TRACKS||{};
  for(const k in SF81)delete SF81[k];   // метры — от первой точки ломаной карты, как у пит-лейна
  const SER=SER81_R.map((r,i)=>ser81Play(r,i)?ser81Race(r,i):null).filter(Boolean),by={};
  for(const rc of [...RACES,...SER]){if(rc.t!=='circuit'&&rc.t!=='endurance'&&rc.t!=='oval'||rc.rec||rc.dx)continue;const id=realIdOf(rc);if(id&&(!by[id]||rc.y>by[id].y))by[id]=rc;}
  const OUT={},log=[['карта','объектов','трасса на месте, %','трибун','отбойник, м (слева/справа)','гравий, м (слева/справа)','итог'].join('\\t')];
  const inP=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
  for(const id of Object.keys(by).sort()){const f=__DUMP+'/'+id+'.json';if(!__FS.existsSync(f))continue;
    try{const J=JSON.parse(__FS.readFileSync(f,'utf8')),tf=__TER+'/'+id+'.js';if(!window.REAL_TRACKS[id])eval(__FS.readFileSync(tf,'utf8'));
      const T=buildTrack(by[id],40);if(!T.real||realIdOf(by[id])!==id||!T.closed){log.push([id,J.w.length,'','','','','нет круга в игре'].join('\\t'));continue;}
      const n=T.n,st=T.step,W2=T.W/2,dx=T.real.dx,dz=T.real.dz,cell=new Map(),K=(x,z)=>Math.floor(x/60)+':'+Math.floor(z/60);T.pts.forEach((p,i)=>{const k=K(p[0],p[2]);(cell.get(k)||cell.set(k,[]).get(k)).push(i);});
      const near=(x,z)=>{const a=Math.floor(x/60),b=Math.floor(z/60);let bi=-1,bd=1e18;for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const i of cell.get((a+u)+':'+(b+v))||[]){const p=T.pts[i],d=(p[0]-x)**2+(p[2]-z)**2;if(d<bd){bd=d;bi=i;}}if(bi<0)return null;const p=T.pts[bi],N=T.N[bi],t=T.T[bi];return {i:bi,d:Math.sqrt(bd),lat:(x-p[0])*N[0]+(z-p[2])*N[1],al:(x-p[0])*t[0]+(z-p[2])*t[1]};};
      const P=w=>w.xz.map(q=>[q[0]-dx,q[1]-dz]),walk=(L,ds,fn)=>{for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1],k=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/ds));for(let j=0;j<k;j++)fn(a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k);}};
      const ok=new Uint8Array(n);for(const w of J.w)if(w.t.highway==='raceway'&&!/pit/i.test((w.t.raceway||'')+(w.t.service||'')+(w.t.name||'')))walk(P(w),4,(x,z)=>{const q=near(x,z);if(q&&q.d<11){for(let k=-2;k<=2;k++)ok[((q.i+k)%n+n)%n]=1;}});
      let cov=0;for(let i=0;i<n;i++)cov+=ok[i];cov/=n;
      if(cov<0.25){log.push([id,J.w.length,Math.round(cov*100),'','','','нынешняя трасса идёт не там — правило эпохи'].join('\\t'));continue;}
      // трибуны
      const S=[];for(const w of J.w){const t=w.t;if(!(/grandstand|bleachers|stand/.test(t.building||'')||/bleachers|grandstand/.test(t.leisure||'')||t.man_made==='grandstand'))continue;const L=P(w);if(L.length<3)continue;let cx=0,cz=0;L.forEach(q=>{cx+=q[0];cz+=q[1];});cx/=L.length;cz/=L.length;
        const q=near(cx,cz);if(!q||!ok[q.i]||q.d>75)continue;const p=T.pts[q.i],N=T.N[q.i],tt=T.T[q.i];let a0=1e9,a1=-1e9,e0=1e9,e1=-1e9;for(const v of L){const a=(v[0]-p[0])*tt[0]+(v[1]-p[2])*tt[1],e=(v[0]-p[0])*N[0]+(v[1]-p[2])*N[1];a0=Math.min(a0,a);a1=Math.max(a1,a);e0=Math.min(e0,e);e1=Math.max(e1,e);}
        const sd=q.lat>0?1:-1,fr=sd>0?e0:-e1,dp=e1-e0,ln=a1-a0;if(fr<W2+2||ln<7)continue;const s=Math.round(q.i*st+(a0+a1)/2);if(S.some(o=>o[1]*sd>0&&Math.abs(o[0]-s)<(o[2]+ln)/2*0.8&&Math.abs(Math.abs(o[1])-fr)<10))continue;S.push([s,Math.round(sd*fr),Math.round(ln),Math.round(dp)]);}
      S.sort((a,b)=>a[0]-b[0]);
      // отбойники и стены: ближайшая к дороге линия на каждой стороне
      const B={1:new Float32Array(n),'-1':new Float32Array(n)};for(const w of J.w){const b=w.t.barrier||'';if(!/guard_rail|^wall|jersey|tyre|tire|concrete|crash|block|safer/.test(b)&&!w.t.traffic_barrier)continue;walk(P(w),3,(x,z)=>{const q=near(x,z);if(!q||!ok[q.i]||q.d>45)return;const sd=q.lat>0?1:-1,a=Math.abs(q.lat)-W2;if(a<0.4||a>34)return;const k=q.i;if(!B[sd][k]||a<B[sd][k])B[sd][k]=a;});}
      const G={1:new Array(n).fill(0),'-1':new Array(n).fill(0)};const GP=J.w.filter(w=>/^(sand|shingle|scree)$/.test(w.t.natural||'')||/gravel|sand|pebble/.test(w.t.surface||'')&&!w.t.highway||w.t.landuse==='gravel').map(P).filter(L=>L.length>3);
      if(GP.length)for(let i=0;i<n;i++)if(ok[i])for(const sd of [1,-1]){const p=T.pts[i],N=T.N[i];let a=-1,b=-1;for(let o=0.5;o<34;o+=1){const x=p[0]+N[0]*sd*(W2+o),z=p[2]+N[1]*sd*(W2+o);if(GP.some(L=>inP(L,x,z))){if(a<0)a=o;b=o;}else if(a>=0)break;}if(a>=0&&b-a>=2)G[sd][i]=[a,b];}
      const C=v=>v>0?Math.max(1,Math.min(35,Math.round(v))).toString(36):'0',len=o=>o.reduce((s,v)=>s+(v?1:0),0)*st;
      const O={len:Math.round(T.len),n};if(S.length)O.st=S;const bl=len([...B[1]]),br=len([...B[-1]]);if(bl+br>200){O.L=[...B[1]].map(C).join('');O.R=[...B[-1]].map(C).join('');}
      const gl=len(G[1]),gr=len(G[-1]);if(gl+gr>40){O.gL=G[1].map(q=>q?C(q[0])+C(q[1]):'00').join('');O.gR=G[-1].map(q=>q?C(q[0])+C(q[1]):'00').join('');}
      if(cov<0.9)O.ok=[...ok].join('');const any=O.st||O.L||O.gL;if(any)OUT[id]=O;
      log.push([id,J.w.length,Math.round(cov*100),S.length,Math.round(bl)+'/'+Math.round(br),Math.round(gl)+'/'+Math.round(gr),any?'ок':'пусто — правило эпохи'].join('\\t'));
    }catch(e){log.push([id,'','','','','','ошибка '+(e&&e.message)].join('\\t'));}}
  // серии одинаковых знаков — короче: «0» по 9 и больше → «!<число в 36-й>.»
  const rle=s=>s.replace(/0{8,}/g,m=>'!'+m.length.toString(36)+'.');for(const o of Object.values(OUT))for(const k of ['L','R','gL','gR'])if(o[k])o[k]=rle(o[k]);for(const o of Object.values(OUT))if(o.ok)o.ok=o.ok.replace(/0{8,}/g,m=>'!'+m.length.toString(36)+'.').replace(/1{8,}/g,m=>'~'+m.length.toString(36)+'.');
  const hdr='/* 0.82 · живой заезд, 82.28 п. 2: ТРИБУНЫ, ОТБОЙНИКИ И ГРАВИЙ АВТОДРОМОВ ПО OPENSTREETMAP (данные, tools/gen_osm82.js).\\n   © участники OpenStreetMap (ODbL). Это нынешние объекты: в какие годы и какие из них ставить — 41z4-dress82.js и 49m4-osmstand82.js.\\n   OSM82[карта]: len — длина круга, n — точек; st — трибуны [м от первой точки ломаной карты, передний край от оси (+ слева), длина, глубина];\\n   L, R — отбойник от края дороги, м (знак 36-й системы на точку, 0 — нет, «!k.» — k нулей подряд); gL, gR — гравий от и до, м; ok — где нынешняя трасса идёт по линии года. */\\n';
  __FS.writeFileSync(__ROOT+'/game/src/js/41z3a-osm82-data.js',hdr+'const OSM82='+JSON.stringify(OUT)+';\\n');__FS.writeFileSync(__ROOT+'/research/0.82/osm82.tsv',log.join('\\n')+'\\n');console.log('карт',Object.keys(OUT).length,'из',log.length-1);
}`);
