// 0.80, блоки 1–2: проверки и инструмент (раздел 2), надёжность (раздел 3), что ломает игру (8.18, 8.37, 8.53).
// Идёт с живыми соперниками (BOTS_OFF=false) и на сохранениях автора из game/test/saves/.
const S=require('./saves.js'),fs=require('fs'),path=require('path');
global.__S=S;global.__SRC=path.join(__dirname,'../src/js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S,fs=require('fs');console.warn=function(){};const cerr=console.error;console.error=function(){};
  BOTS_OFF=false;START1895=false;ERRLOG.mute=1;
  const load=n=>{G=migrate(S.read(n));errClear();return G;};
  const open=t=>{tab=t;render();};
  // месяц вперёд: события решаются первым «нет», ход повторяется, пока дата не сменится (отказ от просроченного вызова сам даёт событие)
  const adv=()=>{const t0=mi(G);for(let i=0;i<8&&mi(G)===t0&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x)),K[K.length-1],K[0]];let mv=false;for(const k of C){if(!k)continue;try{resolve(k);}catch(e){}if(G.pending[0]!==P){mv=true;break;}}if(!mv)G.pending.shift();}step();}return mi(G)-t0;};
  // ---------- сохранения автора ----------
  CK(S.list().length>=8&&['ford-1957-06','honda-1971-04','tata-1961-05','toyoda-1960-04','toyoda-1961-06','rao-1961-09','lamborghini-1968-05','ford-1944-bot'].every(n=>S.list().includes(n)),'сохранения автора и прогон Форда 1944 года лежат в game/test/saves');
  {const g=S.read('toyoda-1960-04'),c=S.encode(g),g2=S.decode(c);CK(g2.company===g.company&&g2.y===1960&&g2.m===3&&JSON.stringify(g2).length===JSON.stringify(g).length,'код сохранения читается и собирается обратно без потерь');}
  // ---------- 8.37: «Рынок» и «Модели» открываются на сохранениях автора ----------
  for(const n of ['ford-1957-06','honda-1971-04','toyoda-1960-04','toyoda-1961-06']){const s=load(n);let thrown='';
    try{for(const t of ['plant','models','market','race','log'])open(t);for(const c of ['world',...Object.keys(COUNTRIES)]){mk9Set(s,c);open('market');}}catch(e){thrown=e.message;}
    CK(!thrown&&!ERRLOG.list.length,n+': все вкладки и «Рынок» каждой страны строятся, журнал ошибок пуст'+(thrown?' — '+thrown:'')+(ERRLOG.list[0]?' — '+ERRLOG.list[0].msg:''));}
  {const s=load('honda-1971-04');let nPat=0,nNoMd=0,txt=[];
    for(const c of Object.keys(COUNTRIES))for(const g of SEGK){for(const o of firmClassLines(s,c,g)){if(/свой узел с патентом/.test(o.txt)){nPat++;txt.push(o.txt);}}
      (COMPS[c]||[]).forEach((cp,i)=>{const F=firmGet(s,c,i,false);if(F&&F.st!=='dead'&&cp.mix&&cp.mix[g]&&!(F.md&&F.md[g])&&patFirmDq(F,g,mi(s))>0.005)nNoMd++;});}
    CK(nNoMd>0&&nPat>0&&!txt.some(t=>/undefined|NaN/.test(t)),'Хонда-1971: у фирм с патентом, но без новой модели в классе ('+nNoMd+' случаев) — строка «свой узел с патентом», а не падение ('+nPat+' строк)');}
  // ---------- 8.18, 8.37: сломанная карточка не закрывает раздел; раздел открывается всегда ----------
  CK(typeof GUARD80!=='undefined'&&GUARD80.length>=120,'карточки под защитой: '+GUARD80.length);
  {const names=[];for(const f of fs.readdirSync(__SRC).filter(f=>f.endsWith('.js')&&!/^(00-errlog80|97-guard80)/.test(f)))for(const m of fs.readFileSync(__SRC+'/'+f,'utf8').matchAll(/^function ([A-Za-z0-9_]*(?:HTML|Card))\\(/gm))names.push(m[1]);
   const miss=[...new Set(names)].filter(n=>!GUARD80.includes(n));CK(!miss.length,'каждая функция-карточка исходников есть в списке защиты (нет: '+miss.join(', ')+')');
   CK(GUARD80.every(n=>{try{return typeof eval(n)==='function'&&!!eval(n).__g;}catch(e){return false;}}),'все они обёрнуты');}
  {const s=load('ford-1957-06');const f0=firmClassLines;firmClassLines=function(){throw new Error('нарочно сломано');};let thrown='';
    try{mk9Set(s,'us');open('market');}catch(e){thrown=e.message;}
    const stub=firmClassHTML(s,'us','people');
    CK(!thrown&&/не открылась/.test(stub)&&/data-act="errcopy"/.test(stub),'сломанная карточка даёт строку «не открылась» с кнопкой «Скопировать ошибку», а раздел строится');
    CK(ERRLOG.list.length>=1&&ERRLOG.list.some(r=>/нарочно сломано/.test(r.msg)&&/firmClassHTML/.test(r.where)&&r.d&&/1957/.test(r.d)&&r.co==='Форд Мотор'),'ошибка в журнале: что, где, месяц партии, фирма');
    firmClassLines=f0;errClear();}
  {const s=load('toyoda-1960-04');const v0=vMarket;vMarket=function(){throw new Error('весь раздел сломан');};let thrown='';const pend0=s.pending.length;
    try{open('market');}catch(e){thrown=e.message;}
    const E=ERRLOG.list.find(r=>/весь раздел сломан/.test(r.msg));
    CK(!thrown&&tab==='market'&&E&&/Рынок/.test(E.where),'вид вкладки упал — вкладка всё равно переключилась, ошибка в журнале («'+(E&&E.where)+'»)');
    CK(/Раздел «Рынок» не открылся/.test(tabErrHTML('market',E&&E.id))&&/errcopy/.test(tabErrHTML('market',E&&E.id)),'на экране — «Раздел „Рынок“ не открылся» с кнопкой «Скопировать ошибку»');
    let d=0;try{d=adv();}catch(e){thrown=e.message;}
    CK(!thrown&&d===1,'сломанный раздел не мешает ходу: месяц прошёл');vMarket=v0;errClear();}
  {const id1=errNote(new Error('раз'),'проверка'),id2=errNote(new Error('раз'),'проверка'),id3=errNote(new Error('два'),'проверка');
   CK(id1===id2&&id3!==id1&&ERRLOG.list.length===2&&ERRLOG.list[0].n===2,'одинаковые ошибки подряд — одна запись со счётчиком');
   const t=errText();CK(/Рёв моторов — журнал ошибок/.test(t)&&/Где: проверка/.test(t)&&/Что: раз/.test(t)&&/версия/.test(t),'текст для «Скопировать»: где, что, версия');
   errQuiet(new TypeError('тихая'));errQuiet(new TypeError('тихая'));errQuiet(new Error('не программная'));
   CK(ERRLOG.quiet.length===1&&ERRLOG.quiet[0].n===2&&/Проглоченные/.test(errText()),'проглоченные ошибки программы копятся отдельно и идут в отчёт');
   CK(/Журнал ошибок/.test(errSheetHTML())&&/errclear/.test(errSheetHTML()),'журнал открывается листом');errClear();CK(!ERRLOG.list.length&&/Ошибок нет/.test(errSheetHTML()),'очистка журнала');}
  {const src=fs.readdirSync(__SRC).filter(f=>f.endsWith('.js')&&f!=='00-errlog80.js').map(f=>fs.readFileSync(__SRC+'/'+f,'utf8')).join('\\n');
   const empty=(src.match(/catch\\((?:_|__|e)\\)\\{\\s*\\}/g)||[]).length;CK(empty<=6,'пустых catch в коде игры почти нет (осталось '+empty+'; было 450)');}
  // ---------- раздел 3: зерно в сохранении — месяц повторяется ----------
  {const snap=()=>JSON.stringify([mi(G),G.cash,G.rs,G.models.map(m=>[m.lastSold,m.stock]),G.last&&G.last.sold,G.last&&G.last.rev,G.log.length]);
   const run=k=>{const s=load('tata-1961-05');s.rs=k;adv();adv();return snap();};
   const a=run(12345),b=run(12345),c=run(777);CK(a===b,'одно сохранение — одни и те же два следующих месяца (зерно лежит в партии)');
   CK(a!==c,'другое зерно — другой ход событий');
   CK(G.rs>0&&G.rs!==777,'зерно меняется с каждым ходом и остаётся в сохранении');
   CK(Math.random===RND0,'после хода генератор случайности возвращён на место');
   const m0=Math.random;let k=5;Math.random=()=>{k=(k*16807)%2147483647;return k/2147483647;};const s2=load('tata-1961-05');s2.rs=4242;adv();
   CK(G.rs===4242,'проверка со своим зерном (подменён Math.random) идёт по-старому: зерно партии не тратится');Math.random=m0;}
  // ---------- раздел 3: месяц целиком или никак; проверки после хода ----------
  {STEP_SNAP=true;const s=load('toyoda-1961-06');s.pending=[];const before=JSON.stringify([s.y,s.m,s.cash,s.models.map(m=>m.stock),s.workers]);
   const d0=dealersMonth;dealersMonth=function(){throw new Error('сбой посреди месяца');};let thrown='';let r;
   try{for(let i=0;i<4;i++){r=step();if(ERRLOG.list.length)break;const P=G.pending[0];if(P){const K=(P.choices||[]).map(x=>x[1]);try{resolve(K[K.length-1]);}catch(e){}if(G.pending[0]===P)G.pending.shift();}}}catch(e){thrown=e.message;}dealersMonth=d0;
   const after=JSON.stringify([G.y,G.m,G.cash,G.models.map(m=>m.stock),G.workers]);
   CK(!thrown&&r===false&&after===before,'ошибка посреди хода — партия осталась на начале месяца, половины месяца нет');
   CK(ERRLOG.list.some(x=>x.where==='ход месяца'&&/сбой посреди месяца/.test(x.msg)),'ошибка хода записана в журнал');errClear();
   const d=adv();CK(d===1&&!ERRLOG.list.length,'после сбоя партия играется дальше');STEP_SNAP=false;}
  {const s=load('rao-1961-09');s.workers=-5;s.models[0].stock=-3;s.cash=NaN;const B=stepCheck(s);
   CK(B.length===3&&s.workers===0&&s.models[0].stock===0&&s.cash===0&&ERRLOG.list.some(x=>x.where==='проверка после хода'),'после хода: касса — число, склад и рабочие не отрицательны; нарушение — в журнал и поправка');errClear();}
  // ---------- 8.53: тестовые сценарии в любой сборке; коды ----------
  CK(scenShown()===true&&!/проба/.test(GAME_VER)||scenShown()===true,'«Тестовые сценарии» видны в любой сборке');
  CK(SCEN_LIST.length>=6&&SCEN_LIST.every(x=>fs.existsSync(__SRC+'/../../../docs/scen/'+x.id+'.js')),'шесть тестовых сценариев лежат рядом с игрой');
  CK(codeFileName({company:'Тоёда',y:1960,m:3})==='avtoimperia-Тоёда-1960-04.txt'&&codeFileName({company:'Первый автозавод',y:1961,m:8})==='avtoimperia-Первый-автозавод-1961-09.txt','имя файла с кодом: фирма, год, месяц');
  CK(/265 тыс\\. знаков/.test(codeSizeText('x'.repeat(265000)))&&/отправляйте файлом/.test(codeSizeText('x'.repeat(265000)))&&!/отправляйте файлом/.test(codeSizeText('x'.repeat(900))),'подсказка о размере кода');
  CK(typeof ringPush==='function'&&RING.n===12&&typeof saveToP==='function'&&typeof openCode==='function'&&typeof codePickFile==='function','кольцо из 12 автосохранений, запись слота с подтверждением, код слота, загрузка из файла — на месте');
  // ---------- 8.38, 8.40, 8.44, 8.47: военная техника — только армии; даты в нужном падеже ----------
  {const s=load('toyoda-1960-04'),bmp=s.models.find(m=>/БМП/.test(m.name));
   CK(bmp&&milOnly(bmp)&&!raceKindOk(bmp),'Тоёда-1960: «'+(bmp&&bmp.name)+'» — военная машина, в гонки не идёт');
   const sm=showModel(s);CK(sm&&!milOnly(sm),'на автосалон идёт «'+(sm&&sm.name)+'», а не боевая машина пехоты');
   CK(!trialCars(s,'truck').some(milOnly)&&!trialCars(s,'people').some(milOnly),'в гражданский пробег и пари боевая машина не идёт');
   CK(['b28','b29','b60','b61','b62','b63','b26','b27'].every(id=>milOnly({b:id}))&&!milOnly({b:'b6'})&&!milOnly(s.models.find(m=>!isTruck(m)&&!isMoto(m))),'броневик, танки, БТР, БМП, самоходка, штабная и санитарная — военные; фургон и легковая — нет');}
  {const t=(1971-1895)*12+1;CK(miDateIn(t)==='в феврале 1971 года'&&miDateTill(t)==='до февраля 1971 года'&&miDateFrom(t)==='февраля 1971 года','даты: «вернётся в феврале 1971 года», «до февраля 1971 года»');
   const s=load('honda-1971-04');const inj=Object.keys(s.inj||{});const txt=inj.map(id=>injNote(s,id)).join(' | ');
   CK(!inj.length||(/вернётся в [а-я]+е \\d{4} года/.test(txt)&&!/вернётся в (январь|февраль|март|апрель|июнь|июль|август|сентябрь|октябрь|ноябрь|декабрь) /.test(txt)),'Хонда-1971, строка о травме: '+txt.slice(0,90));}
  // ---------- 8.38, п. 3–4: больной пилот не занимает место; пустой список пилотов — с выходом ----------
  {const s=load('honda-1971-04'),T=teamSeats(s),sick=(s.drivers||[]).filter(id=>drvOut(s,id)).length;
   CK(T.own===(s.drivers||[]).length&&T.sick===sick&&T.fit===T.own-sick&&T.free===3-T.fit&&sick>=1,'Хонда-1971: по контракту '+T.own+', на лечении '+T.sick+' — свободных мест '+T.free+' (больной место не занимает)');
   s.drivers=['x1','x2','x3'];const d0=drvOut;drvOut=(q,id)=>id!=='x3';const T2=teamSeats(s);drvOut=d0;
   CK(T2.fit===1&&T2.free===2,'трое по контракту, двое в больнице — можно нанять ещё двоих');
   const src=fs.readFileSync(__SRC+'/40-race-setup.js','utf8');CK(/Посадить в эту машину некого/.test(src)&&/data-act="rTeam"/.test(src)&&typeof ACT.rTeam==='function','в заявке при пустом списке пилотов — строка «некого посадить» и кнопки выхода');}
  // ---------- 8.47: один чемпионат в году; формульная машина под своим именем; 8.38: строка о шинах ----------
  CK(CHAMPS.gp.years(1949)&&!CHAMPS.gp.years(1950)&&!CHAMPS.gp.years(1960)&&CHAMPS.wc.years(1960)&&CHAMPS.gp.years(1906)&&!CHAMPS.gp.years(1926),'газетный «Сезон Гран-при» кончается в 1949 году: с 1950-го — только чемпионат мира');
  {const s=load('toyoda-1961-06'),rc=RACES.find(r=>r.id==='monaco'&&r.y===1961),don=formulaDonor(s,1961),F=formulaAt(1961);
   const lab=don?entryLabel(s,rc,{prep:3,md:don}):'',lab2=don?entryLabel(s,rc,{prep:1,md:don}):'';
   CK(!formulaCar(s,1961)||(lab===formulaName(s,F)&&lab!==don.name&&lab2===don.name),'Тоёда-1961: формульная машина в заявке — «'+lab+'», а не «'+(don&&don.name)+'»');
   const src=fs.readFileSync(__SRC+'/40-race-setup.js','utf8');CK(src.includes('км · гонка ')&&src.includes('не хватит')&&src.includes('фары остаются — в гонке ночь'),'заявка: «ресурс шин ≈… км · гонка … км — хватит», облегчённая подготовка ночью — с фарами');}
  // ---------- раздел 2: события рынка не идут в плановую экономику ----------
  {const W=WORLD.find(w=>w.id==='oil73'),L=WORLD.find(w=>w.id==='lm55'),E=WORLD.find(w=>w.id==='eu93');
   CK(worldPlanOff(W,{country:'ru',y:1973})&&worldPlanOff(W,{country:'cz',y:1973})&&!worldPlanOff(W,{country:'us',y:1973})&&!worldPlanOff(L,{country:'ru',y:1955})&&!worldPlanOff(E,{country:'ru',y:1993})&&!worldPlanOff(E,{country:'cz',y:1993}),'нефтяное эмбарго 1973 года не приходит в СССР и Чехословакию; Ле-Ман 1955 — всем; после плана рынок возвращается');}
  console.error=cerr;console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
