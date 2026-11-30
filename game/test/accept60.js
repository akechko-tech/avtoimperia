// Приёмка 0.60 (30 ноября 2026): правки по итогам независимой проверки.
// node game/test/accept60.js
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log("FAIL",m);}};
const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
const run=n=>{for(let i=0;i<n&&!G.over;i++){let g=0;while(G.pending.length&&g++<30){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]);resolve(K[K.length-1]||'ok');if(G.pending[0]===P)G.pending.shift();}step();}};
/* ---------- 1. сделки в войну ---------- */
{const S=(y,m,c)=>({y,m,country:c});
  CK(w2Shut(S(1943,5,'fr'),'us')&&w2Shut(S(1940,0,'fr'),'uk')&&w2Shut(S(1946,5,'fr'),'us')&&!w2Shut(S(1947,6,'fr'),'us'),'марки воюющей страны не продаются в войну и полтора года после неё');
  CK(!w2Shut(S(1943,5,'fr'),'se')&&!w2Shut(S(1930,5,'fr'),'us')&&!w2Shut(S(1916,5,'fr'),'fr')&&!w2Shut(S(1955,5,'us'),'us'),'нейтральная Швеция, мирные годы и Первая мировая — как раньше');
  seed(5);BOTS_OFF=false;newGame('custom','se','','normal','Т',{y0:1930});run(2);const s=G;s.y=1943;s.m=3;
  const iUS=COMPS.us.findIndex(cp=>cp.n==='Packard'),iSE=COMPS.se.findIndex(cp=>cp.n==='Scania-Vabis');
  CK(/война/.test(dealBlock(s,'us',iUS)||'')&&!/война/.test(dealBlock(s,'se',iSE)||''),'шведская фирма в 1943 году: Packard не купить — война; шведскую марку — можно');
  s.country='fr';CK(/война/.test(dealBlock(s,'se',iSE)||''),'фирме воюющей страны сделки закрыты');s.country='se';
  s.y=1950;CK(!/война/.test(dealBlock(s,'us',iUS)||''),'в 1950 году запрета нет');
  CK(/война/.test(mdealBlock({y:1943,m:3,country:'se',soviet:0},'uk',MCOMPS.uk.findIndex(cp=>!cp.imp))||''),'то же правило — у мотомарок');}
/* ---------- 2. фирмы-соперники в войну: состояние не меняется ---------- */
{seed(6);BOTS_OFF=false;newGame('custom','us','','normal','Т',{y0:1930});run(3);const s=G;   // фирмы страны считаются там, где игрок продаёт
  const US=()=>Object.values(s.firms).filter(F=>F.c==='us'&&F.st!=='dead'&&!F.mo&&F.n!=='International Harvester');   // тракторный рынок в войну работает — его фирму судят как обычно
  const sink=()=>US().forEach(F=>{F.st='ok';F.bad=0;F.cash=-1e12;F.p12=-1e9;});
  s.y=1943;s.m=2;sink();let e='';const p0=US()[0].p12;try{run(1);}catch(er){e=er.message;}CK(US()[0].p12!==p0,'фирмы в этот месяц считались');
  const held=US().filter(F=>F.st==='ok').length,all=US().length,notOk=US().filter(F=>F.st!=='ok').map(F=>F.n+':'+F.st).join(',');
  CK(!e&&all>=8&&held===all,'1943 год: ни одну американскую марку не объявили убыточной по рынку, которого нет ('+held+' из '+all+(notOk?'; '+notOk:'')+')'+(e?' — '+e:''));
  s.y=1952;s.m=2;sink();e='';try{run(3);}catch(er){e=er.message;}
  const fell=US().filter(F=>F.st==='bad').length;CK(!e&&fell>=3,'1952 год: в мирное время убытки и долги по-прежнему ведут к кредиторам ('+fell+' марок «в долгах»)'+(e?' — '+e:''));}
/* ---------- 3. сравнение классов помощником — не при отрисовке ---------- */
{seed(7);BOTS_OFF=true;newGame('custom','de','','normal','Т',{y0:1924});run(8);const s=G;s.hist.profit=s.hist.profit.slice(0,-6).concat([-900,-900,-900,-900,-900,-900]);
  s.models.forEach(m=>{if(m.status==='dev')m.status='prod';if(m.status==='prod')m.launched=Math.min(m.launched||0,mi(s)-7);});
  CT_CACHE=null;const D=classTrapDue(s);CK(D&&D.avg<0&&!classTrapFresh(D),'условие совета выполнено, расчёта ещё нет');
  CT_LAZY=true;let t0=Date.now();const L=adviceList(s);const dt=Date.now()-t0;const tip=L.find(t=>t.btn==='Сравнить классы');
  CK(tip&&CT_CACHE===null&&dt<1500,'на странице помощник не считает сам, а предлагает кнопку «Сравнить классы» (список советов — '+dt+' мс)');
  CT_LAZY=false;t0=Date.now();const r=classTrap(s);const dt2=Date.now()-t0;CK(CT_CACHE&&classTrapFresh(classTrapDue(s))&&dt2>dt,'по кнопке и у бота расчёт идёт целиком ('+dt2+' мс) и запоминается на три месяца');
  CT_LAZY=true;const L2=adviceList(s);CK(!L2.find(t=>t.btn==='Сравнить классы')&&(!r||L2.some(t=>/Самая прибыльная машина сейчас/.test(t.text))),'после расчёта вместо кнопки — итог');CT_LAZY=false;}
/* ---------- 4. данные ---------- */
{const ids={},dup=[];DRIVERS.forEach(d=>{if(ids[d.id])dup.push(d.id);ids[d.id]=1;});CK(!dup.length,'у гонщиков нет повторов id'+(dup.length?' — '+dup.join(', '):''));
  const yrs=id=>R60_REC.find(r=>r.id===id).years;CK(!yrs('degp').includes(1933)&&yrs('degp').includes(1932)&&yrs('degp').includes(1934)&&!yrs('tt').includes(1952)&&yrs('tt').includes(1951)&&yrs('tt').includes(1953),'Гран-при Германии 1933 года и Турист Трофи 1952 года не было');}
console.log(bad?'FAILED '+bad:'ok '+ok);if(bad)process.exitCode=1;
`);
