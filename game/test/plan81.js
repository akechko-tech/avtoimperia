// 0.81 · экономика, ТЗ 81.29–81.34, 81.23 — план министерства по истории, новая модель — в план по согласию, свободные места —
// в план первыми, рынок и цены при плане, заграница при плане, задание «Хунци», данные «Хунци», паспорт Жао Биня, деньги по строю.
//   node game/test/plan81.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
  const S=__S,load=n=>{G=migrate(S.read(n));errClear();return G;};
  const answer=s=>{let g=0;while(s.pending.length&&g++<20){const e=s.pending[0];if(e.plan80task){resolve('plan80:task:yes');continue;}if(e.plan81new){resolve('plan81:in');continue;}s.pending.shift();}};
  // ===== 81.29: партия Первого автозавода 1956–1964 с помощником =====
  {seed(3);START1895=false;BOTS_OFF=false;newGame('rao','cn','','normal','');const s=G;s.helper={on:1};const N={},capY={};
   for(let i=0;i<12*8.5&&!s.over;i++){answer(s);if(s.m===0&&s.plan80&&s.plan80.cur&&s.plan80.cur.items)N[s.y]=s.plan80.cur.items.reduce((a,it)=>a+it.n,0);capY[s.y]=capEff(s);step();}
   const R=s.plan80.res;
   CK(N[1959]>0&&N[1961]<N[1960]*0.15,'1961 год — резкий спад плана, как у FAW по истории (1 146 машин против 17 тыс.): '+N[1960]+' → '+N[1961]);
   CK(N[1962]>N[1961]*2&&N[1962]<N[1960],'1962 год — план восстанавливается, но ниже 1960-го: '+N[1962]);
   CK(N[1959]/(capY[1959]*12)>N[1963]/(capY[1963]*12)*0.9,'«большой скачок»: в 1959 году задание напряжённее, чем в 1963-м (на место мощности)');
   CK(Object.values(R).every(r=>r.f>=0.9),'план каждого года 1956–1963 выполнен (рабочих при плане не увольняют, свободные места — в план): '+Object.keys(R).map(y=>y+' '+Math.round(R[y].f*100)+'%').join(', '));
   CK(!s.over,'директора не сняли');}
  // ===== 81.29 п. 2: новая модель — в план только с согласия =====
  {seed(5);START1895=false;BOTS_OFF=true;newGame('rao','cn','','normal','');const s=G;for(let i=0;i<20;i++){answer(s);step();}
   s.m=2;const C=s.plan80.cur,n0=C.items.length,md={...s.models.find(m=>m.status==='prod'),id:s.nextId++,name:'Проба-мото',status:'prod',stock:0,made:0,legend:null};
   md.e='me13';md.b='mb0';md.c='mf5';md.w='mw3';md.g=GEARBOX.find(g=>/^mt/.test(g.id)).id;md.k='mk2';s.models.push(md);s.pending=[];planFollow80(s);
   const ev=s.pending.find(e=>e.plan81new&&e.plan81new.md===md.id);
   CK(C.items.length===n0&&ev,'мотоцикл пошёл в серию посреди года — в план сам не дописан, министерство спрашивает');
   s.pending=[ev];resolve('plan81:in');const it=C.items.find(x=>x.md===md.id);
   CK(it&&it.n<=Math.round(planNeed81(s,md,s.y)*10/12)+1,'«В план» — строка плана не больше, чем возьмёт страна: '+(it?it.n:'нет')+' (мотоциклов КНР в '+s.y+' году — '+(CN_MOTO81[s.y]||0)+')');
   const md2={...md,id:s.nextId++,name:'Проба-2'};delete md2.plan81;s.models.push(md2);s.pending=[];planFollow80(s);const ev2=s.pending.find(e=>e.plan81new&&e.plan81new.md===md2.id);s.pending=[ev2];resolve('plan81:out');
   CK(md2.plan81==='out'&&!C.items.some(x=>x.md===md2.id)&&+md2.plan===0,'«Не в план» — модель стоит: строки плана нет, выпуск ноль');
   CK(/Вне плана[\\s\\S]*Проба-2[\\s\\S]*plan81in/.test(planCardHTML(s)),'на карточке плана — модель вне плана с кнопкой «В план»');
   s.y++;s.m=0;planYear80(s);CK(!s.plan80.cur.items.some(x=>x.md===md2.id)&&s.plan80.cur.items.some(x=>x.md===md.id),'в план нового года модель вне плана не идёт, принятая — идёт');}
  // ===== сохранение автора, май 1962 → январь 1963 =====
  {seed(7);const s=load('faw-1962-05');for(let i=0;i<9;i++){answer(s);step();}const C=s.plan80.cur,nm=id=>(s.models.find(m=>m.id===id)||{}).name;
   const h0=C.items.find(x=>nm(x.md)==='H0'),hq=C.items.find(x=>nm(x.md)==='Хунци');
   CK(s.y===1963&&h0&&h0.n<=Math.round(CN_MOTO81[1963]*1.5)+1,'сохранение автора: мотоцикл H0 в плане 1963 года — '+(h0?h0.n:'?')+' (было 807 690 в 1962-м; страна выпустила 1 383)');
   CK(hq&&hq.n<=100,'«Хунци» в плане 1963 года — '+(hq?hq.n:'?')+', не больше сотни (было 1 465)');
   CK(Object.keys(s.dealers).every(c=>c===s.country||!s.dealers[c]),'дилеры в США при плане закрыты: '+JSON.stringify(s.dealers));
   CK(buyDealers(s,'us',5)===0&&impUp(s,'us')===false,'нанять дилеров и открыть импортёра за границей при плане нельзя');
   CK(/эмбарго/.test(planAbroadWhy81(s,'us'))&&/1950[\\s\\S]*1971/.test(planAbroadWhy81(s,'us')),'причина — министерство внешней торговли и эмбарго США 1950–1971');
   CK(priceQuickHTML(s)===''&&priceAllApply(s,'sales')===null,'81.31: кнопок «Цены всех моделей» при плане нет и они ничего не меняют');
   const mk=planNoteHTML(s);CK(/сданное по плану/.test(mk)&&/транспортные управления/.test(mk)&&/кнопок цены нет/.test(mk),'«Рынок» при плане: продажи — это сданное по плану, кому идут машины, цену назначает государство');
   CK(/Что в руках директора/.test(planCardHTML(s)),'на карточке плана — что может директор');}
  // ===== 81.29 п. 3: свободные места идут в план первыми =====
  {seed(9);START1895=false;BOTS_OFF=true;newGame('rao','cn','','normal','');const s=G;for(let i=0;i<20;i++){answer(s);step();}
   const C=s.plan80.cur,it=C.items[0],o=s.orders.find(q=>q.id===it.id);o.left=o.n;o.due=planEnd80(s.y);const left0=o.left,mo=o.due-mi(s);answer(s);step();
   const done=left0-o.left,sched=Math.ceil(left0/Math.max(1,mo));CK(done>sched||o.left===0||(s.last.bneck&&s.last.bneck.cap<0.99),'при свободных местах завод сдаёт по плану больше графика: '+done+' против '+sched+' по графику');}
  // ===== 81.30: задание «Хунци» — по истории =====
  {seed(11);START1895=false;BOTS_OFF=true;newGame('rao','cn','','normal','');const s=G,L=LEGEND_BY.faw_hongqi;let at=null,ev=null;
   for(let i=0;i<12*3&&!s.over;i++){const e=s.pending.find(x=>x.plan80task&&x.plan80task.leg==='faw_hongqi');if(e&&!at){at=mi(s);ev=e;}
     while(s.pending.length){const x=s.pending[0];if(x.plan80task)resolve(x.plan80task.leg==='faw_hongqi'?'plan80:task:yes':'plan80:task:later');else if(x.plan81new)resolve('plan81:in');else s.pending.shift();}step();}
   CK(at!=null&&at>=mi({y:1958,m:0}),'задание «Хунци» приходит в 1958 году, а не в 1956-м ('+(at!=null?MONTHS[at%12]+' '+(1895+Math.floor(at/12)):'не пришло')+')');
   CK(ev&&ev.plan80task.due>=mi({y:1959,m:9})&&/оплачивает министерство/.test(ev.text),'срок — к празднику 1 октября 1959 года, разработку оплачивает министерство');
   const T=s.plan80.task;CK(T&&T.leg==='faw_hongqi'&&adviceList(s).some(a=>/Задание министерства «Хунци»: до срока/.test(a.text)),'принятое задание — строкой в «Делах» с отсчётом');
   const c0=s.cash;s.pending=[];const okS=legendStart(s,'faw_hongqi');CK(okS&&Math.abs(s.cash-c0)<1&&T.paid81>0,'разработка по заданию — за счёт министерства (касса не тронута, ассигнование '+money(T.paid81||0)+')');}
  // ===== 81.33, 81.34: данные «Хунци», паспорт Жао Биня =====
  {const L=LEGEND_BY.faw_hongqi,g=byId(GEARBOX,L.d.g);CK(g&&/Двухступенчатый/.test(g.name)&&L.d.w!=='w11','«Хунци»: двухступенчатый автомат (PowerFlite), шина — без «бескамерной» ('+L.d.g+', '+L.d.w+')');
   const H=HERO_PASS80.rao,txt=JSON.stringify(H);CK(/27 декабря 1980/.test(H.leaves[1])&&/январе 1979/.test(H.leaves[1])&&!/партнёр Volkswagen/.test(txt)&&/Гэн Чжаоцзе/.test(txt)&&/Го Ли/.test(txt),'паспорт Жао Биня: даты по сверке, директора FAW после 1959 года, Volkswagen — в истории завода');}
  // ===== 81.23: деньги по строю страны =====
  {seed(13);START1895=false;BOTS_OFF=true;newGame('rao','cn','','normal','');const s=G;for(let i=0;i<14;i++){answer(s);step();}
   const h=vFin80();CK(/Ассигнования по плану/.test(h)&&/Кредит госбанка/.test(h)&&/Помощь СССР/.test(h)&&!/data-act="bond80"/.test(h)&&!/Продать долю/.test(h),'«Где взять деньги» при плане: ассигнования, госбанк, помощь СССР; без облигаций, акций и продажи доли');
   CK(bondIssue80(s,1e6)===0&&ipoDo80(s,0.1)===false,'облигации и акции при плане не выпускаются');
   const m=planAsgDo81(s);CK(/получено/.test(m)||/ещё нет|уже получено|выполнен на/.test(m),'ассигнование: '+m);
   START1895=false;newGame('custom','cn','','normal','Т',{y0:1980});const t=G;CK(!planOn(t)&&/с 1991/.test(finWhy81(t,'ipo'))&&/с 1984/.test(finWhy81(t,'bond')),'КНР после реформы: облигации — с 1984 года, акции — с 1991 года');
   newGame('custom','us','','normal','Т',{y0:1930});CK(finWhy81(G,'ipo')==='','в США 1930 года ограничений строя нет');}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);
}`);
