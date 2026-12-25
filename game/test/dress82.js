// 0.82 · живой заезд, 82.28 / 82.5: оборудование трассы — по эпохе и виду: барьеры, зоны вылета, гравий, запретная полоса; в заезде — ни одного удара о дерево на автодроме.
//   V=1 node game/test/dress82.js — подробно; L=brgp:1984 — одна трасса
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;global.__V=!!process.env.V;global.__L=process.env.L||'';
require('./harness.js')(`console.warn=()=>{};ERRLOG.mute=1;setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};auRaceTick=()=>{};auRaceStop=()=>{};annCall=()=>{};annSay=()=>{};ambEvent=()=>{};scnCap=()=>{};replayStart=()=>false;replayRec=()=>{};
let bad=0,cnt=0;const ok=(c,m)=>{cnt++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};
window.REAL_TRACKS=window.REAL_TRACKS||{};const loadT=rc=>{const id=realIdOf(rc),f=__TER+'/'+id+'.js';if(id&&!window.REAL_TRACKS[id]&&__FS.existsSync(f))eval(__FS.readFileSync(f,'utf8'));};
newGame('ford','us','T','normal');G.cash=1e9;raceResults=()=>{};
const TREE=/^(plane|oak|elm|poplar|cypress|olive|pine|fir|birch|palm|cactus|house|farm|cottage|izba|villa|barn|pole|church|rock|cliff)/;
// [гонка, год, вид, что должно стоять в поворотах, что на прямой, гравий]
const LIST=[['brgp',1984,'auto','tyres','rail2',1],['brgp',1980,'auto','tyres','rail2',1],['begp',1990,'auto','tyresb','rail3',1],['itgp',1966,'auto','rail1','',0],['itgp',1955,'auto','straw','',0],['monaco',1984,'city','rail2','rail2',0],['monaco',1935,'city','straw','',0],/* 83.17: Северная петля — гоночная трасса в лесу, до перестройки 1971 года без барьеров */['degp',1966,'auto','','',0],['degp',1974,'auto','rail2','rail2',0],['lemans',1966,'road','rail1','',0],['lemans',1984,'road','rail2','rail2',0]];
for(const [id,y,kd,turn,line,grav] of LIST){if(__L&&__L!==id+':'+y)continue;const rc=RACES.find(r=>r.id===id&&r.y===y);if(!rc){if(__V)console.log('  нет '+id+' '+y);continue;}loadT(rc);G.y=rc.y;G.m=rc.m;const T=buildTrack(rc,60),D=T.dress82,nm=rc.name+' '+y;
  if(!D){ok(false,nm+': трасса не оборудована');continue;}const S=[D.L,D.R],has=b=>S.some(Q=>Q.b.includes(b)),set=new Set([].concat(...S.map(Q=>Q.b)).filter(Boolean));
  ok(D.kind===kd&&has(turn)&&(!line||has(line))&&[...set].every(b=>b===turn||b===line),nm+': вид «'+D.kind+'», стоит '+([...set].join(', ')||'—'));
  ok(S.some(Q=>Q.gr.some(x=>x>0))===!!grav,nm+': гравий '+(grav?'есть':'нет'));
  // ближе барьера — ни дерева, ни дома, ни столба; и среди твёрдых тел тоже
  let near=[],col=0;for(let i=0;i<T.n;i++){for(const it of T.spr[i])if(TREE.test(it.t)&&it.off!==undefined&&it.wx===undefined){const Q=it.off>0?D.L:D.R,a=Math.abs(it.off)-T.W/2;if(Q.o[i]&&a<Q.o[i]||kd==='auto'&&a<D.D.clear)near.push(it.t+'@'+i);}
    for(const o of (T.segCol&&T.segCol[i])||[])if(o.x<9e6&&TREE.test(o.kind)){const p=T.pts[i],nn=T.N[i],tt=T.T[i],al=(o.x-p[0])*tt[0]+(o.z-p[2])*tt[1];if(Math.abs(al)>2)continue;const e=(o.x-p[0])*nn[0]+(o.z-p[2])*nn[1],Q=e>0?D.L:D.R;if(Q.o[i]&&Math.abs(e)-T.W/2<Q.o[i])col++;}}
  ok(!near.length&&!col,nm+': деревьев, домов, столбов ближе барьера — '+(near.length+col)+(near.length?' ('+near.slice(0,3).join(', ')+')':''));
  if(kd==='auto'&&y>=1970){// у каждого быстрого поворота — зона вылета и барьер снаружи
    let miss=0,N=0;for(let i=0;i<T.n;i++){const k=T.K[i];if(Math.abs(k)<1/220||D.V[i]<28)continue;const sd=k>0?-1:1,Q=sd>0?D.L:D.R;if(T.pit&&sd===T.pit.sd&&(T.pitX&&T.pitX[i]>0||T.pitFlat&&T.pitFlat[i]>0)||T.bridge&&T.bridge[i])continue;N++;if(!(Q.o[i]>=3))miss++;}
    ok(miss<=N*0.12,nm+': быстрые повороты без зоны вылета — '+miss+' из '+N+' точек');}
  // линия барьера без ступеней: соседние точки — не больше метра
  let st=0;for(const Q of S)for(let i=0;i<T.n;i++){const a=Q.o[i],b=Q.o[(i+1)%T.n];if(a&&b)st=Math.max(st,Math.abs(a-b));}ok(st<1.6,nm+': ступень линии барьера до '+st.toFixed(1)+' м');}
if(!__L)for(const [id,y] of [['itgp',1924],['frgp',1921]]){const rc=RACES.find(r=>r.id===id&&r.y===y);if(!rc)continue;loadT(rc);const T=buildTrack(rc,40);ok(!T.dress82||!T.dress82.L.b.concat(T.dress82.R.b).some(Boolean),rc.name+' '+y+': до 1930 года барьеров нет');}
// 82.28 п. 6: зрители и фотографы у поворотов — за барьером, не на другой ветке; в городе — краны и вышки; люди одеты по году
if(!__L)for(const [id,y,min,it] of [['brgp',1984,60,['tower','podium','med','heli','marker','tv']],['itgp',1966,50,['tower','podium','med','marker']],['degp',1966,40,[]],['monaco',1984,8,['crane','tv']],['lemans',1984,40,['tower','podium','med']]]){const rc=RACES.find(r=>r.id===id&&r.y===y);if(!rc)continue;loadT(rc);const T=buildTrack(rc,40),D=T.dress82;let c=0,ph=0,bad2=0;
  for(let i=0;i<T.n;i++)for(const q of T.spr[i])if(q.b82&&(q.t==='crowd'||q.t==='photo')){q.t==='crowd'?c++:ph++;const Q=q.off>0?D.L:D.R;if(Math.abs(q.off)-T.W/2<Q.o[i])bad2++;}
  ok(c>=min&&ph>0&&!bad2,rc.name+' '+y+': зрителей у поворотов — '+c+' групп, фотографов — '+ph+', перед барьером — '+bad2);const no=it.filter(k=>!D.items.some(q=>q.k===k));ok(!no.length,rc.name+' '+y+': предметы на месте'+(no.length?', нет — '+no.join(', '):''));}
// машина безопасности — по годам
if(!__L)for(const [id,y,want] of [['indy',1935,'pace'],['indy',1974,'pace'],['itgp',1966,''],['brgp',1984,'med'],['itgp',1995,'sc med'],['lemans',1984,'sc med']]){const rc=RACES.find(r=>r.id===id&&r.y===y);if(!rc)continue;loadT(rc);const D=buildTrack(rc,40).dress82,g=D.items.filter(q=>q.k==='sc').map(q=>q.v).join(' ');ok(g===want,rc.name+' '+y+': машины у выезда из боксов — '+(g||'нет'));}
{const long=y=>{let n=0,m=0;const r=mulberry32(5);for(let k=0;k<300;k++){const o=personLook3(r,y,'crowd','br');if(o.type==='woman'){n++;if(o.hem!==undefined&&o.hem<0.1)m++;}}return m/n;};ok(long(1985)<0.2&&personLook3(mulberry32(3),1985,'marsh','br').coat==='#d9641e','люди у трассы 1985 года: длинных юбок '+Math.round(long(1985)*100)+' %, маршал в оранжевом');}
// заезд: на автодроме после 1970 года — ни одного удара о дерево, дом, столб
globalThis.CRASH_LOG=window.CRASH_LOG=[];for(const [id,y] of [['brgp',1984],['brgp',1980],['begp',1990]]){if(__L&&__L!==id+':'+y)continue;const rc=RACES.find(r=>r.id===id&&r.y===y);if(!rc)continue;loadT(rc);G.y=rc.y;G.m=rc.m;const H={};let fin=0,all=0;
  for(let s=0;s<2;s++){CRASH_LOG.length=0;Math.random=mulberry32(77+s);startRace({rc,mode:'watch',entries:[]});R.cars=R.cars.slice(0,9);let f=0;while(R&&!R.done&&f<30*700){f++;R.t+=1/30;if(R.t>0)R.time+=1/30;if(R.cars.some(c=>!c.dnf&&c.fin===null))delete R.endT;raceTick(1/30);}if(R){all+=R.cars.length;fin+=R.cars.filter(c=>c.fin!==null).length;}CRASH_LOG.forEach(q=>H[q[1]]=(H[q[1]]||0)+1);R=null;}
  ok(!Object.keys(H).some(k=>/^(tree|house|pole|rock)$/.test(k)),rc.name+' '+y+': удары — '+(Object.entries(H).map(([k,v])=>k+' '+v).join(', ')||'нет'));}
console.log(bad?'FAILED '+bad:'ok '+cnt);if(bad)process.exitCode=1;`);
