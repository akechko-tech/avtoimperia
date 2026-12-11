/* ================= 0.80, блок 6 (ТЗ 8.9): ДОСТИЖЕНИЯ — ЛЕСТНИЦА КАРТОЧЕК =================
   Слово автора: «Выиграл первую гонку — должно быть сообщение и красивая ачивка. Потом десять гонок — старая уже не показывается,
   а показывается, что выиграно 10 гонок, другого цвета, более привлекательная… которая сравнивает меня с какой-то маркой из моей
   страны… Как карточки футболистов… У нас задача этой игры ещё и просветить людей об истории».
   По каждому главному показателю — лестница ступеней (ACH80_STEPS): победы в гонках, машины, мотоциклы, рекорды, авиасостязания,
   вывоз за год, доля рынка дома за год, титулы. В коллекции — одна карточка на показатель, высшая ступень; цвет и редкость — по ступени.
   Ступень сравнивается с маркой своей страны, которая дошла до того же числа (ACH80_MS — исследование помощника с источниками;
   где по стране нет — марка другой страны с пометкой; «сверить» — где числа в источниках примерные). Новая ступень — газета с карточкой.
   Нажал на карточку — вся лестница и короткий рассказ. Прежние 27 отметок — свёрнуты ниже, «Прочие отметки». */
const ACH80_K={wins:['🏁','Победы в гонках','побед'],cars:['🚗','Выпущено машин','машин'],motos:['🏍','Выпущено мотоциклов','мотоциклов'],records:['⏱','Мировые рекорды','рекордов'],
  air:['✈','Авиасостязания','побед'],export:['🚢','Вывоз за год','машин в год'],share:['📊','Доля рынка дома','% за год'],titles:['🏆','Титулы чемпиона мира','титулов']};
const ACH80_R=[['обычная','#a1887f'],['редкая','#90a4ae'],['особая','#e0b84a'],['легендарная','#9575cd'],['мифическая','#ef5350']];
function achVal80(s,k){try{switch(k){case 'wins':return (s.raceLog||[]).filter(r=>r.place===1).length;case 'cars':return totalSold(s);case 'motos':return typeof motoSold==='function'?motoSold(s):0;
  case 'records':return s.recSet80||0;case 'air':return (s.air&&s.air.wins)||0;case 'export':return s.exMax80||0;case 'share':return s.shMax80||0;case 'titles':return (s.titles||[]).length;}}catch(e){errQuiet(e);}return 0;}
function achLv80(s,k){const v=achVal80(s,k),S=ACH80_STEPS[k];let i=-1;S.forEach((n,j)=>{if(v>=n)i=j;});return i;}
function achMs80(s,k,n){const L=ACH80_MS.filter(o=>o.k===k&&o.n===n);return L.find(o=>o.c===s.country)||L.sort((a,b)=>a.y-b.y)[0]||null;}
function achNum80(k,n){return k==='share'?n+' %':fmtN(n);}
function achCmp80(s,k,n){const o=achMs80(s,k,n);if(!o)return 'в источниках сравнения не нашлось';const own=o.c===s.country;
  return `${own?'как':'в мире —'} ${o.who}${own?'':` (${COUNTRIES[o.c]?COUNTRIES[o.c].name:o.c})`} к ${o.y} году${o.chk?' (сверить)':''}`;}
// учёт: вывоз и доля по годам, рекорды
function achTrack80(s){const L=s.last;if(!L)return;const y=s.y;
  let ex=0;for(const c in (L.mk||{})){if(c===s.country)continue;const m=L.mk[c];ex+=(m.sold||0)+(m.msold||0);}s.exY80=s.exY80||{};s.exY80[y]=(s.exY80[y]||0)+ex;s.exMax80=Math.max(s.exMax80||0,s.exY80[y]);
  for(const k in s.exY80)if(+k<y-2)delete s.exY80[k];
  s.shY80=s.shY80||{};const Z=s.shY80[y]=s.shY80[y]||{n:0,v:0};Z.n++;Z.v+=(L.share||0)*100;if(Z.n>=12)s.shMax80=Math.max(s.shMax80||0,Math.round(Z.v/Z.n));for(const k in s.shY80)if(+k<y-2)delete s.shY80[k];
  const R=s.rec||{};s.recSig80=s.recSig80||{};for(const k in R){const r=R[k];if(!r||r.lost)continue;const sig=r.v+'|'+r.t;if(s.recSig80[k]!==sig){s.recSig80[k]=sig;s.recSet80=(s.recSet80||0)+1;}}}
function achCheck80(s){const first=!s.ach80;if(first&&!s.recSig80){s.recSig80={};let n=0;const R=s.rec||{};for(const k in R){const r=R[k];if(r&&!r.lost){s.recSig80[k]=r.v+'|'+r.t;n++;}}s.recSet80=Math.max(s.recSet80||0,n);}s.ach80=s.ach80||{};const up=[];
  Object.keys(ACH80_K).forEach(k=>{const lv=achLv80(s,k),was=s.ach80[k]!=null?s.ach80[k]:-1;if(lv>was){s.ach80[k]=lv;if(!first)up.push([k,lv]);}});
  up.slice(0,2).forEach(([k,lv])=>{const n=ACH80_STEPS[k][lv],o=achMs80(s,k,n),K=ACH80_K[k],R=ACH80_R[Math.min(lv,4)];
    try{pushEvent({own:1,noArt:1,loud:1,kicker:'Достижение · '+R[0],title:`${K[0]} ${K[1]}: ${achNum80(k,n)}`,deck:achCmp80(s,k,n),text:`«${s.company}» — ${achNum80(k,n)} ${K[2]}: ${achCmp80(s,k,n)}.${o&&o.story?'\n'+o.story:''}\nКарточка — в «Империи», «Достижения».`});}catch(e){errQuiet(e);}});}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length&&s.mode!=='racer'){achTrack80(s);achCheck80(s);}}catch(e){errQuiet(e);}return r;};}
function achCardHTML80(s){if(!s||s.mode==='racer')return '';if(!s.ach80)achCheck80(s);
  const cards=Object.keys(ACH80_K).map(k=>{const lv=achLv80(s,k),K=ACH80_K[k],v=achVal80(s,k),S=ACH80_STEPS[k];
    if(lv<0)return `<button class="ach80 off" data-act="ach80" data-k="${k}" style="border:1px dashed var(--line);border-radius:10px;padding:8px;text-align:left;background:none;color:var(--muted)"><span style="font-size:22px">${K[0]}</span><b class="small" style="display:block">${esc(K[1])}</b><small>первая ступень — ${achNum80(k,S[0])} · у вас ${achNum80(k,Math.round(v))}</small></button>`;
    const R=ACH80_R[Math.min(lv,4)],n=S[lv];
    return `<button class="ach80" data-act="ach80" data-k="${k}" style="border:2px solid ${R[1]};border-radius:10px;padding:8px;text-align:left;background:linear-gradient(160deg,${R[1]}33,transparent);color:inherit"><span style="font-size:22px">${K[0]}</span><b class="small" style="display:block">${esc(K[1])}: ${achNum80(k,n)}</b><small style="color:${R[1]}">${R[0]}</small><small class="muted" style="display:block">${esc(achCmp80(s,k,n))}</small></button>`;}).join('');
  const got=Object.keys(ACH80_K).filter(k=>achLv80(s,k)>=0).length;
  return `<section class="card" id="fc-ach80"><div class="row"><h2>Достижения</h2><span class="pill ${got?'good':'muted'}">${got} из ${Object.keys(ACH80_K).length}</span></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">${cards}</div>
    <p class="small muted" style="margin-top:6px">Одна карточка на показатель — высшая ступень. Нажмите — вся лестница и с кем вы вровень в истории.</p></section>`;}
function achSheet80(s,k){const K=ACH80_K[k],S=ACH80_STEPS[k],lv=achLv80(s,k),v=achVal80(s,k);
  openSheet(`<div class="row"><h2>${K[0]} ${esc(K[1])}</h2><button class="btn sm" data-act="close">✕</button></div><p class="small muted" style="margin-top:4px">У вас — ${achNum80(k,Math.round(v))}${k==='export'||k==='share'?' (лучший год)':''}.</p>
    ${S.map((n,i)=>{const o=achMs80(s,k,n),R=ACH80_R[Math.min(i,4)],ok=i<=lv;return `<div class="card" style="margin-top:8px;padding:8px 10px;border-color:${ok?R[1]:'var(--line)'};opacity:${ok?1:0.65}"><div class="row"><b>${achNum80(k,n)} ${K[2]}</b><small style="color:${R[1]}">${ok?'✓ ':''}${R[0]}</small></div>
      <p class="small" style="margin-top:4px">${esc(achCmp80(s,k,n))}.</p>${o&&o.story?`<p class="small muted" style="margin-top:2px">${esc(o.story)}</p>`:''}</div>`;}).join('')}`);}
{const f0=vLog;vLog=function(){let h=f0.apply(this,arguments);try{const c=achCardHTML80(G);const i=h.indexOf('<section id="fc-ach"');if(c){if(i>=0)h=h.slice(0,i)+c+h.slice(i);else h+=c;}
    h=h.replace('<h2>Достижения</h2><span class="num muted">','<h2>Прочие отметки</h2><span class="num muted">');}catch(e){errQuiet(e);}return h;};}
