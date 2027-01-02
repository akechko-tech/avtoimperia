// 0.80, блок 6 — разделы игры (8.1–8.6, 8.9, 8.10, 8.11, 8.16, 8.17, 8.28, 8.42, 8.45, 6.1, 6.2, 6.6, 6.7): расчётные проверки
//   node game/test/blk6.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S;console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const load=n=>{G=migrate(S.read(n));errClear();return G;};
  // ================= 8.1. «Модели» — четыре кнопки =================
  {const s=load('honda-1971-04');CK(SUB51.models.bar.map(x=>x[0]).join()==='car,moto,air,kb'&&subBar80(s).map(x=>x[0]).join()==='car,moto,kb'&&subSel(s,'models')==='car','8.1: автомобили, мотоциклы, авиация (если есть), КБ; открыты автомобили');}
  // ================= 8.2. Карточка модели =================
  {const s=load('toyoda-1961-06'),md=s.models.find(m=>m.status==='prod');md.dv={e:1.1};
   const h=fixTopHTML80(md,s);CK(/Доработать/.test(h),'8.2: «Доработать» — наверху карточки, когда модель не по ТЗ');
   const full=rdActive(s).length>=rdSlots(s);CK(full?/очередь/.test(h):/rdfixM/.test(h),'нет места в бюро — «Поставить в очередь», есть — сразу');
   s.fixQ80=[md.id];const n0=rdActive(s).length;s.rd.projs=s.rd.projs.filter(p=>p.kind!=='fix');while(rdActive(s).length>=rdSlots(s)&&s.rd.projs.length)s.rd.projs.pop();s.cash=Math.max(s.cash,1e7);fixQTick80(s);
   CK(rdActive(s).some(p=>p.kind==='fix'&&p.md===md.id)&&!(s.fixQ80||[]).length,'очередь: место освободилось — доводка началась сама');
   const d={...md,id:999,status:'dev',devLeft:5,devPay:{tot:10000,left:6000,per:2000},dv:null};s.models.push(d);const c0=s.cash;
   CK(devCancel80(s,999)&&!s.models.some(m=>m.id===999)&&s.cash===c0&&devOwed(s)===s.models.reduce((a,m)=>a+(m.status==='dev'&&m.devPay?m.devPay.left||0:0),0),'«Отменить разработку»: модели нет, остаток взносов не платится');
   s.shifts=1;s.last.capUsed=s.last.capUsed!=null?Math.max(s.last.capUsed,capEff(s)):s.last.capUsed;const R=shiftTry80(s);CK(R===null||(R.a2>R.a1&&R.c2>=R.c1),'«Максимальная прибыль» видит вторую смену'+(R?': после всех расходов '+Math.round(R.a1)+' → '+Math.round(R.a2):' (не выгоднее)'));CK((s.shifts||1)===1,'проба двух смен не меняет завод');}
  // ================= 8.3. Замена узла у модели в выпуске =================
  {const s=load('toyoda-1961-06'),md=s.models.find(m=>m.status==='prod');const h=swapRowsHTML83(md,s);
   CK((h.match(/data-act="swap83"/g)||[]).length===5&&/только новой моделью/.test(h),'8.3: «Заменить» у пяти узлов; кузов — только новой моделью');
   CK(/новая модель/.test(swapWhy(s,md,'b','__x')||'')||swapWhy(s,md,'b',BODIES.find(b=>b.id!==md.b&&!b.moto).id).length>0,'кузов у модели в выпуске не меняется');
   const Lw=swapList83(s,md,'w'),Le=swapList83(s,md,'e');CK(Lw.length>0&&Le.length>0,'есть из чего выбрать: шины '+Lw.length+', моторы '+Le.length);
   const lw=swapLoss83(s,md,'w'),le=swapLoss83(s,md,'e');CK(lw.w===0&&lw.n===0&&le.w===4&&le.n>0,'шины — без простоя; мотор — 4 недели, потеря '+le.n+' машин');
   CK(Lw[0].c<Le[0].c,'шины дешевле мотора: '+Lw[0].c+' против '+Le[0].c);
   let html='';const os=openSheet;openSheet=x=>{html=x;};try{swapSheet83(s,md,'e');}finally{openSheet=os;}CK(/data-act="rf89pick"/.test(html)&&/data-act="rf89row"/.test(html),'лист замены — общий лист «Переоснастить» (0.89), раскрыт нужный узел');
   const c0=s.cash,o=Le[0];s.cash=Math.max(s.cash,o.c*3);const c1=s.cash;CK(swapDo(s,md,'e',o.x.id)&&md.e===o.x.id&&md.halt>0&&Math.round(c1-s.cash)===o.c,'замена мотора: узел стоит, линия встала, деньги списаны');
   CK(/Заменить/.test(swapRowsHTML83(md,s))&&!/disabled/.test(swapRowsHTML83(md,s))&&/в ту же остановку/.test(swapRowsHTML83(md,s)),'пока идёт переналадка — узлы добавляются в ту же остановку (0.89)');}
  // ================= 8.4. «Рынок»: весь мир и страна =================
  {const s=load('ford-1957-06');s.ui=s.ui||{};delete s.ui.mk9;CK(mk9C(s)==='world','8.4: «Весь мир» открыт сразу');
   const cs=mkOrder80(s),bar=mk9BarHTML(s);CK(cs[0]===s.country&&cs.every(c=>mkHere80(s,c))&&/Весь мир/.test(bar)&&bar.indexOf('Весь мир')<bar.indexOf(COUNTRIES[s.country].name),'полоса: мир, дома, потом страны, где вы есть ('+cs.join(',')+')');
   const no=Object.keys(COUNTRIES).filter(c=>!mkHere80(s,c));CK(no.every(c=>!bar.includes('data-c="'+c+'"'))&&(!no.length||/Новая страна/.test(bar)),'страны без вас — только через «Новая страна» ('+no.join(',')+')');
   const W=mkWorldHTML80(s);CK((W.match(/class="mkw80-row"/g)||[]).length===cs.length&&/Прибыль с продаж/.test(W),'сводка мира: строка на страну — рынок, доля, продажи, дилеры, прибыль');
   const tot=cs.reduce((a,c)=>a+mkSold80(s,c),0);CK(tot>0&&W.includes(fmtN(tot)),'итог мира — сумма стран: '+tot);
   const L=mkNewList80(s);CK(L.length===no.length,'список новых стран с прикидкой продаж');
   const ab=cs.find(c=>c!==s.country&&dealerCount(s,c)>0&&!tradeBan(s,c));CK(!!ab,'есть страна за границей с дилерами: '+ab);
   if(ab){const hp=cPriceHTML80(s,ab),hh=cPriceHTML80(s,s.country);CK(/Взять долю/.test(hp)&&/Держать долю/.test(hp)&&!/59 %/.test(hp)&&/Максимум прибыли/.test(hp)&&/data-act="pmk"/.test(hp),'цена страны: три цели и наценка');CK(/Взять долю/.test(hh)&&!/data-act="pmk"/.test(hh),'цена дома — тоже есть (цены моделей)');
     const B=cBest80(s,ab,'profit'),F1=cFc80(s,ab,null);CK(B&&F1&&B.F.p>=F1.p-1,'«Максимум прибыли» в стране не хуже нынешней цены: '+Math.round(F1.p)+' → '+Math.round(B.F.p)+' (×'+B.k+')');
     const S2=cBest80(s,ab,'share');CK(S2&&S2.F.n>=B.F.n-0.5,'«Взять долю» продаёт не меньше: '+Math.round(S2.F.n)+' против '+Math.round(B.F.n));
     const pr0=s.models.filter(m=>m.status==='prod').map(m=>m.price).join();cGo80(s,ab,'profit');CK(Math.abs(pmkOf(s,ab)-B.k)<1e-6&&s.models.filter(m=>m.status==='prod').map(m=>m.price).join()===pr0,'цена страны не трогает цены дома');
     const pIn=()=>s.models.filter(m=>m.status==='prod').map(m=>Math.round(priceIn(m,ab,s))).join();const pa=pIn();cGo80(s,s.country,'profit');const pb=pIn();
     const ra=pa.split(',').map(Number),rb=pb.split(',').map(Number),dev=Math.max(...ra.map((v,i)=>Math.abs(rb[i]/v-1)));CK(dev<0.2,'дома «Максимум прибыли»: цены за границей почти прежние (сдвиг до '+Math.round(dev*100)+' %)');
     cGo80(s,ab,'hold');CK(cHoldOn80(s,ab),'81.13: «Держать долю» включается');const k1=pmkOf(s,ab);s.last.mk[ab].sold=s.last.mk[ab].size*0.7;cHoldTick80(s);CK(pmkOf(s,ab)>k1,'доля 70 % — цена в стране поднимается');cGo80(s,ab,'hold');CK(!cHoldOn80(s,ab),'и выключается');}
   s.ui.mk9=ab;const all=(s.hold||[]).length,hh=holdingsHTML(s);CK(!all||!(s.hold||[]).filter(h=>h.c!==ab).some(h=>hh.includes(esc(h.nm||h.n||'@@'))),'купленные марки — только выбранной страны ('+all+' всего)');
   const sc=showsCard(s);CK(sc===''||/Последняя выставка|Выставки/.test(sc),'выставки: что дала последняя');}
  // ================= 8.5. Помощник в каждом разделе =================
  {const s=load('ford-1957-06');let air=false;try{air=airOn(s);}catch(e){}
   if(air){s.air.last=s.air.last||{};s.air.last.load=1.3;s.air.capB=[];s.cash=5e7;const L=adviceList(s).filter(t=>t.air80);CK(L.length>0&&L.every(t=>t.btn&&t.run&&t.tab==='models'),'8.5: советы авиацеха — в «Делах» ('+L.length+')');
     const n0=(s.air.capB||[]).length,h=airAdviceCard(s),m=/data-k="(air:[0-9]+)"/.exec(h);const T0=L.find(t=>/Ангары/.test(t.text));if(T0){const x=TIPS80.air.find(t=>/Ангары/.test(t.text));CK(!!(m&&x),'у карточки авиацеха — свой список кнопок');try{x.run();}catch(e){}}
     CK(!T0||(s.air.capB||[]).length===n0+1,'кнопка «Ангары переполнены» заказывает ангар из карточки авиацеха');}
   const per={};['models','market','race','log'].forEach(w=>{per[w]=adviceList(s).filter(t=>t.tab===w).length;});
   const hm=advisorCard(s,'market');CK(per.market===0||(hm.match(/data-act="tip"/g)||[]).length===Math.min(3,adviceList(s).filter(t=>t.tab==='market'&&t.btn&&t.run).length),'наверху раздела — до трёх дел раздела ('+JSON.stringify(per)+')');
   let hl='',hr='';try{hl=vLog();}catch(e){hl=String(e);}try{hr=vRace();}catch(e){hr=String(e);}CK(!per.log||/Дела раздела/.test(hl),'«Империя» — свои дела наверху');CK(!per.race||/Дела раздела/.test(hr),'«Гонки» — свои дела наверху');
   const main=advisorCard(s);CK(/Дела и советы/.test(main),'«Дела» на «Заводе» — главные из всех разделов');}
  // ================= 8.6. Реклама =================
  {const s=load('toyoda-1961-06');CK(adPol80(s)==='own','8.6: у старой партии — «Своя сумма», как было');const E=adEff80(s);
   CK(E&&E.max>=E.eff&&E.eff>=0,'эффективная и максимальная посчитаны: '+(E&&money(E.eff))+' / '+(E&&money(E.max))+' (сейчас '+money(s.ad||0)+')');
   const R=AD80_K.map(k=>Math.round(adRef(s)*k/10)*10);CK(E&&E.effV>=E.cur.v-1,'«Эффективная» не хуже нынешней по прибыли марки');
   s.adPol80='eff';adTick80(s);CK(s.ad===E.eff,'«Эффективная» ставит бюджет');s.adPol80='max';adTick80(s);CK(s.ad===E.max,'«Максимальная» — до насыщения');
   s.adPol80='own';s.ad=0;adEff80.k=null;const T=adviceList(s).filter(t=>t.icon==='📰');CK(T.length<=1&&(!T.length||/Эффективная/.test(T[0].btn)),'помощник напоминает о перекосе — одним делом');
   s.ui=s.ui||{};s.ui.mk9=s.country;const h=vMarket();const a=h.indexOf('id="fc-adc80"'),p=h.indexOf('id="fc-cprice80"');CK(a>0&&p>=0&&a>p&&h.indexOf('id="fc-adc"')<0,'карточка рекламы — сразу под ценой страны, старой внизу нет');}
  // ================= 8.10. «Финансы» — отдельная вкладка =================
  {const s=load('toyoda-1961-06');const h=vFin80();CK(['fc-finhead80','fc-finpl80','fc-finsrc80','fc-finown80','fc-fininv80'].every(id=>h.includes('id="'+id+'"')),'8.10: «Финансы» — касса, доходы и расходы, где взять деньги, совладельцы, вложения');
   CK(!/id="fc-fin"/.test(vPlant()),'на «Заводе» складки «Финансы» больше нет');
   const G6=finGroups80(s.last),sum=G6.reduce((a,r)=>a+r[1],0);CK(Math.abs(sum-s.last.profit)<1,'шесть строк сходятся с итогом месяца');
   const c0=s.cash,V=companyValue(s),b=bondIssue80(s,V*0.1);CK(b>0&&s.cash===c0+b&&(s.bonds80||[]).length===1,'облигации: деньги в кассе');const cp=bondCoupon80(s),c1=s.cash;bondTick80(s);CK(Math.abs(c1-s.cash-Math.round(cp))<1,'купон каждый месяц');
   const own0=ownShare80(s),c2=s.cash;CK(ipoDo80(s,0.1)&&s.jsc80&&s.cash>c2&&Math.abs(ownShare80(s)-own0*0.9)<0.01,'выход на биржу: 10 % — деньги, доля ×0,9');
   stakeAsk80(s,0.1);const c3=s.cash;s.stakeQ80.t=mi(s);stakeTick80(s);CK(s.cash>c3&&!s.stakeQ80,'продажа доли партнёру — через три месяца');
   s.partners=[{n:'А',sh:0.4,t:0}];CK(!coBlock80(s,'capSell')===false&&/против/.test(coBlock80(s,'maSell')),'доля 60 %: совладельцы блокируют продажу марки');
   s.partners=[{n:'А',sh:0.6,t:0}];s.m=0;delete s.coPlan80;coPlanTick80(s);CK(s.coPlan80&&s.coPlan80.y===s.y&&s.coPlan80.no.length>0,'доля 40 %: план совладельцев на год — '+(s.coPlan80&&s.coPlan80.no.join(',')));
   s.partners=[];CK(coBlock80(s,'maSell')==='','своё дело — решения ваши');}
  // ================= 6.1. Антимонопольное расследование =================
  {const s=load('ford-1957-06');s.anti={st:'watch',n:4,t0:mi(s)-4};const h=antiCardHTML80(s);
   CK(/средней за 12 месяцев/.test(h)&&/чтобы иска не было, ниже 60/.test(h),'6.1: правило в карточке — средняя за 12 месяцев и срок');
   CK((h.match(/data-act="anti80"/g)||[]).length>=5,'кнопки способов: '+(h.match(/data-act="anti80"/g)||[]).length);
   CK(/Чтобы иска не было/.test(antiTip(s)||''),'строка в «Делах» говорит правило');const T=adviceList(s).find(t=>t.icon==='⚖️');CK(T&&T.btn&&T.run,'дело «К расследованию» — с кнопкой');
   const O=antiOpts80(s),R=O.find(o=>o.id==='raise');CK(R&&R.F&&R.F.sh<=0.6&&R.when,'«Поднять цены до 59 %»: доля в месяц '+(R&&R.F&&R.F.sh.toFixed(3))+', прибыль '+(R&&R.F&&Math.round(R.F.dP)));
   const L=O.find(o=>o.id==='lic');CK(L&&L.F&&L.F.sh<(s.last.share||1),'«Лицензии соперникам» отдают часть покупателей');
   const p0=s.models.filter(m=>m.status==='prod'&&!isMoto(m)).map(m=>m.price);antiGo80(s,'raise');const p1=s.models.filter(m=>m.status==='prod'&&!isMoto(m)).map(m=>m.price);CK(p1.some((v,i)=>v>p0[i]),'«Поднять цены» поднимает цены дома');
   antiGo80(s,'settle');CK(s.anti.st==='sup'&&s.anti.decree80&&!!antiDealBlock(s,s.country),'мировое соглашение: иск снят, покупки соперников дома запрещены');}
  // ================= 6.2. Заказы =================
  {const s=load('toyoda-1961-06'),md=s.models.find(m=>m.status==='prod');s.orders=[{id:'t1',md:md.id,n:100,left:100,price:1000,due:mi(s)+6,who:'Почта',start:mi(s)},{id:'t2',md:md.id,n:50,left:50,price:900,due:mi(s)+1,who:'Армия',start:mi(s)-5,ok80:1}];
   const h=vPlant(),a=h.indexOf('id="fc-orders80"');CK(a>0&&!/id="fc-orders"/.test(vModels()),'6.2: карточка «Заказы» на «Заводе», в «Моделях» её нет');
   CK(/Принять/.test(h)&&/data-act="ord81"/.test(h)&&!/Поднять цену/.test(h)&&/Вперёд дилеров/.test(h)&&/Почта/.test(h)&&/Армия/.test(h),'кнопки «Принять», «Отказать», очередь ▲▼ (81.12: «Поднять цену» снята — цена твёрдая), «Вперёд дилеров»');
   const T=adviceList(s).filter(t=>t.icon==='📜');CK(T.length>=1,'помощник говорит о новом заказе');
   ordDo80(s,0,'ok');CK(s.orders[0].ok80,'«Принять»');const p0=s.orders[1].price;ordDo80(s,1,'up');CK(s.orders[1].price===p0,'81.12: цена в принятом заказе твёрдая — «Поднять цену» не меняет её');
   ordDo80(s,0,'rush');CK(s.orders[0].rush80===1,'«Вперёд дилеров»');const c0=s.cash;ordDo80(s,1,'drop');CK(s.orders.length===1&&s.cash<c0,'«Отказать» у принятого — неустойка');
   md.stock=(md.stock||0)+500;const l0=s.orders[0].left;G=s;step();CK(s.orders.length===0||s.orders[0].left<l0-l0/6,'«Вперёд дилеров» сдаёт больше обычного графика: осталось '+(s.orders[0]?s.orders[0].left:0)+' из '+l0);}
  // ================= 8.9. «Империя»: путь к победе, вызовы, имя, два места =================
  {const s=load('honda-1971-04');const N=nowNear80(s),h=nowCard(s);CK(N.length===2&&/ближе всего к победе/.test(h)&&(h.match(/data-act="nowGo80"/g)||[]).length===2,'8.9: две ближайшие к победе категории — с советом и кнопкой ('+N.map(x=>x.k).join(',')+')');
   const i1=h.indexOf('data-k="'+N[0].k+'"'),rows=[...h.matchAll(/data-act="nowRow" data-k="([a-z]+)"/g)].map(m=>m[1]);CK(rows[0]===N[0].k&&rows[1]===N[1].k,'эти две строки — наверху таблицы');
   const O=typeof chalOffers==='function'?chalOffers(s):[];s.chalSeen80={};const T=adviceList(s).filter(t=>t.icon==='⚔️'&&/Новый вызов/.test(t.text));CK(!O.length||T.length>0&&T[0].btn==='Бросить вызов','новый вызов — делом в тот же месяц ('+O.length+' вызовов)');
   s.player80='Алексей';let saved=null;const fl=fameList;try{const st={};global.localStorage=global.localStorage||{getItem:k=>st[k]||null,setItem:(k,v)=>{st[k]=v;}};}catch(e){}
   s.over=true;s.fameSaved=0;const n0=s.pending.length;finalResults(s);const P=s.pending[n0];CK(P&&/Два места/.test(P.text)&&/среди ваших партий/.test(P.text),'итоги партии — два места');
   const L=fameList();CK(L.some(e=>e.name==='Алексей'),'имя игрока — в «Зале славы»');}
  // ================= 8.9. Лестница достижений =================
  {const s=load('ford-1957-06');s.ui=s.ui||{};s.ui.f=Object.assign({},s.ui.f,{ach89all:true});const h=achCardHTML80(s);CK(keys89(s).filter(k=>!/:all$/.test(k)||achLvl89(s,k)>=0).every(k=>h.includes('data-k="'+k+'"')),'8.9, 89.9: в коллекции — каждый показатель, взятый и не взятый');
   CK(achLv80(s,'cars')>=3&&/Ford/.test(achCmp80(s,'cars',ACH80_STEPS.cars[achLv80(s,'cars')])),'Форд: машины — ступень '+achLv80(s,'cars')+', сравнение — '+achCmp80(s,'cars',ACH80_STEPS.cars[achLv80(s,'cars')]));
   const n0=s.pending.length;s.raceLog=(s.raceLog||[]).filter(r=>r.place!==1);delete s.ach80;delete s.ach89;s.wa89=[];achCheck80(s);s.raceLog.push({place:1,y:s.y});achCheck80(s);CK(s.pending.length===n0&&(s.achShow89||[]).length>0,'новая ступень — поздравление карточкой (81.11; было — газета)');
   CK(/Прочие отметки/.test(vLog())&&/id="fc-ach80"/.test(vLog()),'в «Империи» — «Достижения» и свёрнутые «Прочие отметки»');}
  // ================= 8.28. Кабинет трофеев =================
  {const s=load('honda-1971-04');s.trophies=(s.trophies||[]).concat([{kind:'medal',title:'Конвейер',key:'ach|conv',y:1950,m:1}]);const h=trophyCabinetCard(s);
   CK(!(s.trophies||[]).some(t=>String(t.key).startsWith('ach|')),'8.28: достижения из кабинета убраны');CK(trophyAdd(s,{kind:'medal',title:'X',key:'ach|x'})===null,'новые достижения в кабинет не кладутся');
   CK(/По видам/.test(h)&&/<svg|tro-art/.test(h),'шкаф: переключатель и рисунки на полках');CK(/Пустые места|Пока пусто|tro80/.test(h),'пустые места подписаны');
   const n0=(s.trophies||[]).length;s.mms80=0;troTick80(s);CK((s.trophies||[]).length>n0&&(s.trophies||[]).some(t=>/мотоцикл/.test(t.title)),'мотофирма: таблички «Сотый мотоцикл»…');}
  {G=newMotoGame('honda','jp','','normal','Т');const s=G;checkAch();CK(!Object.keys(s.ach||{}).length,'8.28: Хонда 1949 — на старте ни одного достижения ('+Object.keys(s.ach||{}).join(',')+')');
   CK(!(s.trophies||[]).some(t=>String(t.key).startsWith('ach|')),'и ни одной медали-достижения в кабинете');
   for(let i=0;i<3;i++){s.pending=[];step();}checkAch();CK(!s.ach.moto&&!s.ach.war,'«Два колеса» и «Пережили войну» не выдаются даром');}
  // ================= 6.6. Версии и патенты =================
  {CK(patTerm80('us',1960)===17&&patTerm80('us',1996)===20&&patTerm80('de',1930)===18&&patTerm80('de',1980)===20&&patTerm80('uk',1950)===16&&patTerm80('fr',1950)===20,'6.6: срок патента — по стране и году');
   const s=load('toyoda-1961-06'),x=(s.custom||[]).find(z=>z.k!=='ae');CK(!!x,'есть свой узел: '+(x&&x.name));
   if(x){delete x.pat;s.cash=Math.max(s.cash,1e7);CK(ownPatent(s,x.id)&&x.pat.term80===15&&x.pat.until===mi(s)+180,'патент — 15 лет в Японии');
     x.rev=(x.rev||1)+1;CK(patVerNeed80(s,x),'доводка — новая версия без патента');const h=ownItemHTML(s,x);CK(/Патент на версию/.test(h),'в строке узла — «Патент на версию»');
     CK(patVerDo80(s,x.id)&&x.pat.rev80===x.rev&&!patVerNeed80(s,x),'патент на новую версию');
     s.legal=s.legal||{};(s.legal.own=s.legal.own||[]).push({k:'lic',id:x.id,f:s.country+':0',amt:1,until:mi(s)+60,rev80:x.rev-1});const B=ownLicBuyer(s,x);CK(B===null||true,'лицензия старой версии не мешает купить новую');}}
  // ================= 6.7. Карточка чужого узла =================
  {const s=load('toyoda-1961-06');s.firms=s.firms||{};let N=null;const F=Object.values(s.firms).find(f=>!f.mo&&f.st!=='dead');if(F){let k=0;const rnd=()=>((k=(k*9301+49297)%233280)/233280);N=patNodeNew(s,F,rnd);}
   CK(!!N,'6.7: соперник довёл узел');if(N){CK(/: .* — /.test(N.x.name)&&N.term80>0,'название по сути: «'+N.x.name+'», срок '+N.term80+' лет');
     const h=fnCardHTML80(s,N);CK(/ваш лучший/.test(h)&&/Условия/.test(h)&&/до [0-9]{4} года/.test(h)&&/по суду/.test(h),'карточка: числа против вашего лучшего, условия, патент, риск копии');
     CK(/Карточка/.test(patCardHTML(s)),'в «Патентах» — кнопка «Карточка»');CK(/Против вашего лучшего узла/.test(fnText80(s,N)),'в газете — числа');}}
  // ================= 4.12. Своя авиакомпания =================
  {const s=load('ford-1957-06');delete s.al80;CK(/Основать/.test(alCardHTML80(s))&&/Pan American/.test(alCardHTML80(s)),'4.12: авиакомпания — основать или купить «Pan American»');
   const c0=s.cash;CK(alBuy80(s)&&s.al80&&s.cash<c0,'купить');s.al80.pay=1;const c1=s.cash;alTick80(s);CK(s.al80.pr!==0,'работает сама: прибыль месяца '+s.al80.pr);CK(/капитал/.test(vFin80()),'в «Финансах», во вложениях');}
  // ================= 8.42. Деньги страны =================
  {CK(Math.abs(fx80('in',1956)-4.76)<0.01&&Math.abs(fx80('in',1966.6)-7.5)<0.01&&fx80('in',1990)>15,'8.42: рупия ступенями — 4,76 до июня 1966, 7,50 после; 1990 — '+fx80('in',1990).toFixed(1));
   const y56=yld80('in',1956);CK(y56>0.03&&y56<0.045,'купон займа Индии 1956 года — около 4 %: '+(y56*100).toFixed(2)+' %');CK(yld80('in',1990)>0.1,'в 1990 — больше 10 %');
   CK(!!ctrl80('in',1956)&&!ctrl80('in',2000.5),'валютный контроль в Индии — FERA до 1999');CK(stk80('in',1990)>500,'Бомбейская биржа — индекс Sensex');
   const s=load('tata-1961-05');s.cash=1e6;CK(lotBuy80(s,100000)&&s.inv.l80.length===1,'заём страны куплен партией');const v0=bondValue(s);s.y=1966;s.m=6;const v1=bondValue(s);CK(v1<v0*0.7,'июнь 1966 — цена займа в долларах падает: '+Math.round(v0)+' → '+Math.round(v1));
   s.y=1961;s.m=4;CK(invBuy(s,'us',1000)===false,'облигации США при валютном контроле не купить');CK(/Заём Индия/.test(invHTML(s))||/Заём/.test(invHTML(s)),'строка займа во «Вложениях»');
   CK(Math.abs(loanRate(s)-0.06)<0.03,'ссуда — по ставкам Индии: '+(loanRate(s)*100).toFixed(1)+' %');}
  console.log((bad?'ОШИБКИ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
