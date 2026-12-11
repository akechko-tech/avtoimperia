/* ================= 0.80, блок 10 (ТЗ 8.13): ВЗЛЁТНАЯ ПОЛОСА — ПО СВОИМ САМОЛЁТАМ =================
   Слово автора 8 декабря: «Полоса должна быть размера, соответствующего моим самолётам. У меня не успевают некоторые тяжёлые большие
   самолёты разогнаться и взлететь, приходится выезжать чёрт знает куда».
   Было: бетонная полоса с 1936 года длиной 1,8 радиуса поля (около 810 м) у всех; от самолётов игрока не зависела.
   Стало:
     • взлётная дистанция машины при полной загрузке (airTO80) — тем же расчётом полёта, что летает в 3D (41l-flight.js): разбег по бетону
       (трение 0,03) или траве (0,07) с полным газом, отрыв и набор 15 м;
     • своя полоса (s.air.rw80) — не короче полуторной дистанции самой тяжёлой своей машины (правило ТЗ); «Удлинить полосу» в авиацехе —
       цена и срок; помощник напоминает, когда новая машина в полосу не влезает; стройка видна на аэродроме;
     • полосы не хватает — предупреждение до разбега: «разбег около N м, полоса M м».
   Сверка (research/0.80/sky/tech/takeoff.jsonl): «Боинг 707-320B» — 3 054 м при 151 т, «Боинг 747-100» — 2 896–3 250 м, «Конкорд» — 3 410–3 600 м,
   Ан-124 — около 3 000 м. Цена и срок стройки полосы — оценка игры (источника нет; в журнале — на проверку). */
const RW80={price:22};   // price — долларов 1936 года за квадратный метр бетона (оценка), ширина — по эпохе
function rwWide80(y){return y<1945?30:y<1960?45:60;}
// взлётная дистанция до 15 м при полной загрузке, метры; surf — 'grass' или 'conc'
const RW80_TO=new Map();
function airTO80(md,y,surf){const key=[md.f,md.m,md.e,md.n||1,md.c,md.g,md.p,md.a,md.k,md.w,md.role,Math.round(y*4)/4,surf||''].join('|');if(RW80_TO.has(key))return RW80_TO.get(key);
  const st=airStats(md,y);if(st.sea)return 0;const conc=(surf||(y>=1936?'conc':'grass'))==='conc',FW1=typeof FW!=='undefined'?FW:null,wx=FL.wx,rs=FL.rwSim80;let d=99999;
  // тот же разбег, что в 3D: лётчик на хвостовом колесе отдаёт ручку от себя и поднимает хвост, у скорости сваливания берёт на себя; с носовым колесом — тянет у 1,15 скорости сваливания
  try{FW=null;FL.wx=null;FL.rwSim80=conc;const a=flCraft(md,y,{rnd:()=>0.5});flPlace(a,0,0,0,null);a.ctl.thr=1;a.thr=1;a.eng.run=1;a.haz=0;const td=a.gr.gp>0.05,g0=flW().H(0,0);
    for(let t=0;t<240;t+=0.05){if(a.gnd){a.ctl.aCmd=null;a.ctl.sy=a.V>a.Vs*(td?1.05:1.15)?(td?0.4:0.6):(td?-0.7:0);a.ctl.hold=0;}else{a.ctl.aCmd=null;a.ctl.hold=0;a.ctl.sy=clamp((a.V-1.3*a.Vs)*0.06,-0.3,0.45);}flStep(a,0.05);if(a.crash)break;if(!a.gnd&&a.p[1]-g0>15+(a.gr.gearY||0)){d=Math.round(Math.hypot(a.p[0],a.p[2]));break;}}}
  catch(e){errQuiet(e);}finally{FW=FW1;FL.wx=wx;FL.rwSim80=rs;}
  if(RW80_TO.size>500)RW80_TO.clear();RW80_TO.set(key,d);return d;}
// своя полоса: длина сейчас (у старой партии — та, что была на аэродроме: поле до 1936 года, бетон 1,8 радиуса поля), нужная, стройка
function rwLen80(s){const A=s.air;if(!A)return 0;if(A.rw80)return A.rw80;return 810;}
function rwModels80(s){return (s.air&&s.air.models||[]).filter(m=>['prod','tool','proto','sale','dev'].includes(m.status)&&!airStats(m,tNow(s)).sea);}
function rwNeed80(s){const t=tNow(s);let n=0,who=null;for(const m of rwModels80(s)){const d=airTO80(m,t);if(d>n&&d<99999){n=d;who=m;}}return {m:Math.ceil(n*1.5/50)*50,to:n,md:who};}
function rwCost80(s,to){const L0=rwLen80(s),dL=Math.max(0,to-L0),y=tNow(s);return Math.round(dL*rwWide80(y)*RW80.price*(typeof cpi==='function'?cpi(s)/100:1)/1000)*1000;}
function rwMonths80(s,to){return Math.max(2,Math.round((to-rwLen80(s))/400));}
function rwStart80(s,to){const A=s.air;if(!A||A.rwB80||to<=rwLen80(s))return false;const c=rwCost80(s,to);if(typeof noPay==='function'&&noPay(s,c))return false;s.cash-=c;s.plantVal=(s.plantVal||0)+c*0.8;
  const mo=Math.max(1,Math.round(rwMonths80(s,to)*(DIF().build??1)));A.rwB80={to,left:mo,t:mo,from:rwLen80(s)};addLog(`Авиацех: удлиняем полосу до ${fmtN(to)} м — ${money(c)}, ${mo} мес.`);return true;}
{const f0=airMonth;airMonth=function(s,r){const out=f0.apply(this,arguments);try{const A=s.air;if(A&&A.rwB80){A.rwB80.left--;if(A.rwB80.left<=0){A.rw80=A.rwB80.to;A.rwB80=null;addLog(`Авиацех: полоса удлинена — ${fmtN(A.rw80)} м.`);}}}catch(e){errQuiet(e);}return out;};}
// карточка в авиацехе: длина, кто сколько разбегается, «Удлинить полосу»
function rwCardHTML80(s){const A=s.air;if(!A||!(A.lv>0))return '';const t=tNow(s),L=rwLen80(s),N=rwNeed80(s),rows=rwModels80(s).map(m=>[m,airTO80(m,t)]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const short=N.m>L,b=A.rwB80;
  return `<section class="card" id="sec-rw80"><div class="row"><h2>🛬 Взлётная полоса</h2><span class="pill ${short?'bad':'good'}">${fmtN(L)} м${t<1936?' (лётное поле)':''}</span></div>
    <p class="small" style="margin-top:6px">${rows.length?rows.map(([m,d])=>`${esc(m.name)} — разбег и набор 15 м при полной загрузке ≈ ${d>=99999?'не взлетит':fmtN(d)+' м'}`).join('<br>'):'Своих самолётов пока нет.'}</p>
    <p class="small muted">Правило аэродрома: полоса — в полтора раза длиннее взлётной дистанции самой тяжёлой машины${N.md?` (${esc(N.md.name)}: ${fmtN(N.m)} м)`:''}.</p>
    ${b?`<p class="small"><span class="pill warn">стройка: до ${fmtN(b.to)} м · ещё ${b.left} мес.</span></p>`:short?`<button class="btn sm" data-act="rw80" data-to="${N.m}">Удлинить полосу до ${fmtN(N.m)} м · ${money(rwCost80(s,N.m))} · ${rwMonths80(s,N.m)} мес.</button>`:''}</section>`;}
{const f0=airPlantCard;airPlantCard=function(s){const h=f0.apply(this,arguments);try{return h+(airOn(s)?rwCardHTML80(s):'');}catch(e){errQuiet(e);return h;}};}
// помощник: новая машина не влезает в полосу
// в полёте: своё поле — длиной своей полосы; стройка видна; предупреждение до разбега
function rwFly80(M){try{if(!G||!G.air||M.carrier||M.sea||M.st&&M.st.sea)return null;return {afR:Math.max(450,rwLen80(G)/1.8),build:G.air.rwB80?{from:G.air.rwB80.from,to:G.air.rwB80.to}:null};}catch(_){return null;}}
function rwWarn80(M,md,t){try{if(M.carrier||M.start&&M.start.air||M.st&&M.st.sea)return '';const L=G&&G.air?rwLen80(G):810,d=airTO80(md,t);return d>L?`Полосы не хватает: разбег и отрыв ≈ ${d>=99999?'не взлетит':fmtN(d)+' м'}, полоса — ${fmtN(L)} м. Удлинить — в авиацехе («Завод»).`:'';}catch(_){return '';}}
