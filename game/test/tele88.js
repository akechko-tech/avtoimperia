// 0.88: сведения автору — согласие, очередь, состав событий (без имён и названий фирм), отправка пачкой, новая сборка.  node game/test/tele88.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};console.warn=function(){};ERRLOG.mute=1;
  const LS=new Proxy({},{get:(o,k)=>localStorage.getItem(k)});
  const sent=[];let net=true;globalThis.fetch=(u,o)=>{if(!net)return Promise.reject(new Error('нет сети'));sent.push({u,o,b:o&&typeof o.body==='string'?JSON.parse(o.body):null});if(/formResponse$/.test(u))return Promise.resolve({ok:false,status:0,type:'opaque'});return Promise.resolve({ok:true,json:()=>Promise.resolve({body:'Сборка №140 от коммита x',assets:[{browser_download_url:'https://github.com/akechko-tech/avtoimperia/releases/download/proba/avtoimperia-proba.apk',size:320e6}]})});};
  // 1. без ключа — ничего
  CK(TELE88.key===''||typeof TELE88.key==='string','ключ проекта — строка');const key0=TELE88.key,form0=TELE88.form,ent0=TELE88.ent;CK(tele88Form(),'адрес формы автора записан верно');TELE88.key='';TELE88.form='';TELE88.ent='';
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
    // 7б. свой сборщик: форма Google автора, пачка — одна строка таблицы
    const key1=TELE88.key;TELE88.key='';TELE88.form='https://example.com/forms/d/e/x/formResponse';TELE88.ent='entry.1';CK(!tele88Form()&&!tele88Can(),'чужой адрес формой не считается');
    TELE88.form='https://docs.google.com/forms/d/e/1FAIpQLtest_-x/formResponse';TELE88.ent='поле';CK(!tele88Form(),'поле должно быть entry.N');
    TELE88.ent='entry.12345';CK(tele88Form()&&tele88Can()&&tele88On(),'форма Google задана — сбор работает и без ключа PostHog');
    while(tele88Q().length)tele88QSave(tele88Q().slice(1));G.company='Секретная Фирма Иванова';tele88('probe2',tele88Game(G));errNote(new RangeError('проба формы'),'карточка формы');const fq=tele88Q().length;
    net=false;return tele88Flush(true).then(r0=>{CK(r0===false&&tele88Q().length===fq,'форма: без сети очередь цела');net=true;return tele88Flush(true);}).then(r3=>{
      const F=sent.filter(x=>/formResponse$/.test(x.u)).pop();CK(r3===true&&F&&F.u===TELE88.form&&F.o.mode==='no-cors'&&F.o.method==='POST'&&F.o.credentials==='omit','форма: запрос ушёл на адрес формы, без чтения ответа');
      const txt=F&&F.o.body&&F.o.body.get?F.o.body.get('entry.12345'):'';const L=String(txt).split('\\n');let H={},EV=[];try{H=JSON.parse(L[1]);EV=L.slice(2).map(x=>JSON.parse(x));}catch(e){CK(false,'форма: строки ячейки разбираются — '+e.message);}
      CK(fq===2&&H.n===2&&EV.length===2&&H.id===tele88Id()&&H.ver===GAME_VER&&!!H.plat,'форма: в ячейке общее для пачки и по строке на событие ('+EV.length+')');
      CK(L[0].indexOf(tele88Id())===0&&/probe2/.test(L[0])&&/ERR/.test(L[0]),'форма: первая строка ячейки читается глазами — '+L[0]);
      const e1=EV.find(x=>x.e==='vm_probe2'),e2=EV.find(x=>x.e==='$exception');CK(e1&&e1.hero===G.pioneer&&e1.gy===G.y&&!('ua' in e1)&&!('ver' in e1),'форма: событие несёт своё, общее не повторяется');
      CK(e2&&e2.etype==='RangeError'&&/проба формы/.test(e2.msg)&&e2.where==='карточка формы'&&typeof e2.stack==='string','форма: ошибка — тип, текст, место и стек');
      CK(!/"\\$[a-z_]+":/.test(txt)&&!/Секретная|Иванова|Секретов/.test(txt),'форма: без служебных полей и без названия фирмы');CK(tele88Q().length===0,'форма: отправленное убрано из очереди');
      for(let i=0;i<60;i++)tele88('big',{s:'я'.repeat(900),i});const bq=tele88Q(),bn=tele88Fit(bq);CK(bn>=1&&bn<bq.length&&tele88Cell(bq.slice(0,bn)).length<=TELE88.cell,'форма: пачка режется под размер ячейки ('+bn+' из '+bq.length+', '+tele88Cell(bq.slice(0,bn)).length+' зн.)');
      return tele88Flush(true);}).then(r4=>{const F2=sent.filter(x=>/formResponse$/.test(x.u)).pop();CK(r4===true&&F2.o.body.get('entry.12345').length<=TELE88.cell&&tele88Q().length>0,'форма: большая очередь уходит частями');
      while(tele88Q().length)tele88QSave(tele88Q().slice(1));TELE88.form='';TELE88.ent='';TELE88.key=key1;});}).then(()=>{
    // 8. очередь не растёт без конца
    for(let i=0;i<TELE88.max+50;i++)tele88('flood',{i});clearTimeout(TELE88.timer);CK(tele88Q().length<=TELE88.max,'очередь ограничена: '+tele88Q().length);
    // 9. «нет» стирает очередь
    tele88Set(false);CK(!LS[TELE88.q]&&!tele88On(),'выключение стирает неотправленное');
    // 10. новая сборка
    const gv=GAME_VER;CK(upd88Mine()===0||typeof upd88Mine()==='number','номер своей сборки читается');
    return upd88Check(true);}).then(c=>{CK(c===null||c.n===140,'веб-версия сборку не спрашивает, APK видит №140');
    UPD88.last={n:140,url:'https://github.com/akechko-tech/avtoimperia/releases/download/proba/avtoimperia-proba.apk',mb:305};
    const um=upd88Mine;upd88Mine=()=>129;CK(/№140/.test(upd88HTML())&&/avtoimperia-proba\\.apk/.test(upd88HTML()),'есть сборка новее — строка со ссылкой');upd88Mine=()=>140;CK(upd88HTML()==='','сборка та же — строки нет');
    UPD88.last.url='https://example.com/x.apk';upd88Mine=()=>1;CK(upd88HTML()==='','чужой адрес не показывается');upd88Mine=um;TELE88.key=key0;TELE88.form=form0;TELE88.ent=ent0;
    console.log(bad?'tele88: ПРОВАЛОВ: '+bad+', ok '+ok:'tele88: ok '+ok);process.exit(bad?1:0);}).catch(e=>{console.log('tele88: ПРОВАЛ — '+(e&&e.stack||e));process.exit(1);});
}`);
