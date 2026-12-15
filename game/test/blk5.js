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
       if(!(r.hp>0)||!(r.t>=r.y))bad.push(c+':'+k+':'+r.y+' '+r.n);const yy=k==='mini'?Math.max(r.y,1936):r.y;/* малолитражка — класс с 1936 года: строку ряда раньше проверяем на первом году класса */if(RIVAL_CAR[k]&&yy<=r.t+REF_TAIL){const rc=rivalCar(k,yy,c);if(rc[1]!==r.n||!byId(ENGINES,rc[2].e)||!byId(BODIES,rc[2].b)||(byId(BODIES,rc[2].b).y||0)>yy+1&&k!=='people')bad.push(c+':'+k+':'+r.y+' узлы');}}}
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
   if(cp){const hs0=cp.hs;cp.hs={};const v0=compVol(cp,s2),g0=ghostShare('us','moto',s2);cp.hs={honda:0.6};const v1=compVol(cp,s2),g1=ghostShare('us','moto',s2);cp.hs=hs0;
     CK(v0>0&&Math.abs(v1-v0*0.4)<1e-6*v0+1e-9&&g1>g0,'смешанная строка ввоза: доля героя вынута из соперника ('+Math.round(v0)+' → '+Math.round(v1)+') и стала свободным местом');}
   else CK(false,'нет строки «Ввоз из Японии» у мотоциклов США');
   CK(ownOpen80().length===0&&OWN_MIX80_MISS.length===0,'у всех пар «герой — смешанная строка» доля задана'+(ownOpen80().length?': нет у '+ownOpen80().slice(0,5).map(o=>o.hero+' — '+o.row).join('; '):''));
   const hj=heroShare80(cp,s2);CK(hj>0.35&&hj<0.65,'Хонда 1971 года: в ввозе японских мотоциклов в США её доля — '+pct(hj,0)+' (по выпуску марок Японии)');
   const fo=ownRow80('cars','fr','Ford и Opel (Франция)'),sf={...f,y:1960};CK(heroShare80(fo,sf)>0.4&&heroShare80(fo,sf)<0.8&&heroShare80(fo,{...sf,pioneer:'opel'})>0.2,'«Ford и Opel (Франция)»: доли Форда и Опеля — по выпуску в Европе ('+pct(heroShare80(fo,sf),0)+' и '+pct(heroShare80(fo,{...sf,pioneer:'opel'}),0)+')');
   CK(heroShare80(ownRow80('cars','in','Premier Automobiles'),{...f,y:1960,pioneer:'agnelli'})===0&&heroShare80(ownRow80('moto','in','Hero Honda и TVS'),{...h,y:1990})===0,'лицензиаты и совместные заводы (Premier, Hero Honda) — чужие фирмы');}
  // ================= 8.30, п. 3–7. Класс «Малолитражка», кэй-класс и «народный автомобиль» министерства =================
  {START1895=false;newGame('custom','jp','','normal','Т',{y0:1960});const s=G;
   CK(SEG.mini&&ALLSEG.includes('mini')&&CARSEG.includes('mini')&&kindOpen('mini',s)&&!kindOpen('mini',{...s,y:1930}),'класс «Малолитражка» есть и открыт с 1936 года');
   const b=byId(BODIES,'b91');CK(b&&b.mini&&b.seats>=4&&b.y===1955&&!!PART_WIKI.b91,'кузов малолитражки на четверых — с 1955 года, со статьёй');
   CK(/Chevrolet/.test(rivalCar('people',1955,'us')[1])&&!/Chevrolet|Ford|Plymouth/.test(rivalCar('people',1955,'jp')[1]),'1955 год: эталон народного в США — «'+rivalCar('people',1955,'us')[1]+'», в Японии — «'+rivalCar('people',1955,'jp')[1]+'»');
   const md={...rivalDesign('mini',1956),id:-7,name:'Проба',status:'prod',launched:mi(s)-24,price:0};md.price=Math.round(prefP('mini','jp',s));
   CK(byId(ENGINES,md.e).cc<=360&&byId(ENGINES,md.e).hp<=16&&segOf(md)==='mini'&&segIn80(md,'jp',s)==='mini','модель с отделкой «Малолитражка», 360 см³ и 15 л.с. — в своём классе');
   const C=classCompare(md,{...s,y:1956},'jp'),Cp=classCompare({...md,t:'t0',price:Math.round(prefP('people','jp',{...s,y:1956}))},{...s,y:1956},'jp');
   CK(/Suzulight/.test(C.ref.name)&&C.zone.perf==='norm'&&C.S>0.8&&C.S<1.25,'1956 год: против «'+C.ref.name+'» — '+pct(C.S,0)+' соперника, мощность в норме');
   CK(Cp.zone.perf!=='norm'&&Cp.S<C.S,'та же машина в народном классе — против «'+Cp.ref.name+'», мощность ниже нормы ('+pct(Cp.S,0)+')');
   const R0=mkCountry('jp',s,[]),R1=mkCountry('jp',s,[md],null,null,1),you=R1.by[md.id]*12,seg=R0.segs.mini.inc*12,sb=compWeights('jp','mini',s).find(x=>/Subaru/.test(x.cp.n));
   CK(you>0.04*seg&&you<0.5*seg,'1960 год, полный охват: '+fmtN(Math.round(you))+' машин в год — '+pct(you/seg,0)+' рынка малолитражек (Subaru — '+pct(sb?sb.w:0,0)+')');
   const s70={...s,y:1970},m70=segAnnual('jp','mini',s70),p70=segAnnual('jp','people',s70);
   CK(m70>3e5&&m70/(m70+p70)>0.2&&m70/(m70+p70)<0.6,'Япония 1970 года: малолитражек '+fmtN(Math.round(m70))+' — '+pct(m70/(m70+p70),0)+' народного рынка');
   CK(Math.abs(prefP('mini','jp',s)/prefP('people','jp',s)-MINI_PRICE_K)<1e-9,'цена класса — '+MINI_PRICE_K+' народного');
   CK(segAnnual('se','mini',s)===0&&segIn80(md,'se',s)==='people','где долей нет (Швеция) — малолитражка продаётся в народном классе');
   CK(MINI_MIX80_MISS.length===0&&compWeights('jp','mini',s70).some(x=>/Subaru/.test(x.cp.n))&&compWeights('jp','mini',s70).some(x=>/Suzuki/.test(x.cp.n))&&compWeights('it','mini',{...s,y:1965}).some(x=>x.cp.n==='FIAT')&&compWeights('ru','mini',{...s,y:1975}).some(x=>x.cp.n==='ЗАЗ'),'соперники класса — Subaru, Suzuki, FIAT, ЗАЗ'+(MINI_MIX80_MISS.length?'; нет строк: '+MINI_MIX80_MISS.join(', '):''));
   const big={...md,e:'e20'};CK(hiddenTerms(big,s,'jp').L.some(x=>x.id==='kei')&&!hiddenTerms(md,s,'jp').L.some(x=>x.id==='kei')&&!hiddenTerms(big,s,'it').L.some(x=>x.id==='kei'),'кэй-класс: мотор больше предела закона в Японии — без льгот (скрытое условие), в Италии такого закона нет');
   CK(keiLimit80(1960)===360&&keiLimit80(1980)===550&&keiLimit80(1995)===660,'предел закона: 360 см³ до 1976 года, 550 до 1990-го, потом 660');}
  {START1895=false;newGame('custom','jp','','normal','Т',{y0:1955});const s=G;s.m=4;worldCheck(s);
   CK(s.mvtp&&s.wseen.mvtp55,'май 1955 года: министерство объявило «народный автомобиль», задание открыто');
   const m1={...rivalDesign('mini',1956),id:-8,name:'Кэй-проба',status:'prod',launched:mi(s),lastMade:100,price:1150};s.models.push(m1);
   CK(mvtpMiss(m1,s,MVTP.t1).length===0&&mvtpMiss(m1,s).length===2,'кэй-кар на четверых за $1 150 — «как Subaru 360»; до требований министерства не хватает скорости и цены');
   const c0=s.cash;mvtpCheck(s);const c1=s.cash;mvtpCheck(s);CK(s.mvtp.t1&&c1>c0&&s.cash===c1&&!s.mvtp.done,'первая ступень «раньше Subaru» — награда один раз');
   CK(/Народный автомобиль/.test(boardCard(s)),'задание — на доске вызовов');
   s.y=1966;s.m=0;mvtpCheck(s);CK(s.mvtp.over&&!mvtpCard(s),'после 1965 года задание снято');
   START1895=false;newGame('custom','us','','normal','Т',{y0:1955});G.m=4;worldCheck(G);CK(!(G.wseen||{}).mvtp55,'игроку в США без дилеров в Японии события нет');}
  // ================= 8.32. Налог на владение — по стране и году, с настоящим основанием =================
  {START1895=false;newGame('custom','jp','','normal','Т',{y0:1959});const s=G;
   const md={...rivalDesign('moside',1959),id:-11,name:'Коляска',status:'prod',launched:mi(s)-6,price:600};s.models.push(md);
   const tj=hiddenTerms(md,s,'jp').L.find(x=>x.id==='tax'),tu=hiddenTerms(md,s,'us').L.find(x=>x.id==='tax');
   CK(engCc80(byId(ENGINES,md.e))>250&&tj&&/250 см³/.test(tj.txt)&&!tu,'Хонда 1959, мотоцикл с коляской на '+engCc80(byId(ENGINES,md.e))+' см³: в Японии — техосмотр и налог по объёму мотора ('+(tj?tj.txt.slice(0,50):'нет')+'), в США налога нет');
   CK(hpTax(md,'us',s)===0&&hpTax(md,'jp',s)>0,'продажи в США этим налогом не режутся, в Японии режутся');
   const sm=ENGINES.find(e=>e.moto&&engCc80(e)<=250&&e.y<=1959);CK(sm&&hpTax({...md,e:sm.id},'jp',s)===0,'мотоцикл до 250 см³ в Японии — без техосмотра: штрафа нет');
   const car=y=>({...rivalDesign('middle',y),id:-12,status:'prod',launched:0,price:2000}),at=y=>({...s,y}),tx=(y,c)=>ownTax80(car(y),c,at(y));
   CK(tx(1930,'uk')&&!tx(1950,'uk'),'Британия: налог по налоговым л. с. до 1946 года, с 1948-го — одна ставка для всех');
   CK(/CV/.test((tx(1960,'fr')||{}).txt||'')&&/CV/.test((tx(1960,'it')||{}).txt||'')&&/см³/.test((tx(1960,'de')||{}).txt||''),'Франция и Италия — налоговые л. с., Германия — объём мотора');
   CK(!tx(1935,'de')&&!tx(1970,'jp')&&!tx(1960,'us')&&!tx(1960,'se'),'мотор налогом не штрафуется: Германия 1933–1946, Япония до 1979 года, США; Швеция — правил не нашли');
   CK(engCc80(byId(ENGINES,'e26'))===4343&&engCc80(byId(ENGINES,'e68'))===2500&&engCc80(byId(ENGINES,'me15'))===98,'объём мотора — из каталога и названия (кубические дюймы, литры, см³)');
   s.dealers={...(s.dealers||{}),us:5};const h=hiddenHTML(md,s);HIDC80[md.id]='us';const hu=hiddenHTML(md,s);delete HIDC80[md.id];
   CK(/data-c="us"/.test(h)&&/Покупатели — Япония/.test(h)&&/Покупатели — США/.test(hu)&&!/250 см³/.test(hu),'карточка модели — по рынкам: переключатель стран, строки и итог для выбранной');
   CK(taxNote80(md,s,'jp').some(t=>/250 см³/.test(t))&&/250 см³/.test(hiddenHTML({...md,id:undefined},s,true)),'подсказка о классах налога — в конструкторе');
   CK(lookK80('us',1955)>lookK80('de',1955)&&lookK80('jp',1985)>1,'мода на цвет — по стране и десятилетию');}
  // ================= 8.33. Продажи за границей =================
  {START1895=false;newGame('custom','jp','','normal','Т',{y0:1965});const s=G;s.imp={us:2};s.impSince={us:mi(s)};s.dealers={us:500};
   const md={...rivalDesign('people',1965),id:-20,status:'prod',launched:mi(s),price:1600};s.models.push(md);
   const t65=tastePen(md,'us',s),s75={...s,y:1975,dealers:{us:3000}},t75=tastePen(md,'us',s75),s75p={...s75,imp:{us:4}};
   CK(t65>1.2&&t75<0.7*t65&&tastePen(md,'us',s75p)<0.6*t75,'«вкус США» уходит по делу: 1965 год — '+t65.toFixed(2)+', 1975-й с сетью — '+t75.toFixed(2)+', со своим заводом — '+tastePen(md,'us',s75p).toFixed(2));
   const mo={...rivalDesign('moto',1965),id:-21,status:'prod',launched:mi(s),price:300};CK(tastePen(mo,'us',s)===0,'у мотоциклов «вкуса» нет');
   const F=shortSplit80({country:'jp',shortPri:'home'},{jp:100,us:100},200,120),E=shortSplit80({country:'jp'},{jp:100,us:100},200,120);
   CK(F.jp===1&&Math.abs(F.us-0.2)<1e-9&&E.jp===E.us,'нехватка машин: «сначала дома» — дом получает всё, «поровну» — как было');
   const s2={...s,country:'jp',y:1965,imp:{ru:2},dealers:{ru:40},log:[],planTr80:0};{const g0=G;G=s2;planTradeFix80(s2);G=g0;}
   CK(planTrade80(s,'ru')==='Внешторг'&&s2.imp.ru===1&&s2.log.some(x=>/Внешторг/.test(x.text||''))&&!planTrade80({...s,y:1995},'ru'),'СССР 1965 года: своего отделения у иностранной фирмы нет — ввоз через Внешторг (в 1995 году — уже обычный рынок)');
   const s3={...s,imp:{ru:1},dealers:{ru:10}};let tst=null;const t0=toast;toast=x=>{tst=x;};const up=impUp(s3,'ru');toast=t0;CK(up===false&&/Внешторг/.test(tst||''),'в плановой стране выше договора с государством не подняться');
   s.last={mk:{us:{sold:100,lostDlr:0}},lostCapC:{us:300}};const W=whyLow80(s,'us');CK(W&&W.R.some(x=>x.k==='taste')&&W.R.some(x=>x.k==='short')&&W.R.some(x=>x.k==='price'),'«почему продаж мало» — вкус, нехватка машин, пошлина и доставка: '+(W?W.R.map(x=>x.k).join(', '):'нет'));}
  // ================= 8.39, п. 2, 4, 6; 8.19, п. 3, 5, 12; хвосты блока 5 =================
  {START1895=false;newGame('custom','us','','normal','Т',{y0:1909});const s=G;s.pioneer='ford';s.cash=5e6;const i=BRANCH80.findIndex(b=>b.h==='ford'&&b.c==='uk'&&b.lv===2);const B=BRANCH80[i];s.y=B.y;s.m=B.m;worldCheck(s);
   CK(i>=0&&s.wseen['br80-'+i],'Форд, '+(B?B.y:'?')+' год: газета «открыть отделение в Британии» — по истории, а не соперник');
   worldResolve(s,'w:br80-'+i+':open');CK(impLv(s,'uk')>=1&&s.impB&&s.impB.uk&&s.impB.uk.lv===2,'«Открыть» — отделение строится');
   CK(!BRANCH80.some(b=>/куплен|доля/i.test(b.n))&&BRANCH80.length>=50,'событий-отделений '+BRANCH80.length+', покупок чужих марок среди них нет');
   const s2={...s,pioneer:'honda'};CK(!branchOk80(s2,B),'чужому герою событие Форда не приходит');}
  {const L=legendsOf({pioneer:'honda'}).map(x=>x.name);CK(['Dream D','Dream E','Cub F','Benly J','Juno K','Super Cub C100','Benly CB92','Dream CB72','N360','Dream CB750 FOUR','Gold Wing GL1000','Accord (1976)'].every(n=>L.includes(n)),'легенды Хонды — её модели по истории ('+L.length+')');
   const h=HM_LEG80.honda.find(x=>x.name==='Dream CB750 FOUR');CK(h&&h.d&&byId(ENGINES,h.d.e)&&byId(ENGINES,h.d.e).moto&&h.nostart,'узлы легенды из истории — из каталога (мотор мотоцикла по мощности)');
   START1895=false;newGame('honda','jp','','normal','Т');const s=G,dev=s.models.filter(m=>m.status==='dev'&&m.hist80);
   CK(dev.length>=2&&dev.some(m=>m.name==='Dream E')&&dev.every(m=>m.legend&&m.devLeft>=3),'старт Хонды: модели следующих лет — уже в разработке ('+dev.map(m=>m.name+' через '+m.devLeft+' мес.').join(', ')+')');
   START1895=false;newGame('volvo','se','','normal','Т');const v=G;CK(v.patron80&&/SKF/.test(v.patron80.who)&&devCost({...v.models[0]},v)<devCost({...v.models[0]},{...v,patron80:null}),'«Вольво»: КБ с запасом от SKF — разработка дешевле первые пять лет');
   setOpen('herop80',true);const hp=heroPassHTML80(v);CK(/Путь героя/.test(hp)&&/SKF/.test(hp),'карточка «Путь героя» — сильные и слабые стороны, партнёры, путь');}
  {const s=load('honda-1971-04');const a=worldRank80(s,false),b=worldRank80(s,true);CK(a&&b&&a.place>=1&&b.place>=1,'место в мире по выпуску: автомобили — '+(a&&a.place)+'-е, мотоциклы — '+(b&&b.place)+'-е');
   const s2={...s,m:11,first80:null,log:[]};const g0=G;G=s2;const f0=worldRank80;worldRank80=()=>({place:1,me:1e6,top:['Ford',9e5],n:30});try{firstCheck80(s2);}finally{worldRank80=f0;G=g0;}
   CK(s2.first80&&s2.first80.car&&s2.log.some(x=>/первая в мире/.test(x.text||'')),'стала первой в мире — строка в журнале и трофей');}
  {START1895=false;newGame('custom','in','','normal','Т',{y0:1960});const s=G;s.imp={jp:2};s.dealers={jp:50};const md={...rivalDesign('moped',1960),id:-30,status:'prod',launched:mi(s)-3,price:200};
   CK(jpMotoShut80(md,'jp',s)&&!jpMotoShut80(md,'jp',{...s,y:1962})&&jpMotoShut80({...md,e:'me18'},'jp',{...s,y:1962})&&!jpMotoShut80({...md,e:'me18'},'jp',{...s,y:1965}),'Япония: ввоз мотоциклов до 250 см³ — с апреля 1961 года, крупнее — с 1964-го');
   CK(arBankK({country:'in',y:1976})===0.75&&arBankK({country:'in',y:1970})===0.8&&arBankK({country:'us',y:1976})===0.8,'Индия с 1975 года — нормы Тандона: банк даёт 75 %');
   {const r=aiCarMd(1951,'Fuji Rabbit');CK(/мотороллер/.test(r.name)&&carStats(r,0,1951).vmax*3.6<80&&!/мотороллер/.test(aiCarMd(1951,'Ferrari').name||''),'8.25: в пари Fuji Rabbit выставляет мотороллер (около 55 км/ч), а не автомобиль года');CK(mrecTitle80(MREC_VENUE.jp)==='Мерный километр','заголовок спора — по месту');}
   CK(byId(TYRES,'mw4')&&byId(GEARBOX,'mt9')&&byId(ENGINES,'me27')&&HM_LEG80.honda.find(x=>x.name==='Juno K').d.e==='me27','8.29, п. 6: узлы мотороллера по годам — малые колёса, вариатор, мотор Juno K с электростартером');
   {const W=WORLD.find(w=>w.id==='honda54');CK(W&&W.pk==='honda'&&W.ch.length===2,'8.29, п. 7: кризис Хонды 1954 года — событие с выбором');}
   CK(tradeRule('fr','jp',1950).quota===1500&&tradeRule('fr','de',1935).quota===2000&&!tradeRule('fr','de',1957).quota,'8.25: ввоз во Францию по годам — квоты с 1931 года, валютные контингенты 1945–1955');
   CK(LEGEND_BY.ty_crown.name==='Тойопет Краун'&&byId(ENGINES,LEGEND_BY.ty_crown.d.e).hp>=45,'8.46, п. 2 и 4: «Тойопет Краун» — мотор около 48 л.с. спереди, а не мотор 4CV');
   CK(['Ford Model 51','Ford F-7 «Big Job»','Mercedes-Benz LP 1113','Scania LB 140','Volvo F12 Intercooler'].every(n=>RIVAL_CAR.truck.some(r=>r[1]===n))&&!RIVAL_CAR.truck.some(r=>/Грузовик /.test(r[1])),'эталоны грузовика 1936–1988 годов — настоящими именами');}
  // ================= раздел 5: экономика и баланс (5.2–5.11, 5.15, 5.16) =================
  {START1895=false;newGame('custom','de','','normal','Т',{y0:1964});const s=G;const k=partCountry(s),ku=partCountry({...s,country:'us'});
   CK(k<ku*0.85&&k>ku*0.6,'5.16: детали в Германии 1964 года дешевле американских по уровню цен страны: '+k.toFixed(2)+' против '+ku.toFixed(2));
   CK(partCountry({...s,country:'jp'})===partCountry({...s,country:'jp',y:1964})&&partCountry({...s,y:1930})===partCountry({...s,country:'de',y:1930}),'Япония и годы до войны — как было');
   CK(modelCap80('us',{...s,y:1965})===1.1e6&&modelCap80('us',{...s,y:1923})===2e6&&modelCap80('de',s)<=0.8e6,'5.2: потолок одной модели — 2 млн в США до 1930 года, 1,1 млн потом, 0,8 млн в других странах');
   CK(milCeil80({...s,country:'us'})>50000&&milCeil80({...s,country:'it'})<20000,'5.9: армия берёт у фирмы не больше 30 % довоенного рынка страны в год');
   const s2={...s,last:{mk:{de:{size:100000,sold:12000}}}},s3={...s,last:{mk:{de:{size:100000,sold:100}}}};CK(adRef(s2,'de')>10*adRef(s3,'de'),'5.4: у фирмы с 12 % рынка мерка рекламы в десятки раз выше, чем у новичка');
   CK(TECH.auto.lv.find(x=>/сварке/.test(x.name)).y===1970,'5.8: роботы на сварке кузова — с 1970 года (GM, Лордстаун, 1969)');
   START1895=true;newGame('custom','jp','','normal','Первая',{y0:1965,origin:'moto'});CK(G.models.some(m=>isMoto(m)&&m.status==='prod'),'5.6: у мотоциклетного завода мотоцикл — сразу в производстве');
   START1895=true;newGame('custom','it','','normal','Первая',{y0:1963,origin:'rich'});CK(G.origin==='rich'&&/^(sport|exo)$/.test(segOf(G.models[0]))&&G.models[0].legend==='org_rich_gt'&&ORIGINS.rich.ex==='Lamborghini','5.7: пятое происхождение — мастерская богатого основателя, первая машина — спортивная легенда');
   CK(!/NSU|Messerschmitt|DAF/.test(ORIGINS.moto.ex+ORIGINS.air.ex+ORIGINS.truck.ex)&&/Maruti/.test(ORIGINS.lic.ex),'5.15: примеры происхождений — победители (Honda, Subaru, Mazda, SEAT, Hyundai, Maruti, Proton)');}
  // ================= Р7, М8, 8.22 (города), 8.23 (Хонда 1949, запрет авиации) =================
  {START1895=false;newGame('volvo','se','','normal','Т');const s=G;s.y=1956;s.m=3;heroLeave80(s);CK(s.succ80&&s.succ80.name&&s.log.some(x=>/Во главе/.test(x.text||'')),'Р7: основатель уходит по истории — во главе преемник ('+(s.succ80&&s.succ80.name)+')');
   const n=s.log.length;heroLeave80(s);CK(s.log.length===n,'смена во главе — один раз');
   START1895=false;newGame('toyoda','jp','','normal','Т');const t=G;const c0=t.company;t.y=1937;t.m=7;toyotaName80(t);CK(c0==='Тоёда'&&t.company==='Тойота','М8: с августа 1937 года фирма Киитиро Тоёды — «Тойота»');
   CK(heroCity('toyoda',1940)==='Коромо'&&heroCity('ford',1925)==='Дирборн'&&heroCity('volvo',1930)==='Гётеборг'&&Object.keys(HERO_CITY).length>=55,'города героев по годам — из паспортов ('+Object.keys(HERO_CITY).length+')');
   CK(airBan80('jp',1950)&&!airBan80('jp',1953)&&airBan80('de',1950)&&!airBan80('de',1956)&&airBan80('de',1920)&&!airBan80('us',1950),'8.23, п. 3: запрет авиастроения — Япония 1945–1952, Германия 1945–1955 и 1919–1922');
   START1895=false;newMotoGame('honda','jp','','normal','Т');const h=G;CK(h.models[0].name==='Dream D'&&isMoto(h.models[0])&&h.workers>=34,'8.23, п. 1–2: Хонда 1949 года — 34 работника, первая модель — Dream D');}
  console.log((bad?'ОШИБКИ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
