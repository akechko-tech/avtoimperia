// 0.81 · трассы (81.Т1, ТЗ 1.3.5): данные для пошаговой сверки трасс с автором.
// Трасса — место из паспорта года (поле v); у неё — какие гонки и в какие годы на ней шли, варианты схемы
// (как в окне настройки гонки: та же smapSVG), паспорт каждого заезда и мои замечания (сверка «паспорт против игры»).
//   node game/test/gallery81.js [папка]   — по умолчанию game/test/out/review81/: list.json и chunk-NN.json
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__FS=fs;
global.__TER=path.join(__dirname,'../../docs/terrain');global.__GAL=path.resolve(process.argv[2]||path.join(__dirname,'out/review81'));
fs.mkdirSync(__GAL,{recursive:true});
require('./harness.js')(`{console.warn=function(){};ERRLOG.mute=1;
  for(const f of __FS.readdirSync(__TER))if(f.endsWith('.js'))try{eval(__FS.readFileSync(__TER+'/'+f,'utf8'));}catch(e){}
  const t0=Date.now(),strip=h=>String(h).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/\\s+/g,' ').trim();
  const N=(v,d)=>String(+(+v).toFixed(d)).replace('.',','),DIR={cw:'по часовой',ccw:'против часовой'};
  const KIND={map:'настоящая карта',shape:'очертание автодрома',lap:'круг года на местности — форма условная',built:'построена игрой — форма условная'};
  const TN={road:'дорожная',circuit:'кольцо',endurance:'выносливость',hill:'подъём',rally:'ралли',oval:'овал',sprint:'спринт'};
  const norm=s=>String(s||'').toLowerCase().replace(/\\(.*?\\)/g,'').replace(/[^a-zа-яё0-9]+/gi,' ').trim();
  const venues={};
  RACES.forEach(rc=>{const P=pass80(rc)||{};let T=null,err='';
    try{T=buildTrack(rc,Math.round(smapVref({models:[]},rc)));}catch(e){err=String(e&&e.message||e);}
    let kind='built',lapG=null,dirG=null,map='',prof='',cap=[],hash='err:'+rc.key;
    let mapId='',oy=null,y81='',venueNo='',segOf=null;
    try{const id0=REAL_RACES[rc.id]?(()=>{const R=REAL_RACES[rc.id];return R.v?R.v[rc.y]||null:(R.years&&!R.years.includes(rc.y)?null:R.d||rc.id);})():null;
      if(id0&&typeof realVenueOk81==='function'&&!realVenueOk81(id0,rc)&&window.REAL_TRACKS[id0])venueNo=window.REAL_TRACKS[id0].name||id0;
      const R81=id0&&typeof realYear81==='function'?realYear81(id0,rc):null;if(R81)y81=R81.why;}catch(e){}
    if(T){kind=T.real?'map':T.cfg.shape?'shape':(T.cfg.closed&&T.cfg.realLap?'lap':'built');lapG=T.len/1000;
      if(T.real){mapId=T.real.d.id||'';oy=T.real.d.otherYear81||null;if(!T.closed)segOf=(T.real.d.pts.length*T.real.d.step/1000);}
      if(T.closed){let a=0;for(let i=0;i<T.n;i++){const p=T.pts[i],q=T.pts[(i+1)%T.n];a+=p[0]*q[2]-q[0]*p[2];}dirG=a>0?'ccw':'cw';}
      const h=smapSVG(T,rc).html,parts=h.split('</svg>');map=parts[0]+'</svg>';prof=(parts[1]||'').replace(/^[^<]*/,'')+'</svg>';
      cap=(parts[2]||'').split(/<\\/p>/).map(strip).filter(Boolean);
      let hh=0;for(let i=0;i<T.n;i+=3){const p=T.pts[i];hh=(hh*31+Math.round(p[0])*7+Math.round(p[2]))|0;}hash=kind+':'+T.n+':'+hh;}
    const vk=P.v?norm(P.v):'race:'+rc.id,V=venues[vk]||(venues[vk]={key:vk,name:P.v||String(rc.name||rc.id),places:{},races:{},runs:[],y0:rc.y});
    if(P.pl)V.places[P.pl]=1;V.races[rc.id]=String(rc.name||rc.id);V.y0=Math.min(V.y0,rc.y);
    V.runs.push({key:rc.key,id:rc.id,race:String(rc.name||rc.id),y:rc.y,t:TN[rc.t]||rc.t||'',kind,hash,map,prof,cap,err,
      d:P.d||'',vv:P.vv||'',pl:P.pl||'',lap:P.lap||null,laps:P.laps||null,km:P.km||null,kmG:rc.km||null,dir:P.dir||'',dirG,lapG,closed:!!(T&&T.closed),
      f:P.f||'',st:P.st||'',w:P.w||'',car:P.car||'',src:P.src||'',raceLen:T&&T.raceLen?T.raceLen/1000:null,mapId,oy,y81,venueNo,segOf,mapName:T&&T.real?(T.real.d.name||''):''});});
  // замечания: что видно из сверки паспорта и игры (не из памяти)
  const notes=V=>{const out=[],R=V.runs,byK={};R.forEach(r=>{(byK[r.kind]=byK[r.kind]||[]).push(r);});
    const ys=a=>{const y=[...new Set(a.map(r=>r.y))].sort((p,q)=>p-q),o=[];let s=y[0],e=y[0];for(let i=1;i<=y.length;i++){if(y[i]===e+1){e=y[i];continue;}o.push(s===e?String(s):s+'–'+e);s=e=y[i];}return o.join(', ');};
    if(byK.built)out.push({lvl:'bad',t:'Схема не настоящая: трассу строит игра по своим правилам ('+ys(byK.built)+'). Нужна настоящая схема этого места по годам — задание «Рельеф».'});
    if(byK.lap)out.push({lvl:'bad',t:'Форма круга условная: игра берёт длину круга из паспорта и рисует кольцо на местности страны ('+ys(byK.lap)+'). Настоящей схемы этого варианта в игре нет.'});
    if(byK.shape)out.push({lvl:'warn',t:'Очертание автодрома нарисовано по общему виду, а не по карте ('+ys(byK.shape)+') — сверить с настоящей схемой.'});
    const lb=R.filter(r=>r.closed&&r.lap&&Math.abs(r.lapG-r.lap)/r.lap>0.02);
    if(lb.length){const ex=lb[0];out.push({lvl:'bad',t:'Круг в игре не совпадает с паспортом больше чем на 2 % ('+ys(lb)+'): например, '+ex.y+' — в игре '+N(ex.lapG,3)+' км, по паспорту '+N(ex.lap,3)+' км.'});}
    const db=R.filter(r=>r.dirG&&r.dir&&DIR[r.dir]&&r.dir!==r.dirG);
    if(db.length)out.push({lvl:'bad',t:'Направление в игре против паспорта ('+ys(db)+'): по паспорту '+DIR[db[0].dir]+', в игре '+DIR[db[0].dirG]+'.'});
    const hs={};R.filter(r=>r.kind==='map').forEach(r=>{(hs[r.hash]=hs[r.hash]||[]).push(r);});
    Object.values(hs).forEach(a=>{const vv=[...new Set(a.map(r=>(r.vv||'')+'|'+(r.lap||'')))];if(vv.length>1){const laps=[...new Set(a.map(r=>r.lap).filter(Boolean))].sort((p,q)=>p-q);
      out.push({lvl:'warn',t:'Одна карта на '+a.length+' '+plural(a.length,'заезд','заезда','заездов')+' ('+ys(a)+'), а по паспорту вариантов трассы несколько'+(laps.length>1?(a[0].closed?' (круг ':' (маршрут ')+laps.map(x=>N(x,a[0].closed?3:0)).join(' / ')+' км)':'')+'. Нужны схемы вариантов по годам.'});}});
    const op=R.filter(r=>!r.closed&&r.kmG&&r.lapG&&r.kmG>r.lapG*1.5);if(op.length)out.push({lvl:'info',t:'Игрок едет участок '+N(op[0].lapG,1)+' км из '+N(op[0].kmG,0)+' км гонки ('+ys(op)+') — проверить, что участок настоящий и назван.'});
    const ns=R.filter(r=>!r.src);if(ns.length)out.push({lvl:'warn',t:'Паспорт без источника: '+ys(ns)+'.'});
    const nl=R.filter(r=>r.closed&&!r.lap);if(nl.length)out.push({lvl:'warn',t:'В паспорте нет длины круга: '+ys(nl)+'.'});
    const nd=R.filter(r=>!r.d);if(nd.length)out.push({lvl:'warn',t:'В паспорте нет даты: '+ys(nd)+'.'});
    const er=R.filter(r=>r.err);if(er.length)out.push({lvl:'bad',t:'Схема не строится: '+ys(er)+' ('+er[0].err+').'});
    if(!out.length)out.push({lvl:'ok',t:'Расхождений паспорта и игры не нашёл: настоящая карта, круг и направление совпадают с паспортом.'});
    return out;};
  const list=Object.values(venues).sort((a,b)=>a.y0-b.y0||a.name.localeCompare(b.name)).map((V,i)=>{V.runs.sort((a,b)=>a.y-b.y||a.race.localeCompare(b.race));
    const groups=[];V.runs.forEach(r=>{let g=groups.find(x=>x.hash===r.hash);if(!g)groups.push(g={hash:r.hash,kind:r.kind,map:r.map,prof:r.prof,cap:r.cap,runs:[]});g.runs.push(r);});
    return {i,key:V.key,name:V.name,places:Object.keys(V.places),races:Object.values(V.races),y0:V.y0,y1:Math.max(...V.runs.map(r=>r.y)),n:V.runs.length,notes:notes(V),
      groups:groups.map(g=>({kind:g.kind,kindName:KIND[g.kind],map:g.map,prof:g.prof,cap:g.cap,
        runs:g.runs.map(r=>({key:r.key,race:r.race,y:r.y,t:r.t,d:r.d,vv:r.vv,pl:r.pl,lap:r.lap,laps:r.laps,km:r.km,kmG:r.kmG,dir:r.dir,dirG:r.dirG,lapG:r.lapG,closed:r.closed,w:r.w,car:r.car,src:r.src,mapId:r.mapId,mapName:r.mapName,oy:r.oy,y81:r.y81,venueNo:r.venueNo,segOf:r.segOf,f:r.f}))}))};});
  const CH=12,chunks=[];for(let i=0;i<list.length;i+=CH)chunks.push(list.slice(i,i+CH));
  chunks.forEach((c,j)=>__FS.writeFileSync(__GAL+'/chunk-'+String(j).padStart(2,'0')+'.json',JSON.stringify(c)));
  __FS.writeFileSync(__GAL+'/list.json',JSON.stringify({made:new Date().toISOString().slice(0,16).replace('T',' ')+' UTC',branch:'wip-0.81-tracks',chunk:CH,
    items:list.map(v=>({i:v.i,key:v.key,name:v.name,y0:v.y0,y1:v.y1,n:v.n,races:v.races.slice(0,6),worst:v.notes.some(x=>x.lvl==='bad')?'bad':v.notes.some(x=>x.lvl==='warn')?'warn':'ok'}))}));
  const k={};list.forEach(v=>v.groups.forEach(g=>g.runs.forEach(()=>k[g.kind]=(k[g.kind]||0)+1)));
  console.log('трасс '+list.length+', заездов '+RACES.length+', частей '+chunks.length+'; по видам: '+JSON.stringify(k)+'; с красными замечаниями — '+list.filter(v=>v.notes.some(x=>x.lvl==='bad')).length+' ('+((Date.now()-t0)/1000).toFixed(0)+' с) → '+__GAL);}`);
