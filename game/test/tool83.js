// 0.83 (83.40): оснастка — сколько обещал конструктор, столько и списано; вопрос перед крупной; малая серия; возврат в старых партиях.
//   node game/test/tool83.js
require('./_sv83.js');require('./harness.js')(`{${PRE83}
  for(const n in SV83){try{LOAD(n);}catch(e){continue;}const s=G;if(s.over||s.mode==='racer'||!s.models.some(m=>m.status==='prod'))continue;
    for(const k of ['people','middle','lux','truck'].slice(0,process.env.ALL?4:n<'h'?3:2)){let d=null;try{d=rivalDesign(k,s.y);}catch(e){}if(!d||!d.e)continue;
      draft={...d,name:'Проба '+k};const show={...draft,made:0,vol:Math.max(20,(s.last&&s.last.made)||20),launched:mi(s),status:'prod',price:0},tc=toolingCost(show,s);
      const m={...d,id:s.nextId++,name:'Проба '+k,eq:d.eq||[],paint:PAINTS[0].id,price:0,plan:'auto',status:'dev',devLeft:2,launched:0,stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:0,fc:0};const c0=s.cash;s.cash=Math.max(s.cash,1e7*cpi(s));devBegin(s,m,1000);m.price=Math.round(refPrice(m,s)/10)*10;s.models.push(m);
      CK(m.tool83.c===tc,n+' '+k+': в модель записано число конструктора '+money(tc)+' / '+money(m.tool83.c));
      let paid=null;for(let i=0;i<8&&m.status==='dev';i++){s.over=false;const p=(s.pending||[]).find(e=>e.tl83===m.id);if(p){s.pending=[p];resolve(p.choices[0][1]);}s.pending=[];if(step())paid=(s.last.toolN83||[]).filter(x=>x[0]===m.name).reduce((a,x)=>a+x[1],0);}
      CK(m.status!=='prod'||Math.abs(paid-tc)<=Math.max(200,tc*0.03),n+' '+k+': списано '+money(paid||0)+' = обещано '+money(tc));
      s.models=s.models.filter(x=>x!==m);break;}}
  // партия автора: возврат
  {G=migrate(JSON.parse(SV83['ford-1970-03']));const s=G;CK(Math.abs(2073182000-s.loan-658.8e6)<0.2e6,'возврат около $658,8 млн — в долг: '+money(2073182000-s.loan));CK(s.pending.some(e=>/Нашли ошибку/.test(e.title)),'письмо бухгалтерии');
    const l=s.loan;const s2=migrate(JSON.parse(JSON.stringify(s)));CK(s2.loan===l,'повторная загрузка ничего не прибавляет');CK(s.last.tool<1e5&&Math.abs(s.last.profit-69.2e6)<1e6,'отчёт февраля исправлен: прибыль '+money(s.last.profit));
    const R=finGroups80(s.last).map(x=>x[0]);CK(R.includes('Оснастка новых моделей'),'оснастка — отдельной строкой');}
  // вопрос перед крупной оснасткой, малая серия, отложить, отменить
  for(const act of ['go','small','wait','off']){LOAD('ford-1970-03');const s=G;s.cash=2e7;s.loan=0;const b=s.models.find(m=>m.name==='Mustang');const m={...b,id:s.nextId++,name:'Большая',status:'dev',devLeft:1,launched:0,vol:0,totalSold:0,lastSold:0,lastDem:0,stock:0,backlog:0,made:0,fc:0};delete m.tool83;delete m.ser83;s.models.push(m);delete m.legend;m.w='w12';m.k='k9';
    const c=tool83Full(s,m);CK(c>3e6,act+': большая серия — миллионы: '+money(c));CK(step()===false&&s.pending[0]&&s.pending[0].tl83===m.id,act+': автоход остановлен вопросом');
    const e=s.pending[0],ch=(e?e.choices:[]).find(x=>x[1].startsWith('tl83:'+act));CK(!!ch,act+': ответ есть');if(!ch)continue;resolve(ch[1]);const m1=s.models.find(x=>x===m);
    if(act==='off'){CK(!s.models.includes(m),'отменена');continue;}if(act==='wait'){CK(m.devLeft===4,'отложена');continue;}
    s.pending=[];const c0=s.cash;step();CK(m.status==='prod','запущена');const pd=(s.last.toolN83||[]).filter(x=>x[0]==='Большая')[0][1];CK(act==='go'?Math.abs(pd-c)<=100:pd<c*0.6,act+': списано '+money(pd)+' из '+money(c));
    if(act==='small'){const N=m.ser83.n;for(let i=0;i<4;i++){s.pending=[];step();}CK((m.lastMade||0)<=N*1.02+1,'малая серия: сделано '+m.lastMade+' ≤ '+N);CK(/Большая серия/.test(ser83Line(m,s)),'кнопка «Большая серия»');s.cash=1e10;const a=s.cash;ACT.ser83({id:m.id});CK(!m.ser83&&s.cash<a,'доплата снимает предел');}}
  END('tool83');}`);
