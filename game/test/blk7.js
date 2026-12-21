// 0.80, блок 7 «Гонки» в node: паспорта (1.3.1), календарь (1.3.4), хозяин за рулём (8.7, 8.26, 8.50), переезды (8.12),
// допуск и омологация, заявка на сезон «Формулы-1», стартовые (8.7), «Цзефан» и эталон грузовика Китая (8.48, п. 6–7).
//   node game/test/blk7.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;BOTS_OFF=true;
  // 1.3.1: паспорт у каждого заезда, непроведённых нет
  const L=RACES.filter(r=>!r.match&&!r.dx);
  CK(L.every(r=>pass80(r)),'у каждого заезда календаря — паспорт');
  CK(!L.some(r=>pass80(r).h0===0),'заездов, которых в истории не было, в календаре нет');
  CK(RACE_OFF80.has('board0-1921')&&RACE_OFF80.has('turbie-1914'),'дощатый трек 1921 и Ла-Тюрби 1914 убраны');
  const mm=raceByKey('mille-1955');CK(mm&&raceWhen80(mm)==='30 апреля — 1 мая 1955 года'&&mm.km===1597&&mm.m===3,'Милле Милья 1955 — 30 апреля — 1 мая, 1 597 км, апрель');
  const lm=raceByKey('lemans-1955'),h=passHTML80(lm);CK(/13,5 км/.test(h)||/13,492/.test(h)||/Circuit de la Sarthe/.test(h),'паспорт Ле-Мана 1955 — трасса и круг');
  CK(/Hawthorn/.test(h)&&/Jaguar/.test(h),'Ле-Ман 1955 — победители и машина');
  // 1.3.4: в месяце не больше трёх гонок (кроме одного тесного месяца), проходных больше двух нет
  const by={};L.filter(r=>!r.heat81).forEach(r=>{const k=r.y+'-'+r.m;(by[k]=by[k]||[]).push(r);});   // 0.81 · трассы (решение автора 14.12): заезды одного митинга «Бруклендса» — один день, одна гонка календаря
  const over=Object.entries(by).filter(([k,v])=>v.length>3);CK(over.length<=1,'больше трёх гонок — не больше одного месяца на век: '+over.map(x=>x[0]).join(','));
  CK(!Object.values(by).some(v=>v.filter(r=>!raceBig80(r)).length>2),'проходных в месяце не больше двух');
  CK(L.filter(r=>pass80(r).d).every(r=>r.m===+pass80(r).d.slice(5,7)-1||r.m0===+pass80(r).d.slice(5,7)-1),'месяц гонки — по дате паспорта (или сдвиг на соседний с пометкой)');
  // 8.7, 8.26, 8.50: хозяин за рулём
  let s=migrate(__S.read('lamborghini-1968-05'));G=s;const gp=RACES.find(r=>r.y===1968&&formulaRace(r));
  CK(ownerKind80(s)==='am'&&!meAllowed80(s,gp).ok,'Ламборгини бросил гонки в 1948 году — в Гран-при за руль нельзя (0.82, 82.37)');
  s=migrate(__S.read('tata-1961-05'));G=s;CK(!meAllowed80(s,RACES.find(r=>r.y===1961)).ok,'Тата в истории не гонялся — «Вы за рулём» нет');
  CK(!meAllowed80(s,{key:'x',match:1}).ok,'в пари — тем же правилом: Тата не гонялся, едет пилот (0.82, 82.37 п. 2)');
  s=migrate(__S.read('ford-1957-06'));G=s;CK(!meAllowed80(s,raceByKey('mille-1957')||{key:'y',y:1957,t:'road'}).ok,'«Форд» 1957: во главе Генри Форд II — в гонках не ездил (0.82, 82.37)');
  s.ownerOff80={y:1950,race:'Тест'};CK(!meAllowed80(s,{key:'x',match:1}).ok,'любитель после серьёзной аварии — и в пари нельзя');delete s.ownerOff80;
  // 8.12: переезды — не на кольцах
  CK(!railOk80(raceByKey('lemans-1955'),{closed:true})&&!railOk80(raceByKey('argp-1957'),{closed:true}),'на кольцах и автодромах переездов нет');
  CK(railOk80({key:'duel',dx:'train'},{}),'дуэль с экспрессом — как была');
  // допуск: омологация ралли
  s=migrate(__S.read('honda-1971-04'));G=s;const mc=RACES.find(r=>r.y===1971&&homolNeed80(r));
  CK(mc&&homolNeed80(mc).n===500,'ралли 1971 года — группа 4, от 500 машин');
  const md=s.models.find(m=>m.status==='prod'&&!isMoto(m));const was=md.made;md.made=10;CK(!raceCarsFor(s,mc).includes(md),'модель с 10 машинами в ралли не допущена');md.made=was;
  CK(/допуск/.test(admitHTML80(s,mc)),'на карточке ралли — строка допуска');
  // заявка на сезон «Формулы-1» с 1981 года
  s.y=1980;s.m=9;s.rdept=Math.max(1,s.rdept||0);const f1=RACES.find(r=>r.y===1981&&f1Race80(r));
  CK(f1&&raceCarsFor(s,f1).length===0,'без заявки на сезон 1981 машин в «Формуле-1» нет');
  CK(seasonJoin80(s,1981)&&seasonReg80(s,1981),'заявка на сезон 1981 принята в октябре 1980');
  s.y=1981;s.m=f1.m+1;const c0=s.cash;seasonTick80(s);CK(s.cash<c0&&s.season80[1981].miss===1,'пропуск этапа при заявке на сезон — штраф и расходы серии');
  CK(startMoney80(s,RACES.find(r=>r.y===1957&&GP_IDS.includes(r.id)))>0,'стартовые Гран-при 1957 года — известной команде');
  // 8.48, п. 6–7: «Цзефан» против ЗИС-150 — около 100 %
  s=migrate(__S.read('rao-1961-09'));G=s;const jf=s.models.find(m=>m.legend==='faw_ca10');
  CK(jf&&jf.b==='b92'&&jf.c==='c15'&&jf.w==='w11','«Цзефан» — кузов «Грузовик 4 т», рама и шины пятидесятых');
  const C=classCompare(jf,s,'cn');CK(/ЗИС-150/.test(C.ref.name)&&C.S>0.9&&C.S<1.1,'«Цзефан» против ЗИС-150 — около 100 %: '+C.ref.name+' '+C.S.toFixed(2));
  CK(!/V8|Rocket/.test(byId(ENGINES,C.ref.md.e).name),'в эталоне грузовика нет легкового V8');
  // 4.17, 8.24: мотогонки — свои гонки
  const be=mrByKey80('wc-be-1951');CK(be&&be.d==='1951-07-01'&&be.cl.map(q=>q[0]).join(',')==='500,350,sidecar','мото-Гран-при Бельгии 1951 — 1 июля, 500, 350 и коляски');
  CK(be&&be.cl[0][4]==='Geoff Duke'&&be.cl[0][5]==='Norton','Бельгия 1951, 500 см³ — Дьюк на «Нортоне»');
  CK(!raceMoto(RACES.find(x=>x.id==='begp'&&x.y===1951)||{}),'мотоциклетного класса при автомобильном Гран-при Бельгии больше нет');
  CK(mrYear80(1959).some(r=>r.k==='tt-1959'),'Турист Трофи 1959 — в календаре мотогонок');
  CK(MOTO_CH80[1951]&&MOTO_CH80[1951]['500'],'чемпионы мира 1951 года по классам');
  s=migrate(__S.read('honda-1971-04'));G=s;const mb=mrBikes80(s),mr=mrYear80(1971).find(r=>mb.some(m=>mrClassFor80(r,m)));s.cash+=1e7;
  CK(mr&&mrJoin80(s,mr.k,mb.find(m=>mrClassFor80(mr,m)).id),'Хонда 1971 заявляет мотоцикл в мотогонку своего класса');
  {const E=s.mr80[mr.k];mrRun80(s,mr);CK(E.done&&(E.pos>0||E.pos===0),'итог мотогонки посчитан');}
  // 8.7: спонсор
  CK(sponBase80(1968)===2e5&&Math.round(sponBase80(1990))===1.3e7,'суммы спонсоров по опорным точкам: 1968 — $200 тыс., 1990 — $13 млн');
  s=migrate(__S.read('honda-1971-04'));G=s;s.rdept=Math.max(1,s.rdept||0);for(let i=0;i<20;i++)s.raceLog.push({y:s.y,place:1,name:'т'});s.m=0;s.spon80=null;sponTick80(s);
  CK(s.sponOff80&&s.sponOff80.sum>0,'в январе приходит предложение спонсора');{const c0=s.cash;sponAct80(s,'ok');s.m=1;sponTick80(s);CK(s.spon80&&s.cash>c0,'подписали — деньги каждый месяц');}
  s.y=1960;s.country='fr';CK(!sponOpen80(s),'до 1968 года вне США спонсоров нет');
  // 8.7: продажа машины, отступные, частник
  CK(rcarPrice80(G,1954)>10000&&rcarPrice80(G,1971)>rcarPrice80(G,1954),'цена гоночной машины для частника — по годам (250F 1954, 917K 1971)');
  s=migrate(__S.read('honda-1971-04'));G=s;s.rdept=Math.max(1,s.rdept||0);s.rdeal80={k:'car',who:'Rob Walker Racing',price:50000,t:mi(s)};{const c0=s.cash,h0=raceHeat(s);rdealAct80(s,'ok');CK(s.cash===c0+50000&&raceHeat(s)>h0,'продали машину — деньги, а соперники быстрее');}
  {const c0=s.cash;CK(privJoin80(s)&&s.cash<c0&&s.priv80.y===s.y,'машины частнику на сезон — за деньги');}
  CK(/Сделки команды/.test(rdealCard80(s)),'в «Команде» — карточка сделок');
  // 8.8: рынок пилотов и ответ на господство
  s=migrate(__S.read('ford-1957-06'));G=s;s.m=0;s.rivDrv80={};const a0=availDrivers(s).length;rivMarket80(s);
  CK(Object.keys(s.rivDrv80).length>0&&availDrivers(s).length<a0,'в январе гоночные марки подписывают лучших пилотов — игроку они недоступны');
  {const id=Object.keys(s.rivDrv80)[0];s.cash+=1e8;s.drivers=[];CK(rivBuy80(s,id)&&s.drivers.includes(id),'пилота у соперника можно перекупить');}
  s.raceLog=[1,1,1,1,1].map(()=>({y:s.y-1,place:1,name:'т'}));s.m=0;delete s.dom80;const h0=raceHeat(s);rivMarket80(s);CK(s.dom80===s.y&&raceHeat(s)>h0,'после года побед соперники сильнее');
  // 8.7: отдел на помощнике
  s=migrate(__S.read('honda-1971-04'));G=s;s.rdept=Math.max(1,s.rdept||0);rhSet80(s,'car',true);CK(rhOn80(s,'car')&&s.tm.auto,'«Помощник» включается для авто');
  s.rdeal80={k:'car',who:'Rob Walker Racing',price:40000,t:mi(s)};s.rdeal80b=1;{rhTick80(s);CK(!s.rdeal80&&s.rsold80&&s.rsold80[s.y]>=1,'помощник сам продаёт машину частнику');}
  s.rdeal80={k:'team',who:'X',price:1e6,t:mi(s)};rhTick80(s);CK(s.rdeal80&&s.rdeal80.k==='team','продажа команды — развилка игроку, помощник её не трогает');
  // 1.3.3: Монте-Карло лет сбора — город старта
  {const mc=RACES.find(r=>r.id==='mcrally'&&r.y===1955);CK(mc&&mcConc80(mc)&&mcCities80(mc).some(c=>c[0]==='Осло'),'Монте-Карло 1955 — сбор, среди городов старта есть Осло');
   s=migrate(__S.read('ford-1957-06'));G=s;s.mc80={};s.mc80[mc.key]='Осло';CK(mcPick80(s,mc)[0]==='Осло'&&/Город старта/.test(mcSetHTML80(s,mc)),'выбранный город старта — на карточке');}
  // Р4 (решение 45): гонки по месту и по технике, решение по сериям
  {const s2=migrate(__S.read('tata-1961-05'));G=s2;const eu=RACES.filter(r=>r.y===1961&&regOf80(r.host||r.c)==='eu'&&!mkHere80(s2,r.host||r.c)&&!serJoined80(s2,1961,serOf80(r)));
   CK(eu.length>0&&eu.every(r=>!raceShown80(r,s2)),'у Таты (Индия) европейские гонки вне её серий и рынков не приходят');
   const f1=RACES.find(r=>r.y===1961&&serOf80(r)&&regOf80(r.host||r.c)==='eu');s2.ser80={1961:{}};s2.ser80[1961][serOf80(f1)]=true;s2.rdept=Math.max(1,s2.rdept||0);/* 0.82: серии ведёт гоночный отдел */CK(raceShown80(f1,s2),'решили ехать в серию — её этапы приходят');
   CK(/Серии сезона/.test(serCard80(s2)),'карточка «Серии сезона» с ценой');}
  // 8.38, п. 1–2, 4: круг пилотов
  CK([1925,1955,1965,1975,1995].every(y=>DRIVERS.filter(d=>d.from<=y&&d.to>=y).length>=20),'в любом году свободных пилотов не меньше двадцати');
  CK(DRIVERS.some(d=>d.nat==='Япония'&&d.from<=1960&&d.to>=1960),'японские пилоты есть с пятидесятых');
  {const T=DRIVERS.find(d=>d.id==='tester80');CK(T&&T.sk===0.55&&drvHireable(T,G),'заводской испытатель — всегда есть кого посадить');}
  // 8.50, п. 4: составы по годам после 1960 года
  {const T=n=>({n,mq:[n]}),has=(t,y,nm)=>teamDrivers(T(t),y,new Set()).some(d=>d.n===nm);
   CK(has('Brabham',1966,'Денни Халм')&&!has('McLaren',1966,'Денни Халм'),'1966: Халм — в Brabham, а не в McLaren');
   CK(has('Cooper',1966,'Йохен Риндт')&&!has('Brabham',1966,'Йохен Риндт'),'1966: Риндт — в Cooper');
   CK(has('BRM',1966,'Грэм Хилл')&&!has('Lotus',1966,'Грэм Хилл'),'1966: Хилл — в BRM');}
  // 8.47, п. 1: донор формульной машины — только легковая
  {const s3=migrate(__S.read('toyoda-1961-06'));G=s3;const D=formulaDonors(s3);CK(D.length>0&&D.every(m=>!milOnly(m)&&!['jeep','offroad'].includes(bodyKind(byId(BODIES,m.b)))),'Тоёда 1961: донор формульной машины — только легковые ('+D.map(m=>m.name).join(', ')+')');}
  // 8.26, п. 1: на карточке вызова — «Еду сам»
  {const s4=migrate(__S.read('tata-1961-05'));G=s4;const C={type:'race',rk:'x',mq:'Соперник'};CK(!chalSelfOk80(s4,C)&&/За руль — пилот команды/.test(chalSelfLine80(s4,C)),'вызов на гонку: Тата не гонялся — за рулём пилот команды или приглашённый (0.82, 82.37)');}
  // 1.3.3: чемпионат мира спортивных машин — этапы по паспорту, шкала своего года
  {const lm=RACES.find(r=>r.key==='lemans-1966'),lm88=RACES.find(r=>r.key==='lemans-1988'),lm56=RACES.find(r=>r.key==='lemans-1956');
   CK(champValue('wsc',lm,1)===12&&champValue('wsc',lm88,2)===45&&champsOf(1966).includes('wsc'),'чемпионат марок: Ле-Ман 1966 — 12 очков, 1988 — 45 за второе');
   CK(lm56&&!CHAMPS.wsc.has(lm56)&&champRaces('wsc',1953).length>=4,'Ле-Ман 1956 года в зачёт марок не входил, 1953 — пять этапов');
   const n=racePassNote80(lm);CK(/Макларен/.test(n)&&/201,8/.test(n),'заметка года по паспорту гонки');}
  CK(Object.keys(BOT_STR80).length>=30&&Object.values(BOT_STR80).every(x=>x.s.length===2&&BOT_STR_N80[x.w]&&x.t),'8.8: у соперников — две сильные стороны и слабая');
  {const g=G;const r=MRACES80.find(x=>x.k==='tt-1961');const P=mrProto80(g,r,r.cl[0],g.models[0],{pos:2});CK(P.startsWith('Протокол: 1. Mike Hailwood')&&P.includes(' · 2. ')&&P.includes('вы'),'протокол мотогонки: марки этапа по паспорту, ваш мотоцикл — на своём месте (8.24 п. 2)');}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));
}`);
