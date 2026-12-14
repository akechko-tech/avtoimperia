require('/home/claude/avtoimperia/game/test/harness.js')(`
const fs=require('fs'),dir='/home/claude/media-wt/media/terrain/';
const RX=/pit ?lane|pitlane|boxengasse|pitstraat|voie des stands|allée des stands|pit road|^pits?$|de pits/i,NO=/road course|formula one|support|safety|moto|stowe|international|disused|alternate|warm|terrace|cafe|stop|straight/i;
for(const f of fs.readdirSync('/home/claude/avtoimperia/docs/terrain'))if(f.endsWith('.js'))try{eval(fs.readFileSync('/home/claude/avtoimperia/docs/terrain/'+f,'utf8'));}catch(e){}
const out=[];const byMap={};
for(const rc of RACES){let cfg;try{cfg=trackCfg(rc);}catch(e){continue;}if(!cfg||!cfg.pits||!cfg.closed)continue;const id=realIdOf(rc);if(!id)continue;(byMap[id]=byMap[id]||[]).push(rc);}
for(const id in byMap){try{const f=dir+id+'.pits81.json';if(!fs.existsSync(f))continue;const J=JSON.parse(fs.readFileSync(f,'utf8'));
  const W=J.ways.filter(w=>{const t=w.tags;return !t.building&&(t.service==='pit_lane'||/pit/i.test(t.raceway||'')||(t.name&&RX.test(t.name.trim())))&&!NO.test(t.name||'');});
  if(!W.length){out.push([id,byMap[id].length,'нет пит-лейна в OSM'].join('\\t'));continue;}
  const rc=byMap[id][byMap[id].length-1];let T;try{T=buildTrack(rc,40);}catch(e){out.push([id,'build fail',e.message].join('\\t'));continue;}
  if(!T.real||realIdOf(rc)!==id){out.push([id,'нет карты в треке'].join('\\t'));continue;}
  const dx=T.real.dx,dz=T.real.dz,n=T.n,st=T.step,len=T.len;
  const S=[];for(const w of W){const D=[];for(let i=0;i+1<w.xz.length;i++){const a=w.xz[i],b=w.xz[i+1],k=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8));for(let j=0;j<k;j++)D.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);}D.push(w.xz[w.xz.length-1]);for(const q of D){const x=q[0]-dx,z=q[1]-dz;let bi=0,bd=1e18;for(let i=0;i<n;i++){const p=T.pts[i],d=(p[0]-x)**2+(p[2]-z)**2;if(d<bd){bd=d;bi=i;}}
    const p=T.pts[bi],N=T.N[bi],lat=(x-p[0])*N[0]+(z-p[2])*N[1];let s=bi*st;if(s>len/2)s-=len;S.push({s,lat,d:Math.sqrt(bd),nm:w.tags.name||w.tags.service||w.tags.raceway,bld:!!w.tags.building});}}
  let L=S.filter(q=>!q.bld&&q.d<35);if(L.length>2){const v=L.map(q=>q.s).sort((a,b)=>a-b);let gi=-1,g=len-(v[v.length-1]-v[0]);for(let i=0;i+1<v.length;i++)if(v[i+1]-v[i]>g){g=v[i+1]-v[i];gi=i;}
    if(gi>=0){const A=v[gi+1],B=v[gi];L=L.filter(q=>q.s>=A||q.s<=B);/* кусок через ±len/2 */}}
  if(L.length>2){const v=L.slice().sort((a,b)=>a.s-b.s),C=[];let cur=[v[0]];for(let i=1;i<v.length;i++){if(v[i].s-v[i-1].s>40){C.push(cur);cur=[];}cur.push(v[i]);}C.push(cur);
    C.sort((a,b)=>(b[b.length-1].s-b[0].s+b.length)-(a[a.length-1].s-a[0].s+a.length));L=C[0];}if(!L.length){out.push([id,'пит-лейн дальше 60 м'].join('\\t'));continue;}
  const lat=L.map(q=>q.lat).sort((a,b)=>a-b),med=lat[Math.floor(lat.length/2)];const ss=L.map(q=>q.s).sort((a,b)=>a-b);const wrap=ss[ss.length-1]-ss[0]>len*0.5;
  out.push([id,byMap[id].length,'сторона',med>0?'+1 (слева)':'-1 (справа)','бок м',Math.abs(med).toFixed(1),'s от',ss[0].toFixed(0),'до',ss[ss.length-1].toFixed(0),'круг',len.toFixed(0),wrap?'ЧЕРЕЗ ПОЛКРУГА':'','годы',byMap[id][0].y+'–'+rc.y,[...new Set(L.map(q=>q.nm))].join('/')].join('\\t'));}catch(e){out.push(id+' ошибка '+e.message);}}
console.log(out.join('\\n'));`);
