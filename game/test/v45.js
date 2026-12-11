// 0.46: победа по двум категориям сразу (в каждой — больше половины живого мира И больше рекорда эпохи, то же для ботов); реестр
// первенств эпохи (детали, технологии, оснащение, новинки неба, перелёты) с марками одной компании под одним именем; у всех одна
// мерка бренда (доля покупателей) и капитала (полторы годовые выручки); дочерняя марка с контрольным пакетом — в ваш зачёт. node game/test/v45.js
require('./harness.js')(`{
let bad=0;const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)bad++;};
BOTS_OFF=false;const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
/* ---------- реестр первенств ---------- */
{const L=innovLedger(),kinds=L.reduce((a,I)=>{a[I.kind]=(a[I.kind]||0)+1;return a;},{});
  ok(L.length>=86&&kinds.part>=37&&kinds.moto>=10&&kinds.tech>=7&&kinds.eq>=9&&kinds.air>=8&&kinds.flight>=15,'реестр первенств эпохи: '+L.length+' — детали '+kinds.part+', мотодетали '+kinds.moto+', технологии '+kinds.tech+', оснащение '+kinds.eq+', новинки неба '+kinds.air+', перелёты '+kinds.flight);
  const by=innovByCo();const n=x=>(by[x]||[]).length;
  ok(n('Cadillac')===7&&n('Ford')===7&&n('Blériot')===5,'по маркам: Cadillac 7 (мотор 1903, калибры, закрытый кузов, свет и стартер Delco, V8, синхронизатор), Ford 7 (моноблок, ванадиевая рама, конвейер, Ривер-Руж, тормоза A, отопитель; 0.61 — автоматические линии 1951 года), Blériot 5 (фары и перелёты)');
  ok(n('Indian')===2&&n('Harley-Davidson')===2&&n('Fokker')===2&&n('Oldsmobile')===2&&n('Renault')===2&&n('Hudson-Essex')===1&&n('Dodge Brothers')===3&&!by['Olds']&&!by['Луи Рено']&&!by['Ford River Rouge']&&!by['Энтони Фоккер'],'«Indian и Harley-Davidson» — по одному каждому; Olds → Oldsmobile, Луи Рено → Renault, Ford River Rouge → Ford, Фоккер → Fokker, Essex → Hudson-Essex');
  ok(L.filter(I=>!I.cos.length).length===2,'безымянные первенства («английские кузовщики», «верхнеклапанные моторы двадцатых») — миру, но не марке');
  ok(coKey('«Руссо-Балт» (Сикорский)')==='Руссо-Балт'&&coKey('Ford (Манчестер)')==='Ford'&&coKey('Daimler (Coventry)')==='Daimler (Coventry)'&&coKey('SIA / Fiat')==='FIAT'&&coKey('Wright Company')==='Wright'&&coKey('«Илья Муромец»')==='Руссо-Балт','имена компаний: «Руссо-Балт» (Сикорский) и «Илья Муромец» → Руссо-Балт, Ford (Манчестер) → Ford, британский Daimler — отдельно, SIA / Fiat → FIAT, Wright Company → Wright');}
/* ---------- рекорд эпохи ---------- */
{const E=histEra();ok(E===HIST_ERA_DATA&&/^Daimler-Benz/.test(E.best.innov.n)&&E.best.innov.v===15/* 0.61: сделанное фирмой Benz до слияния 1926 года — за Benz */&&E.best.scale.n==='General Motors'&&E.best.market.n==='General Motors'&&E.best.capital.n==='General Motors'&&E.best.sport.n==='Ferrari'/* игра до 2000 года: рекорд спорта за сто лет — у Ferrari */ /* 0.60, этап 13: с гонками 1930–1960 рекорд спорта — у «Мерседеса» (было: Bugatti) */&&E.best.brand.n==='General Motors'&&E.best.brand.v>1.5e7/* 0.60: эпоха до 1960 года — рекорд больше (на ровно продлённых таблицах — 65 млн) */,'рекорд эпохи из сборки (0.61: концерны — с года вступления): инновации — Daimler-Benz 15 (таблица изобретений марок), масштаб, рынок, капитал — Ford, бренд — Ford, '+domFmt('brand',E.best.brand.v)+', спорт — Mercedes '+E.best.sport.v);
  const top=histInnovTop();ok(top[0].v===15&&top[1].v===15&&top.slice(0,2).some(o=>o.n==='Ford')&&/^General Motors/.test(top[2].n)&&top[2].v===14&&top[3].n==='Curtiss'&&Object.keys(HIST_INNOV).length>=55,'изобретения марок (16b-innov.js; 0.61 — до вступления в концерн изобретение за маркой): Daimler-Benz 15, Ford 15, General Motors 14, Curtiss '+top[3].v+'; компаний в таблице '+Object.keys(HIST_INNOV).length);
  ok(/Изобретения марок/.test(innovSheetHTML(G))&&/Tropfenwagen/.test(innovSheetHTML(G)),'лист «Изобретения марок» перечисляет новшества по годам');
  ok(E.world.firsts>=84&&E.world.sport>1500&&E.world.cl>4e7,'мир эпохи: '+E.world.firsts+' первенств каталога, '+E.world.sport+' очков побед, '+domFmt('scale',E.world.hp)+', '+domFmt('market',E.world.rev)+', '+domFmt('brand',E.world.cl));
  const t0=Date.now(),F=histEraCompute();const dev=Math.max(...DOM_K.map(k=>Math.abs(F.best[k].v-E.best[k].v)/Math.max(1e-9,E.best[k].v)));ok(dev<0.005&&DOM_K.every(k=>F.best[k].n===E.best[k].n),'сборка не устарела: пересчёт совпадает ('+(Date.now()-t0)+' мс)');}
/* ---------- живой мир: первенства оснащения и перелётов, покупатели мотомарок ---------- */
seed(5);newGame('custom','fr','Проба','normal','Ласточка');G.helper={on:1};
for(let k=0;k<12*15;k++){while(G.pending.length)resolve(G.pending[0].choices[0][1]);G.over=false;step();}
{const W=G.world;ok(W.v===4&&W.fh['eq:sp']&&W.fh['eq:ac']&&W.fh['air_ev_channel-1909']&&W.fh['air_ail']&&W.firsts>=25,'мировой зачёт к '+G.y+' году ('+W.firsts+' первенств): оснащение (спидометр 1903, ацетиленовые фары), перелёт через Ла-Манш, элероны — в счёте');
  const C=worldCo(G),bl=C.find(o=>o.n==='Blériot'),kl=C.find(o=>o.n==='Klaxon');ok(bl&&bl.firsts>=2&&kl&&kl.firsts===1,'Blériot — '+(bl?bl.firsts:0)+' первенства (фары, Ла-Манш), Klaxon — клаксон; у Cadillac мотор 1903 года увели живые соперники ('+((G.botFirsts||{})['part:e10']||{}).n+')');
  const moto=W.co['Peugeot'];ok(moto&&Object.keys(moto.cu).length>0&&W.cu.fr>0&&worldCo(G).find(o=>o.n==='Peugeot').cl>1000,'покупатели мотомарок и авиазаводов — клиенты (Peugeot: машины и мотоциклы под одним именем, '+fmtN(Math.round(worldCo(G).find(o=>o.n==='Peugeot').cl))+')');
  const me=worldMine(G),cl=Object.values(W.my.cu).reduce((a,v)=>a+v,0);ok(me.cl===cl&&cl>0&&me.val===Math.max(0,companyValue(G))&&W.my.r12>0,'ваш капитал — оценка банкиров ('+money(me.val)+'; выручка за год '+money(W.my.r12)+' — у марок истории полторы такие), бренд — клиенты ('+fmtN(Math.round(cl))+' покупателей)');
  const T=domTable(G);ok(T.brand.world>=worldClients(W)&&T.brand.hist.n==='General Motors'&&/клиентов/.test(domFmt('brand',T.brand.mine))&&(G.ui=G.ui||{},G.ui.now='brand',nowCard(G).replace(/<[^>]+>/g,'').includes('Рекорд эпохи 1895–2000 — General Motors: '+nowFmt('brand',T.brand.hist.v))),'категория «Бренд» — клиенты: вы '+domFmt('brand',T.brand.mine)+', мир '+domFmt('brand',T.brand.world)+', рекорд эпохи General Motors '+domFmt('brand',T.brand.hist.v));}
/* ---------- две категории ---------- */
/* 0.80 (блок 3, «что разоряет игрока»): пассивный помощник за 15 лет разоряется и партия кончается (G.over) — domCheck при конце партии молчит; проверке нужна идущая партия */G.over=false;
{const W=G.world,T0=domTable(G);ok(domHeld(T0).length===0&&!G.dom,'пассивный игрок в '+G.y+' году: ни одной категории');
  // одна категория — ещё не победа
  const hv=T0.scale.hist.v;W.my.hp=Math.max(hv*1.01,W.hp);W.hp=W.my.hp/0.6;const T1=domTable(G);ok(T1.scale.ok&&domHeld(T1).length===1,'масштаб: больше половины мира и больше рекорда эпохи — категория ваша');
  domCheck(G);ok(!G.dom,'одна категория — не победа: нужны две');
  const h2=nowCard(G);ok(/1 из 2/.test(h2)&&/Уже ваши: масштаб/.test(h2)&&/категория ваша/.test(h2),'таблица: «1 из 2», «Уже ваши: масштаб», метка «категория ваша» в строке');
  // вторая категория — победа
  const mv=T0.market.hist.v;W.my.rev=Math.max(mv*1.01,W.rev);W.rev=W.my.rev/0.6;const T2=domTable(G);ok(T2.market.ok&&domHeld(T2).length===2,'рынок: оба условия — две категории');
  domCheck(G);ok(G.dom&&G.dom.ks&&G.dom.ks.length===2&&G.dom.ks.includes('scale')&&G.dom.ks.includes('market')&&G.dom.k==='scale','победа: господство по масштабу и рынку в '+G.dom.y+' году');
  const ev=G.pending.find(e=>/господствует: масштаб и рынок/.test(e.title||''));ok(!!ev&&/двух из шести/.test(ev.text)&&/Рекорд всей эпохи 1895–2000 — General Motors/.test(ev.text),'газета: «господствует: масштаб и рынок», «двух из шести категорий», оба рекорда эпохи позади');
  ok(/Победа: масштаб и рынок/.test(domScreenHTML(G))&&/победа: масштаб и рынок · /.test(nowCard(G)),'экран итога и карточка: «Победа: масштаб и рынок»');
  ok((G.trophies||[]).some(t=>t.key==='dom|scale+market'),'трофей «Господство: масштаб и рынок»');}
/* ---------- боту тоже нужны две категории ---------- */
{seed(7);newGame('custom','fr','Проба2','normal','Ласточка');G.helper={on:1};for(let k=0;k<12*12;k++){while(G.pending.length)resolve(G.pending[0].choices[0][1]);G.over=false;step();}
  const W=G.world,b=Object.values(G.bots).find(x=>!x.dead),o=wco(W,b.n,b.c),hv=histBest(G,'scale').v,mv=histBest(G,'market').v;
  o.hp=Math.max(hv*1.02,W.hp*2);W.hp=o.hp/0.6;W.my.hp=1;ok(!domBots(G),'бот с одной категорией (масштаб выше рекорда и половины мира) — ещё не господствует');
  o.rev=Math.max(mv*1.02,W.rev*2);W.rev=o.rev/0.6;W.my.rev=1;const r=domBots(G);ok(!!(r&&r.ks.length===2&&r.ks.includes('scale')&&r.ks.includes('market')&&r.n===b.n),'бот с двумя категориями — господствует: '+(r?r.n+' ('+r.ks.join(', ')+')':'нет'));
  domCheck(G);ok(G.domLost&&G.domLost.ks&&G.domLost.ks.length===2&&G.pending.some(e=>/господствует: масштаб и рынок/.test(e.title||'')),'газета о господстве соперника по двум категориям');}
/* ---------- дочерняя марка — в ваш зачёт; сохранения 0.41–0.45 ---------- */
{seed(9);newGame('custom','us','Проба3','normal','Ласточка');G.helper={on:1};for(let k=0;k<12*10;k++){while(G.pending.length)resolve(G.pending[0].choices[0][1]);G.over=false;step();}
  const W=G.world,i=COMPS.us.findIndex(cp=>!cp.imp&&cp.n==='Oldsmobile');const x=G.comps.us[i];const before=W.my.hp,beforeCo=(W.co['Oldsmobile']||{}).hp||0;
  G.hold=G.hold||[];G.hold.push({c:'us',i,n:'Oldsmobile',mode:'sub',st:1,t:mi(G)});x.lg={people:100};x.last=100;worldMonth(G,G.last);
  ok(W.my.hp>before&&((W.co['Oldsmobile']||{}).hp||0)===beforeCo,'Oldsmobile, купленный целиком (0.61: поглощение, а не доля), — его продажи в ваш зачёт, а не в его собственный');
  G.hold.pop();W.v=2;W.co['Ford (Манчестер)']={hp:1000,rev:5000,sport:0,firsts:0,r12:100,cu:{uk:10},c:'uk'};const f0=(W.co['Ford']||{}).hp||0;worldMonth(G,G.last);
  ok(W.v===4&&!W.co['Ford (Манчестер)']&&W.co['Ford']&&W.co['Ford'].hp>=f0+1000,'сохранение 0.45: «Ford (Манчестер)» слит в Ford');
  G.dom={k:'innov',y:1903,m:5,who:'you'};G.domLost=null;G.trophies=G.trophies||[];G.trophies.push({kind:'record',title:'Господство: инновации',key:'dom|innov',story:'Рекорд всей эпохи 1895–1930 — Cadillac: 5 — остался позади.'});G.legBonus=100;G.over=false;domCheck(G);ok(!G.dom&&!G.trophies.some(t=>/^dom[|]/.test(t.key||''))&&G.legBonus===0&&G.log.some(l=>/Прежняя победа по одной категории снята/.test(l.t||l.text||JSON.stringify(l))),'сохранение 0.45 с победой по одной категории: победа снята, трофей «Господство: инновации… Cadillac: 5» убран из витрины, +100 наследия назад (запись в журнале)');
  const W2=G.world;W2.v=2;W2.my.r12=null;G.last=G.last||{};G.last.rev=1000;worldMonth(G,G.last);ok(W2.my.r12>=12000*0.9,'сохранение 0.45: годовая выручка для таблиц — с последнего месяца, не с нуля ('+money(W2.my.r12)+')');}
console.log(bad?'ОШИБОК: '+bad:'всё в порядке');process.exit(bad?1:0);}`);
