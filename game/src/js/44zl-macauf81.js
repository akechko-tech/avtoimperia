/* ===== 0.81 · трассы, решение автора 14.12 («Добавить эти формулы»): СВОЯ МАШИНА ДЛЯ ГРАН-ПРИ МАКАО =====
   Было: Гран-при Макао 1974–1999 закрыт для игрока — с 1974 года там ехали только одноместные машины своей формулы, а таких формул
   в игре не было (44zi-cnraces81.js).
   По истории (Википедия «Macau Grand Prix», «Formula Pacific»; FIA Auto #16; oldracingcars.com «Southeast Asian racing»; газета
   Гран-при Макао 2023):
   • 1974–1982 — 1,6-литровая формула: Formula Atlantic, с 1977 года — Formula Pacific (одноместное шасси, серийный четырёхцилиндровый
     блок до 1 600 см³ — Ford Cosworth BDA, у японцев Toyota 2T-G, Nissan); в 1975 году машин этой формулы не набралось — гонка шла
     по свободной формуле;
   • 1983–1999 — «Формула-3» (2 л, серийный блок, впускной рестриктор): Сенна 1983, Шумахер 1989, Култхард 1991.
   Стало: в «Гонки» → «Формульная машина» — проекты «Машина Formula Pacific» и «Машина „Формулы-3“», как машина «Инди» (43n6-indycar81.js):
   проект КБ, мотор и узлы — с серийной модели, нужна заводская гоночная команда. С готовой машиной Макао допускает её подготовкой
   «Формульная машина». Объём мотора в игре не считается — лимит не проверяется. */
const MACF81=[{id:'m_fp74',y:1974,y1:1982,n:'Машина Formula Pacific',d:'одноместная машина 1,6-литровой формулы (Formula Atlantic, с 1977 года — Formula Pacific): серийный четырёхцилиндровый блок до 1 600 см³'},
  {id:'m_f383',y:1983,y1:1999,n:'Машина «Формулы-3»',d:'одноместная машина «Формулы-3»: 2 л, серийный блок, впускной рестриктор'}];
function macF81At(y){return MACF81.find(f=>y>=f.y&&y<=f.y1)||null;}
function macCar81(s,y){const F=macF81At(y),c=s&&s.formula;return F&&c&&c[F.id]?c[F.id]:null;}
// правила года для Макао — как у серий 81.Т10: только формульная машина своей формулы (1975 — свободная формула)
SER81.macau81=[{y0:1974,y1:1974,k:'formula',d:MACF81[0].d,gp:[]},{y0:1976,y1:1982,k:'formula',d:MACF81[0].d,gp:[]},{y0:1983,y1:1999,k:'formula',d:MACF81[1].d,gp:[]}];
{const f0=ser81RuleName;ser81RuleName=function(rc){if(rc&&rc.id==='macau81')return 'Гран-при Макао';return f0.apply(this,arguments);};}
{const f0=ser81Car;ser81Car=function(s,rc){if(rc&&rc.id==='macau81'){try{const P=ser81(rc);if(!P||!s||(s.rdept||0)<1)return null;return macCar81(s,rc.y);}catch(e){errQuiet(e);return null;}}return f0.apply(this,arguments);};}
{const f0=formPreview;formPreview=function(s,id){const F=MACF81.find(x=>x.id===id);if(!F)return f0.apply(this,arguments);
  const pj={kind:'form',id:'form-'+F.id,ck:'c',cat:'Формульная машина',name:F.n+' для Макао',need:16,yrs:0,pc:2000*cpi(s),f:F.id},cost=rdCost(pj,s);
  let why='';if(s.y<F.y-2||s.y>F.y1)why=`правила Макао ${F.y}–${F.y1} годов`;else if((s.rdept||0)<2)why='нужна заводская гоночная команда (гоночный отдел 2-й ступени)';
  else if(!s.models.some(m=>!isMoto(m)&&!isTruck(m)&&(m.status==='prod'||m.status==='sale')))why='нужна своя легковая модель в серии — мотор и узлы берут с неё';
  else if(rdActive(s).length>=rdSlots(s))why='бюро занято — освободите место для проекта';else if(noPay(s,cost))why='не хватает '+money(cost-s.cash);
  return {F,pj,cost,mo:Math.max(1,Math.ceil(pj.need/Math.max(0.1,rdPoints(s)))),why};};}
{const f0=formDone;formDone=function(s,pj){const F=MACF81.find(x=>x.id===pj.f);if(!F)return f0.apply(this,arguments);s.formula=s.formula||{};s.formula[F.id]={y:s.y,m:s.m};
  try{xpAdd(s,'eng',2);xpAdd(s,'aero',2);}catch(_){errQuiet(_);}addLog(`КБ построило машину для Гран-при Макао — ${F.n} (${F.y}–${F.y1}).`,'good');
  pushEvent({own:1,kicker:'КБ',title:'Машина для Макао готова',deck:F.d,text:`Из опытного цеха «${s.company}» выкатили одноместную машину по правилам Гран-при Макао ${F.y}–${F.y1} годов: ${F.d}.\nНа Гран-при Макао она встаёт в заявку подготовкой «Формульная машина»; мотор и узлы берёт с вашей серийной модели.`,choices:[['Понятно','ok']]},true);};}
{const f0=formulaCardHTML;formulaCardHTML=function(s){const h=f0.apply(this,arguments);try{if(!s||s.mode==='racer'||s.y<MACF81[0].y-2)return h;
    const L=MACF81.filter(F=>s.y>=F.y-2&&s.y<=F.y1);if(!L.length)return h;
    const row=F=>{const have=s.formula&&s.formula[F.id],B=formBusy(s,F.id),P=have||B?null:formPreview(s,F.id),soon=F.y>s.y;
      return `<div class="tech-row"><div class="row"><div><h3>${soon?'С '+F.y+' года: ':''}${esc(F.n)} для Макао</h3><p class="small muted">${esc(F.d.charAt(0).toUpperCase()+F.d.slice(1))}.${have?` Машина построена в ${have.y} году.`:B?` КБ строит машину: ${Math.round((B.prog||0)/B.need*100)} %.`:''}</p></div>${have?'<span class="pill good">есть машина</span>':B?'<span class="pill warn">строится</span>':`<button class="btn sm ${P&&!P.why?'primary':''}" data-act="formStart" data-k="${F.id}" ${P&&!P.why?'':'disabled'}>Построить · ${money(P.cost)}<small>${P.why?esc(P.why):'около '+P.mo+' мес.'}</small></button>`}</div></div>`;};
    const add=`<div class="label" style="margin-top:10px">Гран-при Макао</div><p class="small muted">С 1974 года в Макао едут только машины своей формулы: 1,6 л (Formula Atlantic / Pacific), с 1983 года — «Формула-3».</p>${L.map(row).join('')}`;
    if(!h)return `<section class="card" id="sec-formula"><h2>🏎 Формульная машина</h2>${add}</section>`;return h.replace(/<\/section>\s*$/,add+'</section>');}catch(e){errQuiet(e);return h;}};}
