// 0.81 · экономика, ТЗ 81.44 — заказы выставки: одно число в газете, рамке, журнале и «Заказах»; заказ выставки подписан сразу.
//   node game/test/shows81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  let seedV=3;Math.random=()=>{seedV=(seedV*16807)%2147483647;return seedV/2147483647;};
  START1895=false;BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1966});const s=G;s.cash=1e8;s.rep=60;
  const md={...rivalDesign('sport',1966),id:s.nextId++,name:'Проба GT',status:'prod',price:13900,stock:0,made:0,vol:37,fc:37,launched:mi(s)-6,plan:'auto',backlog:0,lastSold:0,totalSold:0};s.models=[md];
  const sh=SHOWS.find(x=>x.y===1966&&SHOW_HOST[x.h].c==='us')||SHOWS.find(x=>SHOW_HOST[x.h].c==='us'&&x.y>=1960);
  let tried=0,hit=null;
  for(let k=0;k<40&&!hit;k++){s.orders=[];s.pending=[];s.log=[];s.digest=[];s.offers=[];const e={md:md.id,tier:3,cost:1};md.vol=6;md.fc=6;
    const n0=s.pending.length;showRun(s,sh,e);tried++;const O=s.orders.find(o=>o.id==='show-'+sh.id);if(O&&O.want81)hit={O,e};}
  CK(!!hit,'выставка с заказами больше, чем завод сдаст за пять месяцев (попыток '+tried+')');
  if(hit){const {O,e}=hit,M=O.n,W=O.want81,re=new RegExp('Хотели купить '+fmtN(W).replace(/[^\\d]/g,'.?')+', завод успеет сдать '+fmtN(M).replace(/[^\\d]/g,'.?'));
    const P=[].concat(s.pending||[],s.digest||[],s.offers||[]).find(p=>p&&p.kicker==='Выставка');
    CK(M===Math.max(2,Math.round(6*0.5*5))&&e.res.orders===M,'в «Заказах» и в итоге выставки — одно число: '+M+' (хотели '+W+')');
    CK(P&&re.test(P.text)&&!/После наград — ещё/.test(P.text),'в газете — «хотели купить '+W+', завод успеет сдать '+M+'», без второго числа «после наград»');
    CK(P&&(!new RegExp(fmtN(W).replace(/[^\\d]/g,'.?')+' заказ').test(P.deck||'')),'в рамке газеты — не '+W+': «'+(P?P.deck:'')+'»');
    const L=(s.log||[]).filter(l=>/Хотели купить/.test(l.text));CK(L.length>=1&&!(s.log||[]).some(l=>new RegExp('Подписано '+fmtN(W).replace(/[^\\d]/g,'.?')).test(l.text)),'в журнале — то же число');
    CK(O.ok80&&!ordNew80(s,O),'твёрдый заказ выставки подписан сразу — без «Принять / Отказать»');}
  // заказ без урезания — текст как был
  {s.orders=[];s.pending=[];md.vol=500;md.fc=500;const e={md:md.id,tier:1,cost:1};showRun(s,{...sh,id:sh.id+'x'},e);const O=s.orders.find(o=>/^show-/.test(o.id));
   CK(!O||(O.ok80&&(O.want81?O.n===Math.max(2,Math.round(500*0.5*5)):O.n<=Math.round(500*0.5*5))),'у большого завода заказ выставки тоже подписан сразу и не больше предела М4'+(O?' ('+O.n+(O.want81?' из '+O.want81:'')+')':''));}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);
}`);
