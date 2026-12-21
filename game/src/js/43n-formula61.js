/* ================= 0.61, шаг 7 (ТЗ 4.4 и 7.2): ФОРМУЛЬНАЯ МАШИНА И ТРАССЫ ПЯТИДЕСЯТЫХ =================
   Решение автора 5 декабря: «под Ф-1 нужна спецмашина с открытым кузовом — проект для КБ».
   Формулы Гран-при (годы — claude/issledovanie-0.61.md): 1934–1937 — не тяжелее 750 кг; 1938–1940 — 3 литра с нагнетателем или 4,5 без;
   с 1947 года «Формула-1» — 1,5 литра с нагнетателем или 4,5 без; 1954–1960 — 2,5 литра без наддува. (В 1952–1953 годах чемпионат мира
   шёл по «Формуле-2» — в игре это не разделено.) Машина строится в КБ под формулу и годится, пока формула в силе.
   На Гран-при с ней открывается подготовка «Формульная машина»: одно место, открытые колёса, мотор на пределе (числа — оценка игры). */
const FORMULAS=[{id:'f34',y:1934,n:'750 килограммов',d:'машина не тяжелее 750 кг, мотор любой'},
  {id:'f38',y:1938,n:'3 литра с нагнетателем',d:'3 литра с нагнетателем или 4,5 литра без него'},
  {id:'f47',y:1947,n:'«Формула-1»',d:'1,5 литра с нагнетателем или 4,5 литра без него'},
  {id:'f54',y:1954,n:'«Формула-1», 2,5 литра',d:'2,5 литра без наддува'}];
function formulaAt(y){let f=null;FORMULAS.forEach(x=>{if(x.y<=y)f=x;});return f;}
// новую формулу объявляют заранее: строить под неё можно за два года
function formulaNext(y){return FORMULAS.find(x=>x.y>y&&x.y-y<=2)||null;}
function formulaRace(rc){return !!(rc&&rc.y>=FORMULAS[0].y&&rc.t==='circuit'&&GP_IDS.includes(rc.id)&&!rc.match&&!rc.dx);}
function formulaCar(s,y){const F=formulaAt(y||(s&&s.y)),c=s&&s.formula;return F&&c&&c[F.id]?c[F.id]:null;}
// счёт машины: старты и победы в Гран-при (по итогам гонки, 43-season.js)
function formulaTally(s,rc,res){if(!s||!formulaRace(rc))return;const car=formulaCar(s,rc.y);if(!car)return;const mine=(res||[]).filter(r=>r.you&&r.prep===3);if(!mine.length)return;car.st=(car.st||0)+1;if(mine.some(r=>r.pos===1&&!r.dnf))car.w=(car.w||0)+1;}
function formulaOk(s,rc,md){return !!(s&&formulaRace(rc)&&formulaCar(s,rc.y)&&md&&!isMoto(md)&&!isTruck(md)&&(s.rdept||0)>=1);}
/* 0.74 (слово автора 8 декабря 2026: «формула должна допускать на гонки только авто по регламенту (болиды)»). С 1934 года Гран-при
   идут по формуле, и на старт допускают только машины, построенные под неё. Раньше формульная машина была лучшей из подготовок, а
   в заявку годилась и серийная модель. Теперь в гонке формулы автомобиль едет только как формульная машина; нет её — заявки
   нет (мотоциклетного зачёта это не касается). Команда соперников и раньше ехала на гоночных машинах. */
function formulaMust(rc,md){return !!(formulaRace(rc)&&md&&!isMoto(md));}
function formulaNeed(s,rc){return !!(s&&formulaRace(rc)&&!(formulaCar(s,rc.y)&&(s.rdept||0)>=1));}
function formulaNeedTxt(s,rc){const F=formulaAt(rc.y);return `К «${rc.name}» допускают только машины формулы Гран-при (${F?F.d:''}). Формульная машина — проект КБ: «Гонки», «Формульная машина».`;}
function formBusy(s,id){return rdActive(s).find(p=>p.kind==='form'&&(!id||p.f===id))||null;}
/* 0.61 (слово автора 6 декабря 2026: «Где формульная машина? Участвую в Гран-при на обычной кузовной, и хочется её дорабатывать,
   улучшать»). Формульная машина была флажком: «есть» — и подготовка в заявке, а в гонке ехал кузов модели-донора.
   Теперь это вещь: у неё имя, рисунок и вид в гонке (одноместная, открытые колёса), данные, модель-донор узлов и доводки.
   Доводка — проект КБ: шесть ступеней на формулу, каждая +3 % мощности, −2 % веса кузова, −1,5 % сопротивления (числа — оценка игры);
   стоит четверть цены постройки. Новая формула — новая машина, доводки начинаются заново. */
const FORM_LV_MAX=6;
function formulaLv(s,y){const c=formulaCar(s,y);return c?Math.min(FORM_LV_MAX,c.lv||0):0;}
function formulaName(s,F){return `${s.company} ${F.y>=1947?'F':'GP'}-${String(F.y).slice(2)}`;}
// 0.80 (8.47): имя машины в заявке и в итогах — формульная машина фирмы, а не серийная модель, от которой взяты узлы
function entryLabel(s,rc,e,md){md=md||e.md;try{if(e&&e.prep===3&&md&&!isMoto(md)&&formulaCar(s,rc.y)){const F=formulaAt(rc.y);if(F)return formulaName(s,F);}}catch(err){errQuiet(err);}return md?md.name:'';}
function formulaDonors(s){return s.models.filter(m=>!isMoto(m)&&!isTruck(m)&&(m.status==='prod'||m.status==='sale')&&!(typeof milOnly==='function'&&milOnly(m))&&!['jeep','offroad','minibus','tractor','van','staff'].includes(bodyKind(byId(BODIES,m.b))));}   // 0.80 (8.47, п. 1): донор — только легковая машина: джип, грузовик и военная техника донорами не бывают
// модель-донор: выбранная игроком или та, с чьими узлами формульная машина быстрее
function formulaDonor(s,y){const c=formulaCar(s,y),L=formulaDonors(s);if(!L.length)return null;const pick=c&&c.base!=null&&L.find(m=>m.id===c.base);if(pick)return pick;
  return L.map(m=>[m,carStats(m,3,y||s.y).vmax]).sort((a,b)=>b[1]-a[1])[0][0];}
function formUpBusy(s){return rdActive(s).find(p=>p.kind==='formup')||null;}
function formUpCost(pj,s){return Math.max(50,Math.round(formRdCost(pj,s||G)*0.25/50)*50);}
function formUpPreview(s){const F=formulaAt(s.y),c=formulaCar(s);if(!F||!c)return null;const lv=c.lv||0,pj={kind:'formup',id:'formup-'+F.id+'-'+(lv+1),ck:'c',cat:'Формульная машина',name:`${formulaName(s,F)}: доводка ${lv+1}`,need:8,yrs:0,pc:3000*cpi(s),f:F.id},cost=rdCost(pj,s);
  let why='';if(lv>=FORM_LV_MAX)why='машина доведена до предела этой формулы';else if(formUpBusy(s))why='доводка уже идёт';else if(rdActive(s).length>=rdSlots(s))why='бюро занято — освободите место для проекта';else if(noPay(s,cost))why='не хватает '+money(cost-s.cash);
  return {F,pj,cost,lv,mo:Math.max(1,Math.ceil(pj.need/Math.max(0.1,rdPoints(s)))),why};}
function formUpStart(s){const P=formUpPreview(s);if(!P||P.why)return false;return rdBegin(s,P.pj);}
function formUpDone(s,pj){const c=s.formula&&s.formula[pj.f],F=FORMULAS.find(x=>x.id===pj.f);if(!c||!F)return;c.lv=Math.min(FORM_LV_MAX,(c.lv||0)+1);try{xpAdd(s,'eng',1);xpAdd(s,'aero',1);}catch(_){errQuiet(_);}
  const d=formulaDonor(s),st=d?carStats(d,3,s.y):null;addLog(`Формульная машина ${formulaName(s,F)}: доводка ${c.lv} из ${FORM_LV_MAX}${st?` — ${Math.round(st.hp)} л. с., ${Math.round(st.vmax*3.6)} км/ч`:''}.`,'good');pendingToasts.push('🏎 Доводка формульной машины');}
function formRdCost(pj,s){s=s||G;return Math.max(Math.round(ownRdCost(pj,s)*2/50)*50,Math.round(bizRev(s)*0.004/50)*50);}
function formPreview(s,id){const F=FORMULAS.find(x=>x.id===id);if(!F)return null;const pj={kind:'form',id:'form-'+F.id,ck:'c',cat:'Формульная машина',name:'Формульная машина: '+F.n,need:20,yrs:0,pc:3000*cpi(s),f:F.id},cost=rdCost(pj,s);
  let why='';if((s.rdept||0)<2)why='нужна заводская гоночная команда (гоночный отдел 2-й ступени)';else if(!s.models.some(m=>!isMoto(m)&&!isTruck(m)&&(m.status==='prod'||m.status==='sale')))why='нужна своя легковая модель в серии — мотор и узлы берут с неё';
  else if(rdActive(s).length>=rdSlots(s))why='бюро занято — освободите место для проекта';else if(noPay(s,cost))why='не хватает '+money(cost-s.cash);
  return {F,pj,cost,mo:Math.max(1,Math.ceil(pj.need/Math.max(0.1,rdPoints(s)))),why};}
function formStart(s,id){const P=formPreview(s,id);if(!P||P.why||formBusy(s,id)||(s.formula&&s.formula[id]))return false;return rdBegin(s,P.pj);}
function formDone(s,pj){const F=FORMULAS.find(x=>x.id===pj.f);if(!F)return;s.formula=s.formula||{};s.formula[F.id]={y:s.y,m:s.m};try{xpAdd(s,'eng',4);xpAdd(s,'aero',3);}catch(_){errQuiet(_);}
  addLog(`КБ построило формульную машину под формулу «${F.n.replace(/[«»]/g,'')}».`,'good');
  pushEvent({own:1,kicker:'КБ',title:'Формульная машина готова',deck:`Формула Гран-при: ${F.d}`,text:`Из опытного цеха «${s.company}» выкатили одноместную машину с открытыми колёсами — под формулу Гран-при ${F.y} года (${F.d}).\nНа Гран-при${F.y>=1947?' и этапах чемпионата мира':''} она встаёт в заявку сама — подготовка «Формульная машина»; мотор и узлы берёт с вашей серийной модели. Смотреть и доводить её — «Гонки» → «Формульная машина». Машина годится, пока формула в силе.`,choices:[['К машине','formula:open'],['Понятно','ok']]},true);}
// смена формулы: прежняя машина больше не допускается
function formulaTick(s){if(!s||s.m!==0)return;const F=FORMULAS.find(x=>x.y===s.y);if(!F)return;const had=FORMULAS.some(x=>x.y<F.y&&s.formula&&s.formula[x.id]),has=s.formula&&s.formula[F.id];
  if(had&&!has){const P82=formPreview(s,F.id);pushEvent({own:1,noArt:1,kicker:'Гран-при',title:'Новая формула Гран-при',deck:F.d,text:`С ${F.y} года Гран-при идут по новой формуле: ${F.d}. Прежняя формульная машина «${s.company}» к гонкам больше не допускается — нужна новая, это проект КБ${P82?`: ${money(P82.cost)}, около ${P82.mo} мес.`:''}${P82&&P82.why?` Сейчас начать нельзя: ${P82.why}.`:''}`,choices:[...(P82&&!P82.why&&!formBusy(s,F.id)?[[`Построить новую · ${money(P82.cost)}`,'of82:form:go']]:[]),['Позже','ok']]},true);}}
{const f0=showcaseMonth;showcaseMonth=function(s){f0(s);try{formulaTick(s);}catch(e){console.warn('formula',e);}};}
function formulaCardHTML(s){if(!s||s.mode==='racer'||(typeof airOnly==='function'&&airOnly(s))||s.y<FORMULAS[0].y-2)return '';
  const F=formulaAt(s.y),N=formulaNext(s.y),row=X=>{if(!X)return '';const have=s.formula&&s.formula[X.id],B=formBusy(s,X.id),P=have||B?null:formPreview(s,X.id),soon=X.y>s.y;
    return `<div class="tech-row"><div class="row"><div><h3>${soon?'С '+X.y+' года: ':''}${esc(X.n)}</h3><p class="small muted">${esc(X.d.charAt(0).toUpperCase()+X.d.slice(1))}.${have?` Машина построена в ${have.y} году.`:B?` КБ строит машину: ${Math.round((B.prog||0)/B.need*100)} %.`:''}</p></div>${have?'<span class="pill good">есть машина</span>':B?'<span class="pill warn">строится</span>':`<button class="btn sm ${P&&!P.why?'primary':''}" data-act="formStart" data-k="${X.id}" ${P&&!P.why?'':'disabled'}>Построить · ${money(P.cost)}</button>`}</div>${P&&P.why?`<p class="small warn" style="margin-top:4px">${esc(P.why.charAt(0).toUpperCase()+P.why.slice(1))}.</p>`:P?`<p class="small muted" style="margin-top:4px">Проект КБ, около ${P.mo} мес.</p>`:''}</div>`;};
  const car=formulaCar(s),don=car?formulaDonor(s):null;let own='';
  if(car&&F){const U=formUpPreview(s),B=formUpBusy(s),lv=car.lv||0,L=formulaDonors(s),nx=RACES.filter(r=>formulaRace(r)&&(r.y>s.y||(r.y===s.y&&r.m>=s.m))).sort((a,b)=>a.y*12+a.m-b.y*12-b.m)[0];
    if(don){const st=carStats(don,3,s.y),s2=rkbRef80(s.y,true)/* 0.82 (82.6): «против» — лучшие соперники года, а не своя модель */,P=parts(don);
      own=`<div class="carbox" style="margin-top:8px">${carArt(don,{prep:3,y:s.y,num:1})}</div>
      <h3 style="margin-top:8px">${esc(formulaName(s,F))}</h3><p class="small muted">Одноместная, открытые колёса · формула: ${esc(F.d)} · построена в ${car.y} году · доводок ${lv} из ${FORM_LV_MAX}</p>
      <div class="meta" style="margin-top:6px"><div>Мощность<b>${Math.round(st.hp)} л. с.</b><small>лучшие соперники — ${Math.round(s2.hp)}</small></div><div>Вес без пилота<b>${fmtN(Math.round(st.fx?st.fx.car:st.kg))} кг</b><small>у соперников — ${fmtN(Math.round(s2.fx?s2.fx.car:s2.kg))}</small></div><div>Скорость<b>${Math.round(st.vmax*3.6)} км/ч</b><small>у соперников — ${Math.round(s2.vmax*3.6)}</small></div></div>${typeof formNoteHTML82==='function'?formNoteHTML82(s):''}
      <div class="label" style="margin-top:10px">Мотор и узлы — с модели</div><div class="chips">${L.map(m=>{const x=carStats(m,3,s.y);return `<button class="chip ${m.id===don.id?'on':''}" data-act="formBase" data-v="${m.id}">${esc(m.name)}<small>${esc(String(P&&m.id===don.id?P.e.name:parts(m).e.name).slice(0,28))} · ${Math.round(x.hp)} л. с. · ${Math.round(x.vmax*3.6)} км/ч</small></button>`;}).join('')}</div>
      <p class="small muted" style="margin-top:4px">Лучше мотор и узлы у серийной модели (свои узлы, улучшения КБ) — быстрее и формульная машина. В заявке на Гран-при выберите ту же модель.</p>
      <div class="row" style="margin-top:10px"><div><h3>Доводка ${Math.min(FORM_LV_MAX,lv+1)} из ${FORM_LV_MAX}</h3><p class="small muted">+3 % мощности, −2 % веса кузова, −1,5 % сопротивления воздуха${B?` · КБ работает: ${Math.round((B.prog||0)/B.need*100)} %`:U&&!U.why?` · около ${U.mo} мес.`:''}</p></div>${B?'<span class="pill warn">идёт</span>':lv>=FORM_LV_MAX?'<span class="pill good">предел формулы</span>':`<button class="btn sm ${U&&!U.why?'primary':''}" data-act="formUp" ${U&&!U.why?'':'disabled'}>Доработать · ${money(U.cost)}</button>`}</div>${U&&U.why&&!B&&lv<FORM_LV_MAX?`<p class="small warn" style="margin-top:4px">${esc(U.why.charAt(0).toUpperCase()+U.why.slice(1))}.</p>`:''}
      <p class="small" style="margin-top:8px">${nx?`Ближайший Гран-при — «${esc(nx.name)}», ${MONTHS_N[nx.m]} ${nx.y} года: ${(()=>{let w='';try{w=typeof serWhy82==='function'?serWhy82(nx,s):'';}catch(e){errQuiet(e);}return w?w.charAt(0).toLowerCase()+w.slice(1):'машина встанет в заявку сама';})()}.`:'Гран-при по этой формуле в календаре больше нет.'}${(car.st||0)?` На счету машины стартов: ${car.st}, побед: ${car.w||0}.`:''}</p>`;}
    else own=`<p class="small warn" style="margin-top:8px">Машина построена, но ехать ей не на чем: нужна своя легковая модель в серии — мотор и узлы берут с неё.</p>`;}
  return `<section class="card" id="sec-formula"><div class="row"><h2>🏎 Формульная машина</h2><span class="pill ${formulaCar(s)?'good':'muted'}">${formulaCar(s)?'готова':'нет'}</span></div>${own}
    <p class="small muted" style="margin-top:4px">Гран-при${s.y>=1950?' и этапы чемпионата мира «Формулы-1»':''} выигрывают не серийные машины, а одноместные, построенные под формулу. Это особый проект КБ: с готовой машиной в заявке на Гран-при появляется подготовка «Формульная машина» — легче и мощнее заводского гоночного кузова. Формула меняется — нужна новая машина. Стоит она как заводская гоночная программа: 0,4 % годового оборота фирмы (военные заказы в оборот не идут), но не меньше двух своих узлов.</p>
    ${F?row(F):''}${row(N)}</section>`;}
// совет помощника: впереди Гран-при, а формульной машины нет
function formulaTip(s){if(!s||(s.rdept||0)<2||s.y<FORMULAS[0].y)return null;const F=formulaAt(s.y);if(!F||formulaCar(s)||formBusy(s,F.id))return null;
  const now=s.y*12+s.m,rc=RACES.find(r=>formulaRace(r)&&r.y*12+r.m>=now&&r.y*12+r.m<=now+12);return rc?{F,rc}:null;}

/* ---------- характер трасс 1946–1960 (ТЗ 7.3): по описаниям гонок в календаре; числа — оценка игры ---------- */
const TRACK60={
  bgp:y=>[1955,1957,1959].includes(y)?{curvy:0.55,hilly:0.02,len:1450,width:12}:{curvy:0.45,hilly:0.02,len:1500,width:15,town:false},   // Эйнтри у ипподрома — и аэродром Сильверстоун: плоско и широко
  nlgp:{curvy:0.72,hilly:0.3,len:1350,width:9},        // Зандворт: виражи среди дюн
  begp:{curvy:0.28,hilly:0.7,len:1900,width:9},        // Спа: быстрые дуги по холмам Арденн
  gpacf:{curvy:0.18,hilly:0.08,len:1900,width:10},     // Реймс: прямые среди полей
  swissgp:{curvy:0.78,hilly:0.35,len:1400,width:8},    // Бремгартен: лес, ни одной прямой
  esgp:{curvy:0.3,hilly:0.05,len:1500,width:15,town:true},   // Педральбес: проспекты Барселоны
  ptgp:{curvy:0.6,hilly:0.2,len:1400,width:9,town:true},     // Порту: городская трасса
  magp:{curvy:0.35,hilly:0.06,len:1700,width:10},      // Касабланка: быстрая дорога у океана
  usgp:y=>y>=1960?{curvy:0.55,hilly:0.25,len:1500,width:11}:{curvy:0.5,hilly:0.01,len:1550,width:16,town:false},   // Риверсайд — и аэродром Себринг
  argp:{curvy:0.62,hilly:0.01,len:1300,width:12}};     // автодром Буэнос-Айреса
