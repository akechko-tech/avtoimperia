// 0.60, этап 7, часть 1: военная экономика 1937–1953 (11h-war60.js, налоги — 13b-economy.js). node game/test/war60.js
require('./harness.js')(`
Math.random=(()=>{let a=41;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++;};
function setup(c,y,m,cap,kind){newGame('custom',c,'Т','normal');G.y=y;G.m=m;G.cash=5e7;G.cap=cap;G.plantVal=cap*capUnitCost(G);G.workers=cap*30;G.staffAuto=true;G.dealers[c]=Math.round(dealerNeed(c,G)*0.8);
  const d=autoDesign(kind||'middle',G),md=G.models[0];Object.assign(md,d,{id:1,status:'prod',launched:mi(G)-6,stock:0,made:0,vol:0});md.price=Math.round(refPrice(md,G)/10)*10;md.plan='auto';G.pending=[];G.w2seen={};return md;}
function addTruck(){const d=autoDesign('truck',G),md=Object.assign({},G.models[0],d,{id:2,name:'Грузовик',status:'prod',launched:mi(G)-6,stock:0,made:0,vol:0});md.price=Math.round(refPrice(md,G)/10)*10;md.plan='auto';G.models.push(md);return md;}
const keys=ev=>ev?ev.choices.map(c=>c[1]):[];
const find=re=>G.pending.find(e=>re.test(e.title));
// --- США: оборона 1940 года — не больше половины цехов; война — весь завод; отказ возможен
{setup('us',1940,11,2000);w2Check(G);const ev=find(/Арсенал/);ok(ev&&keys(ev).join()==='w2:sh:0.5,w2:sh:0.25,w2:sh:0','США, декабрь 1940: «Арсенал демократии» — половина, четверть или отказ ('+keys(ev).join(' ')+')');
  G.pending=[];resolve('w2:sh:0.5');G.w2sh=0.5;G.military=true;step();const L=G.last;
  ok(L.milCap>=Math.floor(capEff(G)*0.5)*0.8&&L.milCap<=capEff(G)*0.5+1,'половина цехов на армии: '+fmtN(L.milCap)+' из '+fmtN(Math.round(capEff(G))));
  const cost=L.milMat+L.wage*(L.milH/L.hrsUsed)+L.ovh*(L.milCap/L.capUsed);
  ok(L.mil>cost*1.06&&L.mil<cost*1.08,'оплата по издержкам: '+money(L.mil)+' при издержках '+money(cost)+' — вознаграждение '+Math.round((L.mil/cost-1)*1000)/10+'%');
  ok(L.milFee>0&&/Военные заказы/.test(w2CapHTML(G))&&/7%/.test(w2CapHTML(G)),'на «Заводе» — доля военных заказов и как платят');}
{setup('us',1941,11,2000);G.w2seen={[G.country]:{p0:1,e0:1}};G.w2sh=0.5;w2Check(G);const ev=find(/Пёрл/);ok(ev&&keys(ev)[0]==='w2:sh:1','декабрь 1941: Пёрл-Харбор — можно отдать весь завод');}
// --- США: с февраля 1942 года легковые запрещены, грузовики можно
{const md=setup('us',1942,1,2000);const tr=addTruck();G.w2seen={[G.country]:{p0:1,e0:1,p1:1}};G.w2sh=0;w2Check(G);const ev=find(/запрещены/);ok(ev&&keys(ev).includes('w2:sh:1'),'февраль 1942: газета о запрете и предложение отдать армии все цеха');
  G.pending=[];step();ok(md.lastMade===0&&tr.lastMade>0,'легковых не делают ('+md.lastMade+'), грузовики — '+tr.lastMade);}
// --- конец войны: контракты расторгнуты, три месяца перестройки
{setup('us',1945,8,2000);G.w2seen={[G.country]:{p0:1,e0:1,p1:1,ban:1,banEnd:1}};G.w2sh=1;G.military=true;const c0=capEff(G);w2Check(G);
  ok(G.w2sh===0&&!G.military&&find(/Конец военных/),'сентябрь 1945: заказы сняты, газета «Конец военных заказов»');
  ok(Math.abs(capEff(G)/c0-0.6)<0.01,'перестройка на мирный выпуск: мощность 60% ('+fmtN(Math.round(capEff(G)))+' из '+fmtN(Math.round(c0))+')');
  G.m=11;G.y=1945;ok(capEff(G)/c0>0.99,'через три месяца — полная мощность');}
// --- поздний старт: прошедшие войны без газет
{setup('us',1955,0,500);w2Check(G);ok(!G.pending.length&&G.w2seen.us.p0&&G.w2seen.us.e2,'старт в 1955 году: о войнах 1940–1953 газет нет');}
// --- Германия: отказаться нельзя; Британия и Швеция — можно
{setup('de',1939,8,800);w2Check(G);const ev=find(/^Война$/);ok(ev&&!keys(ev).includes('w2:sh:0')&&/Отказаться нельзя/.test(ev.text),'Германия, сентябрь 1939: отказа нет — только «всё» или «половина»');}
{setup('se',1939,8,400);w2Check(G);const ev=find(/Готовность/);ok(ev&&keys(ev).includes('w2:sh:0'),'Швеция, сентябрь 1939: «Готовность» — армия заказывает, отказ возможен');
  G.pending=[];G.w2sh=1;G.military=true;step();ok(!isWar(G.y,G.m,'se')&&G.last.milCap>0&&G.last.mil>0,'нейтральная Швеция без войны — а армейские заказы идут: '+money(G.last.mil));}
// --- Британия: Блиц, рассредоточение, Ковентри
{setup('uk',1940,8,1000);G.w2seen={[G.country]:{p0:1}};G.w2sh=1;w2Check(G);const ev=find(/Блиц/);ok(ev&&keys(ev)[0]==='w2:disp','сентябрь 1940: Блиц — можно рассредоточить цеха');
  const pv=G.plantVal,c0=G.cash;G.pending=[ev];resolve('w2:disp');ok(G.w2disp===1&&Math.abs((c0-G.cash)-pv*0.03)<200,'рассредоточение — 3% стоимости завода');
  const k0=capEff(G);G.w2disp=0;const k1=capEff(G);G.w2disp=1;ok(Math.abs(k0/k1-0.9)<0.01,'рассредоточенный завод — минус 10% мощности');
  G.m=10;w2Check(G);const r=find(/Ковентри/);ok(r&&G.cap===800&&keys(r)[0]==='w2:fix','14 ноября 1940: налёт на Ковентри — рассредоточенный завод потерял 20% (было 1000, стало '+G.cap+')');
  const b0=(G.capBuild||[]).length;G.pending=[r];resolve('w2:fix');ok((G.capBuild||[]).length===b0+1&&G.capBuild[G.capBuild.length-1].units===200,'восстановление: 200 мест за полгода');}
{setup('uk',1940,10,1000);G.w2seen={[G.country]:{p0:1,warn:1}};w2Check(G);ok(G.cap===600,'без рассредоточения Ковентри забирает 40% цехов (стало '+G.cap+')');}
// --- налоги на сверхприбыль
{setup('uk',1940,5,1000);G.pyr={1935:[12*20000,12],1936:[12*30000,12],1937:[12*50000,12]};const W=WAR_TAX2.uk[0],nm=warTaxNorm(G,W);
  ok(Math.abs(nm-Math.max(40000,(G.plantVal+stockValue(G)+Math.max(0,G.cash))*0.06/12,1500*cpi(G)))<1,'Британия: норма — лучшая из довоенных (1935, 1936, 1935–36, 1936–37), здесь '+money(nm));
  const r={profit:nm+100000,tax:0};const t=warTax(G,r);ok(Math.abs(t-80000)<1,'Британия, 1940: 100% сверхприбыли, пятую часть вернут — 80%: '+money(t)+' с '+money(100000));}
{setup('us',1943,5,1000);G.pyr={1936:[0,12],1937:[0,12],1938:[0,12],1939:[0,12]};G.cash=0;G.plantVal=0;const r={profit:1e6,tax:1e6*taxRate(1943)};const t=warTax(G,r);
  ok(Math.abs(t+r.tax-0.8e6)<1,'США, 1943: 95% минус возврат — но все налоги вместе не больше 80% прибыли ('+money(t+r.tax)+' с '+money(1e6)+')');}
{setup('us',1950,8,1000);G.pyr={1946:[12*1e5,12],1947:[12*1e5,12],1948:[12*1e5,12],1949:[12*1e5,12]};const W=warTaxList(G).find(x=>x.key==='3'),nm=warTaxNorm(G,W);
  ok(Math.abs(nm-Math.max(85000,(G.plantVal+stockValue(G)+Math.max(0,G.cash))*0.08/12,1500*cpi(G)))<1,'Корея: норма — 85% средней за 1946–1949 годы');
  const r={profit:nm+1e5,tax:0};G.wtaxDue=0;warTax(G,r);ok(G.wtaxDue>0&&Math.abs(r.wtaxAcc-30000)<1,'закон подписан в январе 1951-го — до него налог копится: 30% сверхприбыли');}
// --- Германия после войны: потолок, денежная реформа
{const md=setup('de',1937,0,1000);G.w2pre=[36*300,36];G.y=1946;G.m=3;G.w2seen={[G.country]:{p0:1,e0:1}};md.plan=900;G.pending=[];step();
  ok(md.lastMade<=Math.round(300*40/245)+1&&md.lastMade>0,'Германия, апрель 1946: легковых — не больше шестой части довоенного ('+md.lastMade+' при довоенных 300 в месяц)');
  G.y=1947;G.m=8;G.pending=[];step();ok(md.lastMade<=Math.round(300*160/245)+1&&md.lastMade>Math.round(300*40/245)+1,'сентябрь 1947: потолок поднят до двух третей ('+md.lastMade+')');
  G.y=1949;G.m=4;G.pending=[];step();ok(md.lastMade>Math.round(300*160/245)+1,'май 1949: потолка нет ('+md.lastMade+')');}
{setup('de',1948,5,1000);G.w2seen={[G.country]:{p0:1,e0:1,loi:1,loi2:1,bdl:1}};G.cash=1e6;G.loan=5e5;G.workers=1000;w2Check(G);
  ok(G.cash===Math.round(1e6*0.065)+18000&&G.loan===5e4&&find(/Денежная реформа/),'20 июня 1948: касса 100 к 6,5 и по 60 марок на работника, долг 10 к 1 ('+money(G.cash)+', долг '+money(G.loan)+')');}
{setup('de',1948,2,1000);G.w2seen={[G.country]:{p0:1,e0:1,loi:1,loi2:1}};G.cash=2e6;w2Check(G);const ev=find(/Банк немецких/);G.pending=[ev];resolve('w2:dm');
  ok(ev&&G.w2mat===1.6e6&&G.cash===4e5,'март 1948: слух о реформе — 80% кассы в сталь и детали ('+money(G.w2mat)+')');
  G.y=1948;G.m=6;G.pending=[];G.lossOk={};G.models.forEach(m=>{G.lossOk[m.id+':de']=1;});/* 0.80 (8.43): у машины этой проверки цена втрое ниже цены деталей — автоплан её не делал бы; здесь важен запас материалов, а не цена */step();const L=G.last;ok(L.w2mat>0&&Math.abs(G.w2mat-(1.6e6-L.w2mat))<1,'запас идёт в дело: в этом месяце покрыл '+money(L.w2mat)+' материалов, осталось '+money(G.w2mat));}
// --- Япония: легковые с 1939 года запрещены, квоты штаба союзников, заказы армии США в Корейскую войну
{setup('jp',1937,6,600);w2Check(G);const ev=find(/Война в Китае/);ok(ev&&keys(ev).join()==='w2:sh:0.25','Япония, июль 1937: армия забирает четверть цехов, грузовики покупает на рынке');}
{setup('jp',1941,11,600);G.w2seen={[G.country]:{p0:1,e0:1,ban:1}};G.w2sh=0.25;w2Check(G);const ev=find(/Тихом океане/);ok(ev&&keys(ev)[0]==='w2:sh:1'&&!find(/Конец военных/),'декабрь 1941: война на Тихом океане — весь завод, без газеты о конце заказов между войнами');}
{const md=setup('jp',1939,2,600);const tr=addTruck();G.w2seen={[G.country]:{p0:1}};G.w2sh=0.25;G.pending=[];step();ok(md.lastMade===0&&tr.lastMade>0,'Япония, 1939: легковых для частных покупателей не делают, грузовики — '+tr.lastMade);}
{const md=setup('jp',1946,0,3000,'truck');md.plan=2000;G.w2seen={[G.country]:{p0:1,e0:1,p1:1,e1:1,ban:1,ghq:1}};G.pending=[];step();ok(md.lastMade>0&&md.lastMade<=500,'1946: штаб союзников — треть квоты, не больше 500 грузовиков в месяц ('+md.lastMade+')');}
{const md=setup('jp',1950,6,800,'truck');G.w2seen={[G.country]:{p0:1,e0:1,p1:1,e1:1,ban:1,banEnd:1,ghq:1,ghq3:1}};w2Check(G);const o=(G.orders||[]).find(o=>o.id==='w2-kr1');
  ok(o&&o.n===1000&&o.md===md.id&&o.who==='Армия США'&&find(/Заказ армии США/),'10 июля 1950: армия США заказывает тысячу грузовиков');}
// --- своей армии нет — армия технику не покупает
{setup('fr',1942,5,500);const P=jobOwnPool('mtank','fr',G);G.y=1939;G.m=10;const P0=jobOwnPool('mtank','fr',G);
  ok(P===0&&P0>0,'Франция: в 1939 году армия покупает танки ('+P0.toFixed(1)+' в месяц), в оккупированной в 1942-м — нет');
  ok(armyGone('de',1950,0)&&!armyGone('de',1956,0)&&armyGone('jp',1948,0)&&!armyGone('jp',1951,0)&&armyGone('cz',1942,0)&&!armyGone('us',1943,0),'Германия до бундесвера (1955), Япония до 1950 года, протекторат 1939–1945 — без армии');}
// --- часть 3: армейская техника в войну — по выпуску страны
{setup('uk',1943,3,500);const p=jobOwnPool('mtank','uk',G),e=tabAt(ARMY_BUY.mtank,tNow(G))/1000*2500/12*55;ok(Math.abs(p-e)<0.01*e,'Британия, 1943: средних танков армия берёт ×55 к миру ('+(p*12).toFixed(0)+' в год; было ×300)');
  ok(armyWarK('mtank','us')===87&&armyWarK('jeep','us')===40&&armyWarK('mtank','fr')===60&&armyWarK('staff','us')===ARMY_WAR.staff,'множители по стране: США — танки ×87, джипы ×40; без своих чисел — ×60; прочие виды как были');}
{setup('us',1940,10,800,'truck');const md=G.models[0],jb=BODIES.find(b=>bodyKind(b)==='jeep');md.b=jb.id;Object.assign(md,JSON.parse(JSON.stringify(rivalRef(md,1940).md)),{id:1,status:'prod',name:'Разведчик'});const T=TRIALS.find(t=>t.id==='us-jeep');
  ok(T&&T.y0===1940&&T.rv.includes('Willys-Overland')&&trModels(G,'jeep').length===1,'конкурс разведывательной машины 1940 года: Bantam, Willys, Ford и вездеход игрока');
  let won=0,cert=0;for(let i=0;i<12;i++){G.pending=[];G.orders=[];delete md.cert;trialRun(G,T,{md:md.id});if(G.orders.length)won++;if(trCertS(md,'us','mil',G))cert++;}
  ok(cert>0&&won>0,'призёр получает приёмку армии и заказ ('+cert+' приёмок и '+won+' заказов из 12 конкурсов)');}
{setup('se',1941,5,500);G.pyr={1936:[12*20000,12],1937:[12*20000,12],1938:[12*20000,12]};const W=warTaxList(G).find(x=>x.key==='2'),nm=warTaxNorm(G,W);
  const r={profit:nm+100000,tax:0};G.wtaxDue=0;const t=warTax(G,r);ok(W&&Math.abs(t-Math.min(100000,nm*1.5)*0.3-Math.max(0,100000-nm*1.5)*0.5)<1,'Швеция, 1941: налог на военную конъюнктуру — 30–50% прироста ('+money(t)+' со '+money(100000)+')');}
// --- Первая мировая — по-прежнему 40% по контракту
{setup('us',1918,0,60000);G.workers=60000*40;G.military=true;G.pending=[];step();ok(w2Share(G)===null&&G.last.milCap>=Math.floor(capEff(G)*0.4)*0.9&&G.last.milCap<=capEff(G)*0.4+1,'1918: правило Первой мировой не тронуто — 40% мощности');}
console.log(fails?'ОШИБОК: '+fails:'всё в порядке');
`);
