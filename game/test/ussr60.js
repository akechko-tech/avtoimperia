// 0.60, этап 8: СССР — директор при плане (11j-ussr60.js). node game/test/ussr60.js
require('./harness.js')(`
Math.random=(()=>{let a=47;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();
let fails=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++;};
function setup(y,m,cap){newGame('custom','ru','Т','normal');G.y=y;G.m=m;G.cash=2e6;G.cap=cap;G.plantVal=cap*capUnitCost(G);G.workers=cap*30;G.staffAuto=true;G.dealers.ru=Math.round(dealerNeed('ru',G)*0.8);
  const d=autoDesign('truck',G),md=G.models[0];Object.assign(md,d,{id:1,status:'prod',launched:mi(G)-6,stock:0,made:0,vol:0});md.price=Math.round(refPrice(md,G)/10)*10;md.plan='auto';
  G.soviet={t:0,sub:0,nep:1,peace:1,five:1,plan:y-1};G.ruRev=1;G.pending=[];G.w2seen={};G.orders=[];return md;}
const find=re=>G.pending.find(e=>re.test(e.title));
{const md=setup(1931,0,400);suCheck(G);const o=G.orders.find(o=>o.id==='plan-1931');
  ok(o&&o.md===md.id&&Math.abs(o.n-Math.round(capEff(G)*12*0.85/5)*5)<=5&&/ВСНХ/.test(o.who),'январь 1931: план ВСНХ — 85% годовой мощности на грузовик ('+(o&&o.n)+')');
  ok(Math.abs(o.price-Math.round(unitCost(md,G)*1.1/10)*10)<1,'цена плана — себестоимость плюс десятая часть');
  G.soviet.res={1931:{n:o.n,done:o.n}};G.soviet.cur={y:1931,n:o.n,price:o.price};G.y=1932;G.m=0;G.pending=[];G.orders=[];const c0=G.cash,r0=G.rep;suCheck(G);
  ok(find(/План 1931 года выполнен/)&&G.cash-c0===Math.round(o.n*o.price*0.05/100)*100&&G.rep===Math.min(100,r0+3),'план выполнен — премия 5% и известность');
  ok(G.orders.some(o=>o.id==='plan-1932'),'и новый план на 1932 год');}
{setup(1934,0,400);G.soviet.res={1933:{n:1000,done:700}};G.soviet.cur={price:1000};suCheck(G);ok(find(/Выговор/)&&G.soviet.warn===1&&!G.over,'70% плана — выговор');
  G.soviet.res[1934]={n:1000,done:800};G.y=1935;G.m=0;G.pending=[];suCheck(G);ok(G.over&&find(/снят с должности/),'второй год подряд меньше 90% — директора снимают, партия окончена');}
{setup(1936,0,400);G.soviet.res={1935:{n:1000,done:700}};G.soviet.cur={price:1000};suCheck(G);G.soviet.res[1936]={n:1000,done:950};G.y=1937;G.m=0;G.pending=[];suCheck(G);ok(!G.over&&G.soviet.warn===0,'выговор и затем 95% — выговор снят');}
{setup(1938,6,400);suCheck(G);const ev=find(/Арест директора ГАЗа/);ok(ev&&/Дьяконов/.test(ev.text)&&/18 июля 1938/.test(ev.deck)&&/не арестуют по жребию/.test(ev.text)&&!G.over,'июль 1938: честно об аресте Дьяконова, без жребия для игрока');}
{setup(1941,5,400);w2Check(G);const ev=find(/^Война$/);ok(ev&&ev.choices.every(c=>c[1]!=='w2:sh:0')&&/Наркомат обороны/.test(ev.text),'22 июня 1941: весь завод на оборону, отказа нет');
  G.w2sh=1;G.pending=[];G.y=1941;G.m=9;const c0=capEff(G);suCheck(G);ok(find(/Эвакуация/)&&Math.abs(capEff(G)/c0-0.33)<0.01,'17 октября 1941: эвакуация — треть мощности');
  G.y=1942;G.m=6;ok(capEff(G)/c0>0.99,'с июня 1942 года — снова полная мощность');
  G.y=1942;G.m=5;G.pending=[];suCheck(G);ok(find(/Орден Ленина/)&&(G.trophies||[]).some(t=>/Орден Ленина/.test(t.title)),'3 июня 1942: орден Ленина за оборонную продукцию');}
{setup(1950,0,400);suCheck(G);const o=G.orders.find(o=>o.id==='plan-1950');ok(o&&/Министерство автомобильной/.test(o.who),'1950: план Министерства автомобильной промышленности');}
{setup(1958,0,400);suCheck(G);const o=G.orders.find(o=>o.id==='plan-1958');ok(o&&/Совнархоз/.test(o.who),'1958: план даёт совнархоз');}
{const cp=COMPS.ru.find(c=>c.n==='АМО');ok(compName(cp,{y:1932})==='ЗИС'&&compName(cp,{y:1957})==='ЗИЛ','АМО: ЗИС с 1931 года, ЗИЛ с 1956-го');}
{setup(1939,11,400);G.soviet.plan=1939;for(let i=0;i<14;i++){G.pending=[];step();}ok(G.soviet.res&&G.soviet.res[1940]&&!G.over,'год партии с планом: итог записан ('+JSON.stringify(G.soviet.res[1940])+')');}
// 0.60, этап 13: смена модели посреди года — план переходит на преемницу того же рода, и годовой план выполняется
{const md=setup(1949,11,300);G.soviet.plan=1949;G.pending=[];step();const o=G.orders.find(x=>/^plan-1950$/.test(x.id));
  const nx=Object.assign(JSON.parse(JSON.stringify(md)),{id:2,name:'Новый',status:'prod',launched:mi(G),stock:0,made:0});G.models.push(nx);md.status='ended';
  for(let i=0;i<2;i++){G.pending=[];step();}ok(o&&o.md===2,'модель сменили — план 1950 года переходит на новую машину того же рода');
  for(let i=0;i<11;i++){G.pending=[];step();}const R=G.soviet.res&&G.soviet.res[1950];ok(R&&R.done/R.n>=0.9,'и выполняется: '+(R?Math.round(R.done/R.n*100)+'%':'нет итога'));}
console.log(fails?'ОШИБОК: '+fails:'всё в порядке');
`);
