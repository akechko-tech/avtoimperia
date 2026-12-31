// 88.6: вес машины значит больше — экран, расчёт (rankOf с типом трассы), живой заезд (сцепление, тормоза, износ, расход), совет главы команды, «Мастерская».
// Партия автора duryea-1908-10 («MSM 20» 1272 кг и «MSL 16» 1484 кг). Поправки относительные: у машины со средней массой поля — единица.
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
{const f0=carBase;carBase=function(md){const r=f0.apply(this,arguments);if(md&&md.__dk){r.kg+=md.__dk;r.hpKg=r.hp/r.kg*1000;}return r;};}
playerControl=(c,dt)=>aiControl(c,R.trk,dt);
const old=(md,p,y)=>{const st=carStats(md,p,y);return st.vmax*(.55+.45*st.rel)/(1+st.acc/60);};
// --- экран и расчёт: партия автора ---
{const s=LOAD('duryea-1908-10'),A=s.models.find(m=>m.name==='MSM 20'),B=s.models.find(m=>m.name==='MSL 16'),sa=carStats(A,2,1908),sb=carStats(B,2,1908);
 CK(sa.kg===1272&&sb.kg===1484,'массы: '+sa.kg+' и '+sb.kg+' кг');CK(old(A,2,1908)<old(B,2,1908),'прежняя формула ставила тяжёлую выше: '+old(A,2,1908).toFixed(2)+' против '+old(B,2,1908).toFixed(2));
 const la=statsLine(sa),lb=statsLine(sb);CK(/85 л\\.с\\. на тонну · 60–100 за \\d+,\\d с/.test(la)&&/73 л\\.с\\. на тонну/.test(lb)&&/0–60 за/.test(la),'экран: '+la+' | '+lb);
 CK(acc2Of88(sa).t<acc2Of88(sb).t*.9,'разгон 60–100: '+acc2Of88(sa).t.toFixed(1)+' против '+acc2Of88(sb).t.toFixed(1)+' с — здесь масса видна');
 for(const t of ['hill','road','circuit','oval',undefined])CK(rankOf(A,2,1908,t)>rankOf(B,2,1908,t)*1.01,'расчёт, '+(t||'без трассы')+': MSM 20 '+rankOf(A,2,1908,t).toFixed(2)+' сильнее MSL 16 '+rankOf(B,2,1908,t).toFixed(2));
 CK(rankOf(A,2,1908,'hill')/rankOf(B,2,1908,'hill')>rankOf(A,2,1908,'oval')/rankOf(B,2,1908,'oval'),'на подъёме масса важнее, чем на овале');
 const rc=raceByKey('vanderbilt-1908'),e=m=>({drv:'me',car:m.id,prep:2,tyre:'hard',gear:0});CK(mgrPerf(s,rc,e(A),A)>mgrPerf(s,rc,e(B),B),'сила в гонке фирмы (mgrPerf): '+mgrPerf(s,rc,e(A),A).toFixed(3)+' против '+mgrPerf(s,rc,e(B),B).toFixed(3));
 CK(raceRank(A,rc)>raceRank(B,rc),'выбор машины (raceRank) — та же сила');
 const tb=raceAdvice(rc,e(B),B,sb,s).tips,ta=raceAdvice(rc,e(A),A,sa,s).tips;CK(tb.some(t=>/«MSM 20» легче на 212 кг и на этой трассе быстрее/.test(t))&&!ta.some(t=>/легче на/.test(t)),'совет главы команды: '+tb.filter(t=>/легче/.test(t)).join(''));
 // балласт: +212 и +400 кг
 const r0=rankOf(A,2,1908,'circuit'),r1=rankOf(Object.assign({},A,{__dk:212}),2,1908,'circuit'),r2=rankOf(Object.assign({},A,{__dk:400}),2,1908,'circuit');CK(r1<r0*.985&&r2<r1,'балласт: '+r0.toFixed(2)+' → '+r1.toFixed(2)+' → '+r2.toFixed(2));
 // у фирмы поправка — между своими машинами: в среднем по гаражу единица
 const L=s.models.filter(m=>m.status==='prod'&&raceKindOk(m)),K=L.map(m=>massK88(carStats(m,2,1908),m,2,1908,'circuit')),av=K.reduce((a,b)=>a+b,0)/K.length;CK(Math.abs(av-1)<.01,'гараж фирмы: поправки '+K.map(v=>v.toFixed(3)).join(', ')+', в среднем '+av.toFixed(3));}
// --- расчёт: эталон поля не сдвинут ни в одном году; заводы — в пределах 2,5 %; частник гонщика на машине поля — тоже ---
{let mx=0,mw=0;for(let y=1896;y<=1999;y+=1)for(const t of ['circuit','hill','oval'])for(const p of [1,2]){const m=aiCarMd(y),k=rankOf(m,p,y,t)/old(m,p,y);mx=Math.max(mx,Math.abs(k-1));}
 for(const y of [1903,1906,1908,1912,1914,1922,1930,1950,1970,1990])for(const n of ['Mercedes','FIAT','Renault','Bugatti','Ferrari','Lotus']){const m=aiCarMd(y,n);mw=Math.max(mw,Math.abs(rankOf(m,2,y,'hill')/old(m,2,y)-1));}
 CK(mx<1e-9,'эталон года: поправка ровно 1 во всех годах');CK(mw<.025,'заводские машины: поправка не больше '+(mw*100).toFixed(1)+' %');
 newGame('ford','us','T','normal');const m=G.models[0];CK(Math.abs(rankOf(m,1,G.y,'circuit')/old(m,1,G.y)-1)<1e-9,'фирма с одной моделью: поправка 1');
 const s=LOAD('ms-1906-05'),C=s.racer.car;CK(rankOf(C.md,2,1906,'hill')>old(C.md,2,1906),'гонщик: облегчённая машина сильнее в расчёте');
 const rc=RACES.find(r=>r.y===1906&&r.t==='circuit'),p0=ownPerf84(s,rc,{md:C.md,prep:2,pw:1},.8),p1=ownPerf84(s,rc,{md:Object.assign({},C.md,{u84:Object.assign({},C.md.u84,{c:0,b:0,g:0})}),prep:2,pw:1},.8);CK(p1<p0*.97,'ownPerf84 и privPerf: та же машина без облегчения — '+p0.toFixed(3)+' → '+p1.toFixed(3));CK(Number.isFinite(expectP84(s,rc,[],null)),'expectP84 считает');}
// --- живой заезд: поле в среднем не меняется, тяжёлая машина держит и тормозит хуже, шины и бензин уходят быстрее ---
const FLD=(key,md,dk)=>{const rc=raceByKey(key);SEED(5);const s=LOAD('duryea-1908-10');s.y=rc.y;s.m=rc.m;delete s.raceDone[rc.key];let m=md?Object.assign({},s.models.find(x=>x.name===md),{__dk:dk||0}):null;if(!m){const a=aiCarMd(rc.y,rc);m=Object.assign({},s.models[0],{__dk:dk||0});['e','g','c','k','w','b','t'].forEach(k=>{if(a[k])m[k]=a[k];});}startRace({rc,mode:'drive',entries:[{drv:'me',md:m,prep:2,tyre:'hard',gear:0}]});return R;};
for(const key of ['vanderbilt-1908','gpacf-1906','itgp-1962','brgp-1976']){FLD(key);const C=R.cars.filter(c=>!c.you&&c.cls!=='moto'),K=C.map(c=>c.mK88),av=K.reduce((a,b)=>a+b,0)/K.length,g=C.map(c=>Math.pow(c.mK88,-MASS88.n)).reduce((a,b)=>a+b,0)/C.length,b=C.map(c=>c.brkM88||1).reduce((a,b)=>a+b,0)/C.length;
 CK(K.every(v=>v>0)&&Math.abs(av-1)<.005&&Math.abs(g-1)<.005&&Math.abs(b-1)<.01,key+': поле — масса к средней '+Math.min(...K).toFixed(3)+'–'+Math.max(...K).toFixed(3)+', сцепление в среднем ×'+g.toFixed(4)+', тормоза ×'+b.toFixed(4));R=null;}
{const a=FLD('vanderbilt-1908','MSM 20',0).me,A={g:a.grip,b:brakeReal(a,a.grip,.9),bd:brakeDec(a,a.grip),w:a.tyreRate,f:a.fuelRate,K:a.mK88};R=null;const b=FLD('vanderbilt-1908','MSM 20',212).me,B={g:b.grip,b:brakeReal(b,b.grip,.9),bd:brakeDec(b,b.grip),w:b.tyreRate,f:b.fuelRate,K:b.mK88};R=null;const k=B.K/A.K;
 CK(k>1.1&&k<1.17,'+212 кг: масса к полю '+A.K.toFixed(3)+' → '+B.K.toFixed(3));CK(Math.abs(B.g/A.g-Math.pow(k,-.18))<.002,'сцепление шины падает с нагрузкой: ×'+(B.g/A.g).toFixed(3));
 CK(Math.abs(B.bd/A.bd-1/k)<.01,'тормоза эпохи — по силе: замедление самих тормозов ×'+(B.bd/A.bd).toFixed(3));CK(B.b<A.b&&B.b>A.b*.85,'замедление с пределом по сцеплению задней оси: '+A.b.toFixed(2)+' → '+B.b.toFixed(2)+' м/с², путь длиннее на '+((A.b/B.b-1)*100).toFixed(0)+' %');
 CK(Math.abs(B.w/A.w-k)<.01,'износ шин растёт с нагрузкой: ×'+(B.w/A.w).toFixed(3)+' (+'+((B.w/A.w-1)*100).toFixed(0)+' %)');CK(!A.f||B.f>A.f,'расход топлива растёт с массой');}
{const a=FLD('itgp-1962').me,f0=a.fuelRate,b0=brakeDec(a,a.grip),K0=a.mK88;R=null;const dk=Math.round(carStats(aiCarMd(1962),2,1962).kg*.17),b=FLD('itgp-1962',null,dk).me,k=b.mK88/K0;CK(b.fuelRate>f0*1.003&&b.fuelRate<f0*k,'1962: расход топлива ×'+(b.fuelRate/f0).toFixed(3)+' при массе ×'+k.toFixed(3)+' — на долю сопротивления качению');
 CK(brakeDec(b,b.grip)/b0>1/k+.05,'1962: тормоза с усилителем упираются в сцепление — замедление ×'+(brakeDec(b,b.grip)/b0).toFixed(3)+', а не ×'+(1/k).toFixed(3));R=null;}
// время круга по профилю автопилота (без случайностей): +17 % массы
for(const key of ['vanderbilt-1908','ventoux-1908','itgp-1962']){FLD(key);const c=R.cars.find(o=>!o.you&&o.cls!=='moto'),T=R.trk,m0=c.m,g0=c.grip/Math.pow(c.mK88,-MASS88.n),tr=c.tyreRate,eta=K=>{T.eta82={};c.m=m0*K;c.mK88=0;c.grip=g0;c.brkM88=1;carMass88(c,K);c.tyreRate=tr;return etaProf82(c,T)[T.n];},a=eta(1),b=eta(1.15);
 CK(b>a*1.004&&b<a*1.06,key+': +15 % массы — круг ×'+(b/a).toFixed(4));R=null;}
// живой заезд: медиана восьми заездов, износ и поломки выключены
{const run=(name,sd,key)=>{SEED(sd*7);const s=LOAD('duryea-1908-10'),rc=raceByKey(key);s.m=rc.m;delete s.raceDone[rc.key];startRace({rc,mode:'drive',entries:[{drv:'me',md:s.models.find(m=>m.name===name),prep:2,tyre:'hard',gear:0}]});const me=R.me;me.sk=.9;me.tyreRate=0;me.punctRate=0;me.rel=.9999;GO83(3600,()=>{if(me.fin!==null||me.dnf)return false;});const t=me.fin!==null?R.t:9999;R=null;return t;};
 const med=n=>{const A=[5,8,11,14,17,20,23,26].map(sd=>run(n,sd,'ventoux-1908')).sort((a,b)=>a-b);return (A[3]+A[4])/2;},a=med('MSM 20'),b=med('MSL 16');CK(a<b*.985,'живой заезд, «Мон-Ванту» 1908, медиана восьми: MSM 20 '+a.toFixed(1)+' с, MSL 16 '+b.toFixed(1)+' с');}
// --- «Мастерская» ---
{const s=LOAD('ms-1906-05');G=s;const h=gkbCard84(s);CK(/Снято −\\d+ кг\\./.test(h)&&/Следующий уровень доводки откроется в 1914 году\\./.test(h)&&/ломается чуть чаще/.test(h),'карточка: снято и когда следующий уровень');
 const C=s.racer.car;C.u={};C.md=Object.assign({},C.md,{u84:{}});const h2=gkbCard84(s),m=/Рама[^]*?Снято 0 кг\\. Ещё можно −(\\d+) кг\\./.exec(h2);CK(!!m&&+m[1]>=20&&+m[1]<=30,'без доводки: у рамы «Снято 0 кг. Ещё можно −'+(m&&m[1])+' кг.»');
 const a=carStats(Object.assign({},C.md,{u84:{}}),2,1906),b=carStats(Object.assign({},C.md,{u84:{c:2,g:2,b:2}}),2,1906),f=(a.kg-b.kg)/(a.kg-185);CK(f>.04&&f<.07,'полная доводка 1906 года: −'+(a.kg-b.kg)+' кг, '+(f*100).toFixed(1)+' % сухой массы');
 const c4=carStats(Object.assign({},aiCarMd(1950,'Ferrari'),{u84:{c:4,g:4,b:4}}),2,1950),c0=carStats(aiCarMd(1950,'Ferrari'),2,1950),f4=(c0.kg-c4.kg)/(c0.kg-185);CK(f4>.06&&f4<=.07&&c4.rel<c0.rel,'четыре уровня (1950): '+(f4*100).toFixed(1)+' % сухой массы, надёжность '+c0.rel.toFixed(3)+' → '+c4.rel.toFixed(3));}
END('mass88');}`);
