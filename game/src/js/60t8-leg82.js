/* ===== 0.82 · сценарии и медиа: 82.34 — итог сценария виден сразу в итогах гонки =====
   Сохранение автора «Форд Мотор», май 1966 года: Ле-Ман выигран, а цель сценария и ставка «Противостояния» засчитывались только
   в конце месяца (leg80Month, riv81Month) — на экране итогов и в газете о гонке не было ни слова о том, ради чего сценарий и играют.
   Теперь гоночные цели (win, winAll, raceFin и такие же внутри all) и гоночный акт противостояния сверяются сразу после финиша:
   строка-карточка в итогах гонки, строка в газете, ставка — в кассу. Остальные цели — по-прежнему в конце месяца. */
const LEG82_RACE=new Set(['win','winAll','raceFin']);
function legGoalKeys82(g){return LEG82_RACE.has(g.k)?(g.keys||[]):(g.of||[]).filter(x=>LEG82_RACE.has(x.k)).reduce((a,x)=>a.concat(x.keys||[]),[]);}
// что гонка дала сценарию: {st:[взятые звёзды], part:[ход цели], act:{win,front,…}}; считается один раз на гонку
let LEG82_LAST=null;
function legRaceNow82(s,rc){if(!s||!s.leg||s.leg.done||!rc)return null;
  if(LEG82_LAST&&LEG82_LAST.s===s&&LEG82_LAST.key===rc.key&&LEG82_LAST.t===mi(s))return LEG82_LAST;
  const L=legById(s.leg.id);if(!L)return null;const pi=legNow(s),o={s,key:rc.key,t:mi(s),st:[],part:[],act:null};
  // мотогонки в журнале — с приставкой «mr|»
  const hit=k=>k===rc.key||k==='mr|'+rc.key,won=k=>(s.raceLog||[]).some(e=>e.key===k&&e.place===1);
  L.goals.forEach((g,i)=>{if(s.leg.st[i]||!legGoalKeys82(g).some(hit))return;
    if(legCheck(s,g,pi)){s.leg.st[i]=1;s.leg.at[i]=pi;o.st.push(i);addLog(`Сценарий: ${'★'.repeat(i+1)} взята — ${legGoalT(g)}.`,'good');try{pendingToasts.push(`${'★'.repeat(i+1)} Цель сценария взята`);}catch(_){errQuiet(_);}}
    else if(g.k==='winAll'){const n=g.keys.filter(won).length;if(n)o.part.push(`${'★'.repeat(i+1)} ${legGoalT(g)} — ${n} из ${g.keys.length}`);}});
  const R=s.riv;if(R&&!R.done){const A=riv81Acts(s);A.forEach((a,i)=>{const X=R.acts[i];if(!X||X.st!==1||!a[5].race||!hit(a[5].race))return;
    const r=riv81Eval(s,a,i);if(!r)return;const k0=R.rope;riv81Done(s,a,i,r);const p=R.rp&&R.rp[rc.key];
    o.act={win:r>0,rv:riv81RvName(s),t:riv81Pair(s).t,stake:X.acc?X.stake||0:0,p:p||0,d:R.rope-k0,rope:R.rope};});}
  return LEG82_LAST=o;}
function legActLine82(a){return `${a.rv} — ${a.p?a.p+'-е место':'ни одной машины на финише'}: ${a.win?'фронт ваш':'фронт за соперником'}${a.stake?`, ставка ${a.win?'+':'−'}${money(a.stake)}`:''}. Канат: ${riv81RopeTxt(a.rope)}.`;}
// карточка в итогах гонки (43-season.js, openRaceResult)
function legRaceHTML82(L){const s=G;if(!L||!L.rc||!s||!s.leg)return '';const o=legRaceNow82(s,L.rc)||(LEG82_LAST&&LEG82_LAST.s===s&&LEG82_LAST.key===L.rc.key?LEG82_LAST:null);
  if(!o||!(o.st.length||o.part.length||o.act))return '';const Q=legById(s.leg.id);
  return `<div class="card" style="margin-top:10px;outline:2px solid var(--brass)"><div class="label">Сценарий · ${esc(legTitle(Q))}</div>
    ${o.st.map(i=>`<p style="margin-top:4px"><b>${'★'.repeat(i+1)} Цель взята:</b> ${esc(legGoalT(Q.goals[i]))}</p>`).join('')}
    ${o.part.map(t=>`<p class="small" style="margin-top:4px">${esc(t)}</p>`).join('')}
    ${o.act?`<p class="small ${o.act.win?'good':'bad'}" style="margin-top:4px"><b>«${esc(o.act.t)}».</b> ${esc(legActLine82(o.act))}</p>`:''}</div>`;}
// газета о победе: строка о цели сценария и о противостоянии
{const f0=racePaper;racePaper=function(rc){const P=f0.apply(this,arguments);try{const o=legRaceNow82(G,rc);if(P&&o&&(o.st.length||o.act)){const Q=legById(G.leg.id);
    const T=[];o.st.forEach(i=>T.push(`Цель сценария «${legTitle(Q)}» взята: ${legGoalT(Q.goals[i])}.`));if(o.act)T.push(`«${o.act.t}»: ${legActLine82(o.act)}`);
    P.text+=`\n${T.join(' ')}`;}}catch(e){errQuiet(e);}return P;};}
// расчёт без экрана итогов (помощник, «все гонки») и мотогонки — тоже сразу; газеты противостояния вне хода — после экрана итогов
let LEG82_STEP=0;
{const f0=step;step=function(){LEG82_STEP++;try{return f0.apply(this,arguments);}finally{LEG82_STEP--;}};}
{const f0=raceResults;raceResults=function(rc){const r=f0.apply(this,arguments);try{legRaceNow82(G,rc);if(!LEG82_STEP&&RIV81_Q.length)riv81Flush();}catch(e){errQuiet(e);}return r;};}
// старая партия: гонка цели уже выиграна, а звезда не отмечена (сохранение посреди месяца) — отметить при загрузке
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{if(s&&s.leg&&!s.leg.done){const L=legById(s.leg.id),pi=legNow(s);if(L)L.goals.forEach((g,i)=>{if(!s.leg.st[i]&&LEG82_RACE.has(g.k)&&legCheck(s,g,pi)){s.leg.st[i]=1;s.leg.at[i]=pi;
    (s.log=s.log||[]).push({d:dstr(s),text:`Сценарий: ${'★'.repeat(i+1)} взята — ${legGoalT(g)}.`,kind:'good'});}});}}catch(e){errQuiet(e);}return s;};}
