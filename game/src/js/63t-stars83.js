/* ================= 0.83 · 83.41: ЗВЁЗДЫ СЦЕНАРИЯ И ЕГО КОНЕЦ =================
   Слово автора (23 декабря): «Почему именно эти два года, я взял раньше на год-два. Сценарий бесконечен?»
   • Опередил историю — цель взята: «две победы в Ле-Мане подряд» — любые два года подряд до 1967-го; победа на острове Мэн — не позже 1961-го.
     Твёрдый год остаётся там, где событие единственное: Дейтона и Ле-Ман 1967 года у Ferrari, 1966 год как «в истории».
   • Упущенная цель объясняет почему: «1967 — сошли все четыре машины».
   • После конца — строка с датой и сроком партии; дальше можно выбрать главу или играть свободно. */
{const L=legById('gt40');if(L)L.goals[2]={k:'winRow',n:2,keys:['lemans-1964','lemans-1965','lemans-1966','lemans-1967'],by:[1967,5],t:'Две победы в Ле-Мане подряд, не позже 1967 года — в истории 1966 и 1967'};
 const H=legById('honda58');if(H&&H.goals[2]&&H.goals[2].k==='win')H.goals[2]={k:'win',keys:['mr|tt-1959','mr|tt-1960','mr|tt-1961'],by:[1961,5],t:'Победа на острове Мэн не позже 1961 года — как в истории'};}
LEG82_RACE.add('winRow');
// победы подряд: наибольшая цепочка лет; end — год последней победы первой цепочки длиной n
function winRow83(s,keys,n){const W=new Set((s.raceLog||[]).filter(e=>e.place===1&&keys.includes(e.key)).map(e=>e.y));let best=0,end=0;for(const y of [...W].sort((a,b)=>a-b)){let k=1;while(W.has(y-k))k++;if(k>best)best=k;if(!end&&k>=n)end=y;}return {best,end};}
{const f0=legCheck;legCheck=function(s,g,pi){if(g&&g.k==='winRow')return winRow83(s,g.keys,g.n).best>=g.n;return f0.apply(this,arguments);};}
{const f0=legTip;legTip=function(s,L){const i=s.leg.st.findIndex(x=>x===0),g=i>=0&&L.goals[i];if(g&&g.k==='winRow')return `Помощник: заявляйтесь каждый год — подряд сейчас ${winRow83(s,g.keys,g.n).best} из ${g.n}.`;return f0.apply(this,arguments);};}
// почему цель упущена
function legWhy83(s,g){const E=k=>(s.raceLog||[]).filter(e=>e.key===k).pop(),NM={2:'обе машины',3:'все три машины',4:'все четыре машины'};
  if(g.keys){const o=[];for(const k of g.keys){const y=+(k.match(/(\d{4})$/)||[])[1],e=E(k);if(e&&e.place===1)continue;const n=e&&(e.team||[]).length;o.push(`${y} — ${!e?'не участвовали':!e.place?(n>1?'сошли '+(NM[n]||`все ${n} машин`):'сход'):e.place+'-е место'}`);}return o.slice(-3).join(', ');}
  const A=s.leg.acc||{};if(g.k==='noLoan')return 'брали кредит';if(g.k==='noLossY'||g.k==='profitY'){const L=Object.keys(A.pr||{}).filter(y=>A.pr[y]<=0&&+y<=g.by[0]);return L.length?'убыток: '+L.join(', '):'';}
  if(g.k==='beat')return 'соперник выпустил больше';let p=null;try{p=legProg(s,g);}catch(e){errQuiet(e);}return p!=null&&isFinite(p)?`получилось ${Math.min(99,Math.round(p*100))} % нужного`:'';}
// срок виден с начала
{const f0=legWhen;legWhen=function(L){const r=f0.apply(this,arguments);try{const e=Math.max(...L.goals.map(legByI));return `${r} — ${MONTHS_GEN83(e)}`;}catch(e){return r;}};}
const MON83=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'],MON83P=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
function MONTHS_GEN83(pi,p){return `${(p?MON83P:MON83)[pi%12]||''} ${Math.floor(pi/12)}`;}
{const f0=legBrief;legBrief=function(L){const b=f0.apply(this,arguments);try{b.text=b.text.replace(/\nНа старте:/,()=>`\nСрок сценария — ${MONTHS_GEN83(Math.max(...L.goals.map(legByI)))}. Потом партия продолжается свободно, до января ${END_Y+1>2000?2000:END_Y} года.\nНа старте:`);}catch(e){errQuiet(e);}return b;};}
// ---------- после конца ----------
function rivOver83(s){const R=s&&s.riv;if(!R)return true;try{const A=riv81Acts(s);return A.every((a,i)=>R.acts[i]&&R.acts[i].st>=2);}catch(e){return !!R.done;}}
{const f0=riv81RopeHTML;riv81RopeHTML=function(s){if(s&&s.leg&&s.leg.done&&rivOver83(s))return '';return f0.apply(this,arguments);};}
{const f0=legBarHTML;legBarHTML=function(s){let h=f0.apply(this,arguments);if(!h||!s||!s.leg)return h;try{const L=legById(s.leg.id);let q=0;const miss=L.goals.map((g,i)=>s.leg.st[i]===-1?legWhy83(s,g):null).filter(x=>x!==null);
      h=h.replace(/упущена<\/span><\/div>/g,m=>{const w=miss[q++];return m+(w?`<p class="small muted" style="margin-top:1px">${esc(w)}</p>`:'');});
      if(!s.leg.done)return h;const n=legStarN(s);
      return `<details class="card leg83"><summary><b>${esc(legTitle(L))}</b> <span class="mo">${legStars(n)}</span><br><span class="small muted">Сценарий завершён в ${MONTHS_GEN83(s.leg.end||0,1)} года. Партия продолжается — до января 2000 года.</span></summary>${h}</details>`+ch83HTML(s);}catch(e){errQuiet(e);return h;}};}
// ---------- глава на выбор ----------
const CH83=[
  {id:'lm4',t:'Четыре победы в Ле-Мане подряд',d:'как Ford в 1966–1969 годах',y:7,ok:s=>s.y>=1923&&s.y<=1992&&(s.raceLog||[]).some(e=>/^lemans-/.test(e.key)&&e.place>0),chk:(s,c)=>{const K=(s.raceLog||[]).filter(e=>/^lemans-/.test(e.key)).map(e=>e.key);return winRow83(s,K,4).best>=4;},p:s=>`лучшая цепочка — ${winRow83(s,(s.raceLog||[]).filter(e=>/^lemans-/.test(e.key)).map(e=>e.key),4).best} из 4`},
  {id:'top',t:'Первое место по выпуску в своей стране',d:'за полный год',y:8,ok:s=>!!((s.comps||{})[s.country]||[]).length,chk:(s,c)=>s.m===0&&c.f===1,p:(s,c)=>c.pl?`в прошлом году — ${c.pl}-е место`:'итог — в конце года'},
  {id:'oil',t:'Пережить нефтяной кризис',d:'1973, 1974 и 1975 годы — без убытка',end:[1975,11],ok:s=>s.y<=1972&&s.y>=1960,chk:(s,c)=>s.y>=1976&&[1973,1974,1975].every(y=>(c.pr||{})[y]>0),bad:(s,c)=>[1973,1974,1975].some(y=>s.y>y&&(c.pr||{})[y]<=0),p:(s,c)=>s.y<1973?`до кризиса — ${1973-s.y} ${plural(1973-s.y,'год','года','лет')}`:'держите прибыль'},
  {id:'ten',t:'Десять прибыльных лет подряд',d:'без единого убыточного года',y:10,ok:s=>s.y<=1988,chk:(s,c)=>s.m===0&&(c.run||0)>=10,bad:(s,c)=>c.lost,p:(s,c)=>`${c.run||0} из 10 лет`}];
function ch83By(id){return CH83.find(c=>c.id===id);}
function ch83End(C,c){return C.end?C.end[0]*12+C.end[1]:c.t0+C.y*12+(C.id==='top'||C.id==='ten'?12-c.t0%12:0);}
function ch83HTML(s){const c=s.leg.ch;if(c&&c.st===0){const C=ch83By(c.id);return C?`<div class="card"><div class="label">Глава</div><h3 style="margin-top:2px">${esc(C.t)}</h3><p class="small muted" style="margin-top:2px">${esc(C.d)} · срок — ${MONTHS_GEN83(ch83End(C,c))} · ${esc(C.p(s,c))}</p></div>`:'';}
  const L=CH83.filter(C=>C.ok(s)&&!(s.leg.chd||[]).includes(C.id));if(!L.length||s.leg.nch)return '';
  return `<details class="card"><summary>Новая глава — цель на выбор, если хочется</summary><div class="btns" style="margin-top:8px;flex-direction:column">${L.map(C=>`<button class="btn sm block" data-act="ch83" data-id="${C.id}">${esc(C.t)}<small style="display:block;opacity:.75">${esc(C.d)}</small></button>`).join('')}<button class="btn sm block" data-act="ch83" data-id="">Без целей — играю свободно</button></div></details>`;}
ACT.ch83=d=>{const s=G;if(!s||!s.leg)return;if(!d.id)s.leg.nch=1;else{const C=ch83By(d.id);if(!C)return;s.leg.ch={id:C.id,t0:legNow(s),st:0,pr:{},me:0,rv:{}};addLog(`Новая глава: ${C.t} — ${C.d}.`,'');}save();rerender();};
// раз в месяц после хода: s.last — итог прошедшего месяца, s.m — уже следующий
function ch83Month(s){const c=s&&s.leg&&s.leg.ch;if(!c||c.st!==0)return;const C=ch83By(c.id),r=s.last||{};if(!C)return;const py=Math.floor((legNow(s)-1)/12);c.pr[py]=(c.pr[py]||0)+(r.profit||0);
  c.me+=(r.made||0)+(r.mmade||0);for(const x of (s.comps&&s.comps[s.country])||[])if(x&&x.name)c.rv[x.name]=(c.rv[x.name]||0)+(x.last||0);
  if(s.m===0){const full=legNow(s)-c.t0>=12;c.pl=1+Object.values(c.rv).filter(v=>v>c.me).length;c.f=full&&c.me>0&&c.pl===1?1:0;if(full){if(c.pr[py]>0)c.run=(c.run||0)+1;else c.lost=1;}c.me=0;c.rv={};}
  const ok=C.chk(s,c),bad=!ok&&(C.bad&&C.bad(s,c)||legNow(s)-1>=ch83End(C,c));if(!ok&&!bad)return;c.st=ok?1:-1;(s.leg.chd=s.leg.chd||[]).push(c.id);
  addLog(`Глава «${C.t}»: ${ok?'цель взята':'не вышло'}.`,ok?'good':'');if(ok){s.rep=Math.min(100,(s.rep||0)+3);(s.pending=s.pending||[]).push({own:1,noArt:1,kicker:'Хроника',title:`${C.t} — сделано`,deck:s.company,text:`${s.company}: ${C.t.toLowerCase()} — ${C.d}. Репутация выросла. Следующую главу можно выбрать в «Империи».`,choices:[['Отлично','ok']]});}}
{const f0=leg80Month;leg80Month=function(s){const r=f0.apply(this,arguments);try{ch83Month(s);}catch(e){errNote(e,'глава');}return r;};}
// ---------- прежние партии и зал славы ----------
function stars83Fix(s){if(!s||!s.leg||!Array.isArray(s.leg.st))return 0;const L=legById(s.leg.id);if(!L)return 0;let n=0;L.goals.forEach((g,i)=>{if(s.leg.st[i]===1||!LEG82_RACE.has(g.k)||!legCheck(s,g,legNow(s)))return;const wins=(s.raceLog||[]).filter(e=>e.place===1&&g.keys.includes(e.key)),y=g.k==='winRow'?winRow83(s,g.keys,g.n).end:wins.length?wins[0].y:0;if(!y)return;
    const e=wins.find(x=>x.y===y),rc=e&&raceByKey(e.key.replace(/^mr\|/,''));s.leg.st[i]=1;s.leg.at[i]=y*12+(rc?rc.m:5);n++;if(!s.leg.done)return;
    (s.log=s.log||[]).push({d:dstr(s),text:`Сценарий «${legTitle(L)}»: ${'★'.repeat(i+1)} засчитана — ${legGoalT(g)}.`,kind:'good'});
    (s.pending=s.pending||[]).push({own:1,noArt:1,kicker:'Хроника',title:`Звезда за ${MONTHS_GEN83(s.leg.at[i])} года`,deck:legTitle(L),text:`Вы опередили историю, и цель была взята ещё тогда: ${legGoalT(g)}. Теперь у сценария ${legStars(legStarN(s))}.`,choices:[['Справедливо','ok']]});});
  if(n&&s.leg.done)try{const F=fameList(),e=F.filter(x=>x.leg===L.id&&x.company===s.company).pop();if(e&&(e.stars||0)<legStarN(s)){e.stars=legStarN(s);e.score=e.stars*1000;e.title=`Сценарий «${legTitle(L)}» ${legStars(e.stars)}`;localStorage.setItem(SAVE_PREFIX+'fame',JSON.stringify(F));}}catch(e){errQuiet(e);}return n;}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{stars83Fix(s);}catch(e){errQuiet(e);}return s;};}
