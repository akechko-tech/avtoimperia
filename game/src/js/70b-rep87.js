/* ================= 0.86: РЕПУТАЦИЯ ФИРМЫ УМЕЕТ ПАДАТЬ (ТЗ 84.12) =================
   Слово автора 28 декабря 2026: «Репутация компании работает только вверх, также должна и сниматься при негативных событиях (как и в реальной жизни)».
   Почему стояла у ста: затухание прибавок выше 60 (81.21) работало только внутри месяца, а победы в гонках, ответы на события и сделки шли мимо него.
   Теперь: 1) любая прибавка выше 60 затухает, 2) чем выше имя, тем больнее потеря, 3) плохих событий больше и цена у них по тяжести,
   4) ответ игрока меняет потерю, а спрятанное вскрывается, 5) крупный скандал помнят в стране, где он случился, 6) всему есть строка в списке причин.
   Цифры — оценка; баланс проверен ботами. На лёгких уровнях потери мягче. */
const REP87={off:0,hi:60,k:{kids:.4,easy:.6,normal:.8,hard:.85,hist:.95}};
let REP87_IN=0;
function repLoss87(s,r0,d){// d<0: у имени в сто потеря в полтора с лишним раза больше, чем у имени в пятьдесят
  const x=-d,k=(1+.6*clamp((r0-50)/50,0,1))*(REP87.k[s.diff||'normal']||1);return -(x<=8?x*k:x+8*(k-1));}
function repGain87(r0,d){return r0>=REP87.hi?d*Math.max(.05,(100-r0)/(100-REP87.hi)):d;}
function repNote87(s,d,why){if(Math.abs(d)<.005)return;const L=s.rlog87=s.rlog87||[],t=mi(s),w=String(why||'прочее').replace(/\s+/g,' ').trim(),o=L.find(x=>x.t===t&&x.w===w);if(o)o.d=+(o.d+d).toFixed(3);else L.push({t,d:+d.toFixed(3),w});if(L.length>160)s.rlog87=L.filter(x=>x.t>t-12).slice(-160);}
function repShort87(t){t=String(t||'').replace(/<[^>]+>/g,'').trim();const m=/^(.{12,90}?[.!?])(\s|$)/.exec(t);t=m?m[1].replace(/\.$/,''):t;return t.length>92?t.slice(0,90).replace(/\s+\S*$/,'')+'…':t;}
// сверка: что изменилось с прошлого раза — тому и причина
let REPW87='';
function repSync87(s,why){if(REP87.off||!s||s!==G||s.mode==='racer'||!Number.isFinite(s.rep))return;if(s.rb87==null){s.rb87=s.rep;return;}const r0=s.rb87,d=s.rep-r0;if(Math.abs(d)<1e-6)return;let v=d;
  if(d<-.45&&d>-40)v=repLoss87(s,r0,d);else if(d>0&&d<15&&!REP87_IN)v=repGain87(r0,d);
  s.rep=clamp(r0+v,0,100);v=s.rep-r0;s.rb87=s.rep;repNote87(s,v,why||REPW87||'прочее');}
{const f0=addLog;addLog=function(text){try{if(typeof G!=='undefined'&&G&&G.mode!=='racer')repSync87(G,repShort87(text));REPW87=repShort87(text);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=pushEvent;pushEvent=function(e){try{if(typeof G!=='undefined'&&G&&G.mode!=='racer')repSync87(G);}catch(x){errQuiet(x);}return f0.apply(this,arguments);};}
{const f0=save;save=function(){try{if(G)repSync87(G);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{if(s&&s.mode!=='racer'&&s.rb87==null&&Number.isFinite(s.rep))s.rb87=s.rep;}catch(e){errQuiet(e);}return s;};}
// молва владельцев — строка месяца с главной причиной
function repTalk87(s,r,act,r0,tg){if(REP87.off||s!==G)return;const d=s.rep-r0;s.rb87=s.rep;let w='молва владельцев';try{if(tg==null)w='машин в продаже нет: о марке забывают';else if(d<0){const op=act.find(m=>overpower(m)&&m.lastSold>0),df=defectRate(s);
    w=op?`у «${op.name}» рама не держит мотор`:df>.06?'брак: машины возвращают':(r.lostCap||0)>r.sold*.5?'долгие очереди: машин не хватает':'машины не лучше, чем у соперников, а ждут большего';}else w='владельцы хвалят машины';}catch(e){errQuiet(e);}repNote87(s,d,w);}
// конец счёта месяца (16c3-innov81.js): прибавки месяца затухают общим счётом — строки списка сводим к тому же итогу
let REP87_N=null;
function repEnd87(s,r0){if(REP87.off||s!==G||s.mode==='racer')return;REP87_IN=0;const L=REP87_N?(s.rlog87||[]).filter(x=>x.t>=REP87_N.t).map(x=>({x,d:x.d-(REP87_N.m.get(x)||0)})).filter(o=>o.d):[],d=s.rep-r0;s.rb87=s.rep;REP87_N=null;
  const pos=L.filter(o=>o.d>0).reduce((a,o)=>a+o.d,0),neg=L.filter(o=>o.d<0).reduce((a,o)=>a+o.d,0),tg=Number.isFinite(s.repT81)?s.repT81:null;if(pos>0&&pos+neg>0&&r0>=REP87.hi){const k=clamp(((pos+neg)*Math.max(.05,(100-r0)/(100-REP87.hi))-neg)/pos,0,1);L.forEach(o=>{if(o.d>0){o.x.d=+(o.x.d-o.d*(1-k)).toFixed(3);o.d*=k;}});}
  const rest=d-L.reduce((a,o)=>a+o.d,0);repNote87(s,rest,tg==null?'прочее':rest<0?`имя выше заслуг марки (уровень ${Math.round(tg)})`:`имя догоняет заслуги марки (уровень ${Math.round(tg)})`);}
{const f0=step;step=function(){const s=G,on=s&&!REP87.off&&!s.over&&s.mode!=='racer'&&!arguments.length;if(!on)return f0.apply(this,arguments);repSync87(s);const t0=mi(s);REPW87='';REP87_IN=1;REP87_N={t:t0,m:new Map((s.rlog87||[]).filter(x=>x.t>=t0).map(x=>[x,x.d]))};let r;try{r=f0.apply(this,arguments);}finally{REP87_IN=0;REP87_N=null;}
  try{if(G===s&&mi(s)!==t0){repSync87(s);s.rlog87=(s.rlog87||[]).filter(x=>x.d&&x.t>=mi(s)-13);if(!s.over)repMonth87(s);}}catch(e){console.warn('rep87',e);}
  return r;};}
/* ---------- удар по имени ---------- */
function repHit87(s,d,why,log){repSync87(s);s.rep=clamp(s.rep-d,0,100);const r0=s.rb87;if(log)addLog(log,'bad');else repSync87(s,why);const v=r0-s.rep;if(log&&s.rlog87&&s.rlog87.length&&why)s.rlog87[s.rlog87.length-1].w=why;return v;}
function ago87(s,k,n){const T=s.rt87=s.rt87||{};if(mi(s)-(T[k]??-999)<n)return false;T[k]=mi(s);return true;}
function warNow87(s){try{return !!(s.military||(typeof w2Shut==='function'&&w2Shut(s,s.country))||(s.w2demob||0)>mi(s)||s.occ||s.soviet||s.plan80);}catch(e){return false;}}
/* ---------- месяц: то, что раньше сходило с рук ---------- */
function repMonth87(s){if(DIF().simple&&s.diff==='kids'){repBig87(s);return;}const war=warNow87(s),r=s.last||{};
  // забастовка
  if(s.strikeNow&&ago87(s,'strike',3))repHit87(s,3,'забастовка на заводе','Забастовка попала в газеты: покупатели сомневаются в марке.');
  // массовое увольнение: за полгода завод потерял больше трети людей
  {const W=s.wk87=s.wk87||[];W.push(s.workers||0);if(W.length>7)W.shift();const mx=Math.max(...W),cut=mx>0?1-(s.workers||0)/mx:0;if(!war&&mx>=300&&cut>.35&&ago87(s,'cut',12))repHit87(s,1.5+4*clamp((cut-.35)/.4,0,1),'массовые увольнения',`За полгода с завода ушёл каждый ${cut>.6?'второй':'третий'}: об увольнениях пишут газеты.`);}
  s.models.forEach(m=>{if(m.air)return;const M=m.r87=m.r87||{};
    // резкий рост цены у ходовой модели
    if(m.status==='prod'){const c=cpi(s);M.p=M.p||[];M.p.push(+(m.price/c).toFixed(1));if(M.p.length>4)M.p.shift();const p0=Math.min(...M.p);if(!war&&(m.lastSold||0)>=20&&p0>0&&m.price/c/p0>1.18&&M.p.length>2&&ago87(s,'price',12)){repHit87(s,1.5+4*clamp(m.price/c/p0-1.18,0,.5),`«${m.name}» резко подорожала`,`«${m.name}» подорожала на ${Math.round((m.price/c/p0-1)*100)}% за три месяца: покупатели возмущены.`);M.p=[+(m.price/c).toFixed(1)];}}
    // брошенная новинка: сняли раньше двух лет, а купили её многие
    if(M.st==='prod'&&m.status!=='prod'&&!war&&(m.totalSold||0)>=200&&mi(s)-(m.launched||0)<24&&!m.spun&&!s.models.some(x=>x!==m&&x.status==='prod'&&segOf(x)===segOf(m)&&(x.launched||0)>(m.launched||0))&&ago87(s,'drop',12))repHit87(s,2,`«${m.name}» бросили через ${Math.max(1,mi(s)-(m.launched||0))} мес.`,`«${m.name}» сняли, не дав ей и двух лет: владельцы остались без запчастей и без замены.`);
    M.st=m.status;});
  // убытки год подряд: о марке говорят «на грани»
  {const N=s.ls87=(r.profit||0)<0&&s.cash<0?(s.ls87||0)+1:0;if(N>=6&&ago87(s,'loss',12))repHit87(s,3,'слухи о разорении',`Полгода убытков и долгов: дилеры спрашивают, доживёт ли «${s.company}» до весны.`);}
  repBig87(s);repOut87(s);}
/* ---------- опасный дефект: редкое, но тяжёлое ---------- */
const DEF87=[[1895,'рулевая тяга ломается на ходу','Машину не удержать: она уходит с дороги.'],[1912,'отлетают колёса','Гайки ступиц не держат: на скорости колесо сходит с оси.'],[1924,'отказывают тормоза','На спуске педаль проваливается: лопаются трубки и тяги.'],[1938,'двери открываются в повороте','Замки слабые: пассажиры выпадают из машины.'],[1956,'машину заносит без причины','Задняя подвеска подламывается в быстром повороте.'],[1967,'бак загорается при ударе сзади','Бак стоит слишком близко к бамперу: от удара он рвётся.'],[1980,'машина сама набирает ход','Привод газа заедает: водители не могут остановиться.'],[1992,'шины расслаиваются на трассе','На жаре и скорости протектор отходит, машина опрокидывается.']];
const MDEF87=[[1895,'ломается передняя вилка','Мотоцикл складывается на ходу.'],[1930,'заклинивает мотор на ходу','Заднее колесо встаёт — и гонщик на дороге.'],[1969,'переднее колесо «пляшет» на скорости','Рама гнётся: на трассе руль вырывает из рук.']];
function defOf87(s,m){const L=isMoto(m)?MDEF87:DEF87;return L.filter(x=>x[0]<=s.y).slice(-1)[0];}
function defCost87(s,m){const n=Math.max(20,Math.round((m.lastSold||0)*Math.min(24,mi(s)-(m.launched||0)+1)));return {n,all:Math.round(n*m.price*.02/100)*100,quiet:Math.round(n*m.price*.007/100)*100};}
function defWhere87(m,s){const B=m.soldBy||{};return Object.keys(B).sort((a,b)=>B[b]-B[a])[0]||s.country;}
function repBig87(s){if(s.def87||DIF().simple||!(DIF().scandal>0)||warNow87(s)||mi(s)-((s.rt87||{}).def??-999)<48||mi(s)-(s.start87??(s.start87=mi(s)))<24)return;
  for(const m of s.models){if(m.status!=='prod'||(m.lastSold||0)<15||mi(s)-(m.launched||0)<6)continue;const p=.0018*(1+1.6*clamp(qualityRisk(m,s),0,2.5))*DIF().scandal*Math.min(3,Math.log10(1+m.lastSold))*(s.y>=1966?1.3:s.y<1910?.5:1);if(Math.random()>p)continue;
    ago87(s,'def',0);const D=defOf87(s,m),C=defCost87(s,m),c=defWhere87(m,s),dead=1+Math.floor(Math.random()*Math.min(9,1+Math.log10(1+C.n)*2));s.def87={id:m.id,n:m.name,what:D[1],c,all:C.all,quiet:C.quiet,dead,t:mi(s)};
    pushEvent({kicker:'Опасный дефект',own:1,noArt:1,sad:1,loud:1,carId:m.id,title:`«${m.name}»: ${D[1]}`,deck:`${COUNTRIES[c]?COUNTRIES[c].name:c}: ${dead>1?`погибли ${dead} ${plural(dead,'человек','человека','человек')}`:'погиб человек'}`,
      text:`${D[2]} Инженеры подтвердили: виновата конструкция. На дорогах — ${fmtN(C.n)} таких машин.\nПризнать и отозвать — имя пострадает сейчас, но люди запомнят честность. Чинить тихо — дешевле, но если узнают, будет хуже. Отрицать — бесплатно, пока не начнётся суд.`,
      choices:[[`Признать и отозвать все · ${money(C.all)}`,'rep87:own'],[`Тихо чинить у дилеров · ${money(C.quiet)}`,'rep87:quiet'],['Отрицать','rep87:deny']]},true);return;}}
function scar87(s,c,v){const S=s.scar87=s.scar87||{};S[c]={v:Math.max(v,(S[c]&&scarNow87(s,c))||0),t:mi(s)};}
function scarNow87(s,c){const o=s.scar87&&s.scar87[c];if(!o)return 0;return o.v*clamp(1-(mi(s)-o.t)/(24+o.v*2),0,1);}
{const f0=modelExtrasB;modelExtrasB=function(md,c,s){const v=f0.apply(this,arguments);return s&&s.scar87&&s.scar87[c]?v-.013*scarNow87(s,c):v;};}
function repPick87(s,k){const D=s.def87;s.def87=null;if(!D)return;const m=s.models.find(x=>x.id===D.id),nm=D.n;
  if(k==='own'){s.cash-=D.all;repHit87(s,4,`опасный дефект «${nm}»: признали и отозвали`,`«${nm}»: «${s.company}» отозвала все машины и починила за свой счёт (${money(D.all)}). Газеты пишут о честности.`);scar87(s,D.c,4);if(m){m.scandalK=.12;m.scandalUntil=mi(s)+3;}}
  else if(k==='quiet'){s.cash-=D.quiet;(s.hid87=s.hid87||[]).push({n:nm,id:D.id,c:D.c,what:D.what,dead:D.dead,at:mi(s)+4+Math.floor(Math.random()*12),p:.5,d:12,how:'тихо меняла детали у дилеров'});addLog(`«${nm}»: дилеры меняют детали под видом обычного ремонта (${money(D.quiet)}).`);}
  else{repHit87(s,6,`опасный дефект «${nm}»: отрицали`,`«${nm}»: компания заявила, что виноваты водители.`);scar87(s,D.c,8);if(m){m.scandalK=.25;m.scandalUntil=mi(s)+8;}(s.hid87=s.hid87||[]).push({n:nm,id:D.id,c:D.c,what:D.what,dead:D.dead,at:mi(s)+3+Math.floor(Math.random()*12),p:.7,d:16,how:'знала и отрицала'});}}
// спрятанное вскрывается
function repOut87(s){if(!s.hid87||!s.hid87.length)return;const i=s.hid87.findIndex(h=>h.at<=mi(s));if(i<0)return;const h=s.hid87.splice(i,1)[0];if(Math.random()>h.p){addLog(`История с «${h.n}» забылась: доказательств не нашли.`);return;}
  const m=s.models.find(x=>x.id===h.id),fine=Math.round(Math.max(2000*cpi(s),(s.last&&s.last.rev||0)*(h.soft?.06:.25))/100)*100;s.cash-=fine;const v=repHit87(s,h.d,`вскрылось: ${h.how} («${h.n}»)`,`Суд: «${s.company}» ${h.how}. Возмещение — ${money(fine)}.`);scar87(s,h.c,h.d*1.3);if(m){m.scandalK=Math.max(m.scandalK||0,h.soft?.25:.45);m.scandalUntil=mi(s)+12;}
  pushEvent({kicker:'Скандал',own:1,noArt:1,sad:1,loud:1,title:'Завод знал',deck:`«${h.n}» · репутация −${Math.round(v)} · возмещение ${money(fine)}`,text:`Инженер передал газетам служебную записку: «${s.company}» ${h.how}. ${h.what?`«${h.n}»: ${h.what}. `:''}Суд присудил семьям и владельцам ${money(fine)}. ${COUNTRIES[h.c]?`Страна, где помнят дольше всего: ${COUNTRIES[h.c].name}.`:''}`,choices:[['Принять','ok']]},true);}
{const f0=resolve;resolve=function(key){const m=/^rep87:(\w+)$/.exec(String(key||''));if(m)try{repPick87(G,m[1]);}catch(e){console.warn('rep87',e);}const r=f0.apply(this,arguments);try{if(G&&G.mode!=='racer')repSync87(G);}catch(e){errQuiet(e);}return r;};}
// обычный скандал с поломками (13b-economy.js): отрицали — может вскрыться
{const f0=qualityResolve;qualityResolve=function(s,key){const m=s.models.find(x=>x.id===s.scandalMd),r=f0.apply(this,arguments);if(m&&key==='qDeny'&&!REP87.off){(s.hid87=s.hid87||[]).push({n:m.name,id:m.id,c:defWhere87(m,s),what:'',at:mi(s)+4+Math.floor(Math.random()*10),p:.4,d:7,soft:1,how:'скрывала жалобы на поломки'});scar87(s,defWhere87(m,s),6);}return r;};}
/* ---------- гонки: провал и авария по вине машины ---------- */
const MECH87=/мотор|коробк|подвеск|тормоз|зажиган|колес|рул|сцеплен|кардан|полуос|рессор|радиатор|клапан|подшипник|цеп/i;
{const f0=raceResults;raceResults=function(rc,res){const s=G,on=s&&s.mode!=='racer'&&!REP87.off&&rc&&!rc.match&&!rc.dx,nm=on?`гонка «${rc.name}»`:'';if(on)repSync87(s);const T=on?(res||[]).filter(r=>r.you):[];
  if(on&&T.length){const mech=T.filter(r=>r.dnf&&MECH87.test(String(r.dnf))),all=T.every(r=>r.dnf),hurt=T.filter(r=>r.inj&&r.inj.sev>=3);
    if(all&&mech.length===T.length&&T.length>1&&rc.major)s.rep=clamp(s.rep-2,0,100);if(hurt.length&&!s.raceDone[rc.key])s.rep=clamp(s.rep-(hurt.some(r=>r.inj.retire)?4:2),0,100);
    REPW87=hurt.length?`${nm}: тяжёлая авария гонщика`:all?`${nm}: все машины сошли`:nm;const d=s.rep-s.rb87;if(d<0)repSync87(s,REPW87);}
  const r=f0.apply(this,arguments);return r;};}
/* ---------- нормы и суды: событие уже есть, цены для имени не было ---------- */
{const f0=step;step=function(){const s=G,on=s&&s.mode!=='racer'&&!REP87.off&&!arguments.length,P=on?new Set(s.pending):null,r=f0.apply(this,arguments);try{if(on&&G===s&&!s.over)s.pending.forEach(e=>{if(P.has(e)||e.r87)return;const t=String(e.title||'');if(/^Штраф за расход топлива/.test(t)){e.r87=1;repHit87(s,2,'штраф за расход топлива');}});}catch(e){errQuiet(e);}return r;};}
/* ---------- список причин ---------- */
function repYear87(s){const t=mi(s),M=new Map();(s.rlog87||[]).filter(x=>x.t>t-13).forEach(x=>{const lv=/ \(уровень (\d+)\)$/.exec(x.w),w=lv?x.w.slice(0,lv.index):x.w,big=!lv&&Math.abs(x.d)>=1,k=big?w+'|'+x.t:w,o=M.get(k)||M.set(k,{w,d:0,t:x.t,n:0}).get(k);o.d+=x.d;o.n++;o.t=Math.max(o.t,x.t);});return [...M.values()].filter(o=>Math.abs(o.d)>=.05);}
function repList87(s){const L=repYear87(s),f=d=>`${d>0?'+':'−'}${Math.abs(d).toFixed(1).replace('.',',')}`,row=o=>`<tr><td>${esc(o.w[0].toUpperCase()+o.w.slice(1))}<small class="muted" style="display:block">${o.n>1?`${o.n} мес. за год`:miShort87(o.t)}</small></td><td class="n ${o.d>0?'good':'bad'}">${f(o.d)}</td></tr>`,
  up=L.filter(o=>o.d>0).sort((a,b)=>b.d-a.d),dn=L.filter(o=>o.d<0).sort((a,b)=>a.d-b.d),sum=A=>A.reduce((a,o)=>a+o.d,0);if(!L.length)return '<p class="small muted" style="margin-top:8px">За последний год имя марки не менялось.</p>';
  const part=(h,A)=>A.length?`<h3 style="margin-top:12px">${h} <span class="${sum(A)>0?'good':'bad'}">${f(sum(A))}</span></h3><table class="pl" style="margin-top:4px">${A.slice(0,9).map(row).join('')}${A.length>9?`<tr><td class="muted">Прочее: ${A.length-9}</td><td class="n">${f(sum(A.slice(9)))}</td></tr>`:''}</table>`:'';
  return part('Сняли',dn)+part('Прибавили',up);}
function miShort87(t){return `${MONTHS_N[((t%12)+12)%12]} ${1895+Math.floor(t/12)}`;}
function repSheet87(s){repSync87(s);const S=Object.keys(s.scar87||{}).map(c=>[c,scarNow87(s,c)]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]);
  openSheet(`<div class="row"><div><span class="label">Имя марки</span><h2 style="margin-top:2px">Репутация ${Math.round(s.rep)} из 100</h2></div><button class="iconbtn" data-act="close" aria-label="Закрыть">×</button></div>
    <p class="small muted" style="margin-top:6px">За последние 12 месяцев. Чем выше имя, тем труднее его поднять и тем больнее падать.</p>${repList87(s)}
    ${S.length?`<h3 style="margin-top:12px">Скандал ещё помнят</h3><p class="small" style="margin-top:4px">${S.map(x=>`${esc((COUNTRIES[x[0]]||{}).name||x[0])} — продажи ниже примерно на ${Math.max(1,Math.round((1-Math.exp(-.013*x[1]))*100))}%`).join('; ')}.</p>`:''}`);}
Object.assign(ACT,{rep87:()=>{if(G&&G.mode!=='racer')repSheet87(G);}});
{const f0=monthSumCard;monthSumCard=function(s,opt){const h=f0.apply(this,arguments);if(opt&&opt.air||REP87.off)return h;return h.replace(/<div class="kpi"><span class="label">Репутация<\/span>(<b>[\s\S]*?<\/b>)<\/div>/,(m,b)=>{const L=repYear87(s),d=L.reduce((a,o)=>a+o.d,0);return `<div class="kpi" role="button" tabindex="0" data-act="rep87"><span class="label">Репутация ›</span>${b}${Math.abs(d)>=.5?`<small class="${d>0?'good':'bad'}">${d>0?'+':'−'}${Math.abs(d).toFixed(0)} за год</small>`:''}</div>`;});};}
{const f0=repWhyHTML81;repWhyHTML81=function(){return f0.apply(this,arguments)+(REP87.off?'':'<button class="linkbtn small" data-act="rep87">Что изменило репутацию за год</button>');};}
