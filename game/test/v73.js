// 0.73: выставки (итог виден), патенты (свёрнуты и внизу), помощник (возможности), гонки по годам (дистанция, старт, рассказ, карта)
// node game/test/v73.js
require('./harness.js')(`{
  const fs=require('fs');console.warn=function(){};let bad=0,ok=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('FAIL',n);}};
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
  const R=(id,y)=>RACES.find(r=>r.id===id&&r.y===y);
  CK(/^0\\.(7[3-9]|8[0-9])/.test(GAME_VER),'версия 0.73 и новее');
  // ---------- гонки по годам ----------
  {const s52=R('sebring',1952),S=scnFor(s52);CK(s52.km===1213&&s52.terr==='concrete','Себринг 1952: 1 213 км победителя (а не 1 600), бетон');
    CK(Math.round(S.span)===12&&S.st==='lemans'&&/Двенадцать часов/.test(S.b),'Себринг 1952: двенадцать часов, бегом к машинам ('+S.span+', '+S.st+')');
    CK(trackCfg(s52).terr==='concrete','Себринг: покрытие трассы — бетон');
    const L=RACES.filter(r=>r.id==='sebring'&&r.y>=1970);CK(!L.length||L.every(r=>scnFor(r).st==='rolling'),'Себринг с 1970 года: старт с ходу');
    CK(RACES.filter(r=>r.id==='sebring').every(r=>Math.round(scnFor(r).span)===12&&r.km>=1200&&r.km<=2300),'Себринг: во все годы 12 часов, дистанция по годам');}
  {const a=scnFor(R('indy',1911)),b=scnFor(R('indy',1925)),c=scnFor(R('indy',1952)),d=scnFor(R('indy',1990));
    CK(/Фишер/.test(a.b)&&!/Фишер/.test(b.b)&&!/Фишер/.test(c.b)&&!/Фишер/.test(d.b),'Индианаполис: Карл Фишер ведёт колонну только в первые годы');
    CK(a.span>6&&b.span>4.8&&b.span<5.5&&c.span>3.5&&c.span<4.2&&d.span<3.6,'Индианаполис: 1911 — около 7 ч, 1925 — около 5, 1952 — меньше 4, 1990 — около 3');
    CK(trackCfg(R('indy',1925)).terr==='brick'&&trackCfg(R('indy',1952)).terr==='asphalt','Индианаполис: кирпич до 1935 года, дальше асфальт');
    CK(!/КИРПИЧ ДРОЖИТ/.test(JSON.stringify(c.ev))&&/КИРПИЧ ДРОЖИТ/.test(JSON.stringify(a.ev)),'Индианаполис 1952: титра «кирпич дрожит под колёсами» нет');}
  {const t06=scnFor(R('targa',1906)),t25=scnFor(R('targa',1925)),t52=scnFor(R('targa',1952)),r38=R('targa',1938);
    CK(/Сто сорок восемь/.test(t06.b)&&/сто восемь/.test(t25.b)&&/семьдесят два/.test(t52.b)&&!/Сто сорок восемь/.test(t52.b),'Тарга Флорио: круг 148 км — 1906, 108 — 1925, 72 — 1952');
    CK(R('targa',1952).km===576&&Math.abs(t52.span-7.2)<0.01&&R('targa',1925).km===540,'Тарга 1952: 576 км, 7,2 ч; 1925: 540 км');
    /* 0.81 · трассы: с 16.12 у Тарги 1937–1940 своя карта — парк Фаворита в Палермо (по схеме автора); карты гор Мадоние по-прежнему нет */
    CK(!r38||((realIdOf(r38)===null||/favorita/.test(realIdOf(r38)))&&/Палермо/.test(scnFor(r38).b)&&!r38.track),'Тарга 1937–1940: парк в Палермо — без карты гор Мадоние');
    CK(targaLap73(1952)===72&&targaLap73(1906)===148&&targaLap73(1925)===108,'круг Тарги по годам');}
  {const g=y=>scnFor(R('lemans',y));CK(g(1923).st==='grid'&&g(1949).st==='lemans'&&g(1969).st==='lemans'&&g(1970).st==='grid'&&g(1971).st==='rolling'&&g(1999).st==='rolling','Ле-Ман: бегом к машинам — 1925–1969, в 1970-м за рулём, с 1971-го с ходу');
    CK(R('lemans',1949).km===3178&&R('lemans',1971).km===5335&&R('lemans',1923).km===2210,'Ле-Ман: дистанция победителя по годам');
    CK(!/бегут/.test(g(1985).b)&&/бегут/.test(g(1949).b),'Ле-Ман 1985: в рассказе никто не бежит к машинам');}
  {CK(Math.round(scnFor(R('mille',1927)).span)===21&&Math.round(scnFor(R('mille',1955)).span)===10&&scnFor(R('mille',1952)).span<=13,'Милле Милья: 21 час в 1927-м, 10 — в 1955-м');
    CK(/Первый/.test(scnFor(R('monaco',1929)).b)&&!/Первый|жреби/.test(scnFor(R('monaco',1975)).b),'Монако: «первый Гран-при» — только 1929 год');
    CK(/Первый Гран-при/.test(scnFor(R('gpacf',1906)).b)&&/Маньи-Кур/.test(scnFor(R('gpacf',1999)).b)&&/Руан/.test(scnFor(R('gpacf',1952)).b)&&scnFor(R('gpacf',1999)).st==='grid','Гран-при Франции: рассказ 1906 года — только ему; 1952 — Руан, 1999 — Маньи-Кур');
    CK(RACES.filter(r=>r.id==='gpacf'&&r.y>1906).every(r=>!/Первый Гран-при/.test(scnFor(r).b)&&!(scnFor(r).ev||[]).length),'ни одна из поздних гонок не «первый Гран-при в истории»');}
  {CK(realIdOf(R('degp',1965))==='m83r_nord'&&realIdOf(R('degp',1959))==='avus'&&/* 0.81 · трассы, 81.Т6: 1990 — настоящий Хоккенхайм, не Эйфель */realIdOf(R('degp',1990))!=='nurb'&&!R('degp',1990).track&&R('degp',1965).track==='nurb','Гран-при Германии: Северная петля — только в её годы; 1959 — АФУС; 1990 — Хоккенхайм без карты Эйфеля');
    CK(/Хоккенхайм/.test(scnFor(R('degp',1990)).b)&&/Северная петля/.test(scnFor(R('degp',1965)).b)&&/новая трасса/.test(scnFor(R('degp',1985)).b),'Гран-при Германии: место по годам');
    CK(realIdOf(R('begp',1955))==='m83r_spa50'&&/* 0.81 · трассы, 81.Т6: 1995 — нынешний Спа (m81c_spa), не старый круг */realIdOf(R('begp',1995))!=='spa'&&/Зольдер/.test(scnFor(R('begp',1980)).b)&&/новый/.test(scnFor(R('begp',1995)).b),'Гран-при Бельгии: старый круг до 1970 года, дальше Нивель, Зольдер и новый Спа');
    CK(/gueux/.test(realIdOf(R('gpacf',1961)))&&/gueux/.test(realIdOf(R('gpacf',1966)))&&/* 0.81 · трассы: с 1953 года — схема года m81_gueux_* */realIdOf(R('gpacf',1962))==='m81r_rouen57',/* 0.81 · трассы, слово автора 14.12: Руан — настоящая трасса m81r_rouen57 */'Гран-при Франции 1961, 1963, 1966 — Реймс (карта есть), 1962 — Руан (своя карта)');
    const E=RACES.filter(r=>r.t==='endurance');CK(E.filter(r=>/12 час/.test(r.name)).every(r=>Math.round(scnFor(r).span)===12)&&E.filter(r=>/1000 км/.test(r.name)).every(r=>scnFor(r).span<=12)&&E.filter(r=>r.y>=1971).every(r=>scnFor(r).st!=='lemans'),'выносливость: 12 часов — это 12, «1000 км» — не сутки, после 1970 года к машинам не бегают');
    CK(scnAvg(1990,'circuit')>scnAvg(1955,'circuit')&&scnAvg(1955,'circuit')>scnAvg(1925,'circuit'),'средняя скорость эпохи растёт и после 1925 года');}
  // ---------- карта: подписи ----------
  {global.window=global.window||{};window.REAL_TRACKS=window.REAL_TRACKS||{};let T=null,H='';
    try{(new Function('window',fs.readFileSync(__dirname+'/../../docs/terrain/targa.js','utf8')))(window);const rc=R('targa',1952);T=buildTrack(rc,45);H=smapSVG(T,rc).html;}catch(e){console.log('  (карта Тарги в node не построилась: '+e.message+')');}
    if(T){const N=realNotes(T),plain=N.filter(q=>q.t==='мост через реку').length;CK(T.real&&plain<=1,'заметки к карте: «мост через реку» без названия — не больше одного раза ('+N.map(q=>q.t).join(' | ')+')');
      CK(/участок круга \\(весь круг в 1952 году — 72 км\\)/.test(H),'карта Тарги: «заезд — участок круга (весь круг в 1952 году — 72 км)»');
      CK(/Профиль высот: перепад/.test(H)&&!/<text[^>]*>профиль/.test(H),'профиль высот: подпись под графиком, а не поверх линии');}
    // 0.81 · трассы, решение автора 14.12 («Все три»): Ле-Ман 1932–1999 — замкнутый круг Сарты (m81c_sarthe32/72/90), а не участок
    let T2=null,H2='';try{['sarthe','m81c_sarthe32'].forEach(f=>(new Function('window',fs.readFileSync(__dirname+'/../../docs/terrain/'+f+'.js','utf8')))(window));const rc=R('lemans',1949);T2=buildTrack(rc,60);H2=smapSVG(T2,rc).html;}catch(e){console.log('  (карта Ле-Мана не построилась: '+e.message+')');}
    if(T2)CK(T2.closed&&!/участок круга/.test(H2),'карта Ле-Мана 1949: весь круг Сарты, не участок');
    let T3=null,H3='';try{(new Function('window',fs.readFileSync(__dirname+'/../../docs/terrain/indy.js','utf8')))(window);const rc=R('indy',1952);T3=buildTrack(rc,70);H3=smapSVG(T3,rc).html;}catch(e){console.log('  (карта Индианаполиса не построилась: '+e.message+')');}
    if(T3){let A=0;const P=T3.pts,n=T3.n;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[2]-b[0]*a[2];}CK(T3.closed&&A>0,'Индианаполис: кольцо, против часовой стрелки (площадь обхода '+Math.round(A/2e4)/100+' км²)');
      CK(!/участок круга/.test(H3)&&/Круг 4,0 км/.test(H3),'Индианаполис: круг 4,0 км целиком');}}
  // ---------- выставки ----------
  {seed(5);START1895=false;newGame('custom','us','','normal','Т',{y0:1950});const s=G;s.played51=1;s.cash=5e8;s.pending=[];const md=s.models.find(m=>m.status==='prod');
    const sh=SHOWS.find(x=>x.h==='chicago'&&x.y===1951);s.y=sh.y;s.m=sh.m;s.shows=s.shows||{};
    Math.random=()=>0;s.shows[sh.id]={cost:1000,tier:2,big:1,md:md.id};pendingToasts.length=0;showRun(s,sh,s.shows[sh.id]);
    const P=s.pending.find(p=>p.kicker==='Выставка');CK(!!P&&/приз «Лучшая машина»/.test(P.deck),'выставка с призом «Лучшая машина» — газетой, приз назван в подзаголовке: '+(P?P.deck:'нет газеты'));
    CK((s.shows[sh.id].aw||[]).includes('best')&&(s.awards||[]).length>0,'награды записаны');
    const sh2=SHOWS.find(x=>x.h==='chicago'&&x.y===1952);s.y=sh2.y;s.m=sh2.m;s.pending=[];s.digest=[];pendingToasts.length=0;Math.random=()=>0.9999;s.shows[sh2.id]={cost:1000,tier:1,md:md.id};showRun(s,sh2,s.shows[sh2.id]);
    CK(!s.pending.length&&s.digest.length===1&&pendingToasts.some(t=>/^🏛 /.test(t)&&/репутация/.test(t)),'выставка без наград — заметка, а в строке внизу сразу итог: '+pendingToasts.join(' / '));
    const C=showsCard(s);CK(/наград за всё время/.test(C)||/наград \\d/.test(C),'карточка «Выставки» считает награды');
    G.ui=G.ui||{};G.ui.f=G.ui.f||{};G.ui.f.shows=true;CK(/приз «Лучшая машина»/.test(showsCard(s)),'в «Ваших стендах» награды названы');}
  // ---------- патенты ----------
  {const s=G;s.y=1950;s.m=3;const P=patInit(s);const ids=[];for(const k of ['e','c','k','g'])OWN_CAT[k].arr().forEach(x=>{if(ids.length<12&&!x.moto&&!x.own&&x.y<=s.y&&x.y>1930)ids.push(x.id);});
    ids.forEach(id=>{P.me[id]={t:mi(s),until:mi(s)+120,mode:'open',first:1,acc:0};});G.ui=G.ui||{};G.ui.f=G.ui.f||{};delete G.ui.f.pat;delete G.ui.f.patall;
    let H=patCardHTML(s);CK(ids.length===12&&/id="fc-pat"/.test(H)&&/folded/.test(H)&&!/data-act="patMode"/.test(H)&&/ваших 12/.test(H),'патенты: карточка свёрнута, хотя своих патентов 12; в строке — «ваших 12»');
    CK(!/Патенты/.test(rdCardHTML(s))&&!/sec-pat/.test(rdCardHTML(s)),'в карточке КБ списка патентов больше нет');
    G.ui.f.pat=true;H=patCardHTML(s);CK((H.match(/data-act="patMode"/g)||[]).length===8&&/показать все 12/.test(H),'раскрыта: восемь строк и «показать все 12»');
    G.ui.f.patall=true;H=patCardHTML(s);CK((H.match(/data-act="patMode"/g)||[]).length===12,'«показать все» — двенадцать строк');delete G.ui.f.pat;delete G.ui.f.patall;
    const x=OWN_CAT.e.arr().find(q=>q.y>s.y+1&&!q.moto&&!q.own);s.rd.early=(s.rd.early||[]).concat([x.id]);s.cash=5e8;
    CK(patCanClaim(s,x)&&patTodo(s).claim.length>=1,'узел, сделанный раньше срока, можно запатентовать');
    const tip=adviceList(s).find(t=>t.icon==='📜');CK(!!tip&&!!tip.run&&/Запатентовать/.test(tip.btn||''),'помощник предлагает запатентовать — с кнопкой');
    if(tip){tip.run();CK(!!P.me[x.id],'кнопка совета оформляет патент');}
    const m=P.me[ids[0]];m.mode='closed';m.acc=ownPatCost(s)*3;CK(adviceList(s).some(t=>t.icon==='📜'&&/без спроса/.test(t.text)),'помощник напоминает о долге нарушителей закрытого патента');}
  // ---------- помощник: возможности не теряются за вечными советами ----------
  {const L=[{p:90,icon:'⚖️',text:''},{p:70,icon:'🏪',text:''},{p:60,icon:'🔧',text:''},{p:55,icon:'🏷',text:''},{p:50,icon:'🎖',text:''},{p:34,icon:'🗓',text:''},{p:20,icon:'🚚',text:''}],S=tipPick(L,4).map(t=>t.icon);
    CK(S.length===4&&S.includes('⚖️')&&S.includes('🎖')&&S.includes('🗓')&&S.includes('🏪'),'из семи советов показаны четыре: тревога, первый обычный и две возможности ('+S.join(' ')+')');
    const L2=L.filter(t=>!tipOpp(t));CK(tipPick(L2,4).map(t=>t.icon).join('')==='⚖️🏪🔧🏷','возможностей нет — порядок прежний');
    const s=G;s.cash=2e9;const tip=adviceList(s).find(t=>t.icon==='🪖');CK(!!tip&&/Госзаказ/.test(tip.text)&&!!tip.run,'мирное время: совет о госзаказе на военную технику — с кнопкой в конструктор'+(tip?'':' (нет совета)'));
    CK(tipOpp({icon:'🎖'})&&tipOpp({icon:'✈',text:'«А-1» ждёт первого полёта.'})&&!tipOpp({icon:'🏪',text:''}),'что считается возможностью');}
  // ---------- по следам аудита ----------
  {seed(9);START1895=true;newGame('ford','us','','normal','Т');const s=G;s.pending=[];let calls=0;const t0=turnover;turnover=function(a,b){calls++;return t0(a,b);};
    for(let i=0;i<6;i++){s.pending=[];step();}turnover=t0;const L=s.last,q=(QUIT[s.wagePol||'market']||0.04)*(DIF().quit??1);
    CK(calls===6,'текучесть считается один раз в месяц (вызовов за 6 месяцев: '+calls+')');
    CK(!(L.turn>0)||Math.abs(L.turn-(s.quitN||0)*8*cpi(s)*(s.staffAuto?1:0.5))<0.5*cpi(s)*8+1e-6,'строка «Текучесть» в отчёте равна сумме, которая ушла из прибыли');}
  {const LS=global.localStorage,msgs=[],t0=toast;toast=m=>msgs.push(m);const set0=LS.setItem;LS.setItem=function(){throw new Error('QuotaExceededError');};
    try{save();save();}finally{LS.setItem=set0;toast=t0;}CK(msgs.length===1&&/Автосохранение не записалось/.test(msgs[0]),'автосохранение не записалось — игрок предупреждён, один раз ('+msgs.length+')');}
  console.log(bad?'FAILED '+bad:'ok '+ok);if(bad)process.exitCode=1;
}`);
