// ТЗ 0.51, этап 1: диагноз ранней победы. Бот-игрок «стилем автора» — много гонок, КБ с опережением истории, частые новые модели
// с новейшими деталями, технологии завода сразу, дешёвые качественные машины; рутину (цены, цеха, дилеры, экспорт) ведёт помощник.
// Живые соперники включены, победа считается по правилам игры (16-world.js: domCheck).
//   node game/test/ford51.js <стиль> <сложность> <зерно> [первопроходец=ford] [страна=us]   → помесячная партия, раз в год строка, в конце JSON
//   node game/test/ford51.js all [зёрен=3] [потоков=3] [стили=ford,helper] [сложности=normal,hist]
// Стили: helper — только помощник и новая модель раз в 4 года (прежний «сильный» бот); ford — стиль автора; ford-norace — то же без гонок;
//        ford-nord — то же без опережающего КБ; ford-low — стиль автора и цена на 10 % ниже выгодной (составные: ford-norace-low).
// Окружение: NOBOTS=1 — без живых соперников; END=1913 — остановиться в этом году; SWITCH=1906:hist — сменить сложность с этого года;
//            TIME=1 — строка на каждую гонку (время расчёта, место, шанс по прикидке менеджера); DBG=1900 — помесячно до этого года.
const {spawn}=require('child_process');
// подбор чисел этапа 5: NESTMU, NESTTH и др. — из окружения (например, NESTMU=0.7)
for(const k of ['NESTMU','NESTTH','NESTY0','NESTY1','FIRMOFF','FIRMFOLLOW','XLOFF','FIRMDEEP','HEATFROM','HEATSLOPE','RDYOFF','ORGK','EXTOFF','FIRMNEWOFF','EXTVOL','EXTCLASS','FIRMAD2'])if(process.env[k]!=null)globalThis[k]=+process.env[k];
const A=process.argv.slice(2);
if(A[0]==='all'){
  const seeds=+(A[1]||3),par=+(A[2]||3),styles=(A[3]||'ford,helper').split(','),diffs=(A[4]||'normal,hist').split(','),pio=A[5]||'ford',cc=A[6]||'us';
  const jobs=[];styles.forEach(st=>diffs.forEach(d=>{for(let i=0;i<seeds;i++)jobs.push([st,d,String(11+i*7),pio,cc]);}));
  const out=[];let run=0,done=0;const t0=Date.now();
  const next=()=>{if(!jobs.length)return;const j=jobs.shift();run++;const p=spawn(process.execPath,[__filename,...j],{env:{...process.env,QUIET:'1'}});let buf='';p.stdout.on('data',d=>buf+=d);p.stderr.on('data',d=>buf+=d);
    p.on('close',()=>{run--;done++;const L=buf.trim().split('\n').filter(l=>l.startsWith('{')).pop();let r=null;try{r=JSON.parse(L);}catch(e){r={style:j[0],diff:j[1],seed:j[2],err:buf.slice(-400)};}
      out.push(r);process.stderr.write(`${done}/${done+jobs.length+run} ${j.join(' ')} → ${r.err?'ОШИБКА '+r.err:(r.win?'победа '+r.win.y+'.'+(r.win.m+1)+' ('+r.win.ks.join('+')+')':r.lost?'победил '+r.lost.n+' '+r.lost.y:'без победы')} (${Math.round((Date.now()-t0)/1000)} с)\n`);
      if(jobs.length)next();else if(!run)report(out);});};
  for(let i=0;i<par;i++)next();
  function report(L){console.log('\nстиль        сложн.  зерно  победа            по отдельности: масштаб рынок спорт инновации капитал бренд   касса/выручка 1915  доля дома 1915  побед/стартов');
    L.sort((a,b)=>(a.style+a.diff+a.seed).localeCompare(b.style+b.diff+b.seed)).forEach(r=>{if(r.err){console.log(r.style,r.diff,r.seed,'ОШИБКА',r.err);return;}
      const f=k=>String(r.first[k]||'—').padEnd(7);
      console.log(r.style.padEnd(12),r.diff.padEnd(7),String(r.seed).padEnd(6),(r.win?r.win.y+'.'+String(r.win.m+1).padStart(2,'0')+' '+r.win.ks.join('+'):r.lost?'бот '+r.lost.n+' '+r.lost.y:'нет').padEnd(34),f('scale'),f('market'),f('sport'),f('innov'),f('capital'),f('brand'),
        String(r.cashRev1915).padEnd(19),String(r.share1915).padEnd(15),r.wins+'/'+r.starts);});
    console.log(JSON.stringify(L));}
  return;
}
const style=A[0]||'ford',diff=A[1]||'normal',seed=+(A[2]||11),pio=A[3]||'ford',country=A[4]||'us';
require('./harness.js')(`
globalThis.MGRSIMS=+process.env.MGRSIMS||70;   // прикидка менеджера по 70 розыгрышам вместо 260 — боту хватает, партия втрое быстрее
BOTS_OFF=!!process.env.NOBOTS;   // NOBOTS=1 — без живых соперников (сравнение: что они отнимают)
Math.random=(()=>{let a=${seed}*7919%2147483647||1;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();
if(process.env.REPOFF&&typeof REP87!=='undefined')REP87.off=1;if(process.env.EROFF&&typeof KREP==='undefined'){}
save=function(){};try{render=function(){};}catch(_){}
const U0=process.env.SK!=null?+process.env.SK:0.9,UB=process.env.UBASE?(JSON.parse(process.env.UBASE)['${diff}']||0):0,U=UB+(1-UB)*U0;const rs=k=>{let a=(${seed}*131+k*7919+17)%2147483647;for(let i=0;i<5;i++)a=(a*48271)%2147483647;return a/2147483647;};
const P={lines:1+Math.floor(U*3.99)+(U>0.7?Math.floor((U-0.7)/0.3*4.99):0),gap:Math.round(66-36*U),race:rs(1)<0.35+U*0.6,lab:rs(2)<0.25+U*0.8,sup:rs(3)<U*1.1,low:rs(4)<0.4,skip:(1-U)*0.45,funds:rs(5)<0.35+0.6*U?'Y':rs(5)<0.6+0.4*U?'H':'N',races:1+Math.round(U*2),acq:rs(6)<(U-0.35)*1.4,moto:rs(7)<U-0.3,trk:rs(8)<U};
const STYLE=${JSON.stringify(style)},CC=${JSON.stringify(country)},QUIET=!!process.env.QUIET;
const FORD=true,RACE=P.race&&!process.env.NORACE,RDX=P.lab,LOW=P.low;
globalThis.ERAK=+process.env.ERAK||1;   // ERAK=4 — замер: во сколько раз крупнее обычного старт своего персонажа
if(process.env.LEG){START1895=false;legDiff='${diff}';legMake(legById(process.env.LEG));}else newGame(${JSON.stringify(pio)},CC,'','${diff}','Первая',process.env.Y0?{y0:+process.env.Y0,...(process.env.ORG?{origin:process.env.ORG}:{})}:undefined);   // ORG=truck|moto|air|lic|rich — происхождение новой фирмы (0.80, 5.13)   // LEG=ford08 — легендарный сценарий 8.20: бот «стилем автора» по пути к успеху   // Y0=1905 — год старта своего персонажа
G.helper={on:1};
// 0.60, этап 5: предложение пайщиков первого дня (в игре его приносят газеты первого дня)
try{if(G.y0!=null){const HS0=HERO_START[G.pioneer];if(HS0&&HS0.funds)HS0.funds.forEach((f,k)=>{if(f.day0)fundOffer(G,k);});}}catch(_){}

if(process.env.HOOK)eval(process.env.HOOK);   // HOOK='…' — код для разовой диагностики (например, обернуть функцию игры и печатать её вызовы)
const seenPlan={};let lastDesign=0,starts=0,wins=0,majors=0,spentRace=0;const first={},firstDom={},yr={};
const cls0=()=>CC==='us'?(G.y>=1903?'people':'middle'):(G.y>=1912?'people':'middle');
// 0.60, этап 5: герой, начавший не в 1895 году, выбирает класс новой модели по расчёту кнопки «Самая прибыльная» — что выгоднее его заводу сейчас
// (маленькой фирме 1905 года народная машина не по силам: её берут большим выпуском). Партии с 1895 года идут по прежнему правилу — ряд замеров не рвётся.
// (и не бросает свой класс: у фирмы грузовиков или дорогих машин в сравнение идёт и класс её самой прибыльной модели)
const cls=()=>{if(G.y0==null)return cls0();let bk=cls0(),bv=-Infinity;const top=G.models.filter(m=>m.status==='prod').sort((a,b)=>(b.pf6||0)-(a.pf6||0))[0];let k0=null;try{k0=top?designKind(top):null;}catch(_){}
  const KS=['people','middle'];if(k0&&!KS.includes(k0)&&KIND_TRIM[k0])KS.push(k0);for(const k of KS){let v=-Infinity;try{const d=autoDesign(k,G,null,{cap:true});clsMd[k]=d;v=designValue(d,G,designRoom(G,k));}catch(_){}if(v>bv){bv=v;bk=k;}}return bk;};
function pAvg(){const pr=G.hist.profit.slice(-12);return pr.length>=6?pr.reduce((a,b)=>a+b,0)/pr.length:0;}
// запас: два месяца постоянных расходов и (0.51) двенадцатая часть годового оборота — без него спад 1920–1921 годов разоряет
function reserve(){const L=G.last;return Math.max(3000*cpi(G),L?((L.wage||0)+(L.ovh||0)+(L.dlr||0)+(L.ad||0)+(L.rd||0)+(L.int||0))*2:0)+(FORD?bizRev(G)/12:0);}
function free(){return G.cash-reserve();}
// новая модель: сборка по образцу эпохи, затем — стиль автора: всё новейшее, что дало КБ раньше истории, если рама выдержит и оценка не падает
function gain(d){const m=designMd(G,d);return (m.price*(1-dMargin(G))-unitCost(m,G))*m.vol;}
let clsMd={},nmFail=-9,nmFailN=0;function newModel(kind){let md=newModel.md||clsMd[kind]||autoDesign(kind,G,null,{cap:true});clsMd={};   // 0.51, этап 4б: кнопка «Самая прибыльная» считает с мощностью завода
  if(RDX&&!['moto','moped','scooter','moside'].includes(kind))['e','g','c','k','w'].forEach(k=>{const arr=PART_CATS.find(c=>c.k===k).arr().filter(x=>!x.moto&&x.y>G.y&&G.rd.early.includes(x.id)).sort((a,b)=>b.y-a.y);
    // 0.51, этап 2: «запас» больше не окупается сам — новинку ставим, только если с ней модель приносит больше (цена по достоинству минус себестоимость, на ожидаемый выпуск)
    for(const x of arr){const t={...md,[k]:x.id};if(overpower(t))continue;let a=0,b=0;try{a=gain(md);b=gain(t);}catch(_){}if(b>a*1.02){md=t;break;}}});
  let tc=0;try{tc=toolingCost(md,G);}catch(_){}   // 0.51: оснастка при запуске — по масштабу завода
  const dc=devCost(md,G),need=dc*1.3+tc;if(G.cash<need&&loanOpen(G)){const n=Math.min(Math.max(0,maxLoan(G)-G.loan),Math.ceil((need*1.1-G.cash)/1000)*1000);if(n>0){G.loan+=n;G.cash+=n;}}
  if(G.cash<need){nmFail=mi(G);nmFailN=Math.min(12,(nmFailN||3)*2);return null;}nmFailN=0;G.cash-=dc;
  const m={...md,id:G.nextId++,name:'Модель '+G.nextId,paint:'#333',plan:'auto',status:'dev',devLeft:devMonths(md),launched:0,stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:0,fc:0};
  m.price=Math.round(refPrice(m,G)/10)*10;G.models.push(m);if(kind===cls0()||!newModel.ln)lastDesign=mi(G);return m;}   // линия — по решению помощника, как при запуске из конструктора
// гоночная машина стилем автора: лучшая рама, самый сильный мотор, который она выдержит (и прототипы КБ), лучшие шины, тормоза, коробка, спортивный кузов
let lastRaceCar=-99;
function raceDesign(){let md=autoDesign('sport',G);const U=k=>unlockedP(PART_CATS.find(c=>c.k===k).arr(),G,false),rk=t=>{try{return rankOf(t,2,G.y);}catch(_){return 0;}};
  const cs=U('c').slice().sort((a,b)=>chassisMax(b,md)-chassisMax(a,md))[0];if(cs)md={...md,c:cs.id};
  const es=U('e').filter(e=>!overpower({...md,e:e.id})).sort((a,b)=>b.hp-a.hp)[0];if(es)md={...md,e:es.id};
  ['w','k','g','b'].forEach(k=>{let best=md,bv=rk(md);U(k).forEach(x=>{if(k==='b'&&!kindBodyOk('sport',x))return;const t={...md,[k]:x.id};if(overpower(t))return;const v=rk(t);if(v>bv*1.002){bv=v;best=t;}});md=best;});
  return md;}
function raceCarMonth(){if(pAvg()<=0||G.models.some(m=>m.status==='dev'))return;const cur=G.models.filter(m=>m.racer&&m.status==='prod').sort((a,b)=>b.id-a.id)[0];
  if(mi(G)-(raceCarMonth.t||-9)<6)return;raceCarMonth.t=mi(G);if(cur&&mi(G)-lastRaceCar<18)return;let md=null;try{md=raceDesign();}catch(e){if(!QUIET)console.log('raceDesign',e.message);return;}
  if(cur){let a=0,b=0;try{a=rankOf(cur,2,G.y);b=rankOf(md,2,G.y);}catch(_){}if(b<a*1.04)return;}
  let tc=0;try{tc=toolingCost(md,G);}catch(_){}const dc=devCost(md,G);if(free()<dc*2.5+tc*1.5)return;G.cash-=dc;
  const m={...md,id:G.nextId++,name:'Гоночная '+G.nextId,paint:'#a00',plan:'auto',status:'dev',devLeft:devMonths(md),launched:0,stock:0,backlog:0,lastDem:0,lastSold:0,lastMade:0,totalSold:0,made:0,fc:0,racer:1};
  m.price=Math.round(refPrice(m,G)/10)*10;G.models.push(m);lastRaceCar=mi(G);if(cur){cur.status='off';cur.stock=0;}}
function retireOld(){G.models.filter(m=>m.status==='prod'&&!m.from&&!m.racer&&!m.lineK).forEach(m=>{const newer=G.models.some(x=>x.status==='prod'&&!x.from&&!x.racer&&!x.lineK&&x.id>m.id&&mi(G)-x.launched>=4&&(!LINE81_K||line81Is(x)===line81Is(m)));if(newer){m.status='off';G.cash+=m.stock*m.price*0.6;m.stock=0;}});}
// КБ стилем автора: бюро растёт, пока хватает денег; все места заняты; сначала — прототипы будущих деталей, потом улучшения своих
function labMonth(){
  const pa=pAvg();if(pa<=0)return;   // пока завод не кормит себя — как помощник: без опережающих трат
  if(G.rd.lvl<RD_MAX&&pa>(rdUpkeepAt(G,G.rd.lvl+1)+teamUpkeep(G))*4&&free()>rdUpCost(G)*1.5){G.cash-=rdUpCost(G);G.rd.lvl++;}
  let guard=0;while(rdActive(G).length<rdSlots(G)&&guard++<8){const P=rdProjects(G),early=P.filter(p=>p.kind==='early'&&!p.moto).sort((a,b)=>({e:0,g:1,c:2,k:3,w:4,b:5}[a.ck]??9)-({e:0,g:1,c:2,k:3,w:4,b:5}[b.ck]??9));
    const pj=early[0]||P.find(p=>p.kind==='eq')||suggestProject(G);if(!pj)break;if(free()<rdCost(pj,G)*1.2||!rdBegin(G,pj))break;}
  KIT.kb.forEach(k=>{if(!kitHas(G,k.id)&&k.y<=G.y&&!kitNeed(G,k)&&free()>kitCost(G,k)*2)kitBuy(G,k.id);});
  if(!G.techBuild){const k=TECH_ORDER.find(k=>techOpen(G,k)&&free()>techCost(G,k)*1.2);if(k){const c=techCost(G,k);G.cash-=c;G.plantVal+=c*0.7;G.techBuild={k,left:techMonths(G,k)};}}}
// гонки стилем автора: все открытые гонки — «Участвовать» (менеджер команды сам берёт состав), лучшие пилоты по контракту, гоночный отдел и оснащение
function raceMonth(){
  const pa=pAvg();
  try{while((G.drivers||[]).length<3){const d=availDrivers(G).sort((a,b)=>b.sk-a.sk)[0];if(!d||free()<driverFee(d,G)*3||pa<(driverPayroll(G)+driverSalary(d,G))*6)break;const n=G.drivers.length;RACE_ACT.hire({k:d.id});if(G.drivers.length===n)break;}}catch(e){if(!QUIET)console.log('hire',e.message);}
  try{if(RDEPT[(G.rdept||0)+1]&&free()>rdeptCost(G)*2&&pa>(teamUpkeepAt(G,(G.rdept||0)+1)+rdUpkeep(G))*4)RACE_ACT.rdeptUp();}catch(e){}
  try{(KIT.team||[]).forEach(k=>{if(!kitHas(G,k.id)&&k.y<=G.y&&!kitNeed(G,k)&&free()>kitCost(G,k)*2)kitBuy(G,k.id);});}catch(e){}
  let nR=0;RACES.filter(r=>Math.abs(r.y-G.y)<=1).sort((a,b)=>(b.major?1:0)-(a.major?1:0)).forEach(rc=>{if(nR>=P.races)return;if(!raceOpen(rc,G)||G.raceDone[rc.key]!==undefined||G.pending.length)return;let open=false;try{open=raceStatus(rc,G)[2];}catch(_){}
    if(!open)return;const ck=rc.key+'|'+mi(G);if(seenPlan[ck])return;seenPlan[ck]=1;nR++;let M=null;try{M=managerPlan(G,rc);}catch(_){}if(!M||!M.entries.length)return;if(M.cost>Math.max(free()*0.3,G.cash*0.08))return;if(!(M.O.win>=0.12||(rc.major&&M.O.win>=0.05)||(M.O.win+M.O.p2+M.O.p3>=0.45)))return;const c0=G.cash,tq=Date.now();try{RACE_ACT.raceQuick({k:rc.key});}catch(e){if(!QUIET)console.log('race err',rc.key,e.message);R=null;return;}
    if(process.env.TIME)console.log('  гонка',rc.key,rc.t,rc.km+'км',Date.now()-tq,'мс, место',G.raceDone[rc.key],'шанс',Math.round(M.O.win*100)+'%','машин',M.entries.length,'цена',M.cost);
    const d=G.raceDone[rc.key];if(d!==undefined){starts++;spentRace+=Math.max(0,c0-G.cash);if(d===1){wins++;if(rc.major)majors++;}}
    let g=0;while(G.pending.length&&g++<20)resolve(pickChoice(G.pending[0]));});}
// 0.51, этап 2: содержание бюро и отдела растёт с оборотом — разумный игрок сокращает их, когда прибыль не тянет
function trimMonth(){const pa=pAvg(),rd=rdUpkeep(G),tm=teamUpkeep(G);if(mi(G)<36||pa>=(rd+tm)*2.5)return;
  if(rd>=tm&&G.rd.lvl>5&&rdActive(G).length<=Math.max(1,rdSlots(G)-1)){const l0=G.rd.lvl;ACT.rdDown();if(G.rd.lvl<l0)trims++;}
  else if((G.rdept||0)>1){RACE_ACT.rdeptDown();trims++;}}
let trims=0;
// 0.51, общая калибровка: свои поставщики (лес, сталь, рудники, стекло, железная дорога) — сильный игрок их покупает: детали дешевле
// до 14 %, окупаются за 3–5 лет. Без них у бота в двадцатые материалы съедают две трети выручки. Каучук не берём: риск, отдача 40 %.
// NOSUP=1 — прежний бот, без поставщиков.
let supN=0,supSpent=0;
function supMonth(){if(process.env.NOSUP||pAvg()<=0||G.y<1908)return;
  for(const S of SUPPLY.slice().sort((a,b)=>a.P-b.P)){if(S.risk||G.y<S.y)continue;const u=supOf(G)[S.k],M=matSpend(G);if(u&&u.cover>=M*1.6)continue;
    const p=u?supPrice(G,S,M*2-u.cover):supPrice(G,S,M*2);if(p>S.cut*M*12*S.P*1.6)continue;   // мал закуп — завод-поставщик не окупится
    if(free()<p*1.3)continue;const c0=G.cash;if(supBuy(G,S.k)){supN++;supSpent+=c0-G.cash;}return;}}
let buys=0,buyY=0,ctN=0;
// 0.81 · экономика (5.13): LINE=truck|moto — «бот своего дела». В 0.80 замер показал: бот-помощник уходит от своего дела в выгоднейший класс
// (грузовиков 0 с 1961 года, мотоциклов 0). Так и было бы у слабой фирмы, но Mazda делала грузовики рядом с R360, а Honda — мотоциклы рядом с T360.
// Бот своего дела держит в серии лучшую модель своего ряда (выбор — «Самая прибыльная» среди видов ряда) и меняет её раз в 4 года; легковые — как прежде.
const LINE81=process.env.LINE||'',LINE81_K={truck:['truck','van','tri'],moto:['moto','moped','scooter','moside']}[LINE81]||null;let line81Last=-99;
function line81Is(m){try{const k=designKind(m);return LINE81_K.includes(k);}catch(_){return false;}}
function line81Month(){if(!LINE81_K)return;const mine=G.models.filter(m=>(m.status==='prod'||m.status==='dev')&&line81Is(m));
  if(mine.some(m=>m.status==='dev'))return;const cur=mine.filter(m=>m.status==='prod').sort((a,b)=>b.id-a.id)[0];if(cur&&mi(G)-line81Last<48)return;if(mi(G)<6)return;
  let bk=null,bv=-Infinity;for(const k of LINE81_K){if(k==='tri'&&!(TRI_MKT81&&TRI_MKT81[G.country]))continue;let v=-Infinity;try{v=designValue(autoDesign(k,G,null,{cap:true}),G,designRoom(G,k));}catch(_){}if(v>bv){bv=v;bk=k;}}
  if(!bk)return;const m=newModel(bk);if(m){m.line81=1;line81Last=mi(G);}}
let accM={};
let deals=0;function motoOpen83(){if(!G.mshopB&&mshopCan(G)&&free()>mshopCost(G)*4)mshopStart(G);}
function acqMonth(){if(G.m%3!==2||pAvg()<=0||mi(G)<48)return;if(P.moto&&!(G.lines&&G.lines.moto)){try{motoOpen83();}catch(e){if(!QUIET)console.log('moto',e.message);}}
  if(!P.acq||G.y<1905)return;const cv=companyValue(G),L=[];for(const c of Object.keys(COMPS)){if(c!==G.country&&G.y<1919)continue;COMPS[c].forEach((cp,i)=>{try{if(holdOf(G,c,i)||dealBlock(G,c,i)||!compAlive(cp,G))return;const V=dealValue(G,c,i);if(V>0&&V*1.8<free()&&V>cv*0.01)L.push([V,c,i]);}catch(_){}});}
  L.sort((a,b)=>b[0]-a[0]);for(const x of L.slice(0,3)){let d=null;try{d=dealDo(G,x[1],x[2],'buy',1.4);}catch(e){if(!QUIET)console.log('deal',e.message);}if(d&&d.ok!==false&&holdOf(G,x[1],x[2])){deals++;return;}}}
function linesMonth(){if(P.lines<2||G.m%3!==1||pAvg()<=0||G.models.some(m=>m.status==='dev'&&!m.racer))return;const mainK=cls0();const KS=['middle','people','lux','truck',...(P.trk?['van']:[]),'sport',...(P.moto&&G.lines&&G.lines.moto?['moto','moside']:[])].filter(k=>k!==mainK);
  const cur=k=>G.models.filter(m=>m.lineK===k&&m.status==='prod').sort((a,b)=>b.id-a.id)[0];const have=KS.filter(k=>cur(k)).length;
  for(const k of KS){const c=cur(k);if(!c&&have>=P.lines-1)continue;if(c&&mi(G)-c.launched<P.gap)continue;const kk='ln'+k;if(mi(G)-(linesMonth[kk]||-99)<(linesMonth.n&&linesMonth.n[kk]||12))continue;if(free()<capUnitCost(G)*G.cap*0.05+3000*cpi(G))continue;linesMonth[kk]=mi(G);
    let md=null,v=0;try{md=autoDesign(k,G,null,{cap:true});v=designValue(md,G,designRoom(G,k));}catch(_){}if(!md||!(v>0)){(linesMonth.n=linesMonth.n||{})[kk]=Math.min(48,((linesMonth.n||{})[kk]||12)*2);if(c&&mi(G)-c.launched>P.gap*2){c.status='off';}continue;}
    newModel.ln=1;newModel.md=md;const m=newModel(k);newModel.ln=0;newModel.md=null;(linesMonth.n=linesMonth.n||{})[kk]=m?12:18;if(m){m.lineK=k;if(c)c.dieFor=m.id;return;}}
  G.models.forEach(c=>{if(c.dieFor){const n=G.models.find(x=>x.id===c.dieFor);if(n&&n.status==='prod'&&mi(G)-n.launched>=3){c.status='off';G.cash+=c.stock*c.price*0.6;c.stock=0;c.dieFor=0;}}});}
function month(){const act=G.models.filter(m=>m.status==='prod'),dev=G.models.filter(m=>m.status==='dev');
  const gap=pAvg()>0?P.gap:Math.max(48,P.gap);if(Math.random()<P.skip)return;// 0.60, этап 6, часть 2: партия с историческим стартом слушает совет «ловушка класса» (17-advisor.js, classTrap) — полгода убытка и
  // в другом классе «Самая прибыльная» окупается: новая модель в этом классе, не раньше чем через год после прошлой
  const CT=G.y0!=null&&!dev.length&&mi(G)-lastDesign>=12&&!process.env.NOCT?classTrap(G):null;if(CT)ctN++;
  if(!dev.length&&(CT||mi(G)-lastDesign>=gap)&&mi(G)>=6&&mi(G)-nmFail>=(nmFailN||3))newModel(CT?CT.k:cls());retireOld();linesMonth();acqMonth();
  if(LINE81)line81Month();   // 0.81 (5.13): бот своего дела — модель своего ряда (грузовики, мотоциклы) живёт рядом с легковыми
  if(FORD)try{trimMonth();}catch(e){if(!QUIET)console.log('trim',e.message);}
  if(RDX)labMonth();if(RACE){raceCarMonth();raceMonth();}
  if(FORD)try{supMonth();}catch(e){if(!QUIET)console.log('sup',e.message);}
  if(LOW&&G.m%3===1)act.forEach(m=>{const bp=bestPriceFor(m,G).price||m.price,uc=unitCost(m,G);m.price=Math.round(Math.max(uc*1.12/(1-DEALER_MARGIN),bp*0.9)/10)*10;});}
const RUSTAY=${process.env.RUSTAY?1:0};
const FUNDS=P.funds;
function pickChoice(ev){const K=ev.choices.map(c=>c[1]);
  if(K.includes('domScreen'))return 'ok';
  if(K.some(k=>k.indexOf('fund:')===0))return K.find(k=>k.indexOf('fund:'+FUNDS+':')===0);   // 0.60, этап 5: деньги пайщиков за долю — FUNDS=N (отказ, по умолчанию), Y (брать всё) или H (половину)
  if(K.some(k=>/^ma:/.test(k)))return K.find(k=>/^ma:\\w+:N|^ma:aucSkip|^ok$/.test(k))||K[K.length-1];
  if(K.includes('occ:half'))return 'occ:half';   // оккупация: как большинство заводов — вполсилы
  if(K.includes('occ:nat'))return G.pioneer==='horch'&&K.includes('occ:ngo:de')?'occ:ngo:de':'occ:nat';   // Хорьх — на запад, как Auto Union; чехи — директором
  if(K.includes('jp:lic'))return 'jp:lic';
  if(K.some(k=>/^w2:sh:/.test(k)))return K.includes('w2:sh:1')?'w2:sh:1':K.includes('w2:sh:0.25')?'w2:sh:0.25':K[0];   // 0.60, этап 7: война — весь завод армии; оборона без войны (США 1940-го, Корея) — четверть, как по истории
  if(K.includes('dxSim'))return 'dxSim';
  if(K.includes('ru:emig'))return RUSTAY&&K.includes('ru:stay')?'ru:stay':'ru:emig';   // 0.60, этап 8: RUSTAY=1 — остаться в России (директор при плане)if(K.some(k=>/^ru:to:/.test(k)))return 'ru:to:fr';
  if(K.includes('tskip')&&G.tenderNow){const o=G.tenderNow,md=G.models.find(m=>m.id===o.md),uc=md?unitCost(md,G):1e9,room=G.cash+Math.max(0,maxLoan(G)-G.loan)*0.5;
    if(o.bids[0]>=uc*1.12&&room>uc*o.n*0.6)return 'tbid0';if(o.bids[1]>=uc*1.12&&room>uc*o.n*0.6)return 'tbid1';return 'tskip';}
  if(K.includes('show0')&&G.showNow){const sh=SHOWS.find(x=>x.id===G.showNow);if(!sh)return 'show0';const c2=standCost(sh,G,true),c1=standCost(sh,G,false);return G.cash>c2*12?'show2':G.cash>c1*8?'show1':'show0';}
  if(K.includes('chalNo')&&G.chal)return G.chal.type==='sales'||G.chal.type==='trial'?'chalYes':'chalNo';
  return K[0];}
function snap(){const T=domTable(G);if(!T)return null;const o={};DOM_K.forEach(k=>{const t=T[k];o[k]={sh:Math.round(t.share*1000)/10,hist:t.hist?Math.round(t.mine/t.hist.v*1000)/10:null,dom:t.domOk?1:0,ok:t.ok?1:0,mine:t.mine,world:t.world,ripe:t.ripe?1:0,lead:t.lead?t.lead.n:''};
    if(t.ok&&!first[k])first[k]=G.y;if(t.domOk&&!firstDom[k])firstDom[k]=G.y;});return o;}
let STOPIT=0,cashRev1915=null,share1915=null,winAt=null,lostAt=null;const yrS={sold:0,size:0};
// 0.51, этап 2: мера «доля выручки, уходящая в развитие» — бюро, команда и пилоты, оснастка, дилеры, реклама и прирост завода за год
const devA={dev:0,rev:0,rd:0,team:0,tool:0,capex:0,profit:0,tax:0};let pv0=0;
const INFO=+process.env.INFO||0,accI={},accK={n:0,tr:0,ts:0,mo:0,ms:0,air:0,rev:0};   // INFO=3 — раз в три года: завод, качество и цена главной модели, суммы отчёта месяца
const ENDY=+process.env.END||END_Y+1,SW=process.env.SWITCH?process.env.SWITCH.split(':'):null;
for(let k=0;k<(END_Y-1895)*12+6&&G.y<ENDY;k++){
  let guard=0;while(G.pending.length&&guard++<50){const ev=G.pending[0];if(ev.choices[0][1]==='final'||ev.choices[0][1]==='restart')break;resolve(pickChoice(ev));}
  if(G.over)break;
  if(SW&&G.y>=+SW[0]&&G.diff!==SW[1]){G.diff=SW[1];if(!QUIET)console.log('--- сложность с',G.y,'года:',DIFFS[SW[1]].name);}   // SWITCH=1906:hist — начало на выбранной сложности, дальше — на другой (бот не переживает начало «Историка»)
  try{month();}catch(e){if(!QUIET)console.log('bot err',e&&e.stack);}
  // 0.60, этап 5: свободные деньги — на выкуп у пайщиков исторического старта, по десятой части дела (то же советует помощник)
  if(G.partners&&G.partners.some(p=>p.hero)){try{const A=bbAdvice(G);if(A&&G.partners[A.i].hero&&bbBuy(G,A.i,A.part?1:0)){buys++;buyY=G.y;}}catch(_){}}
  const ok=step();if(!ok&&!G.pending.length)break;
  const S=snap();{const mk=G.last&&G.last.mk&&G.last.mk[G.country];if(mk){yrS.sold+=mk.sold||0;yrS.size+=mk.size||0;}}
  {const L=G.last||{},cx=Math.max(0,(G.plantVal||0)-pv0);pv0=G.plantVal||0;const rdv=(L.rd||0),tm=(L.team||0)+(L.drv||0);devA.rd+=rdv;devA.team+=tm;devA.tool+=L.tool||0;devA.capex+=cx;devA.dev+=rdv+tm+(L.tool||0)+(L.dlr||0)+(L.ad||0)+cx;devA.rev+=(L.rev||0)+(L.ord||0)+(L.mil||0);devA.profit+=L.profit||0;devA.tax+=(L.tax||0)+(L.wtax||0);}
  if(process.env.DBG&&G.y<=+process.env.DBG&&G.last){const L=G.last;console.log(dstr(G),'касса',Math.round(G.cash),'кредит',G.loan,'приб',Math.round(L.profit||0),'прод',L.sold,'выр',Math.round(L.rev||0),'КБ',Math.round(L.rd||0),'ком',Math.round(L.team||0),'пил',Math.round(L.drv||0),'модели',G.models.map(m=>m.status[0]+m.id+'$'+m.price).join(','),'проекты',rdActive(G).map(p=>p.kind+':'+p.id).join(','));}
  if(INFO){const L=G.last||{};for(const k in L)if(typeof L[k]==='number')accI[k]=(accI[k]||0)+L[k];
    if(G.m===0&&G.y%INFO===0){const md=G.models.filter(m=>m.status==='prod'&&!m.racer).sort((a,b)=>b.lastSold-a.lastSold)[0];let Sq=0,pr=0,by='';if(md){const C=classCompare(md,G);Sq=C.S;pr=offerPrice(md,G.country,G)/(prefP(segOf(md),G.country,G)*payK(md));by=CHAR_K.filter(k=>C.W[k]).map(k=>k+' '+C.by[k].toFixed(2)).join(' ');}
      console.log('  ['+(G.y-1)+'] завод $'+(G.plantVal/1e6).toFixed(1)+'М мощн '+G.cap+' | качество '+Sq.toFixed(2)+' цена/класс '+pr.toFixed(2)+' | '+by+'\\n       за '+INFO+' г., $М: '+Object.keys(accI).filter(k=>Math.abs(accI[k])>=5e4).sort((a,b)=>Math.abs(accI[b])-Math.abs(accI[a])).slice(0,26).map(k=>k+' '+(accI[k]/1e6).toFixed(1)).join(' '));for(const k in accI)accI[k]=0;}}
  if(process.env.K13){const L=G.last||{},mk=(L.mk||{})[G.country]||{},t=mk.segs&&mk.segs.truck;accK.n++;accK.tr+=t?t.you||0:0;accK.ts+=t?t.size||0:0;accK.mo+=mk.msold||0;accK.ms+=mk.msize||0;accK.air+=L.airP||0;accK.rev+=L.rev||0;
    if(G.m===0){console.log('  [5.13] '+(G.y-1)+' грузовики '+Math.round(accK.tr)+' из '+Math.round(accK.ts)+' ('+(accK.ts?Math.round(accK.tr/accK.ts*1000)/10:0)+' %) · мото '+Math.round(accK.mo)+' из '+Math.round(accK.ms)+' ('+(accK.ms?Math.round(accK.mo/accK.ms*1000)/10:0)+' %) · авиа $'+Math.round(accK.air/1e6)+' млн · выручка $'+Math.round(accK.rev/1e6)+' млн');for(const k in accK)accK[k]=0;}}
  if(G.dom&&!winAt){winAt={y:G.dom.y,m:G.dom.m,ks:G.dom.ks||[G.dom.k]};if(!QUIET)console.log('*** ПОБЕДА',dstr(G),winAt.ks.join('+'),JSON.stringify(S));}
  if(G.domLost&&!lostAt){lostAt={y:G.domLost.y,n:G.domLost.n,ks:G.domLost.ks};if(!QUIET)console.log('*** победил соперник',dstr(G),JSON.stringify(lostAt));}
  if(process.env.MD82){G.models.forEach(m=>{if(m.lastSold>0){accM[m.name]=(accM[m.name]||0)+m.lastSold;}});if(G.m===0){const bd=(G.bonds80||[]).reduce((q,b)=>q+b.amt,0);console.log('  [82.12] '+(G.y-1)+' касса '+(G.cash/1e6).toFixed(1)+' долг '+((G.loan+bd)/1e6).toFixed(1)+' · '+Object.keys(accM).map(k=>{const m=G.models.find(x=>x.name===k);return k+' '+(m?segOf(m):'')+' '+Math.round(accM[k])+(m?' $'+m.price+' с/с $'+Math.round(unitCost(m,G))+' '+m.b:'');}).join(', ')+' | заказы: '+(G.orders||[]).slice(0,4).map(o=>o.who+' '+o.n+' по $'+o.price).join('; '));accM={};}}   // MD82=1 — продажи моделей и долг по годам (ТЗ 82.12)
  if(G.m===0&&S){const L=G.last||{},rev12=(G.world&&G.world.my&&G.world.my.r12)||0;yrS.sold+=0;const hs=yrS.size>0?yrS.sold/yrS.size:0;yrS.sold=0;yrS.size=0;
    if(G.y===1916){cashRev1915=Math.round(G.cash/Math.max(1,rev12)*100)/100;share1915=Math.round(hs*1000)/10;}
    yr[G.y-1]={dev:Math.round(devA.dev),revY:Math.round(devA.rev),rdY:Math.round(devA.rd),teamY:Math.round(devA.team),toolY:Math.round(devA.tool),capexY:Math.round(devA.capex),profitY:Math.round(devA.profit),taxY:Math.round(devA.tax),cash:Math.round(G.cash),rev12:Math.round(rev12),val:Math.round(companyValue(G)),share:Math.round(hs*1000)/10,rd:G.rd.lvl,firsts:firstsLive(G),sport:S.sport.mine,wins,starts,S};
    for(const k in devA)devA[k]=0;
    if(!QUIET)console.log(G.y-1,'касса',(G.cash/1e6).toFixed(2),'выр12',(rev12/1e6).toFixed(2),'доля',Math.round(hs*100)+'%','КБ',G.rd.lvl,'гонки',wins+'/'+starts,'|',DOM_K.map(k=>k.slice(0,3)+' '+S[k].sh+'%/'+(S[k].hist===null?'—':S[k].hist+'%')+(S[k].ok?'✔':S[k].dom?'·':'')).join('  '));}
  if(G.over)break;
  if(G.leg&&G.leg.done)break;if((G.dom&&!process.env.GOON)||STOPIT)break;
}
{const S=snap()||{};console.log('RES '+JSON.stringify({d:'${diff}',i:${seed},u:U,deals,nm:G.models.filter(m=>m.status==='prod').length,win:winAt,lost:lostAt,over:!!G.over&&G.y<END_Y,end:G.y,sh:DOM_K.map(k=>S[k]?S[k].sh:0),val:Math.round(companyValue(G)/1e6),wins,starts,rep:Math.round(G.rep),mg:(G.mg83&&(G.mg83.n||G.mg83))||0}));}
console.log(JSON.stringify({leg:G.leg?{id:G.leg.id,st:G.leg.st,y:G.leg.acc.y}:null,ct:ctN,stake:+(typeof heroStake==='function'?heroStake(G):0).toFixed(2),buys,buyY,style:STYLE,diff:'${diff}',seed:${seed},pio:${JSON.stringify(pio)},win:winAt,lost:lostAt,first,firstDom,cashRev1915,share1915,wins,majors,starts,spentRace:Math.round(spentRace),endY:G.y,over:!!G.over&&G.y<END_Y,value:Math.round(companyValue(G)),cash:Math.round(G.cash),rd:G.rd.lvl,rdept:G.rdept||0,trims,supN,supSpent:Math.round(supSpent),supK:+supK(G).toFixed(3),firsts:firstsLive(G),yr}));
`);
