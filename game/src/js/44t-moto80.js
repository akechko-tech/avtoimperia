/* ===== 0.80, блок 7 (ТЗ 4.17, 8.7, 8.24): мотогонки — отдельными гонками со своими датами, классами и чемпионатами =====
   Данные — 02h-moto80-data.js (tools/gen_moto80.py; помощники на Sonnet по Википедии): Турист Трофи 1907–1999, большие мотогонки
   1920–1948, этапы чемпионата мира 1949–1999 по классам, японские гонки 1953–1965 и Сан-Паулу 1954; чемпионы мира по классам.
   • Правка 0.61 (MOTO60: мотоциклетный зачёт при автомобильных Гран-при Бельгии, Италии, Швейцарии 1949–1960) убрана — в истории это
     разные гонки в разные дни (8.24, п. 1).
   • Заявка: мотоцикл фирмы едет в классе своего объёма; итог считается по силе мотоцикла против гоночной машины класса этого года
     и мастерства гонщика (живой заезд мотогонки — дальше). Соперники в протоколе — марки, которые гонялись в этом классе и году.
   • Очки чемпионата мира — по схеме года (по памяти — сверить): 1949 — 10-8-7-6-5; 1950–1968 — 8-6-4-3-2-1; 1969–1987 — 15-12-10-8-6-5-4-3-2-1;
     1988–1991 — 20-17-15-13-11-10-9-8-7-6-5-4-3-2-1; 1992 — 20-15-12-10-8-6-4-3-2-1; 1993–1999 — 25-20-16-13-11-10-9-8-7-6-5-4-3-2-1.
   • Объём мотора каталог не знает: класс мотоцикла — по мощности и году (оценка: удельная мощность гоночного мотора растёт от
     ~25 л. с./л в 1910 году до ~110 в 1950-м и ~200 в 1990-м; у серийного — вдвое меньше). */
if(typeof MOTO60!=='undefined')for(const k in MOTO60)delete MOTO60[k];
function mrYear80(y){return typeof MRACES80==='undefined'?[]:MRACES80.filter(r=>r.y===y);}
function mrByKey80(k){return typeof MRACES80==='undefined'?null:MRACES80.find(r=>r.k===k)||null;}
function mrT80(r){return (r.y-1895)*12+r.m;}
function mrDay80(r){if(!r.d)return `${MONTHS[r.m]} (день — оценка)`;const a=r.d.split('-').map(Number),b=r.d2?r.d2.split('-').map(Number):null;
  return `${a[2]}${b&&b[1]===a[1]?'–'+b[2]:''} ${MON_S80[a[1]-1]}${b&&b[1]!==a[1]?` — ${b[2]} ${MON_S80[b[1]-1]}`:''}`;}
function specHp80(y,race){const v=y<=1910?25:y<=1950?25+(y-1910)*85/40:y<=1990?110+(y-1950)*90/40:200;return race?v:v*0.65;}
function bikeCc80(md,y){const e=byId(ENGINES,md.e);if(!e)return 0;return Math.round(e.hp/specHp80(Math.min(y,e.y||y),false)*1000);}
// (классы Турист Трофи записаны словами — «lightweight-tt-125cc», «senior-tt-500-cc»: объём стоит не в начале; без второй проверки в ТТ не допускали ни один мотоцикл)
function clsCc80(c){const m=/^(\d+)/.exec(String(c||''))||/(\d+)-?cc/i.exec(String(c||''));return m?+m[1]:c==='sidecar'||/side/i.test(c)?600:0;}
function mrClassFor80(r,md){const cc=bikeCc80(md,r.y);const L=r.cl.map(q=>[q,clsCc80(q[0])]).filter(x=>x[1]>0&&x[1]<600).sort((a,b)=>a[1]-b[1]);const f=L.find(x=>cc<=x[1]*1.05);return f?f[0][0]:null;}
const MR_PTS80=[[1949,[10,8,7,6,5]],[1950,[8,6,4,3,2,1]],[1969,[15,12,10,8,6,5,4,3,2,1]],[1988,[20,17,15,13,11,10,9,8,7,6,5,4,3,2,1]],[1992,[20,15,12,10,8,6,4,3,2,1]],[1993,[25,20,16,13,11,10,9,8,7,6,5,4,3,2,1]]];
function mrPts80(y,pos){let P=null;MR_PTS80.forEach(x=>{if(y>=x[0])P=x[1];});return P&&pos>=1&&pos<=P.length?P[pos-1]:0;}
function mrBikes80(s){return s.models.filter(m=>m.status==='prod'&&isMoto(m));}
// итог мотоцикла в классе: мощность против гоночной машины класса, надёжность, гонщик
function mrResult80(s,r,q,md){const st=carStats(md,2,r.y),e=byId(ENGINES,md.e),cc=clsCc80(q[0]),ref=cc/1000*specHp80(r.y,true),hp=(e?e.hp:5)*1.25*(RDEPT[s.rdept||0].pw||1),D=recDriver(s);   // мощность гоночного отдела (43-season.js: «мощность +3…10 %») — без неё первое место не выходило ни при каком мотоцикле и гонщике: 1,25 × 0,65 × 1,05 × 1,15 = 0,98 от машины класса
  
  const ratio=clamp(hp/Math.max(1,ref),0.2,1.6)*(0.85+0.3*(D.sk||0.6)),dnf=Math.random()>clamp((st.rel||0.8)*1.05,0.3,0.97);
  if(dnf)return {pos:0,dnf:1};const pos=Math.max(1,Math.round(1+(1.08-ratio)*28+(Math.random()-0.5)*4));return {pos};}
function mrPrize80(s,r){return Math.round(400*cpi(s)/100/10)*10;}
function mrRun80(s,r){const E=s.mr80&&s.mr80[r.k];if(!E||E.done)return;const md=s.models.find(m=>m.id===E.md);const q=md&&r.cl.find(x=>x[0]===E.cls);if(!md||!q){E.done=1;return;}
  const R=mrResult80(s,r,q,md);E.done=1;E.pos=R.pos;const nm=`${r.n} · класс ${q[1]||q[0]+' см³'}`;
  let won=0;if(R.pos>=1&&R.pos<=3){won=Math.round(mrPrize80(s,r)*[1,0.5,0.25][R.pos-1]/10)*10;s.cash+=won;try{rbudAdd(s,0,won);}catch(e){errQuiet(e);}}
  if(r.s==='wc'||r.wc){const p=mrPts80(r.y,R.pos);if(p){s.mrPts80=s.mrPts80||{};const k=r.y+'|'+q[0];s.mrPts80[k]=(s.mrPts80[k]||0)+p;E.pts=p;}}
  if(R.pos===1){s.rep=clamp(s.rep+1*bn('raceRep'),0,100);md.raceBoost=Math.max(md.raceBoost||0,mi(s)+4);try{trophyAdd(s,{kind:'cup',title:nm,story:`Победа «${md.name}» в классе ${q[0]} см³ (${r.y}). В истории в этот день выиграл ${q[4]} на ${q[5]}.`,key:'mr|'+r.k+'|'+q[0],carId:md.id,prep:2,rk:r.k});}catch(e){errQuiet(e);}}
  else if(R.pos&&R.pos<=3)md.raceBoost=Math.max(md.raceBoost||0,mi(s)+2);
  s.raceLog.push({y:r.y,key:'mr|'+r.k,name:nm,model:md.name,place:R.pos||0,drv:recDriver(s).n,major:false,team:[R.pos||0],cls:'moto'});
  addLog(`${nm}: «${md.name}» — ${R.pos?R.pos+'-е место':'сход'}${won?`, призовые ${money(won)}`:''}${E.pts?`, очки чемпионата мира: ${E.pts}`:''}. ${mrProto80(s,r,q,md,R)}`,R.pos===1?'good':R.pos?'':'bad');}
// 8.24 п. 2: протокол — соперники по маркам этапа: первые три машины из паспорта гонки года (победитель — по имени), дальше — марки,
// побеждавшие в этом классе на других этапах того же года; ваш мотоцикл встаёт на своё место
function mrCc80(id){const m=/(\d+)\s*cc/i.exec(String(id||''));return m?+m[1]:/side/i.test(id)?'side':String(id);}
function mrField80(r,q){const cc=mrCc80(q[0]),out=[];MRACES80.forEach(x=>{if(x.y!==r.y||x===r)return;(x.cl||[]).forEach(c=>{if(mrCc80(c[0])===cc&&c[5]&&!out.includes(c[5]))out.push(c[5]);});});return out;}
function mrProto80(s,r,q,md,R){const L=[[q[4]||'',q[5]||'']];if(q[6])L.push(['',q[6]]);if(q[7])L.push(['',q[7]]);
  mrField80(r,q).forEach(b=>{if(L.length<6)L.push(['',b]);});const me=[recDriver(s).n||'ваш гонщик',md.name+' · '+s.company];
  if(R.pos>=1&&R.pos<=6)L.splice(R.pos-1,0,me);const T=L.slice(0,6).map((x,i)=>`${i+1}. ${x===me?x[0]+' («'+md.name+'», вы)':(x[0]?x[0]+' ('+x[1]+')':x[1])}`);
  return `Протокол: ${T.join(' · ')}${R.pos>6?` · … ${R.pos}. ${me[0]} («${md.name}», вы)`:R.pos?'':' · вы — сход'}. В истории победил ${q[4]}${q[5]?` (${q[5]})`:''}.`;}
{const f0=step;step=function(){const s=G;const r=f0.apply(this,arguments);try{if(r!==false&&s&&!s.over&&!arguments.length&&s.mr80){const now=mi(s);
      for(const k in s.mr80){const R=mrByKey80(k);if(R&&mrT80(R)<now)mrRun80(s,R);}}}catch(e){errQuiet(e);}return r;};}
function mrJoin80(s,k,mdId){const r=mrByKey80(k),md=s.models.find(m=>m.id===+mdId);if(!r||!md)return false;const c=mrClassFor80(r,md);if(!c){toast('Для этого мотоцикла в гонке нет класса');return false;}
  const fee=Math.round(60*cpi(s)/100/10)*10;if(noPay(s,fee))return false;s.cash-=fee;s.mr80=s.mr80||{};s.mr80[k]={md:md.id,cls:c,fee};addLog(`Заявка: «${md.name}» — ${r.n}, класс ${c} (${mrDay80(r)} ${r.y}). Взнос ${money(fee)}.`,'good');return true;}
// «Мото»: календарь мотогонок года и чемпионат
function motoRaceCard80(s){if(!s||s.mode==='racer'||!motoVis(s))return '';const y=s.y,now=mi(s),L=mrYear80(y),B=mrBikes80(s);
  const row=r=>{const past=mrT80(r)<now,E=s.mr80&&s.mr80[r.k],cls=r.cl.map(q=>q[1]||q[0]+(/^[0-9]+$/.test(q[0])?' см³':'')).join(', ');
    const can=!past&&mrT80(r)-now<=2&&!E&&B.some(m=>mrClassFor80(r,m));
    const hist=past?`<p class="small muted" style="margin-top:2px">В истории: ${r.cl.slice(0,3).map(q=>`${esc(q[0])} — ${esc(q[4])}${q[5]?` (${esc(q[5])})`:''}`).join('; ')}</p>`:'';
    return `<div class="race-item"><div class="row"><div><span class="mo">${mrDay80(r)} · ${esc(r.v||'')}${r.r?` · этап ${esc(r.r)} чемпионата мира`:''}</span><h3 style="margin-top:2px">${esc(r.n)}${lvTag89({key:'mr|'+r.k,name:r.n})}</h3><p class="small muted">Классы: ${esc(cls)}</p>${hist}
      ${E?`<p class="small ${E.done?(E.pos===1?'good':''):'warn'}">${E.done?(E.pos?`«${esc((s.models.find(m=>m.id===E.md)||{}).name||'')}» — ${E.pos}-е место`:'сход'):`Заявлен «${esc((s.models.find(m=>m.id===E.md)||{}).name||'')}», класс ${esc(E.cls)}`}</p>`:''}</div>
      ${can?`<div class="btns">${B.filter(m=>mrClassFor80(r,m)).slice(0,2).map(m=>`<button class="btn sm primary" data-act="mr80" data-k="${esc(r.k)}" data-v="${m.id}">«${esc(m.name)}» · ${esc(mrClassFor80(r,m))}</button>`).join('')}</div>`:''}</div></div>`;};
  const ch=MOTO_CH80&&MOTO_CH80[y-1],pts=s.mrPts80?Object.entries(s.mrPts80).filter(([k])=>k.startsWith(y+'|')):[];
  return `<section class="card" id="sec-moto80"><h2>🏍 Мотогонки ${y} года</h2>${L.length?L.map(row).join(''):`<p class="small muted" style="margin-top:6px">В ${y} году больших мотогонок по источникам нет.</p>`}
    ${y>=1949?`<div class="label" style="margin-top:10px">Чемпионат мира ${y}</div><p class="small" style="margin-top:2px">${pts.length?pts.map(([k,v])=>`класс ${esc(k.split('|')[1])}: ваши очки — ${v}`).join(' · '):'Очков у вас пока нет: этапы — гонки с пометкой «этап чемпионата мира».'}</p>${ch?`<p class="small muted" style="margin-top:2px">Чемпионы ${y-1} года: ${Object.entries(ch).map(([c,v])=>`${esc(c)} — ${esc(v[0])} (${esc(v[1])})`).join('; ')}</p>`:''}`:''}
    <p class="small muted" style="margin-top:6px">Мотоцикл едет в классе своего объёма; запись — за два месяца до гонки. Источники: Википедия (сезоны чемпионата мира, Isle of Man TT, национальные гонки).</p></section>`;}
