// 88.1: своё название фирмы при покупке и переименование позже — вывеска новая, марка, победы и покупатели прежние.
// Партии автора: ms-1906-05 (гонщик) и duryea-1908-10 (во главе «Duryea»). node test/rename88.js
require('./_sv83.js');require('./harness.js')(`{${PRE83}
let SH='',TS='',FLD=null;openSheet=h=>{SH=h;};toast=t=>{TS=t;};const T=h=>h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');
{const f0=coRead88;coRead88=function(d){return FLD==null?f0(d):(FLD.trim()||d);};}
const PAP=[];{const f0=pushEvent;pushEvent=function(e){PAP.push(e);return f0.apply(this,arguments);};}
const go=n=>{for(let i=0;i<n&&!G.over;i++){step();let g=0;while(G.pending.length&&g++<30){const e=G.pending[0],c=(e.choices||[]).find(x=>/N(:|$)|Skip|no$/i.test(x[1]))||e.choices[0];resolve(c[1]);if(G.pending[0]===e)G.pending.shift();}}};
// где в партии осталась строка, равная имени
const left=(s,nm)=>{const o={};const w=(v,p)=>{if(v===nm){o[p]=(o[p]||0)+1;return;}if(v&&typeof v==='object')for(const k in v){if(k===nm)o[p+'.<'+k+'>']=1;w(v[k],p+(Array.isArray(v)?'[]':'.'+k.replace(/.*-(\\d{4})$/,'*').replace(/^\\d+$/,'#').replace(/^~.*/,'*')));}};w(s,'');return Object.keys(o);};
// ---------- проверка имени ----------
{LOAD('ms-1906-05');for(const n of ['Ford','ford','Форд','Ford Motors','Mercedes','Rolls-Royce','Harley-Davidson','Blériot','Citroen','Chrysler','General Motors'])CK(/занято/.test(coWhy88(G,n)),'имя «'+n+'» отклонено');
 CK(/Кавычки/.test(coWhy88(G,'«Луч»'))&&/длиннее/.test(coWhy88(G,'Й'.repeat(25)))&&/Введите/.test(coWhy88(G,'  ')),'пустое, длинное, в кавычках');for(const n of ['MS Motors','Кечко','Луч-3','A & B','Й'.repeat(24)])CK(coWhy88(G,n)==='','имя «'+n+'» годится: '+coWhy88(G,n));CK(coWhy88(G,'Duryea',['Duryea'])==='','своя купленная марка — можно');}
// ---------- купить и возглавить: «Duryea» под именем «MS Motors» ----------
const buy=(name,sd)=>{LOAD('ms-1906-05');SEED(sd);const o=bizList87(G,'car','us').find(x=>x.key==='Duryea');G.cash=Math.max(G.cash,o.price+bizWork87(G,o)*2);const c0=G.cash;const ok=bizFound87({kind:'car',opt:'buy',o,name});return {ok,o,paid:c0-G.cash};};
const year=()=>{let q=0;for(let i=0;i<12&&!G.over;i++){go(1);q+=((G.last||{}).sold||0);}return q;};
{const S={h:0,m:0};for(const sd of [3,7,11]){PAP.length=0;const a=buy('',sd);CK(a.ok&&G.company==='Duryea'&&!G.coOld88,'историческое имя — как раньше');const M0=G.models.map(m=>m.name).join('|'),B0=JSON.stringify([G.brandRef.n,G.dealers,G.cap,G.rep,G.heir87&&G.heir87.c]);S.h+=year();
  PAP.length=0;const b=buy('MS Motors',sd);CK(b.ok&&G.company==='MS Motors'&&G.racer.founded.name==='MS Motors','под своим именем');CK(G.brandRef.n==='Duryea'&&G.racer.brandCp&&G.racer.brandCp.n==='Duryea','связь с маркой цела');CK(G.models.map(m=>m.name).join('|')===M0,'модели те же: '+M0);CK(JSON.stringify([G.brandRef.n,G.dealers,G.cap,G.rep,G.heir87&&G.heir87.c])===B0,'дилеры, цеха, имя, покупатели те же');
  CK(PAP.some(e=>/Бывшая «Duryea»/.test(e.deck)&&/MS Motors/.test(e.title)),'первая газета: '+PAP.map(e=>e.title+' / '+e.deck).join(' ; '));CK(G.log.some(l=>/MS Motors/.test(l.text)),'хроника с новым именем');
  if(sd===3){CK(/MS Motors/.test(vLog())&&/Бывшая «Duryea»/.test(T(vLog()))&&/coEd88/.test(vLog()),'карточка фирмы');CK(!(COMPS.us||[]).some((cp,i)=>cp.n==='Duryea'&&!pkIs(cp,G)),'из соперников марка ушла');}
  S.m+=year();if(sd===3){const rc=RACES.find(r=>r.y===G.y&&r.m>=G.m&&raceEligible(r,G));if(rc){const F=raceField(rc,G,1,[]);CK(!F.some(e=>e.name==='Duryea'&&!e.pmy),'среди соперников «Duryea» нет');}CK(!Object.values(G.season).some(c=>c.rows.Duryea),'в сезонах одна строка');}}
 CK(S.m>=S.h*.95&&S.h>0,'продажи первого года: своё имя '+S.m+', историческое '+S.h);}
// ---------- лист покупки ----------
{LOAD('ms-1906-05');G.cash=9e5;const o=bizList87(G,'car','us').find(x=>x.key==='Duryea');const D=v=>({v,k:'car',c:'us',i:String(o.i)});FLD=null;ACT.biz87(D('buy'));CK(/Название фирмы/.test(SH)&&/value="Duryea"/.test(SH)&&/Можно оставить/.test(SH),'в листе — поле с историческим именем');
 FLD='Ford';TS='';ACT.biz87(D('buygo'));CK(/занято/.test(TS)&&!(G.racer.firms87||[]).length,'«Ford» — отказ: '+TS);FLD='Звезда';ACT.biz87(D('buygo'));const f=(G.racer.firms87||[])[0];CK(f&&f.nm==='Звезда'&&f.n==='Duryea'&&f.nm0==='Duryea','под директором со своим именем');CK(/Звезда/.test(vRxLog84(G))&&/Бывшая «Duryea»/.test(vRxLog84(G)),'в «Моих фирмах»');
 FLD=null;ACT.coEd88({i:'0'});CK(/Переименовать «Звезда»/.test(SH),'лист имени фирмы под директором');FLD='Комета';ACT.coGo88({});CK(f.nm==='Комета'&&f.nm0==='Duryea','переименована под директором');ACT.coEd88({i:'0'});FLD='Луна';TS='';ACT.coGo88({});CK(f.nm==='Комета'&&/раза в год/.test(TS),'второй раз — через год: '+TS);
 FLD=null;ACT.biz87({v:'head',i:0});CK(/value="Комета"/.test(SH),'возглавить: имя подставлено');ACT.bizgo87();CK(G.mode==='company'&&G.company==='Комета'&&G.brandRef.n==='Duryea'&&G.coOld88.includes('Duryea'),'во главе «Кометы», бывшей «Duryea»');go(3);CK(!G.over,'идёт дальше');}
// ---------- мото и авиа ----------
for(const [y,k,c] of [[1925,'moto','uk'],[1925,'air','fr'],[1955,'moto','it']]){SEED(5);racerNew('custom',c,y,'Жан Тест','normal');G.pending=[];G.racer.fame=60;G.cash=5e6*cpi(G);const o=bizList87(G,k,c)[0];if(!o){CK(false,'нет фирм '+k);continue;}CK(bizFound87({kind:k,opt:'buy',o,name:'Стрела'})&&G.company==='Стрела'&&coMine88(G,o.n),y+' '+k+': «'+o.n+'» — теперь «Стрела»');CK(coWas88(G)==='Бывшая «'+o.n+'».','бывшая — названа');
 if(k==='moto')CK(!motoOpp88(G).includes(o.n),'в мотогонках «'+o.n+'» не соперник');else CK(!Object.keys(AIR_ROLES).some(r=>airComps(c,r,yf(G),G).some(z=>z.x.n===o.key)),'в небе — тоже');go(14);CK(!G.over&&G.company==='Стрела','  год работы');}
function motoOpp88(s){return (MCOMPS[s.country]||[]).filter(cp=>!cp.imp&&!ownComp(cp,s)).map(cp=>compName(cp,s));}
// ---------- основная игра: купить марку после продажи своей ----------
{LOAD('ford-1957-06');const L=rbList(G,'us').filter(o=>o.price>0),o=L[0];G.cash=o.price*3;FLD=null;openRebuy();CK(/Название фирмы/.test(SH),'в основной игре — то же поле');const hn=compName(o.cp,G);PAP.length=0;CK(rbBuy(G,o.c,o.i,'Заря')&&G.company==='Заря'&&G.brandRef.n===o.cp.n&&G.coOld88[0]===hn,'куплена «'+hn+'», теперь «Заря»');CK(PAP.some(e=>/Теперь — «Заря»/.test(e.deck)),'в газете — оба имени');G.pending=[];go(4);CK(!G.over,'идёт дальше');}
// ---------- переименовать идущую партию автора ----------
{LOAD('duryea-1908-10');SEED(4);const s=G,w0=Object.keys(s.cres).filter(k=>s.cres[k].w==='Duryea'),kg0=titlesRace(s)[0].you,ch0=Object.keys(s.season).map(k=>[k,(s.season[k].rows.Duryea||{}).r]).filter(x=>x[1]),st0=brandStyle80(s.models[0]),mine0=ownRaces(s).length,W0=worldMine(s);
 CK(w0.length>=4&&kg0>0,'до: побед в таблицах '+w0.length+', в этом году '+kg0);draftKeep={d:{},t:mi(s),co:s.company};let r=coRename88(s,'Ford');CK(!r.ok&&/Ford/.test(r.why)&&s.company==='Duryea','«Ford» отклонено: '+r.why);
 r=coRename88(s,'MS Motors');CK(r.ok&&s.company==='MS Motors','переименована');CK(draftKeep.co==='MS Motors','черновик модели на месте');CK(w0.every(k=>s.cres[k].w==='MS Motors'),'победы остались победами фирмы');CK(titlesRace(s)[0].you===kg0,'«Король гонок» считает их: '+kg0);
 CK(ch0.every(([k,x])=>JSON.stringify(s.season[k].rows['MS Motors'].r)===JSON.stringify(x)&&!s.season[k].rows.Duryea),'строки сезонов: '+ch0.length);CK(ownRaces(s).length===mine0,'журнал гонок тот же');CK(brandStyle80(s.models[0])===st0,'решётка моделей прежняя');const W1=worldMine(s);CK(W1.sport===W0.sport&&W1.hp===W0.hp,'мировой зачёт прежний');
 const L=left(s,'Duryea'),okL=/^\\.(comps|coOld88|coSeed88|brandRef|racer\\.brandCp|models|yrec|hold)/;console.log('  осталось историческим:',L.join(' '));CK(L.every(p=>okL.test(p)),'других ключей со старым именем нет: '+L.filter(p=>!okL.test(p)).join(' '));
 CK(s.papers.some(p=>/Duryea/.test(p.title))&&s.log.some(l=>/Duryea/.test(l.text)),'старые газеты и хроника не тронуты');r=coRename88(s,'Кечко');CK(!r.ok&&/раза в год/.test(r.why),'чаще раза в год нельзя: '+r.why);
 s.pending=[];const n0=s.log.length,seenT=[];for(let i=0;i<24&&!G.over;i++){go(1);const h=vLog()+vRace()+vPlant();if(/undefined|NaN/.test(T(h)))seenT.push(dstr(G));if(Object.values(G.season).some(c=>c.rows.Duryea)||Object.values(G.cres).some(c=>c.w==='Duryea'))seenT.push('две строки '+dstr(G));}CK(!seenT.length&&!G.over,'24 месяца: '+seenT.slice(0,4).join(', '));
 CK(!G.log.slice(-200).some(l=>/undefined|NaN/.test(l.text)),'в хронике нет undefined');CK(coRename88(G,'Кечко').ok&&G.coOld88.length===2,'через год — можно');CK(coRename88!==0&&coWhy88(G,'Duryea')==='','вернуть историческое имя можно');
 const j=migrate(JSON.parse(JSON.stringify(G)));CK(j.company==='Кечко'&&j.coOld88.includes('Duryea')&&coMine88(j,'MS Motors'),'после загрузки');}
// легендарный сценарий и плановая экономика — имя не меняется
{LOAD('faw-1962-05');CK(/министерство/.test(coBan88(G)),'Первый автозавод: '+coBan88(G));}
END('rename88');}`);
