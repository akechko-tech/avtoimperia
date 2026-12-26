// 0.83 (83.5): схема своего года. node game/test/year83.js
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__FS=fs;global.__TER=path.join(__dirname,'../../docs/terrain');
require('./harness.js')(`{ERRLOG.mute=1;console.warn=()=>{};window.REAL_TRACKS={};let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+m);}};const ld=id=>{const f=__TER+'/'+id+'.js';if(id&&!window.REAL_TRACKS[id]&&__FS.existsSync(f))eval(__FS.readFileSync(f,'utf8'));return window.REAL_TRACKS[id];};
  const LEN=D=>{let s=0;const P=D.pts;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=Math.hypot(a[0]-b[0],a[1]-b[1])/10;}return s/1000;};
  // этапы серий: расхождение круга
  let n=0,off=0,same=0;const V={};SER81_R.forEach((r,i)=>{const L=r[14]||0;if(!L)return;const rc=ser81Play(r,i)?ser81Race(r,i):null;if(!rc||rc.t==='oval')return;const id=realIdOf(rc),D=id&&ld(id);if(!D)return;n++;const d=Math.abs(LEN(D)/L-1);if(d<=.05)return;if(d<=(SAME83[id]||0)){same++;return;}off++;const v=r[5]||r[4];V[v]=(V[v]||0)+1;});
  console.log('  этапов с картой и кругом '+n+': та же дорога, другая мерка — '+same+', схема другого года — '+off);CK(off<190,'схема другого года: '+off);
  for(const k of ['Silverstone Circuit','Hockenheimring','Laguna Seca','Laguna Seca Raceway','Riverside International Raceway','Aintree Motor Racing Circuit'])CK(!V[k],k+': своя схема у всех этапов ('+(V[k]||0)+')');
  // Гран-при
  for(const [k,id,L] of [['bgp-1950','m83y_silver49',4.71],['bgp-1969','m83y_silver49',4.71],['bgp-1975','m83y_silver75',4.72],['bgp-1987','m83y_silver87',4.78],['bgp-1991','m83y_silver91',5.23],['degp-1970','m83y_hocken70',6.79],['degp-1995','m83y_hocken82',6.82]]){const rc=RACES.find(r=>r.key===k);if(!rc){CK(0,'нет гонки '+k);continue;}CK(realIdOf(rc)===id&&Math.abs(LEN(ld(id))/L-1)<.05,k+': '+realIdOf(rc)+' '+LEN(ld(realIdOf(rc))).toFixed(2));}
  // каждая новая карта: трасса строится, замкнута, поворот круга — один оборот, боксы есть, дорога нигде не касается сама себя
  const IDS=[...new Set(YEAR83.map(q=>q.id))];newGame('ford','us','T','normal');for(const id of IDS){const i=SER81_R.findIndex((r,i)=>r[15]===id&&ser81Play(r,i)),rc=i>=0?ser81Race(SER81_R[i],i):RACES.find(r=>realIdOf(r)===id);if(!rc){CK(0,id+': нет гонки');continue;}ld(id);G.y=rc.y;G.m=rc.m;const T=buildTrack(rc,60);
    let tw=0,hit=0;for(let a=0;a<T.n;a++)tw+=T.K[a]*T.step;for(let a=0;a<T.n;a+=2)for(let b=a+Math.ceil(60/T.step);b<T.n-Math.ceil(60/T.step);b+=2){if(a+T.n-b<60/T.step)continue;const p=T.pts[a],q=T.pts[b];if(Math.hypot(p[0]-q[0],p[2]-q[2])<T.W)hit++;}
    CK(T.closed&&Math.abs(Math.abs(tw)/(2*Math.PI)-1)<.08,id+': круг замкнут, оборот '+(tw/2/Math.PI).toFixed(2));CK(!hit,id+': дорога не сливается сама с собой ('+hit+')');CK(!!T.pit,id+': боксы есть');}
  // карточка: у чужой схемы — строка, у своей — нет
  {const f=re=>SER81_R.findIndex((r,i)=>re.test(r[5]||'')&&ser81Play(r,i)&&r[14]>0&&r[8]!=='oval'),t=re=>{const i=f(re),rc=ser81Race(SER81_R[i],i);ld(realIdOf(rc));G.y=rc.y;return smapSVG(buildTrack(rc,60),rc).html;};CK(/другого года/.test(t(/^Sebring$/)),'Себринг: на карточке — «схема другого года»');CK(!/другого года/.test(t(/^Laguna Seca Raceway$/)),'Лагуна-Сека: своя схема, без пометки');}
  console.log(bad?'year83: ПРОВАЛОВ: '+bad+', ok '+ok:'year83: ok '+ok);if(bad)process.exitCode=1;}`);
