/* ===== 0.81 · экономика (ТЗ 81.20, 81.21): «ИННОВАЦИИ» И РЕПУТАЦИЯ — НЕ НАКОПЛЕНИЕМ, А ПО ВЕСУ И СРАВНЕНИЮ =====
   81.20. Слово автора («Вольво», январь 1932): «Инновации, кажется, неправильно считают: начинающая марка, а уже 25 % цели».
   Было: одно первенство («Цельная стальная крыша» 1931 против GM 1935) — целая единица против рекорда эпохи 4 (у GM в таблице
   изобретений после 1927 года 4 записи). Теперь первенство игрока весит по значимости узла (мотор, полёт — 1; технология завода — 0,6;
   передача, рама, тормоза — 0,8; кузов, шины — 0,5; оснащение — 0,4) и по тому, на сколько лет оно раньше истории (полный вес — за
   10 лет и больше, меньше — долей, не меньше 0,1). Стальная крыша (технология завода) на 4 года раньше: 0,6 × 0,4 = 0,24 — шесть процентов рекорда.
   Под строкой «Инновации» — откуда числа: какие первенства засчитаны и сколько дало каждое. Веса — оценка, на проверку автору.
   81.21. Слово автора: «Репутация уже 99? Странно». Было: прибавки +1…+4 (легенда, сделки, выставки, события) копятся до потолка 100,
   убывания нет — за четыре года «Вольво» дошла до 100. Теперь каждый месяц: прибавка выше 60 затухает (чем ближе к 100, тем меньше
   доходит), а сама репутация медленно (2 % разницы в месяц) тянется к уровню, который задают возраст марки, оценка её машин против
   соперников, гонки и доля дома (repTarget81); 100 — уровень лучшей марки эпохи (старой, большой, с лучшими машинами). В карточке —
   из чего сложилась. Коэффициенты — оценка, на проверку автору. */
const FIRST_SIG81={e:1,g:0.8,c:0.8,k:0.8,b:0.5,w:0.5};
function firstW81(s,k,F){if(!F)return 0;let sig=1;if(/^eq:/.test(k))sig=0.4;else if(/^tech:/.test(k))sig=0.6;else if(/^part:/.test(k)){const id=k.slice(5),p=(typeof ALL_PARTS==='function'?ALL_PARTS():[]).find(q=>q.id===id);
    const t=p?(p.moto?id[1]:id[0]):id[0];sig=FIRST_SIG81[t]!=null?FIRST_SIG81[t]:(p&&/^m/.test(id)?FIRST_SIG81[id[1]]||0.6:0.6);}
  const dm=(F.hy-F.y)*12+((F.hm!=null?F.hm:0)-0),ahead=clamp(dm/120,0.1,1);return sig*ahead;}
// засчитанные первенства — те же, что у firstsLive (деталь — на модели, проданной от 300 штук)
function firstsList81(s){const out=[];for(const k of Object.keys(s.firsts||{})){const F=s.firsts[k];let live=true;
    if(/^eq:/.test(k)){const id=k.slice(3);live=s.models.some(m=>eqHas(m,id)&&(m.totalSold||0)>=300);}else if(/^part:/.test(k)){const id=k.slice(5);live=s.models.some(m=>PART_KEYS.some(q=>m[q]===id)&&(m.totalSold||0)>=300);}
    out.push({k,name:F.name,y:F.y,hy:F.hy,who:F.who,live,w:live?firstW81(s,k,F):0});}return out;}
function firstsW81(s){return Math.round(firstsList81(s).reduce((a,x)=>a+x.w,0)*100)/100;}
{const f0=worldMine;worldMine=function(s){const r=f0.apply(this,arguments);try{if(r)r.firsts=firstsW81(s);}catch(e){errQuiet(e);}return r;};}
function innovWhyHTML81(s){const L=firstsList81(s);if(!L.length)return '';let rec=null;try{rec=histBest(s,'innov');}catch(e){errQuiet(e);}
  const sum=L.reduce((a,x)=>a+x.w,0),row=x=>`<li>${esc(x.name)} — ${x.y} (в истории ${x.hy}, ${esc(String(x.who||'').split(/ и /)[0])})${x.live?` · вес ${String(Math.round(x.w*100)/100).replace('.',',')}`:' · не засчитано: деталь ещё не на модели, проданной от 300 штук'}</li>`;
  return `<div class="small muted" style="margin-top:6px"><b>Инновации — откуда числа.</b> Ваши первенства: ${String(Math.round(sum*100)/100).replace('.',',')}${rec?` из рекорда эпохи ${fmtN(rec.v)} (${esc(rec.n)})`:''}. Вес первенства — значимость узла (мотор — 1, передача, рама, тормоза — 0,8, технология завода — 0,6, кузов и шины — 0,5, оснащение — 0,4) × на сколько лет раньше истории (полный — за 10 лет).<ul style="margin:4px 0 0 16px">${L.map(row).join('')}</ul></div>`;}
{const f0=nowCard;nowCard=function(s){const h=f0.apply(this,arguments);try{const x=innovWhyHTML81(s)+repWhyHTML81(s);if(x&&h)return h.replace(/<\/section>\s*$/,x+'</section>');}catch(e){errQuiet(e);}return h;};}
/* ---------- 81.21: репутация ---------- */
const REP81={hi:60,drift:0.02};
function repParts81(s){const age=Math.max(0,s.y-gameStartY(s)+((s.y0Brand81!=null)?0:0));let sc=1;try{const A=(s.models||[]).filter(m=>m.status==='prod');if(A.length)sc=A.reduce((a,m)=>{let v=1;try{v=classScore(m,s);}catch(_){}return a+v;},0)/A.length;}catch(e){errQuiet(e);}
  let wins=0;try{wins=(typeof ownRaces==='function'?ownRaces(s):[]).filter(r=>r.place===1&&(r.y||0)>=s.y-10).length;}catch(e){errQuiet(e);}
  let sh=0;try{const L=s.last||{},home=s.country,mk=L.mk&&L.mk[home];sh=mk&&mk.size>0?(mk.sold||0)/mk.size:0;}catch(e){errQuiet(e);}
  const P={base:20,age:25*clamp(age/25,0,1),cars:35*clamp((sc-0.7)/0.6,0,1),race:10*clamp(wins/10,0,1),home:10*clamp(sh*4,0,1)};P.t=P.base+P.age+P.cars+P.race+P.home;P.age0=age;P.sc=sc;P.wins=wins;P.sh=sh;return P;}
function repTarget81(s){return clamp(repParts81(s).t,0,100);}
{const f0=step;step=function(){const s=G,r0=s&&!s.over?s.rep:null;const r=f0.apply(this,arguments);
  try{if(r0!=null&&G===s&&!s.over&&s.mode!=='racer'&&!arguments.length){let d=s.rep-r0;if(d>0&&r0>=REP81.hi)d*=Math.max(0.05,(100-r0)/(100-REP81.hi));
      const t=repTarget81(s);s.rep=clamp(r0+d+(t-(r0+d))*REP81.drift,0,100);s.repT81=Math.round(t*10)/10;}}catch(e){errQuiet(e);}return r;};}
function repWhyHTML81(s){const P=repParts81(s),f=x=>String(Math.round(x)).replace('.',',');
  return `<div class="small muted" style="margin-top:6px"><b>Репутация ${f(s.rep)} — из чего.</b> Она тянется к ${f(P.t)}: основа ${f(P.base)} + возраст марки ${f(P.age)} (${P.age0} ${plural(P.age0,'год','года','лет')}, полный вес — за 25 лет) + машины против соперников ${f(P.cars)} (оценка ${Math.round(P.sc*100)} %) + гонки ${f(P.race)} (побед за 10 лет — ${P.wins}) + доля дома ${f(P.home)} (${Math.round(P.sh*100)} %). 100 — уровень лучшей марки эпохи; прибавки выше 60 затухают.</div>`;}
