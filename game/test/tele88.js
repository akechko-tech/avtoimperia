// 0.88: сведения автору — согласие, очередь, состав событий (без имён и названий фирм), отправка пачкой, новая сборка.  node game/test/tele88.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};console.warn=function(){};ERRLOG.mute=1;
  const LS=new Proxy({},{get:(o,k)=>localStorage.getItem(k)});
  const sent=[];let net=true;globalThis.fetch=(u,o)=>{if(!net)return Promise.reject(new Error('нет сети'));sent.push({u,b:o&&o.body?JSON.parse(o.body):null});return Promise.resolve({ok:true,json:()=>Promise.resolve({body:'Сборка №140 от коммита x',assets:[{browser_download_url:'https://github.com/akechko-tech/avtoimperia/releases/download/proba/avtoimperia-proba.apk',size:320e6}]})});};
  // 1. без ключа — ничего
  CK(TELE88.key===''||typeof TELE88.key==='string','ключ проекта — строка');const key0=TELE88.key;TELE88.key='';
  CK(!tele88Can()&&!tele88On()&&tele88('x',{})===false&&!LS[TELE88.q],'без ключа сбора нет');
  // 2. с ключом, но без ответа и с «нет» — ничего
  TELE88.key='phc_test';CK(tele88Can()&&!tele88On()&&tele88('x')===false,'до ответа игрока ничего не копится');
  tele88Set(false);CK(tele88Ans()==='no'&&tele88('x')===false&&!LS[TELE88.q],'«Нет» — ничего не копится');
  // 3. «да»
  tele88Set(true);CK(tele88Ans()==='yes'&&tele88On(),'«Да» включает сбор');
  G=migrate(__S.read('duryea-1908-10'));G.company='Секретная Фирма Иванова';if(G.racer)G.racer.name='Пётр Секретов';
  tele88('probe',tele88Game(G));let Q=tele88Q();const E=Q[Q.length-1];
  CK(E&&E.event==='vm_probe'&&E.properties.distinct_id===tele88Id()&&/^vm-[0-9a-f]{20}$/.test(tele88Id()),'событие в очереди, номер копии случайный');
  CK(E.properties.$geoip_disable===true&&E.properties.$process_person_profile===false,'без места по адресу и без профиля человека');
  CK(E.properties.hero===G.pioneer&&E.properties.country===G.country&&E.properties.gy===G.y,'страна, герой и год партии есть');
  const all=()=>JSON.stringify(tele88Q());CK(!/Секретная|Иванова|Секретов/.test(all()),'названия фирмы и имени в событии нет');
  // 4. ошибка — одна запись на одну ошибку, без названия фирмы
  const n0=tele88Q().length;errNote(new TypeError('проба сбора'),'карточка проверки');errNote(new TypeError('проба сбора'),'карточка проверки');
  Q=tele88Q();const X=Q.filter(e=>e.event==='$exception');CK(Q.length===n0+1&&X.length===1,'повтор той же ошибки не шлётся дважды ('+(Q.length-n0)+')');
  CK(X[0].properties.$exception_list[0].type==='TypeError','тип ошибки есть');
  CK(/проба сбора/.test(X[0].properties.$exception_list[0].value)&&Array.isArray(X[0].properties.$exception_list[0].stacktrace.frames)&&X[0].properties.where==='карточка проверки','текст, стек и место ошибки есть');
  CK(!/Секретная|Иванова|Секретов/.test(all()),'в записи об ошибке нет названия фирмы');
  // 5. год партии
  const y0=tele88Q().filter(e=>e.event==='vm_year').length;G.pending=[];for(let i=0;i<14;i++){G.pending=[];step();}
  const Y=tele88Q().filter(e=>e.event==='vm_year');CK(Y.length===y0+1&&Y[Y.length-1].properties.models>=0&&typeof Y[Y.length-1].properties.cash10==='number','раз в игровой год — сводка ('+(Y.length-y0)+')');
  CK(!/Секретная|Иванова|Секретов/.test(all()),'в сводке года нет названия фирмы');
  // 6. ход партии с сбором и без — один и тот же
  const run=on=>{localStorage.setItem(TELE88.k,on?'yes':'no');let a=7;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};G=migrate(__S.read('duryea-1908-10'));for(let i=0;i<8;i++){G.pending=[];step();}return Math.round(G.cash)+'|'+G.y+'|'+G.m+'|'+(G.models||[]).length;};
  const A=run(true),B=run(false);CK(A===B,'партия со сбором и без — одинаковая: '+A+' / '+B);localStorage.setItem(TELE88.k,'yes');
  // 7. отправка: пачкой, нужный адрес и ключ; без сети очередь цела
  net=false;const qn=tele88Q().length;
  tele88Flush().then(r1=>{CK(r1===false&&tele88Q().length===qn,'без сети очередь не теряется');net=true;return tele88Flush(true);}).then(r2=>{
    const P=sent.filter(x=>/\\/batch\\/$/.test(x.u)).pop();CK(r2===true&&P&&P.u==='https://eu.i.posthog.com/batch/'&&P.b.api_key==='phc_test'&&P.b.batch.length===Math.min(qn,TELE88.pack),'пачка ушла в PostHog (Европа) с ключом проекта');
    CK(tele88Q().length===qn-Math.min(qn,TELE88.pack),'отправленное убрано из очереди');CK(!/Секретная|Иванова|Секретов/.test(JSON.stringify(P.b)),'в отправленном нет названия фирмы');
    // 8. очередь не растёт без конца
    for(let i=0;i<TELE88.max+50;i++)tele88('flood',{i});clearTimeout(TELE88.timer);CK(tele88Q().length<=TELE88.max,'очередь ограничена: '+tele88Q().length);
    // 9. «нет» стирает очередь
    tele88Set(false);CK(!LS[TELE88.q]&&!tele88On(),'выключение стирает неотправленное');
    // 10. новая сборка
    const gv=GAME_VER;CK(upd88Mine()===0||typeof upd88Mine()==='number','номер своей сборки читается');
    return upd88Check(true);}).then(c=>{CK(c===null||c.n===140,'веб-версия сборку не спрашивает, APK видит №140');
    UPD88.last={n:140,url:'https://github.com/akechko-tech/avtoimperia/releases/download/proba/avtoimperia-proba.apk',mb:305};
    const um=upd88Mine;upd88Mine=()=>129;CK(/№140/.test(upd88HTML())&&/avtoimperia-proba\\.apk/.test(upd88HTML()),'есть сборка новее — строка со ссылкой');upd88Mine=()=>140;CK(upd88HTML()==='','сборка та же — строки нет');
    UPD88.last.url='https://example.com/x.apk';upd88Mine=()=>1;CK(upd88HTML()==='','чужой адрес не показывается');upd88Mine=um;TELE88.key=key0;
    console.log(bad?'tele88: ПРОВАЛОВ: '+bad+', ok '+ok:'tele88: ok '+ok);process.exit(bad?1:0);}).catch(e=>{console.log('tele88: ПРОВАЛ — '+(e&&e.stack||e));process.exit(1);});
}`);
