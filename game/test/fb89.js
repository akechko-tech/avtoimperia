// 0.89 (89.4–89.6): отзыв при выключенном сборе, когда показывать строку, номера событий и повторы, прошлый сеанс, шаг начала партии, зеркало записей.   node game/test/fb89.js
const S=require('./saves.js');global.__S=S;global.__RZ=require('../../tools/tele/razbor.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};console.warn=function(){};ERRLOG.mute=1;
  // 89.6 п. 6: проглоченные ошибки при запуске
  const q0=ERRLOG.quiet.filter(q=>/constant variable|econCrowd/.test(q.msg));CK(!q0.length,'при запуске нет проглоченных ошибок: '+JSON.stringify(q0.map(q=>q.msg)));
  const sent=[];let net=true;globalThis.fetch=(u,o)=>{if(!net)return Promise.reject(new Error('нет сети'));sent.push({u,o});return Promise.resolve({ok:false,status:0,type:'opaque'});};
  TELE88.key='';TELE88.form='https://docs.google.com/forms/d/e/1FAIpQLtest_-x/formResponse';TELE88.ent='entry.12345';const txt=x=>x.o.body.get('entry.12345');
  G=migrate(__S.read('duryea-1908-10'));G.company='Секретная Фирма Иванова';
  // ---------- отказ от сбора: уходит только отзыв, целиком ----------
  tele88Set(false);const T='Ёжик, «кавычки», 50 % и\\nвторая строка — '+'я'.repeat(940);
  errNote(new Error('до отзыва'),'проба');tele88('x');step();fbSend89({kind:'all',stars:4,text:T});CK(fbQ89().length===1&&tele88Q().length===0,'сбор выключен: в очереди только отзыв');
  net=false;
  fbFlush89().then(r=>{CK(r===false&&fbQ89().length===1,'без сети отзыв ждёт');net=true;return fbFlush89();}).then(r=>{CK(r===true&&!fbQ89().length&&sent.length===1&&sent[0].u===TELE88.form&&sent[0].o.mode==='no-cors','отзыв ушёл одной строкой');
    const c=txt(sent[0]),Z=__RZ.cell(c);CK(/^★★★★☆ 4\\/5 · Ёжик, «кавычки», 50 % и вторая строка/.test(c),'строка таблицы начинается с оценки и первых слов: '+c.slice(0,60));
    CK(Z&&Z.ev.length===1&&Z.ev[0].e==='vm_feedback'&&Z.ev[0].text===T&&T.length>950,'текст дошёл целиком, с кириллицей и переносом');
    CK(/^vm-otzyv-/.test(Z.h.id)&&!/Секретная|duryea|"hero"/.test(c),'без номера копии, партии и названия фирмы');CK(tele88Ans()==='no'&&tele88('y')===false,'отзыв общего согласия не включил');return tele88Flush(true);})
  .then(r=>{CK(r===false&&sent.length===1,'после отказа ничего, кроме отзыва, не ушло');
    // оценка 1–3 ждёт слов; слова — в ту же строку
    const id=fbSend89({kind:'race',stars:2},true);return fbFlush89().then(r=>{CK(r===false&&fbQ89().length===1,'низкая оценка ждёт слов');fbWords89(id,'Заносит');return fbFlush89();});})
  .then(r=>{const Z=__RZ.cell(txt(sent[1]));CK(r&&Z.ev[0].stars===2&&Z.ev[0].text==='Заносит'&&Z.ev[0].kind==='race','оценка и слова — одной строкой');
    // сообщение об ошибке
    errNote(new RangeError('сломалось у «Секретная Фирма Иванова»'),'карточка');const a=bugInfo89(false),b=bugInfo89(true);CK(!/Иванова/.test(JSON.stringify(a))&&a.errs.some(x=>/сломалось/.test(x)),'ошибки приложены, название фирмы вырезано');CK(b.firm==='Секретная Фирма Иванова'&&b.gy===G.y,'с галочкой — сведения о партии');
    fbSend89(Object.assign({kind:'bug',text:'Пропала дорога'},a));return fbFlush89();})
  .then(r=>{CK(r&&/^ОШИБКА · Пропала дорога/.test(txt(sent[2]))&&Array.isArray(__RZ.cell(txt(sent[2])).ev[0].errs),'ошибка: строка читается глазами, журнал внутри');
    // ---------- когда показывать ----------
    const gid=document.getElementById;document.getElementById=function(k){return k==='tele88'||k==='lang88'?null:gid.apply(this,arguments);};
    const set=o=>{localStorage.setItem(FB89.k,JSON.stringify(Object.assign({ver:GAME_VER,done:{},miss:0,t:0,runs:3,yr:1},o)));FB89.shown=0;FB89.errAt=0;G.over=false;G.bust=null;};
    set({});CK(fbMay89('race'),'третий запуск — можно');set({runs:2});CK(!fbMay89('race'),'второй запуск — рано');set({runs:1,t:1800});CK(fbMay89('race'),'полчаса игры — можно');
    set({yr:0});CK(!fbMay89('race')&&!fbMay89('model')&&fbMay89('year'),'до первого годового отчёта — только сам отчёт');set({done:{race:1}});CK(!fbMay89('race')&&fbMay89('year'),'каждый вид — раз на сборку');
    set({miss:2});CK(!fbMay89('race'),'две подряд не тронул — тишина');set({miss:2,done:{race:1},ver:'старая'});CK(fbMay89('race'),'новая сборка — снова можно');set({});FB89.shown=1;CK(!fbMay89('race'),'за сеанс — одна');
    set({});FB89.errAt=Date.now();CK(!fbMay89('race'),'сразу после ошибки — нет');set({});G.over=true;CK(!fbMay89('race'),'после банкротства — нет');G.over=false;NGR88.on=1;CK(!fbMay89('race'),'в новогоднем заезде — нет');
    // ---------- сведения автору ----------
    tele88Set(true);tele88QSave([]);const g0=TELE88.games;CK(JSON.stringify(tele88Game(G))==='{"ng":1}','новогодний заезд: вместо партии — ng:1');NGR88.on=0;
    for(let i=0;i<5;i++)tele88('p',{k:i});const Q=tele88Q(),I=new Set(Q.map(x=>x.properties.i));CK(Q.length===5&&I.size===5&&![...I].includes(undefined),'у каждого события свой номер');
    const cl=tele88Cell(Q),esc2=x=>'"'+x.replace(/"/g,'""')+'"',Z=__RZ.razbor('Отметка,Сведения\\n1,'+esc2(cl)+'\\n2,'+esc2(cl)+'\\n3,'+esc2(tele88Cell(Q.slice(3)))+'\\n');CK(Z.all===12&&Z.dup===7&&Z.ev.length===5&&!Z.bad,'повторно посланная пачка при разборе считается один раз: '+JSON.stringify([Z.all,Z.dup,Z.ev.length]));
    // прошлый сеанс
    const P={t0:1e12,hb:1e12+42e4,on:1,tab:'race',scene:'race',hid:1,gl:2,mem:300},PV=(x,how)=>{SESS82.prev=Object.assign({},P,x);SESS82.how=how;SESS82.cur={t0:1e12+42e4+7000};return prev89();};
    let o=PV({},sess82How(P,'reload',false));CK(o.ok===0&&o.end==='bg'&&o.gap===7&&o.scene==='race'&&o.min===7&&o.gl===2,'свёрнутую игру убрала система, через 7 с запуск заново: '+JSON.stringify(o));
    o=PV({closed:1},sess82How({closed:1},'reload',false));CK(o.ok===1&&o.end==='reload','страницу обновил игрок: '+JSON.stringify(o));o=PV({hid:0},'broken');CK(o.ok===0&&o.end==='crash','оборвалась на экране');
    CK(PV({closed:1},'closed').end==='closed'&&PV({},'closed').end==='tab'&&PV({},'discard').end==='discard','закрыта, новая вкладка, выгружена — различаются');CK(PV({on:0,ng:1,hid:0},'broken').scene==='ng','обрыв в новогоднем заезде виден');SESS82.prev=null;CK(prev89()===null,'первый запуск — прошлого сеанса нет');
    // шаг начала партии
    tele88QSave([]);NGS89.cur='';ngStep89('new');ngStep89('dir');ngStep89('new');CK(NGS89.cur==='dir','перерисовка листа шаг не сбрасывает');ngStep89('hero');ngStep89('country');CK(NGS89.cur==='hero','шаг назад — помним дальний');ngLeave89();ngLeave89();
    let L=tele88Q().filter(x=>x.event==='vm_ngleave');CK(L.length===1&&L[0].properties.step==='hero'&&L[0].properties.stepn===4,'ушёл на выборе героя — одна запись');ngStep89('start');G.pending=[];step();CK(NGS89.cur===''&&ngLeave89()===false,'первый ход сделан — записи нет');
    // ---------- зеркало записей ----------
    const h=voiceHash('Марш!','aidar'),rel=voiceUrl('Марш!','aidar');CK(rel===MEDIA_REL+'voice-'+h[0]+'/'+h+'.mp3'&&musicUrl89('m1')===MEDIA_REL+'music/m1.m4a','зеркала нет — адреса прежние');
    MEDIA89.voice='https://example.github.io/voice/';MEDIA89.music='https://example.github.io/music/';CK(voiceUrl('Марш!','aidar')==='https://example.github.io/voice/'+h[0]+'/'+h+'.mp3'&&musicUrl89('m1')==='https://example.github.io/music/m1.m4a','зеркало задано — запись оттуда');CK(voiceUrl('Марш!','aidar',true)===rel,'вторая попытка — в релиз');
    MEDIA89.voice='http://example.com/';CK(voiceUrl('Марш!','aidar')===rel,'адрес без https не принимается');MEDIA89.voice=MEDIA89.music='';
    console.log(bad?'fb89: ПРОВАЛОВ: '+bad+', ok '+ok:'fb89: ok '+ok);process.exit(bad?1:0);}).catch(e=>{console.log('fb89: ПРОВАЛ — '+(e&&e.stack||e));process.exit(1);});
}`);
