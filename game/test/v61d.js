// 0.61, 7 декабря 2026 — патенты на узлы (ТЗ claude/tz-0.61-patenty.md, ответы автора).  node game/test/v61d.js
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log("FAIL",m);}};
const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};
const run=n=>{const t0=mi(G);for(let i=0;i<n*4&&mi(G)<t0+n&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x)),K[K.length-1],K[0]];for(const k of C){if(!k)continue;try{resolve(k);}catch(_){}if(G.pending[0]!==P)break;}if(G.pending[0]===P)G.pending.shift();}if(G.cash<20000)G.cash+=200000;step();}};
const txt=h=>String(h).replace(/<[^>]+>/g,' ').replace(/ +/g,' ');
console.warn=function(){};
seed(81);BOTS_OFF=false;newGame('custom','us','','normal','Т',{y0:1924});run(8);G.models.forEach(m=>{if(m.status==='dev'){m.status='prod';m.launched=mi(G)-3;}});run(4);
const s=G;s.y=1950;s.m=5;s.cash=9e8;s.pending=[];s.rdept=3;patInit(s);

/* ---------- узел истории под патентом ---------- */
{const e23=byId(ENGINES,'e23'),e24=byId(ENGINES,'e24'),old=byId(ENGINES,'e7'),fut=byId(ENGINES,'e25');
  CK(patHolder(s,e23).firm==='Oldsmobile'&&patHolder(s,e24).firm==='Cadillac','держатель — фирма из названия узла');
  CK(patHolder(s,old)===null&&patHolder(s,fut)===null,'старше 15 лет — патент истёк; ещё не изобретён — патента нет');
  const an=[];for(const k in OWN_CAT)OWN_CAT[k].arr().forEach(x=>{const H=patHolder(s,x);if(H&&H.anon)an.push(x);});
  CK(an.length>5&&an.some(patForSale)&&an.some(x=>!patForSale(x)),'у остальных держатель — безымянный изобретатель; часть патентов продаётся, часть нет');
  CK([e23,e24].every(q=>Math.abs(patIncome(s,q)-(mi(s)>=patLicEnd80(s,q)?0:patFlow80(s,q).v*PAT_ADOPT/12))<1),'отчисления — с доли отрасли, 10 лет с появления узла (0.80, 5.12: 105t-econ80.js)');
  {const rf=rivalCar('people',s.y,'us')[2],re=byId(ENGINES,rf.e);CK(patIncome(s,re)===0,'проба №2 (развилка 7): рядовой мотор года — тот, что стоит у эталона народного класса («'+re.name+'»), — дохода не даёт: лицензию берут только на передовое');}
  // покупка
  s.imp=Object.assign(s.imp||{},{de:2,fr:2,it:2,uk:2});/* отделения в Европе: там узлы изобретателей уже ставят */const x=an.filter(q=>patForSale(q)&&patIncome(s,q)>0).sort((a,b)=>patIncome(s,b)-patIncome(s,a))[0],/* 0.80 (5.12): отчисления — только в своей стране; в США 1950 года узлы изобретателей ещё не ставят */c0=partCost(x,s),pr=patPrice(s,x),cash=s.cash;
  CK(!patBuy(s,'e23')&&patBuy(s,x.id)&&Math.abs(cash-s.cash-pr)<1&&patHolder(s,x).me,'патент фирмы не продаётся; патент изобретателя куплен за '+pr+' («'+x.name+'»)');
  CK(Math.abs(partCost(x,s)/c0-0.94)<0.001,'узел держателю дешевле на 6 %');
  const r={};patMonth(s,r);CK(r.licIn>0&&Math.abs(r.licIn-Math.round(patIncome(s,x)))<=1,'делитесь — отчисления приходят каждый месяц: '+r.licIn);
  // не делиться → долг копится → плата или суд
  patMode(s,x.id);const r2={};patMonth(s,r2);patMonth(s,r2);const m=s.pat.me[x.id];CK(!r2.licIn&&Math.abs(m.acc-2*patIncome(s,x)*PAT_COPY)<2,'не делитесь — отчислений нет, но часть фирм копирует: долг копится');
  const a0=m.acc,c1=s.cash,got=patAsk(s,x.id);CK(got===Math.round(a0)&&s.cash-c1===got&&m.acc===0,'«Потребовать плату» — долг уплачен сразу');
  patMonth(s,{});patMonth(s,{});const a1=m.acc;CK(patSue(s,x.id)&&m.acc===0&&s.pat.suits.length===1&&s.pat.suits[0].sum===Math.round(a1*3),'«В суд» — отчисления и вдвое сверху, решение через год');
  seed(2);s.y=1951;s.m=5;const r3={};patMonth(s,r3);CK(s.pat.suits.length===0&&s.pending.some(e=>e.kicker==='Суд'),'через год — решение суда');s.pending=[];s.y=1950;s.m=5;
  s.y=1970;CK(patHolder(s,x)===null&&Math.abs(partCost(x,s)/(partCost(x,s)))===1,'по истечении срока патент кончается');s.y=1950;}

/* ---------- вы были первыми ---------- */
/* 0.80 (8.40, 8.38, эталоны по стране и году): соперники 1952 года уже не ставят «Крайслер FirePower» e25 (1951) — отрасль берёт e23/e28; платёж отрасли проверен на втором узле первых — e28 (1954), его ставят с 1954 года */{const fut=byId(ENGINES,'e25'),f28=byId(ENGINES,'e28');s.rd.early=s.rd.early.filter(i=>i!=='e25');CK(!patCanClaim(s,fut),'узел не сделан — патентовать нечего');
  s.rd.early.push('e25');CK(patCanClaim(s,fut)&&patClaim(s,'e25')&&s.pat.me.e25.first&&!patCanClaim(s,fut),'узел сделан в КБ раньше истории — патент ваш');
  const r={};patMonth(s,r);const inc0=r.licIn||0;s.rd.early.push('e28');patClaim(s,'e28');s.y=1956;const r1={};patMonth(s,r1);CK(patIncome(s,f28)>0,'с года по истории отрасль ставит узел — и платит вам: '+Math.round(patIncome(s,f28))+' в месяц');
  s.y=1950;G.ui=G.ui||{};G.ui.f=G.ui.f||{};CK(/folded/.test(patCardHTML(s))&&/ваших \\d/.test(txt(patCardHTML(s))),'0.73: карточка «Патенты» свёрнута, пока игрок сам не откроет');G.ui.f.pat=true;const h=txt(patCardHTML(s));CK(/Ваши патенты/.test(h)&&/до 19\\d\\d/.test(h)&&/не делиться/.test(h),'карточка «Патенты»: ваш патент, срок, режим (0.73 — по строке на узел)');}

/* ---------- узлы фирм ---------- */
{const F=Object.values(s.firms).find(f=>!f.mo&&!f.kf&&f.c==='us'&&f.st!=='dead'),g=Object.keys((firmCp(F)||{}).mix||{people:1})[0],q0=firmDq(F,g,mi(s));
  seed(5);let N=null;for(let i=0;i<20&&!(N&&!N.share);i++)N=patNodeNew(s,F);let S=null;for(let i=0;i<20&&!(S&&S.share);i++)S=patNodeNew(s,F);
  CK(N&&S&&N.x&&N.x.c>0&&/^fn/.test(N.id)&&N.until===mi(s)+patTerm80(N.c,yf(s))*12/* 0.80 (6.6): срок патента — по закону страны и года (США до 1995 — 17 лет) */,'фирма довела узел и взяла патент на 15 лет: '+N.x.name);
  CK(firmDq(F,g,mi(s))>q0+0.03&&firmDq(F,g,mi(s)+70)<=q0+1e-9,'её машины с узлом лучше — пять лет, с затуханием');
  CK(!patNodeTake(s,N.id,'lic')&&patNodeTake(s,S.id,'lic'),'закрытый узел по лицензии не купить; открытый — куплен');
  const k=S.k;CK(unlockedP(OWN_CAT[k].arr(),s).some(x=>x.id===S.id)&&!ownPatent(s,S.id),'узел по лицензии стоит в конструкторе; запатентовать чужое нельзя');
  CK(patNodeTake(s,N.id,'copy')&&s.custom.find(x=>x.id===N.id).f61.how==='copy','закрытый узел можно скопировать без спроса');
  const md=s.models.find(m=>m.status==='prod'),x=s.custom.find(q=>q.id===N.id);md[N.k]=N.id;md.soldBy={us:1000};s.y=1951;s.m=0;s.pending=[];patMonth(s,{});
  const ev=s.pending.find(e=>/требует плату/.test(e.title));CK(x.f61.acc>0&&ev,'копия на ваших машинах: держатель считает отчисления и в январе требует плату ('+Math.round(x.f61.acc)+')');
  const c0=s.cash,a=Math.round(x.f61.acc);patEvent(s,'pat:pay:'+x.id);CK(c0-s.cash===a&&x.f61.acc===0,'«Заплатить» — долг закрыт');
  s.pending=[];patMonth(s,{});x.f61.ask=0;x.f61.acc=5000;patEvent(s,'pat:court:'+x.id);CK(x.f61.court&&x.f61.court.sum===15000,'«Пусть судится» — на кону втрое');
  seed(3);s.y=1952;s.m=1;s.pending=[];const r={};patMonth(s,r);CK(!x.f61.court&&s.pending.some(e=>e.kicker==='Суд')&&(r.legal===15000||x.f61.free),'через год — решение: '+(r.legal?'платите втрое':'патент недействителен'));
  s.pending=[];s.y=1950;s.m=5;G.ui=G.ui||{};G.ui.f=G.ui.f||{};G.ui.f.pat=true;const h=txt(patCardHTML(s));CK(/не делится/.test(h)&&/делится/.test(h)&&/у вас по лицензии/i.test(h),'карточка: узлы соперников, кто делится, что у вас');}

/* ---------- патенты в конструкторе модели ---------- */
{const e23=byId(ENGINES,'e23'),e25=byId(ENGINES,'e25'),old=byId(ENGINES,'e7');s.y=1950;s.m=5;
  CK(patMark(s,e23)===' 📜'&&patMark(s,e25)===' 📜✓'&&patMark(s,old)==='','значок на кнопке узла: чужой патент, ваш патент, без патента');
  CK(/Патент фирмы Oldsmobile до 1964/.test(txt(patDesignHTML(s,e23,'e')))&&/Патент ваш до 19/.test(txt(patDesignHTML(s,e25,'e')))&&/data-act="patD" data-v="mode"/.test(patDesignHTML(s,e25,'e')),'под выбранным узлом — чей патент и что можно сделать');
  const an=[];OWN_CAT.g.arr().concat(OWN_CAT.c.arr(),OWN_CAT.w.arr(),OWN_CAT.k.arr(),OWN_CAT.e.arr()).forEach(x=>{const H=patHolder(s,x);if(H&&H.anon&&patForSale(x))an.push(x);});
  CK(!an.length||/data-v="buy"/.test(patDesignHTML(s,an[0],patKof(an[0].id))),'патент изобретателя покупается прямо в конструкторе');
  const g26=byId(GEARBOX,'g9')||OWN_CAT.g.arr().find(x=>x.y>s.y);if(g26&&g26.y>s.y){if(!s.rd.early.includes(g26.id))s.rd.early.push(g26.id);CK(/data-v="claim"/.test(patDesignHTML(s,g26,'g'))&&patMark(s,g26)===' 📜?','узел раньше истории — «Запатентовать» там же');}
  const N=s.pat.fn.find(n=>!patNodeMine(s,n));if(N)CK(/Узлы соперников/.test(patDesignHTML(s,null,N.k))&&new RegExp('data-v="'+(N.share?'lic':'copy')+'" data-k="'+N.id+'"').test(patDesignHTML(s,null,N.k)),'узлы соперников этого раздела — с кнопкой лицензии или копии');
  CK(patDesignHTML(s,byId(BODIES,'b32'),'b')==='','у кузовов патентов нет');}

/* ---------- фирмы создают узлы сами; игра идёт ---------- */
{seed(9);s.pending=[];s.pat.fn=[];s.y=1950;s.m=11;const c0=s.cash;run(26);CK(s.pat.fn.length>=1&&!s.over,'за два года фирмы сами довели узлов: '+s.pat.fn.length+' — '+s.pat.fn.map(n=>n.firm+(n.share?'':' (закрыт)')).join(', '));
  CK(isFinite(s.cash)&&s.models.every(m=>isFinite(unitCost(m,s))),'касса и себестоимость после двух лет с патентами — числа');}
console.log(bad?'FAILED '+bad:'ok '+ok);if(bad)process.exitCode=1;
`);
