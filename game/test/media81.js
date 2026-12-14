// 0.81 · медиа: 81.24 (один ролик на старте у героев со своим фильмом), 81.25 (портрет Жао Биня), 81.17/81.39 (глава не раньше своего времени, кадр).
//   node game/test/media81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;BOTS_OFF=true;START1895=false;
  for(const h of ['rao','tata','lamborghini','chung']){const P=PIONEERS[h];newGame(h,P.c,P.co,'normal','');const s=G,L=sagaList(s);s.pending=[];sagaDone(L[0].id,0);
    CK(!s.pending.some(p=>p.saga==='clip80'),h+': на старте один ролик — клипа после первой главы нет');CK(/data-act="sagaReplay" data-k="clip80"/.test(sagaCard(s)),h+': «Начало партии» в «Фильме» — сразу');}
  {newGame('volvo','se','В','normal','');const L=sagaList(G);sagaDone(L[0].id,0);CK(G.pending.some(p=>p.saga==='clip80')||(G.clip80&&G.clip80.seen),'«Вольво»: клип после первой главы — как было');}
  CK(PHOTO_FILE['Rao Bin statue']==='饒斌塑像.jpg'&&allTitles().includes('Rao Bin statue'),'портрет Жао Биня: снимок памятника спрашивается');
  IMG['Rao Bin statue']={src:'x.jpg',file:'饒斌塑像.jpg'};delete IMG['Rao Bin'];CK(/x\\.jpg/.test(portraitHTML('rao')),'портрет Жао Биня показывается');
  // главы не раньше своего времени
  {newGame('volvo','se','В','normal','');const s=G;const fut={id:'t81a',y:1944,t:'Как готовиться к миру',when:'y:1944',sc:[{say:'Сентябрь 1944 года. Война идёт к концу.'}]};
   const f0=sagaReady;s.y=1928;CK(!sagaReady(s,{...fut}),'глава 1944 года (война) в 1928-м не открывается');
   const near={id:'t81b',y:1931,t:'Новая модель',when:'vol:1931',sc:[{say:'Новая модель.'}]};s.y=1929;
   const r=sagaReady(s,near);CK(!r||/В истории это было в 1931 году; у вас — 1929/.test(sagaPaceText(s,near)),'глава на два года раньше — с пометкой');
   const far={id:'t81c',y:1986,t:'Новый «Цзефан»',when:'vol:1986',sc:[{say:'Чанчунь, 1986.'}]};s.y=1959;CK(!sagaReady(s,far),'глава 1986 года в 1959-м не открывается');
   const ch=sagaChapter(s,{id:'t81d',y:1930,sc:[{say:'Без кадра.'}]},false);CK(ch.sc[0].img===PIONEERS.volvo.wiki,'глава без кадров — кадр героя');}
  // 81.37: полоса заводской газеты о выполнении плана
  {newGame('rao','cn','Первый автозавод','normal','');const s=G;s.y=1959;s.m=0;s.plan80=s.plan80||{};s.plan80.res=s.plan80.res||{};s.pending=[];
   const f0=planDone80;planDone80=function(){return {f:1,val:1000,done:20000,n:18000,dn:20000,over:0};};try{planJudge80(s,1958);}finally{planDone80=f0;}
   const P=s.pending.find(p=>p.plan81);CK(P&&P.paper&&P.kicker==='Догнать и перегнать Англию!','план 1958 года — полоса газеты с лозунгом года');
   if(P){const h=paperHTML(P,s);CK(/Цичэ гунжэнь бао/.test(h)&&/#b3141c/.test(h)&&/машин сдано/.test(h),'«Цичэ гунжэнь бао»: красный заголовок и цифры плана');}}
  // 6.8: ролик-хроника перед исторической операцией
  {const L=Object.keys(REELS).filter(k=>k.startsWith('op:'));CK(L.length===FR_HIST.length,'у каждой исторической операции — ролик ('+L.length+')');
   CK(L.every(k=>REELS[k].sh.length>=2&&REELS[k].sh.some(x=>x.say)&&REELS[k].sh.filter(x=>x.say).every(x=>x.v||x.i)),'в ролике — титр, голос и кадры');
   const h=FR_HIST[0];const s=G;s.air=s.air||{};const P={kicker:'Фронт · приказ на вылет',title:h.n,choices:[['К вылету','air:front'],['Позже','ok']]};
   const f0=frHistNews;CK(typeof f0==='function','приказ на вылет обёрнут');}
  // 81.17 п. 2: голос — повтор сам, один диктор, без кнопки посреди кадра
  {const A0=Audio,T0=setTimeout,tt0=ttsSay,vd0=voiceDur,rv0=reelVoiceOn,gi0=document.getElementById;const T=[];let ttsN=0;const box={style:{},innerHTML:''};
   setTimeout=(f,ms)=>{T.push(f);return T.length;};document.getElementById=id=>id==='voicefail'?box:gi0(id);
   Audio=function(){const a={src:'',style:{},play(){a.n=(a.n||0)+1;return {then(ok){return {catch(c){}};}};},pause(){},load(){}};return a;};
   ttsSay=()=>{ttsN++;return true;};voiceDur=()=>3;reelVoiceOn=()=>true;
   try{VOICE.el=null;VOICE81.live=1;let end=0;voiceSay('Проба голоса.','aidar',()=>end++);const a=VOICE.el;
     a.onerror();CK(T.length>=1&&!end,'сбой записи — повтор назначен сам');T.shift()();CK(a.n===2,'повтор — та же запись ещё раз, без нажатия');
     a.onerror();CK(ttsN===0,'после второго сбоя телефон не читает: в партии уже звучал живой голос (один диктор)');
     CK(/Голос недоступен/.test(box.innerHTML)&&!/button/.test(box.innerHTML),'одна строка «Голос недоступен», без кнопки');
     CK(ERRLOG.quiet.some(q=>/^голос: load/.test(q.key)),'причина сбоя — в журнале ошибок');
     T.forEach(f=>f());CK(end===1,'кадр досматривается текстом и идёт дальше');
     voiceDur=()=>0;CK(voiceSay('Без записи','aidar',null)===0&&ttsN===0,'фраза без записи — без второго голоса');
     VOICE81.live=0;CK(voiceSay('Без записи','aidar',null)>0&&ttsN===1,'записей в партии не было — читает телефон, как раньше');
     voiceDur=()=>3;VOICE81.pool=[];for(let i=0;i<6;i++)voicePreload('Фраза '+i,'aidar');CK(VOICE81.pool.length===4,'заранее грузятся до четырёх фраз');}
   finally{Audio=A0;setTimeout=T0;ttsSay=tt0;voiceDur=vd0;reelVoiceOn=rv0;document.getElementById=gi0;VOICE.el=null;VOICE81.live=0;}}
  // 8.11: заставка — небо без боя, каждая четвёртая сцена
  {CK(SKY81.length>=5&&SKY81.every(sc=>FW_SC[sc.place]&&sc.roles.length>=2&&sc.roles.every(r=>!/fight|bomb|recon/.test(r[0]))),'небо в заставке: '+SKY81.length+' сцен на настоящих местах, без истребителей и бомбардировщиков');
   CK(SKY81.every(sc=>sky81Fleet(sc).every(x=>x.md&&x.md.name&&x.v>30)),'у каждой сцены — аэропланы года со своей скоростью');
   CK(sky81Pick(0).place==='reims'&&/Реймс/.test(sky81Pick(0).n)&&sky81Course(1150,560,10).length===10,'Реймс 1909 и круг между пилонами');
   DEMO.on=false;DEMO.n=2;const f0=sky81Start;let asked=0;sky81Start=()=>{asked++;return false;};const w0=demoWanted;demoWanted=()=>true;
   try{demoStart();}catch(e){}finally{sky81Start=f0;demoWanted=w0;try{demoStop();}catch(e){}}
   CK(asked===1&&DEMO.n>=3,'четвёртая сцена круга — небо; не вышло (нет 3D) — идёт гонка');}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));
}`);
