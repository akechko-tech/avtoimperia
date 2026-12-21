/* ================= 0.81 · трассы: 81.22, 81.38 п. 1–2, 81.46 — серии, отдельные Гран-при, напоминания о гонках =================
   81.22 (партия «Вольво» 1932): «Сезон Гран-при — Нет», а «Дальше» зовёт на Гран-при Монако. Монако 1932 года — отдельная гонка,
     у Монако нет страны (intl), и она приходила «по региону». Теперь в «Сериях сезона» — строка «Отдельные Гран-при вне серий:
     Звать / Не звать»; по умолчанию — как решено о «Сезоне Гран-при» (нет такого сезона — «Звать»), гонка своей страны — «Звать».
     Серии, у которых нет ни одного этапа в стране присутствия, в «Сериях сезона» не предлагаются (были: «Национальный чемпионат
     AAA» у «Вольво», продающей только в Швеции) — одна строка «ещё за рубежом: …» с причиной.
   81.38 п. 1 (Первый автозавод 1961–1962): решение «Едем» / «Нет» о серии переносится на следующие годы, пока игрок не сменит.
   81.46 (решение автора 14 декабря: «Если не на чем ехать, не надо напоминать»):
     • совет «Впереди Гран-при, а формульной машины нет» (formulaTip) из «Дел» убран — это тоже напоминание о гонке без машины;
     • совет «Открыта запись» — «возможность» (не уступает вечным советам), все открытые записи с допущенной машиной — одной строкой;
     • строка «Гонки сезона» — ближайшая гонка, куда машина подходит. */
function serPrev81(s,y,id){const S=s&&s.ser80;if(!S)return undefined;for(let yy=y-1;yy>=y-30&&yy>=1895;yy--){const R=S[yy];if(R&&R[id]!==undefined)return !!R[id];}return undefined;}
{const f0=serDefault80;serDefault80=function(s,y,id){try{const v=serPrev81(s,y,id);if(v!==undefined)return v;}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// отдельный Гран-при: гонка Гран-при, не входящая ни в один чемпионат, кроме газетного «Сезона Гран-при»
function gpAlone81(rc){if(!rc||rc.match||rc.dx||rc.ser81)return false;
  let gp=false;try{gp=typeof formulaRace==='function'&&formulaRace(rc);}catch(e){errQuiet(e);}
  if(!gp)gp=/^Гран-при/.test(rc.name||'')&&['circuit','road'].includes(rc.t);if(!gp)return false;
  try{return raceChamps(rc).filter(id=>id!=='gp').length===0;}catch(e){errQuiet(e);return false;}}
function gpxOn81(s,y){const S=s&&s.ser80&&s.ser80[y];if(S&&S.gpx!==undefined)return !!S.gpx;const v=serPrev81(s,y,'gpx');if(v!==undefined)return v;
  try{if(CHAMPS.gp&&CHAMPS.gp.years(y)&&RACES.some(r=>r.y===y&&serOf80(r)==='gp'))return serJoined80(s,y,'gp');}catch(e){errQuiet(e);}return true;}
function gpxAsk81(s,rc){if(!s||s.mode==='racer'||!gpAlone81(rc))return true;const S=s.ser80&&s.ser80[rc.y];
  if((rc.host||rc.c)===s.country&&!(S&&S.gpx!==undefined)&&serPrev81(s,rc.y,'gpx')===undefined)return true;   // своя страна — зовём, пока игрок не сказал «Не звать»
  return gpxOn81(s,rc.y);}
{const f0=raceEligible;raceEligible=function(r,s){return f0.apply(this,arguments)&&gpxAsk81(s,r);};}
// «Серии сезона»: только серии с этапом в стране присутствия (или уже выбранные); отдельные Гран-при — своей строкой
function serNear81(s,y,id){try{return RACES.some(r=>r.y===y&&serOf80(r)===id&&racePresent81(r,s));}catch(e){errQuiet(e);return true;}}
serCard80=function(s){if(!s||s.mode==='racer')return '';const y=s.m>=10?s.y+1:s.y,ids=[...new Set(RACES.filter(r=>r.y===y).map(serOf80).filter(Boolean))];
  const S=s.ser80&&s.ser80[y]||{},near=ids.filter(id=>serNear81(s,y,id)||S[id]===true||serPrev81(s,y,id)===true),far=ids.filter(id=>!near.includes(id));
  const gx=RACES.filter(r=>r.y===y&&gpAlone81(r)),gOn=gpxOn81(s,y);if(!near.length&&!gx.length)return '';
  const chips=(k,on,a,b)=>`<div class="chips"><button class="chip ${on?'on':''}" data-act="ser80" data-k="${esc(k)}" data-y="${y}" data-v="1">${a}</button><button class="chip ${on?'':'on'}" data-act="ser80" data-k="${esc(k)}" data-y="${y}" data-v="0">${b}</button></div>`;
  return `<section class="card" id="sec-ser80"><h2>Серии сезона ${y}</h2><p class="small muted" style="margin-top:4px">Гонки своей страны и стран, где вы продаёте, приходят сами. Серии с этапами по всему миру — по вашему решению: тогда приходят все этапы. Решение держится и на следующие сезоны, пока вы его не смените.</p>
    ${near.map(id=>{const on=serJoined80(s,y,id),n=RACES.filter(r=>r.y===y&&serOf80(r)===id).length,nm=CHAMPS[id]?CHAMPS[id].name(y):id;
      return `<div class="row" style="margin-top:6px"><div><b>${esc(nm)}</b><p class="small muted">${n} ${plural(n,'этап','этапа','этапов')} · взносы и перевозки ≈ ${money(serCost80(s,y,id))}</p></div>${chips(id,on,'Едем','Нет')}</div>`;}).join('')}
    ${gx.length?`<div class="row" style="margin-top:6px"><div><b>Отдельные Гран-при вне серий</b><p class="small muted">${gx.length} ${plural(gx.length,'гонка','гонки','гонок')}: ${esc(gx.slice(0,4).map(shortRace).join(', '))}${gx.length>4?'…':''} — звать в «Дела» и «Дальше» или нет${gx.some(r=>(r.host||r.c)===s.country)?'; гонку своей страны зовём, пока не скажете «Не звать»':''}</p></div>${chips('gpx',gOn,'Звать','Не звать')}</div>`:''}
    ${far.length?`<p class="small muted" style="margin-top:6px">Ещё за рубежом: ${esc(far.map(id=>CHAMPS[id]?CHAMPS[id].name(y):id).join(', '))} — ни одного этапа в странах, где вы продаёте; серия откроется, когда там появятся ваши дилеры или ввоз.</p>`:''}</section>`;};
// 81.46: советы о гонках — только при допущенной машине; запись — «возможность», все открытые записи — одной строкой
function raceOpenMine81(s){try{return RACES.filter(r=>raceOpen(r,s)&&raceEligible(r,s)&&!raceWarBlocked(r,s)&&!s.cres[r.key]&&s.raceDone[r.key]===undefined&&raceCarsFor(s,r).length).sort((a,b)=>a.m-b.m||(a.d||0)-(b.d||0));}catch(e){errQuiet(e);return [];}}
{const f0=adviceList;adviceList=function(s){const L=f0.apply(this,arguments);try{
    for(let i=L.length-1;i>=0;i--){const t=L[i];if(t&&t.icon==='🏎'&&/^Впереди «/.test(String(t.text||'')))L.splice(i,1);}   // formulaTip — напоминание о гонке без машины
    const t=L.find(x=>x&&x.icon==='🏁'&&/^Открыта запись на гонку/.test(String(x.text||'')));
    if(t){const R=raceOpenMine81(s);if(R.length>1){const day=r=>{try{return raceDay80(r);}catch(_){return MONTHS_P?MONTHS_P[r.m]:'';}};
        t.text=`Открыта запись: ${R.slice(0,4).map(r=>`«${r.name}» (${day(r)})`).join(', ')}${R.length>4?` и ещё ${R.length-4}`:''}. Победа — слава марке и покупатели.`;}
      t.race81=1;}}catch(e){errQuiet(e);}return L;};adviceList.orig=f0.orig||f0;}   // текст исходной функции — для проверок (v51)
{const f0=tipOpp;tipOpp=function(t){return f0.apply(this,arguments)||!!(t&&t.icon==='🏁'&&(t.race81||/^Открыта запись/.test(String(t.text||''))));};}
// строка «Гонки сезона»: ближайшая гонка, куда машина подходит
function raceNextMine81(s){try{const t0=mi(s);let best=null;
    for(const r of RACES){if(r.y<s.y||r.y>s.y+1)continue;const t=(r.y-1895)*12+r.m;if(t<t0||(best&&t>=best.t))continue;
      if(s.cres[r.key]||s.raceDone[r.key]!==undefined||raceWarBlocked(r,s))continue;
      if(!raceEligible(r,s)||!raceCarsFor(s,r).length)continue;best={r,t};}
    return best?best.r:null;}catch(e){errQuiet(e);return null;}}
{const f0=raceAutoLine;raceAutoLine=function(s){const h=f0.apply(this,arguments);try{if(!h||!/по вашей заявке/.test(h))return h;const r=raceNextMine81(s);if(!r)return h;
    return h.replace('по вашей заявке',`по вашей заявке · ближайшая ваша — «${esc(r.name)}», ${r.y===s.y&&r.m===s.m?'в этом месяце':'в '+MONTHS_P[r.m]+(r.y!==s.y?' '+r.y+' года':'')}`);}catch(e){errQuiet(e);return h;}};}
// карточка гонки: отдельный Гран-при при «Не звать» — так и написано (переключить — в «Сериях сезона»)
{const f0=raceStatus;raceStatus=function(rc,s){const S=f0.apply(this,arguments);try{if(s&&!gpxAsk81(s,rc)&&!(s.raceDone&&s.raceDone[rc.key]!==undefined)&&!(s.cres&&s.cres[rc.key]))return ['Не зовём: «Отдельные Гран-при — Не звать»','muted',false];}catch(e){errQuiet(e);}return S;};}
/* П-2, 8.8: годы гоночных марок на рынке пилотов — сверены (было «по памяти»). Источники — research/0.81/rbrand/years.tsv:
   Bugatti — первая гонка Гран-при Франции 1911 (Фридерик, 2-е место), до 1939; Alfa Romeo — «Тарга Флорио» 1911; Ferrari — Scuderia Ferrari
   основана 16 ноября 1929 года, первая гонка — «Милле Милья» 1930 (на Alfa Romeo; сайт Ferrari, музей Alfa Romeo); Mercedes-Benz —
   заводская команда снова с 1988 года (Sauber — официальная команда Mercedes, спортивные машины 1988–1991; моторы «Формулы-1» с 1994);
   Cooper и BRM — «Формула-1» с 1950 года; Tyrrell — с 1968 года (Matra International, Tyrrell Racing Organisation с 1970; сайт Tyrrell,
   Википедия). Остальные (Maserati 1926–1957, Auto Union 1934–1939, Vanwall 1954–1960, Lotus 1958–1994, Brabham 1962–1992, McLaren с 1966,
   Williams с 1977, Porsche с 1951) — совпали. */
{const fix={Bugatti:[1911,1939],'Alfa Romeo':[1911,1987],Ferrari:[1930,1999],Cooper:[1950,1969],BRM:[1950,1977],Tyrrell:[1968,1998]};
  RBRAND80.forEach(b=>{const f=fix[b[0]];if(f){b[1]=f[0];b[2]=f[1];}if(b[0]==='Mercedes-Benz'&&b[1]===1993)b[1]=1988;});}
