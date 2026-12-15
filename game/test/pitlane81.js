// 0.81 · трассы, 81.Т23: пит-лейн по настоящей схеме — дорожка заезда и выезда, свой бокс у команды, машины не проходят
// сквозь друг друга. node game/test/pitlane81.js
const fs=require('fs'),path=require('path');global.window=global.window||{};
global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;
require('./harness.js')(`
for(const f of __FS.readdirSync(__TER))if(f.endsWith('.js'))try{eval(__FS.readFileSync(__TER+'/'+f,'utf8'));}catch(_){}
Math.random=(()=>{let a=11;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
newGame('renault','fr','T','normal');G.cash=1e7;G.formula={};FORMULAS.forEach(f=>G.formula[f.id]={n:'x',lv:0});G.rdept=2;
const race=(id,y)=>RACES.find(r=>r.id===id&&r.y===y);
function start(rc){const md=G.models[0];{const a=aiCarMd(rc.y);['e','g','c','k','w'].forEach(k=>md[k]=a[k]);}
  startRace({rc:Object.assign({},rc,{key:rc.key||rc.id+'-'+rc.y}),mode:'drive',entries:[{drv:'me',md,prep:3,tyre:'soft',gear:0}]});return R;}
// наложение двух машин в пит-лейне (по оси пит-лейна и поперёк)
const over=(a,b)=>Math.abs(a.pS-b.pS)<(plLen81(a)+plLen81(b))/2-0.05&&Math.abs(a.pLat-b.pLat)<1.85;
// k машин заезжают почти разом; все в «рельсе» до выезда
function crowd(rc,k,lab){start(rc);const T=R.trk,P=T.pl;if(!P){ok(false,lab+': нет схемы пит-лейна');R=null;return;}
  const L=R.cars.filter(c=>!c.player).slice(0,k);R.cars.forEach(c=>{if(L.indexOf(c)<0)c.dnf='тест';});R.t=1;R.time=0;let ov=0,ovEx='',boxes={},svcAt={},maxT=0;
  L.forEach((c,q)=>{c.fuel=20;c.tw=[85,85,85,85];c.wantPit=true;c.pitRail=1;c.pS=P.s0+2-q*9;c.pLat=T.W/2-1.6;c.vx=22;c.lap=1;});
  for(let f=0;f<60*600&&L.some(c=>c.pitRail);f++){R.time+=1/60;for(const c of L){if(c.pitRail)pitTick(c,T,1/60);else if(c.exit81){const t=T.T[c.idx];c.x+=t[0]*c.vx/60;c.z+=t[1]*c.vx/60;trackLocal(T,c);}if(!c.pitRail&&c.pitN)c.exit81=1;}
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.pitRail&&b.pitRail&&over(a,b)){ov++;if(!ovEx)ovEx=a.num+'/'+b.num+' s '+a.pS.toFixed(1)+'/'+b.pS.toFixed(1)+' lat '+a.pLat.toFixed(1)+'/'+b.pLat.toFixed(1);}}
    for(const c of L)if(c.pitRail===2&&svcAt[c.num]===undefined)svcAt[c.num]=c.pS;maxT=R.time;}
  const left=L.filter(c=>c.pitRail).length,teams={};L.forEach(c=>{const k=plTeam81(c),b=plBox81(c,T);(teams[k]=teams[k]||new Set()).add(b.s.toFixed(1));boxes[b.s.toFixed(1)]=(boxes[b.s.toFixed(1)]||new Set()).add(k);});
  const shared=Object.values(boxes).filter(s=>s.size>1).length,atBox=L.every(c=>svcAt[c.num]!==undefined&&Math.abs(svcAt[c.num]-plBox81(c,T).s)<(P.slotUse||P.slot));
  ok(!ov&&!left&&!shared&&atBox&&L.every(c=>c.pitN===1),lab+' ('+P.src+', '+(P.form==='lane'?'пит-лейн за стенкой':'у обочины')+', '+Math.round(P.s1-P.s0)+' м, бокс '+(P.slotUse||P.slot).toFixed(1)+' м): '+k+' машин за '+maxT.toFixed(0)+' с — наложений '+ov+(ovEx?' ('+ovEx+')':'')+', не выехали '+left+', общих боксов у разных команд '+shared+(atBox?'':', не у своего бокса'));
  R=null;}
crowd(race('indy',1974),8,'«Инди» 1974');
crowd(race('indy',1950),6,'«Инди» 1950');
crowd(race('itgp',1995),8,'Монца 1995');
crowd(race('monaco',1990)||race('mcgp',1990),6,'Монако 1990');
{const rc=RACES.find(r=>r.t==='circuit'&&r.y===1935);if(rc)crowd(rc,6,rc.id+' 1935');}
// выезд: машина на трассе едет к выезду — машина из пит-лейна ждёт и не выезжает под неё
{start(race('indy',1974));const T=R.trk,P=T.pl,L=R.cars.filter(c=>!c.player),a=L[0],b=L[1];R.t=1;
  a.pitRail=3;a.pl81='out';a.pS=P.sOut0+5;a.pLat=plFast81(P,a.pS,T.W);a.vx=15;a.lap=1;
  b.pitRail=0;b.lap=1;b.vx=80;const sb=P.s1-120;b.idx=((Math.round(sb/T.step)%T.n)+T.n)%T.n;b.segT=0;const p=T.pts[b.idx],nn=T.N[b.idx];b.x=p[0]+nn[0]*P.sd*(T.W/2-1.5);b.z=p[2]+nn[1]*P.sd*(T.W/2-1.5);trackLocal(T,b);
  let held=false,minD=1e9;for(let f=0;f<60*20&&a.pitRail;f++){R.time+=1/60;pitTick(a,T,1/60);
    // машина на трассе — по прямой со своей скоростью
    const i=b.idx,t=T.T[i];b.x+=t[0]*b.vx/60;b.z+=t[1]*b.vx/60;trackLocal(T,b);if(a.pl81mf===false)held=true;if(!a.pitRail||a.pS>P.s1-15)minD=Math.min(minD,Math.hypot(a.x-b.x,a.z-b.z));}
  ok(held&&!a.pitRail&&minD>2.2,'выезд «Инди» 1974: машина на трассе в 120 м сзади на 290 км/ч — из пит-лейна ждут ('+(held?'ждали':'не ждали')+'), выехали после неё, ближе '+minD.toFixed(1)+' м');R=null;}
// схема у карт: дорожка по OSM там, где она есть; стенка в середине пит-лейна; боксы за рабочей полосой
{let n=0,osm=0,bad=[];const seen=new Set();
  for(const rc of RACES){let id;try{id=realIdOf(rc);}catch(_){continue;}if(!id||seen.has(id))continue;let T;try{T=buildTrack(rc,40);}catch(_){continue;}if(!T.pl)continue;seen.add(id);n++;const P=T.pl;if(P.src==='OpenStreetMap')osm++;
    const mid=(P.sB0+P.sB1)/2,w=P.form==='lane'?T.plWall[((Math.round(mid/T.step)%T.n)+T.n)%T.n]:1;if(P.form==='lane'&&!(w>T.W/2))bad.push(id+' стенка');
    if(!T.spr.some(a=>a&&a.some(it=>it.t==='pits'&&Math.sign(it.off)===P.sd)))bad.push(id+' здание');if(!(P.sB1>P.sB0))bad.push(id+' боксы');}
  ok(n>=20&&!bad.length,'схема пит-лейна у '+n+' карт гонок календаря, по OpenStreetMap — '+osm+(bad.length?': '+bad.slice(0,8).join('; '):''));}
console.log(fails?'FAILED '+fails:'ok');
`);
