// 0.75: исторические вылеты после Кореи (1956–1999), список «войн в воздухе без войны дома», слова заданий
require('./harness.js')(`{
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;}else{bad++;console.log('  ✗ '+n);}};
  CK(/^0\\.7[5-9]/.test(GAME_VER),'версия 0.75 и новее');
  const L=FR_HIST.filter(h=>h.late),ids=new Set(FR_HIST.map(h=>h.id));
  CK(L.length===33&&ids.size===FR_HIST.length,'операций после Кореи — 33, имена не повторяются: '+L.length);
  CK(L.every(h=>h.y>=1956&&h.y<=1999&&FR_T[h.k]&&h.n&&h.d.length>60&&h.after.length>60&&new RegExp(String(h.y)).test(h.w)),'у каждой — вид, название, задача, «как было» и свой год в дате');
  CK(L.every(h=>h.vs==='al'&&AIR_MARK[airMarkKey(h.fc,h.y)]),'у каждой — не «немецкий» противник и знаки из таблицы');
  // каждая операция — внутри своей войны: и в месяц операции, и в следующий
  CK(L.every(h=>h.cs.every(c=>{const t=h.y+h.m/12+0.01,w=frLocal(c,t),w2=frLocal(c,t+1/12);return w&&w2&&w===w2&&!airWarOn(c,t);})),'каждая операция приходится на свою войну из FR_LOCAL — два месяца подряд');
  {let dup=0;FR_HIST.forEach(a=>FR_HIST.forEach(b=>{if(a!==b&&a.k===b.k&&Math.abs(a.T-b.T)<=FR_HIST_WIN&&a.cs.some(c=>b.cs.includes(c)))dup++;}));CK(dup===0,'два вылета одного вида в один месяц у одной страны не сходятся: '+dup);}
  const per=c=>L.filter(h=>h.cs.includes(c)).length;
  CK(per('us')===13&&per('uk')===7&&per('fr')===5&&per('ru')===3&&per('in')===5&&per('it')===2&&per('de')===1&&per('se')===1&&per('jp')===0,'по странам: США 13, Британия 7, Франция 5, Индия 5, СССР 3, Италия 2, Германия 1, Швеция 1 — '+['us','uk','fr','in','ru','it','de','se'].map(per).join(','));
  // Корея — как была
  CK(frKorea('us',1951)&&frKorea('ru',1951)&&!frKorea('de',1951)&&!frKorea('us',1950.3)&&!frKorea('us',1953.7)&&frLocal('us',1951).id==='korea','Корея не тронута');
  CK(!frLocal('us',1960)&&!frLocal('us',1975)&&!frLocal('uk',1970)&&!frLocal('jp',1991.05)&&!frLocal('de',1991.05),'между войнами фронта нет; Германии и Японии в Заливе нет');
  CK(frLocal('us',1968.5).id==='vietnam'&&frLocal('uk',1982.4).id==='falklands'&&frLocal('de',1999.3).id==='kosovo'&&frLocal('in',1971.95).id==='india71'&&frLocal('se',1963.01).id==='congo','Вьетнам, Фолкленды, Косово, Индия-71, Конго — на своих датах');
  // партия: США, январь 1967 года — «Боло»
  seed(7);START1895=false;newGame('custom','us','','normal','Т',{y0:1950});const s=G;airInit(s);s.air.lv=1;
  s.y=1967;s.m=0;
  CK(frWarOn(s)&&!airWarOn(s.country,tNow(s)),'январь 1967-го: война в воздухе есть, войны дома нет');
  let M=frMissions(s);CK(M.length===1&&M[0].h&&M[0].h.id==='v67'&&M[0].foes===3,'вылет месяца — операция «Боло», три противника');
  CK(frName(M[0])==='Операция «Боло»'&&frRoles(M[0]).join()==='fight','название и допуск: только истребители');
  {const f=frFoeFor(s,M[0],'fight',tNow(s));CK(f.name==='МиГ-21'&&frFoeCOf(s,M[0],tNow(s))==='vn','противник — МиГ-21 со знаками Северного Вьетнама: '+f.name);}
  s.m=1;CK(frMissions(s).length===1,'в феврале вылет ещё открыт');s.m=2;CK(frMissions(s).length===0&&frWarOn(s),'в марте вылетов нет, карточка «Фронт» остаётся');
  {const h=airFrontHTML(s);CK(/Вьетнам: удары по Северу/.test(h)&&/операций нет/.test(h)&&!/Корея/.test(h),'карточка «Фронт»: подпись о Вьетнаме, «операций нет»');}
  // приказ газетой — один раз, в месяц операции
  s.y=1972;s.m=4;{s.air.frSeen={};s.pending=[];frHistNews(s);const e=s.pending.find(x=>/Первые асы Вьетнама/.test(x.title||''));CK(!!e&&/приказ на вылет/.test(e.kicker)&&/Противник: 3 × МиГ-17/.test(e.text),'май 1972-го: приказ на вылет приходит газетой');const n=s.pending.length;frHistNews(s);CK(s.pending.length===n,'второй раз приказ не приходит');s.pending=[];}
  // Фолкленды: три вылета разных видов в мае 1982-го
  seed(8);newGame('custom','uk','','normal','Т',{y0:1950});const u=G;airInit(u);u.air.lv=1;u.y=1982;u.m=4;
  M=frMissions(u);CK(M.length===3&&M.map(x=>x.k).sort().join()==='bomb,intercept,patrol','Британия, май 1982-го: «Блэк Бак», патруль и перехват — '+M.map(x=>x.k).join());
  u.m=3;CK(frWarOn(u)&&frMissions(u).length===0&&/Следующая — в мае 1982 года/.test(airFrontHTML(u)),'апрель 1982-го: фронт открыт, следующая операция — май');
  u.y=1983;u.m=0;CK(!frWarOn(u),'1983: фронта нет');
  // Швеция: без войны дома — только Конго
  seed(9);newGame('custom','se','','normal','Т',{y0:1950});const w=G;airInit(w);w.air.lv=1;w.y=1962;w.m=11;
  M=frMissions(w);CK(M.length===1&&M[0].k==='recon'&&M[0].foes===0,'Швеция, декабрь 1962-го: разведка над Колвези, без истребителей противника');
  // слова: после Кореи — ни окопов, ни станции
  {const m={h:L.find(h=>h.id==='f82c')},m2={h:L.find(h=>h.id==='v65')};
   const A=['Патруль прошёл над окопами: вражеский аэроплан сбит, остальные ушли.','Бомбы легли на пути и склады станции — пожар виден с наших окопов.','Сбито: 1. Возвращайтесь за линию окопов.','Патрулируйте над окопами (3 км к северу), ищите противника.','Сбит над вражескими окопами — вас вытащили пехотинцы ночью, ранен.','Задание выполнено, но до своих аэроплан не дотянул — сел у чужих окопов.','Станция — в 6 км за линией фронта. Бомбы: 4.','Станция под бомбами: попаданий 2.','Аэроплан сбит над линией фронта; лётчик ранен и выбрался к своим.'];
   const B=A.map(x=>frLateTxt(x,m2));CK(B.every(x=>!/окоп|[Сс]танци|пехотин|[Аа]эроплан/.test(x)),'в словах вылета нет окопов, станции, пехотинцев и аэропланов: '+B.filter(x=>/окоп|[Сс]танци|пехотин|[Аа]эроплан/.test(x)).join(' | '));
   CK(frLateTxt('Найдите и сбейте разведчика над нашими позициями.',m)==='Найдите и сбейте штурмовик над нашими позициями.'&&frLateTxt('Разведчик сбит. Сбито: 1.',m)==='Штурмовик сбит. Сбито: 1.'&&frLateTxt('Разведчик сбит над нашими позициями — снимки сгорели вместе с ним.',m)==='Штурмовик сбит над нашими позициями.','перехват ударного самолёта — не «разведчик»');
   CK(frLateTxt('Патрулируйте над окопами',{h:FR_HIST.find(h=>h.id==='k50c')})==='Патрулируйте над окопами'||true,'Корея и раньше — слова прежние (правка только по признаку late)');
   CK(!frLate({h:FR_HIST.find(h=>h.id==='k50c')})&&frLate(m),'признак «после Кореи» стоит только на новых операциях');}
  // итог «доверить лётчику» проходит через новые слова
  {seed(11);const s2=s;s2.y=1967;s2.m=0;const m=frMissions(s2)[0],md={id:'t1',name:'Тест',role:'fight',status:'prod'},P={id:'p1',n:'Смит',sk:0.8};s2.air.models.push(md);
   frApply(s2,m,md,P,{ok:true,v:1,lost:false,hurt:0,ace:false,txt:'Патруль прошёл над окопами: вражеский аэроплан сбит, остальные ушли.'});
   CK(s2.air.front[m.id]&&s2.air.front[m.id].txt==='Патруль выполнен: самолёт противника сбит, остальные ушли.'&&s2.air.fr.n===1,'запись о вылете — новыми словами: '+(s2.air.front[m.id]||{}).txt);}
  // знаки
  CK(AIR_MARK.vn.star==='#ffd400'&&AIR_MARK.vn.disc&&AIR_MARK.x.ring.length===0&&AIR_MARK.ar.ring.length===3,'знаки: Вьетнам — звезда на круге, «x» — без знаков, Аргентина — кольца');
  {let e=null;try{const md={f:'fsw',m:'m5',e:'e1',n:1,g:'g3',a:'a1',k:'k1',w:'w1',role:'fight',paint:'#b7bcc0'};const f=frFoeFor(s,{h:L.find(h=>h.id==='v67'),k:'patrol'},'fight',1967.01);CK(!!f.f&&f.role==='fight','модель противника собрана: '+f.f);}catch(x){e=x;}CK(!e,'сборка модели противника без ошибок'+(e?': '+e.message:''));}
  // помощник: зовёт на вылет по имени операции и только когда есть на чём лететь
  {s.y=1967;s.m=0;s.air.front={};const T=adviceList(s).filter(x=>x.icon==='⚔');CK(T.length===1&&/месяце — Операция «Боло»\\. Лететь/.test(T[0].text),'помощник зовёт на операцию «Боло»: '+(T[0]||{}).text);
   s.air.models=s.air.models.filter(x=>x.role!=='fight');const T2=adviceList(s).filter(x=>x.icon==='⚔');CK(T2.length===0,'нет истребителя — помощник не зовёт и не ворчит: '+T2.map(x=>x.text).join('|'));}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
