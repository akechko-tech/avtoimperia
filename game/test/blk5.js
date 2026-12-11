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
   REF80.jp={people:[{y:1947,n:'Проба-15',hp:15,mk:'Nissan'},{y:1955,n:'Проба-25',hp:25,mk:'Nissan',alt:{n:'Проба-запасная',hp:28,mk:'Toyota'}}],middle:[{y:1955,n:'Проба-средняя',hp:48,mk:'Toyota'}]};
   const C1=classCompare(md,s,'jp'),Cu=classCompare(md,s,'us'),w1=weakHp(md,s,'jp');
   CK(C0.ref.name!==C1.ref.name&&C1.ref.name==='Проба-25'&&byId(ENGINES,C1.ref.md.e).hp<40&&byId(ENGINES,C0.ref.md.e).hp>100,'у страны со своим рядом эталон местный: «'+C1.ref.name+'», мотор '+byId(ENGINES,C1.ref.md.e).hp+' л.с. (без ряда — «'+C0.ref.name+'», '+byId(ENGINES,C0.ref.md.e).hp+' л.с.)');
   CK(C0.zone.perf==='low'&&C1.zone.perf!=='low'&&C1.by.perf>0.9,'мотор в 24 л.с. в Японии 1955 года: без ряда — «ниже порога», с рядом — '+ZONE_N[C1.zone.perf]);
   CK(Cu.ref.name===C0.ref.name&&Cu.zone.perf==='low','в США эталон прежний — та же машина там «ниже порога»');
   CK(w1<=w0,'штраф «Мотор слабый» считается от местного эталона ('+w0.toFixed(2)+' → '+w1.toFixed(2)+')');
   CK(rivalCar('people',1955)[1]==='Проба-25'&&rivalCar('people',1950)[1]==='Проба-15'&&rivalCar('people',1955,'us')[1]!=='Проба-25'&&rivalDesign('people',1955).e===C1.ref.md.e,'ряд идёт по годам; новая модель по умолчанию — по местному образцу');
   CK(rivalCar('people',1940,'jp')[1]===rivalCar('people',1940,'us')[1],'раньше первой строки ряда действует мировой эталон');
   CK(refLadder80('jp',1955)&&refMissing80().includes('jp:lux')&&!refMissing80().includes('jp:people'),'лестница «народный ≤ средний» и список пар без ряда');
   REF80.jp.people[1].mk='Honda';const p0=s.pioneer;s.pioneer='honda';CK(rivalCar('people',1955,'jp')[1]==='Проба-запасная','эталон — не своя модель героя: берётся запасной (8.39, п. 3)');
   delete REF80.jp.people[1].alt;CK(rivalCar('people',1955,'jp')[1]==='Проба-15','нет запасного — соседняя строка ряда');s.pioneer=p0;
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
     if(a&&b&&a.hp>b.hp*1.15)lad.push(c+' '+y+' '+a.n+' > '+b.n);if(b&&l&&b.hp>l.hp*1.15)lad.push(c+' '+y+' '+b.n+' > '+l.n);if(m&&a&&m.hp>a.hp*1.15)lad.push(c+' '+y+' '+m.n+' > '+a.n);}
   CK(!lad.length,'лестница мощности «малолитражка ≤ народный ≤ средний ≤ люкс» во всех странах и годах'+(lad.length?': '+lad.slice(0,4).join('; '):''));
   // модель сошла, новой в исследовании нет: пять лет хвоста, дальше мировой эталон
   const T=REF80.fr.truck.filter(r=>r.n),last=T[T.length-1];CK(rivalCar('truck',last.t+3,'fr')[1]===last.n&&rivalCar('truck',last.t+8,'fr')[1]!==last.n,'после конца ряда: ещё пять лет «'+last.n+'», потом мировой эталон');
   CK(rivalCar('people',1960,'us')[3]===undefined&&refRow80('people',1960,'us')===null,'строка-пропуск (модель известна, мощности нет) — мировой эталон');
   CK(refMissing80().length<60,'пар «страна — класс» без своего ряда: '+refMissing80().length+' ('+refMissing80().slice(0,8).join(', ')+'…)');}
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
