/* ================= 0.21: деньги, риски и ответ конкурентов (ТЗ 0.18, раздел 5) =================
   Деньги от дилеров приходят через 1–2 месяца, а детали оплачены сразу: касса может уйти в минус и при прибыли.
   Кредит стоит по-разному в разные годы; в паники 1907 и 1929 годов банки закрывают кредит и требуют вернуть лишнее.
   Цех строится полгода-год, конвейер ставится с провалом выпуска. Низкая зарплата — текучесть; экономия на качестве —
   поломки и газетный скандал. Конкуренты отвечают на ваш успех: снижают цены, готовят модель-ответ, объединяются,
   переманивают дилеров. Журнал объясняет, почему упали продажи. */

/* ---------- кредит ---------- */
// Годовая ставка в спокойное время; в кризисы — надбавка
const LOAN_RATE={1895:0.055,1906:0.055,1908:0.05,1913:0.05,1914:0.06,1919:0.06,1920:0.075,1921:0.07,1922:0.055,1928:0.055,1929:0.06,1930:0.06,1931:0.055,1934:0.045,1946:0.04,1951:0.045,1956:0.05,1960:0.055};
function creditState(s,y,m){y=y??s.y;m=m??s.m;
  if(s&&s.plan80&&y===s.y&&typeof planEcon80==='function'&&planEcon80(s))return {k:'plan',add:0,lim:0,closed:true,t:'Плановая экономика: банка у завода нет, деньги даёт государство по плану'};   // 0.80 (8.48)
  // 0.36: Россия — после переворота банки закрыты и национализированы; при нэпе кредит даёт Госбанк — тресту и под план
  if(s&&s.country==='ru'){const t=y+m/12;if(t>=1917.83&&t<1921.25)return {k:'rev',add:0.03,lim:0.3,closed:true,t:'Банки национализированы: кредита нет'};
    if(t>=1921.25)return {k:'gos',add:0.02,lim:0.5,closed:false,t:'Госбанк даёт кредит тресту — под план и с отчётом'};}
  if((y===1907&&m>=9)||(y===1908&&m<=3))return {k:'panic',add:0.035,lim:0.55,closed:y===1907,t:'Паника 1907 года: банки не дают денег'};
  if(y===1929&&m>=9)return {k:'crash',add:0.035,lim:0.4,closed:true,t:'Биржевой крах: кредит закрыт'};
  // 0.60: депрессия — банки урезают кредит; США, январь–март 1933-го — банки закрыты («банковские каникулы»); Германия, июль–декабрь 1931-го — банковский кризис;
  // Германия после капитуляции и до денежной реформы (июнь 1948-го) — кредита нет
  if(s&&s.country==='us'&&y===1933&&m<=2)return {k:'panic',add:0.035,lim:0.4,closed:true,t:'Банковский кризис 1933 года: банки закрыты'};
  if(s&&s.country==='de'&&y===1931&&m>=6)return {k:'panic',add:0.035,lim:0.4,closed:true,t:'Банковский кризис 1931 года: банки закрыты'};
  if(s&&s.country==='de'&&((y===1945&&m>=5)||y===1946||y===1947||(y===1948&&m<=4)))return {k:'tight',add:0.03,lim:0.3,closed:true,t:'Разруха и оккупация: банки не дают кредита'};
  if(y>=1930&&y<=1932)return {k:'tight',add:0.02,lim:0.55,closed:false,t:'Депрессия: банки урезают кредит'};
  if((y===1920&&m>=6)||(y===1921&&m<=8))return {k:'tight',add:0.02,lim:0.55,closed:false,t:'Послевоенный спад: банки урезают кредит'};
  if(isWar(y,m,s.country))return {k:'war',add:0.01,lim:0.85,closed:false,t:'Война: деньги идут на военные займы'};
  return {k:'ok',add:0,lim:1,closed:false,t:''};}
function loanRate(s){const cs=creditState(s);return clamp(tabAt(LOAN_RATE,yf(s))+cs.add+(s.rep>=80?-0.01:s.rep<35?0.015:0)+(DIF().rate||0)+(typeof legalRateAdd==='function'?legalRateAdd(s):0)-((s.rateCut||0)>mi(s)?0.015:0),0.03,yf(s)>1961?0.24:0.17);}
function loanOpen(s){return !creditState(s).closed;}
// 0.27: касса ушла в минус (траты в течение месяца, гонка, событие) — банк сразу покрывает его кредитом, пока есть лимит;
// когда лимит исчерпан, минус — это долг поставщикам и рабочим (отсрочка), до предела банкротства
function autoCredit(s){if(!s||s.over||!(s.cash<0)||!loanOpen(s))return 0;if(typeof PAY_ACT!=='undefined'&&PAY_ACT&&typeof creditAfter==='function'){const n=creditAfter(s,PAY_ACT.c0);if(n)return n;}/* 0.80 (8.34): покупка с кнопки — в кредит, со своим сообщением */const room=Math.max(0,maxLoan(s)-(s.loan||0)),n=Math.min(room,Math.ceil(-s.cash/1000)*1000);if(n<=0)return 0;
  s.loan=(s.loan||0)+n;s.cash+=n;if(mi(s)-(s.odSaid??-99)>=3){s.odSaid=mi(s);addLog(`Касса ушла в минус — банк покрыл перерасход кредитом ${money(n)} (${pct(loanRate(s),1)} годовых).`,'bad');}return n;}
// Банк требует вернуть кредит сверх лимита: в кризис — за 3 месяца, в спокойное время — понемногу за год
// (0.21: в кризис банк решает один раз — лимит на первый месяц кризиса держится до конца: долг по частям не «уменьшает» требование)
function loanRecall(s,r){if(typeof planFirm==='function'&&planFirm(s))return;/* 0.80: у завода при плане банковской ссуды и её отзыва нет */const cs=creditState(s),hard=cs.k!=='ok'&&cs.k!=='war',held=hard&&s.recall&&s.recall.k===cs.k&&s.recall.lim!=null;
  const lim=held?Math.min(maxLoan(s),s.recall.lim):maxLoan(s),ex=s.loan-lim;if(ex<=Math.max(500,s.loan*0.02)){if(!held)s.recall=null;return;}
  const k=(DIF().recall??1);if(!k||(s.noRecall||0)>mi(s))return;const mo=cs.k==='crash'?2:3;
  if(!s.recall||s.recall.k!==cs.k){s.recall={k:cs.k,t:mi(s),lim:hard?lim:null};
    if(hard&&!s.pending.length)pushEvent({kicker:'Банк',title:'Банк требует вернуть кредит',deck:`${cs.t} · ${money(ex)} за ${mo===2?'два месяца':'три месяца'} — по ${money(Math.ceil(ex/mo/1000)*1000)} в месяц`,
      text:`${cs.t}. Залог — завод и склад — подешевел, и банк урезал лимит «${s.company}» до ${money(lim)}${s.loan>0&&levCut(s,cs)<1?' — тем, у кого долг велик по сравнению с прибылью, банки режут кредит сильнее':''}. Сверх него — ${money(ex)}: их нужно вернуть за ${mo===2?'два месяца':'три месяца'}, по ${money(Math.ceil(ex/mo/1000)*1000)} в месяц — деньги спишут со счёта сами.${s.inv&&((s.inv.st||0)>0||Object.values(s.inv.b||{}).some(v=>v>0))?' Если в кассе не хватит, казначей продаст облигации и акции.':''}\nЧто можно сделать: продать излишки склада со скидкой, сократить выпуск и расходы, отложить стройку. Если касса уйдёт в минус больше допустимого — кредиторы закроют завод.`,choices:[['Понятно','ok']]},false);}
  const left=hard?Math.max(1,mo-(mi(s)-s.recall.t)):12;let pay=Math.min(ex,Math.max(ex/left,300)*k);
  // 0.80 (ТЗ 8.49, п. 7): в спокойное время банк не разоряет прибыльный завод — за месяц берёт не больше прибыли месяца и половины свободной кассы
  // (у «Первого автозавода» за семь месяцев банк забрал $124 670 при прибыли $23 346 — и закрыл завод, который не был в убытке)
  if(!hard)pay=Math.min(pay,Math.max(0,r.profit||0)+Math.max(0,s.cash)*0.5);
  if(!(pay>0))return;s.loan-=pay;s.cash-=pay;r.recall=pay;}

/* ---------- оборотные деньги ---------- */
// Дилеры платят заводу не сразу: 55% выручки — через месяц, 45% — через два; с продажей в кредит — ещё дольше
function arSplit(s){const k=DIF().ar??1;if(!k)return [1];return techLv(s,'credit')?[0.35,0.35,0.3]:[0.55,0.45];}
function arTotal(s){return (s.ar||[]).reduce((a,b)=>a+b,0);}
// старое сохранение: часть кассы «в пути» от дилеров — стоимость компании не меняется
function arMigrate(s){if(s.ar)return;s.ar=[];const R=s.last?(s.last.rev||0)+(s.last.ord||0):0;if(R>0&&mi(s)>0){const x=Math.max(0,Math.min(R,s.cash));const sp=arSplit(s);sp.forEach((f,i)=>s.ar[i]=x*f);s.cash-=x;}}
function arCollect(s,R){if(!(DIF().ar??1)||s.plan80){/* 0.80 (8.48): при плане государство платит при сдаче — оборотные деньги завода не замораживаются */const old=arTotal(s);s.ar=[];return R+old;}arMigrate(s);const A=s.ar,got=A.shift()||0,sp=arSplit(s);sp.forEach((f,i)=>A[i]=(A[i]||0)+R*f);return got;}

/* ---------- стройка ---------- */
// Цех строится 6–12 месяцев: чем больше расширение, тем дольше
function capMonths(s,n){return Math.max(1,Math.round(clamp(6+6*n/Math.max(1,s.cap),6,12)*(DIF().build??1)));}
function capOrder(s,n,quiet){n=Math.max(1,Math.round(n));const c=n*capUnitCost(s);if(noPay(s,c))return false;s.cash-=c;s.plantVal+=c;const left=capMonths(s,n);
  (s.capBuild=s.capBuild||[]).push({units:n,left,t:left});if(!quiet)addLog(`Заложен новый цех: +${fmtN(n)} ${word82(n,'мест')}, ${money(c)}. Стройка — ${left} мес.`);return true;}
function whMonths(s){return Math.max(1,Math.round(2*(DIF().build??1)));}
function whOrder(s,n,quiet){n=Math.max(1,Math.round(n));const c=n*whUnitCost(s);if(noPay(s,c))return false;s.cash-=c;s.plantVal+=c;(s.whBuild=s.whBuild||[]).push({units:n,left:whMonths(s)});
  if(!quiet)addLog(`Строится склад на ${fmtN(n)} ${word82(n,'машин','a')} (${money(c)}), ${whMonths(s)} мес.`);return true;}
// Движущийся конвейер ставят в работающем цеху: пока идёт перестройка, выпуск ниже на четверть
function convRebuild(s){return !!(s.techBuild&&s.techBuild.k==='line'&&techLv(s,'line')===1);}

/* ---------- зарплата и текучесть ---------- */
// Сколько рабочих уходит за месяц: при низкой зарплате — каждый двенадцатый, при «пяти долларах» — почти никто
const QUIT={low:0.08,market:0.04,good:0.02,five:0.006};
function turnover(s,r){const q=(QUIT[s.wagePol||'market']||0.04)*(DIF().quit??1),n=Math.round(s.workers*q);if(n<1)return;
  const c=n*8*cpi(s)*(s.staffAuto?1:0.5);r.turn=(r.turn||0)+c;s.quitN=n;}

/* ---------- скидка дилерам ---------- */
const DPOL={low:{m:0.12,tp:0.85,n:'Маленькая',d:'12% цены: больше денег заводу, но дилеры торгуют вяло и уходят к конкурентам'},
  std:{m:0.16,tp:1,n:'Обычная',d:'16% цены, как у всех'},high:{m:0.2,tp:1.15,n:'Щедрая',d:'20% цены: дилеры держат запас и продают охотнее, никто не уходит'}};
function dMargin(s){s=s||G;return (DPOL[s&&s.dpol]||DPOL.std).m;}
function dTP(s,c){return (DPOL[s&&s.dpol]||DPOL.std).tp;}

/* ---------- качество и скандалы ---------- */
// Дешёвые детали, мотор мощнее рамы, нет контроля качества, низкая зарплата — машины ломаются, пишут газеты
function qualityRisk(md,s){const C=classCompare(md,s),rel=C.by.rel||1;let b=0;
  if(rel<0.9)b+=(0.9-rel)*6;if(overpower(md))b+=1.2;if(!techLv(s,'qc'))b+=s.y>=1905?0.5:0.2;if(s.wagePol==='low')b+=0.35;if(s.y>=1920&&techLv(s,'qc')<2)b+=0.2;b+=1.2*(dvFail(md)-1);return b;}
function qualityMonth(s){if(DIF().simple)return;const k=DIF().scandal??1;if(!k||s.pending.length)return;
  s.models.filter(m=>m.status==='prod'&&(m.lastSold||0)>=5).forEach(md=>{if(s.pending.length)return;const b=qualityRisk(md,s);if(b<=0.4)return;
    if((md.scandalAt??-99)>mi(s)-24)return;const p=0.0035*b*k*Math.min(3,Math.log10(1+md.lastSold));if(Math.random()>p)return;
    md.scandalAt=mi(s);const sold=Math.round((md.lastSold||0)*12),cost=Math.round(sold*0.04*md.price*0.5/100)*100,why=[];
    const C=classCompare(md,s);if((C.by.rel||1)<0.9)why.push('дешёвые детали ломаются');if(overpower(md))why.push('рама не держит мотор');if(!techLv(s,'qc'))why.push('на заводе нет контроля качества');if(s.wagePol==='low')why.push('рабочие меняются каждый месяц');if(dvFail(md)>1.3)why.push('новинки вышли не по ТЗ и ещё не доведены');
    s.scandalMd=md.id;
    pushEvent({kicker:'Скандал',title:`Покупатели жалуются на «${md.name}»`,deck:why.join(', ')||'Поломки одна за другой',
      text:`Газеты печатают письма владельцев «${md.name}»: ${why.join(', ')||'машины ломаются'}. Клубы автомобилистов советуют не покупать.\nМожно отозвать машины и починить за свой счёт — около ${money(cost)}: репутация пострадает меньше, покупатели вернутся быстрее. Можно отрицать — дешевле сейчас, но газеты не забудут, и спрос упадёт надолго.`,
      choices:[[`Отозвать и починить · ${money(cost)}`,'qRecall'],['Отрицать','qDeny']]},true);});}
function qualityResolve(s,key){const md=s.models.find(m=>m.id===s.scandalMd);s.scandalMd=null;if(!md)return;
  if(key==='qRecall'){const sold=Math.round((md.lastSold||0)*12),cost=Math.round(sold*0.04*md.price*0.5/100)*100;s.cash-=cost;s.rep=clamp(s.rep-3,0,100);md.scandalK=0.15;md.scandalUntil=mi(s)+4;
    addLog(`«${md.name}»: машины отозваны и починены (${money(cost)}). Газеты хвалят честность, но покупатели пока осторожны.`,'bad');}
  else{s.rep=clamp(s.rep-8,0,100);md.scandalK=0.35;md.scandalUntil=mi(s)+9;md.scandalAt=mi(s)-18;addLog(`«${md.name}»: компания отрицает поломки. Репутация упала, продажи тоже.`,'bad');}}
function scandalEffect(md,s){return (md.scandalUntil||0)>mi(s)?Math.log(1-(md.scandalK||0)):0;}

/* ---------- ответ конкурентов ----------
   0.51, этап 5: прежнего ответа больше нет. С 0.21 он был вычетом из спроса на машины игрока: «скидки соперников» (до −30 %),
   «модели-ответы» (таяли шесть лет) и «объединение слабых марок в концерн» (×0,78 к спросу навсегда — у самих марок при этом
   не менялось ничего). Отзыв автора на пробную сборку: «формула не уходит после снижения моей доли и искажает экономическую
   сущность происходящего». Теперь соперник отвечает своей ценой, своей машиной и своим заводом — 17c-firms.js.
   Остатки из старых сохранений (s.resp) не действуют и убираются. */
const RESP_CUT_MAX=0.15,RESP_BOOST_MAX=0.6;
function respCut(s,c,g){return 0;}
function cutMax(){const D=DIF();return D.cutMax??RESP_CUT_MAX*(D.cut??1);}
function respBoost(s,c,g){return 0;}
function classLeader(s,c,g){const L=compList(c,g).filter(cp=>!pkIs(cp,s)&&compAlive(cp,s)&&cp.mix&&cp.mix[g]).map(cp=>({cp,v:compVol(cp,s)*cp.mix[g]})).sort((a,b)=>b.v-a.v);return L;}
function rivalsRespond(s,r){if(s.resp)delete s.resp;}

/* ---------- переманивание: дилеры и инженеры ---------- */
function poachMonth(s,r){const t=mi(s);
  // маленькая скидка дилерам — часть дилеров уходит к конкурентам
  if(s.dpol==='low'){for(const c in s.dealers){const d=dealerCount(s,c);if(d>=4&&Math.random()<0.25){const n=Math.max(1,Math.round(d*0.03));s.dealers[c]=d-n;
    if(t-(s.poachSaid||-99)>=6){s.poachSaid=t;addLog(`Конкуренты переманили ${fmtN(n)} ${pluralT(n,'дилера','дилеров','дилеров')}${c===s.country?'':' ('+COUNTRIES[c].name+')'}: у них скидка выше.`,'bad');}}}}
  // касса в минусе — задерживают жалованье: уходят инженеры КБ и часть дилеров
  if(s.cash<0){s.late=(s.late||0)+1;if(s.late>=2){if((s.rd.engOut||0)<=t){s.rd.engOut=t+6;addLog('Жалованье задерживают второй месяц: лучшие инженеры КБ ушли к конкурентам. КБ полгода работает медленнее.','bad');}
    const c=s.country,d=dealerCount(s,c);if(d>=4&&s.late%3===2){const n=Math.max(1,Math.round(d*0.04));s.dealers[c]=d-n;addLog(`Дилеры не получают машин и денег вовремя: ${fmtN(n)} ${pluralT(n,'ушёл','ушли','ушли')} к конкурентам.`,'bad');}}}
  else s.late=0;}

/* ---------- налог на сверхприбыль («военный налог») ----------
   0.25: настоящие сроки и ставки по странам. Налог брали не со всей прибыли, а со «сверхприбыли» — сверх нормы:
   довоенной прибыли (среднее 1911–1913 годов) или процента на вложенный капитал (в США — 8%). Война кончилась,
   а налог платили ещё годы: казне нужно было гасить военные долги. Закон часто принимали задним числом —
   тогда в месяц принятия приходит счёт за всё время с начала его действия.
   lia — с какого месяца считается, law — когда принят (платёж задним числом), end — последний месяц;
   k — ставки по годам: [на сверхприбыль до 1,5 нормы, на сверхприбыль сверх неё]; norm — процент на капитал в год.
   США: 1917 — 20–60% по доходности; 1918 — 30% и 65%; 1919–1921 — 20% и 40%; отменён с 1922 года (закон 1921 года).
   Британия: Excess Profits Duty с августа 1914 года (принят в сентябре 1915-го) — 50%, 1916 — 60%, 1917–1918 — 80%, 1919 — 40%, 1920 — 60%; отменён в 1921 году.
   Франция: закон 1 июля 1916 года, с августа 1914 года и до середины 1920-го — 50%, на крупную сверхприбыль 60%, потом 80%.
   Италия: декрет ноября 1915 года (задним числом с августа 1914-го) — 10–30%, с 1916 года 20–60% по доходности; в 1920 году — закон о конфискации военных сверхприбылей.
   Германия: Kriegssteuergesetz 1916 года, военные сборы 1918 и 1919 годов (ставки упрощены). */
const WAR_TAX={
  us:{lia:[1917,0],law:[1917,9],end:[1921,11],norm:0.08,k:{1917:[0.25,0.45],1918:[0.3,0.65],1919:[0.2,0.4],1920:[0.2,0.4],1921:[0.2,0.4]},
    name:'налог на сверхприбыль (США, 1917–1921)',why:'Военный налог на сверхприбыль: с 1917 по 1921 год — 20–65% прибыли сверх нормы (8% на вложенный капитал или довоенная прибыль). Война кончилась, а долги остались: налог отменят только с 1922 года.'},
  uk:{lia:[1914,7],law:[1915,8],end:[1921,5],norm:0.07,k:{1914:[0.5,0.5],1915:[0.5,0.5],1916:[0.6,0.6],1917:[0.8,0.8],1918:[0.8,0.8],1919:[0.4,0.4],1920:[0.6,0.6],1921:[0.6,0.6]},
    name:'налог на сверхприбыль (Excess Profits Duty)',why:'Excess Profits Duty — налог на сверхприбыль сверх довоенной: с августа 1914 года (закон — сентябрь 1915-го, задним числом) 50%, в 1917–1918 годах 80%, в 1919-м 40%, в 1920-м 60%. Отменён в 1921 году.'},
  fr:{lia:[1914,7],law:[1916,6],end:[1920,5],norm:0.06,k:{1914:[0.5,0.5],1915:[0.5,0.5],1916:[0.5,0.5],1917:[0.5,0.6],1918:[0.5,0.8],1919:[0.5,0.8],1920:[0.5,0.8]},
    name:'военный налог на сверхприбыль',why:'Чрезвычайный налог на военную сверхприбыль: закон 1 июля 1916 года, задним числом с августа 1914-го — 50%, на крупную сверхприбыль до 80%. Действовал до середины 1920 года.'},
  it:{lia:[1914,7],law:[1915,10],end:[1920,11],norm:0.08,k:{1914:[0.15,0.3],1915:[0.15,0.3],1916:[0.3,0.6],1917:[0.3,0.6],1918:[0.3,0.6],1919:[0.3,0.6],1920:[0.5,0.8]},
    name:'налог на военные сверхприбыли',why:'Налог на военные сверхприбыли: декрет ноября 1915 года, задним числом с августа 1914-го — 10–30%, с 1916 года 20–60% (чем выше доходность, тем больше). В 1920 году парламент принял закон о конфискации военных сверхприбылей.'},
  de:{lia:[1914,7],law:[1916,5],end:[1919,11],norm:0.06,k:{1914:[0.3,0.45],1915:[0.3,0.45],1916:[0.3,0.45],1917:[0.3,0.45],1918:[0.3,0.6],1919:[0.4,0.6]},
    name:'военный налог на прирост прибыли',why:'Kriegsgewinnsteuer — военный налог на прирост прибыли и имущества: закон 21 июня 1916 года (задним числом с начала войны), новые сборы в 1918 и 1919 годах.'},
  ru:{lia:[1914,7],law:[1916,4],end:[1917,9],norm:0.07,k:{1914:[0.2,0.4],1915:[0.2,0.4],1916:[0.2,0.4],1917:[0.4,0.8]},
    name:'налог с прироста военных прибылей',why:'Временный налог с прироста прибылей: закон 13 мая 1916 года, задним числом с 1914-го — 20–40%; летом 1917 года Временное правительство подняло ставки до 80%. Осенью налоги отменила революция — вместе с частной собственностью.'}};
// 0.60, этап 7: Вторая мировая и Корея. Норма — средняя месячная прибыль в базовые годы (std: варианты лет, берётся лучший; cred — доля
// от неё) или процент на вложенный капитал. Ставки — ступенями по месяцам (st: [год, месяц, ставка на первую часть сверхприбыли, на остальное]);
// ceil — потолок всех налогов на прибыль вместе (США: 80% с 1942 года; Корея — 62%, с 1951-го — 70%).
// США, 1942–1945: 90 и 95% за вычетом обещанного возврата 10% после войны — 81 и 85,5%. Британия, с апреля 1940-го: 100%,
// пятую часть казна обещала вернуть после войны (закон 1941 года) — 80%.
const WAR_TAX2={
  us:[{key:'2',lia:[1940,0],law:[1940,9],end:[1945,11],std:[[1936,1937,1938,1939]],cred:0.95,norm:0.08,ceil:{1942:0.8},
      st:[[1940,0,0.25,0.5],[1941,0,0.35,0.6],[1942,0,0.81,0.81],[1943,0,0.855,0.855]],
      name:'налог на сверхприбыль (США, 1940–1945)',why:'Закон о налоге на сверхприбыль, октябрь 1940 года, — задним числом с января: прибыль сверх 95% средней за 1936–1939 годы (или сверх 8% на капитал) облагается по 25–50%, с 1941-го — по 35–60%, с 1942-го — 90%, с 1943-го — 95%; десятую часть обещали вернуть после войны. Все налоги вместе — не больше 80% прибыли. Отменён с 1 января 1946 года.'},
    {key:'3',lia:[1950,6],law:[1951,0],end:[1953,11],std:[[1946,1947,1948,1949]],cred:0.85,norm:0.08,ceil:{1950:0.62,1951:0.7},st:[[1950,6,0.3,0.3]],
      name:'налог на сверхприбыль (Корейская война)',why:'Закон о налоге на сверхприбыль подписан 3 января 1951 года — задним числом с 1 июля 1950-го: 30% с прибыли сверх 85% средней за 1946–1949 годы. Действовал до 31 декабря 1953 года.'}],
  // Швеция: налог на военную конъюнктуру (krigskonjunkturskatt) — с прироста дохода после августа 1939 года против довоенного.
  // Закон 19 августа 1940 года (SFS 1940:764): 50–70%; с 1941 года для предприятий — 30–50% по долям прироста; закон для 1946 года — последний в источниках.
  // Норма на капитал — 12% (так в законе 1946 года), база — 1936–1938 годы (оценка: «доход сравнения» по довоенным годам).
  se:[{key:'2',lia:[1940,0],law:[1940,7],end:[1946,11],std:[[1936,1937,1938]],cred:1,norm:0.12,st:[[1940,0,0.5,0.7],[1941,0,0.3,0.5]],
      name:'налог на военную конъюнктуру (krigskonjunkturskatt)',why:'Швеция не воюет, но наживаться на войне не даёт: закон 19 августа 1940 года облагает прирост дохода после августа 1939 года против довоенного — 50–70%, с 1941 года для предприятий 30–50%. Последний закон — для 1946 года.'}],
  uk:[{key:'2',lia:[1939,3],law:[1939,8],end:[1946,11],std:[[1935],[1936],[1935,1936],[1936,1937]],cred:1,norm:0.06,
      st:[[1939,3,0.6,0.6],[1940,3,0.8,0.8],[1946,0,0.6,0.6]],
      name:'налог на сверхприбыль (Excess Profits Tax)',why:'Excess Profits Tax объявлен в военном бюджете в сентябре 1939 года — задним числом с апреля: 60% прибыли сверх довоенной (1935, 1936 год или в среднем 1935–1936, 1936–1937 годов — как выгоднее заводу). С апреля 1940 года — 100%; в 1941 году пятую часть пообещали вернуть после войны. С 1 января 1946 года — 60%, а с 1947 года налога нет.'}]};
function warTaxList(s){return (WAR_TAX[s.country]?[WAR_TAX[s.country]]:[]).concat(WAR_TAX2[s.country]||[]);}
function warTaxOf(s){const t=s.y*12+s.m,L=warTaxList(s);return L.find(W=>t>=ymOf(W.lia)&&t<=ymOf(W.end)+1)||L.find(W=>t<ymOf(W.lia))||L[L.length-1]||null;}
function warTaxYears(s){const W=warTaxOf(s);return W?[W.lia[0],W.end[0]]:[1915,1921];}
const ymOf=a=>a[0]*12+a[1];
// облагаемая норма в месяц: довоенная прибыль или процент на вложенный капитал (касса, завод, склад, деньги в пути — минус долг)
function warTaxNorm(s,W){let pre=0;if(W.std){const P=s.pyr||{},av=Y=>{let a=0,n=0;Y.forEach(y=>{const x=P[y];if(x){a+=x[0];n+=x[1];}});return n?a/n:0;};pre=Math.max(0,...W.std.map(av))*(W.cred??1);}else pre=s.pwN?s.pwP/s.pwN:0;
  const cap=Math.max(0,s.plantVal+stockValue(s)+(typeof arTotal==='function'?arTotal(s):0)+Math.max(0,s.cash)-(s.loan||0));
  return Math.max(pre,cap*W.norm/12,1500*cpi(s));}
function warTaxK(W,t,y){if(!W.st)return W.k[y]||W.k[W.end[0]];let k=W.st[0];W.st.forEach(x=>{if(t>=x[0]*12+x[1])k=x;});return [k[2],k[3]];}
function warTax(s,r){const y=s.y;if(y>=1911&&y<=1913){s.pwP=(s.pwP||0)+Math.max(0,r.profit);s.pwN=(s.pwN||0)+1;}
  if(y>=1935&&y<=1949){s.pyr=s.pyr||{};const P=s.pyr[y]=s.pyr[y]||[0,0];P[0]+=Math.max(0,r.profit);P[1]++;}   // 0.60: база для налогов Второй мировой и Кореи
  const t=y*12+s.m,W=warTaxList(s).find(X=>t>=ymOf(X.lia)&&t<=ymOf(X.end));if(!W)return 0;
  let tax=0;if(r.profit>0){const nm=warTaxNorm(s,W),ex=r.profit-nm,k=warTaxK(W,t,y);
    if(ex>0){const lo=Math.min(ex,nm*1.5);tax=lo*k[0]+(ex-lo)*k[1];}
    if(W.ceil){let cl=1;for(const yy in W.ceil)if(y>=+yy)cl=W.ceil[yy];if(cl<1)tax=Math.min(tax,Math.max(0,r.profit*cl-(r.tax||0)));}}
  // закон принят задним числом: до его принятия налог копится, в месяц принятия — счёт за всё время
  if(t<ymOf(W.law)){s.wtaxDue=(s.wtaxDue||0)+tax;r.wtaxAcc=tax;return 0;}
  if(s.wtaxDue){r.wtaxBack=s.wtaxDue;tax+=s.wtaxDue;s.wtaxDue=0;}
  const sk=W.key?'wtaxSum'+W.key:'wtaxSum';s[sk]=(s[sk]||0)+tax;return tax;}
// газета: налог ввели (со счётом задним числом) и отменили
function warTaxNews(s){const t=s.y*12+s.m;s.wtaxSaid=s.wtaxSaid||{};warTaxList(s).forEach(W=>{const kl=W.key?'law'+W.key:'law',ke=W.key?'end'+W.key:'end',sum=s[W.key?'wtaxSum'+W.key:'wtaxSum'];
  if(t===ymOf(W.law)&&!s.wtaxSaid[kl]){s.wtaxSaid[kl]=1;const back=s.wtaxDue||0;
    pushEvent({kicker:'Налоги',title:'Налог на сверхприбыль',deck:W.name,text:W.why+(back>1?`\nЗа время с начала действия закона «${s.company}» должна казне ${money(back)} — счёт придёт в этом месяце.`:'\nЗаводы, которые зарабатывают не больше нормы, налога не платят.')},true);}
  if(t===ymOf(W.end)+1&&!s.wtaxSaid[ke]){s.wtaxSaid[ke]=1;
    pushEvent({kicker:'Налоги',title:'Налог на сверхприбыль отменён',deck:'Военные налоги уходят в прошлое',text:`${W.why}\nС этого месяца «${s.company}» платит только обычный налог на прибыль.${sum>1?` Всего за эти годы налог на сверхприбыль взял ${money(sum)}.`:''}`},true);}});}

/* ---------- почему упали продажи ---------- */
// Раз в квартал: продажи модели (с поправкой на сезон) против прошлого квартала; если упали больше чем на 20% — причина в журнал
function salesWhy(s){const t=mi(s);
  s.models.filter(m=>m.status==='prod'||m.status==='sale').forEach(md=>{const adj=(md.lastSold||0)/(SEASON[(s.m+11)%12]||1);md.qS=(md.qS||0)+adj;md.qN=(md.qN||0)+1;
    // снимок причин на начало квартала
    if(md.qN<3)return;const q=md.qS/3,prev=md.qPrev,snap=md.qSnap;md.qPrev=q;md.qS=0;md.qN=0;md.qSnap=whySnap(md,s);
    if(!prev||prev<10||q>prev*0.8||!snap)return;const drop=Math.round((1-q/prev)*100),W=[];const now=md.qSnap;
    if(now.price>snap.price*1.03)W.push([now.price/snap.price-1,`вы подняли цену до ${money(md.price)}`]);
    if(now.cut>snap.cut+0.01)W.push([now.cut-snap.cut,`конкуренты снизили цены на ${Math.round((now.cut-snap.cut)*100)}%`]);
    if(now.boost>snap.boost+0.05)W.push([now.boost-snap.boost,'конкуренты выпустили модель-ответ']);
    if(now.f<snap.f*0.92)W.push([1-now.f/snap.f,now.ev||'покупателей стало меньше']);
    if(now.tar>snap.tar+0.03)W.push([now.tar-snap.tar,'за границей подняли пошлину']);
    if(now.sc<snap.sc-0.05)W.push([snap.sc-now.sc,'скандал с качеством']);
    if(now.rep<snap.rep-4)W.push([(snap.rep-now.rep)/50,'репутация упала']);
    if(now.age>=6&&now.age>snap.age)W.push([0.05*(now.age-5),'модель устарела — покупатели ждут новинку']);
    if(now.dl<snap.dl*0.95)W.push([1-now.dl/snap.dl,'дилеров стало меньше']);
    if(now.q<snap.q*0.97)W.push([1-now.q/snap.q,'соперники выпустили машины лучше']);
    if((now.used||0)>(snap.used||0)+0.02)W.push([now.used-(snap.used||0),'у перекупщиков много подержанных машин вашей марки — новая модель отвлечёт от них покупателей']);
    W.sort((a,b)=>b[0]-a[0]);addLog(`Продажи «${md.name}» за квартал упали на ${drop}%: ${W.length?W.slice(0,2).map(x=>x[1]).join('; '):'спрос просто колеблется'}.`,'bad');});}
function whySnap(md,s){const c=s.country,g=segOf(md),ec=econ(s.y,s.m,c);let tar=0,n=0;for(const k in (md.soldBy||{}))if(k!==c){tar+=(typeof tariffOf==='function'?tariffOf(md,k,s):tariffAt(k,s)*impTar(s,k))*md.soldBy[k];n+=md.soldBy[k];}
  return {price:md.price,cut:respCut(s,c,g)+(1-pwOf(s,c,g)),boost:respBoost(s,c,g)+rivalBoost(s,c,g),f:ec.f,ev:ec.label==='Стабильно'?'':ec.label.toLowerCase()+' — покупателей меньше',tar:n?tar/n:0,
    sc:scandalEffect(md,s),used:usedPen(md,c,s),rep:s.rep,age:(mi(s)-(md.launched||0))/12,dl:dealerCount(s,c)||1,q:(()=>{try{return classScore(md,s);}catch(_){return 1;}})()};}

/* ---------- всё за месяц ---------- */
function econMonth(s,r){/* 0.73 (по следам аудита, STAFF-01): текучесть уже посчитана в ходе месяца до прибыли (13-turn.js); второй вызов здесь удваивал строку «Текучесть» в отчёте — в прибыль шла одна сумма, на экране стояла двойная */try{promoClean(s);}catch(e){console.warn(e);}try{rivalsRespond(s,r);}catch(e){console.warn(e);}try{poachMonth(s,r);}catch(e){console.warn(e);}
  try{qualityMonth(s);}catch(e){console.warn(e);}try{salesWhy(s);}catch(e){console.warn(e);}}
/* ---------- 0.32: спасение банкирами ----------
   Компания стоит много, а касса провалилась ниже предела (банк требует кредит назад в спад, крах): синдикат банкиров
   предлагает деньги за долю прибыли — как Du Pont и J. P. Morgan в 1920 году спасли General Motors (Дюрант потерял компанию).
   Раз в десять лет; доля — по уровню сложности (на «Историке» — половина). Долю потом можно выкупить («Совладельцы»). */
const RESCUE_SH={kids:0.15,easy:0.2,normal:0.3,hard:0.4,hist:0.5};
// 0.80 (8.43): планка спасения не растёт вместе с выпуском — три месяца обычных расходов считаются по обороту года, а не по последнему (раздутому) месяцу
function rescueNeed(s){const L=s.last||{},cur=(L.mat||0)+(L.wage||0),r12=typeof bizRev==='function'?bizRev(s):0,norm=r12>0?Math.min(cur,r12/12*0.8):cur;return Math.round((-s.cash+3*norm)/1000)*1000;}
function rescueCan(s){if(s.over||s.pending.some(e=>e.rescue))return false;if(s.rescueY&&s.y-s.rescueY<10)return false;const sh=RESCUE_SH[s.diff||'normal']??0.3;
  return partnersShare(s)+sh<=0.75&&companyValue(s)>Math.max(200000*cpi(s),rescueNeed(s)*2.5);}
function rescueOffer(s){const sh=RESCUE_SH[s.diff||'normal']??0.3,need=rescueNeed(s),who=typeof rescueWho==='function'?rescueWho(s):'Синдикат банков';
  s.pending.push({rescue:{sh,need},kicker:'Банк',title:'Банкиры предлагают спасение',deck:`${who} · ${money(need)} за ${Math.round(sh*100)}% дела`,
    text:`Касса «${s.company}» ушла в минус на ${money(-s.cash)} — больше, чем терпят поставщики и рабочие. Но компания стоит ${money(companyValue(s))}, и синдикат банкиров (${who}) готов закрыть долги и дать денег на три месяца работы: ${money(need)}. Взамен — ${Math.round(sh*100)}% дела: дивидендами им пойдёт около ${divPct(s,sh)}% прибыли (долю можно будет выкупить).\nТак в 1920 году Du Pont и Morgan спасли General Motors — а Уильям Дюрант потерял свою компанию.`,
    choices:[[`Принять: ${money(need)} за ${Math.round(sh*100)}% дела`,'rescueYes'],['Отказаться — банкротство','rescueNo']]});}
function rescueResolve(s,key){const ev=s.pending[0],R=ev&&ev.rescue;if(!R)return;
  if(key==='rescueYes'){s.cash+=R.need;(s.partners=s.partners||[]).push({n:'Синдикат банкиров',sh:R.sh,t:mi(s)});s.rescueY=s.y;s.noRecall=mi(s)+12;s.rep=clamp(s.rep-5,0,100);
    addLog(`Банкиры спасли «${s.company}»: ${money(R.need)} в кассу, синдикат получает ${Math.round(R.sh*100)}% прибыли. Банк год не требует кредит назад.`,'bad');}
  else{s.over=true;s.bust={t:mi(s),why:typeof bustWhy80==='function'?bustWhy80(s):''};s.pending.push({title:'Банкротство',deck:`Компания «${s.company}» закрыта`,text:`Вы отказались от помощи банкиров${s.bust.why?' ('+s.bust.why+')':''}. Кредиторы описали завод ${miDateIn(mi(s))}.`,paper:true,choices:[['Итоги','final']]});}}
