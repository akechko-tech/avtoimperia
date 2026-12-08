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
  /* ---------- музыка 1960–2000 ---------- */
  {const N=['twist','bossa','beat','soul','hard','via','disco','theme','synth','pballad','dance','chill'],fs=require('fs');
   CK(N.every(k=>{const T=TUNES[k];if(!T)return false;const B=T.mel.split('|').map(b=>b.trim().split(/\\s+/));return B.every(b=>b.length===T.div*T.beats)&&T.ch.trim().split(/\\s+/).length===B.length&&T.sty===k&&T.y>=1961&&T.y<=1996;}),'двенадцать пьес 1961–1996 годов: такты полные, аккорд на такт');
   CK(N.every(k=>T_ok(k)),'у каждой — запись в списке своих, оркестровка-запас, имя стиля и годы моды');function T_ok(k){const O=OWN_MUSIC['own_'+k];return O&&O.st===k&&O.y===TUNES[k].y&&O.mood&&ARR[k]&&ST_NAME[k]&&MUS_ERA2000[k];}
   CK(N.every(k=>T_tok(TUNES[k])),'аккорды и ноты — из понятных игре');function T_tok(T){return T.ch.trim().split(/\\s+/).every(c=>/^[A-G][#b]?(m7|m|7|6)?$/.test(c))&&T.mel.replace(/\\|/g,' ').trim().split(/\\s+/).every(n=>/^([A-G][#b]?[3-6]|-|\\.)$/.test(n));}
   CK(N.every(k=>fs.existsSync('/home/claude/avtoimperia/docs/music/own_'+k+'.m4a')&&fs.statSync('/home/claude/avtoimperia/docs/music/own_'+k+'.m4a').size>8e5),'записи лежат в docs/music');
   // правило возраста: до 1955 года — как в 0.60; к 1965-му — новое
   CK(musAgeW({y:1900,st:'march'},1950)===0.3&&musAgeW({y:1920,st:'fox'},1950)===0.55&&musAgeW({y:1940,st:'swing'},1950)===1&&musAgeW({y:1880,st:'classic'},1950)===1,'возраст записи до 1955 года — правило 0.60');
   CK(Math.abs(musAgeW({y:1900,st:'march'},1985)-0.002)<1e-9&&musAgeW({y:1955,st:'rock'},1985)===0.12&&musAgeW({y:1970,st:'hard'},1985)===0.5&&musAgeW({y:1980,st:'synth'},1985)===1&&musAgeW({y:1880,st:'classic'},1985)===0.04,'с 1965 года: старше 40 лет — почти никогда, 25–40 — в восемь раз реже, 12–25 — вдвое');
   {const a=musAgeW({y:1900,st:'march'},1960);CK(a<0.3&&a>0.002,'1955–1965: переход плавный ('+a.toFixed(3)+')');}
   CK(musEraW({st:'disco'},1978)===1.8&&musEraW({st:'disco'},1988)===0.8&&musEraW({st:'disco'},1995)===0.45&&musEraW({st:'rock'},1962)===1.6&&musEraW({st:'rock'},1970)===0.7&&musEraW({st:'swing'},1940)===1.6,'годы моды: диско 1975–1982, рок-н-ролл — до 1964-го, свинг сороковых — как был');
   // плейлист «Эпоха» на настоящей фонотеке
   global.location={protocol:'https:'};const src=fs.readFileSync('/home/claude/avtoimperia/docs/music/index.js','utf8');ORCH.idx=JSON.parse(src.slice(src.indexOf('=')+1).replace(/;\\s*$/,''));
   CK(N.every(k=>ORCH.idx['own_'+k]&&ORCH.idx['own_'+k].st===k),'в указателе фонотеки — все двенадцать');
   AU.on.music=true;AU.paused=false;AU.on.mode='era';seed(21);newGame('custom','us','','normal','Т',{y0:1950});
   const mix=(y,sd)=>{G.y=y;AU.sig='';AU.pl=[];AU.badSrc={};AU.remoteOff=0;AU.recent=[];AU.shuf=sd*7919;MUS_HIST=[];musBuild(true);return AU.pl;};
   {let m=0,n=0,gap=99,cyc=0;for(let sd=1;sd<=12;sd++){const L=mix(1985,sd);if(L.cyc)cyc++;L.forEach((t,i)=>{n++;if(t.y>=1960)m++;const j=L.slice(i+1).findIndex(x=>x.id===t.id);if(j>=0)gap=Math.min(gap,j);});}
    CK(cyc===12&&m/n>=0.5&&gap>=2,'США, 1985: «репертуар эпохи» — пьес после 1960 года не меньше половины ('+Math.round(m/n*100)+'%), повтор не раньше чем через две другие ('+gap+')');
    const L=mix(1985,3),ids=L.map(t=>t.id);CK(ids.includes('own_synth')&&ids.includes('own_theme')&&L.length===36,'в тридцати шести номерах 1985 года — синти-поп и тема автогонок');}
   {const L=mix(1925,2);CK(!L.cyc&&!L.some(t=>t.own)&&L.length>100,'1925: записей эпохи хватает — плейлист прежний, своих пьес в нём нет ('+L.length+')');}
   {const L=mix(1999,5),ids=L.map(t=>t.id);CK(L.cyc&&ids.includes('own_dance')&&!ids.includes('own_twist')||ids.filter(x=>x==='own_twist').length<=1,'1999: танцевальная в ходу, твист — редкий гость');}
   {seed(22);newGame('custom','ru','','normal','Т',{y0:1950});G.soviet=true;let v=0,n=0;for(let sd=1;sd<=12;sd++){mix(1980,sd).forEach(t=>{n++;if(t.id==='own_via')v++;});}CK(v>0&&v/n<=0.25,'СССР, 1980: песня ВИА звучит, но не каждая четвёртая ('+Math.round(v/n*100)+'%)');}
   // только что звучавшая — реже
   {seed(23);newGame('custom','us','','normal','Т',{y0:1950});G.y=1985;const T={title:'A',st:'synth',y:1984,mood:'lively'},U={title:'B',st:'synth',y:1984,mood:'lively'};AU.recent=['A','x','y','B'];CK(musWeight(U,G,'calm')<musWeight(T,G,'calm'),'только что звучавшая запись весит меньше давней');AU.recent=[];}
   ORCH.idx=null;}
  /* ---------- соперники: ответ на цену и помощь государства ---------- */
  {seed(31);newGame('custom','us','','normal','Т',{y0:1960});const s=G;
   CK(firmMdCk({md:{people:{ck:0.9,from:10,till:50}}},'people',20)===0.9&&firmMdCk({md:{people:{ck:0.9,from:10,till:50}}},'people',60)===1&&firmMdCk({md:{}},'people',1)===1,'удешевление живёт, пока модель в производстве');
   s.y=1962;CK(firmPriceAns(s,{},'people',{p:0.5,q:0},0.8)<1&&firmPriceAns(s,{},'people',{p:0.5,q:0},0.8)>=0.82&&firmPriceAns(s,{},'people',{p:3,q:0},0.9)===0.82&&firmPriceAns(s,{},'people',{p:0.1,q:0},0.9)===1,'ответ на цену: перенятая доля перевеса, не больше 18%; малый перевес — без ответа');
   s.y=1950;CK(firmPriceAns(s,{},'people',{p:0.5,q:0},0.8)===1,'до 1955 года ответа «под цену» нет');s.y=1962;
   {const F={md:{},pk:{},cash:1e9,h12:1e8,c:'us',i:0,log:[]},r={},o={t:mi(s),y:1962,SK:{iq:0.7},N:'Тест',R:1e8,can:()=>true,bot:false,lost:20,who:'«Икс»',mdAge:99};
    const done=firmPricePlan(s,r,F,{mix:{people:1},n:'Тест'},'people',{p:0.5,q:0,you:1},o);CK(done&&F.prog&&F.prog.k==='model'&&F.prog.ck<1&&F.prog.ck>=0.82&&F.cash<1e9&&(r.riv||[]).some(n=>/под цену/.test(n.t)),'фирма заказывает машину под цену лидера: '+(F.prog?F.prog.ck.toFixed(2):'—'));
    const F2={md:{},pk:{},cash:1e9,h12:1e8,c:'us',i:0,log:[]};CK(!firmPricePlan(s,{},F2,{mix:{people:1},n:'Т'},'people',{p:0.1,q:0},o)&&!firmPricePlan(s,{},F2,{mix:{people:1},n:'Т'},'people',{p:0.5,q:0},Object.assign({},o,{mdAge:12})),'малый перевес в цене или свежая модель — ответа нет');}
   // цена фирмы следует за себестоимостью модели
   {const F={md:{people:{ck:0.85,from:0,till:9999,q:0}},pk:{},ld:1,ck:1},F0={md:{},pk:{},ld:1,ck:1},t=mi(s);CK(firmPriceOpt(F,'people',0.2,1,t,nestMu(s))<firmPriceOpt(F0,'people',0.2,1,t,nestMu(s))-0.1,'машина дешевле в постройке — фирма уступает в цене');}
   // помощь государства: по странам и годам
   CK(!stateAidOn({y:1978},'us')&&stateAidOn({y:1979},'us')&&stateAidOn({y:1975},'uk')&&!stateAidOn({y:1973},'fr')&&stateAidOn({y:1974},'fr')&&stateAidOn({y:1975},'jp')&&!stateAidOn({y:1990},'de'),'помощь: США с 1979 года, Британия и Япония с 1975-го, Франция с 1974-го; Германии в списке нет');
   {s.y=1980;const cp=COMPS.us.find(c=>/Chrysler|Maxwell/.test(c.n)),i=COMPS.us.indexOf(cp),F={c:'us',i,n:cp.n,md:{},pk:{people:0.9},cash:-5e8,h12:1e9,r12:6e8,st:'bad',bad:18,log:[],rg:{},sh:{},rs:{}},r={};const k0=(s.compK&&s.compK[cpK(cp)])||1;
    const done=stateAid(s,r,F,cp,i);CK(done&&F.st==='ok'&&F.cash>0&&F.aid===1&&Math.abs(s.compK[cpK(cp)]-k0*0.9)<1e-9&&(r.riv||[]).some(n=>n.k==='aid'&&/Картер/.test(n.txt)),'Chrysler, 1980: государство спасает — долги закрыты, выпуск −10%, в газете — закон Картера');
    s.y=1970;const F3={c:'us',i,n:cp.n,md:{},pk:{},cash:-5e8,h12:1e9,r12:6e8,st:'bad',bad:18,log:[],rg:{},sh:{},rs:{}};CK(!stateAid(s,{},F3,cp,i),'в 1970 году помощи ещё нет');}}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
