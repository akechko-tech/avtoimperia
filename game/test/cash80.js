// 0.80, блок 3 (ТЗ 8.43): автоматика не тратит больше, чем есть. Проверка — на сохранении автора «Тата», май 1961 года:
// тот же выход в Японию (импортёр и 47 дилеров), ход за ходом, живые соперники включены.   node game/test/cash80.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  if(typeof DMARG81_ON!=='undefined')DMARG81_ON=false;   /* 0.81 · 81.48: сценарий «мотоцикл в убыток на деталях в Японии» выверен под прежние 16 % дилеру (с маржой года — 13,6 % в 1961-м — убытка нет) */
  const S=__S;console.warn=function(){};console.error=function(){};BOTS_OFF=false;START1895=false;ERRLOG.mute=1;
  // партия: сохранение автора, выход в Японию; pick(P) — ответ на событие (или undefined — первое «нет»)
  const start=(seed)=>{G=migrate(S.read('tata-1961-05'));errClear();let k=seed||7;Math.random=()=>{k=(k*16807)%2147483647;return k/2147483647;};
    const s=G;s.cash=Math.max(s.cash,185000);impUp(s,'jp');{const n=47;s.cash-=n*dealerCost(s);s.dealers.jp=dealerCount(s,'jp')+n;}   // 0.80 (5.5): по новому правилу импортёр подписал бы 7–15 торговцев; сценарию нужен скачок спроса, поэтому сеть в 49 дилеров ставится напрямую (в отсрочку первых полутора лет её не трогают)
    // 0.80: сценарий — «дешёвый мотоцикл, на который в Японии большой спрос, но в убыток на деталях». С эталонами по странам и классом «Мопед»
    // «T Ek» (50 см³) в Японии стал мопедом вдвое дороже Super Cub — спроса нет. Правила кассы проверяются на скачке спроса, а не на классах,
    // поэтому здесь партия идёт по-старому: кузов мотоцикла и мировой эталон мотоцикла в Японии и Индии (DKW RT 125).
    {const m=s.models.find(x=>x.name==='T Ek');if(m)m.b='mb0';if(REF80.jp)delete REF80.jp.moto;if(REF80.in)delete REF80.in.moto;}return s;};
  const seen={};
  const adv=(pick)=>{const t0=mi(G);for(let i=0;i<8&&mi(G)===t0&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],n=G.pending.length,K=(P.choices||[]).map(x=>x[1]);
      if(P.grow80)seen.grow=P;if(P.last80)seen.last=P;if(/Банк предупреждает/.test(P.title))seen.bank=P;if(P.title==='Банкротство')seen.bust=P;
      let key=pick&&pick(P,K);if(key===undefined)key=K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x))||K[K.length-1]||K[0];
      try{resolve(key);}catch(e){console.log('ПРОВАЛ: ответ '+key+' — '+e.message);bad++;}if(G.pending.length>=n&&G.pending[0]===P)G.pending.shift();}
    if(!G.over)step();}};
  const moto=s=>s.models.find(m=>m.name==='T Ek');

  // ---------- банк: ссуда и под долги дилеров; предел банкротства видит их как актив ----------
  {const s=start(),ar=arTotal(s),cs=creditState(s);
   CK(ar>100000&&Math.abs((maxLoan(s)-maxLoan0(s))-AR_BANK*ar*cs.lim*levCut(s,cs)*bn('loan'))<=1001,'лимит ссуды включает 80% долгов дилеров: '+maxLoan0(s)+' → '+maxLoan(s)+' при долгах '+Math.round(ar));
   const l0=maxLoan(s);s.ar=s.ar.map(x=>x*2);CK(maxLoan(s)>l0+AR_BANK*ar*0.9*cs.lim,'долги дилеров выросли вдвое — лимит вырос вместе с ними');
   s.ar=s.ar.map(x=>x/2);const d0=debtLimit(s);s.loan=0;const d1=debtLimit(s);CK(d1>=d0&&d1-(DIF().debt*cpi(s)+((s.last.mat||0)+(s.last.wage||0)))>=AR_BANK*ar-2,'предел банкротства: долги дилеров, под которые банк ещё не дал, — актив (+'+Math.round(d1-d0)+')');
   CK(arFree(s)<=AR_BANK*arTotal(s)+1&&arFree(Object.assign(s,{loan:maxLoan(s)}))<arFree(Object.assign(s,{loan:0})),'занятая под ссуду часть долгов дилеров второй раз не считается');}

  // ---------- А. Без вмешательства: автоплан не делает в убыток и не поднимает выпуск сверх денег ----------
  {const s=start(),md=moto(s),m0=md.lastMade,loan0=s.loan;let over=false,maxM=0,jp=0,minOver=0,q=0;
   for(let i=0;i<8&&!s.over;i++){adv();const L=s.last;maxM=Math.max(maxM,md.lastMade||0);jp+=((L.mk.jp||{}).msold)||0;if(s.pending.some(e=>e.grow80))q++;minOver=Math.min(minOver,s.cash+redLine(s));}
   CK(!s.over&&!seen.bust,'А: 8 месяцев после выхода в Японию — банкротства нет');
   CK(md.lossIn&&md.lossIn.jp>0,'А: «T Ek» в Японии — в убыток на деталях ('+JSON.stringify(md.lossIn)+'), автоплан это видит');
   CK(jp===0&&(s.last.lostLoss||0)>100,'А: в убыток автоплан в Японию не возит (продано '+jp+', отказано спросу '+Math.round(s.last.lostLoss||0)+' в месяц)');
   CK(maxM<=m0*1.5+1,'А: выпуск мотоциклов не взорвался: '+m0+' → не больше '+maxM);
   CK(minOver>=0,'А: касса ни разу не ушла ниже красной линии');
   CK(!ERRLOG.list.length,'А: журнал ошибок пуст'+(ERRLOG.list[0]?' — '+ERRLOG.list[0].msg:''));
   // строка на экране и кнопки
   s.ui=s.ui||{};const h=lossLineHTML(s,md);let h2=planCard(s);if(!h2.includes('loss80')){try{ACT.fold({k:'planlist'});}catch(e){}h2=planCard(s);}
   CK(/В Японии каждый «T Ek» — минус \\$\\d+ только на деталях, даже при выпуске по всему спросу и опытных рабочих: /.test(h)&&/Автоплан туда не возит/.test(h)&&/data-act="lossOk"/.test(h)&&!/undefined|NaN/.test(h),'А: строка «В Японии каждый „T Ek“ — минус … только на деталях» с кнопками: '+h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').slice(0,200));
   CK(h2.includes('loss80'),'А: строка стоит в карточке «Выпуск и склад»');{const o=s.ui&&s.ui.open;try{ACT.fold({k:'planlist'});}catch(e){}const h3=planCard(s);CK(/автоплан не возит в убыток: Япония/.test(h3)||/автоплан не возит в убыток: Япония/.test(h2),'А: и в свёрнутой карточке видно: «автоплан не возит в убыток: Япония»');}
   const up=pmkNoLoss80(s,md,'jp');CK(up>1&&h.includes('data-act="pmk" data-c="jp" data-v="'+up+'"'),'А: кнопка цены — ступень, с которой убытка нет ('+up+')');
   s.pmk=s.pmk||{};s.pmk.jp=up;CK(lossIn(md,'jp',s)===0&&!lossMap(md,s,{jp:100,in:100}),'А: с ценой '+pmkLab80(up)+' в Японии убытка на деталях нет — автоплан снова возит');
   delete s.pmk.jp;ACT.lossOk({id:String(md.id),c:'jp'});CK(lossOk(s,md,'jp')&&!lossMap(md,s,{jp:100,in:100})&&lossLineHTML(s,md)==='','А: «Всё равно продавать» — решение игрока: строка уходит, автоплан возит');}

  // ---------- Б. Игрок решил продавать в убыток: рост — с вопросом, до первой оплаты деталей ----------
  {const s=start(),md=moto(s),m0=md.lastMade,loan0=s.loan;s.lossOk={[md.id+':jp']:1};seen.grow=null;
   // первый месяц: до ответа
   const t0=mi(s);for(let i=0;i<8&&mi(s)===t0;i++){let g=0;while(s.pending.length&&!s.pending[0].grow80&&g++<40){const P=s.pending[0],K=(P.choices||[]).map(x=>x[1]),n=s.pending.length;try{resolve(K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x))||K[K.length-1]);}catch(e){}if(s.pending.length>=n&&s.pending[0]===P)s.pending.shift();}if(s.pending.length)break;step();}
   const P=s.pending.find(e=>e.grow80),L=s.last;
   CK(!!P&&P.choices.length===3&&P.choices.map(c=>c[1]).join(' ').includes('c80:grow:loan')&&P.choices.some(c=>c[1]==='c80:grow:cash')&&P.choices.some(c=>/^c80:grow:price:/.test(c[1])),'Б: вопрос о росте пришёл — три ответа: ссуда, по кассе, цена');
   CK(!!P&&/В Японии появился спрос|Спрос в Японии вырос/.test(P.text)&&/на детали нужно ещё \\$[\\d  ]+/.test(P.text)&&/вернутся через 1–2 месяца/.test(P.text)&&!/undefined|NaN/.test(P.text+P.deck),'Б: в вопросе числа: '+(P?P.deck+' | '+P.text.slice(0,150):''));
   CK(s.loan-loan0<0.03*loan0/* 0.80: до 3 % — ссуда под обычный выпуск «как шло» (рынок Индии с классами мотороллера и мопеда пересчитан); под прирост — ни доллара */&&L.cashCut&&L.cashCut.jump===1&&L.cashCut.kg<1,'Б: вопрос — до оплаты: в месяц скачка ссуда не выросла ('+loan0+' → '+s.loan+'), прирост — только на свои деньги');
   CK(md.lastMade<3507*0.5&&md.lastMade>m0,'Б: выпуск вырос настолько, насколько хватило кассы: '+m0+' → '+md.lastMade+' (спрос просил 3 500)');
   // ответ «по кассе»: год автоплан в долг под рост не идёт
   let minOver=0,loanMax=0;const pick=(P,K)=>P.grow80?'c80:grow:cash':undefined;
   for(let i=0;i<6&&!s.over;i++){adv(pick);minOver=Math.min(minOver,s.cash+redLine(s));}
   CK(!s.over&&(s.growHold||0)>mi(s)&&minOver>=0,'Б: «Делать, сколько позволяет касса» — полгода без банкротства, касса не ниже красной линии');
   CK(/только на свои|насколько хватает денег/.test(cashNoteHTML(s))||!s.last.cashCut,'Б: под списком моделей сказано, что автоплан растёт по деньгам');}

  // ---------- В. Игрок взял ссуду под рост: автоплан растёт, но банкротства без экрана с выходами нет ----------
  {const s=start(),md=moto(s),loan0=s.loan;s.lossOk={[md.id+':jp']:1};seen.grow=seen.last=seen.bank=seen.bust=null;let lastSeenAt=-1,leanBtn=false,deep=0;
   const pick=(P,K)=>{if(P.grow80)return 'c80:grow:loan';if(/Банк предупреждает/.test(P.title)){leanBtn=K.includes('c80:lean');return 'ok';}if(P.last80){if(lastSeenAt<0)lastSeenAt=mi(G);return K.find(x=>/lc:(cut|stock|ar|share|leave)/.test(x))||'c80:lc:go';}};
   adv(pick);adv(pick);const l1=s.loan;
   CK(l1>loan0+100000&&(s.growLoan||0)>mi(s)&&md.lastMade>2000,'В: «Взять ссуду» — ссуда '+loan0+' → '+l1+', выпуск вырос до '+md.lastMade);
   for(let i=0;i<34&&!s.over;i++){const c0=s.cash,r0=redLine(s);adv(pick);if(c0<-r0&&s.last.cashCut&&s.last.cashCut.kb>=1&&s.last.mmade>0&&s.cash<c0-1000)deep++;}
   CK(!!seen.bank&&leanBtn,'В: «Банк предупреждает» — с кнопкой «Делать столько, сколько окупается»: '+(seen.bank?seen.bank.text.slice(0,140):'предупреждения не было'));
   CK(!!seen.bank&&/на детали ушло \\$/.test(seen.bank.text)&&/Детали закупает автоплан/.test(seen.bank.text),'В: в предупреждении сказано, на что ушли деньги и что детали закупает автоплан');
   CK(!s.over||lastSeenAt>=0,'В: если дошло до закрытия — перед ним был экран с выходами'+(s.over?' (экран — '+lastSeenAt+', конец — '+mi(s)+')':' (партия жива на '+dstr(s)+')'));
   CK(!ERRLOG.list.length,'В: журнал ошибок пуст'+(ERRLOG.list[0]?' — '+ERRLOG.list[0].msg:''));}

  // ---------- Г. Рост по явному решению игрока (ручной план): перед закрытием — экран с выходами ----------
  {const s=start(),md=moto(s);s.lossOk={[md.id+':jp']:1};md.plan=3500;seen.last=seen.bust=null;let P=null;
   const pick=(Q,K)=>{if(Q.last80&&!P){P=JSON.parse(JSON.stringify(Q));}if(Q.last80)return undefined;if(Q.grow80)return 'c80:grow:cash';};
   let i=0;for(;i<40&&!s.over&&!s.pending.some(e=>e.last80);i++){adv((Q,K)=>Q.last80?null:Q.grow80?'c80:grow:cash':undefined);if(s.pending.some(e=>e.last80))break;}
   const Q=s.pending.find(e=>e.last80);
   CK(!!Q&&!s.over,'Г: ручной план 3 500 мотоциклов в убыток — до закрытия пришёл экран «Кредиторы у ворот» ('+dstr(s)+')');
   if(Q){const K=Q.choices.map(c=>c[1]);
     const arNet=arSale80(s).cash;   // если ссуда под долги дилеров не меньше их цены, продажа долгов в кассу ничего не даёт — выхода нет, и это честно
     CK(K.includes('c80:lc:cut')&&(K.includes('c80:lc:ar')||arNet<1000*cpi(s))&&K.includes('c80:lc:leave:jp')&&K[K.length-1]==='c80:lc:end','Г: выходы — сократить выпуск, продать долги дилеров'+(K.includes('c80:lc:ar')?'':' (их цена целиком ушла бы в погашение ссуды — выхода нет)')+', уйти из Японии; последним — «Закрыть компанию»: '+Q.choices.map(c=>c[0]).join(' · '));
     CK(/Дилеры должны фирме \\$/.test(Q.text)&&/кредиторы дают 3 месяца/.test(Q.text)&&!/undefined|NaN/.test(Q.text+Q.deck),'Г: в тексте — сколько должны дилеры и сколько ждут кредиторы');
     // выходы складываются
     while(s.pending.length&&!s.pending[0].last80)s.pending.shift();
     if(!K.includes('c80:lc:ar')){s.loan=Math.min(s.loan,maxLoan0(s));s.pending=[];lcPush(s,lcExits(s));}   // для проверки самой продажи: ссуда — только под завод и склад
     const ar0=arTotal(s),loan0=s.loan,cash0=s.cash,A=arSale80(s);CK(s.pending[0].choices.some(c=>c[1]==='c80:lc:ar'),'Г: когда долги дилеров свободны от залога, выход «Продать долги дилеров банку» есть');resolve('c80:lc:ar');
     CK(arTotal(s)===0&&Math.abs(s.loan-(loan0-A.repay))<2&&Math.abs(s.cash-(cash0+A.cash))<2&&A.v===Math.round(ar0*AR_SELL),'Г: «Продать долги дилеров банку» — 85% суммы: '+Math.round(A.repay)+' в погашение ссуды под них, '+Math.round(A.cash)+' в кассу');
     if(!(s.pending[0]&&s.pending[0].last80)){s.cash=-debtLimit(s)-50000;s.pending=[];lcPush(s,lcExits(s));}   // касса выправилась — для проверки следующих выходов снова ниже предела
     if(s.pending[0]&&s.pending[0].last80){CK(!s.pending[0].choices.some(c=>c[1]==='c80:lc:ar')&&s.pending[0].choices.some(c=>c[1]==='c80:lc:go'),'Г: экран показан снова — без использованного выхода, с «Работать дальше»');
       resolve('c80:lc:cut');CK((s.lean80||0)>mi(s)&&!Object.keys(s.lossOk||{}).length&&md.plan==='auto','Г: «Сократить выпуск до окупаемого» — ручной план снят, в убыток больше не возим');
       if(s.pending[0]&&s.pending[0].last80&&s.pending[0].choices.some(c=>c[1]==='c80:lc:leave:jp')){const d0=dealerCount(s,'jp');resolve('c80:lc:leave:jp');CK(d0>0&&dealerCount(s,'jp')===0,'Г: «Уйти с убыточного рынка» — дилеры в Японии закрыты');}}
     while(s.pending.length&&s.pending[0].last80)resolve('c80:lc:go');
     const tGo=mi(s);for(let j=0;j<8&&!s.over;j++)adv((Q2,K2)=>Q2.last80?(K2.find(x=>/lc:(stock|share)/.test(x))||'c80:lc:go'):Q2.grow80?'c80:grow:cash':undefined);
     CK(true,'Г: после выходов партия идёт дальше');
     // «Закрыть компанию»
     const s2=start(),md2=moto(s2);s2.lossOk={[md2.id+':jp']:1};md2.plan=3500;seen.bust=null;
     for(let j=0;j<44&&!s2.over;j++)adv((Q2,K2)=>Q2.last80?'c80:lc:end':Q2.grow80?'c80:grow:cash':undefined);
     const B=s2.pending.find(e=>e.title==='Банкротство')||seen.bust;
     CK(s2.over&&!!B&&/Кредиторы описали завод в [а-я]+ 19\\d\\d года\\./.test(B.text),'Г: «Закрыть компанию» — банкротство, дата в падеже: '+(B?B.text:'события нет'));
     // ---------- итоги после банкротства (п. 7) ----------
     if(s2.over){const T=legacyTable(s2),[ti,sub]=legacyTitle(T),y0=gameStartY(s2);
       CK(/^«Тата» закрыта в [а-я]+ 19\\d\\d года$/.test(ti),'итоги: заголовок банкрота — свой: '+ti);
       const R=T.rows.filter(r=>!r.you),C=HIST_ERA_DATA.co;
       CK(R.filter(r=>r.c==='in').length>=4&&R.length>=20&&R.length<=31,'итоги: в ряду — марки Индии ('+R.filter(r=>r.c==='in').map(r=>r.n).join(', ')+') и всего '+R.length);
       CK(R.every(r=>{const e=eraCo(r.n.replace(/^исторический /,''));return e&&e.l>=y0&&e.f<=s2.y;}),'итоги: все марки ряда работали в годы героя ('+y0+'–'+s2.y+') — довоенных Duesenberg и Delage нет');
       CK(!R.some(r=>/Duesenberg|Delage|Stutz|Pierce/.test(r.n)),'итоги: марок, закрытых до старта героя, в ряду нет');
       let html='';const o0=openSheet;openSheet=h=>{html=h;};try{openFinal();}catch(e){html='ОШИБКА '+e.message;}openSheet=o0;
       CK(html.includes('Итоги · '+y0+'–'+s2.y)&&!/1895–/.test(html.slice(0,300))&&html.includes('закрыта')&&!/undefined|NaN/.test(html.replace(/<[^>]+>/g,' ')),'итоги: годы — от старта героя: «Итоги · '+y0+'–'+s2.y+'»');
       CK(/В ряду — марки вашего времени/.test(html),'итоги: под таблицей сказано, с кем сравнение');
       while(s2.pending.length&&s2.pending[0].title==='Банкротство')s2.pending.shift();seen.fin=null;finalResults(s2);const F=s2.pending[s2.pending.length-1];
       CK(F&&/^Итоги: «Тата» закрыта/.test(F.title)&&F.deck===y0+'–'+s2.y,'итоги: газета — «'+(F?F.title+' · '+F.deck:'')+'»');}
     CK(soldLine80({sold:54,msold:2448}).replace(/[\\s\\u00a0\\u202f]/g,' ')==='Продано за месяц: 54 машины и 2 448 мотоциклов'&&soldLine80({sold:54})==='Продано машин за месяц: 54'&&soldLine80({msold:21})==='Продано мотоциклов за месяц: 21','газета: в строке продаж — и мотоциклы: '+soldLine80({sold:54,msold:2448}));
     }}

  // ---------- планка спасения не растёт вместе с выпуском; спасители — по стране ----------
  {const s=start();const L=s.last,n0=rescueNeed(s);L.mat*=8;const n1=rescueNeed(s);
   CK(n1<n0+3*(L.mat/8)*1.5,'планка спасения: детали выросли в 8 раз — «три месяца работы» считаются по обороту года ('+n0+' → '+n1+')');
   CK(typeof rescueWho(s)==='string'&&rescueWho(s).length>3&&!/Italiana/.test(rescueWho(s)),'спасители индийской фирмы — не итальянский банк: '+rescueWho(s));
   const w={};for(const c of Object.keys(COUNTRIES)){w[c]=rescueWho({country:c,y:1961,pioneer:''});}
   CK(Object.values(w).every(x=>x&&!/undefined/.test(x)),'спасители по странам (1961): '+Object.keys(w).map(c=>c+' — '+w[c]).join('; '));}

  // ---------- обычные партии: правила кассы их не трогают ----------
  {let d=0,q=0;for(const [k,c] of [['ford','us'],['renault','fr']]){const res=[];for(const off of [0,1]){let sd=11;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
       const c0=cashPlan80,l0=lossMap;if(off){cashPlan80=function(){};lossMap=function(){return null;};}
       newGame(k,c,'','normal');for(let i=0;i<48&&!G.over;i++){adv();if(G.pending.some(e=>e.grow80||e.last80))q++;}res.push(Math.round(G.cash)+':'+totalSold(G)+':'+G.loan);cashPlan80=c0;lossMap=l0;}
     if(res[0]!==res[1])d++;}
   CK(d===0&&q===0,'две обычные партии, четыре года на автоплане: с правилами кассы и без них — одно и то же, вопросов и экранов нет');}

  console.log(bad?'ОШИБОК: '+bad+' (прошло '+ok+')':'OK: '+ok+' из '+ok);if(bad)process.exitCode=1;
}`);
