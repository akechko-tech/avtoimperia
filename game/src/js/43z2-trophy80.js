/* ================= 0.80, блок 6 (ТЗ 8.28): КАБИНЕТ ТРОФЕЕВ — ТОЛЬКО НАСТОЯЩИЕ ВЕЩИ =================
   Слово автора: «Скучный кабинет трофеев, это на ачивки».
   1. В кабинет кладутся только настоящие вещи: кубки, медали, грамоты, призы, таблички рекордов, вырезки. Достижения (ключ `ach|`)
      сюда больше не идут — для них лестница карточек (8.9); в старых сохранениях они убраны из кабинета, в «Достижениях» остаются.
   2. У каждого предмета свой рисунок прямо на полке: приз — awardSVG (название и кто вручал), пари — бумага с подписью соперника,
      рекорд — табличка с цифрой, вырезка — газетный столбец; материал — золото, серебро, бронза, дерево, бумага.
   3. Шкаф: деревянные полки за стеклом; переключатель «по годам» / «по видам»; титулы и кубки за первое место — крупнее.
   4. Пустые места подписаны: ближайшие гонки, выставки и вызовы (12 месяцев) — «ещё не выиграна», с датой и кнопкой туда.
   5. Мотофирма: таблички «Сотый мотоцикл», «Тысячный», «Десятитысячный»…
   6. Достижения — только заработанные: что выполнено уже на старте, не выдаётся; «Пережили войну» — год работы фирмы в войну своей
      страны; «Два колеса», «Грузоперевозки» — за модель, выпущенную игроком, а не стартовую. */
{const f0=trophyAdd;trophyAdd=function(s,o){if(o&&String(o.key||'').startsWith('ach|'))return null;return f0.apply(this,arguments);};}
function troClean80(s){if(s&&s.trophies&&s.trophies.some(t=>String(t.key||'').startsWith('ach|')))s.trophies=s.trophies.filter(t=>!String(t.key||'').startsWith('ach|'));}
// ---------- 6: достижения — только заработанные ----------
function ownMd80(s,m){return m&&m.launched!=null&&s.startMi80!=null&&m.launched>s.startMi80;}
(function(){const A=id=>ACH.find(a=>a.id===id);const w=A('war');if(w){w.desc='Год работы в войну своей страны';w.test=s=>(s.warM80||0)>=12;}
  const m=A('moto');if(m){m.desc='Свой мотоцикл в продаже';m.test=s=>s.models.some(x=>x.status==='prod'&&isMoto(x)&&ownMd80(s,x));}
  const t=A('truck');if(t){t.desc='Свой грузовик в продаже';t.test=s=>s.models.some(x=>x.status==='prod'&&isTruck(x)&&ownMd80(s,x));}})();
{const f0=checkAch;checkAch=function(){const s=G;if(!s)return f0.apply(this,arguments);if(!s.achInit80){s.achInit80=1;if(s.startMi80==null)s.startMi80=mi(s);
    if(!Object.keys(s.ach||{}).length){s.achPre80={};ACH.forEach(a=>{try{if(a.test(s))s.achPre80[a.id]=1;}catch(e){errQuiet(e);}});}}
  const pre=Object.keys(s.achPre80||{}).filter(id=>!s.ach[id]);pre.forEach(id=>{s.ach[id]='__pre';});
  try{return f0.apply(this,arguments);}finally{pre.forEach(id=>{if(s.ach[id]==='__pre')delete s.ach[id];});}};}
// ---------- учёт: война, мотоциклы ----------
const MMILES80=[[100,'Сотый мотоцикл'],[1000,'Тысячный мотоцикл'],[10000,'Десятитысячный мотоцикл'],[100000,'Стотысячный мотоцикл'],[1000000,'Миллионный мотоцикл']];
function troTick80(s){try{if(isWar(s.y,s.m,s.country))s.warM80=(s.warM80||0)+1;}catch(e){errQuiet(e);}
  const n=typeof motoSold==='function'?motoSold(s):0;s.mms80=s.mms80||0;while(s.mms80<MMILES80.length&&n>=MMILES80[s.mms80][0]){const M=MMILES80[s.mms80];s.mms80++;
    trophyAdd(s,{kind:'record',title:M[1],sub:`продано ${fmtN(M[0])} ${word82(M[0],'мотоциклов')}`,story:`«${s.company}» продала ${fmtN(M[0])}-й мотоцикл.`,key:'mms|'+M[0]});}
  troClean80(s);}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length&&s.mode!=='racer')troTick80(s);}catch(e){errQuiet(e);}return r;};}
// ---------- 2: рисунок каждого предмета ----------
function troMat80(t){const p=t.place||1;return t.kind==='medal'?(p===2?'silver':p===3?'bronze':'gold'):t.kind==='charter'||t.kind==='clip'?'paper':t.kind==='goal'?'wood':'gold';}
function troArt80(s,t,big){const w=big?96:64;try{const pl=t.place||(/^(\d)-е место/.exec(String(t.title))||[])[1]||1;if(t.kind==='cup'||t.kind==='title'||t.kind==='medal'){return `<span class="tro-art" style="display:block;width:${w}px;margin:0 auto">${awardSVG({kind:t.kind==='title'?'cup':t.kind==='medal'?'medal':'cup',name:t.pt||t.title,c:t.c||s.country,id:'tro'+(t.key||t.title),y:t.y},{place:+pl})}</span>`;}}catch(e){errQuiet(e);}
  const txt=esc(String(t.sub||t.title).slice(0,26)),h=Math.round(w*0.8);
  if(t.kind==='record')return `<svg viewBox="0 0 80 64" width="${w}" height="${h}" style="display:block;margin:0 auto"><rect x="6" y="8" width="68" height="48" rx="4" fill="#6d4c2f" stroke="#3e2a18"/><rect x="12" y="14" width="56" height="36" rx="2" fill="#d9b45a"/><text x="40" y="30" text-anchor="middle" font-size="9" font-weight="700" fill="#3e2a18">${esc(String(t.title).slice(0,14))}</text><text x="40" y="43" text-anchor="middle" font-size="6.5" fill="#3e2a18">${txt}</text></svg>`;
  if(t.kind==='clip')return `<svg viewBox="0 0 80 64" width="${w}" height="${h}" style="display:block;margin:0 auto"><path d="M10 6h58l4 6-3 6 3 6-3 6 3 6-3 6 3 6-4 6H10z" fill="#efe6cf" stroke="#b8a77f"/><rect x="16" y="12" width="46" height="7" fill="#2b2b2b"/><g stroke="#8a826d" stroke-width="2"><line x1="16" y1="26" x2="62" y2="26"/><line x1="16" y1="32" x2="58" y2="32"/><line x1="16" y1="38" x2="62" y2="38"/><line x1="16" y1="44" x2="50" y2="44"/></g></svg>`;
  if(t.kind==='charter')return `<svg viewBox="0 0 80 64" width="${w}" height="${h}" style="display:block;margin:0 auto"><rect x="14" y="6" width="52" height="52" fill="#f3ead2" stroke="#b8a77f"/><g stroke="#9c937b" stroke-width="1.5"><line x1="20" y1="16" x2="60" y2="16"/><line x1="20" y1="22" x2="60" y2="22"/><line x1="20" y1="28" x2="54" y2="28"/></g><path d="M22 46c6-8 10 4 16-4s8 4 14-2" fill="none" stroke="#1a3d7a" stroke-width="1.6"/><circle cx="56" cy="48" r="6" fill="#a3302a"/></svg>`;
  if(t.kind==='goal')return `<svg viewBox="0 0 80 64" width="${w}" height="${h}" style="display:block;margin:0 auto"><circle cx="40" cy="32" r="24" fill="#8b5a2b"/><circle cx="40" cy="32" r="17" fill="#efe6cf"/><circle cx="40" cy="32" r="10" fill="#a3302a"/><circle cx="40" cy="32" r="4" fill="#efe6cf"/></svg>`;
  return `<span style="font-size:${big?40:30}px">${TROPHY_ICON[t.kind]||'🏆'}</span>`;}
// ---------- 4: пустые места ----------
function troSlots80(s){const out=[],now=mi(s);
  try{RACES.filter(r=>{const t=(r.y-1895)*12+r.m;return t>=now&&t<=now+12&&raceEligible(r,s)&&!raceWarBlocked(r,s)&&(r.major||r.c===s.country);}).slice(0,3).forEach(r=>out.push({ic:'🏆',t:r.name||r.n||'Гонка',when:(r.y-1895)*12+r.m,go:'race'}));}catch(e){errQuiet(e);}
  try{SHOWS.filter(sh=>showMi(sh)>=now&&showMi(sh)<=now+12&&showRelevant(sh,s)).slice(0,2).forEach(sh=>out.push({ic:'🎖',t:'Медаль: '+showName(sh),when:showMi(sh),go:'market'}));}catch(e){errQuiet(e);}
  try{if(typeof chalOffers==='function')chalOffers(s).slice(0,1).forEach(o=>out.push({ic:'📜',t:'Пари: '+o.title,when:now,go:'log'}));}catch(e){errQuiet(e);}
  return out;}
// ---------- 3: шкаф ----------
{const f0=trophyCabinetCard;trophyCabinetCard=function(s){try{troClean80(s);const T=(s.trophies||[]).map((t,i)=>[t,i]),mode=(s.ui&&s.ui.tro80)||'y',SL=troSlots80(s);
    const big=t=>t.kind==='title'||(t.kind==='cup'&&(t.place||1)===1);
    const item=([t,i])=>`<button class="tro80" data-act="trophy" data-k="${i}" title="${esc(t.title)}" style="flex:0 0 ${big(t)?'46%':'30%'};background:none;border:0;color:inherit;padding:4px;text-align:center">${troArt80(s,t,big(t))}<b class="small" style="display:block;margin-top:2px">${esc(t.title)}</b><small class="muted">${MONTHS[t.m]||''} ${t.y}${t.sub?' · '+esc(String(t.sub).slice(0,40)):''}</small></button>`;
    // 0.82: у «Ламборгини» 1980 года 400 трофеев — страница в 54 000 точек (60 экранов): раскрыта последняя полка, остальные — строкой с итогом; на полке — 24, дальше «Ещё»
    const U=s.ui&&s.ui.tro82||{},many=T.length>40;let nSh=0;
    const troSum=L=>{const n={};L.forEach(([t])=>{n[t.kind]=(n[t.kind]||0)+1;});return [['title','титул','титула','титулов'],['cup','кубок','кубка','кубков'],['medal','медаль','медали','медалей'],['record','рекорд','рекорда','рекордов'],['charter','грамота','грамоты','грамот'],['clip','вырезка','вырезки','вырезок'],['goal','цель','цели','целей']].filter(x=>n[x[0]]).map(x=>`${n[x[0]]} ${plural(n[x[0]],x[1],x[2],x[3])}`).join(' · ');};
    const shelf=(lab,L)=>{const k=mode+':'+lab,first=!nSh++,on=!many||(U[k]===undefined?first:!!U[k]),all=!many||U[k+':all']||L.length<=30;L.sort((a,b)=>(big(b[0])?1:0)-(big(a[0])?1:0));
      return `<div style="margin-top:8px">${many?`<button class="fold-h" data-act="tro82" data-k="${esc(k)}" data-v="${on?0:1}" aria-expanded="${on}"><span><b>${esc(lab)}</b><small>${troSum(L)}</small></span><i>${on?'▴':'▾'}</i></button>`:`<span class="label">${esc(lab)}</span>`}${on?`<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px;padding:8px 6px 10px;background:linear-gradient(#ffffff0d,#ffffff03);border:1px solid #ffffff1f;border-bottom:6px solid #6d4c2f;border-radius:6px 6px 2px 2px;box-shadow:inset 0 8px 16px #ffffff0a">${(all?L:L.slice(0,24)).map(item).join('')}${all?'':`<button class="btn sm" style="margin:6px" data-act="tro82" data-k="${esc(k)}:all" data-v="1">Ещё ${L.length-24}</button>`}</div>`:''}</div>`;};
    const KN={title:'Титулы',cup:'Кубки',medal:'Медали',record:'Рекорды',charter:'Грамоты и пари',clip:'Газетные вырезки',goal:'Цели года'};
    let shelves='';if(mode==='k'){Object.keys(KN).forEach(k=>{const L=T.filter(([t])=>t.kind===k);if(L.length)shelves+=shelf(KN[k],L);});}
    else{const by={};T.forEach(x=>{(by[x[0].y]=by[x[0].y]||[]).push(x);});shelves=Object.keys(by).sort((a,b)=>b-a).map(y=>shelf(y,by[y])).join('');}
    const slots=SL.length?`<div style="margin-top:10px"><span class="label">Пустые места — можно взять</span>${SL.map(o=>`<div class="row small" style="margin-top:4px;padding:6px 8px;border:1px dashed var(--line);border-radius:8px"><span>${o.ic} ${esc(o.t)} — <span class="muted">ещё не ваше · ${MONTHS[(o.when%12+12)%12]} ${1895+Math.floor(o.when/12)}</span></span><button class="btn sm" data-act="tab" data-t="${o.go}">Туда</button></div>`).join('')}</div>`:'';
    return `<section class="card trocab" id="sec-trophies"><div class="row"><h2>🏆 Кабинет трофеев</h2><span class="pill">${T.length}</span></div>
      <div class="chips sm" style="margin-top:6px"><button class="chip ${mode==='y'?'on':''}" data-act="tro80" data-v="y">По годам</button><button class="chip ${mode==='k'?'on':''}" data-act="tro80" data-v="k">По видам</button></div>
      ${T.length?shelves:`<p class="small muted" style="margin-top:6px">Пока пусто: кубки гонок, медали выставок, грамоты пари, таблички рекордов и газетные вырезки появятся здесь.</p>`}${slots}
      <p class="small muted" style="margin-top:6px">Нажмите на трофей — праздник повторится, а газету и кинохронику можно пересмотреть. Достижения — в карточках «Достижения».</p></section>`;}
  catch(e){errQuiet(e);return f0.apply(this,arguments);}};}
