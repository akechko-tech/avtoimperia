/* ================= 0.88 (88.1): СВОЁ НАЗВАНИЕ ФИРМЫ — ПРИ ПОКУПКЕ И ПОЗЖЕ =================
   Слово автора: «Хочется иметь возможность менять название фирмы при её покупке». Меняется только вывеска: s.company (и racer.founded.name).
   Связь с историей — по марке (brandRef, brandCp, mhold, airOwn87), её модели, покупатели и дилеры остаются. Имя фирмы — ещё и ключ в записях
   партии: победители гонок, таблицы сезонов, личный зачёт. Их переводит coKeys88; тексты хроники, газет и трофеев — история, их не трогаем.
   Прежние имена — s.coOld88: по ним игра узнаёт свою фирму там, где марка названа историческим именем (coMine88). */
const CO_LEN88=24;
function coNames88(s){return s?[s.company].concat(s.coOld88||[]).filter(Boolean):[];}
function coMine88(s,n){return !!(s&&n)&&(n===s.company||!!(s.coOld88&&s.coOld88.includes(n)));}
// имя, от которого считались рисунок решётки и двор завода: после смены вывески они прежние
function coSeed88(s){return s&&(s.coSeed88||s.company);}
/* ---------- проверка имени ---------- */
const CO_TR88={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ж:'zh',з:'z',и:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
function coNorm88(n){return String(n||'').toLowerCase().replace(/ё/g,'е').replace(/й/g,'и').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zа-я0-9&]+/g,' ').trim();}
function coLat88(k){return k.replace(/[а-я]/g,c=>CO_TR88[c]);}
const CO_SUF88=/ (motors?|motor (car )?(co|company|works)|company|co|cars?|ltd|gmbh|ag|automobiles?|aircraft|aviation)$/;
let CO_ALL88=null;
function coAll88(){if(CO_ALL88)return CO_ALL88;const M=new Map(),put=(n,o)=>{String(n||'').replace(/\([^)]*\)/g,'').split(/\s+\/\s+|,\s*|\sи\s/).concat(String(n||'').replace(/\([^)]*\)/g,'')).forEach(p=>{const k=coNorm88(p);if(k.length>1&&!M.has(k))M.set(k,o||String(n));});};
  [COMPS,MCOMPS,ACOMPS].forEach(T=>{for(const c in T)T[c].forEach(cp=>{if(cp.imp)return;put(cp.n,cp.n);(cp.ren||[]).forEach(x=>put(x[1],x[1]));});});
  ['Mercedes','Mercedes-Benz','Chrysler','Maxwell','Benz','Rambler','General Motors','GM','British Leyland','Stellantis','Citroen','Skoda','Volkswagen','Форд','Мерседес','Феррари','Порше','БМВ'].forEach(n=>put(n,n));
  RACE_TEAMS.forEach(t=>{if(t.n==='Частная машина')return;put(t.n,t.n);(t.mq||[]).forEach(m=>put(m,m));});return CO_ALL88=M;}
// марки, чьё имя фирма вправе носить: своя историческая, купленная, прежние вывески
function coOwn88(s,more){const S=new Set(),add=n=>{const k=coNorm88(n);if(k)S.add(k);};(more||[]).forEach(add);if(!s||s.mode==='racer')return S;coNames88(s).forEach(add);
  for(const c in COMPS)COMPS[c].forEach(cp=>{if(pkIs(cp,s)){add(cp.n);add(compName(cp,s));}});(s.airOwn87||[]).forEach(add);return S;}
// '' — имя годится, иначе причина целой фразой
function coWhy88(s,name,more){const n=String(name||'').trim();if(!n)return 'Введите название.';if([...n].length>CO_LEN88)return `Название длиннее ${CO_LEN88} знаков.`;if(/[«»"„“”<>]/.test(n))return 'Кавычки в названии не нужны.';
  const k=coNorm88(n);if(!k)return 'В названии нужна хотя бы одна буква или цифра.';const own=coOwn88(s,more);if(own.has(k))return '';const A=coAll88(),k2=k.replace(CO_SUF88,'').trim(),hit=[k,k2,coLat88(k),coLat88(k2)].map(x=>A.get(x)).find(Boolean);
  return hit?`Название «${n}» занято: есть марка «${hit}».`:'';}
/* ---------- перевод ключей ---------- */
function coKeys88(s,a,b){if(!s||!a||!b||a===b)return 0;let n=0;const r=(o,k)=>{if(o&&o[k]===a){o[k]=b;n++;}};
  for(const k in s.cres||{}){r(s.cres[k],'w');r(s.cres[k],'mw');}
  for(const k in s.season||{}){const C=s.season[k];if(!C)continue;r(C,'win');if(C.rows&&C.rows[a]){const A=C.rows[a],B=C.rows[b];C.rows[b]=B?Object.assign({},A,B,{r:Object.assign({},A.r,B.r)}):A;delete C.rows[a];n++;}}
  for(const y in s.dch||{}){const D=s.dch[y];if(!D)continue;r(D,'wmq');for(const k in D.rows||{})r(D.rows[k],'mq');}
  for(const k in s.dcar||{})r(s.dcar[k],'mq');for(const k in s.tb84||{}){const d=(s.tb84[k]||{}).d;for(const q in d||{})r(d[q],'mq');}
  if(s.kings&&s.kings.lines)s.kings.lines=s.kings.lines.map(t=>String(t).split(`«${a}»`).join(`«${b}»`));
  try{if(draftKeep&&draftKeep.co===a)draftKeep.co=b;if(FB_HID83&&FB_HID83.co===a){FB_HID83.co=b;FB_HID83.m.name=b;}(s.models||[]).forEach(m=>{if(m.status==='fb83')r(m,'name');});CA_S=null;managerPlan.c&&managerPlan.c.clear();}catch(e){errQuiet(e);}return n;}
// новая вывеска: a — прежнее имя (историческое или своё)
function coSet88(s,a,b){s.coOld88=(s.coOld88||[]).filter(x=>x!==a&&x!==b);if(a&&a!==b)s.coOld88.push(a);s.company=b;if(s.racer&&s.racer.founded)s.racer.founded.name=b;coKeys88(s,a,b);}
// историческая таблица сезона может вписать марку под старым именем — сводим к одной строке
function coSweep88(s){if(s&&s.mode!=='racer'&&s.coOld88)s.coOld88.forEach(a=>coKeys88(s,a,s.company));}
{const f0=raceResults;raceResults=function(){const s=G,r=f0.apply(this,arguments);try{if(s===G)coSweep88(s);}catch(e){errQuiet(e);}return r;};}
{const f0=step;step=function(){const s=G,r=f0.apply(this,arguments);try{if(s&&s===G&&!arguments.length)coSweep88(s);}catch(e){errQuiet(e);}return r;};}
/* ---------- переименовать ---------- */
function coBan88(s){if(!s||s.mode==='racer'||s.over)return 'Сейчас нельзя.';if(s.leg)return 'В легендарном сценарии имя фирмы — историческое.';if(s.soviet||s.plan80||typeof plan87==='function'&&plan87(s.country,yf(s)))return 'Название завода утверждает министерство.';
  const t=s.coT88;return t!=null&&mi(s)-t<12?`Вывеску меняют не чаще раза в год. Следующий раз — ${miDateFrom88(t+12)}.`:'';}
function miDateFrom88(t){return `${MONTHS_N[((t%12)+12)%12]} ${1895+Math.floor(t/12)} года`;}
function coRename88(s,name){const n=String(name||'').trim(),w=coBan88(s)||coWhy88(s,n);if(w)return {ok:false,why:w};const a=s.company;if(a===n)return {ok:false,why:'Это нынешнее название.'};
  if(!s.coSeed88)s.coSeed88=a;coSet88(s,a,n);s.coT88=mi(s);
  pushEvent({kicker:'Своё дело',own:1,noArt:1,title:`«${a}» меняет вывеску на «${n}»`,deck:`${COUNTRIES[s.country].name}, ${s.y}`,text:`С этого месяца на воротах завода и на машинах стоит новое имя — «${n}». Заводы, модели и дилеры остались прежними. Победы, которые фирма одержала под именем «${a}», записаны за ней.`,choices:[['Понятно','ok']]},true);return {ok:true};}
function firmRename88(s,i,name){const f=((s.racer||{}).firms87||[])[i],n=String(name||'').trim();if(!f)return {ok:false,why:'Такой фирмы нет.'};if(f.t88!=null&&mi(s)-f.t88<12)return {ok:false,why:`Вывеску меняют не чаще раза в год. Следующий раз — ${miDateFrom88(f.t88+12)}.`};
  const w=coWhy88(s,n,[f.n,f.nm,f.nm0]);if(w)return {ok:false,why:w};if(n===f.nm)return {ok:false,why:'Это нынешнее название.'};const a=f.nm;f.nm0=f.nm0||a;f.nm=n;f.t88=mi(s);addLog(`Фирма «${a}» теперь называется «${n}».`,'good');return {ok:true};}
/* ---------- поле в листах ---------- */
function coField88(def,hint){return `<label class="label" for="coNm88" style="display:block;margin-top:12px">Название фирмы</label><input type="text" id="coNm88" value="${esc(def)}" maxlength="${CO_LEN88}" autocomplete="off" style="margin-top:6px"><p class="small muted" style="margin-top:4px">${hint||'Можно оставить историческое имя. Модели, дилеры и покупатели останутся при любом названии.'}</p>`;}
// что написано в поле: пусто или поля нет — имя по умолчанию
function coRead88(def){const e=document.getElementById('coNm88'),v=e&&typeof e.value==='string'?e.value.trim():'';return v||def;}
let CO_ED88=null;
function coSheet88(i){const s=G,f=i==null?null:((s.racer||{}).firms87||[])[i],nm=f?f.nm:s.company,w=f?'':coBan88(s);CO_ED88=i==null?-1:i;
  openSheet(`<div class="row"><h2>Переименовать «${esc(nm)}»</h2>${RX_CLOSE}</div>${w?`<p class="small warn" style="margin-top:10px">${esc(w)}</p>`:`${coField88(nm,'Продажи, модели и дилеры не изменятся. Прежние победы останутся за фирмой. Снова сменить имя можно будет через год.')}<button class="btn primary block" style="margin-top:14px" data-act="coGo88">Сменить вывеску</button>`}`);}
function coWas88(s){const L=(s.coOld88||[]);return L.length?`Бывшая «${L.join('», «')}».`:'';}
function coCard88(s){return `<section class="card" id="fc-co88"><div class="row"><div><span class="label">Фирма</span><h2 style="margin-top:2px">${esc(s.company)}</h2><p class="small muted">${esc([coWas88(s),`${COUNTRIES[s.country].name}, ${cityOf(s)}.`].filter(Boolean).join(' '))}</p></div><button class="btn sm" data-act="coEd88">Переименовать</button></div></section>`;}
Object.assign(ACT,{coEd88:d=>{const s=G;if(!s)return;coSheet88(d&&d.i!=null&&d.i!==''?+d.i:null);},
  coGo88:()=>{const s=G;if(!s||CO_ED88==null)return;const f=CO_ED88>=0?((s.racer||{}).firms87||[])[CO_ED88]:null,v=coRead88(''),r=f?firmRename88(s,CO_ED88,v):coRename88(s,v);if(!r.ok){toast(r.why);return;}CO_ED88=null;closeSheet();save();render();flushToasts();}});
if(typeof SUB51!=='undefined'&&SUB51.log&&SUB51.log.of)SUB51.log.of['fc-co88']='emp';
{const f0=vLog;vLog=function(){const h=f0.apply(this,arguments),s=G;if(!s||s.mode==='racer')return h;try{const c=coCard88(s),i=h.indexOf('<section class="card tr-card" id="sec-titles"');return i>=0?h.slice(0,i)+c+h.slice(i):h+c;}catch(e){errQuiet(e);return h;}};}
