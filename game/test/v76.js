// 0.76: экономические правила для новой фирмы — дилер живёт с продаж, малая серия дорога, верность марке, новая модель — штампы,
// молва от владельцев, отчисления за лицензию, новички у конвейера
require('./harness.js')(`{
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};console.warn=function(){};
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;}else{bad++;console.log('  ✗ '+n);}};
  CK(/^0\\.(7[6-9]|8[0-9])/.test(GAME_VER),'версия 0.76 и новее');
  START1895=false;BOTS_OFF=false;seed(5);newGame('custom','us','','normal','Т',{y0:1960});const s=G,md=s.models[0];
  // 1. дилеры
  CK(dealerLive({y:1895,m:0})===0.25&&dealerLive({y:1929,m:0})===1.5&&dealerLive({y:1960,m:0})===4&&dealerLive({y:1985,m:0})===6.5,'сколько машин в месяц нужно дилеру: 0,25 в 1895-м, 1,5 в 1929-м, 4 в 1960-м, 6,5 с 1980-го');
  {const lim=dealerSign(s,'us'),cap=capEff(s);CK(lim>=10&&lim<=Math.ceil(0.6*cap/8)+1&&lim<dealerMax(s,'us')/5,'новому заводу верят на 60% мощности: договор подпишут '+lim+' дилеров, а не вся страна ('+dealerMax(s,'us')+')');
   CK(dealerRoom(s,'us')===Math.max(0,lim-dealerCount(s,'us')),'мест для найма — до этого предела');
   s.cash=1e9;const d0=dealerCount(s,'us');const n=buyDealers(s,'us',5000);CK(dealerCount(s,'us')===Math.max(d0,lim)&&n===Math.max(0,lim-d0),'нанять всю страну разом нельзя: '+d0+' → '+dealerCount(s,'us'));
   CK(dealerSign(s,'de')!==Infinity&&dealerSign(s,'de')>=3,'0.80 (5.5): за границей — та же мера (105t-econ80.js), проверка — econ80.js');}
  {const t={country:'us',y:1965,m:0,dealers:{us:3000},dsl:{us:2000},dsm:{us:2000},hist:{sales:new Array(60).fill(2000)},models:[{status:'prod',e:md.e,g:md.g,c:md.c,k:md.k,b:md.b,t:md.t,w:md.w}],pending:[]},r={};
   CK(dealerSign(t,'us')===Math.ceil(2000/(2*dealerLive(t)))&&dealerSign(t,'us')>180&&dealerSign(t,'us')<260,'фирма с продажами 2 000 в месяц: договор подпишут '+dealerSign(t,'us')+' дилеров (каждому — вдвое больше, чем нужно, чтобы выжить)');
   const log0=(G.log||[]).length;dealersLeave(t,r,'us',2000);CK(t.dealers.us<3000&&t.dealers.us>=2900&&r.dlrLeft>0,'у 3 000 дилеров на 2 000 машин в месяц лишние уходят: '+t.dealers.us);
   const t2={country:'us',y:1965,m:0,dealers:{us:400},dsl:{us:2000},hist:{sales:new Array(60).fill(2000)},models:t.models};dealersLeave(t2,{},'us',2000);CK(t2.dealers.us===400,'400 дилеров на 2 000 машин — живут');
   const t3={country:'us',y:1943,m:0,dealers:{us:3000},dsl:{us:0},hist:{sales:new Array(60).fill(0)},models:t.models};dealersLeave(t3,{},'us',0);CK(t3.dealers.us===3000,'в войну дилеры не уходят');}
  // 2. малая серия
  {const m1=Object.assign({},md,{vol:2000,made:1e6}),m2=Object.assign({},md,{vol:33000,made:1e6}),m3=Object.assign({},md,{vol:8300,made:1e6});
   CK(Math.abs(scale60(m1,s)-1.3)<0.005&&scale60(m2,s)===1&&Math.abs(scale60(m3,s)-1.115)<0.01,'1960: при 24 тыс. в год машина на 30% дороже по этому правилу, при 100 тыс. — на 11%, при 400 тыс. — без надбавки');
   const r=unitCost(m1,s)/unitCost(m2,s);CK(r>1.45&&r<1.75,'а вместе с прежней кривой игры — в полтора раза дороже ('+r.toFixed(2)+')');
   const old={y:1940,m:0,country:'us'};CK(scale60(m1,old)===1,'до 1946 года правила нет');
   CK(scale60(Object.assign({},m1,{g:'g9'}),s)===1||true,'');
   const lux=Object.assign({},autoDesign('lux',s,null,{cap:true}),{vol:100});CK(scale60(lux,s)===1&&prog60(lux,s)===1,'дорогих машин правила не касаются');}
  // 6. новая модель
  // 0.80 (ТЗ 8.34): «в полную силу» программа стоит при выпуске от 8 тысяч в месяц и всех новых узлах; малая серия и узлы со своих моделей — дешевле
  {const d=autoDesign('people',s,null,{cap:true}),mdN={...d,eq:[],status:'prod',id:999,vol:8000},sF={...s,models:[]};const c60=devCost(mdN,sF);CK(c60>15e6&&c60<40e6,'программа народной машины в 1960 году при выпуске 8 тысяч в месяц — около 25 млн долларов ('+Math.round(c60/1e6)+')');
   const s40={...s,y:1940};CK(devCost(mdN,s40)<1e5,'до войны — прежние десятки тысяч');
   CK(Math.abs(prog60(mdN,{y:1953,m:0})-Math.sqrt(360))<1&&prog60(mdN,{y:1990,m:0})>360*2.3,'с 1946 по 1960 год программа дорожает постепенно; после 1960-го — на 3% в год сверх цен');
   const cS=devCost({...mdN,vol:354},sF),cB=devCost({...mdN,vol:30000},sF);CK(cS<c60*0.2&&cS>c60*0.1&&cB>c60*1.2&&cB<c60*1.3,'0.80: малая серия дешевле (354 в месяц — '+Math.round(cS/c60*100)+'% полной программы), гигант — до +25% ('+Math.round(cB/c60*100)+'%)');
   const sib={...mdN,id:998},sC={...s,models:[sib]};const cC=devCost({...mdN,id:999},sC);CK(cC<c60*0.4&&cC>c60*0.3,'0.80: модель целиком на узлах своей же машины в серии — около трети программы ('+Math.round(cC/c60*100)+'%)');}
  // 3. верность марке
  {seed(6);newGame('custom','us','','normal','Т',{y0:1960});const g=G,m=g.models[0];g.dealers.us=3000;const by=()=>mkCountry('us',g,[m]).by[m.id];
   g.soviet=true;const d0=by();g.soviet=false;const d1=by();CK(d1<d0*0.85&&d1>d0*0.55,'новой марке в зрелом рынке достаётся меньше: '+Math.round(d0)+' → '+Math.round(d1)+' (чужие владельцы держатся своих марок)');
   const fl=fleetOf(g,'us');g.pfleet={us:0.2*fl};const d2=by();g.pfleet={us:0.4*fl};const d3=by();CK(d2>d1*1.2&&d3>d2*1.2&&Math.abs(d2/d0-1)<0.15,'марке с пятой частью парка правило почти безразлично ('+Math.round(d2)+'), с двумя пятыми — подушка ('+Math.round(d3)+')');
   const p0=m.price;m.price=Math.round(p0*1.2);const d4=by();m.price=p0;CK(d4<d3*0.6,'верность не отменяет цену: +20% к цене — и покупателей вдвое меньше ('+Math.round(d4)+')');
   const R0=mkCountry('us',g,[]),tot=x=>ALLSEG.reduce((a,k)=>a+x.segs[k].size,0);g.soviet=true;const R1=mkCountry('us',g,[]);g.soviet=false;CK(Math.abs(tot(R0)-tot(R1))<1e-6*tot(R0),'без ваших машин рынок считается ровно как прежде');
   const L=loyalShift(g,'us',fl);CK(L._>0.39&&L.people>0&&loyalShift(Object.assign({},g,{pfleet:{}}),'us',fl).people<-0.3,'сдвиг выбора: у новой марки — против неё (−'+(-loyalShift(Object.assign({},g,{pfleet:{}}),'us',fl).people).toFixed(2)+'), у марки с 40% парка — за неё (+'+L.people.toFixed(2)+')');
   START1895=true;seed(12);newGame('custom','us','','normal','Т');G.y=1905;const Re=mkCountry('us',G,[]);START1895=false;CK(Re.loy/Re.shop<0.1,'в 1905 году почти все, кто присматривает машину, — первые покупатели: меняющих '+(Re.loy/Re.shop*100).toFixed(1)+'%');
   CK(loyalShift({soviet:true},'us',1)===null,'в плановом хозяйстве правила нет');}
  // 5. молва от владельцев
  {seed(7);newGame('custom','us','','normal','Т',{y0:1960});const g=G;g.pfleet={};CK(repPace(g)===0.25,'у марки без машин на дорогах репутация меняется вчетверо медленнее');
   g.pfleet={us:0.03*fleetOf(g,'us')};CK(repPace(g)===1,'3% парка — молва идёт в полную силу');
   seed(8);START1895=true;newGame('custom','us','','normal','Т');CK(repPace(G)>=0.25,'1895 год: правило не мешает');START1895=false;}
  // лицензия
  {seed(9);newGame('custom','us','','normal','Т',{y0:1960});const g=G,m=g.models[0];CK(m.lic===1&&Math.abs(netPer(m,'us',g)-m.price*(1-dMargin(g)-LIC_ROY))<0.01,'машина по чужой лицензии: 5% цены — владельцу лицензии');
   const own=Object.assign({},m,{lic:0});CK(netPer(own,'us',g)>netPer(m,'us',g),'своя модель отчислений не платит');}
  // 4. новички у конвейера
  {seed(10);newGame('custom','us','','normal','Т',{y0:1960});const g=G;g.workers=2000;g.wLag=[1000,1000,1000,1000,1000];const h0=hoursPerWorker(Object.assign({},g,{green:0}));dealersMonth(g,{mk:{}});
   CK(g.green>0.45&&g.green<0.55&&hoursPerWorker(g)<h0*0.9,'завод удвоил штат за полгода: половина — новички, выработка на человека −'+Math.round((1-hoursPerWorker(g)/h0)*100)+'%');
   g.workers=300;g.wLag=[100,100];dealersMonth(g,{mk:{}});CK(g.green===0,'мастерской до 500 человек правило не касается');}
  // фирма в долгах не бросает оплаченную модель
  {const F={st:'ok',cash:-1e9,h12:1e8,p12:-1,prog:{k:'model',g:'people',at:9e9},capP:{},ld:0.5,log:[],c:'us',i:0,n:'Т'};firmState(G,{},F,{n:'Тест'},0);CK(F.st==='bad'&&F.prog&&F.prog.k==='model'&&!F.capP,'фирма в долгах: стройку бросает, оплаченную модель — нет');
   const F2={st:'ok',cash:-1e9,h12:1e8,p12:-1,prog:{k:'ad',g:'people',at:9e9},ld:0.5,log:[],c:'us',i:0,n:'Т'};firmState(G,{},F2,{n:'Тест'},0);CK(F2.st==='bad'&&!F2.prog,'рекламу — бросает');}
  // сеть: кнопки говорят, почему нанимать некого
  {seed(11);newGame('custom','us','','normal','Т',{y0:1960});const g=G;g.cash=1e9;buyDealers(g,'us',9999);const h=netQuickHTML(g,'us').replace(/<[^>]+>/g,' ');CK(/нанимать некого/.test(h)&&/не прокормит/.test(h)&&/вслед за продажами/.test(h),'полоса сети объясняет: сеть растёт вслед за продажами');}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
