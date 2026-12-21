/* ================= 0.61, шаг 5 (ТЗ, раздел 3): «ИМПЕРИЯ» — ОДНА ТАБЛИЦА, ПОБЕДА, ДОСТИЖЕНИЯ =================
   Слово автора: «Самый слабый раздел. Я вообще не понимаю, чего мы тут делаем».
   3.1 — вместо «Наследия» и «Господства» одна таблица «Где вы сейчас»: шесть категорий, в каждой — доля мира (нужно 50 %),
         доля рекорда эпохи (нужно 100 %) и очки наследия; нажатие на строку раскрывает, откуда числа.
   3.3 — у каждого числа единица. 3.4 — достижение приходит с медалью и попадает в газету. 3.5 — экран победы. */
const NOW_ICON={scale:'🏭',market:'💰',sport:'🏁',innov:'💡',capital:'🏦',brand:'⭐'};
function nowShort(v){const a=Math.abs(v),f=(x,d)=>x.toFixed(d).replace('.',',');return a>=1e9?f(v/1e9,a>=1e10?0:1)+' млрд':a>=1e6?f(v/1e6,a>=1e7?0:1)+' млн':a>=1e4?Math.round(v/1e3)+' тыс.':fmtN(Math.round(v));}
function nowFmt(k,v){const n=Math.round(v);return k==='market'||k==='capital'?moneyC(v):k==='scale'?nowShort(v)+' л. с.':k==='brand'?nowShort(v)+' клиентов':k==='sport'?fmtN(n)+' '+pluralT(n,'очко','очка','очков'):fmtN(n)+' '+pluralT(n,'первенство','первенства','первенств');}
const nowPct=x=>{const p=Math.round(x*1000)/10;return (p<10&&p>0?p.toFixed(1).replace('.',','):String(Math.round(p)))+' %';};
// чего не хватает в категории — одной строкой
function nowNeed(q){if(q.ok)return '✓ категория ваша';if(!q.ripe)return 'мир ещё мал';
  if(q.domOk&&q.hist&&!q.histOk)return 'доля есть · осталось побить рекорд';if(!q.domOk&&q.hist&&q.histOk)return q.share>=DOM_SHARE?'рекорд побит · лидер впереди':'рекорд побит · осталась доля';return '';}
// откуда очки наследия — по каждой категории (отзыв: «у новой марки сразу 7 баллов — откуда?»)
function legacyWhy(s,L){const o=L.inp||{},r=Math.round,pk=o.hpPeak!=null?o.hpPeak:(o.peak||0)*LEG_HP,cm=o.hpCum!=null?o.hpCum:(o.cum||0)*LEG_HP;
  const a=0.5*450*Math.log10(1+pk/LEG_HP/1000)/Math.log10(2001),b=0.5*450*Math.log10(1+cm/LEG_HP/10000)/Math.log10(2101),age=r(o.age||0),bon=s.legBonus?Math.max(0,r(L.brand-Math.min(100,(o.rep||0)*L.mat)-Math.min(40,o.legend||0)-Math.min(20,4*(o.kingClass||0)))):0;
  return {
    scale:`лучший год — ${nowShort(pk)} л. с. (${r(a)}) и всё выпущенное с первого дня — ${nowShort(cm)} л. с. (${r(b)}). Шкала сжата: каждые десять раз больше — около +70 очков; 225 + 225 — это Ford двадцатых годов.`,
    market:`доля дома, сложенная по годам, — ${(o.shareYrs||0).toFixed(1).replace('.',',')} (двенадцать лет со всем рынком — 230 очков) и страны за границей с долей от 5 % — ${Math.min(4,o.abroad||0)} (по 5 очков).`,
    innov:`первенства, пошедшие в серию, — ${o.firsts||0} (по 25 очков, считаются пять), технологии завода — ${o.techs||0} (по 3) и титулы «Король технологий» — ${o.kingTech||0} (по 6). Потолок — 150.`,
    sport:`победы марки (большая гонка — 6, обычная — 2) и титулы (25), не больше 20 очков за сезон. Потолок — 150.`,
    capital:`стоимость компании — ${moneyC(o.val||0)}. Шкала сжата: $1 млн — 17 очков, $100 млн — 111, $4 млрд — 200.`,
    brand:`репутация ${r(o.rep||0)} × зрелость марки ${r((L.mat||0)*100)} % (марке ${age} ${plural(age,'год','года','лет')}, полная зрелость — двадцать) = ${r(Math.min(100,(o.rep||0)*(L.mat||0)))}; легендарные модели — +${Math.min(40,o.legend||0)}; «короли» классов — +${Math.min(20,4*(o.kingClass||0))}${bon?`; выиграно в пари — +${bon}`:''}.`};}
function nowCard(s){const t=legacyTable(s),me=t.me,T=(()=>{try{return domTable(s);}catch(e){console.warn('dom',e);return null;}})(),E=T?histEra(s):null,why=legacyWhy(s,me);
  const held=T?domHeld(T):[],open=s.ui&&s.ui.now,need=Math.round(DOM_SHARE*100);
  const prog=k=>T?Math.min(T[k].share/DOM_SHARE,T[k].hist&&T[k].hist.v>0?T[k].mine/T[k].hist.v:1):0,near=T?DOM_K.filter(k=>!held.includes(k)).sort((a,b)=>prog(b)-prog(a))[0]:null;
  const mini=(x,ok)=>`<i class="now-m${ok?' ok':''}"><b style="width:${Math.round(clamp(x,0,1)*100)}%"></b></i>`;
  const rows=DOM_K.map(k=>{const q=T&&T[k],o=open===k,pts=Math.round(me[k]);
    const sh=q?`<span class="now-v${q.domOk?' good':''}">${nowPct(q.share)}${mini(q.share/DOM_SHARE,q.domOk)}</span>`:'<span class="now-v muted">—</span>';
    const rc=q&&q.hist?`<span class="now-v${q.histOk?' good':''}">${q.histPct>=10?'×'+Math.round(q.histPct):nowPct(q.histPct||0)}${mini(q.histPct||0,q.histOk)}</span>`:'<span class="now-v muted">—</span>';
    let det='';if(o){const span=q&&q.flow?(q.win?'за последние десять лет':'с первого дня партии'):'сегодня';
      det=`<div class="now-d small">${q?`<p><b>Доля мира ${span}.</b> Вы — ${nowFmt(k,q.mineW)}, весь мир — ${nowFmt(k,q.worldW)}: ${nowPct(q.share)}. Нужно не меньше ${need} % и больше любого соперника.${q.lead?` Сильнейший соперник — ${esc(q.lead.n)}${q.lead.bot?' (живой соперник)':' (марка истории)'}: ${nowPct(q.leadShare)}.`:''}${q.ripe?'':` Пока мир мал — весь меньше ${nowFmt(k,DOM_FLOOR[k])} — категория не засчитывается.`}</p>
        ${q.hist?`<p><b>Рекорд эпохи ${E.y0}–${E.y1}</b> — ${esc(q.hist.n)}: ${nowFmt(k,q.hist.v)} — лучший итог ${typeof concernNote==='function'&&concernNote(q.hist.n)?'концерна':'марки'} настоящей истории за все эти годы${typeof concernNote==='function'&&concernNote(q.hist.n)?' ('+concernNote(q.hist.n)+')':''}. У вас ${q.flow?'с первого дня ':''}— ${nowFmt(k,q.mine)}${q.histOk?': рекорд побит.':` (${nowPct(q.histPct||0)} рекорда) — нужно больше.`}${k==='innov'?' <button class="linkbtn small" data-act="innovTable">изобретения марок ›</button>':''}</p>`:''}
        <p class="muted">Что считается: ${DOM_HOW[k]}.</p>`:''}
        <p><b>Очки наследия — ${pts}.</b> Складываются так: ${why[k]}</p></div>`;}
    return `<button class="now-r${q&&q.ok?' won':''}${o?' open':''}" data-act="nowRow" data-k="${k}" aria-expanded="${o?'true':'false'}"><span class="now-n">${NOW_ICON[k]} ${DOM_N[k]}<small>${q?nowNeed(q):''}</small></span>${sh}${rc}<span class="now-v now-p">${pts}</span></button>${det}`;}).join('');
  const a=t.place>1?t.rows[t.place-2]:null,pill=s.dom?`победа: ${domNames(s.dom.ks||[s.dom.k])} · ${s.dom.y}`:`${held.length} из ${DOM_NEED}`,era=E?`${E.y0}–${E.y1}`:`1895–${END_Y}`;
  return `<section class="card now-card" id="sec-dom"><div class="row"><h2>Где вы сейчас</h2><span class="pill ${s.dom?'good':held.length?'warn':'muted'}">${pill}</span></div>
    <p class="small" style="margin-top:4px">Цель игры — превзойти настоящую историю в <b>двух категориях из шести</b>. В каждой нужно сразу два условия: не меньше ${need} % мира за последние десять лет и итог больше рекорда эпохи ${era}.${T&&!T.scale.win?' Пока мировому счёту меньше десяти лет, доля считается с первого дня.':''}${T?(held.length?` Уже ваши: ${domNames(held)}.`:'')+(near&&!s.dom?` Ближе всего — ${DOM_N[near].toLowerCase()}.`:''):' Мировой счёт начнётся с первого хода.'}</p>
    <div class="now-t"><div class="now-h"><span>Категория</span><span>Доля мира<small>нужно ${need} %</small></span><span>К рекорду<small>нужно 100 %</small></span><span>Очки<small>наследия</small></span></div>${rows}
      <div class="now-f"><span>Итого</span><span>${held.length} из ${DOM_NEED} ${plural(DOM_NEED,'категории','категорий','категорий')}</span><span class="now-v now-p">${fmtN(Math.round(me.total))}</span></div></div>
    <p class="small muted" style="margin-top:6px">Нажмите на строку — откуда числа. Очки наследия — общий счёт: по нему ваше место среди марок истории — <b>${t.place}-е из ${t.rows.length}</b>${a?` (впереди — ${esc(a.n)}, до неё ${fmtN(Math.max(1,Math.ceil(a.L.total-me.total)))} ${pluralT(Math.max(1,Math.ceil(a.L.total-me.total)),'очко','очка','очков')})`:''}.</p>
    ${s.domLost?`<p class="small bad" style="margin-top:6px">${esc(s.domLost.n)} держит господство: ${domNames(s.domLost.ks||[s.domLost.k])} (${MONTHS[s.domLost.m]} ${s.domLost.y}).</p>`:''}</section>`;}
function nowToggle(s,k){s.ui=s.ui||{};s.ui.now=s.ui.now===k?null:k;return s.ui.now;}
// место среди марок истории — ниже и свёрнуто: статистика, а не действие
function placeCard(s){const t=legacyTable(s),me=t.me,o=isOpen('legplace',false),a=t.place>1?t.rows[t.place-2]:null,air=typeof airOnly==='function'&&airOnly(s);
  const near=t.rows.slice(Math.max(0,t.place-3),t.place+2).map(r=>`<tr class="${r.you?'you':''}"><td>${t.rows.indexOf(r)+1}.</td><td>${esc(r.n)}</td><td class="n">${fmtN(Math.round(r.L.total))} очк.</td></tr>`).join('');
  const firsts=Object.values(s.firsts||{}).map(f=>`<li class="good"><time>${f.y}</time><p>${esc(f.name)} — раньше, чем ${esc(f.who)} (${f.hy})</p></li>`).join('');
  const body=`<p class="small muted" style="margin-top:4px">${air?'Вашу фирму сравнивают с настоящими авиастроителями — Farman, Blériot / SPAD, Fokker, Junkers, Sopwith, Curtiss, Boeing':'Вашу компанию сравнивают с настоящими — Ford, General Motors, FIAT, Citroën, Volkswagen, Toyota и другими'}: у каждой марки взят её лучший итог за всю эпоху, 1895–${END_Y}. Превзошли раньше — тем лучше. Очки — те же шесть категорий, что в таблице выше; имя марки зреет лет двадцать (сейчас ${Math.round((me.mat||1)*100)} %).</p>
    <table class="pl" style="margin-top:10px">${near}</table><button class="btn block" style="margin-top:10px" data-act="legacyInfo">Все марки и как считаются очки</button>${motoEmpireRow(s)}
    ${humanLegacyHTML(s)}
    ${firsts?`<div class="label" style="margin-top:12px">Первенства</div><ul class="log">${firsts}</ul>`:'<p class="small muted" style="margin-top:10px">Первенств пока нет. Внедрите технологию или деталь раньше, чем это случилось в истории, — прокачайте КБ.</p>'}`;
  return `<section id="sec-legacy" class="card${o?'':' folded'}"><button class="card-h" data-act="fold" data-k="legplace" data-def="0" aria-expanded="${o}"><span class="ch"><h2>Место в истории</h2><span class="pill warn">${t.place}-е из ${t.rows.length}</span></span><i>${o?'▴':'▾'}</i></button>${o?body:`<p class="small muted card-sum">${fmtN(Math.round(me.total))} ${pluralT(Math.round(me.total),'очко','очка','очков')} наследия${a?` · впереди — ${esc(a.n)}: ${fmtN(Math.round(a.L.total))}`:' · вы первые'}</p>`}</section>`;}

/* ---------- 3.5: экран победы — крупно категории, по которым победили, со своим кубком и рассказом; остальные — ниже ---------- */
function domScreenHTML(s){const T=domTable(s),t=legacyTable(s),ks=s.dom?(s.dom.ks||[s.dom.k]):(s.domLost?(s.domLost.ks||[s.domLost.k]):[]),win=!!s.dom,E=histEra(s);
  const cup=k=>{try{return awardSVG({kind:'cup',name:DOM_N[k],c:s.country,id:'dom'+k,y:s.dom?s.dom.y:s.y},{});}catch(_){return `<span style="font-size:48px">${NOW_ICON[k]}</span>`;}};
  const rest=T?DOM_K.filter(k=>!(win&&ks.includes(k))).map(k=>{const q=T[k];return `<div class="ds-r"><span>${NOW_ICON[k]} ${DOM_N[k]}${q.ok?' ✓':''}<small>${q.lead?`сильнейший соперник — ${esc(q.lead.n)}: ${nowPct(q.leadShare)} мира`:'соперников нет'}${q.hist?` · рекорд эпохи — ${esc(q.hist.n)}: ${nowFmt(k,q.hist.v)}`:''}</small></span><b class="num">${nowPct(q.share)}<small>мира · нужно ${Math.round(DOM_SHARE*100)} %</small></b></div>`;}).join(''):'';
  if(!win)return `<div class="dom-screen">${s.domLost?`<h2>${esc(s.domLost.n)} господствует</h2><p class="small">${ks.map(k=>DOM_N[k]).join(', ')} · ${MONTHS[s.domLost.m]} ${s.domLost.y}. Соперник выполнил оба условия в двух категориях раньше вас — партия продолжается, первенство можно отбить.</p>`:'<h2>Господство</h2>'}
    <div class="ds-rest">${rest}</div><p class="small muted" style="margin-top:8px">Место в истории: ${t.place}-е из ${t.rows.length} · ${fmtN(Math.round(t.me.total))} ${pluralT(Math.round(t.me.total),'очко','очка','очков')} наследия.</p>
    <div class="row" style="margin-top:12px;gap:8px"><button class="btn primary" data-act="close">Играть дальше</button><button class="btn" data-act="final">Сравнить с историей</button></div></div>`;
  const won=ks.map(k=>{const q=T[k];return `<div class="ds-won"><div class="ds-cup">${cup(k)}</div><div class="ds-txt"><h3>${NOW_ICON[k]} ${DOM_N[k]}</h3><div class="ds-big">${nowPct(q.share)} <small>мира${q.flow?' за десять лет':''}</small></div>
      <p class="small">${esc(DOM_STORY[k](s,q))}</p>${q.hist?`<p class="small good">Рекорд эпохи ${E.y0}–${E.y1} побит: ${esc(q.hist.n)} — ${nowFmt(k,q.hist.v)}, у вас — ${nowFmt(k,q.mine).replace(/\.$/,'')}.</p>`:''}</div></div>`;}).join('');
  return `<div class="dom-screen win"><div class="ds-top"><span class="label">${MONTHS[s.dom.m]} ${s.dom.y} · «${esc(s.company)}»</span><h2>Победа: ${domNames(ks)}</h2><p class="small">Вы превзошли настоящую историю в двух категориях из шести — половина мира и рекорд эпохи в каждой.</p></div>
    ${won}<div class="label" style="margin-top:14px">Остальные категории</div><div class="ds-rest">${rest}</div>
    <p class="small muted" style="margin-top:8px">Место в истории: ${t.place}-е из ${t.rows.length} · ${fmtN(Math.round(t.me.total))} ${pluralT(Math.round(t.me.total),'очко','очка','очков')} наследия (за победу — +100). Партия продолжается: можно взять и остальные категории.</p>
    <div class="row" style="margin-top:12px;gap:8px"><button class="btn primary" data-act="close">Играть дальше</button><button class="btn" data-act="final">Сравнить с историей</button></div></div>`;}

/* ---------- 3.4: достижение — не молча: медаль на экране в тот же ход и заметка в ближайшей газете ---------- */
let ACH_POP=[],ACH_T=0;
function achNote(s,a){s.achNew=s.achNew||[];s.achNew.push({id:a.id,n:a.name,d:a.desc});if(s.achNew.length>6)s.achNew.shift();ACH_POP.push(a);}
function achMedal(a,s){try{return awardSVG({kind:'medal',name:a.name,c:s.country,id:'ach'+a.id,y:s.y},{});}catch(_){return '<span style="font-size:44px">🏅</span>';}}
function achPopShow(){if(!ACH_POP.length||typeof document==='undefined'||!G)return;const L=ACH_POP.splice(0,3);ACH_POP=[];let el=document.getElementById('achPop');
  if(!el){el=document.createElement('div');el.id='achPop';el.className='ach-pop';el.setAttribute('role','status');document.body.appendChild(el);}
  el.innerHTML=`<button class="ach-in" data-act="achOpen"><span class="ach-medal">${achMedal(L[0],G)}</span><span class="ach-tx"><small>Достижение${L.length>1?' · ещё '+(L.length-1):''}</small><b>${esc(L[0].name)}</b><i>${esc(L[0].desc)}${L.length>1?' · '+L.slice(1).map(a=>esc(a.name)).join(', '):''}</i><u>Медаль — в витрине трофеев ›</u></span></button>`;
  el.hidden=false;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');try{auSfx('cheer',0.6);}catch(_){errQuiet(_);}clearTimeout(ACH_T);ACH_T=setTimeout(achPopHide,typeof auto!=='undefined'&&auto?1800:6000);}
function achPopHide(){const el=typeof document!=='undefined'&&document.getElementById('achPop');if(el){el.classList.remove('show');el.hidden=true;}}
// заметка в газете: достижения, заработанные после прошлого номера
function achPaperHTML(o,s){const L=o.achs||[];if(!L.length)return '';
  return `<div class="p-ach"><b>Достижения «${esc(s.company)}»</b>${L.map(a=>`<p>🏅 <i>${esc(a.n)}</i> — ${esc((a.d||'').charAt(0).toLowerCase()+(a.d||'').slice(1))}. Медаль заняла место в витрине фирмы.</p>`).join('')}</div>`;}

/* ---------- 3.6: доска вызовов — совет помощника, когда соперника можно вызвать ---------- */
function boardTip(s){if(!s||s.over||s.chal||typeof chalOffers!=='function')return null;let O=[];try{O=chalOffers(s);}catch(_){return null;}if(!O.length)return null;
  const now=mi(s),u=s.ui=s.ui||{};if(u.bt0==null||now-u.bt0>=12)u.bt0=now;return now-u.bt0<3?O[0]:null;}

/* ---------- 3.3: титулы года — у каждого числа единица, у «Короля технологий» вместо чужого имени — порог ---------- */
function titleVal(r,v,them){if(r.k==='tech')return (them?'нужно ':'')+'+'+Math.round(v)+' %';if(r.k==='race')return v+' '+plural(v,'победа','победы','побед');if(r.k==='dch')return fmtPts('gp',v)+' очк.';return fmtN(v)+' маш.';}
