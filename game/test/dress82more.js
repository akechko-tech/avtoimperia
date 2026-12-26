// 0.82 · 3D (82.28): что стоит на настоящих трассах по годам — предметы за барьером, не на полотне и не в боксах, не друг в друге; по силам телефону
//   V=1 node game/test/dress82more.js — подробно
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;global.__V=!!process.env.V;
require('./harness.js')(`{console.warn=()=>{};ERRLOG.mute=1;let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};errQuiet=e=>{bad++;console.log('ОШИБКА',e&&e.stack||e);};
  newGame('ford','us','T','normal');window.REAL_TRACKS=window.REAL_TRACKS||{};const loadT=rc=>{const id=realIdOf(rc),f=__TER+'/'+id+'.js';if(id&&!window.REAL_TRACKS[id]&&__FS.existsSync(f))eval(__FS.readFileSync(f,'utf8'));};
  groundAt=()=>0;roadY=()=>0;r3dLabel=()=>({u0:0,v0:0,u1:1,v1:1});r3dSignQuad=()=>{};r3dAddPeople=()=>{};TX.L={gravel:0,concrete:1,thatch:2,fabric:3,sand:4,asphalt:5};
  // [гонка, год, что должно быть среди предметов, чего быть не должно]
  const LIST=[['itgp',1935,'lights','heli crane med tv'],['itgp',1955,'bridge','heli crane'],['itgp',1966,'score podium tower med post marker lights bridge tv','heli crane'],['brgp',1980,'score podium tower med post marker lights tv',''],['brgp',1984,'score tower med post marker lights tv',''],['begp',1990,'score lights post marker tv crane',''],['monaco',1984,'lights',''],['degp',1966,'','heli crane'],['lemans',1966,'','heli crane'],['indy',1980,'score lights',''],['bgp',1955,'score',''],['bgp',1994,'score lights post','']];
  for(const [id,y,must,no] of LIST){const rc=RACES.find(r=>r.id===id&&r.y===y)||RACES.find(r=>r.key===id+'-'+y);if(!rc){if(__V)console.log('  нет '+id+' '+y);continue;}loadT(rc);G.y=rc.y;G.m=rc.m;const T=buildTrack(rc,60),D=T.dress82,g=T.dress82,nm=rc.name+' '+y;if(!D){if(__V)console.log('  без оборудования '+nm);continue;}
    CK(g.runs&&g.items,nm+': описание есть');if(!g.runs)continue;const W=T.W/2,cnt={};g.items.forEach(i=>cnt[i.k]=(cnt[i.k]||0)+1);const rk={};g.runs.forEach(r=>rk[r.k]=(rk[r.k]||0)+1);
    if(__V)console.log('  '+nm+' ['+D.kind+'] '+JSON.stringify(cnt)+' '+JSON.stringify(rk));
    if(T.deck83)cnt.bridge=(cnt.bridge||0)+1;   // 0.83 (83.36): мост Монцы — дорога под виражом
    for(const k of must.split(' ').filter(Boolean))CK(cnt[k]>0,nm+': есть '+k);for(const k of no.split(' ').filter(Boolean))CK(!cnt[k],nm+': ещё нет '+k);
    // линия барьера — вся закрыта обликом
    let miss=0,N=0;for(const Q of [D.L,D.R])for(let i=0;i<T.n;i++)if(Q.o[i]&&Q.o[(i+1)%T.n]){if(T.over83&&Math.min(Math.abs(i-T.over83.lo),Math.abs(i-T.over83.hi))*T.step<60)continue;N++;if(!g.runs.some(r=>r.sd===Q.sd&&/rail|wall|tyres|bales|planks/.test(r.k)&&((i-r.i0)%T.n+T.n)%T.n<=((r.i1-r.i0)%T.n+T.n)%T.n))miss++;}CK(miss<=2+N*0.002,nm+': барьер без облика — '+miss+' из '+N);
    for(const it of g.items){if(it.k==='bridge'||it.k==='lights')continue;const sd=it.off>0?1:-1,a=Math.abs(it.off)-W,Q=sd>0?D.L:D.R;CK(a-it.d>(it.k==='marker'?0.6:Q.o[it.i]),nm+': '+it.k+' за барьером ('+a.toFixed(1)+' м, барьер '+Q.o[it.i].toFixed(1)+')');
      const p=T.pts[it.i],nn=T.N[it.i],x=p[0]+nn[0]*it.off,z=p[2]+nn[1]*it.off;let m=1e9;for(let j=0;j<T.n;j++)m=Math.min(m,Math.hypot(T.pts[j][0]-x,T.pts[j][2]-z));CK(m>W+0.6,nm+': '+it.k+' не на полотне другой ветки ('+m.toFixed(1)+' м)');
      if(T.pit&&sd===T.pit.sd&&T.pitFlat)CK(!(T.pitFlat[it.i]>0)||it.k==='marker'||it.k==='stand'&&a-it.d>T.pitFlat[it.i]+9/* настоящая трибуна позади здания боксов (Индианаполис, OSM) */,nm+': '+it.k+' не в боксах');}
    CK(g.items.filter(q=>q.k==='stand').length===T.spr.flat().filter(q=>q&&q.t==='stand').length,nm+': все трибуны на месте');
    // нагрузка: граней в куске и на круг
    let mx=0,sum=0;for(let k=0;k*R3CH<T.n;k++){R3.T=T;R3.atlas=null;const S=[];for(let i=k*R3CH;i<=Math.min(T.n,(k+1)*R3CH);i++)S.push({i:i%T.n});const m=new MB();dr82Chunk(S,m);mx=Math.max(mx,m.ix.length/3);sum+=m.ix.length/3;}
    if(__V)console.log('    треугольников: кусок до '+mx+', круг '+Math.round(sum/1000)+' тыс.');CK(mx<16000,nm+': кусок 96 м — '+mx+' треугольников');}
  console.log('dress82more: '+ok+' ok, '+bad+' fail');if(bad)process.exitCode=1;}`);
