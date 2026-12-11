/* ===== 0.80, блок 13 (4.22): совместные автозаводы в Китае — механика.
   По истории (claude/issledovanie-0.80-chatgpt-2.md, пачка 8): Beijing Jeep (контракт 5 мая 1983, AMC — 31,35 %, AMC вложила
   $16 млн), Shanghai Volkswagen (10 октября 1984, на 25 лет, VW — 50 %, $60 млн сначала; серия с сентября 1985; выпуск 1989 —
   15 688, 1990 — 18 537, 1993 — больше 100 000, 1995 — 160 070, 2000 — 253 120; доля в выпуске легковых Китая — 40–56 %
   в девяностые), Guangzhou Peugeot (март 1985, 34 % с банками; спад до 1 557 машин в 1997 году — неудача), FAW-Volkswagen
   (февраль 1991, VW — 40 %), Dongfeng Peugeot Citroën (1992, Citroën — 25 %). Для игры: доля иностранца 25–50 %, срок 20–25 лет,
   сначала сборка из комплектов, своих деталей — 70–90 % за 6–10 лет. Своего отделения, завода и дилеров в Китае у иностранной
   фирмы до этого быть не могло (105r-abroad80.js, плановые страны).
   Игра: иностранная фирма с 1983 года может войти в совместный завод с китайским партнёром по истории; завод собирает её
   модель и продаёт в Китае; ей — доля прибыли по своей доле; выпуск растёт с годами и долей своих деталей, если модель
   годится для Китая (народный и средний класс). ===== */
const JV80_P=[
  {id:'baic',y:1983,m:4,n:'Пекинский автозавод (BAIC)',city:'Пекин',st:0.3135,inv:16e6,hist:'Beijing Jeep: контракт 5 мая 1983 года, у AMC — 31,35 %'},
  {id:'saic',y:1984,m:9,n:'Шанхайская автопромышленная корпорация (SAIC)',city:'Шанхай',st:0.5,inv:60e6,hist:'Shanghai Volkswagen: контракт 10 октября 1984 года на 25 лет, у VW — 50 %'},
  {id:'gac',y:1985,m:2,n:'Гуанчжоуский автозавод',city:'Гуанчжоу',st:0.34,inv:40e6,hist:'Guangzhou Peugeot: март 1985 года, у Peugeot с банками — 34 %'},
  {id:'faw',y:1991,m:1,n:'Первый автозавод (FAW)',city:'Чанчунь',st:0.4,inv:120e6,hist:'FAW-Volkswagen: февраль 1991 года, у VW с Audi — 40 %'},
  {id:'dfm',y:1992,m:4,n:'Дунфэн (Dongfeng)',city:'Ухань',st:0.25,inv:150e6,hist:'Dongfeng Peugeot Citroën: 11 мая 1992 года, у Citroën — 25 %'}];
const JV80_YRS=25,JV80_CPI85=()=>tabAt(CPI,1985);
function jvOpen80(s){return !!s&&s.country!=='cn'&&!s.plan80&&!s.soviet&&s.mode!=='racer'&&yf(s)>=1983&&(s.models||[]).some(m=>m.status==='prod'&&!isMoto(m));}
function jvFree80(s){const t=yf(s),have=(s.jv80||[]).map(j=>j.p);return JV80_P.filter(P=>t>=P.y+P.m/12&&!have.includes(P.id));}
function jvCost80(s,P,st){return Math.round(P.inv*(st/P.st)*cpi(s)/JV80_CPI85()/1e5)*1e5;}
function jvFit80(md){if(!md)return 0;let k='';try{k=segOf(md)||'';}catch(_){k='';}return /people|mini|middle/.test(k)?1:/truck|van|jeep|offroad/.test(k)?0.7:0.35;}
function jvStart80(s,pid,st,mdId){const P=JV80_P.find(x=>x.id===pid),md=s.models.find(m=>m.id===+mdId);if(!P||!md||!jvFree80(s).includes(P))return false;
  st=clamp(+st||P.st,0.25,0.5);const c=jvCost80(s,P,st);if(s.cash<c)return false;s.cash-=c;
  s.jv80=s.jv80||[];s.jv80.push({p:P.id,st,md:md.id,mdn:md.name,t0:mi(s),inv:c,sold:0,div:0,y:{} ,loc:0.3});
  addLog(`Совместный завод в Китае: «${s.company}» и ${P.n} (${P.city}) — ваша доля ${Math.round(st*100)} %, вложено ${money(c)}. Первые машины — сборка из комплектов «${md.name}».`,'good');return true;}
// месяц: выпуск и продажи совместного завода, доля своих деталей, дивиденды по доле
function jvMonth80(s){if(!s||!s.jv80||!s.jv80.length||s.over)return;const mk=s.last&&s.last.mk&&s.last.mk.cn,size=mk?mk.size||0:0;
  for(const J of s.jv80){if(J.end)continue;const age=(mi(s)-J.t0)/12;if(age>JV80_YRS){J.end=mi(s);addLog(`Совместный завод с ${JV80_P.find(p=>p.id===J.p).n}: срок договора (${JV80_YRS} лет) вышел.`,'');continue;}
    const md=s.models.find(m=>m.id===J.md)||s.models.find(m=>m.status==='prod'&&!isMoto(m));if(!md)continue;
    if(age<0.9)continue;   // первый год — стройка и сборка первых комплектов
    J.loc=Math.min(0.9,0.3+age*0.075);   // свои детали: 30 % → 90 % за восемь лет
    const old=Math.max(0,(mi(s)-(md.launched||mi(s)))/12-12)*0.03,k=Math.max(0,Math.min(0.45,0.015+0.055*(age-0.9))*jvFit80(md)*(1-Math.min(0.6,old)));
    const n=Math.round(size*k),price=md.price||0,margin=0.06+0.14*(J.loc-0.3)/0.6,prof=n*price*margin,div=Math.round(prof*J.st);
    J.sold+=n;J.div+=div;const y=String(s.y);J.y[y]=(J.y[y]||0)+n;if(div>0)s.cash+=div;J.last={n,div};}}
function jvCardHTML80(s){if(!s||(!jvOpen80(s)&&!(s.jv80&&s.jv80.length)))return '';const mine=(s.jv80||[]),free=jvOpen80(s)?jvFree80(s):[];
  const md=s.models.filter(m=>m.status==='prod'&&!isMoto(m)).sort((a,b)=>jvFit80(b)-jvFit80(a))[0];
  const row=J=>{const P=JV80_P.find(p=>p.id===J.p),ys=Object.keys(J.y).sort().slice(-3);return `<div class="race-item" style="margin-top:8px"><div class="row"><b>${esc(P.n)}</b><span class="mo">${Math.round(J.st*100)} % · «${esc(J.mdn)}»</span></div>
    <p class="small muted" style="margin-top:4px">${J.end?'Договор окончен':`Свои детали — ${Math.round(J.loc*100)} %`} · продано в Китае ${fmtN(J.sold)}${ys.length?` (${ys.map(y=>y+': '+fmtN(J.y[y])).join(', ')})`:''} · дивиденды ${money(J.div)}${J.last?`, за месяц ${money(J.last.div)}`:''}</p></div>`;};
  return `<div class="card"><div class="label">Совместный завод в Китае</div>
    <p class="small muted" style="margin-top:4px">С 1983 года иностранная марка может строить машины в Китае только вместе с китайским заводом: доля — от 25 до 50 %, срок — ${JV80_YRS} лет, сначала сборка из комплектов, потом свои детали. Лучше идут народные и средние машины.</p>
    ${mine.map(row).join('')}
    ${free.length&&md?free.map(P=>`<div class="race-item" style="margin-top:8px"><div class="row"><div><b>${esc(P.n)}</b><div class="small muted">${esc(P.hist)}</div></div></div>
      <div class="btns" style="margin-top:6px">${[0.25,P.st,0.5].filter((v,i,a)=>a.indexOf(v)===i).sort().map(st=>`<button class="btn sm" data-act="jvGo80" data-p="${P.id}" data-st="${st}" data-md="${md.id}" ${s.cash<jvCost80(s,P,st)?'disabled':''}>${Math.round(st*100)} % · ${money(jvCost80(s,P,st))}</button>`).join('')}</div>
      <p class="small muted" style="margin-top:4px">Модель для Китая — «${esc(md.name)}»</p></div>`).join(''):''}</div>`;}
Object.assign(ACT,{jvGo80:d=>{if(!jvStart80(G,d.p,+d.st,d.md))toast('Не вышло: не хватает денег или партнёр занят');else{save();render();}}});
{const f0=startFundsMonth;startFundsMonth=function(s){f0(s);try{jvMonth80(s);}catch(e){errNote(e,'совместный завод в Китае');}};}
{const f0=vMarket;vMarket=function(){let h='';try{h=G?jvCardHTML80(G):'';}catch(e){h='';errQuiet(e);}return f0.apply(this,arguments)+h;};}
