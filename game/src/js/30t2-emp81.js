/* ===== 0.81 (ТЗ 81.5): «Империя» — порядок подразделов, карточки достижений по образцу автора, гонки — только высший результат =====
   Слово автора 12 декабря: «В „Империи“ разделы должны сворачиваться. Первой — где мы сейчас, потом вызовы, потом красивые ачивки,
   бесконечный список выигранных гонок ниже, но сжатый: трофей — когда выиграл его, в какие годы. Берём только самые высокие
   достижения… Сортирую гонки по престижности. Все остальные разделы ниже».
   1. Порядок: «Где мы сейчас» → «Вызовы» → «Достижения» → «Гонки» → остальное (титулы, наследие, трофеи, фильм и газеты, хроника).
      Каждый подраздел сворачивается (81.4); первые три раскрыты, «Гонки» — свёрнутой строкой с главной цифрой.
   2. Достижения — карточками по образцу автора (research/0.81/obrazcy/): рамка и ярлык редкости (обычная — серебристая, редкая —
      синяя, легендарная — золотая со свечением), эмблема своей фирмы, крупная цифра и подпись, рисунок по теме (своя машина или
      мотоцикл), внизу — название и когда получено; не взятые — тёмные, с условием; «N из M» в заголовке. Содержание — свои цифры
      фирмы, чужих марок и эмблем нет (П-3 п. 3).
   3. Гонки — одна строка на гонку, где был подиум: высшее место за партию (золото, серебро, бронза) и годы только этого места;
      порядок — по престижу гонки (PRESTIGE81, ступени 1–4 — список автору на проверку), внутри ступени — лучшее место, затем
      гонка с бо́льшим числом лет; первые 10 и «Показать все»; нажатие — все результаты фирмы в этой гонке по годам.
      Результаты копятся из журнала гонок партии (s.rbest81) — у старой партии один раз из того, что есть в журнале (до 300 строк). */
// ---- престиж гонок ----
const PRESTIGE81_1=['lemans','indy','monaco','mille','targa'];
const PRESTIGE81_2=['gpacf','itgp','degp','begp','bgp','czgp','swissgp','nlgp','segp','esgp','argp','ptgp','magp','usgp','brgp','jpgp','tripoli','gb1900','gb1903','gb1904','gb1905','vanderbilt','savannah','dieppe','lyon1914','lm1921','brescia','monza1922','europe1924','avus1926','nurb1927','bgp1926','kaiser','pbp','chicago','pmp','pap','pb1901','pv1902','pm1903','peking','nyparis','tdf'];
const PRESTIGE81_3=['mcrally','safari','dakar','tt','spa24','daytona24','sebring','nurb1000','alpen','panam','acerbo','acerbo1924','pikes','eifel','tamagawa','sewinter','brooklands','jcc200','henry','herkomer','glidden'];
function prestige81(id,name){if(PRESTIGE81_1.includes(id))return 1;if(PRESTIGE81_2.includes(id)||/^Гран-при|Большой приз|Кубок Гордона/.test(name||''))return 2;if(PRESTIGE81_3.includes(id)||/ралли|Ралли|Турист Трофи|24 часа|12 часов/.test(name||''))return 3;return 4;}
const PRESTIGE81_NAME={1:'гонки мирового значения',2:'Гран-при и большие призы',3:'национальные гонки и ралли',4:'остальные'};
const RACE_YEARS81={};function raceYears81(id){if(RACE_YEARS81[id]==null){try{RACE_YEARS81[id]=RACES.filter(r=>r.id===id).length;}catch(e){RACE_YEARS81[id]=0;}}return RACE_YEARS81[id];}
// ---- лучшие результаты: копятся из журнала гонок ----
function rb81Id(e){return String(e.key||'').replace(/-\d{4}$/,'')+(e.cls==='moto'?'·moto':'');}
function rb81Sync(s){if(!s||!s.raceLog)return;const B=s.rbest81=s.rbest81||{},seen=s.rb81seen=s.rb81seen||{};
  for(const e of s.raceLog){const sig=(e.key||'')+(e.cls||'');if(!e.key||seen[sig])continue;seen[sig]=1;const id=rb81Id(e),p=+e.place||0;
    const r=B[id]=B[id]||{n:String(e.name||'').trim(),all:[]};r.all.push([e.y,p,e.model||'']);if(r.all.length>80)r.all.shift();}}
function rb81Rows(s){rb81Sync(s);const B=s.rbest81||{},out=[];for(const id in B){const r=B[id],P=r.all.filter(x=>x[1]>=1&&x[1]<=3);if(!P.length)continue;
  const best=Math.min(...P.map(x=>x[1])),yrs=[...new Set(P.filter(x=>x[1]===best).map(x=>x[0]))].sort((a,b)=>a-b),base=id.replace('·moto','');
  out.push({id,n:r.n,best,yrs,tier:prestige81(base,r.n),held:raceYears81(base)});}
  return out.sort((a,b)=>a.tier-b.tier||a.best-b.best||b.held-a.held||b.yrs.length-a.yrs.length||a.n.localeCompare(b.n));}
const MEDAL81={1:['🥇','золото'],2:['🥈','серебро'],3:['🥉','бронза']};
function rbestCard81(s){if(!s||s.mode==='racer')return '';const R=rb81Rows(s);if(!R.length)return '';const all=isOpen('rb81all',false),L=all?R:R.slice(0,10),g=R.filter(r=>r.best===1).length;
  const rows=L.map(r=>`<button class="rb81" data-act="rb81" data-k="${esc(r.id)}"><span class="rb81-m">${MEDAL81[r.best][0]}</span><span class="rb81-t"><b>${esc(r.n)}</b><small>${MEDAL81[r.best][1]} · ${r.yrs.join(', ')}</small></span><span class="small muted">${r.tier}</span></button>`).join('');
  return foldCard('rbest81',false,`<h2>Гонки</h2><span class="pill ${g?'good':'muted'}">гонок с подиумом — ${R.length}${g?`, с победой — ${g}`:''}</span>`,
    `<p class="small muted" style="margin-top:4px">Одна строка на гонку: высшее место за партию и годы только этого места. Порядок — по уровню гонки (1 — ${PRESTIGE81_NAME[1]}, 2 — ${PRESTIGE81_NAME[2].toLowerCase()}, 3 — ${PRESTIGE81_NAME[3]}, 4 — ${PRESTIGE81_NAME[4]}).</p><div class="rb81s">${rows}</div>${R.length>10?`<button class="linkbtn small" style="margin-top:6px" data-act="fold" data-k="rb81all" data-def="0">${all?'свернуть список':`показать все ${R.length}`}</button>`:''}`,
    `${R.length} ${plural(R.length,'гонка','гонки','гонок')} с подиумом${R[0]?` · выше всех: ${R[0].n} — ${MEDAL81[R[0].best][1]}`:''}`);}
function rbSheet81(s,id){rb81Sync(s);const r=(s.rbest81||{})[id];if(!r)return;const all=r.all.slice().sort((a,b)=>a[0]-b[0]);
  openSheet(`<div class="row"><h2>${esc(r.n)}</h2><button class="btn sm" data-act="close">✕</button></div><p class="small muted" style="margin-top:4px">Все результаты фирмы в этой гонке (что есть в журнале гонок партии).</p>
    <table class="pl" style="margin-top:8px"><tr><th>Год</th><th>Место</th><th>Машина</th></tr>${all.map(x=>`<tr><td>${x[0]}</td><td>${x[1]>=1&&x[1]<=3?MEDAL81[x[1]][0]+' ':''}${x[1]||'сход'}</td><td>${esc(x[2])}</td></tr>`).join('')}</table>`);}
// ---- карточки достижений по образцу ----
const RARE81=[['обычная','#b8c2cc','r1'],['редкая','#5c8df6','r2'],['легендарная','#e8b923','r3']];
function rare81(lv){return RARE81[lv>=4?2:lv>=2?1:0];}
const PL81={wins:['победа','победы','побед'],cars:['машина','машины','машин'],motos:['мотоцикл','мотоцикла','мотоциклов'],records:['рекорд','рекорда','рекордов'],air:['победа','победы','побед'],titles:['титул','титула','титулов']};
function w81(k,n,A){const F=PL81[k];return F&&n<1000?plural(n,F[0],F[1],F[2]):A[2];}
function emblem81(s){const nm=String(s.company||'').replace(/[«»"]/g,'').trim(),ini=nm.split(/[\s-]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'A',col=(s.models&&s.models[0]&&s.models[0].paint)||'#b03a2e';
  return `<span class="emb81" style="background:${col}">${esc(ini)}</span>`;}
function achDate81(s,k,lv){const d=s.ach81d&&s.ach81d[k]&&s.ach81d[k][lv];return d?`${MONTHS_N?MONTHS_N[d.m]:''} ${d.y}`.trim():'';}
function achPic81(s,k){try{const md=(s.models||[]).filter(m=>m.status==='prod'||m.status==='sale'||m.status==='off').find(m=>k==='motos'?isMoto(m):!isMoto(m));if(md&&(k==='cars'||k==='wins'||k==='motos'||k==='export'||k==='share'))return `<span class="ach81-pic">${carArt(md,{thumb:1})}</span>`;}catch(e){errQuiet(e);}return '';}
achCardHTML80=function(s){if(!s||s.mode==='racer')return '';if(!s.ach80)achCheck80(s);const K=Object.keys(ACH80_K);
  const cards=K.map(k=>{const lv=achLv80(s,k),A=ACH80_K[k],v=achVal80(s,k),S=ACH80_STEPS[k];
    if(lv<0)return `<button class="ach81 off" data-act="ach80" data-k="${k}"><span class="ach81-r">не взято</span><span class="ach81-ic">${A[0]}</span><b class="ach81-n">${achNum80(k,S[0])}</b><small class="ach81-c">${esc(w81(k,S[0],A))}</small><small class="ach81-f">${esc(A[1])}: первая ступень · у вас ${achNum80(k,Math.round(v))}</small></button>`;
    const R=rare81(lv),n=S[lv],dt=achDate81(s,k,lv);
    return `<button class="ach81 ${R[2]}" data-act="ach80" data-k="${k}" style="--rc:${R[1]}"><span class="ach81-r">${R[0]}</span>${emblem81(s)}<span class="ach81-ic">${A[0]}</span>${achPic81(s,k)}<b class="ach81-n">${achNum80(k,n)}</b><small class="ach81-c">${esc(w81(k,n,A))}</small><small class="ach81-f"><b>${esc(String(s.company||''))}: ${achNum80(k,n)} ${esc(w81(k,n,A))}</b>${dt?` · ${dt}`:''}</small><small class="ach81-h">${esc(achCmp80(s,k,n))}</small></button>`;}).join('');
  const got=K.filter(k=>achLv80(s,k)>=0).length;
  return `<section class="card" id="fc-ach80"><div class="row"><h2>Достижения</h2><span class="pill ${got?'good':'muted'}">${got} из ${K.length}</span></div>
    <div class="ach81s">${cards}</div><p class="small muted" style="margin-top:6px">Одна карточка на показатель — высшая ступень. Нажмите — вся лестница и с кем вы вровень в истории.</p></section>`;};
// когда взята ступень — запоминаем месяц (для подписи «когда получено»)
{const f0=achCheck80;achCheck80=function(s){const was={};try{for(const k in ACH80_K)was[k]=s.ach80&&s.ach80[k]!=null?s.ach80[k]:-1;}catch(e){errQuiet(e);}const r=f0.apply(this,arguments);
  try{const first=!Object.keys(was).some(k=>was[k]>=0)&&!s.ach81d;s.ach81d=s.ach81d||{};for(const k in ACH80_K){const lv=s.ach80[k]!=null?s.ach80[k]:-1;if(lv>was[k]&&!first){s.ach81d[k]=s.ach81d[k]||{};for(let i=Math.max(0,was[k]+1);i<=lv;i++)s.ach81d[k][i]=s.ach81d[k][i]||{y:s.y,m:s.m};}}}catch(e){errQuiet(e);}return r;};}
// ---- порядок подразделов «Империи» ----
SUB51.log.of['fc-ach80']='emp';SUB51.log.of['fc-rbest81']='emp';
{const f0=vLog;vLog=function(){let h=f0.apply(this,arguments);const s=G;try{if(!s||s.mode==='racer')return h;rb81Sync(s);
    const m=/<section class="card" id="fc-ach80">[\s\S]*?<\/section>/.exec(h);let ach='';if(m){ach=m[0];h=h.replace(m[0],'');}
    const rb=rbestCard81(s),add=ach+rb,anchor=h.indexOf('<section class="card tr-card" id="sec-titles"');
    if(add){if(anchor>=0)h=h.slice(0,anchor)+add+h.slice(anchor);else h+=add;}}catch(e){errQuiet(e);}return h;};}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!arguments.length)rb81Sync(s);}catch(e){errQuiet(e);}return r;};}
// ---- 81.11: ступени «Титулы чемпиона мира» — только титулы чемпионатов; склонение; историческая лестница ----
{const f0=achVal80;achVal80=function(s,k){if(k==='titles')return champTitles81(s).length;return f0.apply(this,arguments);};}
const REG81={us:'am',uk:'eu',de:'eu',fr:'eu',it:'eu',se:'eu',cz:'eu',ru:'eu',jp:'as',kr:'as',cn:'as',in:'as'};
function ladder81(s,k,n){const L=(typeof ACH81_LADDER!=='undefined'?ACH81_LADDER:[]).filter(o=>o.k===k&&o.n===n);if(!L.length)return null;
  return L.find(o=>o.c===s.country)||L.find(o=>REG81[o.c]&&REG81[o.c]===REG81[s.country])||L[0];}
{const f0=achCmp80;achCmp80=function(s,k,n){try{const o=ladder81(s,k,n);if(o){const S=ACH80_STEPS[k],i=S.indexOf(n),nx=i>=0&&i<S.length-1?S[i+1]:null,no=nx?ladder81(s,k,nx):null;
    return `вы повторили путь ${o.who}${o.c!==s.country&&COUNTRIES[o.c]?` (${COUNTRIES[o.c].name})`:''}: ${fmtN(o.total)} за ${o.years}${nx?` · впереди — ${no?no.who+', ':''}${achNum80(k,nx)}`:''}`;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// в листе лестницы — история марки и чем она кончила
{const f0=achSheet80;achSheet80=function(s,k){f0.apply(this,arguments);try{const sb=document.getElementById('sheetBody');if(!sb)return;const S=ACH80_STEPS[k];const add=S.map(n=>{const o=ladder81(s,k,n);return o?`<div class="card" style="margin-top:8px;padding:8px 10px"><b>${achNum80(k,n)}: ${esc(o.who)}</b> <span class="small muted">· ${esc(o.years)}${COUNTRIES[o.c]?' · '+COUNTRIES[o.c].name:''}</span><p class="small" style="margin-top:4px">${esc(o.story||'')}</p><p class="small muted">${esc(o.end||'')}${o.src?` <a class="credit" href="${esc(o.src)}" target="_blank" rel="noopener">источник</a>`:''}</p></div>`:'';}).join('');
    if(add)sb.insertAdjacentHTML('beforeend',`<div class="label" style="margin-top:12px">С кем вы вровень: марки, которые дошли до ступени и не поднялись выше</div>${add}`);}catch(e){errQuiet(e);}};}
// ---- 81.11, п. 2: новое достижение — крупной карточкой, а не газетной строкой с 🏆 ----
{const f0=pushEvent;pushEvent=function(ev,paper){try{if(ev&&/^Достижение · /.test(ev.kicker||'')&&typeof G!=='undefined'&&G&&typeof document!=='undefined'){const m=/^(\S+) (.+?): (.+)$/.exec(ev.title||'');G.achShow81=G.achShow81||[];G.achShow81.push({t:ev.title,d:ev.deck,x:ev.text,r:(ev.kicker||'').replace('Достижение · ','')});addLog(`Достижение: ${ev.title}.`,'good');return;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
function achShow81(){const s=G;if(!s||!s.achShow81||!s.achShow81.length||s.pending&&s.pending.length)return;try{if(typeof sheet!=='undefined'&&!sheet.hidden)return;}catch(e){return;}const a=s.achShow81.shift();
  const R=RARE81.find(x=>x[0]===a.r)||rare81(a.r==='легендарная'||a.r==='мифическая'?4:a.r==='особая'||a.r==='редкая'?2:0);
  openSheet(`<div class="row"><h2>Достижение</h2>${X}</div><div class="ach81 big81 ${R[2]}" style="--rc:${R[1]};margin-top:14px"><span class="ach81-r">${esc(a.r)}</span>${emblem81(s)}<b class="ach81-n" style="font-size:30px;margin-top:10px">${esc(a.t)}</b><small class="ach81-f">${esc(a.d||'')}</small><p class="small" style="margin-top:8px;white-space:pre-line">${esc(a.x||'')}</p></div>`);}
{const r0=render;render=function(){const x=r0.apply(this,arguments);try{achShow81();}catch(e){errQuiet(e);}return x;};}
