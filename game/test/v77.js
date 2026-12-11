// 0.77: происхождение новой фирмы (10n-origin77.js) и две поправки к рынку вне США (10m-econ76.js, правила 7–8)
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
  console.warn=function(){};START1895=false;BOTS_OFF=false;
  CK(/^0\\.(7[7-9]|8[0-9])/.test(GAME_VER),'версия 0.77 и новее');
  CK(ORIGIN_IDS.join()==='lic,moto,air,truck,rich'&&ORIGIN_IDS.every(k=>ORIGINS[k].n&&ORIGINS[k].t&&ORIGINS[k].has&&ORIGINS[k].no&&ORIGINS[k].ex),'пять происхождений (0.80, 5.7: «мастерская богатого основателя»), у каждого — рассказ, «есть» и «нет»');
  CK(!originOk('gt')&&originDef('de')==='moto'&&originDef('jp')==='moto'&&originDef('se')==='air'&&originDef('us')==='lic','мастерской основателя нет; путь страны по умолчанию');
  // план старта
  {const a=startPlan('custom','us',{y0:1960}),b=startPlan('custom','de',{y0:1960,origin:'moto'}),c=startPlan('custom','de',{y0:1946,origin:'moto'}),d=startPlan('ford','us'),e=startPlan('custom','jp',{y0:1985,origin:'air'});
   CK(a.org==='lic'&&a.cap===2000&&b.org==='moto'&&b.cap===1000&&b.big&&e.cap===1650,'завод прежнего дела вдвое меньше завода по лицензии (1000 и 2000; 1650 в 1985 году)');
   CK(!c.org&&!c.late&&!d.org,'до 1960 года и у героев истории происхождения нет');
   CK(startPlan('custom','us',{y0:1960,origin:'нет такого'}).org==='lic','неизвестное происхождение — завод по лицензии');}
  // завод по лицензии — прежний старт и доля пайщиков
  let LIC=null;
  {seed(5);newGame('custom','de','','normal','Т',{y0:1960});const s=G,m=s.models[0],P=(s.partners||[]).find(p=>p.org);LIC={dl:s.dealers.de,cap:capEff(s),cash:s.cash};
   CK(s.origin==='lic'&&s.lateStart===1&&m.lic===1&&s.rd.lvl===1,'без выбора — завод по лицензии: чужая модель, бюро нет');
   CK(P&&P.sh===0.51&&P.hero===1&&Math.abs(partnersShare(s)-0.51)<1e-9&&P.n==='Государство и банки'&&P.in>0,'у пайщиков 51% дела — как у INI в SEAT');
   CK(s.models.length===1&&!s.org2&&!motoLv(s)&&Math.abs(s.aw.de-0.35)<1e-9,'прежнего дела нет, марку не знают');
   CK(segOf(m)==='people'&&charOf(m,s.y).hp<60&&m.price>unitCost(m,s),'в Германии первая машина — малолитражка, а не американский V8 ('+Math.round(charOf(m,s.y).hp)+' л.с.)');
   CK(s.log.some(x=>/Завод по лицензии/.test(x.text)&&/Вы основали/.test(x.text))&&s.log.some(x=>/SEAT/.test(x.text)&&/Нет:/.test(x.text)),'в журнале первого дня — откуда пришла фирма');
   s.pending=[];introPapers60(s);const E=s.pending.find(p=>p.kicker==='Откуда пришла фирма');CK(E&&E.title==='Завод по лицензии'&&/Совладельцы/.test(E.text)&&/Есть:/.test(E.text),'газета первого дня рассказывает о происхождении и о выкупе доли');
   seed(5);newGame('custom','us','','normal','Т',{y0:1960});CK(G.partners.find(p=>p.org).n==='Банки и пайщики','в США пайщики — банки');}
  // мотоциклетный завод
  {seed(5);newGame('custom','de','','normal','Т',{y0:1960,origin:'moto'});const s=G,m=s.models[0];
   CK(s.origin==='moto'&&!(s.partners||[]).length&&!m.lic,'мотоциклетный завод: деньги свои, машина своя');
   CK(Math.abs(capEff(s)-LIC.cap/2)<LIC.cap*0.03&&s.cash<LIC.cash,'завод вдвое меньше ('+Math.round(capEff(s))+' против '+Math.round(LIC.cap)+'), касса — под его выпуск');
   CK(s.dealers.de>LIC.dl*2&&s.dealers.de<=Math.round(dealerNeed('de',s)/3)&&s.aw.de===0.5,'мотоциклетные дилеры и имя: '+s.dealers.de+' дилеров против '+LIC.dl);
   CK(byId(ENGINES,m.e).hp<=motoHpMax(s)&&motoHpMax(s)===55&&segOf(m)==='people','мотор первой машины — не мощнее мотоциклетного (55 сил в 1960 году)');
   CK(motoLv(s)===3&&s.models.some(m=>isMoto(m)&&m.status==='prod'),'мотоциклетный участок стоит (ступень 1946 года); мотоцикл сразу в производстве (0.80, 5.6)');
   CK(s.rd.lvl===kbByVol(capEff(s)*12)&&s.rd.lvl>=3&&kbByVol(24000)===5&&kbByVol(5)===2&&kbByVol(1e7)===6,'своё бюро — по выпуску фирмы (ступень '+s.rd.lvl+')');
   seed(5);newGame('custom','us','','normal','Т',{y0:1960,origin:'moto'});const u=G.models[0];CK(byId(ENGINES,u.e).hp<=55&&!u.lic,'и в США мотоциклетный завод строит малолитражку ('+byId(ENGINES,u.e).hp+' л.с.)');}
  // авиазавод
  {seed(5);newGame('custom','jp','','normal','Т',{y0:1960,origin:'air'});const s=G,m=s.models[0];
   CK(s.origin==='air'&&s.dealers.jp===10&&s.rd.lvl===11&&techEarly(s)===5&&!m.lic&&!(s.partners||[]).length,'авиазавод: дилеров нет, бюро с аэродинамической трубой, узлы на пять лет раньше');
   const up=rdUpkeep(s);s.rd.lvl=4;CK(up>rdUpkeep(s)*10,'такое бюро дорого содержать ('+Math.round(up)+' в месяц)');}
  // завод грузовиков
  {seed(5);newGame('custom','jp','','normal','Т',{y0:1960,origin:'truck'});const s=G,m=s.models[0],t=s.models[1];
   CK(s.origin==='truck'&&t&&s.org2===t.id&&t.status==='prod'&&segOf(t)==='truck'&&segOf(m)!=='truck','грузовой завод: грузовик или фургон в производстве, первая машина — легковая');
   CK(t.made>0&&t.price>unitCost(t,s)&&t.vol>0&&!t.lic&&!m.lic&&learn(t)<1,'рабочие грузовик знают; цена выше себестоимости');
   CK(s.log.some(x=>/в производстве — «/.test(x.text)),'журнал первого дня называет прежнее дело');
   s.pending=[];introPapers60(s);const E=s.pending.find(p=>p.kicker==='Откуда пришла фирма');CK(E&&E.text.includes('«'+t.name+'»')&&!/Совладельцы/.test(E.text),'газета первого дня: что в производстве');}
  // экран новой игры
  {const d={sy:1960,so:'',soC:''};CK(originDraft(d,'de')==='moto'&&originDraft({so:'air',soC:'de'},'de')==='air'&&originDraft({so:'air',soC:'de'},'us')==='lic','выбор помнится для своей страны; в другой — её путь');
   const h=originPickHTML(d,'de');CK((h.match(/data-act="sorigin"/g)||[]).length===5&&/chip on" data-act="sorigin" data-v="moto"/.test(h)&&/Есть:/.test(h)&&/Нет:/.test(h)&&/Honda/.test(h),'пять кнопок, выбранная — с рассказом');
   CK(originPickHTML({sy:1946},'de')===''&&originPickHTML({sy:1895},'us')==='','до 1960 года выбора нет');}
  // подбор с запретом деталей
  {seed(5);newGame('custom','us','','normal','Т',{y0:1960});const s=G,R=designRoom(s,'people'),d=autoDesignRun('people',s,{...rivalDesign('people',1960),e:'e19'},R,(k,x)=>k!=='e'||x.hp<=30);
   CK(byId(ENGINES,d.e).hp<=30,'подбор «самой прибыльной» слушает запрет: мотор не мощнее 30 сил');}
  // правило 7: народная машина Европы — малосильная
  {const s={y:1960,m:0,country:'de'},md={e:'e19',g:'g7',c:'c9',k:'k5',b:'b9',t:'t0',w:'w11'};
   CK(weakHp(md,s,'de')===0&&weakHp(md,s,'jp')===0&&weakHp(md,s,'us')>1,'«Жук» в 24 силы: в Европе и Японии 1960 года — машина как машина, в США — слабая');
   CK(weakHp(md,{y:1985,m:0,country:'de'},'de')>0&&weakHp({...md,b:'b1',t:'t1'},s,'de')>0&&weakHp({...md,b:'b1',t:'t1'},s,'de')<weakHp({...md,b:'b1',t:'t1'},s,'us'),'к 1985 году мерка выросла (Golf — 55 сил); средний класс с 0.80 тоже меряется по своей стране: в Германии 1960 года — по Opel Rekord, в США — по Pontiac');}
  // правило 8: детали дешевеют с размером отрасли — как в США
  {const p=(c,y,o)=>partCountry(Object.assign({country:c,y,m:0},o||{}));
   CK(Math.abs(partVol(20)-0.95)<1e-9&&Math.abs(partVol(2500)-0.86)<1e-9&&Math.abs(partVol(11200)-0.80)<1e-9&&Math.abs(partVol(181000)-0.72)<1e-9&&partVol(5e6)===0.72&&partVol(0)===0.95,'лестница США: 0,95 → 0,86 → 0,80 → 0,72');
   CK(p('de',1960)<0.72&&p('de',1960)>0.4&&p('uk',1960)<0.72&&p('fr',1975)<=0.72&&p('us',1960)===0.72,'Германия, Англия, Франция 1960 года — лестница США и уровень цен страны (0.80, 5.16): '+p('de',1960).toFixed(3));
   CK(p('de',1946)===1&&p('uk',1930)===1.05&&p('de',1953)>0.5&&p('de',1953)<0.95,'до 1946 года — как было; к 1960-му — постепенно');
   CK(p('jp',1960)===1&&p('kr',1985)===1&&p('in',1990)===1,'Япония, Корея, Индия: отрасль молодая и закрытая — детали по-прежнему');
   CK(p('de',1960,{soviet:{}})===1,'плановое хозяйство правило не трогает');}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
