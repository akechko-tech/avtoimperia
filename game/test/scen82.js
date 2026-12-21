// 0.82 · сценарии и медиа: 82.34 — цель сценария и ставка противостояния сразу после гонки; сохранения автора «Форд Мотор» 1966 года.
//   node game/test/scen82.js
global.__S=require('./saves.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;BOTS_OFF=true;START1895=false;
  let SHEET='',PAPER=[];openSheet=h=>{SHEET=h;};{const f0=showPaper;showPaper=function(p){PAPER.push(p);};}
  const race=(key,pos,rvPos)=>{const s=G,rc=raceByKey(key),md=s.models.find(m=>m.legRace)||s.models[0],res=[];
    res.push({you:true,pos,fin:pos*100,drv:'Джим Кларк',drvId:'clark',md,label:md.name,prep:1,num:1});if(rvPos)res.push({name:riv81Side(s).rv,pos:rvPos,fin:rvPos*100,drv:'Лоренцо Бандини'});
    res.sort((a,b)=>a.pos-b.pos);SHEET='';PAPER=[];raceResults(rc,res,'sim',{len:rc.km*1000});return rc;};
  // сохранение автора после Ле-Мана 1966: звезда — при загрузке, ставка — в конце месяца
  {G=migrate(__S.read('ford-gt40-1966-05-after-lemans'));const s=G;CK(s.leg.st[0]===1&&s.leg.st[1]===1&&s.leg.st[2]===0,'сохранение после Ле-Мана: цель 1966 года отмечена при загрузке — '+JSON.stringify(s.leg.st));
   CK((s.log||[]).some(l=>/Сценарий: ★ взята/.test(l.text)),'строка в журнале');
   s.pending=[];step();CK(s.riv.acts[3].st===2&&s.log.some(l=>/фронт взят — гонка/.test(l.text)),'ставка противостояния за Ле-Ман 1966 — получена');}
  // сохранение до Ле-Мана: гонка — и сразу карточка, газета, звезда, ставка
  {G=migrate(__S.read('ford-gt40-1966-05'));const s=G;s.pending=[];CK(s.leg.st[0]===0,'до гонки цель не взята');
   const X=s.riv.acts[3],c0=s.cash;race('lemans-1966',1,4);
   CK(s.leg.st[0]===1,'победа в Ле-Мане 1966 — цель взята сразу');CK(X.st===2&&s.cash-c0>=X.stake,'ставка '+X.stake+' — в кассе сразу после гонки');
   CK(/Цель взята:/.test(SHEET)&&/Ле-Мана/.test(SHEET)&&/Ferrari — 4-е место: фронт ваш, ставка \\+/.test(SHEET),'итоги гонки: цель и ставка');
   CK(/★★★ .*1 из 2/.test(SHEET),'итоги гонки: ход цели «две победы подряд»');
   CK(PAPER.some(p=>/Цель сценария «[^»]+» взята/.test(p.text)&&/фронт ваш/.test(p.text)),'газета о победе говорит о цели и противостоянии');
   const c1=s.cash,n=s.log.filter(l=>/★ взята/.test(l.text)).length;s.pending=[];step();CK(s.log.filter(l=>/Сценарий: ★ взята/.test(l.text)).length===1,'цель отмечена один раз');}
  {G=migrate(__S.read('ford-gt40-1966-05'));const s=G;s.pending=[];race('lemans-1966',3,1);CK(s.leg.st[0]===0&&s.riv.acts[3].st===3&&/фронт за соперником, ставка −/.test(SHEET),'третье место за Ferrari: цель не взята, фронт проигран — видно в итогах');}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));
}`);
