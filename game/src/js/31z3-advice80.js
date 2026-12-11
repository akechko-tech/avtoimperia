/* ================= 0.80, блок 6 (ТЗ 8.5): ПОМОЩНИК В КАЖДОМ РАЗДЕЛЕ =================
   Слово автора: «У каждого раздела должен быть свой помощник, который в этом разделе смотрит, какие действия сейчас нужно совершить.
   Наиболее важные из них уходят в основной раздел».
   Сделано:
     • советы авиацеха — в той же системе «Дел», что у машин и мотоциклов (раньше — отдельная карточка «Совет» со своими переходами);
       кнопка делает дело (заказать ангар, лететь, в серию) или открывает нужную карточку;
     • наверху каждого раздела («Модели», «Рынок», «Гонки», «Империя») — до трёх дел этого раздела; самые важные — и в «Делах» на «Заводе»
       (там, как и было, четыре главных из всех разделов);
     • у «Гонок» и «Империи» карточка дел появилась (раньше её не было). */
var TIPS80={};
const ADV80_P={airFlyBtn:46,airProd:44,airCap:52,go:50,airEv:40,airDesign:30};
function airTasks80(s){if(!s||!s.air||typeof airAdvice!=='function'||(typeof airOn==='function'&&!airOn(s)))return [];let A=[];try{A=airAdvice(s);}catch(e){errQuiet(e);return [];}
  return A.map(([i,txt,b,act,k])=>({p:ADV80_P[act]||30,icon:i,text:txt,btn:b,tab:'models',air80:1,run:()=>{const d=act==='tab'?{t:k}:act==='go'?{t:'plant',open:'airShop',id:k}:{k,id:k};try{if(ACT[act])ACT[act](d);}catch(e){errQuiet(e);}return act==='go'?'air-cap':'sec-airm';}}));}
{const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{if(!s.over){const add=airTasks80(s);if(add.length){add.forEach(t=>T.push(t));T.sort((a,b)=>b.p-a.p);}}}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}
// наверху раздела — до трёх дел раздела (было одно)
{const f0=advisorCard;advisorCard=function(s,where){if(!where)return f0.apply(this,arguments);let h='';
    try{const all=adviceList(s),L=all.filter(t=>t.tab===where).slice(0,3);if(!L.length)return '';TIPS80[where]=L;
      h=`<section class="card advisor"><div class="row"><span class="label">📋 Дела раздела</span>${L.length>1?`<span class="small muted">${L.length}</span>`:''}</div>${L.map((t,i)=>`<div class="tip"><span class="ic">${t.icon}</span><p class="small">${esc(t.text)}</p>${t.btn&&t.run?`<button class="btn sm primary" data-act="tip" data-k="${where}:${i}">${esc(t.btn)}</button>`:''}${typeof tipCanHide==='function'&&tipCanHide(t)?`<button class="tip-x" data-act="tipHide" data-k="${where}:${i}" aria-label="Скрыть">×</button>`:''}</div>`).join('')}</section>`;}
    catch(e){errQuiet(e);return f0.apply(this,arguments);}return h;};}
// «Гонки» и «Империя» — свои дела наверху
{const r0=vRace;if(typeof r0==='function')vRace=function(){const h=r0.apply(this,arguments);try{return advisorCard(G,'race')+h;}catch(e){errQuiet(e);return h;}};}
{const l0=vLog;vLog=function(){const h=l0.apply(this,arguments);try{return advisorCard(G,'log')+h;}catch(e){errQuiet(e);return h;}};}
// авиацех: та же карточка дел вместо отдельного «Совета»
{const a0=airAdviceCard;airAdviceCard=function(s){try{const L=airTasks80(s);if(!L.length)return '';TIPS80.air=L;
    return `<section class="card advisor"><span class="label">📋 Дела авиацеха</span>${L.map((t,i)=>`<div class="tip"><span class="ic">${t.icon}</span><p class="small">${esc(t.text)}</p><button class="btn sm primary" data-act="tip" data-k="air:${i}">${esc(t.btn)}</button></div>`).join('')}</section>`;}catch(e){errQuiet(e);return a0.apply(this,arguments);}};}
