// 0.83, 83.20 и 83.36: Монца до 1972 года — три карты, порядок «дорога — виражи», шиканы, эстакада, уклон; Судзука — мост. node game/test/monza83.js
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  const SER=SER81_R.map((q,i)=>ser81Play(q,i)?ser81Race(q,i):null).filter(Boolean),G1=(id,y)=>RACES.find(r=>r.id===id&&r.y===y),far=(a,b,n)=>{const d=Math.abs(a-b);return Math.min(d,n-d);};
  // круг и порядок
  for(const y of [1955,1956,1960,1961]){const T=buildTrack(G1('itgp',y),55),L=turnPts83(T).map(q=>q.n);CK(T.real.d.id==='m83r_monza55'&&Math.abs(T.len-10000)<200,'Гран-при '+y+': 10 км — '+T.len);CK(L.indexOf('Курва Гранде')===0&&L.indexOf('северный вираж')>L.indexOf('Параболика')&&L.indexOf('южный вираж')===L.length-1,y+': сначала дорога, потом виражи: '+L);}
  for(let y=1957;y<=1971;y++){if(y===1960||y===1961)continue;const rc=G1('itgp',y);if(!rc)continue;const T=buildTrack(rc,55);CK(T.real.d.id==='m83r_monza57'&&Math.abs(T.len-5750)<58,'Гран-при '+y+': 5,75 км — '+T.len);}
  CK(realIdOf(G1('itgp',1972))==='monza','с 1972 года — карта с шиканами');
  {const A=SER.filter(r=>/Монцы|Интер-Европа/.test(r.name)&&r.ser81==='wsc'&&r.y<=1971),b=A.filter(r=>!/^m83r_monza/.test(realIdOf(r)));CK(A.length>=7&&!b.length,'чемпионат марок — на картах своих лет: '+A.length+' '+b.map(r=>r.key));
   const rc=A.find(r=>r.y===1969&&/1000/.test(r.name)),T=buildTrack(rc,75),n=T.n;CK(Math.abs(T.len-10100)<101,'1969: круг 10,1 км — '+T.len);
   const O=overIdx83(T);CK(O&&T.pts[O.hi][1]-T.pts[O.lo][1]>=5,'эстакада: вираж выше дороги на '+(O&&(T.pts[O.hi][1]-T.pts[O.lo][1]).toFixed(1))+' м');CK(T.spr[O.lo].some(i=>i.t==='deck83'),'плита и устои на месте');
   let up=0,flat=0;const B=bank82(T);for(let i=0;i<n;i++){if(B.B[i]>.5)up++;if(B.B[i]<.01)flat++;}CK(up*T.step>1700&&up*T.step<2300&&flat>n*.6,'уклон только на виражах: '+up*T.step+' м');CK(r3dBank(T).some(v=>Math.abs(v)>.3),'уклон виден');
   // шиканы: самое тихое место перед каждым виражом
   const {V}=vRef82(T),D=T.real.d,f=n/D.pts.length;for(const [a] of D.bank83){let v=1e9;for(let i=Math.round(a*f-260/T.step);i<a*f;i++)v=Math.min(v,V[(i+n)%n]*3.6);CK(v<95,'шикана перед виражом: '+Math.round(v)+' км/ч');}
   let two=0;for(let i=0;i<n;i+=4)for(let j=i+400;j<n;j+=2)if(far(i,j,n)>400&&far(i,O.lo,n)>30&&far(j,O.lo,n)>30&&Math.hypot(T.pts[i][0]-T.pts[j][0],T.pts[i][2]-T.pts[j][2])<8)two++;CK(!two,'две полосы у боксов не сливаются '+two);}
  // темп: лучший круг соперников 1968 года — 1:26–1:31
  {RACE83(G1('itgp',1968),{seed:4,ai:1});const T=R.trk;let best=1e9;GO83(400,()=>{for(const c of R.cars){const L=Math.floor(c.prog/T.len);if(c._L!==L){if(L>1)best=Math.min(best,R.time-c._t);c._L=L;c._t=R.time;}}});const f=R.cars.filter(c=>c.fin!=null&&!c.dnf).sort((a,b)=>a.fin-b.fin);console.log('  1968: лучший круг '+best.toFixed(1)+' с, победитель '+(T.raceLen/f[0].fin*3.6).toFixed(0)+' км/ч, сошли '+R.cars.filter(c=>c.dnf).length);CK(best>84&&best<92,'лучший круг 1968 года: '+best.toFixed(1));R=null;}
  // мосты на других картах, где трасса проходит над собой
  for(const [id,y] of [['jpgp',1990],['itgp',1925]]){const T=buildTrack(G1(id,y),60),O=overIdx83(T);CK(O&&T.pts[O.hi][1]-T.pts[O.lo][1]>=5,id+' '+y+': '+T.real.d.id+' — проход над собой, '+(O&&(T.pts[O.hi][1]-T.pts[O.lo][1]).toFixed(1))+' м');}
  {const A={idx:0,x:0,z:0},T=buildTrack(G1('jpgp',1990),60);RACE83(G1('jpgp',1990),{seed:2,ai:1});const O=overIdx83(R.trk),c=R.cars[0],d=R.cars[1];c.idx=O.lo;d.idx=O.hi;c.x=d.x=0;c.z=0;d.z=1;CK(carsCollide(c,d)===0,'машины на разных уровнях не сталкиваются');R=null;void A;void T;}
  END('monza83');}`);
