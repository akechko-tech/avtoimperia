/* ===== 0.82 · сценарии и медиа: 82.17 п. 10, 82.4, 82.14 — тексты газеты о гонке, призы по серии и году, имена по-русски ===== */
/* ---------- имена гонщиков по-русски ----------
   Протоколы (PASS80, SER81_R) и пилоты из них записаны латиницей: «победил Bruce McLaren / Chris Amon». Словарь — NAMES82
   (02m-names82-data.js) и сами пилоты игры, у которых есть и русское имя, и латинское (LIC81_LAT, DRIVER_WIKI). */
function nameKey82(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'');}
let NAMES82_K=null;
function names82(){if(NAMES82_K)return NAMES82_K;const K=NAMES82_K={};for(const n in NAMES82)K[nameKey82(n)]=NAMES82[n];
  DRIVERS.forEach(d=>{if(!/[а-яё]/i.test(d.n))return;const l=(typeof LIC81_LAT!=='undefined'&&LIC81_LAT[d.id])||(typeof DRIVER_WIKI!=='undefined'&&DRIVER_WIKI[d.id]);if(l)K[nameKey82(String(l).replace(/\s*\(.*/,''))]=d.n;});return K;}
function ruName82(n){const t=String(n||'').trim();
  // «岡田輝男 (Teruo Okada)», «Т. Робб (Tommy Robb)» — по латинскому имени в скобках
  {const q=/^[^(]+\(([A-Z][a-z]+ [A-Z][a-zé]+)\)$/.exec(t),r=q&&names82()[nameKey82(q[1])];if(r)return r;}
  if(!/[A-Za-z]{2}/.test(t)||/[а-яё]/i.test(t))return t;const m=/^(.*?)(\s*\([^)]*\))?$/.exec(t);return (names82()[nameKey82(m[1])]||m[1])+(m[2]||'');}
// строка протокола «A / B» → список имён
// глава марки в паспорте героя («Henry Ford II», «Georg Diehl / Fritz Erle») — по-русски; названия фирм остаются
function ruHead82(n){const t=String(n||'');return names82()[nameKey82(t)]&&!/^(?:Fiat|Agusta|Citro)/.test(t)?names82()[nameKey82(t)]:ruCrewRaw82(t);}
function crew82(w){return String(w||'').split(/\s*(?:\/|&| and )\s*/).map(x=>x.trim()).filter(Boolean);}
function ruCrewRaw82(w){const t=String(w||'');if(!/[A-Za-z]{2}/.test(t))return t;return t.split(/(\s*(?:\/|&| and |, |; )\s*)/).map((x,i)=>i%2?(/^\s*(&|and)\s*$/.test(x)?' / ':x):ruName82(x)).join('');}
function andList82(L){return L.length<2?(L[0]||''):L.slice(0,-1).join(', ')+' и '+L[L.length-1];}
/* ---------- паспорт гонки: служебные пометки — словами (82.14 п. 3) ---------- */
function passWx82(t){return String(t||'').replace(/^по карточке[^:]*:\s*/i,'').replace(/^«(.*)»$/,'$1').replace(/;?\s*в карточк.*$/,'').replace(/\s*\(S\d+\)/g,'')
  // обрезанный в данных хвост «…; у отме…» — до последнего законченного куска
  .replace(/^(.*)[;,:—(][^;,:—(]*…$/,'$1').replace(/^[^;,:—(]*…$/,'').trim();}
function passCh82(t){let x=String(t||'');if(!x)return x;
  x=x.replace(/\s*\(карточка:[^)]*\)/g,'').replace(/\s*\(S\d+(?:, S\d+)*\)/g,'').replace(/по S\d+ (?:— )?/g,'').replace(/; S\d+[^;]*/g,'');
  x=x.replace(/сезон «Формулы-1» (\d{4})/g,'чемпионат мира «Формулы-1» $1 года')
   .replace(/сезон: (\d{4}(?:[–-]\d{2,4})?) USAC(?: National Championship| season| Trail)?/g,'чемпионат USAC $1 года').replace(/(\d{4}(?:[–-]\d{2,4})?) USAC Gold Crown(?: Championship)?/g,'зачёт USAC Gold Crown $1 годов').replace(/; (\d{4}[–-]\d{2,4}) Gold Crown/g,'; зачёт USAC Gold Crown $1 годов')
   .replace(/сезон: (\d{4}) CART season/g,'чемпионат CART $1 года').replace(/; (\d{4}) CART(?: season)?/g,'; чемпионат CART $1 года').replace(/сезон: (\d{4}(?:[–-]\d{2,4})?) IRL season/g,'чемпионат Indy Racing League $1 года')
   .replace(/сезон: (\d{4}) PPG Indy ?Car World Series/g,'чемпионат CART $1 года').replace(/^(\d{4}) PPG IndyCar World Series:/,'чемпионат CART $1 года:')
   .replace(/(\d{4}) (AAA|USAC) National Championship(?: Trail)?(: [^;]*)?/g,(m,y,o,r)=>`чемпионат ${o} ${y} года`+(r&&/этап \d+ из \d+/.test(r)?r:''))
   .replace(/IMSA GT Championship/g,'чемпионат IMSA GT').replace(/;[^;]*…/g,'').replace(/ [а-яёa-z]{0,3}…/g,'').replace(/…/g,'');
  x=x.replace(/(\d{4})(, этап)/g,'$1 года$2').replace(/(«Формулы-1») FIA /g,'$1 ').replace(/чемпионат(.*?) (\d{4})$/,'чемпионат$1 $2 года').replace(/(\d{4}) года года/g,'$1 года').replace(/(гонщиков \d{4}): этап/g,'$1 года: этап').replace(/(\d{4}[–-]\d{2,4}) года/g,'$1 годов').replace(/\s{2,}/g,' ').trim();
  return x.replace(/[;:,]\s*$/,'');}
// «По хронике …» — отдельной строкой «Как было в истории», экипаж — во множественном числе, имена — по-русски
racePassNote80=function(rc){const P=rc&&typeof PASS80!=='undefined'&&PASS80[rc.key];if(!P)return '';const out=[];
  if(P.w){const C=crew82(P.w).map(ruName82),many=C.length>1;
    out.push(`в ${rc.y} году ${many?'победили':'победил'} ${andList82(C)}${P.car?` на ${P.car}`:''}${P.avg?` — средняя ${String(P.avg).replace('.',',')} км/ч`:''}${P.tm&&!P.avg?`, время ${P.tm}`:''}`);}
  if(P.n)out.push(`стартовали ${P.n}${P.cl!=null?`, до финиша дошли ${P.cl}`:''}`);
  if(P.wx){const w=passWx82(P.wx);if(w)out.push(`погода: ${w.charAt(0).toLowerCase()+w.slice(1)}`);}
  if(P.ch){const c=passCh82(P.ch);if(c)out.push(c);}
  return out.length?'Как было в истории: '+out.join('; ')+'.':'';};
// газета о победе: рядом с «Как было в истории» не повторять «В настоящей истории эту гонку выиграл …»
{const f0=racePaper;racePaper=function(){const p=f0.apply(this,arguments);try{if(p&&p.text&&/Как было в истории: в \d+ году побед/.test(p.text))p.text=p.text.replace(/В настоящей истории эту гонку выиграл [^\n]*? В этот раз история пошла иначе\.\n?/,'В этот раз история пошла иначе.\n').replace(/Так было и в настоящей истории: [^\n]*\n/,'Так было и в настоящей истории.\n');}catch(e){errQuiet(e);}return p;};}
// отставание: заезд короче гонки — разрыв на полной дистанции и тот, что был на финише заезда (82.14 п. 2)
function gapNote82(gap,k){if(!(k>1.5)||!(gap>0))return '';const g=gap/k;return ` на полной дистанции (в заезде — ${g<60?String(Math.round(g*10)/10).replace('.',',')+' с':fmtRaceTime(g)})`;}
/* ---------- призы по серии и году (82.4) ----------
   AAA вела гонки США до 1955 года, с 1956-го — USAC, с 1979-го — CART; NASCAR, SCCA (Trans-Am, Can-Am), IMSA — свои. До 0.82 приз этапа
   любой серии брался у «клуба страны»: NASCAR 1980 года — «Приз Американской автомобильной ассоциации, вручает гоночный комитет AAA»,
   а у страны без клуба в таблице — «Приз Автомобильного клуба Франции». Имя у приза этапа — имя гонки. */
const SER82_BY={nascar:'NASCAR',champ:y=>y<1956?'гоночный комитет AAA':y<1979?'Автомобильный клуб США (USAC)':'CART — гоночные команды чемпионата',irl:'Indy Racing League',transam:'Спортивный автомобильный клуб Америки (SCCA)',
  canam:'Спортивный автомобильный клуб Америки (SCCA)',imsa:'IMSA — Международная ассоциация автоспорта'};
const US_ORG82=y=>y<1956?{cup:'Приз Американской автомобильной ассоциации',by:'гоночный комитет AAA',note:'Американская автомобильная ассоциация (1902) ведала гонками в США полвека — до 1955 года.'}
  :{cup:'Приз Автомобильного клуба США',by:'Автомобильный клуб США (USAC)',note:'USAC ведёт американские гонки с 1956 года: AAA ушла из автоспорта после 1955-го.'};
{const f0=awardOf;awardOf=function(rc,s){const a=f0.apply(this,arguments);if(!a||!rc)return a;try{const y=rc.y||1900;
    if(rc.ser81){const S=SER82_BY[rc.ser81],nm=String(rc.name||'').replace(/^[^:]*: /,'');a.cup=`Приз этапа «${nm}»`;a.kind='cup';a.by=S?(typeof S==='function'?S(y):S):'организаторы чемпионата';delete a.byWiki;a.note=ser81Name(rc.ser81,y)+', '+y+' год.';}
    else if(!AWARDS[a.id]&&!a.prize80){const c0=(rc.host&&rc.host!=='other'&&rc.host!=='intl')?rc.host:rc.c;
      if(c0==='us'&&/AAA/.test(String(a.by)))Object.assign(a,US_ORG82(y));
      else if(c0&&c0!=='intl'&&!AW_CLUB[c0]&&/Автомобильного клуба Франции/.test(a.cup)){a.cup=`Приз гонки «${rc.name}»`;a.by='устроители гонки';delete a.byWiki;delete a.note;}}
  }catch(e){errQuiet(e);}return a;};}
// гимн Британии после февраля 1952 года — «God Save the Queen»
{const f0=awardMusicOf;awardMusicOf=function(c,y){const M=f0.apply(this,arguments);if(M&&y>=1952&&M.n==='«God Save the King»')return Object.assign({},M,{n:'«God Save the Queen»'});return M;};}
/* ---------- старые партии: титулы «undefined 1964», «вы за рулём» у нанятого пилота, пустая газета ---------- */
function text82Fix(s){if(!s)return;if(s.succ80&&s.succ80.name)s.succ80.name=ruHead82(s.succ80.name);
  (s.titles||[]).forEach(t=>{if(/undefined/.test(t.name||'')&&/^king-/.test(t.id||''))t.name=t.name.replace('undefined',kingName82(t.id.slice(5)));});
  (s.trophies||[]).forEach(t=>{const K=/^king\|([a-z]+)\|/.exec(t.key||'');if(K)['title','story','pt'].forEach(q=>{if(t[q]&&/undefined/.test(t[q]))t[q]=t[q].replace(/undefined/g,kingName82(K[1]));});
    if(/вы за рулём/.test(t.sub||'')&&t.rk){const e=(s.raceLog||[]).find(x=>x.key===t.rk);if(e&&e.drv&&e.drv!=='Вы')t.sub=t.sub.replace('вы за рулём',e.drv);}});
  const seg=n=>{const T=(s.titles||[]).find(t=>/^king-/.test(t.id||'')&&t.y===n&&['suv','suvp','suvl','exo'].includes(t.id.slice(5)));return T?kingName82(T.id.slice(5)):'Титул года';};
  const cl=t=>String(t).replace(/undefined (\d{4})/g,(m,y)=>`${seg(+y)} ${y}`).replace(/undefined — /g,'Король класса — ').replace(/((?:тыс|млн)\.?) (машин|заказ|дилер|мотоцикл)(?:а|ы)(?![а-я])/g,(m,q,w)=>q+' '+w+(w==='машин'?'':'ов')).replace(/(\d+)[.,](\d{6,})/g,(m,i,f)=>String(Math.round(+(i+'.'+f)*10)/10).replace('.',','));
  const BADT=/undefined|(?:тыс|млн)\.? (?:машин|заказ|дилер|мотоцикл)[аы](?![а-я])|\d[.,]\d{6,}/;
  // число со словом в старых записях: «— 62 очков, побед: 6», «нужно 32 машин» (новые строки — word82); «до», «из», «не хватает» не трогаем
  const wd=t=>String(t).replace(/((?:^|[—·:(≈] ?|нужно |все |продано )\+?)(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)([ \u00a0])(машин|очков|мотоциклов|рабочих|мест)(?![а-яё])/g,(m,q,n,sp,w)=>q+n+sp+word82(+n.replace(/[^\d]/g,''),w));
  const fx=(o,k)=>{if(o&&typeof o[k]==='string'&&/\d[ \u00a0](машин|очков|мотоциклов|рабочих|мест)/.test(o[k]))o[k]=wd(o[k]);};
  (s.log||[]).forEach(l=>fx(l,'text'));(s.papers||[]).forEach(p=>['title','deck','text'].forEach(k=>fx(p,k)));(s.trophies||[]).forEach(t=>['sub','story'].forEach(k=>fx(t,k)));
  (s.log||[]).forEach(l=>{if(l&&BADT.test(l.text||''))l.text=cl(l.text);});
  (s.papers||[]).forEach(p=>{if(p)['title','deck','text'].forEach(q=>{if(p[q]&&BADT.test(p[q]))p[q]=cl(p[q]);});});
  if(s.kings&&s.kings.lines)s.kings.lines=s.kings.lines.map(cl);if(s.kings&&s.kings.mine)s.kings.mine=s.kings.mine.map(x=>x==null||/undefined/.test(x)?'Титул года':x);}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{text82Fix(s);}catch(e){errQuiet(e);}return s;};}
/* ---------- 82.33 п. 4: на снимке спортивной газеты — машина из итогов, а не новейшая модель ----------
   Было: «„Форд Мотор“ — чемпион мира среди марок!» со снимком «Ford Pinto»: событие не называло машину, и газета брала лучшую модель в продаже. */
// машина строки журнала гонок: по имени модели; у формульной машины («Форд Мотор F-66») — по кубку той же гонки
function raceLogMd82(s,e){if(!s||!e)return null;const n=String(e.model||''),L=s.models||[];
  return L.find(m=>m.name===n&&!isMoto(m))||L.find(m=>n&&(n.startsWith(m.name)||m.name.startsWith(n))&&!isMoto(m))||(()=>{const t=(s.trophies||[]).find(x=>x.rk===e.key&&x.carId!=null);return t?L.find(m=>m.id===t.carId)||null:null;})();}
// машина чемпионата: та, чьи места в зачётных гонках года дали больше всего очков (у зачёта «наоборот» — у которой больше лучших мест)
function champCar82(s,id,y){const ch=s.season&&s.season[champKey(id,y)];if(!ch)return null;const P={};
  ch.races.forEach(k=>{const rc=RACES.find(r=>r.key===k);if(!rc)return;(s.raceLog||[]).filter(e=>e.key===k&&e.place>0&&e.cls!=='moto').forEach(e=>{const v=champInv(id)?Math.max(0,7-champValue(id,rc,e.place,false)):champValue(id,rc,e.place,false),o=P[e.model]=P[e.model]||{n:e.model,pts:0,win:0,st:0,e};o.pts+=v;o.st++;if(e.place===1)o.win++;if(e.place<o.e.place)o.e=e;});});
  const T=Object.values(P).sort((a,b)=>b.pts-a.pts||b.win-a.win)[0];if(!T)return null;const md=raceLogMd82(s,T.e),t=(s.trophies||[]).find(x=>x.rk===T.e.key);
  return {n:T.n,md,win:T.win,st:T.st,prep:(t&&t.prep)||1,num:(t&&t.num)||0,y};}
function champPaper82(s,id,y){const C=champCar82(s,id,y);if(!C||!C.md)return {};
  return {carId:C.md.id,carOpt:{prep:C.prep,num:C.num,country:s.country,y},caption:`«${C.n}» — машина чемпионата: ${C.win?`${C.win} ${plural(C.win,'победа','победы','побед')}`:'лучшие места'} в ${C.st} ${plural(C.st,'зачётной гонке','зачётных гонках','зачётных гонках')}`};}
// спортивная заметка без своей машины («Команда», «Пари», «Гонки») — машина последней гонки фирмы; гонок не было — без снимка
{const f0=paperOwnModel;paperOwnModel=function(o,s){try{if(/^(Спорт|Команда|Пари|Гонки)$/.test((o&&o.kicker)||'')){const L=(s.raceLog||[]).filter(e=>e.cls!=='moto');for(let i=L.length-1;i>=Math.max(0,L.length-12);i--){const m=raceLogMd82(s,L[i]);if(m)return m;}
    return o.kicker==='Спорт'?f0.apply(this,arguments):null;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
/* ---------- заявка на гонку: заезд оборвался — взнос не пропал и не платится дважды (82.17 п. 10) ----------
   raceGo списывает взнос и сохраняет партию до заезда; вкладку выгрузило посреди гонки — игрок подавал заявку снова и платил второй раз. */
function entryBack82(s,rc){const E=s&&s.ent82;if(!E)return 0;delete s.ent82;if(E.key!==rc.key||s.raceDone[rc.key]!==undefined||!(E.sum>0))return 0;s.cash+=E.sum;try{const b=rbudOf(s);b.spent-=E.sum;b.n=Math.max(0,b.n-1);}catch(e){errQuiet(e);}return E.sum;}
{const f0=raceResults;raceResults=function(rc){const r=f0.apply(this,arguments);try{if(G&&G.ent82&&rc&&G.ent82.key===rc.key)delete G.ent82;}catch(e){errQuiet(e);}return r;};}
// хозяин в списках гонщиков и в протоколе — тот, кто во главе фирмы в этом году (82.37 п. 1)
{const f0=meName;meName=function(s){try{if(s&&!s.racer&&s.succ80&&s.succ80.name)return s.succ80.name;}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
/* ---------- типографика показа: окна, газета, сообщения, журнал (01z-gram80.js, typo82; вкладки — 30-views.js) ---------- */
{const f0=openSheet;openSheet=function(h){if(arguments.length)arguments[0]=typo82(h);return f0.apply(this,arguments);};}
{const f0=paperHTML;paperHTML=function(){return typo82(f0.apply(this,arguments));};}
{const f0=toast;toast=function(m){return f0.call(this,typo82(m));};}
{const f0=addLog;addLog=function(t,k){return f0.call(this,typeof t==='string'?dots82(t):t,k);};}
