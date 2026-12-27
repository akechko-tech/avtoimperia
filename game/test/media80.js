// 0.80, медиа-сессия: свои фильмы героев (8.41, 8.48), погружение-клип (8.21), кинохроника 1957–1999 (4.18), главы к ходу партии (4.5), голос (8.54)
//   node game/test/media80.js        (HIST_START=1 ставит сам: старт героя по истории)
process.env.HIST_START='1';
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..','..');
const SRC=fs.readFileSync(path.join(ROOT,'research/0.80/media/sources.tsv'),'utf8').split('\n').slice(1).filter(Boolean).map(l=>l.split('\t'));
global.__SRC=new Set(SRC.filter(r=>r[4]&&/^https?:/.test(r[4])).map(r=>r[3]));
global.__VL=new Set(JSON.parse(fs.readFileSync(path.join(ROOT,'tools/media/voice_lines.json'),'utf8')).map(o=>o.h));
global.__REV=JSON.parse(fs.readFileSync(path.join(ROOT,'research/0.80/media/calendar-chapters-review.json'),'utf8'));
global.START1895_TEST=false;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;console.log('  ok  '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};try{ERRLOG.mute=1;}catch(_){}
  const quiet=()=>{for(let i=0;i<8;i++)try{closePaper();}catch(_){};G.pending=[];};
  const HEROES=Object.keys(HERO_START),NEW4=['tata','rao','lamborghini','chung'];
  const srcOK=t=>__SRC.has(String(t).replace(/\\s+/g,' ').trim());
  const voiced=(t,v)=>__VL.has(voiceHash(t,v));
  // ================= 8.41, 8.48: свои фильмы четырёх героев =================
  for(const k of NEW4){const L=SAGA[k]||[],y0=HERO_START[k].y,ys=L.map(c=>c.y);
    newGame(k,PIONEERS[k].c,'Т','normal');quiet();
    const noSrc=L.flatMap(c=>c.sc.filter(x=>!srcOK(x.say||x.line)).map(x=>c.id));
    CK(L.length>=6&&L[0].when==='start'&&ys[0]===y0&&ys.every((y,i)=>y>=y0&&y<=1999&&(!i||y>=ys[i-1])),PIONEERS[k].name+': свой фильм — '+L.length+' глав, '+(ys[0]||'—')+'–'+(ys[ys.length-1]||'—'));
    CK(sagaList(G)===SAGA[k],PIONEERS[k].name+': в партии — свой фильм, а не «своего героя»');
    CK(L.length&&!noSrc.length,PIONEERS[k].name+': у каждой фразы глав — источник'+(noSrc.length?' (нет: '+[...new Set(noSrc)].join(', ')+')':''));
    CK(L.every(c=>c.q&&c.o&&c.o.length>=2&&c.o.every(o=>o.t&&o.res&&sagaFxText(o.fx,G))),PIONEERS[k].name+': вопрос и два выбора с последствиями в каждой главе');
    CK(!/велосипедный мастер|таксомоторн|лошади шарахаются|Жозефин/i.test(JSON.stringify(L)),PIONEERS[k].name+': ни строки из фильма «своего героя»');}
  // ================= 8.21: погружение-клип =================
  {const miss=[],short=[],bad5=[],noV=[],dup=new Map();
   for(const k of HEROES){const C=CLIP80[k];if(!C){miss.push(k);continue;}const P=C.parts,F=clip80Frames(C);
     if(!(P.situation.length&&P.who.length&&P.challenge.length&&P.paths.length>=2&&P.ambition))bad5.push(k);
     const sec=F.reduce((a,f)=>{const t=clip80Text(f);return a+Math.max(3.8,1.6+t.length/14);},0);if(F.length<11||F.length>15||sec<55||sec>110)short.push(k+' '+F.length+' кадров, '+Math.round(sec)+' с');
     F.forEach(f=>{const t=clip80Text(f);if(!voiced(t,clip80Voice(f)))noV.push(k);const d=dup.get(t);if(d&&d!==k)dup.set(t,d+'+'+k);else dup.set(t,k);});}
   const dups=[...dup.entries()].filter(([t,k])=>k.includes('+'));
   {const L85=['honda63','mazda','subaru','kia','maruti'];for(let i=miss.length-1;i>=0;i--)if(L85.includes(miss[i]))miss.splice(i,1);}   // 0.85: поздние герои — без клипа, пока автор не разрешил озвучку новых фраз
   CK(!miss.length,'клип есть у всех '+HEROES.length+' героев'+(miss.length?' (нет: '+miss.join(', ')+')':''));
   CK(!bad5.length,'все пять частей — ситуация, кто есть кто, вызов, пути (≥2), амбиция'+(bad5.length?' (не хватает: '+bad5.join(', ')+')':''));
   CK(!short.length,'11–15 кадров, около 60–100 секунд'+(short.length?' ('+short.slice(0,6).join('; ')+')':''));
   CK(!dups.length,'ни одна фраза не повторяется у разных героев'+(dups.length?' ('+dups.slice(0,3).map(x=>x[1]).join('; ')+')':''));
   CK(!noV.length,'каждая фраза клипа — в списке записей голоса (voice_lines.json)'+(noV.length?' (нет у: '+[...new Set(noV)].join(', ')+')':''));}
  {const LEG=['ford08','chev21','vw45','toyota49','mini59','gt40','vaz66','honda58','bleriot09'],no=LEG.filter(id=>{const C=CLIP80['leg:'+id];return !C||!C.parts.situation.length||!C.parts.paths.length||!C.parts.ambition||clip80Frames(C).length<11;});
   CK(!no.length,'легендарные сценарии (8.20): клип-бриф у 9 сценариев, которые не совпадают с героем по году'+(no.length?' (нет: '+no.join(', ')+')':''));
   newGame('ford','us','Ф','normal');quiet();G.leg={id:'ford08'};CK(clip80Of(G)===CLIP80['leg:ford08'],'в сценарии — клип сценария по s.leg.id');delete G.leg;G.y0=1908;CK(clip80Of(G)===null,'исторический герой не в свой год без сценария — без клипа');}
  {newGame('volvo','se','Вольво','normal');quiet();const L=sagaList(G);
   CK(!clip80Want(G),'клип ждёт первую главу фильма (ролик старта)');
   sagaDone(L[0].id,0);const q=G.clip80&&G.clip80.seen||G.pending.some(p=>p.saga==='clip80');CK(q,'после первой главы — клип (в очереди фильма)');
   resolve('saga');CK(G.clip80&&G.clip80.seen&&G.clip80.amb==='hist'&&G.clip80.steps.length>=2,'без экрана: клип засчитан, амбиция «Повторить историю», вех — '+((G.clip80||{}).steps||[]).length);
   const st=G.clip80.steps[0];G.y=st.y;G.peakLast=st.v;amb80Check(G);CK(st.st===1,'веха взята: '+st.t);
   const st2=G.clip80.steps[1];G.y=st2.y+1;G.peakLast=0;amb80Check(G);CK(st2.st===-1,'веха упущена: '+st2.t);
   CK(/Начало партии/.test(sagaCard(G))&&/Ваша амбиция/.test(sagaCard(G)),'«Империя» → «Фильм»: «Начало партии» и ход по вехам');
   for(const a of AMB80){G.y=1927;G.y0=1927;const S=amb80Steps(G,a.id);CK(S.length>=2&&S.every(x=>x.y<=1999&&x.v>0),'амбиция «'+a.n+'»: '+S.map(x=>x.t).join('; '));}}
  {const s=G;s.y=1961;s.y0=1927;s.clip80=null;s.pending=[];sagaCheck(s);CK(!s.pending.some(p=>p.saga==='clip80'),'старое сохранение (1961): клип сам не всплывает');}
  {newGame('custom','fr','Т','normal');quiet();const C=clip80Of(G);CK(C&&clip80Frames(C).length>=1,'свой герой: клип из записанных строк по стране и году ('+(C?clip80Frames(C).length:0)+' кадров)');}
  // ================= 4.18: кинохроника 1957–1999 =================
  {const W=WORLD.filter(w=>w.y>=1957&&!/^br80-/.test(w.id)&&w.id!=='lm55'&&w.id!=='mvtp55');const no=W.filter(w=>!w.reel||!REELS[w.reel]).map(w=>w.id);
   CK(!no.length,'у мировых событий 1957–1999 годов — ролик кинохроники: '+(W.length-no.length)+' из '+W.length+(no.length?' (нет: '+no.join(', ')+')':''));
   const R=Object.entries(REELS).filter(([k,r])=>r.m80);const noS=[],noV=[];
   R.forEach(([k,r])=>r.sh.forEach(x=>{if(x.say&&!x.plant&&!srcOK(x.say))noS.push(k);if(x.say&&!voiced(x.say,'aidar'))noV.push(k);}));
   CK(R.length&&!noS.length,'у каждой фразы кинохроники — источник'+(noS.length?' (нет: '+[...new Set(noS)].join(', ')+')':''));
   CK(R.length&&!noV.length,'каждая фраза кинохроники — в списке записей голоса'+(noV.length?' (нет: '+[...new Set(noV)].join(', ')+')':''));
   const lens=R.map(([k,r])=>[k,reelLen(r,G)]);const L2=lens.filter(([k,l])=>l<45||l>190);CK(!L2.length,'длина роликов 45–190 с (ролики 1906–1929 годов — до 167 с; у nader65 — две цитаты)'+(L2.length?' ('+L2.map(x=>x.join(' ')).join('; ')+')':''));}
  // ================= 4.5: главы о деле — к ходу партии =================
  {const firm=__REV.filter(r=>!r.keep&&r.st);const left=firm.filter(r=>sagaWhen({id:r.id,when:'y:1900'}).every(w=>/^(y|t):/.test(w)));
   CK(firm.length>100&&!left.length,'главы о деле фирмы ('+firm.length+') приходят по состоянию партии, по календарю — только мир и биография ('+(__REV.length-firm.length)+')');
   newGame('packard','us','Паккард','normal');quiet();const ch=SAGA.packard.find(c=>SAGA_ST80[c.id]&&SAGA_ST80[c.id].some(w=>/^vol:/.test(w)));
   if(ch){const y=+SAGA_ST80[ch.id].find(w=>/^vol:/.test(w)).slice(4);G.y=Math.max(G.y,y-6);G.peakLast=0;CK(!sagaReady(G,ch),ch.id+': до масштаба и даты — не приходит');
     G.peakLast=1e6;CK(sagaReady(G,ch),ch.id+': завод дорос до масштаба '+y+' года раньше истории ('+G.y+') — глава приходит раньше');
     G.peakLast=0;G.y=y+3;CK(sagaReady(G,ch),ch.id+': через три года после даты — приходит сама («история шла быстрее»)');}
   const mc=Object.keys(SAGA_ST80).find(id=>SAGA_ST80[id].includes('mil')),hk=Object.keys(SAGA).find(h=>SAGA[h].some(c=>c.id===mc)),mch=SAGA[hk].find(c=>c.id===mc);
   if(mch){const s={...G,y:mch.y+5,milTotal:0,air:null};CK(!sagaReady(s,mch),mc+': глава о военном заказе без военного заказа не приходит');s.milTotal=10;CK(sagaReady(s,mch),mc+': с военным заказом — приходит');}}
  // ================= 8.54: новые фразы — в списке для задания voice80 =================
  {const L=[];NEW4.forEach(k=>(SAGA[k]||[]).forEach(c=>{c.sc.forEach(x=>L.push([x.say||x.line,sagaVoiceOf(x)]));L.push([c.q,SAGA_NARR]);c.o.forEach(o=>L.push([o.res,SAGA_NARR]));}));
   const no=L.filter(([t,v])=>!voiced(t,v));CK(L.length&&!no.length,'фразы новых фильмов ('+L.length+') — в списке записей голоса'+(no.length?' (нет '+no.length+')':''));
   CK(voiced('К чему стремитесь вы?',SAGA_NARR)&&voiced('Какой путь выберете?',SAGA_NARR),'вопросы клипа — в списке записей голоса');}
  console.log(bad?'ОШИБОК: '+bad:'всё в порядке','('+ok+' проверок)');
}`);
