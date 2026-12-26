// 0.83 (83.9): облик Монако и Монцы. node game/test/look83.js
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}newGame('ford','us','T','normal');const B=(id,y)=>{const rc=RC83(id,y);G.y=y;G.m=rc.m;return buildTrack(rc,60);};
  for(const y of [1937,1955,1968,1974,1980,1990]){const rc=RC83('monaco',y);if(!rc)continue;const T=B('monaco',y),n=T.n;let q=0,h=0,bar=0;for(let i=0;i<n;i++){const s=T.quay83[i];if(!s)continue;q++;if(T.spr[i].some(it=>/^(villa|cafe)$/.test(it.t)&&it.off*s>0))h++;if(!((s>0?T.bar[i].L:T.bar[i].R)<=T.W/2+2.7))bar++;}
    if(process.env.V)console.log('  Монако '+y+': набережной '+Math.round(q*T.step)+' м, яхт '+T.port83.yachts+', домов второго ряда '+T.port83.rows+', казино у точки '+T.casino83);
    CK(T.cfg.host==='mcn'&&q*T.step>=200&&!h&&!bar&&T.port83.yachts>=15&&T.port83.rows>=30&&T.casino83>=0,'Монако '+y+': набережная без домов, парапет, яхты, второй ряд, казино '+[q*T.step|0,h,bar,JSON.stringify(T.port83)].join());
    // за парапетом нет другой улицы круга
    let x=0;for(let i=0;i<n;i++){const s=T.quay83[i];if(!s)continue;const p=T.pts[i],N=T.N[i];for(const o of [T.W/2+8,T.W/2+20]){const a=p[0]+N[0]*s*o,b=p[2]+N[1]*s*o;for(let k=0;k<n;k+=2){let d=Math.abs(k-i);d=Math.min(d,n-d);if(d*T.step>60&&Math.hypot(T.pts[k][0]-a,T.pts[k][2]-b)<T.W/2+3)x++;}}}CK(!x,'Монако '+y+': вода не на полотне соседней улицы ('+x+')');}
  for(const [id,y] of [['itgp',1968],['itgp',1995],['itgp',1955]]){const T=B(id,y),t={};T.spr.forEach(L=>L.forEach(it=>t[it.t]=(t[it.t]||0)+1));CK(T.cfg.host==='itn'&&T.cfg.park&&!t.cypress&&!t.olive&&!t.pine&&!t.cactus&&!t.agave,'Монца '+y+': лиственный парк, без кипарисов и опунций '+JSON.stringify(t));}
  CK(B('targa',1968).cfg.host==='it','«Тарга» — по-прежнему Сицилия');
  // у местного набора — столбы, ограды и прочее своей страны: каждая гонка Монцы, Имолы и Монако
  {let bad=[];const seen=new Set();for(const rc of RACES){const id=realIdOf(rc)||'';if(!NIT83.test(id)&&!/^m81_monaco/.test(id))continue;const k=id+'|'+Math.floor(rc.y/4);if(seen.has(k))continue;seen.add(k);G.y=rc.y;G.m=rc.m;const T=buildTrack(rc,60);T.spr.forEach(L=>L.forEach(it=>{if(it.t==='pole'&&!(typeof POLE_INS!=='undefined'&&POLE_INS[it.v]))bad.push(rc.key+':'+it.v);}));}CK(seen.size>8&&!bad.length,'столбы — известного вида, карт и эпох '+seen.size+' '+[...new Set(bad)].slice(0,4).join());}
  // антикрылья — с июня 1968 года
  const md={...aiCarMd(1968,''),ai:1};G.y=1968;const Y=m=>{G.m=m;return w80FormulaEra(1968);};CK(Y(4)==='f62'&&Y(5)==='f70'&&w80FormulaEra(1967)==='f62'&&w80FormulaEra(1969)==='f70','антикрылья — с июня 1968 года');void md;
  // живой Монако: поле едет, в воду не падает
  RACE83(RC83('monaco',1968),{seed:3,ai:1});let w=0;GO83(140,()=>{for(const c of R.cars)if(c.inWater)w++;});const v=R.cars.filter(c=>!c.dnf).length;CK(!w&&v>=8,'живой Монако: '+v+' машин едут, в воде — '+w);{// верста, колодец и частокол — своими моделями, а не телеграфным столбом; неизвестный вид столба сборку не роняет
    const T=R.trk,o3=R3.T,p0=pProp,g0=groundAt,seen=[];R3.T=T;groundAt=()=>0;pProp=function(t,v){seen.push(t+v);return p0.apply(this,arguments);};let er='';
    try{for(const [t,v] of [['verst',0],['well',0],['fence_ru',3],['pole',1],['pole',9]])r3dItem({t,v,off:-9,s:1},40,new MB(),[]);}catch(e){er=String(e.message);}pProp=p0;groundAt=g0;R3.T=o3;
    CK(!er&&seen.join()==='verst0,well0,fence_ru0,pole1,pole0','верста, колодец, частокол — свои модели: '+seen.join()+' '+er);}
  END('look83');}`);
