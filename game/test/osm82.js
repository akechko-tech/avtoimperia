// 0.82 · живой заезд, 82.28 п. 2: оборудование по OpenStreetMap — данные целы, трибуны стоят не на дороге и не раньше своего года, до 1950 года нынешних объектов нет.
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;global.__V=!!process.env.V;
require('./harness.js')(`console.warn=()=>{};ERRLOG.mute=1;let bad=0,cnt=0;const ok=(c,m)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};window.REAL_TRACKS=window.REAL_TRACKS||{};
const loadT=rc=>{const id=realIdOf(rc),f=__TER+'/'+id+'.js';if(id&&!window.REAL_TRACKS[id]&&__FS.existsSync(f))eval(__FS.readFileSync(f,'utf8'));};
const ids=Object.keys(OSM82);ok(ids.length>=20,'карт с оборудованием OSM — '+ids.length);
{const x=s=>s.replace(/([!~])([0-9a-z]+)\\./g,(m,k,v)=>'0'.repeat(parseInt(v,36))).length,b=ids.filter(id=>{const o=OSM82[id];return ['L','R','ok'].some(k=>o[k]&&x(o[k])!==o.n)||['gL','gR'].some(k=>o[k]&&x(o[k])!==o.n*2)||(o.st||[]).some(q=>q.length!==4||Math.abs(q[1])<4||q[2]<7);});ok(!b.length,'строки данных по длине круга'+(b.length?': '+b.slice(0,4).join(', '):''));}
newGame('ford','us','T','normal');
const LIST=[...RACES].filter(r=>r.id&&/^(itgp|lemans|indy|begp|degp|magp|usgp|jpgp|esgp|ptgp)$/.test(r.id)&&[1935,1955,1968,1975,1984,1995].includes(r.y));let st=0,on=0,early=0,bar=0,T0=0;
for(const rc of LIST){loadT(rc);G.y=rc.y;G.m=rc.m;const T=buildTrack(rc,40),D=T.dress82;if(!D)continue;T0++;if(T.osm82n){st+=T.osm82n;if(rc.y<1950)early++;}if(T.osm82bar)bar++;
  for(const q of D.items)if(q.k==='stand'){const p=T.pts[q.i],nn=T.N[q.i],o=q.off-Math.sign(q.off)*3.3,x=p[0]+nn[0]*q.off,z=p[2]+nn[1]*q.off;if(Math.abs(o)<T.W/2||T.pts.some((v,j)=>(v[0]-x)**2+(v[2]-z)**2<(T.W/2+3)**2))on++;}
  if(__V)console.log(rc.key,realIdOf(rc),T.osm82n||0,T.osm82bar||0,D.items.filter(q=>q.k==='stand').length);}
ok(T0>15&&st>=60,'проверено гонок '+T0+': трибун на своих местах — '+st);ok(!on,'трибун на полотне — '+on);ok(!early,'до 1950 года трибун OSM нет');ok(bar>=3,'отбойник по OSM — у '+bar+' гонок');
{const rc=RACES.find(r=>r.id==='itgp'&&r.y===1984);const a=buildTrack(rc,40).dress82.items.filter(q=>q.k==='stand').length,r2=RACES.find(r=>r.id==='itgp'&&r.y===1966),b=buildTrack(r2,40).dress82.items.filter(q=>q.k==='stand').length;ok(b<=a,'Монца: трибун в 1966 году ('+b+') не больше, чем в 1984-м ('+a+')');}
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;`);
