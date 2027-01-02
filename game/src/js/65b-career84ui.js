/* ================= 0.84: экраны карьеры гонщика с 1950 года ================= */
function bar84(v,tone){return `<div class="bar" style="margin-top:6px"><i style="width:${Math.round(clamp(v,0,100))}%;background:var(--${tone||'good'})"></i></div>`;}
// куда берут с такой оценкой — простыми словами
function ladder84(s){const r=Math.round(s.racer.rate||0),L=[[0,'«Формула-3» и местные гонки'],[16,'национальные серии и «Формула-2»'],[36,'мировые серии: чемпионат марок, NASCAR, чемпионат США'],[44,'слабые команды «Формулы-1»'],[68,'средние команды «Формулы-1»'],[86,'лучшие команды']];let i=0;L.forEach((x,j)=>{if(r>=x[0])i=j;});return {now:L[i][1],next:L[i+1]?`с ${L[i+1][0]} — ${L[i+1][1]}`:''};}
function ctLine84(s,c){const y=c.y0>s.y?c.y0:s.y;return `${serName84(c.ser,y)} · ${carTxt84(c.q)} · ${c.lead?'первый номер':c.lone?'единственный пилот':'второй номер'}${c.mateN?` · напарник ${esc(c.mateN)}`:''}`;}
function tableHTML84(s,ser,y,n){const T=table84(s,ser,y);if(!T.length)return '<p class="small muted" style="margin-top:6px">Сезон ещё не начался.</p>';const me=T.findIndex(r=>r.me),L=T.slice(0,n||8).concat(me>=(n||8)?[T[me]]:[]);
  return `<table class="pl ctab" style="margin-top:6px"><tr><th class="n">#</th><th style="padding-left:6px">Пилот</th><th class="n">Победы</th><th class="n">Очки</th></tr>${L.map(r=>`<tr class="${r.me?'you':''}"><td class="n">${T.indexOf(r)+1}</td><td style="padding-left:6px">${d89D(s,r.k,r.me?s.racer.name:r.n,r.mq,y)}${esc(r.me?s.racer.name:r.n)}<small>${esc(r.mq||'')}</small></td><td class="n">${r.w}</td><td class="n">${fmtN(r.p)}</td></tr>`).join('')}</table>`;}
function rateCard84(s){const X=s.racer,r=X.rate||0,L=ladder84(s),I=injOf(s,'me'),v=X.vs&&X.vs.y===s.y?X.vs:null;
  return `<section class="card"><div class="row"><h2>Оценка пилота</h2><b style="font-size:22px">${Math.round(r)}</b></div>${bar84(r,r>=60?'good':r>=30?'warn':'bad')}
    <p class="small" style="margin-top:6px">Вас берут: ${esc(L.now)}.${L.next?` <span class="muted">Дальше ${esc(L.next)}.</span>`:''}</p>
    <p class="small muted" style="margin-top:4px">Считается не место, а сколько соперников вы обошли против ожидания для этой машины.${v?` Против напарника (${esc(v.n)}) в этом сезоне — ${v.a} : ${v.b}.`:''}</p>
    ${I?`<p class="small bad" style="margin-top:6px">🏥 ${esc(I.txt[0].toUpperCase()+I.txt.slice(1))}: лечение ${esc(miDateTill(I.until))}. Гонки идут без вас.</p>`:''}</section>`;}
function ctCard84(s){const X=s.racer,c=X.team,g=X.guest,n=X.next;
  const one=(o,k)=>`<div class="race-item"><span class="mo">${k}</span><h3>${esc(o.n)}</h3><p class="small muted" style="margin-top:2px">${ctLine84(s,o)}</p>${o.sal?`<p class="small" style="margin-top:4px">${money(o.sal)} в месяц · ${Math.round(o.sh*100)}% призов · ${money(o.bonus)} за победу</p>`:''}</div>`;
  return `<section class="card"><h2>Договоры</h2>${c&&c.ser?one(c,`до конца ${c.yTo} года`):`<p class="small muted" style="margin-top:6px">Команды сейчас нет.${injOf(s,'me')?' Предложения придут после лечения.':''}</p>${injOf(s,'me')?'':`<button class="btn sm primary" style="margin-top:6px" data-act="rxOff84" ${s.pending.length?'disabled':''}>Кто возьмёт?</button>`}`}
    ${n?one(n,`с ${n.y0} года — уже подписан`):''}${g?one(g,`одна гонка: ${esc((raceByKey(g.key)||{}).name||'')}`):''}
    ${(X.spons||[]).map(o=>`<div class="race-item"><span class="mo">реклама · ${esc(o.what||'')} · ${esc(miDateTill(o.until))}</span><h3>${esc(o.n)}</h3><p class="small muted">${money(o.pay)} в месяц · ${money(o.win)} за победу</p></div>`).join('')}</section>`;}
function seasCard84(s){const L=(s.racer.seas||[]).slice().reverse();if(!L.length)return '';const all=isOpen('seas84',false),S=all?L:L.slice(0,5);
  return `<section class="card"><h2>Сезоны</h2><table class="pl" style="margin-top:6px"><tr><th>Год</th><th>Серия и команда</th><th class="n">Место</th><th class="n">Победы</th></tr>${S.map(e=>`<tr><td>${e.y}</td><td>${esc(serName84(e.ser,e.y))}<small>${esc(e.n)}</small></td><td class="n ${e.pl===1?'good':''}">${e.pl||'—'}</td><td class="n">${e.w}</td></tr>`).join('')}</table>${L.length>5?`<button class="linkbtn" style="margin-top:6px" data-act="seasAll84">${all?'Свернуть':`Все сезоны: ${L.length}`}</button>`:''}</section>`;}
Object.assign(ACT,{seasAll84:()=>{setOpen84('seas84');render();}});
function setOpen84(k){G.ui=G.ui||{};const f=G.ui.f=G.ui.f||{};f[k]=!isOpen(k,false);}
// вкладка «Гонщик»
{const f0=vRxMe;vRxMe=function(s){const h=f0.apply(this,arguments);if(!on84(s))return h;try{const X=s.racer,a=age84(s);
  let t=h.replace(/<section class="card"><h2>Контракты<\/h2>[\s\S]*?<\/section>/,()=>rateCard84(s)+ctCard84(s)+seasCard84(s));
  t=t.replace(/на трассе с \d+ года/,m=>`${a} ${plural(a,'год','года','лет')} · ${m}`);
  return t+(a>=28||(X.seas||[]).length>=3?`<section class="card"><p class="small muted">Закончить можно в любой год: карьеру сравнят с лучшими гонщиками вашего времени.</p><button class="btn block" style="margin-top:8px" data-act="rxEnd84">Завершить карьеру</button></section>`:'');}catch(e){errQuiet(e);return h;}};}
{const f0=racerTips;racerTips=function(s){if(!on84(s))return f0.apply(this,arguments);const X=s.racer,T=[],c=ct84(s),I=injOf(s,'me'),add=(p,i,t,btn,act)=>T.push({p,i,t,btn,act});
  if(I)add(100,'🏥',`Лечение ${miDateTill(I.until)}. Жмите «Следующий месяц»: половина жалованья идёт.`);
  const op=RACES.filter(rc=>rc.y===s.y&&deal84(s,rc)&&racerStatus(rc,s)[2])[0];if(op&&!I)add(90,'🏁',`«${op.name}» — ${whenTxt(op,s)}. Не поедете сами — игра рассчитает заезд.`,'К гонке','tab:race');
  if(!c&&!I)add(80,'🤝','Без команды гонок нет: спросите, кто возьмёт.','Договоры','tab:plant');
  if(c&&c.yTo<=s.y&&!X.next&&s.m>=6&&s.m<9)add(50,'📰','Осенью команды выбирают пилотов на будущий год: каждая гонка сейчас — на виду.');
  if(X.vs&&X.vs.y===s.y&&X.vs.b>X.vs.a+1)add(40,'👥',`Напарник ${X.vs.n} впереди ${X.vs.b} : ${X.vs.a}: первым сравнивают с ним.`);
  if(s.cash<0)add(95,'⚠️',`Долги ${money(-s.cash)}: при долге больше ${money(Math.round(600*cpi(s)))} карьера окончится.`);
  if(age84(s)>=40)add(30,'⏳','После сорока реакция уже не та: команды берут осторожнее.');return T.sort((a,b)=>b.p-a.p);};}
// вкладка «Гонки»
function row84(rc,s,d){const [st,tone,open]=racerStatus(rc,s),r=s.cres&&s.cres[rc.key],nm=String(rc.name).replace(/^[^:]{3,60}: /,''),done=!!(s.raceDone[rc.key]||r);
  if(done)return `<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><span class="small">${esc(nm)}<small class="muted" style="display:block">${raceDay80(rc)}${r&&r.d?` · победил ${esc(r.d)}`:''}</small></span><span class="pill ${tone}">${s.raceDone[rc.key]?st:'Без вас'}</span></div>`;
  return `<div class="race-item"><div class="row"><div><span class="mo">${raceDay80(rc)} · ${hostName(rc.c)} · ${rc.km.toLocaleString('ru-RU')} км</span><h3 style="margin-top:2px">${esc(nm)}${lvTag89(rc)}</h3></div>${open?'':`<span class="pill ${tone}">${st}</span>`}</div>
    ${open?`<div class="btns" style="margin-top:8px"><button class="btn primary" data-act="rxRace" data-k="${rc.key}" ${s.pending.length?'disabled':''}>За руль</button><button class="btn" data-act="rxCalc" data-k="${rc.key}" ${s.pending.length?'disabled':''}>Рассчитать</button></div>`:''}</div>`;}
{const f0=vRxRaces;vRxRaces=function(s){if(!on84(s))return f0.apply(this,arguments).replace(/<button class="btn primary block" style="margin-top:8px" data-act="rxRace" data-k="([^"]+)" (disabled)?>([^<]+)<\/button>/g,(m,k,d,t)=>`<div class="btns" style="margin-top:8px"><button class="btn primary" data-act="rxRace" data-k="${k}" ${d||''}>${t}</button><button class="btn" data-act="rxCalc" data-k="${k}" ${d||''}>Рассчитать</button></div>`);const X=s.racer,c=ct84(s),g=X.guest,L=c?rounds84(c.ser,s.y):[],gr=g&&raceByKey(g.key);
  const past=L.filter(r=>s.raceDone[r.key]||s.cres&&s.cres[r.key]),fut=L.filter(r=>!past.includes(r)),all=isOpen('rnd84',false),fN=all?fut:fut.slice(0,3);
  const other=RACES.filter(r=>r.y===s.y&&!r.ser81&&!deal84(s,r)&&racerPrivOk(r)&&r.m>=s.m&&X.car&&r.m<=s.m+2);
  const ser=c?serName84(c.ser,s.y):'',D=c&&SER81_DEF[c.ser];
  return `${gr&&!s.raceDone[gr.key]?`<section class="card"><h2>Приглашение</h2><p class="small muted" style="margin-top:4px">${esc(g.n)} · ${carTxt84(g.q)}</p>${row84(gr,s)}</section>`:''}
  <section class="card"><h2>${c?`${esc(ser)} · ${s.y}`:`Гонки ${s.y} года`}</h2>${c?`<p class="small muted" style="margin-top:4px">${esc(c.n)} · этап ${Math.min(past.length+1,L.length)} из ${L.length}${D&&D.gen84?' · календарь условный: трассы взрослых серий этого года':''}. Не поехали сами — в конце месяца игра рассчитает заезд.</p>${fN.map(r=>row84(r,s)).join('')}${fut.length>3?`<button class="linkbtn" style="margin-top:6px" data-act="rndAll84">${all?'Свернуть':`Ещё этапов: ${fut.length-3}`}</button>`:''}${!fut.length?'<p class="small" style="margin-top:6px">Сезон окончен.</p>':''}`:'<p class="small muted" style="margin-top:4px">Команды нет — ехать не за кого.</p>'}</section>
  ${c?`<section class="card"><h2>Чемпионат</h2>${tableHTML84(s,c.ser,s.y,8)}</section>`:''}
  ${past.length?`<section class="card"><h2>Прошедшие этапы</h2>${past.slice().reverse().map(r=>row84(r,s)).join('')}</section>`:''}
  ${(!c||c.ser!=='f1')&&s.y<=1999?`<section class="card"><h2>«Формула-1»</h2>${tableHTML84(s,'f1',s.y,5)}</section>`:''}
  ${other.length?`<section class="card"><h2>На своей машине</h2>${other.map(r=>row84(r,s)).join('')}</section>`:''}`;};}
Object.assign(ACT,{rndAll84:()=>{setOpen84('rnd84');render();}});
{const f0=racerHeadStrip;racerHeadStrip=function(s){if(!on84(s))return f0.apply(this,arguments);const X=s.racer,c=ct84(s),I=injOf(s,'me'),T=c?table84(s,c.ser,s.y):[],pl=T.findIndex(r=>r.me)+1,up=RACES.filter(rc=>rc.y===s.y&&rc.m>=s.m&&deal84(s,rc)&&!s.raceDone[rc.key]&&!(s.cres&&s.cres[rc.key])).sort((a,b)=>a.m-b.m)[0];
  return `<div class="ec-top" data-act="tab" data-t="race" role="button"><div class="ec-place">${pl?`<b>${pl}<small>-е</small></b><span>${esc(serName84(c.ser,s.y))}</span>`:`<b>${Math.round(X.rate||0)}</b><span>оценка пилота</span>`}</div><div class="ec-pts"><b>${X.wins}</b> ${plural(X.wins,'победа','победы','побед')} · ${X.pods} ${plural(X.pods,'подиум','подиума','подиумов')}${pl?'':` · оценка ${Math.round(X.rate||0)}`}</div></div>
    <button class="ec-row goal" data-act="tab" data-t="${c||I?'race':'plant'}"><i>${I?'🏥':'🏁'}</i><span>${I?`Лечение ${miDateTill(I.until)}`:up?`Ближайшая гонка: «${esc(up.name)}» ${whenTxt(up,s)}`:c?'Сезон окончен — жмите «Следующий месяц»':'Команды нет: посмотрите договоры'}</span></button>`;};}
// рейтинг: с какого года ведётся
{const f0=vRxRank;vRxRank=function(s){const h=f0.apply(this,arguments);return s.racer.start&&s.racer.start.y>1930?h.replace('Все гонки с 1895 года по версии прессы',`Большие гонки с ${s.racer.start.y-15} года по версии прессы`):h;};}
{const f0=racerFinal;racerFinal=function(s,show){const X=s.racer,n0=s.pending.length,r=f0.apply(this,arguments);try{const L=X.seas||[];if(L.length){const ev=s.pending.find(e=>e.kicker==='Итоги'&&!e.f84);if(ev){ev.f84=1;const T=L.filter(e=>e.pl===1),b=L.filter(e=>e.pl).sort((p,q)=>(SR84[q.ser].lv-SR84[p.ser].lv)||p.pl-q.pl)[0];
  ev.text=`${T.length?`Титулы: ${T.map(e=>`${serName84(e.ser,e.y)} ${e.y}`).join(', ')}.`:'Чемпионских титулов нет.'}${b?` Лучший сезон — ${b.y}: ${serName84(b.ser,b.y)}, ${b.n}, ${b.pl}-е место.`:''}\n${ev.text}`;}}}catch(e){errQuiet(e);}void n0;return r;};}
// пустой кабинет трофеев гонщику ни к чему: автосалоны и чужие кубки — не его список
{const f0=trophyCabinetCard;trophyCabinetCard=function(s){return on84(s)&&!(s.trophies||[]).length?'':f0.apply(this,arguments);};}
