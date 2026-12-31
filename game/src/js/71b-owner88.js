/* ================= 0.88 (88.7): ГОНЩИК ПРОДОЛЖАЕТ РАСТИ, СТАВ ВЛАДЕЛЬЦЕМ =================
   Слово автора: «Персонаж-гонщик должен продолжить развиваться и когда стал пилотом» — когда он во главе своей фирмы и сам садится за руль.
   Было: вся учёба — в racerResults и racerStep, в режиме фирмы их нет; по партии автора семь своих гонок за два года прошли мимо счёта.
   Стало: после своей гонки (drvId 'me') — те же learn84, оценка пилота и счёт по видам; каждый месяц — atMonth84 (навык ржавеет, годы идут).
   Не прибавляем второй раз то, что фирма уже начисляет: славу за победу (70e), призовые (касса фирмы), трофеи и «Гонщика года» (dchFinish). */
function ownX88(s){return s&&s.mode!=='racer'&&s.racer&&s.racer.founded&&s.racer.name?s.racer:null;}
// чем живёт владелец: у мотофирмы — мотоцикл, у авиафирмы — штурвал, иначе — машина
function ownDisc88(s){const k=((ownX88(s)||{}).own87||{}).kind;return k==='moto'?'moto':'car';}
/* ---------- имя: везде — имя гонщика, а не «Гонщик-основатель» ---------- */
const OWN_NM88='Гонщик-основатель';
Object.defineProperty(PIONEERS.r_custom,'name',{configurable:true,enumerable:true,get(){const s=typeof G!=='undefined'&&G;return s&&s.pioneer==='r_custom'&&s.racer&&s.racer.name||OWN_NM88;}});
/* ---------- чего ждали от этой машины: мерка фирмы (mgrPerf), а не прежней личной машины ---------- */
function ownPw88(s,rc,me){const X=s.racer,e={drv:'me',prep:me.prep==null?1:me.prep},k0=pioSk(s)+kitAdd(s,'sk'),k1=sk84(X.rate)+kitAdd(s,'sk');return mgrPerf(s,rc,e,me.md)*(.8+.4*(k1-.5))/(.8+.4*(k0-.5));}
{const f0=expectP84;expectP84=function(s,rc,res,me){if(!ownX88(s))return f0.apply(this,arguments);let L=[],v=0;const mo=!!(me&&me.cls==='moto');try{v=me&&me.md?ownPw88(s,rc,me):0;L=raceField(rc,s,1,['me']).filter(e=>(e.cls==='moto')===mo).map(e=>e.priv||mo?privPerf(e,rc):e.pw||1);}catch(e){errQuiet(e);}
  if(!L.length||!(v>0))return .5;return L.reduce((a,z)=>a+1/(1+Math.exp((z-v)/.05)),0)/L.length;};}
/* ---------- умение за рулём: по виду техники ---------- */
{const f0=pioSk;pioSk=function(s){const X=ownX88(s);if(!X)return f0.apply(this,arguments);try{const o=dGet87(s,ownDisc88(s));return (o.at?ATTR81_K.reduce((q,k)=>q+o.at[k],0)/900:o.sk)||f0.apply(this,arguments);}catch(e){errQuiet(e);return f0.apply(this,arguments);}};}
{const f0=carAttr81;carAttr81=function(c){const s=typeof G!=='undefined'&&G;if(c&&c.drvId==='me'&&c.at81===undefined&&ownX88(s))try{const o=dGet87(s,c.cls==='moto'?'moto':'car');if(o.at){const a=Object.assign({},o.at),m=ATTR81_K.reduce((q,k)=>q+a[k],0)/9;a.avg=m;a.ovr=Math.round(m);return a;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
/* ---------- после своей гонки ---------- */
// res — протокол своего зачёта (машины или мотоциклы); возвращает строки «Для гонщика»
function ownRace88(s,rc,res,me,mode){const X=ownX88(s),moto=me.cls==='moto'||me.moto85,d=moto?'moto':'car',S=dStat87(s,d),pos=me.dnf?0:me.pos,lines=[];
  withD87(s,d,()=>{atSync84(X);const sk0=X.sk;X.E84=null;const R0=rateOld84(s,rc,res,me,pos);
    if(R0){const ex=Math.max(1,Math.round((1-R0.E)*R0.n)+1);lines.push(`Для этой машины ждали ${ex}-е место. Оценка пилота: ${Math.round(R0.r0)} → ${Math.round(X.rate)}.`);}
    learn84(s,rc,res,me,pos,mode==='drive'&&me.player?'drive':'sim').forEach(t=>lines.push(t));
    if(Math.round(sk0*100)!==Math.round(X.sk*100))lines.push(`Мастерство: ${Math.round(sk0*100)} → ${Math.round(X.sk*100)}.`);});
  X.raced=mi(s);X.starts=(X.starts||0)+1;S.st++;if(pos===1){X.wins=(X.wins||0)+1;S.w++;if(rc.major)S.mj++;}if(pos&&pos<=3){X.pods=(X.pods||0)+1;S.pd++;}
  lines.push(`Счёт гонщика: ${X.starts} ${plural(X.starts,'старт','старта','стартов')}, ${X.wins} ${plural(X.wins,'победа','победы','побед')}, ${X.pods} ${plural(X.pods,'подиум','подиума','подиумов')}.`);return lines;}
{const f0=raceResults;raceResults=function(rc,res,mode,info){const s=G,X=ownX88(s),ok=X&&rc&&!rc.match&&!rc.dx&&!rc.rec&&Array.isArray(res),me=ok&&res.find(r=>r&&r.you&&r.drvId==='me'),had=me&&s.raceDone[rc.key]!==undefined,fame=X&&X.fame||0,inj0=X&&injOf(s,'me');
  const r=f0.apply(this,arguments);if(!me||had||G!==s||s.raceDone[rc.key]===undefined)return r;/* промежуточный участок ралли — ещё не итог */
  try{const mo=me.cls==='moto',L=ownRace88(s,rc,res.filter(o=>(o.cls==='moto')===mo),me,mode),I=injOf(s,'me');if(Math.round(fame)!==Math.round(X.fame))L.unshift(`Слава: ${Math.round(fame)} → ${Math.round(X.fame)}.`);
    if(I&&!inj0){X.injN=(X.injN||0)+1;L.push(`Травма: ${I.txt}. Лечение ${miDateTill(I.until)}: за руль нельзя, фирма работает.`);}
    try{award87(s);}catch(e){errQuiet(e);}if(lastRace&&lastRace.rc===rc){lastRace.own88=L;ownPut88();}if(!(info&&info.quiet))save();}catch(e){console.warn('owner88',e);}return r;};}
function ownHTML88(){const L=lastRace&&lastRace.own88;return L&&L.length?`<div id="own88"><div class="label" style="margin-top:12px">Для гонщика</div>${L.map(t=>`<p class="small" style="margin-top:4px">${esc(t)}</p>`).join('')}<p class="small muted" style="margin-top:4px">Призовые идут в кассу фирмы.</p></div>`:'';}
function ownPut88(){try{if(typeof sb==='undefined'||!sb||!sb.querySelectorAll||document.getElementById('own88'))return;const h=ownHTML88(),T=h&&sb.querySelectorAll('table.pl.res'),t=T&&T.length&&T[T.length-1];if(!t)return;const n=t.nextElementSibling;(n&&n.tagName==='P'?n:t).insertAdjacentHTML('afterend',h);}catch(e){errQuiet(e);}}
{const f0=openRaceResult;openRaceResult=function(){const r=f0.apply(this,arguments);if(lastRace&&lastRace.own88)ownPut88();return r;};}
/* ---------- месяц: без гонок навык ржавеет, годы идут ---------- */
{const f0=step;step=function(){const s=G,X=!arguments.length&&ownX88(s),t0=X&&mi(s),r=f0.apply(this,arguments);try{if(X&&G===s&&!s.over&&mi(s)!==t0)atMonth84(s);}catch(e){errQuiet(e);}return r;};}
/* ---------- владелец авиафирмы за штурвалом ---------- */
function ownFlies88(s){const X=ownX88(s);return !!X&&((X.own87||{}).kind==='air'||X.disc==='air'||!!(X.dr87&&X.dr87.air&&X.dr87.air.st));}
function ownAir88(s){return s.racer.disc==='air'?{rate:s.racer.rate||0,sk:s.racer.sk||.6}:dGet87(s,'air');}
{const f0=airHeroSk;airHeroSk=function(s){return ownFlies88(s)?.58+(ownAir88(s).rate||0)/100*.36:f0.apply(this,arguments);};}
{const f0=airHeroFlies;airHeroFlies=function(s){return ownFlies88(s)?!injOf(s,'me')&&!(s.air&&s.air.heroHurt>mi(s)):f0.apply(this,arguments);};}
{const f0=airEvApply;airEvApply=function(s,ev,res){const X=res&&res.pil==='hero'&&ownFlies88(s)?ownX88(s):null,r=f0.apply(this,arguments);if(!X)return r;
  try{const S=dStat87(s,'air'),won=res.place===1,pod=res.place>=1&&res.place<=3&&!res.dnf&&!res.fail,o=ownAir88(s),r0=o.rate||0;let E=.4;try{const h=X.rate,t=X.team;X.rate=r0;X.team=null;E=exp85(s,ev,.5);X.rate=h;X.team=t;}catch(e){errQuiet(e);}
    const rate=clamp(r0+clamp(15*(sc85(res)-E),-4,10)*(1-r0/160)+(won?1.6:0),0,100),sk=clamp((o.sk||.62)+(Math.max(X.pk||.9,.9)-(o.sk||.62))*.05,.5,.96);
    if(X.disc==='air'){X.rate=rate;X.sk=sk;}else(X.ds87=X.ds87||{}).air={rate,sk,at:null,y:s.y+s.m/12};
    X.aev=X.aev||{};X.aev[ev.key]={place:res.place||0,txt:res.txt,y:s.y,m:s.m,fail:res.dnf||res.fail?1:0};X.starts++;S.st++;if(won){X.wins++;S.w++;S.mj++;X.fame=clamp((X.fame||0)+(ev.prize>20000?5:3),0,100);}if(pod){X.pods++;S.pd++;}
    let t=`${X.name}: полёт в счёт гонщика. Оценка лётчика: ${Math.round(r0)} → ${Math.round(rate)}.`;if(/авария/.test(res.dnf||'')||res.kind==='crash'){const mo=1+Math.floor(Math.random()*3),txt=pick(INJ_TXT[2]);s.inj=s.inj||{};s.inj.me={until:mi(s)+mo,sev:2,txt,race:ev.name};X.injN=(X.injN||0)+1;t+=` Травма: ${txt}. Лечение ${miDateTill(mi(s)+mo)}.`;}
    addLog(t,won?'good':'');award87(s);}catch(e){console.warn('ownair88',e);}return r;};}
/* ---------- партии, где владелец уже ездил сам: счёт — по журналу гонок, один раз ---------- */
function ownMine88(s,r){const n=r&&r.drv;return !!r&&!r.rx&&!('works' in r)&&r.y>=s.racer.founded.y&&(n===s.racer.name||n===OWN_NM88||/^Вы(,|$)/.test(n||''));}
function ownFix88(s){const X=ownX88(s);if(!X||X.own88)return;X.own88=1;
  const L=(s.raceLog||[]).filter(r=>ownMine88(s,r)),had=!!X.dr87;let st=0,w=0,pd=0,T=X.raced;const g0=G;
  if(!had){X.dr87={};const c=(s.raceLog||[]).filter(r=>r.rx&&r.place===1&&r.major).length;X.dr87[X.disc||'car']={st:X.starts||0,w:X.wins||0,pd:X.pods||0,mj:c};}
  L.forEach(r=>{const d=r.cls==='moto'?'moto':'car',S=X.dr87[d]=X.dr87[d]||{st:0,w:0,pd:0,mj:0};st++;S.st++;if(r.place===1){w++;S.w++;if(r.major)S.mj++;}if(r.place>=1&&r.place<=3){pd++;S.pd++;}const rc=RACES.find(q=>q.key===r.key),t=(r.y-1895)*12+(rc?rc.m:6);if(!(T>=t))T=t;});
  X.starts=(X.starts||0)+st;X.wins=(X.wins||0)+w;X.pods=(X.pods||0)+pd;if(T!=null)X.raced=Math.min(T,mi(s));void g0;
  // имя «Гонщик-основатель» в газетах, трофеях и журнале — ошибка записи, а не история
  if(s.pioneer==='r_custom'){const seen=new Set(),fix=o=>{if(!o||typeof o!=='object'||seen.has(o))return;seen.add(o);for(const k in o){const v=o[k];if(typeof v==='string'){if(v.includes(OWN_NM88))o[k]=v.split(OWN_NM88).join(X.name);}else fix(v);}};fix(s);}
  if(st)(s.log=s.log||[]).push({d:dstr(s),text:`Гонки за рулём своих машин теперь идут в счёт гонщика: стартов — ${X.starts}, побед — ${X.wins}, подиумов — ${X.pods}.`,kind:'good'});}
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{ownFix88(s);}catch(e){console.warn('ownfix88',e);}return s;};}
{const f0=racerFound;racerFound=function(){const r=f0.apply(this,arguments);if(r&&G&&G.racer)G.racer.own88=1;return r;};}
{const f0=bizFound87;bizFound87=function(){const r=f0.apply(this,arguments);if(r&&G&&G.racer){G.racer.own88=1;const X=G.racer;if(X.raced==null)X.raced=mi(G);}return r;};}
/* ---------- страница гонщика в режиме фирмы ---------- */
function ownStatRow88(s){const X=s.racer,D=X.dr87||{};return ['car','moto','air'].filter(d=>D[d]&&D[d].st||d===ownDisc88(s)&&(X.own87||{}).kind!=='air').map(d=>{const S=D[d]||{st:0,w:0,pd:0};return `<tr><td>${DN87[d][0]}</td><td class="n">${S.st}</td><td class="n">${S.w}</td><td class="n">${S.pd}</td><td class="n">${Math.round(dGet87(s,d).rate||0)}</td></tr>`;}).join('');}
function ownLic88(s){const X=s.racer,y0=(X.start||{}).y||X.founded.y,nm=X.name,e=lic81Era({from:y0,to:s.y}),ru={uk:'Великобритания'}[X.nat]||(COUNTRIES[X.nat]||{}).name||'';
  const W=(s.raceLog||[]).filter(r=>r.place===1&&(r.rx||'works' in r||ownMine88(s,r)||r.drv===nm)),M={};W.forEach(r=>{(M[r.name]=M[r.name]||[]).push(r.y);});const top=Object.entries(M).sort((a,b)=>b[1].length-a[1].length||a[1][0]-b[1][0]).slice(0,4).map(([n,Y])=>`${esc(n)}${Y.length>1?` ×${Y.length}`:''} ${Y.length>2?Y[0]+'–'+Y[Y.length-1]:Y.join(', ')}`).join(' · ');
  return `<div class="lic81 ${e}"><div class="lic81-t">${esc(`${s.y<1950?'Лицензия гонщика':'Лицензия пилота'}${ru?' · '+ru:''}`)}</div><div class="lic81-row"><div class="lic81-mono"><span>${esc(nm.length<4?nm:lic81Ini({n:nm})==='.'?nm.slice(0,2):lic81Ini({n:nm}))}</span></div>
    <div class="lic81-side">${lic81Flag(X.nat,s.y)}<div class="lic81-k">в гонках</div><div class="lic81-y">${y0}–${s.y}</div><div class="lic81-k">фирма</div><div class="lic81-m">${esc(s.company)}</div></div></div><div class="lic81-n">${esc(nm)}</div>${W.length?`<div class="lic81-k" style="margin-top:8px">победы — ${X.wins}</div><div class="lic81-w">${top}</div>`:''}</div>`;}
function ownSheet88(from){const s=G,X=ownX88(s);if(!X)return;const I=injOf(s,'me'),a=age84(s),back=from&&typeof RS!=='undefined'&&RS&&RS.entries,T=(s.titles||[]).filter(t=>t.id==='dch'&&String(t.name).endsWith(': '+X.name)||/^d87/.test(t.id||'')),P=PIONEERS[s.pioneer]||{};let at='';if((X.own87||{}).kind!=='air')try{at=withD87(s,ownDisc88(s),()=>attrCard84(s));}catch(e){errQuiet(e);}
  openSheet(`<div class="row"><h2>${esc(X.name)}</h2>${RX_CLOSE}</div><p class="small muted" style="margin-top:4px">Глава «${esc(s.company)}». Возраст — ${a} ${plural(a,'год','года','лет')}. Слава — ${Math.round(X.fame||0)} из 100.</p>
    ${I?`<p class="small warn" style="margin-top:8px">🏥 ${esc(I.txt[0].toUpperCase()+I.txt.slice(1))}. Лечение ${miDateTill(I.until)}: за руль нельзя.</p>`:''}
    <div style="margin-top:12px">${ownLic88(s)}</div>${at}
    <section class="card"><h2>Послужной список</h2><table class="pl" style="margin-top:6px"><tr><th>Вид</th><th class="n">Старты</th><th class="n">Победы</th><th class="n">Подиумы</th><th class="n">Оценка</th></tr>${ownStatRow88(s)}</table>${T.length?`<ul class="log" style="margin-top:8px">${T.map(t=>`<li class="good"><time>${t.y}</time><p>${esc(t.name)}</p></li>`).join('')}</ul>`:''}
    <p class="small muted" style="margin-top:8px">За руль своих машин садитесь в заявке на гонку: «Вы за рулём». Без гонок четыре месяца навык слабеет. С 37 лет уходят скорость и реакция, опыт растёт.</p></section>
    ${(P.plus||[]).length?`<div class="bon" style="margin-top:10px">${P.plus.map(x=>`<span class="p">${x}</span>`).join('')}${(P.minus||[]).map(x=>`<span class="m">${x}</span>`).join('')}</div>`:''}
    ${back?'<button class="btn primary block" style="margin-top:14px" data-act="ownBack88">Назад к заявке</button>':''}`);}
Object.assign(ACT,{ownMe88:()=>ownSheet88(1),ownBack88:()=>{if(typeof RS!=='undefined'&&RS)renderRaceSetup();else closeSheet();}});
{const f0=openFounder;openFounder=function(){return ownX88(G)?ownSheet88():f0.apply(this,arguments);};}
// строка в заявке под выбранным «Вы за рулём»
function ownLink88(s){const X=ownX88(s);return X?`<p class="small muted" style="margin-top:6px">${esc(X.name)}: оценка пилота — ${Math.round(dGet87(s,ownDisc88(s)).rate||0)}, стартов — ${X.starts}, побед — ${X.wins}. <button class="linkbtn" data-act="ownMe88">Лицензия и способности ▸</button></p>`:'';}
// карточка на «Заводе»
function ownCard88(s){const X=s.racer,P=PIONEERS[s.pioneer]||{},I=injOf(s,'me'),fl=(X.own87||{}).kind==='air',sk=Math.round((fl?airHeroSk(s):pioSk(s))*100);
  return `<section class="card" id="fc-own88" style="display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:center"><button class="pion-link" data-act="founder" style="width:64px" aria-label="О гонщике">${portraitHTML(s.pioneer)}</button><div><h3>${esc(X.name)} <button class="btn sm" data-act="founder">О нём ▸</button></h3><p class="small muted" style="margin:2px 0 4px">${X.starts} ${plural(X.starts,'старт','старта','стартов')} · ${X.wins} ${plural(X.wins,'победа','победы','побед')} · мастерство ${sk}${I?` · 🏥 лечение ${miDateTill(I.until)}`:''}</p><div class="bon">${(P.plus||[]).map(x=>`<span class="p">${x}</span>`).join('')}${(P.minus||[]).map(x=>`<span class="m">${x}</span>`).join('')}</div></div></section>`;}
function ownView88(h){try{const s=G;if(typeof h==='string'&&ownX88(s)&&HEAD83_RE.test(h))return h.replace(HEAD83_RE,()=>ownCard88(s));}catch(e){errQuiet(e);}return h;}
{const f0=vPlant;vPlant=function(){return ownView88(f0.apply(this,arguments));};}
{const f0=airView;airView=function(){return ownView88(f0.apply(this,arguments));};}
