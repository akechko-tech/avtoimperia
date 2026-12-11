// 0.80, блок 5 — расчёты: эталон класса по стране и году (8.30, 8.31), своя марка не соперник (8.39), …
//   node game/test/blk5.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S;console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const load=n=>{G=migrate(S.read(n));errClear();return G;};
  let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  // ================= 8.30, 8.31. Эталон класса — по стране и году (механизм) =================
  {START1895=false;newGame('custom','jp','','normal','Т',{y0:1955});const s=G,md={e:'e19',g:'g5',c:'c5',k:'k4',b:'b34',w:'w8',t:'t0',id:-3,status:'prod',launched:mi(s),price:2000};
   const KEEP={};for(const k of Object.keys(REF80)){KEEP[k]=REF80[k];delete REF80[k];}REF_E_CACHE.clear();const keep=null,C0=classCompare(md,s,'jp'),w0=weakHp(md,s,'jp');   // на время пробы рядов нет ни у одной страны
   REF80.jp={people:[{y:1947,n:'Проба-15',hp:17,mk:'Nissan'},{y:1955,n:'Проба-25',hp:25,mk:'Nissan',alt:{n:'Проба-запасная',hp:28,mk:'Toyota'}}],middle:[{y:1955,n:'Проба-средняя',hp:48,mk:'Toyota'}]};
   const C1=classCompare(md,s,'jp'),Cu=classCompare(md,s,'us'),w1=weakHp(md,s,'jp');
   CK(C0.ref.name!==C1.ref.name&&C1.ref.name==='Проба-25'&&byId(ENGINES,C1.ref.md.e).hp<40&&byId(ENGINES,C0.ref.md.e).hp>100,'у страны со своим рядом эталон местный: «'+C1.ref.name+'», мотор '+byId(ENGINES,C1.ref.md.e).hp+' л.с. (без ряда — «'+C0.ref.name+'», '+byId(ENGINES,C0.ref.md.e).hp+' л.с.)');
   CK(C0.zone.perf==='low'&&C1.zone.perf!=='low'&&C1.by.perf>0.9,'мотор в 24 л.с. в Японии 1955 года: без ряда — «ниже порога», с рядом — '+ZONE_N[C1.zone.perf]);
   CK(Cu.ref.name===C0.ref.name&&Cu.zone.perf==='low','в США эталон прежний — та же машина там «ниже порога»');
   CK(w1<=w0,'штраф «Мотор слабый» считается от местного эталона ('+w0.toFixed(2)+' → '+w1.toFixed(2)+')');
   CK(rivalCar('people',1955)[1]==='Проба-25'&&rivalCar('people',1950)[1]==='Проба-15'&&rivalCar('people',1955,'us')[1]!=='Проба-25'&&rivalDesign('people',1955).e===C1.ref.md.e,'ряд идёт по годам; новая модель по умолчанию — по местному образцу');
   CK(rivalCar('people',1940,'jp')[1]===rivalCar('people',1940,'us')[1],'раньше первой строки ряда действует мировой эталон');
   CK(refLadder80('jp',1955)&&refMissing80().includes('jp:lux')&&!refMissing80().includes('jp:people'),'лестница «народный ≤ средний» и список пар без ряда');
   REF80.jp.people[1].mk='Honda';const p0=s.pioneer;s.pioneer='honda';CK(rivalCar('people',1955,'jp')[1]==='Проба-запасная','эталон — не своя модель героя: берётся запасной (8.39, п. 3)');
   delete REF80.jp.people[1].alt;CK(rivalCar('people',1955,'jp')[1]==='Проба-15','нет запасного — соседняя строка ряда, если она близка по годам и мощности');
   REF80.jp.people[0].hp=5;CK(rivalCar('people',1955,'jp')[1]==='Проба-25'&&refOwnGaps80('honda').some(g=>g[0]==='jp'&&g[1]==='people'),'соседняя строка далека по мощности — эталоном остаётся своя машина (с подписью), пара попадает в список «нужен запасной»');REF80.jp.people[0].hp=17;s.pioneer=p0;
   REF80.jp.people[1].d={b:'b31'};REF80.jp.people[1].mk='Nissan';CK(rivalCar('people',1955,'jp')[2].b==='b31','строка ряда может назвать узлы эталона (кузов)');
   delete REF80.jp;CK(classCompare(md,s,'jp').ref.name===C0.ref.name,'проба убрана');Object.assign(REF80,KEEP);}
  // ================= 8.30, 8.31. Эталоны из исследований (10o2-refs80-data.js) =================
  {START1895=false;newGame('custom','de','','normal','Т',{y0:1955});const s=G,md={e:'e19',g:'g5',c:'c5',k:'k4',b:'b34',w:'w8',t:'t0',id:-3,status:'prod',launched:mi(s),price:2000};
   const D=classCompare(md,s,'de'),J=classCompare(md,s,'jp'),U=classCompare(md,s,'us'),F=classCompare(md,s,'fr'),I=classCompare(md,s,'it');
   CK(/Käfer/.test(D.ref.name)&&refHpOf(D.ref)===30&&Math.abs(charOf(D.ref.md,s.y).hp-30)<0.01,'Германия, 1955: эталон народного — «'+D.ref.name+'», '+refHpOf(D.ref)+' л. с. — ровно как в источнике');
   CK(/Datsun 110/.test(J.ref.name)&&refHpOf(J.ref)===25,'Япония, 1955: эталон — «'+J.ref.name+'», '+refHpOf(J.ref)+' л. с.');
   CK(/4 CV/.test(F.ref.name)&&/Fiat/.test(I.ref.name),'Франция — «'+F.ref.name+'», Италия — «'+I.ref.name+'»');
   CK(refHpOf(U.ref)>=85&&U.zone.perf==='low'&&D.zone.perf!=='low'&&J.zone.perf!=='low','мотор в 24 л. с.: в США 1955 года «ниже порога», в Германии и Японии — нет');
   CK(weakHp(md,s,'de')===0&&weakHp(md,s,'jp')===0&&weakHp(md,s,'us')>0,'штраф «Мотор слабый»: в Германии и Японии его нет, в США есть');
   CK(byId(BODIES,D.ref.md.b).seats===4&&byId(BODIES,U.ref.md.b).seats>=5,'кузов эталона: в Германии малый седан на четверых, в США большой');
   const rd=refWith('de',()=>rivalDesign('people',1955));CK(rd.rhp===undefined&&!!byId(ENGINES,rd.e),'в проект игрока пометка эталона не идёт');
   const ht=hiddenTerms({...md,e:'e21'},s,'de').L.find(x=>x.id==='hp');CK(!ht||/против 30 /.test(ht.txt),'в подписи «Мотор слабый» — мощность местного эталона'+(ht?': '+ht.txt.slice(0,60):''));
   // ряды целы: годы по возрастанию, у строки с именем есть мощность и конец, узлы эталона существуют
   let bad=[],n=0;for(const c of Object.keys(REF80))for(const k of Object.keys(REF80[c])){const T=REF80[c][k];let py=0;for(const r of T){if(r.y<=py)bad.push(c+':'+k+':'+r.y+' порядок');py=r.y;if(!r.n)continue;n++;
       if(!(r.hp>0)||!(r.t>=r.y))bad.push(c+':'+k+':'+r.y+' '+r.n);if(RIVAL_CAR[k]){const rc=rivalCar(k,r.y,c);if(rc[1]!==r.n||!byId(ENGINES,rc[2].e)||!byId(BODIES,rc[2].b)||(byId(BODIES,rc[2].b).y||0)>r.y+1&&k!=='people')bad.push(c+':'+k+':'+r.y+' узлы');}}}
   CK(n>=350&&!bad.length,'строк эталонов '+n+', все целы'+(bad.length?': '+bad.slice(0,6).join('; '):''));
   // лестница классов (ТЗ 8.31, п. 2): народный не сильнее среднего, средний — люкса; допуск 15 % (Morris Eight и Austin Ten 1935 года — 24 и 21 л. с.)
   const lad=[];for(const c of Object.keys(REF80))for(let y=1900;y<=2000;y++){const h=k=>refRow80(k,y,c),a=h('people'),b=h('middle'),l=h('lux'),m=h('mini');
     if(a&&b&&a.hp>b.hp*1.15)lad.push(c+' '+y+' '+a.n+' > '+b.n);if(b&&l&&b.hp>l.hp*1.15)lad.push(c+' '+y+' '+b.n+' > '+l.n);if(m&&a&&m.hp>a.hp*1.25)lad.push(c+' '+y+' '+m.n+' > '+a.n);}   // малолитражка ниже народной размером и ценой; по мощности допуск шире (Mini 848 — 34 л. с., Morris Minor — 28–37)
   CK(!lad.length,'лестница мощности «малолитражка ≤ народный ≤ средний ≤ люкс» во всех странах и годах'+(lad.length?': '+lad.slice(0,4).join('; '):''));
   // модель сошла, новой в исследовании нет: пять лет хвоста, дальше мировой эталон
   const T=REF80.fr.truck.filter(r=>r.n),last=T[T.length-1];CK(rivalCar('truck',last.t+3,'fr')[1]===last.n&&rivalCar('truck',last.t+8,'fr')[1]!==last.n,'после конца ряда: ещё пять лет «'+last.n+'», потом мировой эталон');
   {let gp=null;for(const c of Object.keys(REF80))for(const k of Object.keys(REF80[c])){const i=REF80[c][k].findIndex(r=>!r.n);if(i>0&&!gp&&RIVAL_CAR[k])gp=[c,k,REF80[c][k][i].y];}
    CK(!gp||(rivalCar(gp[1],gp[2],gp[0])[3]===undefined&&refRow80(gp[1],gp[2],gp[0])===null),'строка-пропуск (модель известна, мощности нет) — мировой эталон'+(gp?': '+gp.join(' '):' (пропусков в данных нет)'));}
   CK(refMissing80().length<60,'пар «страна — класс» без своего ряда: '+refMissing80().length+' ('+refMissing80().slice(0,8).join(', ')+'…)');}
  // ================= 8.29. Классы «Мотороллер» и «Мопед» =================
  {START1895=false;newGame('custom','jp','','normal','Т',{y0:1954});const s=G;s.m=6;
   CK(KIND_GRP.moto.kinds.join()==='moto,moside,scooter,moped'&&kindOpen('scooter',s)&&kindOpen('moped',s)&&SEG.scooter.name==='Мотороллер','Япония, 1954: в группе «Мотоцикл» — мотоцикл, с коляской, мотороллер и мопед; класс «Мотороллер» открыт');
   const B=id=>byId(BODIES,id);CK(kindBodyOk('scooter',B('mb4'))&&!kindBodyOk('moto',B('mb4'))&&!kindBodyOk('scooter',B('mb0'))&&kindBodyOk('moped',B('mb7'))&&!kindBodyOk('moto',B('mb7')),'кузов мотороллера ставится только в класс «Мотороллер», кузов мопеда — в «Мопед»');
   CK(kindBodyOk('moto',B('mb5'))&&!kindBodyOk('moside',B('mb5'))&&kindBodyOk('moside',B('mb3')),'обтекатель с сиденьем на двоих — мотоцикл, а не «с коляской» (было наоборот)');
   const sc={...refWith('kr',()=>rivalDesign('scooter',1954)),id:-21,status:'prod',launched:mi(s),made:0},mp={...rivalDesign('moped',1954),id:-22,status:'prod',launched:mi(s),made:0};   // узлы мирового ряда: Lambretta LD 125
   CK(segOf(sc)==='scooter'&&segOf(mp)==='moped'&&sc.b==='mb4'&&sc.c==='mf10'&&sc.e==='me14','модель на кузове мотороллера — класс «Мотороллер»; на кузове мопеда — «Мопед»');
   // доля мотороллеров — как в источнике: JAMA, 1954 год — 44 841 из 164 473 (мопеды до 1958 года в ряду не выделены)
   const A=g=>segAnnual('jp',g,{y:1954,m:0}),shr=A('scooter')/(A('moto')+A('moside')+A('scooter'));
   CK(Math.abs(shr-44841/164473)<0.015,'доля мотороллеров в рынке Японии 1954 года — '+pct(shr,1)+' (JAMA: 27,3 %)');
   const J60=g=>segAnnual('jp',g,{y:1960,m:0});CK(J60('moped')/(J60('moto')+J60('moside')+J60('scooter')+J60('moped'))>0.55,'Япония, 1960: мопеды — больше половины рынка двухколёсных ('+pct(J60('moped')/(J60('moto')+J60('moside')+J60('scooter')+J60('moped')),0)+'; JAMA: 61 %)');
   const I65=g=>segAnnual('it',g,{y:1965,m:0});CK(Math.abs(I65('scooter')/(I65('moto')+I65('moside')+I65('scooter'))-102646/126048)<0.02&&Math.abs(I65('moped')-132652)<2000,'Италия, 1965: мотороллеры — 81 % регистраций, мопедов — 133 тысячи (ANCMA)');
   // эталоны: у мотоцикла — мотоцикл, у мотороллера — мотороллер, в Японии — японские
   const rm=rivalCar('moto',1954,'jp'),rs=rivalCar('scooter',1954,'jp'),rp=rivalCar('moped',1959,'jp');
   CK(!RIVAL_CAR.moto.some(r=>/Vespa|Super Cub/.test(r[1]))&&B(rm[2].b).id==='mb0'&&/Dream/.test(rm[1]),'эталон мотоцикла с 1950 года — мотоцикл («'+rm[1]+'»), а не Vespa');
   CK(/Silver Pigeon|Rabbit/.test(rs[1])&&rs[2].b==='mb4'&&/Super Cub/.test(rp[1])&&rp[2].b==='mb7','эталон мотороллера в Японии — «'+rs[1]+'», мопеда — «'+rp[1]+'»');
   CK(/Vespa/.test(refWith('kr',()=>rivalCar('scooter',1950))[1])&&/Lambretta/.test(rivalCar('scooter',1955,'it')[1]),'мировой ряд мотороллера — Vespa и Lambretta');
   // мотороллер на деталях Vespa по цене Rabbit продаётся на уровне соперников
   sc.price=Math.round(prefP('scooter','jp',s));const C=classCompare(sc,s,'jp');
   CK(C.S>0.55&&C.S<1.8&&C.ref.kind==='scooter','мотороллер на деталях Vespa против «'+C.ref.name+'»: '+pct(C.S,0)+' соперника');
   const R0=mkCountry('jp',s,[]),R1=mkCountry('jp',s,[sc],null,null,1),you=R1.by[sc.id]*12,seg=R0.segs.scooter.inc*12;
   {let w=0,h=0;for(let m=0;m<12;m++){const ss={...s,m};w+=mkCountry('jp',ss,[]).segs.scooter.inc;h+=segAnnual('jp','scooter',ss)/12;}
    CK(Math.abs(w/h-1)<0.13,'без игрока мотороллеров в Японии за 1954 год продаётся как в истории: '+fmtN(Math.round(w))+' против '+fmtN(Math.round(h))+' (на «Норме» соперники на десятую слабее мерки)');}
   CK(you>0.05*seg&&you<0.5*seg,'такой мотороллер при полном охвате берёт '+pct(you/seg,0)+' рынка класса — на уровне Rabbit и Silver Pigeon');
   CK(compWeights('jp','scooter',s).map(x=>x.cp.n).sort().join()==='Fuji Rabbit,Mitsubishi Silver Pigeon'&&!compWeights('jp','moto',s).some(x=>/Rabbit|Pigeon/.test(x.cp.n)),'соперники класса — Rabbit и Silver Pigeon; среди мотоциклов их нет');
   // там, где долей класса нет, мотороллер продаётся на общем рынке мотоциклов
   const su={...s,country:'us'};CK(segAnnual('us','scooter',s)===0&&segIn80(sc,'us',s)==='moto'&&segIn80(sc,'jp',s)==='scooter','США: доли мотороллеров в исследовании нет — класс от мотоциклов не отделён');
   const RU=mkCountry('us',s,[sc],null,null,1);CK(RU.by[sc.id]>0&&RU.segs.moto.you>0&&!(RU.segs.scooter.you>0),'в США мотороллер продаётся на рынке мотоциклов');
   CK(MIX80_MISS.length===0,'у всех марок из таблицы смесей есть строка'+(MIX80_MISS.length?': нет '+MIX80_MISS.join(', '):''));
   CK(!!PART_WIKI.mb7&&!!PART_WIKI.me26&&!!byId(ENGINES,'me26').note&&!!byId(BODIES,'mb7').note,'у кузова и мотора мопеда есть статья и справка');}
  // ================= 8.29. Старые партии: мотоцикл с мотором до 50 см³ становится мопедом =================
  {const s=load('tata-1961-05'),md=s.models.find(m=>m.name==='T Ek'),act=s.models.filter(m=>m.status==='prod');
   CK(md&&md.b==='mb7'&&segOf(md)==='moped'&&s.kinds80===1&&s.log.some(x=>/класс «Мопед»/.test(x.text||'')),'партия Таты 1961 года: «T Ek» с мотором Super Cub — теперь мопед, в журнале об этом строка');
   const Ri=mkCountry('in',s,act),Ci=classCompare(md,s,'in');
   CK(segIn80(md,'in',s)==='moto'&&/Super Cub/.test(Ci.ref.name)&&Ci.S>0.9&&Ri.by[md.id]>150,'в Индии мопеды от мотоциклов не отделены: «T Ek» продаётся на общем рынке, меряется по Super Cub ('+pct(Ci.S,0)+'), спрос '+Math.round(Ri.by[md.id])+' в месяц (без перевода в мопеды его мерили бы по Bullet 350 — 4 в месяц)');
   md.b='mb0';delete s.kinds80;fix80(s);const again=md.b;fix80(s);md.b='mb0';fix80(s);CK(again==='mb7'&&md.b==='mb0','перевод — один раз на партию: вернул кузов мотоцикла руками — игра не спорит');}
  // ================= 8.39, п. 1. Своя марка героя нигде не соперник =================
  {CK(OWN_MISS80.length===0,'все строки-отделения из списка есть в таблицах соперников'+(OWN_MISS80.length?': нет '+OWN_MISS80.join(', '):''));
   const h=load('honda-1971-04');
   CK(!compsOf('us',h).some(x=>/^Honda/.test(x.n))&&compsOf('us',h).some(x=>x.n==='Toyota (США)'),'Хонда 1971: «Honda (США)» — не соперник, «Toyota (США)» — соперник');
   CK(!compsOf('jp',h).some(x=>x.n==='Honda')&&ghostShare('jp','people',h)>0.05,'в Японии автомобильной «Хонды» среди соперников нет, её место свободно ('+pct(ghostShare('jp','people',h),0)+' народного класса)');
   const f=load('ford-1957-06');
   CK(['uk','de','fr','jp'].every(c=>!compsOf(c,f).some(x=>['Ford (Манчестер)','Ford (Кёльн)','Ford France','Ford-Japan'].includes(x.n)))&&ghostShare('uk','people',f)>0.03,'Форд 1957: ни в Британии, ни в Германии, ни во Франции, ни в Японии «других Фордов» нет');
   const t=load('toyoda-1961-06');
   CK(compsOf('uk',t).some(x=>x.n==='Ford (Манчестер)')&&compsOf('us',t).every(x=>x.n!=='Toyota (США)'),'у Тоёды «Ford (Манчестер)» — соперник, а «Toyota (США)» — своя');
   // доля героя в смешанной строке
   const cp=(MCOMPS.us||[]).find(x=>x.n==='Ввоз из Японии'),s2=load('honda-1971-04');
   if(cp){const v0=compVol(cp,s2),g0=ghostShare('us','moto',s2);cp.hs={honda:0.6};const v1=compVol(cp,s2),g1=ghostShare('us','moto',s2);delete cp.hs;
     CK(v0>0&&Math.abs(v1-v0*0.4)<1e-6*v0+1e-9&&g1>g0,'смешанная строка ввоза: доля героя вынута из соперника ('+Math.round(v0)+' → '+Math.round(v1)+') и стала свободным местом');}
   else CK(false,'нет строки «Ввоз из Японии» у мотоциклов США');
   CK(ownOpen80().length>0&&ownOpen80().every(o=>o.hero&&o.row),'список пар «герой — строка» без доли: '+ownOpen80().length);}
  console.log((bad?'ОШИБКИ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
