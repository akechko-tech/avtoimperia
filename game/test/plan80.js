// 0.80, блок 3 (ТЗ 8.48, п. 4 и 11; 8.49, п. 1, 7 и 9; решение 47): плановая экономика — план и цену даёт государство,
// дилеров, банка и банкротства нет; провал плана — выговор, повторный — снятие директора.
//   node game/test/plan80.js     (сценарий rao56 с начала и сохранение автора «Первый автозавод», сентябрь 1961 года)
const S=require('./saves.js'),fs=require('fs'),path=require('path');global.__S=S;global.__SCEN=path.join(__dirname,'../../docs/scen');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S,fs=require('fs');console.warn=function(){};console.error=function(){};BOTS_OFF=false;START1895=false;ERRLOG.mute=1;
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
  const scen=id=>{global.window=global.window||{};window.SCEN_DATA={};eval(fs.readFileSync(__SCEN+'/'+id+'.js','utf8'));const D=window.SCEN_DATA[id],g=D.save||D.g||D;G=migrate(typeof g==='string'?S.decode(g):g);errClear();return G;};
  const load=n=>{G=migrate(S.read(n));errClear();return G;};
  const seen=[];
  const adv=(pick)=>{const t0=mi(G);for(let i=0;i<8&&mi(G)===t0&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],n=G.pending.length,K=(P.choices||[]).map(x=>x[1]);seen.push(P);
      let key=pick&&pick(P,K);if(key===undefined)key=K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x))||K[K.length-1]||K[0];
      try{resolve(key);}catch(e){console.log('ПРОВАЛ: ответ '+key+' — '+e.message);bad++;}if(G.pending.length>=n&&G.pending[0]===P)G.pending.shift();}
    if(!G.over)step();}};
  const has=re=>seen.some(e=>re.test(e.title||''));

  // ---------- сценарий «Первый автозавод» с начала: два года, игрок ничего не трогает ----------
  {seed(7);const s=scen('rao56');seen.length=0;let minCash=1e18,cards=0,months=0,strikes=0,quotes=0,loanMax=0,sub=0,badCard='';
   CK(planEcon80(s)&&!s.plan80,'сценарий rao56 (Китай, июль 1956 года) — плановая экономика; до первого хода завод ещё «как частный»');
   for(let i=0;i<30&&!s.over;i++){adv((P,K)=>P.plan80task?'plan80:task:later':undefined);months++;minCash=Math.min(minCash,s.cash);loanMax=Math.max(loanMax,s.loan||0);sub+=(s.last&&s.last.planSub)||0;
     const h=planCardHTML(s);if(/План \\d{4} года/.test(h)&&/сдано/.test(h)&&!/undefined|NaN/.test(h.replace(/<[^>]+>/g,' ')))cards++;else badCard=badCard||dstr(s)+': '+h.replace(/<[^>]+>/g,' ').slice(0,120);
     if(/««|»»/.test(h+JSON.stringify(s.models.map(m=>m.name))))quotes++;if(s.strikeNow)strikes++;}
   CK(!s.over&&months===30,'30 месяцев без вмешательства — партия жива ('+dstr(s)+')');
   CK(cards===30,'план и сдача видны каждый месяц ('+cards+' из 30)'+(badCard?' — '+badCard:''));
   CK(minCash>=0&&sub===0,'при выполнении плана касса не уходит в минус (минимум '+Math.round(minCash)+'), дотаций нет');
   CK(has(/План 1956 года выполнен/)&&has(/План 1957 года выполнен/),'планы 1956 и 1957 годов выполнены — премия заводу');
   CK(dealerCount(s,'cn')===0&&dealerRoom(s,'cn')===0&&loanMax===0&&!loanOpen(s)&&/Плановая экономика/.test(creditState(s).t),'дилеров нет и нанять нельзя; банка нет: «'+creditState(s).t+'»');
   {const B=seen.filter(e=>/Банк|Банкир|Кредиторы|Банкротство/.test(e.title||'')).map(e=>e.title),W=seen.filter(e=>/^(Вызов|Пари)$/.test(e.kicker||'')).map(e=>e.title),O=chalOffers(s).map(o=>o.title);
   CK(!B.length&&!W.length&&!O.length,'ни банка, ни кредиторов, ни пари: вызовов Ferrari нет'+(B.length||W.length||O.length?' — '+B.concat(W,O).slice(0,4).join(' | '):''));}
   CK(has(/Задание министерства/),'приходит задание министерства к сроку');
   CK(has(/«Большой скачок»/)&&planLeap80(s)&&planK80(s)>1,'январь 1958 года — «большой скачок»: задание выше проектной мощности');
   CK(!seen.some(e=>/Приглашение на выставку/.test(e.kicker||'')&&/Париж|Нью-Йорк|Франкфурт|Лондон/.test((e.title||'')+(e.deck||'')+(e.text||'')))&&SHOWS.filter(sh=>sh.y>=1956&&sh.y<=1958&&SHOW_HOST[sh.h].c!=='cn').every(sh=>!showRelevant(sh,s)),'ни одной выставки в Париже или Нью-Йорке');
   CK(quotes===0&&s.models.every(m=>!/^«/.test(m.name)),'имена моделей без кавычек в данных: ««…»» нигде нет ('+s.models.map(m=>m.name).join(', ')+')');
   CK(strikes===0&&!has(/забастовк/i)&&!has(/Деловой заказ|Торги/),'забастовок и торгов за заказ при плане нет');
   CK((s.last.ordN||0)>100&&(s.last.sold||0)===0,'машины идут государству: за месяц сдано '+s.last.ordN+', через дилеров — 0');
   // цена — государства
   const md=s.models.find(m=>m.status==='prod'),p0=md.price,h=vModels();
   CK(/назначена государством/.test(h)&&!new RegExp('data-act="price" data-id="'+md.id+'"').test(h),'карточка модели: цена назначена государством, кнопок цены нет');
   const t0=toast;let said='';toast=m=>{said=m;};ACT.price({id:String(md.id),d:'1'});toast=t0;CK(md.price===p0&&/государство/.test(said),'нажатие на цену ничего не меняет: «'+said+'»');
   CK(/Плановая экономика/.test(vPlant().slice(0,400))&&/Рынка у завода нет/.test(vMarket().slice(0,600)),'«Завод» открывается планом, «Рынок» — пояснением');
   const A=adviceList(s);CK(!A.some(x=>/дилер|[Сс]нимите|кредит|банк/.test(x.text)),'в советах нет дилеров, банка и «снимите модель»: '+A.slice(0,3).map(x=>x.text.slice(0,50)).join(' | '));
   CK(officeLine(md,s)==='','совета «снимите её с производства или поднимите цену» у единственной модели завода нет');
   CK(!ERRLOG.list.length,'журнал ошибок пуст'+(ERRLOG.list[0]?' — '+ERRLOG.list[0].where+': '+ERRLOG.list[0].msg:''));}

  // ---------- сохранение автора, сентябрь 1961 года: до марта 1962 года и дальше — без банкротства ----------
  {seed(11);const s=load('rao-1961-09');seen.length=0;const debt=s.loan;let ferr=0;
   for(let i=0;i<8&&!s.over;i++){adv((P,K)=>P.plan80task?'plan80:task:later':undefined);if(seen.some(e=>/Ferrari/.test((e.title||'')+(e.deck||''))&&/^(Вызов|Пари)$/.test(e.kicker||'')))ferr++;}
   CK(!s.over&&s.y===1962&&s.m>=4,'сохранение автора (сентябрь 1961 года) дошло до мая 1962 года — банкротства в марте нет');
   CK(debt>300000&&s.loan===0&&G.log.some(l=>/принят государством/.test(l.t||l.text||'')),'долг банку ('+Math.round(debt)+') принят государством — отзыва ссуды больше нет');
   CK(ferr===0&&!has(/Ferrari бросает вызов/),'ни одного вызова Ferrari');
   CK(has(/План 1961 года выполнен/)||/План 1961 года выполнен/.test(JSON.stringify(G.log.slice(-60))),'план остатка 1961 года выполнен');
   CK(s.models.every(m=>!/^«/.test(m.name)),'в старом сохранении кавычки с имён моделей сняты ('+s.models.map(m=>m.name).join(', ')+')');
   CK(!ERRLOG.list.length,'журнал ошибок пуст'+(ERRLOG.list[0]?' — '+ERRLOG.list[0].where+': '+ERRLOG.list[0].msg:''));}

  // ---------- провал плана: выговор, второй год подряд — директора снимают; банкротства нет ----------
  {seed(3);const s=scen('rao56');seen.length=0;adv();s.staffAuto=false;let warnAt='',overAt='';
   for(let i=0;i<40&&!s.over;i++){s.workers=4;adv((P,K)=>P.plan80task?'plan80:task:later':undefined);if(!warnAt&&s.plan80&&s.plan80.warn===1)warnAt=dstr(s);}
   overAt=dstr(s);
   CK(has(/Выговор директору/)&&warnAt,'завод не дал плана — в январе выговор директору ('+warnAt+')');
   CK(s.over&&s.suOver&&(has(/Директор снят с должности/)||s.pending.some(e=>/Директор снят с должности/.test(e.title)))&&!has(/Банкротство/)&&!s.pending.some(e=>e.title==='Банкротство')&&!s.bust,'второй провал подряд — директор снят, партия окончена ('+overAt+'); это не банкротство');
   CK(s.cash>=0,'касса при этом не в минусе: перерасход покрывало министерство (дотаций '+Math.round(s.plan80.sub||0)+')');}

  // ---------- дотация и перевыполнение ----------
  {seed(5);const s=scen('rao56');adv();const P=s.plan80;s.cash=-50000;const d=planCash80(s,{});
   CK(d===50000&&s.cash===0&&P.subY===50000&&debtLimit(s)>1e11,'перерасход покрывает министерство: дотация '+d+', банкротства при плане нет');
   // перевыполнение: план закрыт досрочно — сверхплановая строка
   const it=P.cur.items[0],o=s.orders.find(q=>q.id===it.id);o.left=0;s.orders=s.orders.filter(q=>q!==o);s.m=5;planFollow80(s);const x=s.orders.find(q=>/^planx-/.test(q.id));
   CK(!!x&&x.n===Math.max(1,Math.round(it.n*0.1))&&x.price===it.price,'план закрыт досрочно — министерство берёт сверх плана ещё десятую часть ('+(x?x.n:0)+')');
   x.left=0;planXDone(s,x);s.orders=s.orders.filter(q=>q!==x);const R=planDone80(s,s.y);CK(R.f>=0.999&&R.over===x.n*x.price,'сданное сверх плана идёт в зачёт премии ('+Math.round(R.over)+')');
   const c0=s.cash;s.pending=[];planJudge80(s,s.y);const ev=s.pending.find(e=>/выполнен/.test(e.title))||{text:''};const b0=Math.round((R.val*0.05+R.over*0.1)/100)*100;
   CK(Math.abs((s.cash-c0)-Math.max(0,b0-50000))<=1+Math.round(R.val*0.02/100)*100&&/вычтена дотация года/.test(ev.text),'премия — 5% плана и десятая часть сверхпланового, минус дотация года: '+Math.round(s.cash-c0));}

  // ---------- выход из плана: Китай, 1979 год ----------
  {seed(9);const s=scen('rao56');adv();s.y=1978;s.m=11;s.plan80.y=1978;s.pending=[];step();s.pending=[];step();
   CK(!s.plan80&&!planEcon80(s)&&dealerCount(s,'cn')>0&&loanOpen(s)&&!s.orders.some(planIsOrder),'1979 год: план кончился — у завода свои торговые конторы ('+dealerCount(s,'cn')+'), цена и банк');}

  // ---------- СССР: тот же порядок с плана 1931 года ----------
  {seed(47);newGame('custom','ru','Т','normal');const s=G;s.y=1934;s.m=11;s.cash=2e6;s.cap=400;s.plantVal=400*capUnitCost(s);s.workers=12000;s.staffAuto=true;s.dealers.ru=40;s.loan=50000;
   const d=autoDesign('truck',s),md=s.models[0];Object.assign(md,d,{id:1,status:'prod',launched:mi(s)-6,stock:0,made:0,vol:0});md.price=Math.round(refPrice(md,s)/10)*10;md.plan='auto';
   const d2=autoDesign('people',s),m2=Object.assign(JSON.parse(JSON.stringify(md)),d2,{id:2,name:'Легковая',status:'prod'});s.models.push(m2);s.nextId=3;
   s.soviet={t:0,sub:0,nep:1,peace:1,five:1,plan:1934};s.ruRev=1;s.pending=[];s.w2seen={};s.orders=[];seen.length=0;
   adv();const O=s.orders.filter(planIsOrder);
   CK(!!s.plan80&&O.length===2&&O.some(o=>o.id==='plan-1935'&&o.md===1)&&O.some(o=>o.md===2)&&/Наркомтяжпром/.test(O[0].who),'СССР, январь 1935 года: план Наркомтяжпрома — по каждой модели в серии ('+O.map(o=>o.n).join(' и ')+')');
   CK(dealerCount(s,'ru')===0&&s.loan===0&&!loanOpen(s),'дилеров и банка у советского завода с плана 1931 года нет');
   const tr=O.find(o=>o.md===1),car=O.find(o=>o.md===2);CK(tr.n>car.n,'грузовик — главная строка плана ('+tr.n+' против '+car.n+')');
   for(let i=0;i<13&&!s.over;i++)adv();CK(!s.over&&s.soviet.res&&s.soviet.res[1935]&&s.soviet.res[1935].done/s.soviet.res[1935].n>=0.9,'год с планом: итог '+JSON.stringify(s.soviet.res&&s.soviet.res[1935]));}

  console.log(bad?'ОШИБОК: '+bad+' (прошло '+ok+')':'OK: '+ok+' из '+ok);if(bad)process.exitCode=1;
}`);
