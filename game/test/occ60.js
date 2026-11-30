// 0.60, этап 7, часть 2: оккупация и режимы (11i-occ60.js). node game/test/occ60.js
require('./harness.js')(`
Math.random=(()=>{let a=43;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++;};
function setup(c,y,m,cap,kind){newGame('custom',c,'Т','normal');G.y=y;G.m=m;G.cash=5e6;G.cap=cap;G.plantVal=cap*capUnitCost(G);G.workers=cap*30;G.staffAuto=true;G.dealers[c]=Math.round(dealerNeed(c,G)*0.8);
  const d=autoDesign(kind||'middle',G),md=G.models[0];Object.assign(md,d,{id:1,status:'prod',launched:mi(G)-6,stock:0,made:0,vol:0});md.price=Math.round(refPrice(md,G)/10)*10;md.plan='auto';G.pending=[];G.w2seen={};G.occSeen={};return md;}
const keys=ev=>ev&&ev.choices?ev.choices.map(c=>c[1]):[];
const find=re=>G.pending.find(e=>re.test(e.title));
const run=(y,m)=>{G.y=y;G.m=m;w2Check(G);occCheck(G);};
// --- Чехия, 15 марта 1939 года
{setup('cz',1939,2,500);run(1939,2);const ev=find(/Протекторат/);const K=keys(ev);
  ok(ev&&K.includes('occ:all')&&K.includes('occ:half')&&K.includes('occ:go:uk'),'Чехия, март 1939: «Протекторат» — работать, тянуть время или уехать ('+K.join(' ')+')');
  G.pending=[ev];resolve('occ:half');ok(G.w2sh===0.5&&w2Share(G)===0.5,'тянуть время — оккупантам половина цехов');
  G.pending=[];step();ok(G.last.milCap>0&&G.last.mil>0&&/Заказы оккупантов · немецкая армия/.test(w2CapHTML(G)),'немецкие заказы — по издержкам, в «Мощностях» — «Заказы оккупантов»');}
{setup('cz',1939,2,500);G.dealers.cz=10;run(1939,2);const c0=G.cash;G.pending=[find(/Протекторат/)];resolve('occ:go:uk');
  ok(G.country==='uk'&&G.cap===125&&G.dealers.cz===0&&Math.abs(G.cash-c0*0.6)<2&&G.emig&&G.emig.from==='cz','уехать в Британию: страна — Британия, четверть завода, дилеры дома потеряны, 60% кассы');
  G.y=1939;G.m=8;G.pending=[];w2Check(G);ok(find(/^Война$/),'в Британии уехавший получает газету о войне 1939 года');}
// --- Франция: оккупация, освобождение, суд
{setup('fr',1940,6,600);G.w2seen={fr:{p0:1,e0:1}};run(1940,6);const ev=find(/Оккупация/);ok(ev&&/Буланже/.test(ev.text)&&keys(ev).includes('occ:go:us'),'Франция, июль 1940: «Оккупация» — с выбором и честным рассказом о Citroën');
  G.pending=[ev];resolve('occ:all');for(let i=0;i<6;i++){G.pending=[];step();}
  ok(G.occMon===6&&G.occFull===6&&G.occProf>0,'полгода всем заводом на оккупантов: заработок '+money(G.occProf));
  const P=G.occProf,c0=G.cash;G.y=1944;G.m=8;G.pending=[];w2Check(G);ok(find(/Конец военных/)&&G.w2sh===0,'25 августа 1944: Париж освобождён, немецкие заказы кончились');
  G.y=1944;G.m=9;G.pending=[];occCheck(G);ok(find(/Конфискация/)&&Math.abs((c0-G.cash)-P)<1,'ордонанс 18 октября 1944: заработок на заказах врага конфискован ('+money(P)+')');
  // приёмка 30.11, решение автора: конца партии нет — секвестр по образцу Berliet, игрок остаётся управляющим
  G.y=1945;G.m=0;G.pending=[];occCheck(G);const sq=find(/под секвестром/);
  ok(!G.over&&G.seq&&sq&&/Berliet/.test(sq.text)&&/70 % прибыли/.test(sq.text)&&/управляющим/.test(sq.text),'январь 1945: весь завод на оккупантов — секвестр, как у Berliet; партия продолжается, игрок — управляющий');
  ok(Math.abs(seqShare(G)-0.7)<1e-9&&Math.abs(seqShare({y:1946,partners:[]})-0.5)<1e-9&&Math.abs(seqShare({y:1947,partners:[{sh:0.4}]})-0.3)<1e-9,'работникам идут дивиденды на долю владельца: 70 % прибыли в 1945 году, 50 % с 1946-го; доля совладельцев — не в счёт');
  ok(/война/.test(dealBlock(G,'fr',COMPS.fr.findIndex(cp=>cp.n==='Peugeot'))||''),'в январе 1945 года сделки закрыты войной');G.y=1948;G.m=0;
  ok(/секвестр/.test(dealBlock(G,'fr',COMPS.fr.findIndex(cp=>cp.n==='Peugeot'))||''),'1948 год: под секвестром марки не купить и не продать');
  {G.pending=[];G.cash=5e6;let paid=0,got=0,strikes=0;const rnd=Math.random;Math.random=()=>0.0001;
    for(let i=0;i<8;i++){G.pending=G.pending.filter(e=>{if(/забастовк/i.test(e.title||''))strikes++;return false;});step();const L=G.last||{};if(L.seqSh>0){got++;paid+=L.seqSh;if(Math.abs(L.seqSh-Math.round((L.profit+L.seqSh)*seqShare(G)))>2)got=-99;}}
    Math.random=rnd;ok(strikes===0,'под секвестром забастовок нет');
    ok(got>=0&&Math.abs((G.seq.paid||0)-paid)<1,'каждый прибыльный месяц дивиденды владельца уходят работникам ('+got+' мес., '+money(paid)+')');}
  G.y=1949;G.m=11;G.pending=[];occCheck(G);const bk=find(/возвращена владельцу/);
  ok(!G.seq&&G.seqDone&&bk&&/Berliet/.test(bk.deck)&&!/секвестр/.test(dealBlock(G,'fr',COMPS.fr.findIndex(cp=>cp.n==='Peugeot'))||''),'декабрь 1949: секвестр снят, фирма возвращена; сделки снова открыты');
  G.pending=[];step();ok(!((G.last||{}).seqSh>0),'после 1949 года прибыль снова остаётся в деле');}
{setup('fr',1940,6,600);G.w2seen={fr:{p0:1,e0:1}};run(1940,6);G.pending=[find(/Оккупация/)];resolve('occ:half');for(let i=0;i<6;i++){G.pending=[];step();}
  G.y=1944;G.m=9;G.pending=[];occCheck(G);G.y=1945;G.m=0;G.pending=[];occCheck(G);ok(!G.over&&G.occConf>0,'вполсилы: заработок конфискован, но завод остался вашим');}
{setup('fr',1950,0,600);run(1950,0);G.y=1944;ok(!G.pending.length,'старт в 1950 году: газеты об оккупации нет');}
// --- Италия: оккупация 1943 года, депортация, комиссия по чистке
{setup('it',1943,8,600);G.w2seen={it:{p0:1}};run(1943,8);const ev=find(/Перемирие и оккупация/);ok(ev&&keys(ev).includes('occ:half'),'Италия, сентябрь 1943: перемирие и оккупация — с выбором');
  G.pending=[ev];resolve('occ:half');G.pending=[];run(1943,10);ok(find(/Забастовка на Fiat/)&&/не меняет ни людей, ни денег/.test(find(/Забастовка/).text),'ноябрь 1943: забастовка и депортация рабочих — честно и без выгоды');
  G.occMon=10;G.occFull=0;G.occUse=0.5;const r0=G.rep;G.pending=[];run(1945,5);ok(find(/Комиссия по чистке/)&&G.rep===Math.min(100,r0+5),'лето 1945: комиссия по чистке — тянул время, известность растёт');}
// --- Чехословакия: национализация 1945 и 1948 годов
{setup('cz',1945,9,600);G.workers=800;G.w2seen={cz:{p0:1,e0:1}};G.occSeen={ocz:1};run(1945,9);const ev=find(/Декрет о национализации/);
  ok(ev&&keys(ev).includes('occ:nat')&&keys(ev).includes('occ:ngo:uk'),'24 октября 1945: больше 500 работников — остаться директором или уехать');
  G.pending=[ev];resolve('occ:nat');ok(G.soviet&&G.soviet.c==='cz'&&G.loan===0,'остаться — национальное предприятие, вы директор');
  G.pending=[];run(1948,3);ok(!find(/Февраль 1948/),'национализированному — газеты 1948 года нет');}
{setup('cz',1945,9,300);G.workers=300;G.w2seen={cz:{p0:1,e0:1}};G.occSeen={ocz:1};run(1945,9);const ev=find(/Декрет/);ok(ev&&!keys(ev).includes('occ:nat'),'300 работников: декрет 1945 года завод не тронул');
  G.pending=[];run(1948,3);const e2=find(/Февраль 1948/);ok(e2&&keys(e2).includes('occ:nat'),'апрель 1948: закон о национализации всех от 50 человек');
  G.pending=[e2];resolve('occ:ngo:us');ok(G.country==='us'&&!G.soviet,'уехать в Америку');}
// --- советская зона: Хорьх и Опель
{setup('de',1945,6,1000);G.pioneer='horch';G.w2seen={de:{p0:1,e0:1}};run(1945,6);const ev=find(/Демонтаж и экспроприация/);
  ok(ev&&G.cap===100&&keys(ev).includes('occ:ngo:de'),'Хорьх, июль 1945: демонтаж — осталась десятая часть цехов, выбор «на запад»');
  G.pending=[ev];resolve('occ:ngo:de');ok(G.country==='de'&&G.emig&&G.emig.to==='de'&&G.cap===100&&find(/на западе/),'на запад: своя страна, склад запчастей, как Auto Union в Ингольштадте');}
{setup('de',1945,6,1000);G.pioneer='opel';G.w2seen={de:{p0:1,e0:1}};run(1945,6);ok(find(/Бранденбурге/)&&G.cap===800,'Опель, июль 1945: грузовой завод в Бранденбурге демонтирован — минус пятая часть');}
// --- Германия: принудительный труд
{setup('de',1942,2,1000);G.w2seen={de:{p0:1}};const w0=G.workers,c0=G.cash;run(1942,2);const ev=find(/Принудительный труд/);
  ok(ev&&!ev.choices.some(c=>c[1]!=='ok')&&/не даёт ни рабочих, ни денег/.test(ev.text)&&/63 610/.test(ev.text)&&G.workers===w0&&G.cash===c0,'март 1942: принудительный труд — газета без выбора и без выгоды');}
// --- Япония: закон 1936 года
{const md=setup('jp',1936,6,600);G.w2seen={jp:{}};run(1936,6);const ev=find(/Закон об автомобильной/);ok(ev&&keys(ev)[0]==='jp:lic','Япония, июль 1936: закон — лицензия для тех, кто делает больше 3000 машин в год');
  G.pending=[];md.plan=500;step();ok(md.lastMade<=250,'без лицензии больших машин — не больше 250 в месяц ('+md.lastMade+')');
  G.pending=[ev];resolve('jp:lic');ok(G.jpLic===1,'завод на 600 мест — лицензию дали');G.pending=[];step();ok(md.lastMade>250,'с лицензией — сколько нужно ('+md.lastMade+')');}
{const md=setup('jp',1936,7,600,'people');const e=byId(ENGINES,md.e);ok(true,'малолитражка: мотор '+e.hp+' л.с.');if(e.hp<=16){md.plan=500;G.occSeen={jpl:1};G.pending=[];step();ok(md.lastMade>250,'мотор до 750 см³ закон не ограничивает');}}
// приёмка 30.11: при отъезде склад сокращается и стройка склада отменяется (строку съедал комментарий)
{BOTS_OFF=true;newGame('custom','fr','','normal','Т',{y0:1930});const s=G;s.y=1940;s.m=5;s.wh=100;s.whBuild=[{m:3,n:50}];s.cap=40;s.cash=1e6;occEmigrate(s,'uk',1);
  ok(s.country==='uk'&&s.wh===30&&Array.isArray(s.whBuild)&&s.whBuild.length===0&&s.cap===10,'отъезд из-под оккупации: с собой четверть цехов и треть склада, стройка склада отменена (склад '+s.wh+', цех '+s.cap+')');}
console.log(fails?'ОШИБОК: '+fails:'всё в порядке');if(fails)process.exitCode=1;
`);
