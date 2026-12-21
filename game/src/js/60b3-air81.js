/* ================= 0.81 · авиация: интерфейс и полёт (после 30c, 30f, 41n) ================= */
/* 81.35 п. 4: самолёт в серии — в «Модели → Авиация». Карточки аэропланов (fc-am<id>) и «Снятые с производства» (fc-airOff) без своего
   ключа подраздела попадали в «Автомобили» — автор: «я вроде сделал самолёт, но его в моделях нет… А, он в машинах» */
{const f0=subKeyOf;subKeyOf=function(s,t,el){if(t==='models'&&el&&el.id&&(/^fc-am\d+$/.test(el.id)||el.id==='fc-airOff'||/^(sec|fc)-air81/.test(el.id)))return 'air';return f0.apply(this,arguments);};}
/* 81.35 п. 2: моторы своего времени. Каталожный поршневой мотор старше 30 лет снят с выпуска — в новый проект его не поставить
   (у самолётов в серии он остаётся); старше 15 лет — помечен «устаревший». Свои моторы фирмы и реактивные — как были */
const AIR_ENG_LIFE81={old:15,off:30};
function airEngAge81(x,t){return x&&!x.own&&!x.jet&&x.y?t-x.y:0;}
{const f0=airPartOk;airPartOk=function(s,x,cat){const ok=f0.apply(this,arguments);if(!ok||cat!=='e')return ok;const t=tNow(s),A=s.air||{};
  if(!x.keep82&&airEngAge81(x,t)>=AIR_ENG_LIFE81.off&&!(A.keepOld&&A.keepOld[x.id]))return false;return true;};}
{const f0=airPartSub;airPartSub=function(cat,x,s,d){const h=f0.apply(this,arguments);if(cat!=='e')return h;const a=airEngAge81(x,tNow(s));
  return a>=AIR_ENG_LIFE81.old&&!x.keep82?h+` · устаревший (${Math.floor(x.y)})`:h;};}   // текст: подпись детали в конструкторе экранируется
/* 81.35 п. 5: первый полёт — с полосы своего аэродрома (с 1936 года, когда она есть): разбег по осевой от порога, посадка — к кругу посередине
   полосы. Раньше старт стоял в 60 м сбоку, на траве. До 1936 года — лётное поле, грунт: предупреждение */
{const f0=flMission;flMission=function(cfg){const M=f0.apply(this,arguments);try{if(M&&M.kind==='test'&&!M.sea&&!(M.start&&M.start.air)&&G){const t=tNow(G);
    if(t>=1936&&!M.carrier){const RL=Math.max(810,typeof rwLen80==='function'?rwLen80(G):810);M.start={x:M.A[0],z:M.A[1]-RL/2+30,hdg:0};M.rw81=RL;
      const i0=M.init;M.init=function(){if(i0)i0.apply(this,arguments);setTimeout(()=>{if(FL.on)flToast(M.prog82==='heli'?'Вертолёту полоса не нужна: взлёт и посадка — на площадке':`Старт с полосы аэродрома: ${fmtN(RL)} м бетона впереди`);},1500);};}
    else{M.rw81=0;const i0=M.init;M.init=function(){if(i0)i0.apply(this,arguments);setTimeout(()=>{if(FL.on)flToast('Полосы нет — лётное поле, грунт: разбег длиннее');},1500);};}}}catch(e){errQuiet(e);}if(M&&M.fix82)M.fix82();/* 0.82: просека по осевой или круг — когда известно, есть ли полоса */return M;};}
/* ================= 81.40: реактивный мотор — «кнопки такой нет» =================
   1) Свой авиамотор: кроме рядного, V-образного и звезды — турбореактивный (с 1944: Jumo 004, Me 262), турбовинтовой (с 1948: Dart на «Виконте»)
      и двухконтурный (с 1961: JT3D). Основа — каталог своего года того же устройства и опыт КБ в моторах и сплавах; нужен свой поршневой
      авиамотор (опыт авиамоторов) или опыт «Моторы» не ниже порога типа. Раньше истории — дороже и с риском доработки, как у поршневых.
   2) В конструкторе аэроплана — выбор «Поршневой / Реактивный»; в поршневой схеме реактивные моторы не показываются, а строка объясняет,
      какие схемы реактивные и с какого года.
   3) Моторы по стране и блоку: заводу КНР 1950–1978 годов — свои и советские (по году лицензии), а не британские и американские. */
Object.assign(AE_TYPE,{
  tj:{n:'Турбореактивный',y:1944,k:0,cool:'j',w:1,xp:60,jet:1,h:'Компрессор, камера сгорания и турбина на одном валу: Jumo 004 (1944) у Me 262. Ставится только в реактивную схему.'},
  tp:{n:'Турбовинтовой',y:1948,k:0,cool:'t',w:1,xp:70,tp:1,h:'Газовая турбина крутит винт: Rolls-Royce Dart (1948) на «Виконте». Ставится в обычную схему с винтом.'},
  tf:{n:'Двухконтурный',y:1961,k:0,cool:'j',w:1,xp:85,jet:1,fan:1,h:'Часть воздуха идёт мимо камеры сгорания: Pratt & Whitney JT3D (1961) — тише и экономичнее. Только для реактивных схем.'}});
function aeKind81(e){return e.jet?(e.y>=1960&&e.id!=='j17'&&!/РД-9|ВК-1/.test(e.name)?'tf':'tj'):e.tp?'tp':e.cool==='t'?'ts':'pist';}   // ts — турбовальный (вертолёт): основой турбовинтового не служит
function aeJetType81(k){const T=AE_TYPE[k];return !!(T&&(T.jet||T.tp));}
// каталог своего года того же устройства (до года типа — первый мотор этого устройства)
function aePeers81(t,k,s){const L=AIR_ENG.filter(e=>!e.own&&!e.race&&aeKind81(e)===k),P=L.filter(e=>e.y<=t+0.01),A=s?P.filter(e=>airPartOk(s,e,'e')):P;return A.length?A:P.length?P:L.slice().sort((a,b)=>a.y-b.y).slice(0,1);}
{const f0=aeTypeOk;aeTypeOk=function(s,k){const T=AE_TYPE[k];if(!aeJetType81(k))return f0.apply(this,arguments);
  const exp=(s.aeng||[]).some(x=>!x.jet&&x.type!=='tp')||xpOf(s,'eng')>=T.xp;return exp&&(tNow(s)>=T.y||xpOf(s,'eng')>=T.xp+20);};}
{const f0=aeBuild;aeBuild=function(s,sp){const T1=AE_TYPE[sp&&sp.type];if(!T1||!aeJetType81(sp.type))return f0.apply(this,arguments);
  const t=tNow(s),sE=clamp(xpOf(s,'eng')/60,0,1),sA=clamp((xpOf(s,'alloy')*0.6+xpOf(s,'eng')*0.4)/50,0,1),sM=clamp(xpOf(s,'mass')/50,0,1),P=aePeers81(t,sp.type,s);
  const near=P.filter(e=>e.y>=t-6),Q=(near.length?near:P).slice().sort((a,b)=>a.hp-b.hp),ref=Q[Math.floor(Q.length/2)];   // основа — средний мотор этого устройства своего года (не самый большой)if(!ref)return null;
  let hp=ref.hp*(0.75+0.2*sE)*(ref.y>t+0.01?0.8:1),kg=hp*(ref.kg/ref.hp)*(1.35-0.35*sA),rel=clamp((ref.rel||0.8)*(0.85+0.12*sE),0.4,0.95),sf=(ref.sfc||1)*(1.15-0.15*sE),
    c=ref.c*tabAt(CPI,Math.max(1895,Math.floor(t)))/tabAt(CPI,Math.max(1895,ref.y))*(hp/ref.hp)*(1.15-0.25*sM);
  const G1=AE_GOAL[sp.goal],S=OWN_GS[clamp(sp.gl||1,1,3)];if(G1){if(G1.kg)kg*=1+G1.kg*S;if(G1.hp)hp*=1+G1.hp*S;if(G1.rel)rel=clamp(rel*(1+G1.rel*S),0.4,0.96);if(G1.sfc)sf*=1+G1.sfc*S;if(G1.c)c*=1+G1.c*S;}
  const x={own:1,k:'ae',type:sp.type,name:sp.name||'',hp:Math.round(hp),kg:Math.round(kg),cool:T1.cool,rel:+rel.toFixed(3),sfc:+sf.toFixed(3),c:Math.round(c/10)*10,cty:s.country,base:ref.id,goal:sp.goal,gl:sp.gl||1};
  if(T1.jet){x.jet=1;if(ref.ab&&sp.type==='tj')x.ab=Math.round(hp*ref.ab/ref.hp);}if(T1.tp){x.tp=1;x.alt=ref.alt||1.2;}
  x.yh=aeYh(x);x.y=Math.max(Math.floor(t),x.yh);return x;};}
// год по истории у реактивного и турбовинтового — по тяге (мощности) на килограмм у моторов того же устройства: размер мотора — выбор конструктора.
// Если свой лучше всех к нынешнему году — год ушёл вперёд на 4 % в год (каталог турбин редок: следующая запись может быть через 20 лет)
{const f0=aeYh;aeYh=function(x){if(!x||!(x.jet||x.tp))return f0.apply(this,arguments);const k=x.jet?(x.type==='tf'?'tf':'tj'):'tp',t=G?tNow(G):x.y||1950,
  L=AIR_ENG.filter(e=>!e.own&&!e.race&&aeKind81(e)===k).sort((a,b)=>a.y-b.y),v=x.hp/x.kg;if(!L.length)return Math.floor(t);
  let best=-1,yr=null;for(const e of L){if(e.y>t+0.01)break;best=Math.max(best,e.hp/e.kg);if(best>=v*0.995){yr=e.y;break;}}
  if(yr==null){if(best<0){best=L[0].hp/L[0].kg;yr=L[0].y+Math.max(0,Math.ceil(Math.log(v/best)/Math.log(1.04)));}else yr=Math.floor(t)+Math.ceil(Math.log(v/best)/Math.log(1.04));}
  return Math.floor(yr);};}
// сравнение «свой против лучшего» — с мотором того же устройства
{const f0=aePreview;aePreview=function(s,sp){const P=f0.apply(this,arguments);try{if(P&&P.x&&(P.x.jet||P.x.tp)&&!(sp&&sp.into)){const t=tNow(s),k=sp.type,L=aePeers81(t,k,s).filter(e=>e.y<=t+0.01&&airPartOk(s,e,'e'));
    const band=L.filter(e=>e.hp>=P.x.hp*0.6&&e.hp<=P.x.hp*1.6),b=(band.length?band:L).reduce((a,e)=>!a||e.hp/e.kg>a.hp/a.kg?e:a,null);P.best=b;P.bestPrice=b?airEngCost(b,t,s):0;}}catch(e){errQuiet(e);}return P;};}
{const f0=aeDone;aeDone=function(s,pj){const n0=(s.aeng||[]).length;f0.apply(this,arguments);try{const x=(s.aeng||[])[n0];if(x&&(x.jet||x.tp)&&x===s.aeng[s.aeng.length-1]){const T1=AE_TYPE[x.type];
    if(x.jet){x.name=String(x.name||'').replace(/л\.с\.$/,'кгс');x.note=`Свой реактивный мотор ${s.y} года: ${T1.n.toLowerCase()}, тяга ${x.hp} кгс${x.ab?` (с форсажем ${x.ab})`:''}, ${x.kg} кг.`;}
    else x.note=`Свой турбовинтовой мотор ${s.y} года: ${x.hp} л.с., ${x.kg} кг.`;ownSync(s);}}catch(e){errQuiet(e);}};}
// окно своего авиамотора: у реактивного — тяга в кгс и основа — каталог того же устройства
{const f0=openAeng;openAeng=function(){f0.apply(this,arguments);try{const d=typeof aeDraft!=='undefined'?aeDraft:null,T1=d&&AE_TYPE[d.type];if(!T1||!aeJetType81(d.type)||!sb||typeof sb.innerHTML!=='string')return;let h=sb.innerHTML;
    h=h.replace(/Основа — ваш самый сильный мотор:[^<]*/,`Основа — газовая турбина: моторы этого устройства своего года и опыт КБ в моторах (${Math.round(xpOf(G,'eng'))}) и сплавах. Свой поршневой авиамотор — опыт для первой турбины.`);
    if(T1.jet)h=h.replace('мощность, л.с.','тяга, кгс').replace('л.с. на кг','кгс на кг').replace(/(id="aename" value="[^"]*?)л\.с\./,'$1кгс');sb.innerHTML=h;}catch(e){errQuiet(e);}};}
/* конструктор аэроплана: «Поршневой / Реактивный» и моторы только своей схемы */
function airJetFrames81(s,t){return AIR_FRAME.filter(f=>f.jet&&!f.race&&airPartOk(s,f,'f'));}
{const f0=airCatAllowed;airCatAllowed=function(cat,x,d,s){if(!f0.apply(this,arguments))return false;if(cat==='e'&&d&&d.f){const F=byId(AIR_FRAME,d.f);if(F&&!F.heli)return !!F.jet===!!x.jet;}return true;};}
function airJetRow81(s,d){const t=tNow(s),F=byId(AIR_FRAME,d.f)||{},J=airJetFrames81(s,t),jetE=airCatList(s,'e').filter(e=>e.jet);if(t<1944&&!J.length)return '';
  const names=AIR_FRAME.filter(f=>f.jet&&!f.race).sort((a,b)=>a.y-b.y).slice(0,3).map(f=>`«${f.name}» (с ${Math.floor(f.y)})`).join(', ');
  const can=J.length&&jetE.length;
  return `<div class="label" style="margin-top:12px">Двигатель</div><div class="chips"><button class="chip ${F.jet?'':'on'}" data-act="ad81Jet" data-v="0">🌀 Поршневой<small>винт, мотор с цилиндрами или турбовинтовой</small></button>`+
    `<button class="chip ${F.jet?'on':''}" data-act="ad81Jet" data-v="1" ${can?'':'disabled'}>🔥 Реактивный<small>${can?`схем: ${J.length}, моторов: ${jetE.length}`:J.length?'реактивных моторов вам пока не продают':'схем пока нет'}</small></button></div>`+
    `<p class="small muted" style="margin-top:4px">${F.jet?'Реактивная схема — только с реактивным мотором: каталог своего года или свой («КБ» → «✈ Авиамотор» → «Турбореактивный»).':`Реактивные моторы — только для реактивных схем: ${names}. Свой реактивный мотор — в «КБ» → «✈ Авиамотор».`}</p>`;}
{const f0=renderAirDesigner;renderAirDesigner=function(){f0.apply(this,arguments);try{if(!ADR||!sb||typeof sb.innerHTML!=='string')return;const r=airJetRow81(G,ADR);if(!r)return;const h=sb.innerHTML,i=h.indexOf('<div class="dsecs"');
    if(i>0)sb.innerHTML=h.slice(0,i)+r+h.slice(i);}catch(e){errQuiet(e);}};}
// переключение: реактивная — лучшая доступная реактивная схема и самый сильный реактивный мотор; поршневая — схема эталона
function ad81Jet(on){const s=G,t=tNow(s),d=ADR;if(!d)return;if(on){const J=airJetFrames81(s,t).filter(f=>d.role==='pax'?f.seats>=40:f.seats<40),F=(J.length?J:airJetFrames81(s,t)).sort((a,b)=>b.y-a.y)[0];if(!F)return;d.f=F.id;
    d.n=clamp(d.n||1,F.ne[0],F.ne[1]);if(F.needMat&&!F.needMat.includes(d.m))d.m=F.needMat[F.needMat.length-1];const E=airCatList(s,'e').filter(e=>e.jet).sort((a,b)=>b.hp-a.hp)[0];if(E)d.e=E.id;}
  else{const ref=airRefMd(d.role,t);const F=byId(AIR_FRAME,ref.f);if(F&&F.jet){const P=AIR_FRAME.filter(f=>!f.jet&&!f.race&&!f.heli&&airPartOk(s,f,'f')).sort((a,b)=>b.y-a.y)[0];if(P)d.f=P.id;}else d.f=ref.f;
    const F2=byId(AIR_FRAME,d.f);d.n=clamp(d.n||1,F2.ne[0],F2.ne[1]);const E=airCatList(s,'e').filter(e=>!e.jet&&airCatAllowed('e',e,d,s)).sort((a,b)=>b.y-a.y||b.hp-a.hp)[0];if(E)d.e=E.id;}
  if(byId(AIR_ENG,d.e)&&!airCatAllowed('e',airParts(d).e,d,s)){const E=airCatList(s,'e').find(e=>airCatAllowed('e',e,d,s));if(E)d.e=E.id;}}
Object.assign(ACT,{ad81Jet:d=>{try{if(typeof adKeep==='function')adKeep();}catch(_){errQuiet(_);}const top=sb.scrollTop;ad81Jet(d.v==='1');renderAirDesigner();try{sb.scrollTop=top;}catch(_){errQuiet(_);}}});
// моторы по блоку: КНР 1950–1978 — свои, советские (до разрыва 1960 года — и новые, потом — уже освоенные) и по лицензии
{const f0=airPartOk;airPartOk=function(s,x,cat){const ok=f0.apply(this,arguments);if(!ok||cat!=='e'||!x||x.own)return ok;const c=s.country,t=tNow(s);
  if(c==='cn'&&t>=1949.75&&t<1979){if(x.cty==='cn'||(x.lic&&x.lic.cn<=t))return true;if(x.cty==='ru')return x.y<=1960;return false;}return true;};}
function airEngBlocWhy81(s){const t=tNow(s);return s&&s.country==='cn'&&t>=1949.75&&t<1979?'Моторы КНР до 1979 года — свои, советские (новые — до разрыва 1960 года) и по лицензии: западных не продают.':'';}
// проект «по эталону»: если мотор эталона заводу не продают, замена — мотор того же устройства (реактивной схеме — реактивный), а не самый новый любой
{const f0=airDefaultDesign;airDefaultDesign=function(s,role){const d=f0.apply(this,arguments);try{const F=byId(AIR_FRAME,d.f),E=byId(AIR_ENG,d.e)||(s.aeng||[]).find(x=>x.id===d.e);
  if(F&&E&&!F.heli&&!!F.jet!==!!E.jet){const L=airCatList(s,'e').filter(e=>!!e.jet===!!F.jet&&!e.race).sort((a,b)=>(b.y||0)-(a.y||0)||b.hp-a.hp);
    if(L.length)d.e=L[0].id;else if(F.jet){const P=AIR_FRAME.filter(f=>!f.jet&&!f.race&&!f.heli&&airPartOk(s,f,'f')).sort((a,b)=>b.y-a.y)[0];if(P){d.f=P.id;d.n=clamp(d.n,P.ne[0],P.ne[1]);}}}}catch(e){errQuiet(e);}return d;};}
