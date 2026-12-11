/* ================= 0.80, блок 10 (ТЗ 6.8; 8.7 — «бриф лётчика»): БРИФ ПЕРЕД ИСТОРИЧЕСКОЙ ОПЕРАЦИЕЙ =================
   Слово автора: «Перед знаковой миссией… бриф пилоту, что он должен сделать. Сейчас я всё узнаю, сев за штурвал, и только тогда мне
   пошагово это рассказывают. Я не вижу всей картины… Бриф пилотский — стандартная практика».
   Было: лист вылета — абзац задачи, выбор аэроплана и лётчика; шаги задания — только в кабине.
   Стало — в листе вылета исторической операции бриф, как на инструктаже:
     • карта района (схема сцены театра: свой аэродром или авианосец, линия, маршрут, цель, позиции противника);
     • задача по шагам: взлёт, сбор, курс, цель, отход, посадка — с высотами и временем (время — по скорости вашей машины и схеме района);
     • противник — кто и сколько (самолёты — по источнику, research/0.80/sky/ops/ops.jsonl), время суток и погода, чем вооружена ваша машина;
     • что считается выполнением задачи; где взлетали на самом деле и откуда это известно (адрес источника).
   В полёте бриф открывается снова кнопкой «?» на паузе, а в строке задания — «шаг N из 6».
   Ролика-хроники с голосом перед операцией нет: кинохроники операций нет в наборе фильмов игры, голос пишется заданием CI — в списке «не сделано». */
const BRIEF80_STEPS=['Взлёт','Сбор и набор высоты','Курс к цели','Цель','Отход','Посадка'];
const BRIEF80_GOAL={patrol:'патруль пройден: противник сбит или ушёл, вы вернулись к своим',intercept:'цель-самолёт сбит до того, как ушла',balloon:'аэростат горит',recon:'три снимка сделаны и доставлены домой',bomb:'попадание в цель и возвращение'};
function brief80(m,md,t){const o=sky80Op(m);if(!o)return null;const T=TH80[o.th];if(!T)return null;const st=md?airStats(md,t):null,vc=st?Math.max(150,st.vc||st.v*0.8):300,W=sky80Words(o,T);
  const alt=m.k==='bomb'?(t<1940?2000:t<1960?4000:o.time==='night'?150:6000):m.k==='recon'?1500:(t<1919?2000:t<1950?5000:t<1975?8000:9000);
  const dTgt=9.5,tm=k=>Math.max(1,Math.round(k/vc*60));
  const steps=[[BRIEF80_STEPS[0],o.base==='carrier'?'с катапульты авианосца':o.base==='island'?'с острова':'со своего аэродрома',0],[BRIEF80_STEPS[1],'набор до '+fmtN(alt)+' м',Math.max(1,Math.round(alt/Math.max(3,(st&&st.climb||300)/60)/60))],
    [BRIEF80_STEPS[2],'курс на север, '+fmtN(dTgt)+' км по схеме района',tm(dTgt)],[BRIEF80_STEPS[3],{patrol:'патруль над '+W.zone,intercept:'найти и сбить '+(m.k==='intercept'?'самолёт противника':''),balloon:'поджечь аэростат',recon:'три точки съёмки ниже 2 000 м',bomb:(SKY80_TGT[o.tgt]||'цель')+(o.tgtN?' — '+o.tgtN:'')}[m.k],5],
    [BRIEF80_STEPS[4],W.back,tm(dTgt)],[BRIEF80_STEPS[5],o.base==='carrier'?'над палубой, на малой скорости':'на свой аэродром',3]];
  return {o,T,W,alt,steps};}
// карта района — схема сцены (север — вверх), в тех же метрах, что полёт
function brief80Map(B,m){const o=B.o,T=B.T,S=Object.assign({key:'th_'+o.th,seed:hashStr('fw|th_'+o.th+'|'+(G.y||0))%100000},T);if(S.river)S.river=Object.assign({A:600,L:2800},S.river);
  const W=240,H=200,X=x=>W/2+x/24000*W,Z=z=>H-12-(z+2000)/16000*(H-24);let cells='';
  for(let i=0;i<20;i++)for(let j=0;j<16;j++){const x=-12000+i*1200+600,z=-2000+j*1000+500,h=fwHth(S,x,z),c=h<0?'#3d6f8e':T.st&&FW_ST[T.st]&&FW_ST[T.st].desert?'#d6c494':h>2500?'#e6e6e6':h>700?'#9a8f74':h>200?'#7f9564':'#8fa86e';cells+=`<rect x="${(i*W/20).toFixed(1)}" y="${(H-12-(j+1)*(H-24)/16).toFixed(1)}" width="${(W/20+0.5).toFixed(1)}" height="${((H-24)/16+0.5).toFixed(1)}" fill="${c}"/>`;}
  const line=o.line==='trenches'||o.line==='line'?`<path d="M0 ${Z(3500)} L${W} ${Z(3500)}" stroke="#7a2a1a" stroke-width="2" stroke-dasharray="${o.line==='trenches'?'2 2':'6 3'}"/>`:'';
  const tg=`<circle cx="${X(0)}" cy="${Z(9500)}" r="6" fill="none" stroke="#c8202a" stroke-width="2"/><path d="M${X(0)-8} ${Z(9500)} h16 M${X(0)} ${Z(9500)-8} v16" stroke="#c8202a"/>`;
  const base=o.base==='carrier'?`<rect x="${X(0)-3}" y="${Z(0)-8}" width="6" height="16" fill="#2a2c30" stroke="#fff"/>`:`<rect x="${X(0)-6}" y="${Z(0)-3}" width="12" height="6" fill="#555" stroke="#fff"/>`;
  const foe=[-1,1].map(k=>`<path d="M${X(k*2500)} ${Z(12500)} l-5 8 h10z" fill="#c8202a"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:360px;border-radius:8px;display:block;margin:6px 0">${cells}${line}<path d="M${X(0)} ${Z(300)} L${X(0)} ${Z(9100)}" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 3"/>${base}${tg}${foe}<text x="6" y="12" font-size="9" fill="#fff">С ↑ · ${esc(T.about.split(':')[0])}</text></svg>`;}
function brief80HTML(m,md,t){const B=brief80(m,md,t);if(!B)return '';const o=B.o,foes=m.foes||0,K=md&&typeof arms80==='function'?arms80(md,t,G.country):null;
  let foeN='';try{foeN=foes?foes+' × '+frFoeFor(G,m,m.k==='intercept'?'recon':'fight',t).name:'истребителей противника нет';}catch(_){errQuiet(_);}
  const tmN={night:'ночь',dusk:'сумерки',dawn:'рассвет',day:'день'}[o.time]||'день',mon=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'][m.h.m];
  const src=o.src&&(o.src.place||o.src.target||o.src.base);
  return `<details class="brief80" open style="margin-top:10px"><summary><b>Бриф лётчика</b></summary>${brief80Map(B,m)}
    <p class="small"><b>Район:</b> ${esc(o.place||B.T.about)}${o.ll?` (${o.ll[0].toFixed(1).replace('.',',')}°, ${o.ll[1].toFixed(1).replace('.',',')}°)`:''}. ${esc(B.T.about)}.</p>
    <ol class="small" style="margin:4px 0 4px 18px;padding:0">${B.steps.map((x,i)=>`<li><b>${x[0]}</b> — ${esc(x[1])}${x[2]?` · ≈ ${x[2]} мин`:''}</li>`).join('')}</ol>
    <p class="small"><b>Противник:</b> ${esc(foeN)}${o.foeAir&&o.foeAir.length?` (по источнику — ${esc(o.foeAir.join(', '))})`:''}. <b>Время и погода:</b> ${mon}, ${tmN}${o.wx?', '+esc(o.wx):''}.</p>
    <p class="small"><b>База:</b> ${o.base==='carrier'?'авианосец':o.base==='island'?'остров':'аэродром'}${o.baseN?' — '+esc(o.baseN):''}. <b>Запасной аэродром:</b> ${o.base==='carrier'?'нет — только палуба':'свой — тот же'}.</p>
    ${K?`<p class="small"><b>Ваша машина:</b> ${esc(arms80Line(K))}.</p>`:''}<p class="small"><b>Задание выполнено, если</b> ${BRIEF80_GOAL[m.k]||'цель поражена'}.</p>
    ${src?`<p class="small muted">Источник: ${esc(String(src).split(';')[0])}</p>`:''}</details>`;}
// лист вылета: бриф перед выбором машины
{const f0=openFront;openFront=function(k){const s=G,L=frMissions(s),m=L.find(x=>x.k===k);if(!m||!m.h||!sky80Op(m))return f0(k);const os=openSheet;
  openSheet=h=>{openSheet=os;let md=null;try{const mds=frModels(s,frRoles(m));md=mds.find(x=>FRS&&x.id===FRS.md)||mds[0]||null;}catch(_){errQuiet(_);}
    const b=brief80HTML(m,md,tNow(s)),key='<div class="label" style="margin-top:12px">Аэроплан</div>';return os(h.includes(key)?h.replace(key,b+key):h+b);};
  try{return f0(k);}finally{openSheet=os;}};}
// в полёте: «шаг N из 6» и бриф в справке
function brief80Step(M){const me=FL.me,o=M.op80;if(!me||!o)return 0;if(me.gnd&&!M.flew)return 1;const home=Math.hypot(me.p[0],me.p[2]),obj=!!M.obj;
  if(obj)return home<2500?6:5;const tg=M.target?M.target():null,d=tg?Math.hypot(me.p[0]-tg[0],me.p[2]-tg[2]):1e9;if(d<3000)return 4;const agl=me.p[1]-(FW&&FW.S.A?FW.S.A.y:0);return agl<Math.min(1500,(M.br80&&M.br80.alt||2000)*0.6)&&home<4000?2:3;}
{const f0=sky80Apply;sky80Apply=function(cfg,M){f0(cfg,M);if(!M.op80)return;try{M.br80=brief80(cfg.fm,cfg.md,tNow(G));M.brHTML80=brief80HTML(cfg.fm,cfg.md,tNow(G));}catch(e){errQuiet(e);}
  const g0=M.goal;M.goal=()=>{const h=g0(),n=brief80Step(M);return n?h.replace(/<\/b>/,`</b> <small class="muted">шаг ${n} из 6: ${BRIEF80_STEPS[n-1].toLowerCase()}</small>`):h;};};}
{const f0=flyHelp;flyHelp=function(){f0.apply(this,arguments);try{const b=document.getElementById('fHelpBox'),M=FL.mi;if(b&&!b.hidden&&M&&M.brHTML80)b.insertAdjacentHTML('afterbegin',M.brHTML80.replace('<details class="brief80" open','<details class="brief80"'));}catch(e){errQuiet(e);}};}
