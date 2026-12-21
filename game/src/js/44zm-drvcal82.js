/* ================= 0.82 · календарь и серии, 82.1 и 82.19 п. 2: КАЛЕНДАРЬ ГОНЩИКА, ПРЕДЕЛ В ГОД, ЗАЯВКА ЗАРАНЕЕ, ГОСТЬ НА ОДИН ЭТАП =================
   Слово автора: «Гонщики могут участвовать в бесконечном количестве гонок в месяц»; решение 17 декабря — строго по истории, без превышения за деньги.
   • Гонка — только в свой месяц (raceOpen, 12-calendar.js). Заявка — за месяц: s.pre82[ключ] = {e: экипажи, t: когда подана}; взнос — в день гонки.
     Заявленную заранее и не проведённую игроком гонку команда едет сама в конце её месяца (расчётом, как «Участвовать»).
   • Занятые дни: каждый старт — запись s.dc82[пилот] = [[ключ, день от, день до, страна, дисциплина]]. Между гонками — дорога:
     в одной стране 1 день, в одной части света 2, на другой материк — 8 дней до 1960 года, 3 в шестидесятых, 2 дальше (оценка: 82.19 и
     research/0.82/series/drivers/travel.tsv); после «24 часов» и многодневных ралли — ещё 3 дня отдыха. На этапах «Формулы-1» с 1950 года и на
     «Инди» — два дня тренировок до старта.
   • Предел в год — по дисциплине и эпохе (YLIM82; числа — load.tsv: Кларк 1965 — 34 старта, Андретти 1969 — 32, Петти 1964 — 61 из 62).
     Чужая дисциплина — не больше трёх разовых стартов в год, если пилот в те же годы в ней не гонялся.
   • Гость на один этап: в серии — её участники и гонщики её страны (ROST82, победители этапов SER81_R), не звёзды «Формулы-1»; пилота,
     который в этом году едет в «Формуле-1» за другую команду, на Гран-при разово не нанять. */
const DAY82=86400000;
const DC82_D=new Map();
function dayNum82(y,m,d){return Math.round(Date.UTC(y,m-1,d)/DAY82);}
// дни гонки: {a — первый день (с тренировками), s — старт, b — последний день, est}
function rcDays82(rc){if(!rc)return null;const P=typeof pass80==='function'?pass80(rc):null,k=rc.key+'|'+(P&&P.d||'')+'|'+rc.m;let o=DC82_D.get(k);if(o)return o;
  const D=t=>{const a=String(t).split('-').map(Number);return a.length===3&&a[1]>0&&a[2]>0?dayNum82(a[0],a[1],a[2]):null;};
  let s=P&&P.d?D(P.d):null,b=P&&P.d2?D(P.d2):null,est=0;if(s===null){s=dayNum82(rc.y,rc.m+1,rc.d>0?rc.d:15);est=1;}
  if(b===null||b<s)b=s+(rc.t==='endurance'&&/24/.test(rc.name||'')?1:rc.t==='rally'?2:0);
  let pr=0;try{if(rc.y>=1950&&rc.y&&!rc.ser81&&typeof WC_IDS!=='undefined'&&(WC_IDS[rc.y]||[]).includes(rc.id)||rc.id==='indy')pr=2;}catch(e){errQuiet(e);}
  o={a:s-pr,s,b,est};if(DC82_D.size>4000)DC82_D.clear();DC82_D.set(k,o);return o;}
const CONT82={eu:['fr','de','it','uk','gb','be','nl','ch','at','es','mc','se','cz','cs','ru','su','pt','ie','im','dk','no','fi','pl','hu','yu','gr','dd','sm','intl'],na:['us','mx','ca','cu','gt'],sa:['ar','br','ve','uy','cl','co','pe'],as:['jp','cn','in','kr','my','id','th','hk','mo'],oc:['au','nz'],af:['za','ke','ci','eg','ma','ly','sn','ne','ml','dz']};
function cont82(c){for(const k in CONT82)if(CONT82[k].includes(c))return k;return 'eu';}
function travel82(a,b,y){if(a===b)return 1;const x=cont82(a),z=cont82(b);if(x===z)return 2;return y<1960?8:y<1970?3:2;}
function rest82(rc,D){return rc.t==='endurance'&&(/24/.test(rc.name||'')||D.b>D.s)||rc.t==='rally'&&D.b-D.s>=3?3:0;}
function hostOf82(rc){return rc.host||rc.c||'eu';}
function sameMeet82(a,b){return a&&b&&a!==b&&/^bkh?81|^brooklands/.test(a)&&/^bkh?81|^brooklands/.test(b);}   // заезды одного митинга «Бруклендса»
function dc82(s){return s.dc82||(s.dc82={});}
function dcAdd82(s,id,rc){if(!s||!id||!rc||rc.match&&!rc.m&&rc.m!==0)return;const D=rcDays82(rc);if(!D)return;const L=dc82(s)[id]=dc82(s)[id]||[];if(L.some(x=>x[0]===rc.key))return;
  L.push([rc.key,D.a,D.b+rest82(rc,D),hostOf82(rc),rdisc82(rc),rc.y]);try{if(managerPlan.c)managerPlan.c.clear();}catch(e){errQuiet(e);}}
// дни, занятые заявками на будущие гонки (кроме самой этой)
function dcAll82(s,id,rc){const L=(s.dc82&&s.dc82[id]||[]).slice();const E=s.pre82||{};for(const k in E){if(rc&&k===rc.key||s.raceDone&&s.raceDone[k]!==undefined)continue;if(!(E[k].e||[]).some(e=>e.drv===id))continue;const r=raceByKey(k);if(!r||L.some(x=>x[0]===k))continue;
    const D=rcDays82(r);L.push([k,D.a,D.b+rest82(r,D),hostOf82(r),rdisc82(r),r.y]);}return L;}
const MGEN82=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function dayTxt82(n){const d=new Date(n*DAY82);return `${d.getUTCDate()} ${MGEN82[d.getUTCMonth()]}`;}
function rcShort82(k){const r=raceByKey(k);return r?String(r.name).replace(/^.*?: /,'').replace(/^Гран-при /,''):k;}
// занят ли пилот в дни этой гонки; '' — свободен
function drvBusy82(s,id,rc){if(!s||!rc||s.mode==='racer'||rc.dx||rc.match)return '';const D=rcDays82(rc),h=hostOf82(rc),E=D.b+rest82(rc,D);
  for(const x of dcAll82(s,id,rc)){if(x[0]===rc.key||sameMeet82(x[0],rc.key))continue;const t=travel82(x[3],h,rc.y);
    if(D.a-x[2]<t&&x[1]-E<t){const over=!(D.a>x[2]||x[1]>E);return over?`занят: ${dayTxt82(x[1])} — ${rcShort82(x[0])}`:`не успеет: ${dayTxt82(x[1])} — ${rcShort82(x[0])}, в дороге ${t} ${plural(t,'день','дня','дней')}`;}}
  return '';}
// ---------- предел в год ----------
// этапов чемпионата мира в году (load.tsv: Википедия, страницы сезонов) — в календаре игры их меньше, предел считается по настоящему числу
const WCN82=[7,8,8,9,9,7,8,8,11,9,10,8,9,10,10,10,9,11,12,11,13,11,12,15,15,14,16,17,16,15,14,15,16,15,16,16,16,16,16,16,16,16,16,16,16,17,16,17,16,16];
function serRounds82(id,y){if(id==='wc')return WCN82[y-1950]||0;return (SER81_BY[id+'|'+y]||[]).length;}
function yLim82(s,id,y){const d=drv82(id);if(d&&d.tester)return 12;const o=d&&dd82(d),m=o&&o.main||'';if(id==='me')return 12;
  if(y<1950)return y>=1909&&y<1930&&(d&&d.nat)==='США'?24:16;
  if(m==='nascar')return Math.max(30,serRounds82('nascar',y))+3;if(m==='champ')return Math.max(13,serRounds82('champ',y))+8;
  if(m==='f1')return Math.max(7,serRounds82('wc',y))+(y<1960?16:y<1970?24:y<1980?8:y<1990?5:2);
  if(m==='rally')return 12;if(m==='endurance')return 14;if(m==='truck'||m==='hill')return 14;return 18;}
const OUT82=3;   // разовые старты в чужой дисциплине за год
function drvYear82(s,id,y){return dcAll82(s,id).filter(x=>x[5]===y);}
function drvLimit82(s,id,rc){if(!s||!rc||s.mode==='racer'||rc.match||rc.dx)return '';const y=rc.y,L=drvYear82(s,id,y).filter(x=>x[0]!==rc.key),M=yLim82(s,id,y);
  if(L.length>=M)return `сезон полон: ${L.length} ${plural(L.length,'старт','старта','стартов')} в ${y} году — больше в те годы не ездили`;
  if(y>=1950&&id!=='me'){const d=drv82(id),o=d&&dd82(d),k=rdisc82(rc);if(o&&o.main&&o.main!==k&&!discIn82(d,k,y)&&((PEN82[o.main]||{})[k]||0)>=.05){
      const n=L.filter(x=>x[4]===k).length;if(n>=OUT82)return `не его дисциплина: ${DISC_N82[k]} — уже ${n} разовых ${plural(n,'старт','старта','стартов')} за год`;}}
  return '';}
function drvWhy82(s,id,rc){return drvBusy82(s,id,rc)||drvLimit82(s,id,rc);}
// обида «не взяли на гонку»: занятый, не свой по дисциплине и уже ехавший в этом месяце не обижается; обида — не чаще раза в месяц
function moodSkip82(s,id,rc){try{if(drvWhy82(s,id,rc)||injOf(s,id))return true;const d=drv82(id);if(d&&discPen82(d,rc)>=.05)return true;const m=(rc.y-1895)*12+rc.m;
    if((s.dc82&&s.dc82[id]||[]).some(x=>{const r=raceByKey(x[0]);return r&&(r.y-1895)*12+r.m===m;}))return true;
    const o=moodOf(s,id);if(o.sk82===m)return true;o.sk82=m;return false;}catch(e){errQuiet(e);return false;}}
// ---------- гость на один этап ----------
const RL82=new Map();
function rosterIds82(id,y){const k=id+'|'+y;let S=RL82.get(k);if(S)return S;S=new Map();let gap=99;ROST82.forEach(r=>{if(r[0]===id)gap=Math.min(gap,y<r[1]?r[1]-y:y>r[2]?y-r[2]:0);});
  if(gap<=5)ROST82.forEach(r=>{if(r[0]===id&&(y<r[1]?r[1]-y:y>r[2]?y-r[2]:0)<=Math.max(gap,0))S.set(r[3],[r[4],r[5]]);});
  RL82.set(k,S);return S;}
const F1R82=new Map();
function f1Team82(id,y){let M=F1R82.get(y);if(!M){M=new Map();(F1L82[y]||[]).forEach(r=>{if(r[2]&&!M.has(r[1]))M.set(r[1],r[0]);});F1R82.set(y,M);}return M.get(id)||'';}
const NAT82={us:['США'],uk:['Великобритания'],de:['Германия','ФРГ'],fr:['Франция'],it:['Италия'],ru:['СССР','Россия'],jp:['Япония'],au:['Австралия','Новая Зеландия'],se:['Швеция'],es:['Испания'],be:['Бельгия'],nl:['Нидерланды'],cz:['Чехословакия'],ar:['Аргентина'],br:['Бразилия'],za:['ЮАР'],kr:['Корея','Южная Корея'],cn:['Китай','КНР','Гонконг','Макао']};
function natOk82(d,c){return (NAT82[c]||[]).some(n=>String(d.nat||'').startsWith(n));}
const GUEST82=4;   // гость — на разовый старт: больше четырёх гонок в год за одну фирму — уже контракт (оценка)
function guestOk82(d,rc,s){if(!d||!rc||rc.match||rc.dx||rc.y<1950||s&&s.mode==='racer')return true;const y=rc.y,k=rdisc82(rc);if(d.tester)return true;
  if(s&&!(s.drivers||[]).includes(d.id)&&(s.dc82&&s.dc82[d.id]||[]).filter(x=>x[5]===y&&x[0]!==rc.key).length>=GUEST82)return false;
  if(rc.ser81){const D=SER81_DEF[rc.ser81]||{},R=rosterIds82(rc.ser81,y),q=R.get(d.id);if(q)return q[1]>1;   // звезда серии едет за свою команду — разово не нанять
   
    if(f1Team82(d.id,y)&&!discIn82(d,k,y))return false;   // звёзды «Формулы-1» разово в чужую серию не идут — кроме тех, кто в те годы в ней гонялся
    const c=D.reg==='world'||D.reg==='eu'?null:D.reg,o=dd82(d);if(c&&!natOk82(d,c))return discIn82(d,k,y)&&o.main===k;
    return !o||!o.main||discPen82(d,rc)<.05;}
  if(k==='f1'){const t=f1Team82(d.id,y);if(t&&!(s&&(s.drivers||[]).includes(d.id)))return false;}
  return discPen82(d,rc)<.05;}
function ctx82(){try{return typeof ME_RC80!=='undefined'?ME_RC80:null;}catch(e){return null;}}
{const f0=availDrivers;availDrivers=function(s){const L=f0.apply(this,arguments),rc=ctx82();if(!rc||s.mode==='racer')return L;try{
    const M=L.filter(d=>guestOk82(d,rc,s)&&!drvWhy82(s,d.id,rc)),y=rc.y;
    if(rc.ser81&&y>=1950){const R=rosterIds82(rc.ser81,y),w=d=>R.has(d.id)?1:0;return M.sort((a,b)=>w(b)-w(a)||b.sk-a.sk);}return M;}catch(e){errQuiet(e);return L;}};}
// занятый пилот команды в заявку не попадает; причина — на карточке
{const f0=drvOut;drvOut=function(s,id){if(f0.apply(this,arguments))return true;const rc=ctx82();if(!rc||!s||s.mode==='racer')return false;try{return !!drvWhy82(s,id,rc);}catch(e){errQuiet(e);return false;}};}
{const f0=injNote;injNote=function(s,id){const t=f0.apply(this,arguments);if(t)return t;const rc=ctx82();if(!rc||!s||s.mode==='racer')return t;try{return drvWhy82(s,id,rc);}catch(e){errQuiet(e);return t;}};}
{const f0=renderRaceSetup;renderRaceSetup=function(){const rc=typeof RS!=='undefined'&&RS&&raceByKey(RS.key);if(!rc)return f0.apply(this,arguments);return meCtx80(rc,()=>f0.apply(this,arguments));};renderRaceSetup.orig=f0.orig||f0;}
// последняя проверка перед стартом: занятого не выпускаем (заявку мог собрать прежний код)
{const f0=RACE_ACT.raceGo;RACE_ACT.raceGo=function(){try{const s=G,rc=RS&&raceByKey(RS.key);if(s&&rc&&s.mode!=='racer'&&!rc.match){const bad=RS.entries.find(e=>e.drv&&drvWhy82(s,e.drv,rc));
      if(bad){const n=bad.drv==='me'?meName(s):(drv82(bad.drv)||{n:''}).n;if(!RS.quiet){toast(`${n}: ${drvWhy82(s,bad.drv,rc)}`);renderRaceSetup(true);}else RS=null;return;}}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// старты — в календарь пилота
{const f0=raceResults;raceResults=function(rc,res){try{const s=G;if(s&&s.mode!=='racer'&&rc&&!rc.dx&&!rc.rec&&!rc.match)(res||[]).forEach(r=>{if(r&&r.you&&r.drvId)dcAdd82(s,r.drvId,rc);});if(s&&s.pre82&&rc)delete s.pre82[rc.key];}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}

/* ---------- заявка заранее ---------- */
function entOpen82(rc,s){if(!rc||!s||rc.match||rc.dx||s.mode==='racer')return false;const t=(rc.y-1895)*12+rc.m-mi(s);return t===1;}
function entOf82(s,rc){return s&&s.pre82&&s.pre82[rc.key]||null;}
function entCan82(rc,s){return entOpen82(rc,s)&&!(s.cres&&s.cres[rc.key])&&!(s.raceDone&&s.raceDone[rc.key]!==undefined)&&!raceWarBlocked(rc,s)&&raceEligible(rc,s)&&raceCarsFor(s,rc).length>0;}
function entAdd82(s,rc){if(!entCan82(rc,s)||entOf82(s,rc))return false;const M=managerPlan(s,rc);if(!M||!M.entries.length)return false;
  s.pre82=s.pre82||{};s.pre82[rc.key]={e:M.entries.map(e=>Object.assign({},e)),t:mi(s)};if(managerPlan.c)managerPlan.c.clear();
  addLog(`Заявка на «${rc.name}» (${raceDay80(rc)}) подана заранее: ${M.entries.map(e=>e.drv==='me'?meName(s):(drv82(e.drv)||{n:'пилот'}).n).join(', ')}. Взносы и подготовка — ${money(M.cost)} — в день гонки.`,'');return true;}
Object.assign(RACE_ACT,{ent82:d=>{const s=G,rc=raceByKey(d.k);if(!rc)return;if(!entAdd82(s,rc)){toast('Некого посадить: пилоты заняты или не хватает денег');return;}toast('Заявка принята');rerender();},
  ent82x:d=>{const s=G,rc=raceByKey(d.k);if(s.pre82)delete s.pre82[d.k];if(managerPlan.c)managerPlan.c.clear();if(rc)addLog(`Заявка на «${rc.name}» отозвана.`);rerender();}});
// в свой месяц: заявка готова в карточке гонки; не поехали сами — команда едет без вас в конце месяца
{const f0=openRaceSetup;openRaceSetup=function(key){try{const s=G,rc=raceByKey(key),E=rc&&entOf82(s,rc);if(E&&!R&&(!RS||RS.key!==key)){const cars=raceCarsFor(s,rc),L=E.e.filter(e=>cars.some(m=>m.id===e.car)&&!meCtx80(rc,()=>drvOut(s,e.drv)));
      if(L.length)RS={key,entries:L.map(e=>Object.assign({},e)),open:0,mode:'drive',more:false};}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
function entRun82(s){if(!s||!s.pre82||R||s.mode==='racer')return;Object.keys(s.pre82).forEach(k=>{const rc=raceByKey(k),E=s.pre82[k];if(!rc||(rc.y-1895)*12+rc.m<mi(s)||s.raceDone[k]!==undefined){delete s.pre82[k];return;}
    if(rc.y!==s.y||rc.m!==s.m)return;let ok=false;try{ok=!!(raceStatus(rc,s)||[])[2];}catch(e){errQuiet(e);}delete s.pre82[k];if(!ok)return;
    const cars=raceCarsFor(s,rc);let L=E.e.filter(e=>cars.some(m=>m.id===e.car)&&!meCtx80(rc,()=>drvOut(s,e.drv)));if(!L.length){const M=managerPlan(s,rc);L=M?M.entries:[];}if(!L.length){addLog(`«${rc.name}»: выставить некого — заявка пропала.`,'bad');return;}
    if(s.chal&&s.chal.acc&&s.chal.rk===k&&L.length)addLog(`Команда едет «${rc.name}» без вас.`,'');
    RS={key:k,entries:L.map(e=>Object.assign({},e)),open:0,mode:'calc',more:false,quiet:1};const tot=setupTotal(rc,s);if(noPay(s,tot.total)){RS=null;addLog(`«${rc.name}»: денег на заявку не хватило.`,'bad');return;}
    try{RACE_ACT.raceGo();}catch(e){console.warn('ent82',e);RS=null;}});}
{const f0=raceAutoMonth;raceAutoMonth=function(s){try{entRun82(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// карточка гонки: «Заявка — с апреля», заявка подана, занятые пилоты команды
{const f0=raceStatus;raceStatus=function(rc,s){const S=f0.apply(this,arguments);try{if(S&&S[0]==='Скоро'&&s&&s.mode!=='racer'){if(entOf82(s,rc))return ['Заявлены ✓','good',false];if(entCan82(rc,s))return ['Заявки принимают','good',false];}
    if(S&&S[2]&&s&&entOf82(s,rc))return ['Заявлены — гонка в этом месяце','good',true];}catch(e){errQuiet(e);}return S;};}
function entRow82(rc,s){if(!s||s.mode==='racer'||rc.match)return '';const E=entOf82(s,rc);
  if(E)return `<p class="small good" style="margin-top:4px">Заявка подана: ${E.e.map(e=>e.drv==='me'?esc(meName(s)):esc((drv82(e.drv)||{n:''}).n)).join(', ')}. ${rc.m===s.m&&rc.y===s.y?'Не поедете сами — команда проведёт гонку в конце месяца.':'Гонка — в свой месяц.'} <button class="linkbtn small" data-act="ent82x" data-k="${esc(rc.key)}">отозвать</button></p>`;
  if(entCan82(rc,s)&&!(s.cres&&s.cres[rc.key]))return `<div class="btns" style="margin-top:8px"><button class="btn sm" data-act="ent82" data-k="${esc(rc.key)}">Заявить заранее<small>состав подберёт менеджер, сама гонка — в свой месяц</small></button></div>`;return '';}
function busyRow82(rc,s){if(!s||s.mode==='racer'||rc.match||!(s.drivers||[]).length)return '';if(rc.y!==s.y||rc.m<s.m||rc.m>s.m+1||(s.raceDone&&s.raceDone[rc.key]!==undefined))return '';
  const L=(s.drivers||[]).map(id=>[drv82(id),drvWhy82(s,id,rc)]).filter(x=>x[0]&&x[1]);return L.length?`<p class="small muted" style="margin-top:4px">${L.slice(0,4).map(x=>`${esc(x[0].n)} — ${esc(x[1])}`).join('; ')}</p>`:'';}
{const f0=raceItem;raceItem=function(rc,s){const h=f0.apply(this,arguments);try{const st=raceStatus(rc,s),x=(st[0]==='Скоро'||/Заяв/.test(st[0])?entRow82(rc,s):'')+(st[2]||/Заяв/.test(st[0])?busyRow82(rc,s):'');return x?h.replace(/<\/div>\s*$/,x+'</div>'):h;}catch(e){errQuiet(e);return h;}};}

function tiredTxt82(s,id){const p=tired82(s,id,{key:'~',y:s.y,m:s.m,d:28,t:'circuit',name:''});return p?`устал: гонка за гонкой без отдыха, мастерство −${Math.round(p*100)} %`:'';}
/* ---------- сколько пилотов нужно ---------- */
function racePlan82(s,m,y){return RACES.filter(r=>r.y===y&&r.m===m&&!r.match&&!(s.raceDone&&s.raceDone[r.key]!==undefined)&&!(s.cres&&s.cres[r.key])&&!raceWarBlocked(r,s)&&raceEligible(r,s)&&raceCarsFor(s,r).length);}
function drvNeed82(L){const D=L.map(r=>({r,d:rcDays82(r)})).sort((a,b)=>a.d.a-b.d.a),P=[];D.forEach(x=>{const e=x.d.b+rest82(x.r,x.d),h=hostOf82(x.r),q=P.find(p=>x.d.a-p.e>=travel82(p.h,h,x.r.y)||sameMeet82(p.k,x.r.key));if(q){q.e=e;q.h=h;q.k=x.r.key;}else P.push({e,h,k:x.r.key});});return P.length;}
function needLine82(s){if(!s||s.mode==='racer')return '';const out=[];[0,1].forEach(q=>{const t=s.m+q,m=t%12,y=s.y+(t>11?1:0),L=racePlan82(s,m,y);if(L.length<2)return;const n=drvNeed82(L),have=(s.drivers||[]).filter(id=>!injOf(s,id)&&!drvRetired(s,id)).length+(pioRacer(s)?1:0);
    if(n>have)out.push(`На ${MONTHS[m].toLowerCase()} — ${L.length} ${plural(L.length,'гонка','гонки','гонок')}: нужно ${n} ${plural(n,'гонщик','гонщика','гонщиков')}, у вас ${have}. Нанять, брать гостей на один этап — или отказаться от части этапов.`);});
  return out.length?`<p class="small warn" style="margin-top:6px">${out.map(esc).join('<br>')}</p>`:'';}
{const f0=teamCard;teamCard=function(s){const h=f0.apply(this,arguments);try{const x=needLine82(s);let r=x?h.replace('<div class="label" style="margin-top:14px">Пилоты по контракту',x+'<div class="label" style="margin-top:14px">Пилоты по контракту'):h;
    (s.drivers||[]).forEach(id=>{const d=drv82(id);if(!d)return;const n=drvYear82(s,id,s.y).length,t=`<p class="small muted">${esc([discLine82(d,s.y),`стартов в ${s.y} году — ${n} из ${yLim82(s,id,s.y)}`,tiredTxt82(s,id)].filter(Boolean).join(' · '))}</p>`,a=`data-act="fire" data-k="${id}">Уволить</button></div>`;r=r.replace(a,a+t);});return r;}catch(e){errQuiet(e);return h;}};}

/* ---------- старые партии: старты этого и прошлого года — в календарь пилотов ---------- */
function dcMigrate82(s){if(!s||s.dcm82||s.mode==='racer')return;s.dcm82=1;(s.raceLog||[]).forEach(r=>{if(r.drv&&RU82_WAS[r.drv])r.drv=RU82_WAS[r.drv];});const by=new Map();DRIVERS.forEach(d=>[d.n,d.lat82].forEach(n=>{if(!n)return;const o=by.get(n);if(!o||(s.drivers||[]).includes(d.id)||d.sk>o.sk&&!(s.drivers||[]).includes(o.id))by.set(n,d);}));
  (s.raceLog||[]).filter(r=>r.y>=s.y-1&&r.cls!=='moto').forEach(r=>{const rc=raceByKey(r.key);if(!rc)return;const d=by.get(r.drv),id=d?d.id:/^Вы/.test(r.drv||'')?'me':null;if(id)dcAdd82(s,id,rc);});}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{if(s&&s.y){dcMigrate82(s);unretire82(s);}}catch(e){errQuiet(e);}return s;};}
// каждый месяц: старое — прочь, ушедшие — из состава
{const f0=drvMonth;drvMonth=function(s){const r=f0.apply(this,arguments);try{retireDrop82(s);if(s.m===0&&s.dc82)Object.keys(s.dc82).forEach(id=>{const L=s.dc82[id].filter(x=>x[5]>=s.y-1);if(L.length)s.dc82[id]=L;else delete s.dc82[id];});}catch(e){errQuiet(e);}return r;};}
// 82.34, заказ «сценариев»: гонка прошла — непринятый вызов на неё снят; в старых партиях пари на уже пройденную гонку закрывается её итогом
function chalPast82(s){const C=s&&s.chal;if(!C||C.type!=='race')return;const rc=raceByKey(C.rk);if(!s.raceDone||s.raceDone[C.rk]===undefined)return;s.chal=null;if(!C.acc)return;
  const me=s.raceDone[C.rk]>0?s.raceDone[C.rk]:999,rp=s.riv&&s.riv.rp&&s.riv.rp[C.rk];let th=999;try{const v=rp&&(typeof rp==='object'?rp[C.mq]!==undefined?rp[C.mq]:rp.p:rp);if(+v>0)th=+v;}catch(e){errQuiet(e);}
  const nm=rc?rc.name:'гонка';if(me===999&&th===999){addLog(`Пари с ${C.mq} на «${nm}» не состоялось: ни одна машина не доехала до финиша.`);return;}
  const win=me<th;s.cash+=win?C.stake:-C.stake;s.rep=clamp(s.rep+(win?2:-1.5),0,100);addLog(`⚔️ Пари с ${C.mq} на «${nm}» ${win?'выиграно':'проиграно'} — по итогу уже пройденной гонки. ${win?'+':'−'}${money(C.stake)}.`,win?'good':'bad');
  try{duelOutcome(s,C,win,{me,them:th});}catch(e){errQuiet(e);}}
{const f0=raceResults;raceResults=function(rc){const r=f0.apply(this,arguments);try{const s=G,C=s&&s.chal;if(C&&C.type==='race'&&!C.acc&&rc&&C.rk===rc.key){s.chal=null;addLog(`Вызов ${C.mq} на «${rc.name}» снят: гонка прошла, ответа не было.`,'');}}catch(e){errQuiet(e);}return r;};}
{const f0=chalMonth;chalMonth=function(s){try{chalPast82(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
