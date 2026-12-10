/* ================= 0.72: АНТИМОНОПОЛЬНОЕ ПРАВО США (слово автора 7 декабря 2026 года: «как в реальной жизни») =================
   Что было в истории (источники — claude/issledovanie-0.72-antimonopoliya-novichki.md):
   • 1945, дело Alcoa, судья Лернед Хэнд: доля выше 90% — монополия; «сомнительно, чтобы хватило шестидесяти или шестидесяти четырёх
     процентов»; трети — заведомо мало. Саму Alcoa не разделили: к 1950 году в отрасль вошли Reynolds и Kaiser, суд ограничился надзором на пять лет.
   • 1954–1956: General Motors держит 50–55% рынка. Министерство юстиции ведёт расследование отрасли, сенатская подкомиссия по монополиям
     слушает дело; по газетам, готовили выделение Chevrolet (40% выпуска GM) и ещё одного-двух отделений. Иск так и не подали.
   • 1957: Верховный суд велел Du Pont расстаться с пакетом акций General Motors.
   В игре — только то, что отсюда следует, и только в США (в Европе и Японии «национальных чемпионов» не делили: Fiat, British Leyland, Proton):
     доля рынка страны за год от 50% — расследование, покупать соперников дома нельзя;
     от 60% два года подряд — иск о разделе: выделить самое большое отделение (модель с её цехами и дилерами) или судиться;
     суд идёт пять лет (Alcoa: 1945–1950); если к решению доля ниже 60% — раздела нет, пять лет надзора; если нет — раздел по приговору.
   Выделенное отделение остаётся на рынке соперником: в логит-модели спроса это прибавка к «массе» соперников класса, равная его прежней доле. */
const ANTI={c:'us',y0:1945,look:0.5,suit:0.6,per:0.9,months:24,trial:60,sup:60,rest:120};
function antiOn(s){return !!s&&s.country===ANTI.c&&s.y>=ANTI.y0&&!s.soviet&&!s.racer&&!s.over;}
function antiShare(s){const L=((s.hist&&s.hist.share)||[]).slice(-12);return L.length>=6?L.reduce((a,b)=>a+b,0)/L.length/100:0;}   // в истории партии доля записана в процентах
function antiPct(x){return Math.round(x*100)+'%';}
// самое большое отделение: легковая модель с наибольшими продажами дома
function antiLine(s){const c=s.country,L=s.models.filter(m=>m.status==='prod'&&!isMoto(m)&&!isTruck(m)&&(!m.only||m.only===c));if(L.length<2)return null;
  const hs=m=>(m.soldBy&&m.soldBy[c])||0;L.sort((a,b)=>hs(b)-hs(a));const md=L[0];if(!(hs(md)>0))return null;
  const cx=m=>(m.lastMade||0)*(typeof complexity==='function'?complexity(m):1),all=s.models.filter(m=>m.status==='prod').reduce((a,m)=>a+cx(m),0);
  const g=segOf(md),z=s.last&&s.last.mk&&s.last.mk[c]&&s.last.mk[c].segs&&s.last.mk[c].segs[g],size=(z&&z.size)||0;
  return {md,g,f:clamp(all>0?cx(md)/all:0.4,0.15,0.6),sL:size>0?clamp(hs(md)/size,0,0.9):0,sP:size>0?clamp((z.you||0)/size,0,0.95):0};}
function antiPay(s,L,forced){return Math.round((s.plantVal||0)*L.f*(forced?0.5:1)/1000)*1000;}
function antiSplit(s,forced){const L=antiLine(s),A=s.anti,t=mi(s);if(!L){A.st='sup';A.until=t+ANTI.sup;return null;}const md=L.md,pay=antiPay(s,L,forced),c=s.country;
  md.status='off';md.stock=0;md.backlog=0;md.spun=1;s.cap=Math.max(3,Math.round(s.cap*(1-L.f)));s.plantVal=Math.round((s.plantVal||0)*(1-L.f));s.workers=Math.max(6,Math.round(s.workers*(1-L.f)));
  s.dealers[c]=Math.max(1,Math.round(dealerCount(s,c)*(1-L.f/2)));s.cash+=pay;
  // бывшее отделение — новый соперник класса: его доля sL переходит в массу соперников (доля соперников была 1 − sP)
  const k=-Math.log(1+L.sL/Math.max(0.05,1-L.sP));s.wfx=s.wfx||[];s.wfx.push({c,g:L.g,k,from:t,until:(END_Y-1895)*12+12,why:'бывшее отделение «'+md.name+'» — теперь соперник',flat:1,anti:1});
  A.st='sup';A.until=t+ANTI.rest;A.n=0;A.split={y:s.y,name:md.name,f:L.f,pay,forced:forced?1:0};if(typeof repAdd==='function')try{repAdd(s,forced?-3:0);}catch(_){errQuiet(_);}
  addLog(`Раздел компании: «${md.name}» с цехами (${antiPct(L.f)} мощностей) и частью дилеров — отдельная фирма. В кассу — ${money(pay)}.`,forced?'bad':'hist');return {L,pay};}
function antiMonth(s,r){if(!antiOn(s))return;const A=s.anti=s.anti||{st:'none',n:0},t=mi(s),sh=antiShare(s);
  try{if(typeof isWar==='function'&&isWar(s.y,s.m,s.country))return;}catch(_){errQuiet(_);}
  if(A.st==='sup'){if(t>=A.until){A.st='none';A.n=0;}return;}
  if(A.st==='trial'){if(t<A.end)return;
    if(sh>=ANTI.suit){const R=antiSplit(s,true);s.pending.push({kicker:'Суд',sad:1,title:'Приговор: компанию разделить',deck:`Доля рынка — ${antiPct(sh)}`,text:`Пять лет суда кончились не в вашу пользу: доля «${s.company}» по-прежнему ${antiPct(sh)}, новых сильных соперников не появилось. Суд постановил выделить самое большое отделение${R?` — «${R.L.md.name}» с цехами и частью дилеров; за имущество назначено ${money(R.pay)}, половина оценки`:''}. Теперь это отдельная фирма и ваш соперник.`,choices:[['Понятно','anti:ok']]});}
    else{A.st='sup';A.until=t+ANTI.sup;A.n=0;s.pending.push({kicker:'Суд',title:'Дело о монополии закрыто',deck:`Доля рынка — ${antiPct(sh)}`,text:`К решению суда доля «${s.company}» опустилась ниже шестидесяти процентов — как у Alcoa в 1950 году, когда рядом выросли Reynolds и Kaiser. Раздела не будет; пять лет суд следит за рынком, покупать соперников дома в эти годы нельзя.`,choices:[['Понятно','anti:ok']]});}
    return;}
  if(A.st==='none'){if(sh>=ANTI.look){A.st='watch';A.t0=t;A.n=0;
      s.pending.push({kicker:'Вашингтон',title:'Министерство юстиции: «не слишком ли велик?»',deck:`Доля «${s.company}» на рынке страны — ${antiPct(sh)}`,
        text:`Антимонопольный отдел министерства юстиции начал расследование, сенатская подкомиссия по монополиям назначила слушания — как в 1954–1956 годах, когда General Motors держала больше половины рынка.\nЧто говорит закон. В деле Alcoa (1945) судья Хэнд записал: доля выше девяноста процентов — монополия; «сомнительно, чтобы хватило шестидесяти или шестидесяти четырёх»; трети — заведомо мало.\nЧто это значит для вас. Пока идёт расследование, покупать соперников дома нельзя. Если доля два года продержится от шестидесяти процентов — подадут иск о разделе компании. Удержаться ниже можно ценой и числом дилеров.`,choices:[['Понятно','anti:ok']]});}
    return;}
  if(A.st==='watch'){if(sh<ANTI.look-0.05&&t-(A.t0||0)>=24){A.st='none';A.n=0;addLog('Министерство юстиции закрыло расследование: доля компании на рынке страны ниже половины.','good');return;}
    A.n=sh>=ANTI.suit?(A.n||0)+1:0;if(A.n<ANTI.months)return;const L=antiLine(s);if(!L){A.n=0;return;}A.st='suit';A.n=0;
    s.pending.push({kicker:'Вашингтон',sad:1,title:'Иск о разделе компании',deck:`Соединённые Штаты против «${s.company}» · доля рынка ${antiPct(sh)}`,
      text:`Министерство юстиции подало иск по закону Шермана: два года подряд «${s.company}» продаёт больше шестидесяти процентов машин страны. Требование — выделить самое большое отделение, «${L.md.name}», с его цехами (${antiPct(L.f)} мощностей) и частью дилеров в отдельную фирму. Так в пятидесятые готовили выделение Chevrolet из General Motors.\nСогласиться — отделение уходит сейчас, за имущество платят полную оценку: ${money(antiPay(s,L,false))}.\nСудиться — процесс займёт пять лет. Если к решению доля будет ниже шестидесяти процентов, раздела не будет; если нет — отделение выделят по приговору, за половину оценки.`,
      choices:[[`Согласиться: выделить «${L.md.name}»`,'anti:split'],['Судиться — пять лет','anti:fight']]});}}
function antiEvent(s,key){const A=s.anti;if(!A)return;if(key==='anti:split'&&A.st==='suit')antiSplit(s,false);
  else if(key==='anti:fight'&&A.st==='suit'){A.st='trial';A.end=mi(s)+ANTI.trial;addLog('Компания оспаривает иск о разделе: суд продлится пять лет. Решит доля рынка к его концу.','hist');}}
// покупка соперника дома под расследованием, судом и надзором запрещена
function antiDealBlock(s,c){const A=s&&s.anti;return A&&A.st&&A.st!=='none'&&c===s.country&&antiOn(s)?'антимонопольный надзор: покупать соперников дома нельзя':'';}
// строка помощнику и игроку
function antiTip(s){if(!antiOn(s)||!s.anti)return null;const A=s.anti,sh=antiShare(s);
  if(A.st==='watch')return `Доля рынка страны — ${antiPct(sh)}. Идёт расследование министерства юстиции: от 60% два года подряд — иск о разделе компании${A.n?` (уже ${A.n} мес. из 24)`:''}. Ниже черты держат цена и число дилеров.`;
  if(A.st==='trial')return `Суд о разделе компании — до ${dstrOf?dstrOf(A.end):''}. Доля сейчас ${antiPct(sh)}: если к решению она ниже 60% — раздела не будет.`;return null;}
function dstrOf(t){const y=1895+Math.floor(t/12),m=t%12;return (typeof MONTHS_GEN!=='undefined'?MONTHS_GEN[m]:MONTHS[m].toLowerCase())+' '+y+' года';}
