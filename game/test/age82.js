// 0.82 · экономика, ТЗ 82.12 — старение модели, рестайлинг, образ марки, мотор по веку, долг на виду.
//   node game/test/age82.js
global.__S=require('./saves.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const s=G=migrate(__S.read('lamborghini-1980-04'));s.pending=[];const gt=s.models.find(m=>m.name==='350 GT'),es=s.models.find(m=>m.name==='Espada');
  const dem=(m,q)=>Object.keys(q.dealers).filter(c=>COUNTRIES[c]).reduce((a,c)=>a+(mkCountry(c,q,q.models.filter(z=>z.status==='prod'&&!isTruck(z))).by[m.id]||0),0);
  CK(s.age82===mi(s)&&lifeU82(gt,s)===0&&s.log.some(l=>/модели стареют/.test(l.text)&&/350 GT/.test(l.text)),'старая партия: правило входит за два года, строка в журнале');
  const d0=dem(gt,s),e0=dem(es,s);s.age82=0;const d1=dem(gt,s),e1=dem(es,s);
  CK(d1<d0*0.35&&d1>0,'«350 GT» с новым мотором, но в облике 1964 года: спрос в месяц '+Math.round(d0)+' → '+Math.round(d1));CK(e1<e0*0.6,'Espada 1966 года: '+Math.round(e0)+' → '+Math.round(e1));
  {const keep=[gt.e,gt.w,gt.k];gt.e='e34';gt.w='w12';gt.k='k7';const d2=dem(gt,s);CK(d2<=120,'«350 GT» вообще без обновлений к 1980 году — остаток, '+Math.round(d2)+' машин в месяц');[gt.e,gt.w,gt.k]=keep;}
  const H=hiddenTerms(gt,s);CK(H.L.some(x=>x.id==='life82'&&/не обновлялась/.test(x.txt))&&H.L.some(x=>x.id==='look82')&&!H.L.some(x=>x.id==='body'&&x.d<-0.01),'в карточке модели — строки о возрасте и облике, без «спортивную хотят открытую»');
  // рестайлинг
  s.cash=9e8;const w=restyleWhy82(s,gt),c=restyleCost82(s,gt),c0=s.cash,u0=lifeU82(gt,s);CK(!w&&c>1000&&restyle82(s,gt)&&Math.abs(c0-s.cash-c)<1&&lifeU82(gt,s)<u0*0.6&&gt.halt>0,'рестайлинг: '+money(c)+', потеря спроса '+u0.toFixed(2)+' → '+lifeU82(gt,s).toFixed(2));
  gt.halt=0;CK(/через \\d+ мес/.test(restyleWhy82(s,gt))&&!restyle82(s,gt),'второй раз — по сроку облика: '+restyleWhy82(s,gt));CK(/data-act="restyle82"/.test(restyleLine82(es,s))&&!/undefined|NaN/.test(restyleLine82(es,s)),'кнопка в карточке модели');
  // образ марки
  imgTick82(s);CK(s.img82.lux<0.8&&imgU82(es,s,'lux')>0.1&&imgU82(es,s,'people')===0,'Espada по '+money(es.price)+' — '+Math.round(s.img82.lux*100)+' % цены «Люкса»: образ −'+imgU82(es,s,'lux').toFixed(2));
  {const r=s.img82.lux,p=es.price;es.price=Math.round(prefP('lux',s.country,s));for(let i=0;i<12;i++)imgTick82(s);const a=s.img82.lux;for(let i=0;i<48;i++)imgTick82(s);CK(a>r&&a<0.95&&s.img82.lux>AGE82.img.at,'подняли цену — образ возвращается за три-четыре года: '+[r,a,s.img82.lux].map(x=>Math.round(x*100)+' %').join(' → '));es.price=p;}
  // мотор по веку
  {const x=byId(ENGINES,gt.e);CK(x.hp*1>300&&engineHp(x,gt)<=hpCap82(1980)&&hpCap82(1980)<=510&&hpCap82(1980)>=450&&hpCap82(1984)>600,'мотор «'+x.name+'»: '+Math.round(x.hp*(1+0.08*upgOf(gt,x.id)))+' л. с. по расчёту, на дороге — '+Math.round(engineHp(x,gt))+' (предел 1980 года '+hpCap82(1980)+')');
   CK(ownHistYear('e',{...byId(ENGINES,'e34'),hp:560,kg:480})>=1988&&ownHistYear('e',{...byId(ENGINES,'e34')})<=1966,'560 л. с. — год узла не раньше 1988: '+ownHistYear('e',{...byId(ENGINES,'e34'),hp:560,kg:480}));
   const F=byId(ENGINES,'e67');CK(engineHp({...F},{e:'zz'})===F.hp,'мотор каталога без доводки предел не трогает');}
  // редкость: сценарий «GT40» — 3 000 суперкаров в месяц
  {const q=G=migrate(__S.read('ford-gt40-1966-05'));q.pending=[];const m=q.models.find(z=>z.name==='GT40');q.age82=0;imgTick82(q);const v=q.img82.exoV,u=rareU82(q,'exo');CK(v>30000&&u>1&&ageTerms82(m,q).some(x=>x.id==='rare82'),'GT40 — '+Math.round(v)+' в год при рынке 26 тыс.: редкость −'+u.toFixed(2));q.img82.exoV=5000;CK(rareU82(q,'exo')===0,'5 тыс. в год — редкость, потери нет');G=s;ownSync(s);}
  // тяжёлый грузовик: детали — не дешевле 58 % обычной цены
  {START1895=false;newGame('custom','it','','normal','Т',{y0:1979});const q=G,md={...rivalDesign('truck',1979),b:'b86',t:'t0',id:-1,status:'prod',launched:mi(q),made:0,vol:400,price:0};trkFix(md,q);const P=prefP('truck','it',q)*payK(md),k=matCost(md,q)/P;CK(k>=0.575&&k<1.2,'тягач 1979 года: детали — '+Math.round(k*100)+' % цены (было 36 %)');G=s;ownSync(s);}
  // до 1961 года ничего не меняется
  {START1895=false;newGame('ford','us','','normal','Т',{y0:1950});const q=G;q.pending=[];const m=q.models.find(z=>z.status==='prod');m.launched=mi(q)-240;CK(lifeU82(m,q)===0&&ageTerms82(m,q).length===0,'1950 год: правила нет');}
  // массовая модель стареет медленнее дорогой
  {const q={y:1980,m:0,age82:0,models:[]},mk=(t,b)=>({id:7,t,b,e:'e41',g:'g10',c:'c16',k:'k8',w:'w14',launched:(1970-1895)*12,status:'prod',price:5000});const a=lifeU82(mk('t3','b73'),q),b=lifeU82(mk('t2','b74'),q),c9=lifeU82(mk('t1','b70'),q);CK(a>b&&b>c9&&c9>0,'десять лет без обновлений: спортивная −'+a.toFixed(2)+', люкс −'+b.toFixed(2)+', средняя −'+c9.toFixed(2));}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);if(bad)process.exitCode=1;
}`);
