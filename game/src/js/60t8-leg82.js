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
    else if(g.k==='winRow'&&typeof winRow83==='function'){const w=winRow83(s,g.keys,g.n).best;if(w)o.part.push(`${'★'.repeat(i+1)} ${legGoalT(g)} — ${w} из ${g.n}`);}
    else if(g.k==='winAll'){const n=g.keys.filter(won).length;if(n)o.part.push(`${'★'.repeat(i+1)} ${legGoalT(g)} — ${n} из ${g.keys.length}`);}});
  const R=s.riv;if(R&&!R.done){const A=riv81Acts(s);A.forEach((a,i)=>{const X=R.acts[i];if(!X||X.st!==1||!a[5].race||!hit(a[5].race))return;
    const r=riv81Eval(s,a,i);if(!r)return;const k0=R.rope;riv81Done(s,a,i,r);const p=R.rp&&R.rp[rc.key];
    o.act={win:r>0,rv:riv81RvName(s),t:riv81Pair(s).t,stake:X.acc?X.stake||0:0,p:p||0,d:R.rope-k0,rope:R.rope};});}
  return LEG82_LAST=o;}
function legActLine82(a){return `${a.rv} — ${a.p?a.p+'-е место':'ни одной машины на финише'}: ${a.win?'фронт ваш':'фронт за соперником'}${a.stake?`, ставка ${a.win?'+':'−'}${money(a.stake)}`:''}. Канат: ${riv81RopeTxt(a.rope)}.`;}
// карточка в итогах гонки (43-season.js, openRaceResult)
function legRaceHTML82(L){const s=G;if(!L||!L.rc||!s||!s.leg)return '';const o=legRaceNow82(s,L.rc)||(LEG82_LAST&&LEG82_LAST.s===s&&LEG82_LAST.key===L.rc.key?LEG82_LAST:null);
  if(!o||!(o.st.length||o.part.length||o.act))return '';const Q=legById(s.leg.id);
  return `<div style="margin-top:10px;padding:10px 12px;border-radius:12px;outline:2px solid var(--brass)"><div class="label">Сценарий · ${esc(legTitle(Q))}</div>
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
/* ===== 82.34 п. 3 — «GT40»: быстра, но до 1966 года не доезжает =====
   Замер (расчётом, 21 декабря): победа тройки GT40 в Ле-Мане 1964 года — 74–86 %, 1965-го — 41–55 %, 1966-го — 99–100 %: машина сценария
   доезжала сутки в 9 случаях из 10. В истории: 1964 — все три сошли (коробки Colotti, пожар); 1965 — все шесть сошли к седьмому часу
   (коробка, сцепление, прокладки головок блока); к 1966 году мотор с коробкой прошёл на стенде 48 часов по записи круга Ле-Мана, а
   тормозные диски и суппорты стали менять за 2–3 минуты. Источники: corporate.ford.com (ford-gt40-origins; le-mans-committee-victory),
   media.ford.com («Ford 1966 Le Mans release»), motorsportmagazine.com («Fordissimo», 2006; «Ford’s first Le Mans win», 2016).
   race.rel — доля, с которой машина сценария доезжает «24 часа» сверх обычного расчёта, по годам; на гонке короче — степень от дистанции
   (1 000 км Нюрбургринга — около 0,6). Доводка гонками (md.rr, 43-season.js) прибавляет к 1965 году до rrK — победа возможна, но редка. */
{const L=legById('gt40');if(L&&L.race){L.race.rel=[[1964,0.05],[1965,0.04],[1966,1]];L.race.rrK=0.03;L.race.relKm=4800;
  // 1966 год: победа — в большинстве партий, а не наверняка
  L.race.k={'lemans-1964':1,'lemans-1965':0.92,'lemans-1966':1.15,'lemans-1967':1};L.race.fld={'lemans-1964':1,'lemans-1965':0.97,'lemans-1966':0.945,'lemans-1967':0.895};
  L.race.relWhy={1964:'коробки передач Colotti не держат сутки, тормоза перегреваются',1965:'коробка, сцепление и прокладки головок блока сдают к седьмому часу',1966:''};
  L.story='Апрель 1964 года. Феррари сорвал сделку с Фордом в последний день, и Генри Форд II решил побить его в Ле-Мане. В Британии строят GT40: она быстра, но не доезжает — в 1964 и 1965 годах все машины сошли. Чтобы победить в 1966-м, доводите её гонками на выносливость.';}}
function legRel82(s,rc,md){const L=legRaceOf(s),T=L&&L.race.rel;if(!T||!md||!md.legRace||!rc||!['endurance','road','circuit'].includes(rc.t)||!(rc.km>=500))return 1;
  let b=null;for(const [y,v] of T)if(rc.y>=y)b=v;if(b==null||b>=1)return 1;if(rc.y>=1965)b+=(L.race.rrK||0)*clamp((md.rr||0)/RR_MAX,0,1);return Math.pow(b,Math.min(1,rc.km/L.race.relKm));}
function legRelWhy82(s,rc){const L=legRaceOf(s),W=L&&L.race.relWhy;return (W&&W[rc.y])||'';}
// шанс доехать: в расчёте, в советах и в заявке — по той же машине (carStats помечает статы машины сценария)
{const f0=carStats;carStats=function(md){const r=f0.apply(this,arguments);if(r&&md&&md.legRace)r.leg82=md;return r;};}
{const f0=finishChance;finishChance=function(st,rc,s){const v=f0.apply(this,arguments);try{const k=st&&st.leg82?legRel82(s,rc,st.leg82):1;return k<1?Math.max(0.02,v*k):v;}catch(e){errQuiet(e);return v;}};}
{const f0=raceAdvice;raceAdvice=function(rc,e,md,st,s){const a=f0.apply(this,arguments);try{if(a&&a.tips&&legRel82(s,rc,md)<0.8)a.tips.unshift(`«${md.name}» ещё не доведена: ${legRelWhy82(s,rc)||'долгую гонку не держит'}. Доводка — гонки на выносливость: после каждой поломок меньше. В истории все GT40 сошли и в 1964, и в 1965 году.`);}catch(x){errQuiet(x);}return a;};}
// живой заезд: та же доля — через надёжность машины (отказ в 41-race.js растёт как ((1−надёжность)/норма)^1,6)
let LEG82_REL=1,LEG82_LIVE=null;   // LEG82_LIVE — {key,y}: в этом заезде машина сценария ещё не доведена
{const f0=kitK;kitK=function(s,key){const v=f0.apply(this,arguments);return key==='trel'&&LEG82_REL<1?v*LEG82_REL:v;};}
{const f0=startRace;startRace=function(setup){LEG82_REL=1;LEG82_LIVE=null;try{const s=G,rc=setup&&setup.rc,e=setup&&setup.mode!=='calc'&&(setup.entries||[]).find(x=>x.md&&x.md.legRace);
    if(e&&legRel82(s,rc,e.md)<0.98){const st=carStats(e.md,e.prep,rc.y),dl=(RDEPT[s.rdept||0].rel||1)*kitK(s,'trel'),rel=clamp(st.rel*dl,0.3,0.995),ref=fieldRelRef(rc,s),dnf=dnfTarget(rc.y,rc.t)*(rc.dnfK||1);
      const want=-Math.log(Math.max(0.02,finishChance(st,rc,s)))/Math.max(0.05,-Math.log(1-dnf)*1.1),r1=clamp(1-ref*Math.pow(want,1/1.6),0.3,0.995);LEG82_LIVE={key:rc.key,y:rc.y};if(r1<rel)LEG82_REL=r1/rel;}}catch(e){errQuiet(e);}
  try{return f0.apply(this,arguments);}finally{LEG82_REL=1;}};}
// поломка недоведённой машины — чаще сход, а не ремонт (у своих машин в игре на обочине чинится 88 % поломок); что ломалось — по истории года
if(typeof RACE_FAIL_PART!=='undefined')Object.assign(RACE_FAIL_PART,{'прокладка головки блока':'e','тормоза':'k'});
{const f0=carFailure;carFailure=function(c){try{const V=LEG82_LIVE;if(V&&R&&R.rc&&R.rc.key===V.key&&c.you&&c.md&&c.md.legRace&&Math.random()<(c.player?0.65:0.85)){
    const what=pick(V.y<1965?['коробка передач','коробка передач','тормоза','подвеска']:['коробка передач','сцепление','прокладка головки блока','прокладка головки блока']);
    (c.stopLog||(c.stopLog=[])).push(what);c.dnf=what;c.thr=0;rMsgT(`${c.player?'':(c.drvName||c.label)+': '}СХОД — ${what}`,2.5);return;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=legTip;legTip=function(s,L){const h=f0.apply(this,arguments);try{const T=L&&L.race&&L.race.rel;if(T&&!s.leg.done){const x=T.filter(q=>s.y>=q[0]).pop();if(x&&x[1]<1)return `Помощник: «${L.race.car}» быстра, но не доведена — ${(L.race.relWhy||{})[s.y]||'долгую гонку не держит'}. Доводите её гонками на выносливость (1 000 км Нюрбургринга, «Тарга Флорио», Ле-Ман): к 1966 году она должна держать сутки.`;}}catch(e){errQuiet(e);}return h;};}
// заводская программа — только машине сценария: «Мустанг» и фургон в той же заявке её не получают.
// Сила программы — от поля гонки: c = race.fld[гонка] — во сколько раз машина сценария с пилотом 0,9 и без своей доводки сильнее лучшего соперника
// этой гонки. Раньше стояла постоянная прибавка (race.k), и каждая правка состава поля или машины (0.82: составы по истории, Mk II, Mk IV) сбивала
// замер: Ле-Ман 1966 года выигрывался то всегда, то в половине партий. Доводка, пилоты и отдел игрока действуют сверх этого.
const LEG82_F=new Map();
function legField82(s,rc){const key=rc.key+'|'+mi(s)+'|'+(s.raceLog||[]).length+'|'+raceHeat(s).toFixed(3);if(LEG82_F.has(key))return LEG82_F.get(key);if(LEG82_F.size>60)LEG82_F.clear();LEG82_F.set(key,0);
  const r0=Math.random,rnd=mulberry32(hashStr('leg82|'+rc.key));let sum=0,n=0;Math.random=rnd;
  try{const hw=histWinnerTeam(rc,fieldTeams(rc,s,3)),hk=typeof hwK82==='function'&&hw?hwK82(hw):1.12;
    for(let i=0;i<5;i++){let m=0;raceField(rc,s,3,[]).forEach(e=>{if(!e||e.you||e.priv||e.cls==='moto')return;const isHw=hw&&(hw.t82?!!hw.d82&&e.drvName===hw.d82.n:e.name===hw.n);m=Math.max(m,(e.pw||1)*(isHw?hk:1));});if(m>0){sum+=m;n++;}}}
  catch(e){errQuiet(e);}finally{Math.random=r0;}
  // сложность игры в поле уже есть (DIF().race): программа покрывает её наполовину — на «Магнате» победа 1966 года примерно в каждой третьей партии
  const v=n?sum/n*Math.sqrt(0.96/DIF().race):0;LEG82_F.set(key,v);return v;}
let LEG82_REF=0;
{const f0=mgrPerf;mgrPerf=function(s,rc,e,md){const v=f0.apply(this,arguments);if(LEG82_REF)return v;try{const L=legRaceOf(s);const k=L&&L.race.car&&L.race.k&&rc&&L.race.k[rc.key];if(!k||!md)return v;
    if(!md.legRace)return (s.models||[]).some(m=>m.legRace)?v/k:v;
    const c=L.race.fld&&L.race.fld[rc.key],F=c&&legField82(s,rc);if(!F)return v;
    // эталон: та же машина без гоночной доводки и оснащения отдела, лёгкая подготовка, пилот 0,9 (у неизвестного пилота игра берёт 0,6)
    LEG82_REF=1;let r=0;try{r=f0.call(this,s,rc,{drv:'__ref82',prep:1,tyre:'hard',gear:0},Object.assign({},md,{rp:0}));}finally{LEG82_REF=0;}
    r=r/Math.pow(kitK(s,'pw')||1,1.6)/(0.8+0.4*(0.6+kitAdd(s,'sk')-0.5))*0.96;return r>0?v*c*F/r:v;}catch(_){errQuiet(_);}return v;};}
// помощник в гонке из цели выставляет команду на машинах сценария (в Ле-Мане 1966 года Ford привёз восемь Mk II), а не один GT40 с «Мустангом» и фургоном
{const f0=managerPlan;managerPlan=function(s,rc){const M=f0.apply(this,arguments);try{const L=legRaceOf(s);if(!L||!L.race.car||!M||!M.entries.length||!legGoalRace(L,rc.key))return M;
    // программа выпускает следующую машину (Mk II, Mk IV — 60t8-scencars82.js): едет лучшая из них
    const md=mgrCarsFor(s,rc).filter(m=>m.legRace&&m.status==='prod').sort((a,b)=>raceRank(b,rc)-raceRank(a,rc))[0];if(!md)return M;
    const n=Math.min(raceRule(rc).cars||3,4),P=(s.drivers||[]).filter(id=>!drvOut(s,id)).concat(availDrivers(s).sort((a,b)=>b.sk-a.sk).slice(0,6).map(d=>d.id)).filter((x,i,a)=>a.indexOf(x)===i).map(id=>({id,sk:mgrDrv(s,id).sk})).sort((a,b)=>b.sk-a.sk);
    let best=null;for(let k=Math.min(n,P.length);k>=1&&!best;k--)for(const prep of [1,2]){if(!prepAllowed(prep,s,rc,md))continue;const entries=P.slice(0,k).map(p=>({drv:p.id,car:md.id,prep,tyre:'hard',gear:0})),cost=entries.reduce((a,e)=>a+entryCost(rc,e,s).total,0);if(cost>s.cash)continue;
      const O=mgrOdds(s,rc,entries,260);if(!best||O.win>best.O.win)best={entries,cost,ev:O.win,O};}
    return best||M;}catch(e){errQuiet(e);return M;}};managerPlan.c=f0.c;}
/* ===== Лицо сценария и газета первого дня (замечания основной сессии по BrowserStack к пробам 0.81) =====
   На карточке «Форд против Феррари» (1964) и в газете стоял Генри Форд-старший, умерший в 1947 году; у Mini 1959 года — Герберт Остин
   (умер в 1941-м), у «Слоун против Форда» 1921 года — Дюрант, который из General Motors уже ушёл. Лицо — тот, о ком сценарий.
   Снимка нет — без портрета, а не чужое лицо. Газета первого дня рассказывает только то, что известно в этот день. */
const LEG82_FACE={gt40:['ford','Генри Форд II','Henry Ford II'],mini59:['austin','Алек Иссигонис','Alec Issigonis'],chev21:['durant','Альфред Слоун','Alfred P. Sloan']};
const LEG82_RIVFACE={fer64:LEG82_FACE.gt40,ford21:LEG82_FACE.chev21};   // соперник стороны — то же лицо
function legFace82(id,fn){const F=[LEG82_FACE[id],LEG82_RIVFACE[id]].filter(Boolean),old=F.map(f=>PIONEERS[f[0]]);
  F.forEach(f=>{PIONEERS[f[0]]=Object.assign({},PIONEERS[f[0]],{name:f[1],wiki:f[2],face82:1});});try{return fn();}finally{F.forEach((f,i)=>{PIONEERS[f[0]]=old[i];});}}
{const f0=portraitHTML;portraitHTML=function(key){const P=PIONEERS[key];if(P&&P.face82&&!IMG[P.wiki])return '';return f0.apply(this,arguments);};}
{const f0=legCardHTML;legCardHTML=function(L){return legFace82(L&&L.id,()=>f0.apply(this,arguments));};}
{const f0=leg81PairHTML;leg81PairHTML=function(pair){const L=leg81Sides(pair)[0];return legFace82(L&&L.id,()=>f0.apply(this,arguments));};}
{const f0=introPapers;introPapers=function(s){return legFace82(s&&s.leg&&s.leg.id,()=>f0.apply(this,arguments));};}
{const f0=riv81Open;riv81Open=function(s){return legFace82(s&&s.leg&&s.leg.id,()=>f0.apply(this,arguments));};}
{const f0=allTitles;allTitles=function(){const L=f0.apply(this,arguments);Object.values(LEG82_FACE).forEach(f=>{if(!L.includes(f[2]))L.push(f[2]);});return L;};}
const LEG82_PAPER={
  gt40:'Апрель 1964 года. Весной прошлого года Энцо Феррари сорвал сделку с Фордом в последний день, и Генри Форд II решил побить его в Ле-Мане. В Британии строят GT40 — низкое купе с мотором за сиденьями. Машина быстра, но новая: сутки на пределе она ещё не ездила. Ferrari выиграла Ле-Ман четыре года подряд.',
  volvo27:'Апрель 1927 года, Гётеборг. Первая ÖV4 выехала из ворот, деньги и кредит дал SKF. Ввозные Ford и Chevrolet дешевле и мощнее, покупатель не верит новой марке.',
  vw45:'Июнь 1945 года, Вольфсбург в британской зоне. Цеха разбиты, заказчик — британская армия, майор Хёрст добивается заказа на 20 тысяч «Жуков».',
  toyota49:'Декабрь 1949 года. «Линия Доджа» душит Японию: деньги дорогие, грузовики берут в рассрочку и не платят. Тоёту спасает заём 24 банков, но банки требуют сокращений.',
  bleriot09:'1909 год. Луи Блерио разорён своими аэропланами — десять моделей и столько же аварий, но «Блерио XI» с мотором Анзани почти готов. Газета Daily Mail обещает тысячу фунтов за перелёт через Ла-Манш.',
  ind10:'Январь 1910 года, Спрингфилд. Indian — 6 137 мотоциклов за год, лучшие гонщики и рекорды треков. В Милуоки растёт Harley-Davidson.',
  honda58:'Август 1958 года. Хонда выпускает Super Cub — мотоцикл, который ведёт одной рукой разносчик лапши. В Америке покупают тяжёлые машины, мотоцикл там — для хулиганов.'};
{const f0=legBrief;legBrief=function(L){const o=f0.apply(this,arguments);try{const t=L&&LEG82_PAPER[L.id];if(o&&t&&o.text.includes(L.story))o.text=o.text.replace(L.story,()=>t);}catch(e){errQuiet(e);}return o;};}
/* 82.34 п. 2: сценарий — о спортивных прототипах. Помощник на следующий год записывает команду только в их серии (race.series); NASCAR, USAC,
   «Формула-1» — отдельное решение игрока. Без этого помощник (rhSer82, 44zn-serlim82.js) брал «Форду» 1964 года NASCAR: 86 стартов за три сезона
   против 13 в гонках прототипов. */
{for(const id of ['gt40','fer64']){const L=legById(id);if(L&&L.race)L.race.series=['wsc','canam'];}}
let LEG82_SER=null;
if(typeof rhSer82==='function'){{const f0=ser81Avail;ser81Avail=function(){const L=f0.apply(this,arguments);return LEG82_SER&&Array.isArray(L)?L.filter(id=>LEG82_SER.includes(id)):L;};}
  {const f0=rhSer82;rhSer82=function(s){const L=legRaceOf(s);LEG82_SER=(L&&L.race.series)||null;try{return f0.apply(this,arguments);}finally{LEG82_SER=null;}};}}
