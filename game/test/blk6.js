// 0.80, блок 6 — разделы игры (8.1–8.6, 8.9, 8.10, 8.11, 8.16, 8.17, 8.28, 8.42, 8.45, 6.1, 6.2, 6.6, 6.7): расчётные проверки
//   node game/test/blk6.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S;console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const load=n=>{G=migrate(S.read(n));errClear();return G;};
  // ================= 8.1. «Модели» — четыре кнопки =================
  {const s=load('honda-1971-04');CK(SUB51.models.bar.map(x=>x[0]).join()==='car,moto,air,kb'&&subBar80(s).map(x=>x[0]).join()==='car,moto,kb'&&subSel(s,'models')==='car','8.1: автомобили, мотоциклы, авиация (если есть), КБ; открыты автомобили');}
  // ================= 8.2. Карточка модели =================
  {const s=load('toyoda-1961-06'),md=s.models.find(m=>m.status==='prod');md.dv={e:1.1};
   const h=fixTopHTML80(md,s);CK(/Доработать/.test(h),'8.2: «Доработать» — наверху карточки, когда модель не по ТЗ');
   const full=rdActive(s).length>=rdSlots(s);CK(full?/очередь/.test(h):/rdfixM/.test(h),'нет места в бюро — «Поставить в очередь», есть — сразу');
   s.fixQ80=[md.id];const n0=rdActive(s).length;s.rd.projs=s.rd.projs.filter(p=>p.kind!=='fix');while(rdActive(s).length>=rdSlots(s)&&s.rd.projs.length)s.rd.projs.pop();s.cash=Math.max(s.cash,1e7);fixQTick80(s);
   CK(rdActive(s).some(p=>p.kind==='fix'&&p.md===md.id)&&!(s.fixQ80||[]).length,'очередь: место освободилось — доводка началась сама');
   const d={...md,id:999,status:'dev',devLeft:5,devPay:{tot:10000,left:6000,per:2000},dv:null};s.models.push(d);const c0=s.cash;
   CK(devCancel80(s,999)&&!s.models.some(m=>m.id===999)&&s.cash===c0&&devOwed(s)===s.models.reduce((a,m)=>a+(m.status==='dev'&&m.devPay?m.devPay.left||0:0),0),'«Отменить разработку»: модели нет, остаток взносов не платится');
   s.shifts=1;s.last.capUsed=s.last.capUsed!=null?Math.max(s.last.capUsed,capEff(s)):s.last.capUsed;const R=shiftTry80(s);CK(R===null||(R.a2>R.a1&&R.c2>=R.c1),'«Максимальная прибыль» видит вторую смену'+(R?': после всех расходов '+Math.round(R.a1)+' → '+Math.round(R.a2):' (не выгоднее)'));CK((s.shifts||1)===1,'проба двух смен не меняет завод');}
  // ================= 8.3. Замена узла у модели в выпуске =================
  {const s=load('toyoda-1961-06'),md=s.models.find(m=>m.status==='prod');const h=swapRowsHTML83(md,s);
   CK((h.match(/data-act="swap83"/g)||[]).length===5&&/только новой моделью/.test(h),'8.3: «Заменить» у пяти узлов; кузов — только новой моделью');
   CK(/новая модель/.test(swapWhy(s,md,'b','__x')||'')||swapWhy(s,md,'b',BODIES.find(b=>b.id!==md.b&&!b.moto).id).length>0,'кузов у модели в выпуске не меняется');
   const Lw=swapList83(s,md,'w'),Le=swapList83(s,md,'e');CK(Lw.length>0&&Le.length>0,'есть из чего выбрать: шины '+Lw.length+', моторы '+Le.length);
   const lw=swapLoss83(s,md,'w'),le=swapLoss83(s,md,'e');CK(lw.w===0&&lw.n===0&&le.w===4&&le.n>0,'шины — без простоя; мотор — 4 недели, потеря '+le.n+' машин');
   CK(Lw[0].c<Le[0].c,'шины дешевле мотора: '+Lw[0].c+' против '+Le[0].c);
   let html='';const os=openSheet;openSheet=x=>{html=x;};try{swapSheet83(s,md,'e');}finally{openSheet=os;}CK(/4 недели/.test(html)&&/прибыли/.test(html)&&/data-act="swap83do"/.test(html),'лист замены: цена, срок и потеря выпуска до замены');
   const c0=s.cash,o=Le[0];s.cash=Math.max(s.cash,o.c*3);const c1=s.cash;CK(swapDo(s,md,'e',o.x.id)&&md.e===o.x.id&&md.halt>0&&Math.round(c1-s.cash)===o.c,'замена мотора: узел стоит, линия встала, деньги списаны');
   CK(/Заменить/.test(swapRowsHTML83(md,s))&&/disabled/.test(swapRowsHTML83(md,s)),'пока идёт переналадка — вторую не начать');}
  console.log((bad?'ОШИБКИ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
