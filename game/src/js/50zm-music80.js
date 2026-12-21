/* ================= 0.80, блок 11: МУЗЫКА — права, своя страна, фонотека, «Сейчас звучит» =================
   ТЗ 8.15 (свободные записи с паспортом), 8.17 (фонотека по эпохам и странам, 👍/👎), 8.35 (музыка своей страны),
   8.55 (подпись Гречанинова прежняя), Р1 (песни со словами — до прослушивания автором не звучат), М6 (строка «Сейчас звучит»).
   Данные — 50zm-music80-data.js (собирает tools/media/music80/gen_data.py): у каждой записи год записи, исполнитель,
   лицензия, страница-источник, страна, вид (запись эпохи / современное исполнение / своя пьеса), отметка сверки со списком Минюста.
   Правило прав (строже Commons): запись свободна, если у неё свободная лицензия правообладателя, это работа ведомства США
   или ей больше 100 лет на 1 января (в США с 2026 года свободны записи по 1925 год, каждый январь — ещё год; игра считает
   это сама по дате на телефоне — новые годы открываются без обновления). Сочинение — народное, автор умер больше 70 лет
   назад или издано в США больше 95 лет назад. Чего не хватает — запись не звучит и в фонотеке помечена «закрыта до …».
   Здесь только обёртки: ядро звука (50-audio.js) не меняется. */
const MUS80_COUNTRIES=['us','uk','fr','de','it','se','cz','ru','jp','kr','cn','in'];
const MUS80_CN={us:'США',uk:'Британия',fr:'Франция',de:'Германия',it:'Италия',se:'Швеция',cz:'Чехословакия',ru:'Россия',jp:'Япония',kr:'Корея',cn:'Китай',in:'Индия'};
const MUS80_FLAG={us:'🇺🇸',uk:'🇬🇧',fr:'🇫🇷',de:'🇩🇪',it:'🇮🇹',se:'🇸🇪',cz:'🇨🇿',ru:'🇷🇺',jp:'🇯🇵',kr:'🇰🇷',cn:'🇨🇳',in:'🇮🇳'};
const MUS80_KIND={rec:'запись эпохи',mod:'современное исполнение',own:'своя пьеса игры',orch:'наша оркестровка свободной мелодии'};
if(typeof MUS80==='undefined')var MUS80={meta:{},add:{},ban:{}};
Object.assign(ST_NAME,{folk:'народная',polka:'полька',classic:'классика',song:'песня'});
Object.assign(ORCH_ST,{folk:'народная',song:'песня'});
// год «сейчас» — по часам телефона (в проверках можно задать MUS80_NOW)
function mus80Year(){return typeof MUS80_NOW==='number'?MUS80_NOW:new Date().getUTCFullYear();}
function mus80Meta(id){return (MUS80.meta&&MUS80.meta[id])||null;}
// с какого года запись свободна (0 — уже); hold — ждёт прослушивания автором (Р1)
function mus80Gate(id){const m=mus80Meta(id);if(!m)return 0;const g=Math.max(m.gate||0,m.cgate||0);return g>mus80Year()?g:0;}
function mus80Held(id){const m=mus80Meta(id);return !!(m&&m.hold)&&!mus80Ok80(id);}
// автор послушал и одобрил — отметка в данных (ok:1) — запись звучит как все
function mus80Ok80(id){const m=mus80Meta(id);return !!(m&&m.ok);}
function mus80Banned(id){return !!(MUS80.ban&&MUS80.ban[id]);}
function mus80Trial(){try{return typeof isTrial==='function'?!!isTrial():/проба/.test(GAME_VER);}catch(_){return false;}}
// ---------- 👍 и 👎 — в настройках телефона, для всех партий (8.17) ----------
const MUS80_MARK_KEY='avt-mus-mark';let MUS80_MARK=null;
function mus80Marks(){if(MUS80_MARK)return MUS80_MARK;try{MUS80_MARK=JSON.parse(localStorage.getItem(MUS80_MARK_KEY)||'{}')||{};}catch(_){MUS80_MARK={};}return MUS80_MARK;}
function mus80Mark(id,v){const M=mus80Marks();if(!v||M[id]===v)delete M[id];else M[id]=v;try{localStorage.setItem(MUS80_MARK_KEY,JSON.stringify(M));}catch(e){errQuiet(e);}AU.sig='';}
function mus80Liked(id){return mus80Marks()[id]==='up';}
function mus80Disliked(id){return mus80Marks()[id]==='down';}
// ---------- поиск на Commons во время игры — выключен ----------
// 0.19–0.77: игра сама искала записи на Commons по 176 названиям (MUSIC_Q) — без года записи, исполнителя и проверки прав;
// среди них были записи 1926–1928 годов, в США ещё не свободные (8.15). С 0.80 звучит только проверенный указатель.
musicLoad=async function(){AU.tracks={};musBuild(true);};
// ---------- дорожки: указатель + новые записи 0.80, без закрытых, без ждущих прослушивания, без 👎 ----------
function mus80Track(id,m,own){const M=mus80Meta(id)||{};
  return {orch:true,own,id,src:own?'music/'+id+'.m4a':MEDIA_REL+'music/'+id+'.m4a',title:m.cap||id,y:m.y||1900,st:m.st||'march',mood:m.mood||'lively',
    by:M.pf||m.by||'',lic:M.lic||m.lic||'',page:M.src||m.page||'',c:M.c||m.c||MUS_C[id]||'',ry:M.ry||null,kind:M.kind||(own?'own':'rec'),cmp:M.cmp||'',nt:M.nt||''};}
// новые записи 0.80 лежат в том же релизе, что и указатель: звучат, когда указатель загрузился (сеть есть)
function mus80All(withHidden){const I=Object.assign({},OWN_MUSIC,ORCH.idx||{},(ORCH.idx&&typeof window!=='undefined'&&window.MUSIC_INDEX&&ORCH.idx===window.MUSIC_INDEX)?(MUS80.add||{}):{}),out=[];
  for(const id in I){const m=I[id];if(!m||m.cue||MUS_BAN[id])continue;const own=/^own_/.test(id);if(!own&&!remoteOk()&&!withHidden)continue;
    const t=mus80Track(id,m,own);t.gate=mus80Gate(id);t.held=mus80Held(id);t.banned=mus80Banned(id);
    if(!withHidden&&(t.gate||t.held||t.banned||mus80Disliked(id)))continue;out.push(t);}
  return out;}
orchTracks=function(){return mus80All(false);};
// ---------- народное и классика не стареют: в 1975 году можно услышать и хамбу 1910 года (гостем) ----------
{const a0=musAgeW;musAgeW=function(t,y){return a0(t.st==='folk'?Object.assign({},t,{st:'classic'}):t,y);};}
// ---------- своя страна — около половины (8.35, п. 4); 👍 — чаще ----------
// Вес своей страны подбирается при каждой сборке плейлиста: сумма весов своих записей ≈ сумме весов всех остальных.
// Если своих записей мало, их доля меньше (не больше 10 % на одну), чтобы одна и та же пьеса не звучала через раз.
// чужая эстрада 0.80 (пьесы страны, сочинённые для игры) — у чужих стран редкий гость: «немного — страны, где продаёте; остальное — мировые хиты»
{const w0=musWeight;musWeight=function(t,s,ctx){let w=w0(t,s,ctx);if(mus80Liked(t.id))w*=2.5;
  if(s&&t.c&&t.c===s.country&&AU.homeK)w*=mus80Fresh(t,s.y)?AU.homeK:(AU.homeK2||1);
  else if(s&&t.c&&t.c!==s.country&&(t.kind==='own'||t.kind==='orch')&&/^m80_/.test(t.id||''))w*=(s.dealers&&(s.dealers[t.c]||0)>0)?0.4:0.06;
  return w;};}
// своя страна усиливается только музыкой своего времени (не старше 25 лет): старые пластинки не воскресают в восьмидесятых
function mus80Fresh(t,y){return y-(t.y||y)<=25;}
function mus80EraList(y){let L=musAll().filter(t=>!(MUS_TO[t.id]&&MUS_TO[t.id]<y));let E=L.filter(t=>t.y<=y+1&&(t.orch||t.y>=y-14));
  if(E.length<5)E=L.filter(t=>t.y<=y+3).sort((a,b)=>b.y-a.y).slice(0,5);const bad=AU.badSrc||{};return E.filter(t=>!bad[t.src]);}
// что попадёт в плейлист «Эпоха» (те же правила, что в musBuild)
function mus80Candidates(s){const y=s?s.y:1900;let L=mus80EraList(y);
  {const real=L.filter(t=>!t.own),fresh=real.filter(t=>t.st!=='classic'&&t.y>=y-12);if(real.length>=6&&fresh.length>=6)L=L.filter(t=>!t.own||t.y>=1955||(s&&t.c&&t.c===s.country));}return L;}
function mus80HomeK(s,ctx){AU.homeK2=1;if(!s||!s.country)return 1;const y=s.y;AU.homeK=1;const L=mus80Candidates(s);
  let hn=0,ho=0,o=0,nh=0;L.forEach(t=>{const w=musWeight(t,s,ctx);if(t.c===s.country){if(mus80Fresh(t,y)){hn+=w;nh++;}else ho+=w;}else o+=w;});
  // своя музыка своего времени — до половины звучащего; своей старой и так больше половины — её реже
  const share=Math.min(0.58,0.12*nh+(ho>0?0.58:0)),tgt=o*share/(1-share);
  if(ho>=tgt){AU.homeK2=Math.max(0.05,Math.min(1,(tgt-hn*0.3)/Math.max(1e-9,ho)));return nh?0.3:1;}
  if(!nh||!(hn>0))return 1;return Math.max(0.3,Math.min(200,(Math.min(tgt,o*Math.min(0.58,0.12*nh)/(1-Math.min(0.58,0.12*nh))+ho)-ho)/hn));}
// правило 0.29 «свои пьесы — только когда записей эпохи мало» — теперь только для ранних своих пьес без страны: пьесы после 1955 года
// и пьесы своей страны — музыка своего времени и своей страны, их записи эпохи не вытесняют (копия musBuild из 50-audio.js с этой правкой
// и с подбором веса своей страны)
musBuild=function(start){
  try{const c0=AU.on.mode==='all'?'calm':musMoment(G);AU.homeK=AU.on.mode==='all'?1:mus80HomeK(G,c0);if(AU.on.mode==='all')AU.homeK2=1;}catch(e){AU.homeK=1;AU.homeK2=1;errQuiet(e);}   // своя страна — около половины (8.35)
  const y=G?G.y:1895;let L=musAll();
  if(AU.on.mode!=='all'){L=L.filter(t=>!(MUS_TO[t.id]&&MUS_TO[t.id]<y));let E=L.filter(t=>t.y<=y+1&&(t.orch||t.y>=y-14));if(E.length<5)E=L.filter(t=>t.y<=y+3).sort((a,b)=>b.y-a.y).slice(0,5);if(E.length<3)E=L.slice().sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y)).slice(0,4);L=E;}
  {const bad=AU.badSrc||{};L=L.filter(t=>!bad[t.src]);}
  if(AU.on.mode!=='all'){const real=L.filter(t=>!t.own),fresh=real.filter(t=>t.st!=='classic'&&t.y>=y-12);if(real.length>=6&&fresh.length>=6)L=L.filter(t=>!t.own||t.y>=1955||(G&&t.c&&t.c===G.country));}
  const ctx=AU.on.mode==='all'?'calm':musMoment(G);AU.ctx0=ctx;AU.shuf=AU.shuf||(Math.random()*1e9|0);
  const rnd=mulberry32(hashStr(AU.on.mode+y+(G?G.country:'')+ctx)+AU.shuf);
  L=L.map(t=>({t,k:Math.pow(rnd(),1/Math.max(0.01,musWeight(t,G,ctx)))})).sort((a,b)=>b.k-a.k).map(o=>o.t);
  if(typeof musFresh==='function')L=musFresh(L);
  if(typeof musCycle==='function')L=musCycle(L,G,ctx,rnd);
  // 0.29: первой звучит запись эпохи, а не своя мелодия игры
  if(start&&!L.cyc){const k=L.findIndex(t=>!t.own);if(k>0)L.unshift(L.splice(k,1)[0]);}
  const cur=AU.pl[AU.idx],sig=L.map(t=>t.title).sort().join('|');
  if(sig===AU.sig&&!start)return;AU.sig=sig;AU.pl=L;
  const k=cur?L.findIndex(t=>t.title===cur.title):-1;
  if(k>=0)AU.idx=k;else{AU.idx=0;if(!start&&cur&&!cur.synth&&AU.el&&!AU.el.paused){AU.pl.splice(0,0,cur);}else musicPlay(true);}
  musUI();
};
musMode=function(){AU.on.mode=AU.on.mode==='all'?'era':'all';try{localStorage.setItem('avt-audio',JSON.stringify(AU.on));}catch(e){errQuiet(e);}AU.sig='';musBuild(true);toast(AU.on.mode==='all'?'Вся фонотека, все годы':'Музыка своего времени и своей страны');};
// ---------- «Сейчас звучит» (М6): название, исполнитель, год записи, страна; нажатие — справка, «Дальше», 👍, 👎 ----------
function mus80Year4(t){return t.ry||t.y||'';}
function mus80Line(t){if(!t)return '';if(t.synth)return t.title;const by=t.by&&!t.title.includes(t.by)?' — '+t.by:'';const yr=t.ry?' · запись '+t.ry:'';
  return (t.c&&MUS80_FLAG[t.c]?MUS80_FLAG[t.c]+' ':'')+t.title+by+yr;}
{const u0=musUI;musUI=function(){u0();try{const tr=musCur();if(tr&&!tr.synth)document.querySelectorAll('.plTitle').forEach(e=>{e.textContent=mus80Line(tr);e.setAttribute('role','button');e.setAttribute('aria-label','Сейчас звучит: '+mus80Line(tr));});}catch(e){errQuiet(e);}};}
function mus80About(t){const a=[];
  a.push(MUS80_KIND[t.kind]||'запись');if(t.ry)a.push('запись '+t.ry+' года');if(t.y&&t.kind!=='own')a.push('сочинение '+t.y+' года');
  if(t.c)a.push(MUS80_CN[t.c]);return a.join(' · ');}
function mus80Info(t){if(!t)return '<p class="small muted">Сейчас ничего не звучит.</p>';const M=mus80Meta(t.id)||{};
  return `<p style="margin-top:6px"><b>${esc(t.title)}</b></p><p class="small" style="margin-top:4px">${esc(t.by||'')}</p><p class="small muted" style="margin-top:4px">${esc(mus80About(t))}</p>`
   +(t.nt?`<p class="small" style="margin-top:6px">${esc(t.nt)}</p>`:'')
   +`<p class="small muted" style="margin-top:6px">Права: ${esc(t.lic||'—')}${t.page?` · <a class="credit" style="display:inline;padding:0" href="${esc(t.page)}" target="_blank" rel="noopener">страница записи</a>`:''}${M.mj?' · сверено со списком Минюста '+esc(M.mj):''}</p>`;}
function mus80MarkBtns(id){const v=mus80Marks()[id];return `<button class="btn sm ${v==='up'?'primary':''}" data-m80="up" data-id="${esc(id)}" aria-label="Нравится">👍</button><button class="btn sm ${v==='down'?'primary':''}" data-m80="down" data-id="${esc(id)}" aria-label="Больше не играть">👎</button>`;}
function mus80OpenNow(){const t=musCur();openSheet(`<div class="row"><h2>Сейчас звучит</h2>${X}</div><div id="m80now">${mus80Info(t)}</div>
  <div class="btns" style="margin-top:10px"><button class="btn" data-m80="next">Дальше ⏭</button>${t&&!t.synth?mus80MarkBtns(t.id):''}<button class="btn" data-m80="lib">Фонотека</button></div>
  <p class="small muted" style="margin-top:8px">👍 — звучит чаще, 👎 — больше не звучит ни в этой партии, ни в следующих (отметку можно снять в фонотеке).</p>`);}
// ---------- фонотека (8.17, 8.35 п. 5): эпоха, страна, список; нажал — играет ----------
const MUS80_LIB={dec:0,c:'',fav:0};
function mus80Dec(t){const y=t.ry&&t.kind==='rec'?t.ry:t.y;return Math.max(1890,Math.min(1990,Math.floor((y||1900)/10)*10));}
function mus80Counts(){const A=mus80All(true),pub=A.filter(t=>!t.held&&!t.banned);return {rec:pub.filter(t=>!t.own&&!t.gate).length,own:pub.filter(t=>t.own).length,gate:pub.filter(t=>t.gate).length,held:A.filter(t=>t.held).length,
  cs:new Set(pub.filter(t=>t.c&&!t.gate).map(t=>t.c)).size};}
function mus80InfoHTML(){const n=mus80Counts();return `<p class="small muted" style="margin-top:4px">В фонотеке ${n.rec} записей из общественного достояния и по свободным лицензиям (Wikimedia Commons) и ${n.own} своих пьес игры; музыка ${n.cs} ${word82(n.cs,'стран','g')}. Свои пьесы вшиты в игру и звучат без интернета.${n.gate?` Ещё ${n.gate} записей откроются, когда станут свободными в США (каждое 1 января).`:''} Плейлист «Эпоха» — музыка своего времени, примерно половина — своей страны.</p>`;}
function mus80LibList(){const y=G?G.y:1900;if(!MUS80_LIB.dec)MUS80_LIB.dec=Math.max(1890,Math.min(1990,Math.floor(y/10)*10));if(MUS80_LIB.c===''&&G&&G.country)MUS80_LIB.c=G.country;
  const trial=mus80Trial();let L=mus80All(true).filter(t=>!t.banned&&(trial||!t.held));
  if(MUS80_LIB.fav)L=L.filter(t=>mus80Liked(t.id));else{L=L.filter(t=>mus80Dec(t)===MUS80_LIB.dec);if(MUS80_LIB.c&&MUS80_LIB.c!=='all')L=L.filter(t=>t.c===MUS80_LIB.c);}
  L.sort((a,b)=>(a.ry||a.y)-(b.ry||b.y)||String(a.title).localeCompare(String(b.title)));
  const cur=musCur();
  const rows=L.map(t=>`<div class="row" style="gap:6px;margin-top:6px;align-items:flex-start"><button class="chip" style="flex:1;text-align:left" data-m80="play" data-id="${esc(t.id)}" ${t.gate||t.held&&!trial?'disabled':''}>${cur&&cur.id===t.id?'♪ ':'▶ '}<b>${esc(t.title)}</b><br><span class="small muted">${esc([t.by||(t.own?'оркестр игры':''),mus80Year4(t),MUS80_KIND[t.kind]||'',t.c?MUS80_CN[t.c]:''].filter(Boolean).join(' · '))}${t.gate?(t.gate>=9000?' · закрыта: год записи не установлен':' · закрыта до 1 января '+t.gate+' (в США ещё не свободна)'):''}${t.held?' · ждёт прослушивания автором':''}</span></button>${mus80MarkBtns(t.id)}</div>`).join('');
  return rows||'<p class="small muted" style="margin-top:6px">Здесь пока пусто.</p>';}
function mus80LibHTML(){const y=G?G.y:1900;if(!MUS80_LIB.dec)MUS80_LIB.dec=Math.max(1890,Math.min(1990,Math.floor(y/10)*10));
  const decs=[];for(let d=1890;d<=1990;d+=10)decs.push(d);
  return `<div id="m80lib"><div class="label" style="margin-top:14px">Фонотека</div><div class="btns" style="margin-top:6px;flex-wrap:wrap">${decs.map(d=>`<button class="btn sm ${!MUS80_LIB.fav&&MUS80_LIB.dec===d?'primary':''}" data-m80="dec" data-v="${d}">${d}-е</button>`).join('')}<button class="btn sm ${MUS80_LIB.fav?'primary':''}" data-m80="fav">Избранное</button></div>
  <div class="btns" style="margin-top:6px;flex-wrap:wrap"><button class="btn sm ${MUS80_LIB.c==='all'?'primary':''}" data-m80="cty" data-v="all">Все страны</button>${MUS80_COUNTRIES.map(c=>`<button class="btn sm ${MUS80_LIB.c===c?'primary':''}" data-m80="cty" data-v="${c}">${MUS80_FLAG[c]} ${MUS80_CN[c]}</button>`).join('')}</div>
  <div id="m80list">${mus80LibList()}</div></div>`;}
function mus80NowHTML(){const t=musCur();return `<div class="label" style="margin-top:14px">Сейчас звучит</div><div class="row" style="gap:6px;margin-top:6px"><button class="chip" style="flex:1;text-align:left" data-m80="now">${t?esc(mus80Line(t)):'—'}</button>${t&&!t.synth?mus80MarkBtns(t.id):''}<button class="btn sm" data-m80="next" aria-label="Дальше">⏭</button></div>`;}
// «Об игре → Авторы и лицензии» (8.17): список всех мелодий — год, исполнитель, вид, лицензия, сверка со списком Минюста
function mus80CreditsHTML(){const L=mus80All(true).filter(t=>!t.banned).sort((a,b)=>(a.ry||a.y)-(b.ry||b.y));
  return `<details style="margin-top:6px"><summary class="small" style="cursor:pointer;color:var(--brass)">Музыка — ${L.length} ▾</summary><div class="small" style="margin-top:6px">${L.map(t=>{const M=mus80Meta(t.id)||{};
    return `<div style="margin-top:4px">${t.page?`<a class="credit" style="display:inline;padding:0" href="${esc(t.page)}" target="_blank" rel="noopener">${esc(t.title)}</a>`:esc(t.title)} — ${esc([t.by,mus80Year4(t),MUS80_KIND[t.kind],t.lic].filter(Boolean).join(', '))}${M.mj?' · список Минюста: сверено '+esc(M.mj):''}</div>`;}).join('')}</div></details>`;}
aboutMusCredits=function(){const n=mus80Counts();return `${n.rec} записей эпохи и современных исполнений — общественное достояние и свободные лицензии (CC0, CC BY, CC BY-SA; авторы — в фонотеке), ${n.own} своих пьес игры`;};
// в настройках: «Сейчас звучит» и фонотека — для всех; служебный список «что звучит» — только в пробной сборке (8.16)
// служебный список «что звучит» (0.51) остаётся как был: прятать служебное в обычной сборке — общее правило 8.16 (блок 6)
{const n0=auNowHTML;auNowHTML=function(){let h='';try{h=mus80NowHTML()+mus80LibHTML();}catch(e){errQuiet(e);}return h+n0();};}
function mus80PlayId(id){const t=mus80All(true).find(x=>x.id===id);if(!t||t.gate||(t.held&&!mus80Trial()))return;auInit&&auInit();
  const k=AU.pl.findIndex(x=>x.id===id);if(k>=0){AU.idx=(k-1+AU.pl.length)%AU.pl.length;}else{AU.pl.splice(AU.idx+1,0,t);}musNext(1,true);}
function mus80Refresh(){const l=document.getElementById('m80list');if(l)l.innerHTML=mus80LibList();
  document.querySelectorAll('[data-m80=up],[data-m80=down]').forEach(b=>{const v=mus80Marks()[b.dataset.id];b.classList.toggle('primary',v===b.dataset.m80);});}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{try{
  const tt=e.target&&e.target.closest?e.target.closest('.plTitle'):null;if(tt){mus80OpenNow();return;}
  const b=e.target&&e.target.closest?e.target.closest('[data-m80]'):null;if(!b||b.disabled)return;const a=b.dataset.m80,id=b.dataset.id;
  if(a==='up'||a==='down'){mus80Mark(id,a);if(a==='down'&&musCur()&&musCur().id===id)musNext(1,true);mus80Refresh();return;}
  if(a==='next'){auInit&&auInit();musNext(1,true);setTimeout(()=>{const n=document.getElementById('m80now');if(n)n.innerHTML=mus80Info(musCur());mus80Refresh();},300);return;}
  if(a==='play'){mus80PlayId(id);setTimeout(mus80Refresh,300);return;}
  if(a==='dec'){MUS80_LIB.dec=+b.dataset.v;MUS80_LIB.fav=0;}else if(a==='cty'){MUS80_LIB.c=b.dataset.v;MUS80_LIB.fav=0;}else if(a==='fav'){MUS80_LIB.fav=MUS80_LIB.fav?0:1;}
  else if(a==='now'){mus80OpenNow();return;}else if(a==='lib'){openSettings();return;}
  const box=document.getElementById('m80lib');if(box)box.outerHTML=mus80LibHTML();
}catch(err){errQuiet(err);}});
