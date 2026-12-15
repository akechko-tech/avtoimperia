// 0.81 · трассы, 81.Т23: профиль пит-лейна по OpenStreetMap для каждой карты с боксами.
// Вход: выгрузки «Рельефа» media/terrain/<карта>.pits81.json (пит-лейны и здания боксов, © участники OpenStreetMap, ODbL).
// Выход: game/src/js/41w1-pitlane81-data.js — PITLANE81[карта] = {sd, s0, ds, d:[…]} (s — метры от первой точки ломаной карты,
// d — расстояние оси пит-лейна от оси трассы, м), и новые места боксов в PITLOC81 (сторона, начало и конец), если их там не было.
// Журнал разбора — research/0.81/pits/pitlane81.tsv.   node tools/gen_pitlane81.js [папка выгрузок]
const fs=require('fs'),path=require('path');global.window=global.window||{};
global.__ROOT=path.join(__dirname,'..');global.__TER=path.join(__ROOT,'docs/terrain');global.__DUMP=process.argv[2]||'/home/claude/media-wt/media/terrain';global.__FS=fs;
require(path.join(__ROOT,'game/test/harness.js'))(`{console.warn=function(){};ERRLOG.mute=1;
  for(const f of __FS.readdirSync(__TER))if(f.endsWith('.js'))try{eval(__FS.readFileSync(__TER+'/'+f,'utf8'));}catch(e){}
  for(const k in SF81)delete SF81[k];   // профиль — от первой точки ломаной карты (поворот линии финиша — в игре)
  const RX=/pit ?lane|pitlane|pit road|pit row|boxengasse|boxenstra|pitstraat|voie des stands|allée des stands|corsia box|corsia dei box|pit-?lane|^pits?$|de pits|ピット/i,
    NO=/formula one|support|safety|moto|disused|alternate|warm|terrace|cafe|stop|straight|garage|paddock|tribun|stand\\b|grandstand|building/i;
  const SER=typeof SER81_R!=='undefined'?SER81_R.map((r,i)=>ser81Play(r,i)?ser81Race(r,i):null).filter(Boolean):[];
  const byMap={};[...RACES,...SER].forEach(rc=>{let cfg;try{cfg=trackCfg(rc);}catch(e){return;}if(!cfg||!cfg.pits||!cfg.closed)return;const id=realIdOf(rc);if(!id)return;(byMap[id]=byMap[id]||[]).push(rc);});
  const OUT={},LOC={},log=[['карта','заездов','итог','сторона','s0','s1','длина','d мед','d мин','d макс','ломаных','имена'].join('\\t')];
  for(const id of Object.keys(byMap).sort()){const f=__DUMP+'/'+id+'.pits81.json';if(!__FS.existsSync(f)){log.push([id,byMap[id].length,'нет выгрузки'].join('\\t'));continue;}
    try{const J=JSON.parse(__FS.readFileSync(f,'utf8'));
      const W=J.ways.filter(w=>{const t=w.tags||{};if(t.building||t.man_made||t.leisure)return false;const nm=(t.name||'').trim();
        return (t.service==='pit_lane'||/pit/i.test(t.raceway||'')||(nm&&RX.test(nm)))&&!NO.test(nm);});
      if(!W.length){// пит-лейна нет — место боксов по зданиям боксов OSM (Pit/Box/Garage), если они у трассы: сторона и середина ряда
        const B=J.ways.filter(w=>{const t=w.tags||{},nm=(t.name||'');return t.building&&/pit|box|garage|paddock/i.test(nm)&&!/grand ?stand|tribun|tower|media|press/i.test(nm);});
        let note='нет пит-лейна в OSM';
        if(B.length&&(!PITLOC81[id]||(typeof PITLOC81N!=='undefined'&&PITLOC81N[id]))){const rc=byMap[id][byMap[id].length-1];const T=buildTrack(rc,40);
          if(T.real&&T.closed&&realIdOf(rc)===id){const dx=T.real.dx,dz=T.real.dz,n=T.n,st=T.step,len=T.len,Q=[];
            for(const w of B){let cx=0,cz=0;w.xz.forEach(q=>{cx+=q[0];cz+=q[1];});cx=cx/w.xz.length-dx;cz=cz/w.xz.length-dz;let bi=0,bd=1e18;for(let i=0;i<n;i++){const p=T.pts[i],d=(p[0]-cx)**2+(p[2]-cz)**2;if(d<bd){bd=d;bi=i;}}
              const p=T.pts[bi],N=T.N[bi],lat=(cx-p[0])*N[0]+(cz-p[2])*N[1];let s=bi*st;if(s>len/2)s-=len;if(Math.sqrt(bd)<90)Q.push({s,lat});}
            if(Q.length){const sd=Q.filter(q=>q.lat>0).length>=Q.length/2?1:-1,ss=Q.filter(q=>q.lat*sd>0).map(q=>q.s).sort((a,b)=>a-b),m=ss[ss.length>>1],h=Math.min(260,len*0.12);
              LOC[id]={sd,s0:Math.round(m-h),s1:Math.round(m+h),bld:1};note='пит-лейна нет, место по зданиям боксов ('+Q.length+')';}}}
        log.push([id,byMap[id].length,note].join('\\t'));continue;}
      const rc=byMap[id][byMap[id].length-1];const T=buildTrack(rc,40);if(!T.real||realIdOf(rc)!==id||!T.closed){log.push([id,byMap[id].length,'нет карты в треке'].join('\\t'));continue;}
      const dx=T.real.dx,dz=T.real.dz,n=T.n,st=T.step,len=T.len,S=[];
      for(const w of W){const D=[];for(let i=0;i+1<w.xz.length;i++){const a=w.xz[i],b=w.xz[i+1],k=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let j=0;j<k;j++)D.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);}D.push(w.xz[w.xz.length-1]);
        for(const q of D){const x=q[0]-dx,z=q[1]-dz;let bi=0,bd=1e18;for(let i=0;i<n;i++){const p=T.pts[i],d=(p[0]-x)**2+(p[2]-z)**2;if(d<bd){bd=d;bi=i;}}
          const p=T.pts[bi],N=T.N[bi],tt=T.T[bi],lat=(x-p[0])*N[0]+(z-p[2])*N[1],al=(x-p[0])*tt[0]+(z-p[2])*tt[1];let s=bi*st+clamp(al,-st/2,st/2);if(s>len/2)s-=len;S.push({s,lat,d:Math.sqrt(bd)});}}
      let L=S.filter(q=>q.d<45&&Math.abs(q.lat)<45);if(L.length<10){log.push([id,byMap[id].length,"пит-лейн дальше 45 м"].join('\\t'));continue;}
      // кусок через ±len/2 — сдвинуть
      {const v=L.map(q=>q.s).sort((a,b)=>a-b);let gi=-1,g=len-(v[v.length-1]-v[0]);for(let i=0;i+1<v.length;i++)if(v[i+1]-v[i]>g){g=v[i+1]-v[i];gi=i;}
        if(gi>=0){const A=v[gi+1];L.forEach(q=>{if(q.s>=A)q.s-=len;});}}
      // сторона — большинство; берём самый длинный сплошной кусок этой стороны
      const sd=L.filter(q=>q.lat>0).length>=L.length/2?1:-1;L=L.filter(q=>q.lat*sd>-2);
      {const v=L.slice().sort((a,b)=>a.s-b.s),C=[];let cur=[v[0]];for(let i=1;i<v.length;i++){if(v[i].s-v[i-1].s>30){C.push(cur);cur=[];}cur.push(v[i]);}C.push(cur);C.sort((a,b)=>(b[b.length-1].s-b[0].s)-(a[a.length-1].s-a[0].s));L=C[0];}
      const s0=Math.floor(L[0].s),s1=Math.ceil(L[L.length-1].s),Ln=s1-s0;
      if(Ln<120||Ln>Math.min(1600,len*0.45)){log.push([id,byMap[id].length,'длина '+Ln+' м — не похоже на пит-лейн',sd,s0,s1].join('\\t'));continue;}
      const ds=4,nb=Math.ceil(Ln/ds)+1,B=[...Array(nb)].map(()=>[]);L.forEach(q=>{const k=Math.round((q.s-s0)/ds);if(k>=0&&k<nb)B[k].push(Math.max(0,q.lat*sd));});
      let d=B.map(b=>b.length?b.sort((a,c)=>a-c)[b.length>>1]:NaN);
      for(let k=0;k<nb;k++)if(isNaN(d[k])){let a=k,b=k;while(a>0&&isNaN(d[a]))a--;while(b<nb-1&&isNaN(d[b]))b++;d[k]=isNaN(d[a])?d[b]:isNaN(d[b])?d[a]:d[a]+(d[b]-d[a])*(k-a)/Math.max(1,b-a);}
      // медиана по ±20 м (выбросы — соседние дорожки паддока), потом среднее по ±12 м и уклон не круче 0,3 (съезд с трассы — не круче)
      const md=d.map((_,k)=>{const w=[];for(let j=-5;j<=5;j++){const q=d[k+j];if(q!==undefined)w.push(q);}w.sort((a,b)=>a-b);return w[w.length>>1];});
      const sm=md.map((_,k)=>{let s=0,w=0;for(let j=-3;j<=3;j++){const q=md[k+j];if(q===undefined)continue;s+=q;w++;}return s/w;});
      for(let k=1;k<sm.length;k++)sm[k]=Math.min(sm[k],sm[k-1]+0.3*ds);for(let k=sm.length-2;k>=0;k--)sm[k]=Math.min(sm[k],sm[k+1]+0.3*ds);
      const so=sm.slice().sort((a,b)=>a-b),med=so[so.length>>1];
      // ломаная OSM не дошла до трассы (кусок пит-лейна) — дорожка продолжается вдоль трассы до нужной длины и сходится к трассе
      // плавным съездом и выездом (оценка; пометка ext в данных)
      let ext=0,ss0=s0;{const minL=0,add=Math.max(0,Math.ceil((minL-Ln)/2/ds));
        if(add&&med>=6){for(let k=0;k<add;k++){sm.unshift(sm[0]);sm.push(sm[sm.length-1]);}ss0-=add*ds;ext=1;}
        const ramp=(e)=>Math.ceil(Math.min(90,Math.max(40,(e-3)*5))/ds),sst=t=>t*t*(3-2*t);
        if(sm[0]>6){const e=sm[0],k=ramp(e),R=[];for(let q=0;q<k;q++)R.push(3+(e-3)*sst(q/k));sm.unshift(...R);ss0-=k*ds;ext=1;}
        if(sm[sm.length-1]>6){const e=sm[sm.length-1],k=ramp(e);for(let q=1;q<=k;q++)sm.push(3+(e-3)*sst(1-q/k));ext=1;}}
      const s0e=ss0,s1e=ss0+(sm.length-1)*ds;if(s1e-s0e>len*0.6){log.push([id,byMap[id].length,'с продолжением длиннее 60 % круга',sd,s0e,s1e].join('\t'));continue;}
      if(med<6){log.push([id,byMap[id].length,"ось пит-лейна совпадает с трассой ("+med.toFixed(1)+" м)",sd,s0,s1].join("\\t"));continue;}
      if(med>45){log.push([id,byMap[id].length,'ось пит-лейна в '+med.toFixed(0)+' м — не похоже',sd,s0,s1].join('\\t'));continue;}
      OUT[id]={sd,s0:ss0,ds,d:sm.map(v=>Math.round(v*10)/10),len:Math.round(len)};if(ext)OUT[id].ext=1;
      if(!PITLOC81[id]||(typeof PITLOC81N!=='undefined'&&PITLOC81N[id]))LOC[id]={sd,s0:ss0,s1:Math.round(ss0+(sm.length-1)*ds)};   // новое место боксов (прежние 18 — в 41w-pitloc81.js)
      log.push([id,byMap[id].length,'ок',sd,s0,s1,Ln,med.toFixed(1),so[0].toFixed(1),so[so.length-1].toFixed(1),W.length,[...new Set(W.map(w=>(w.tags.name||w.tags.service||w.tags.raceway||'').trim()))].join('/')].join('\\t'));
    }catch(e){log.push([id,byMap[id].length,'ошибка '+(e&&e.message)].join('\\t'));}}
  const hdr='/* 0.81 · трассы, 81.Т23: ПРОФИЛЬ ПИТ-ЛЕЙНА ПО OPENSTREETMAP (данные, tools/gen_pitlane81.js).\\n   Пит-лейны и здания боксов — выгрузка «Рельефа» media/terrain/<карта>.pits81.json, © участники OpenStreetMap (ODbL).\\n   PITLANE81[карта]: sd — сторона по ходу гонки (+1 слева), s0 — начало, м от первой точки ломаной карты, ds — шаг, d — расстояние оси\\n   пит-лейна от оси трассы, м. Это нынешний пит-лейн; в какие годы он такой — 41w3-pitlane81.js (PITERA81). */\\n';
  // вид пит-лейна по годам — research/0.81/pits/pitera81.tsv (tools/gen_pitera81.py из сводок помощников)
  const ERA={};{const f=__ROOT+'/research/0.81/pits/pitera81.tsv';if(__FS.existsSync(f))__FS.readFileSync(f,'utf8').split('\\n').slice(1).forEach(l=>{const q=l.split('\\t');if(q.length<4||!q[0])return;(ERA[q[0]]=ERA[q[0]]||[]).push([+q[1],+q[2],q[3]]);});}
  __FS.writeFileSync(__ROOT+'/game/src/js/41w1-pitlane81-data.js',hdr+'const PITLANE81='+JSON.stringify(OUT)+';\\n// места боксов, которых не было в PITLOC81 (41w-pitloc81.js): сторона, начало и конец пит-лейна по OSM\\nconst PITLOC81N='+JSON.stringify(LOC)+';\\nfor(const k in PITLOC81N)if(!PITLOC81[k])PITLOC81[k]=PITLOC81N[k];\\n'+
    '// вид пит-лейна по годам: [с, по, lane — отдельный за стенкой | road — стоянка у края дороги]; источники — research/0.81/pits/locations_*.tsv\\nconst PITERA81='+JSON.stringify(ERA)+';\\n');
  __FS.writeFileSync(__ROOT+'/research/0.81/pits/pitlane81.tsv',log.join('\\n')+'\\n');
  console.log('карт с профилем',Object.keys(OUT).length,'новых мест',Object.keys(LOC).length,'всего',Object.keys(byMap).length);
}`);
