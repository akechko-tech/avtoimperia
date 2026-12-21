// 0.81 · трассы, 81.Т15–81.Т20: серии по истории, приглашения, регистрация и взнос. node test/series81.js
require('./harness.js')(`
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
// 0.82: серии ведёт гоночный отдел, в NASCAR — закрытый американский автомобиль не старше восьми лет
const s82car=s=>{s.rdept=6;s.models.forEach(m=>{m.status='prod';m.b='b33';m.t='t1';m.launched=(1961-1895)*12;});};
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};
// данные
{const n=SER81_R.length,ids=Object.keys(SER81_DEF);ok(n>5000&&ids.includes('nascar')&&ids.includes('wrc')&&ids.includes('etrc')&&ids.includes('transam'),'серии: '+ids.length+', этапов '+n);
  const w=ser81Rounds('wrc',1980);ok(w.length>=8&&w.every(r=>!/Monte|Safari/.test(r[4])),'ралли 1980: '+w.length+' этапов без Монте-Карло и «Сафари» (они — гонки игры)');
  const nc=ser81Rounds('nascar',1964);ok(nc.length>=55,'NASCAR 1964 (календарный год): '+nc.length+' гонок');
  // 81.Т21 (слово автора 15.12): этапов с условной датой и трассой нет, дистанций «по умолчанию» нет
  ok(SER81_R.every(r=>!r[12]),'ни одного этапа «по обычной трассе серии с условной датой»');
  ok(SER81_R.every((r,i)=>{const rc=ser81Race(r,i);return rc.km===r[9]||rc.kmLaps81;}),'дистанция этапа — по источнику (или круги × круг настоящей карты), не 250/500 км');
  ok(!ser81Rounds('n_btcc',1979).some(r=>/Knockhill/.test(r[5])),'BTCC 1979: Ноккхилла в календаре нет (как в истории)');
  {const L=ser81Rounds('n_btcc',1979).map(r=>[r,SER81_R.indexOf(r)]),P=L.filter(([r,i])=>ser81Play(r,i));ok(P.length>=8&&P.every(([r,i])=>ser81Map(r,i)&&ser81Race(r,i).km>0),'BTCC 1979: '+P.length+' из '+L.length+' этапов — на настоящих картах (Оултон-Парк, Тракстон, Донингтон, Сильверстоун…) с дистанцией по источнику');}}
// приглашения 81.Т19: без машины класса — нет; без присутствия — нет
{newGame('ford','us','T','normal');const s=G;s.y=1962;s.m=4;
  const rc=RACES.find(r=>r.y===1962&&(r.host||r.c)==='it'&&r.t==='circuit'&&!r.match);
  ok(rc&&!raceShown80(rc,s),'Форд 1962: гонки в Италии без присутствия там не приходят ('+(rc?rc.name:'нет гонки')+')');
  const L0=(s.models||[]).filter(m=>m.status==='prod');ok(true,'моделей в выпуске: '+L0.length);
  const own=RACES.find(r=>r.y===1962&&(r.host||r.c)==='us'&&!r.match&&!raceCarsFor(s,r).length);
  if(own)ok(!raceEligible(own,s)&&/Нет машины/.test(raceStatus(own,s)[0]),'своя страна, но нет машины по правилам — приглашения нет, в карточке — почему ('+own.name+': '+raceStatus(own,s)[0]+')');}
// запись 81.Т20: NASCAR 1963 у американской марки с легковой машиной
{newGame('ford','us','T','normal');const s=G;s.y=1962;s.m=9;s.cash=1e7;s82car(s);
  const av=ser81Avail(s,1963);ok(av.includes('nascar')&&av.includes('transam')===false,'запись открыта: NASCAR 1963 есть, Trans-Am 1963 нет (серия с 1966 года) — '+av.join(','));
  const n0=RACES.length,c0=s.cash,F=ser81Fee(s,'nascar',1963);const msg=ser81Do(s,'nascar',1963);
  ok(!msg&&s.cash===c0-F.fee&&ser81Reg(s,'nascar',1963),'записались: взнос '+F.fee+' списан ('+F.txt+')');
  const L=RACES.filter(r=>r.ser81==='nascar'&&r.y===1963);ok(RACES.length-n0===L.length&&L.length===ser81PlayN('nascar',1963)&&L.every(r=>r.km>0&&realIdOf(Object.assign({},r))!==undefined),'этапы NASCAR 1963 в календаре фирмы — только с настоящей картой и дистанцией: '+L.length+' из '+ser81Rounds('nascar',1963).length);
  ok(L.every(r=>serJoined80(s,1963,'nascar')&&raceShown80(r,s)),'этапы приходят (фирма записана)');
  const r1=L[0];if(r1)ok(raceCarsFor(s,r1).every(m=>!byId(BODIES,m.b).truck),'на этап NASCAR — только легковые');
  ok(ser81Do(s,'nascar',1963)==='Уже записаны','повторная запись не берёт денег');
  s.y=1963;s.m=3;ok(ser81Do(s,'transam',1966)==='Запись закрыта','запись не в срок — закрыта');}
// «Формула-1» с 1981 года — только по записи; до 1981 — заявка на каждый Гран-при
{newGame('renault','fr','T','normal');const s=G;ok(serJoined80(s,1985,'wc')===false&&ser81Need('wc',1985)&&!ser81Need('wc',1975),'«Формула-1»: с 1981 года — запись на сезон, до того — нет');
  s.y=1988;s.m=9;s.cash=1e8;const F=ser81Fee(s,'wc',1989);ok(F.fee===50000&&!F.est,'взнос новой команды 1989 — $50 000 по источнику');}
// грузовики 81.Т15: на этап ETRC — только грузовик; соперники — на грузовиках, не быстрее 160 км/ч
{newGame('renault','fr','T','normal');const s=G;s.y=1988;s.m=10;s.cash=1e8;
  const r=ser81Rounds('etrc',1989);ok(r.length>=6,'ETRC 1989: '+r.length+' этапов');
  const rc=ser81Race(r[0],SER81_BY['etrc|1989'][0]);const F=raceField(rc,s,1,[]);
  ok(F.length&&F.every(e=>!e.md||byId(BODIES,e.md.b).truck),'соперники на этапе грузовиков — грузовики');}
// сезоны с условными датами подписаны
{const r=ser81Rounds('n_btcc',1970);ok(r.length>=8&&r.every(x=>!x[12]),'BTCC 1970: '+r.length+' этапов по календарю сезона (Википедия)');
  const r2=ser81Rounds('n_btcc',1995);ok(r2.length>=12&&r2.every(x=>!x[12]),'BTCC 1995: '+r2.length+' этапов по источнику');}
// живой ход: год с записью в NASCAR проходит помесячно без ошибок; этапы считаются в зачёт серии
{newGame('ford','us','T','normal');const s=G;s.y=1962;s.m=9;s.cash=1e8;s82car(s);ser81Do(s,'nascar',1963);
  let err=null;try{for(let i=0;i<15;i++){G.pending=[];step();}}catch(e){err=e;}ok(!err,'15 месяцев хода с этапами NASCAR — без ошибок'+(err?': '+err.message:''));
  const done=RACES.filter(r=>r.ser81==='nascar'&&r.y===1963&&G.cres&&G.cres[r.key]).length;ok(done===RACES.filter(r=>r.ser81==='nascar'&&r.y===1963).length,'этапы 1963 года с настоящей трассой прошли в мире: '+done);
  const tb=champTable(G,'nascar',1963);ok(tb.length>0,'зачёт NASCAR 1963 считается: '+tb.slice(0,3).map(r=>r.n+' '+r.pts).join(', '));}
// заезд этапа идёт как гонка игры
{newGame('ford','us','T','normal');const s=G;s.y=1963;s.m=1;s.cash=1e8;s82car(s);s.y=1962;s.m=9;ser81Do(s,'nascar',1963);s.y=1963;
  const rc=RACES.find(r=>r.ser81==='nascar'&&r.y===1963&&r.t==='oval');const md=s.models[0];let err=null;
  try{startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'hard',gear:0}]});for(let f=0;f<600;f++)raceTick(1/30);}catch(e){err=e;}
  ok(!err&&R&&R.trk&&R.trk.cfg.oval,'этап NASCAR — заезд на овале ('+(rc?rc.name:'')+')'+(err?': '+err.message:''));R=null;}
console.log(fails?'FAILED '+fails:'ok');
`);
