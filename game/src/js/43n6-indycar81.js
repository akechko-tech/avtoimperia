/* ================= 0.81 · трассы, 81.Т10 «дальше»: СВОЯ МАШИНА «ИНДИ» — ПРОЕКТ КБ ПО ПРАВИЛАМ USAC/IRL =================
   Было: на «Инди» с 1938 года пускают только одноместную машину своей формулы, а своей формулы «Инди» в игре не было — подходила
   формульная машина Гран-при, если её формула проходила по правилам года. В 1969–1982 и 1997–1999 годах не проходила ни одна —
   выйти на «Инди» игрок не мог.
   Стало: в «Гонки» → «Формульная машина» — проекты «Машина USAC (1969–1996)» и «Машина IRL (1997–1999)», как формульная машина
   Гран-при: проект КБ, мотор и узлы — с серийной модели, нужна заводская гоночная команда. С готовой машиной «Инди» и этапы
   чемпионата США (правила «Инди» года) допускают её подготовкой «Формульная машина». Правила — research/0.81/rules/
   (USAC: 2,65 л с турбонаддувом или «сток-блок» в гоночном шасси; IRL: 4 л без наддува на серийном блоке). Объём мотора в игре
   не считается — лимит не проверяется. */
const INDYF81=[{id:'i_usac69',y:1969,y1:1996,n:'Машина USAC',d:'одноместная машина «Инди»: 2,65 л с турбонаддувом или «сток-блок» в гоночном шасси (USAC, с 1979 года — CART)'},
  {id:'i_irl97',y:1997,y1:1999,n:'Машина IRL',d:'одноместная машина «Инди»: 4 л без наддува, мотор на серийном блоке (IRL)'}];
function indyF81At(y){return INDYF81.find(f=>y>=f.y&&y<=f.y1)||null;}
function indyCar81(s,y){const F=indyF81At(y),c=s&&s.formula;return F&&c&&c[F.id]?c[F.id]:null;}
{const f0=ser81Car;ser81Car=function(s,rc){const c=f0.apply(this,arguments);if(c)return c;try{const P=ser81(rc);if(!P||P.k!=='formula'||!s||(s.rdept||0)<1)return null;return indyCar81(s,rc.y);}catch(e){errQuiet(e);return null;}};}
{const f0=formPreview;formPreview=function(s,id){const F=INDYF81.find(x=>x.id===id);if(!F)return f0.apply(this,arguments);
  const pj={kind:'form',id:'form-'+F.id,ck:'c',cat:'Формульная машина',name:F.n+' для «Инди»',need:20,yrs:0,pc:3000*cpi(s),f:F.id},cost=rdCost(pj,s);
  let why='';if(s.y<F.y-2||s.y>F.y1)why=`правила «Инди» ${F.y}–${F.y1} годов`;else if((s.rdept||0)<2)why='нужна заводская гоночная команда (гоночный отдел 2-й ступени)';
  else if(!s.models.some(m=>!isMoto(m)&&!isTruck(m)&&(m.status==='prod'||m.status==='sale')))why='нужна своя легковая модель в серии — мотор и узлы берут с неё';
  else if(rdActive(s).length>=rdSlots(s))why='бюро занято — освободите место для проекта';else if(noPay(s,cost))why='не хватает '+money(cost-s.cash);
  return {F,pj,cost,mo:Math.max(1,Math.ceil(pj.need/Math.max(0.1,rdPoints(s)))),why};};}
{const f0=formDone;formDone=function(s,pj){const F=INDYF81.find(x=>x.id===pj.f);if(!F)return f0.apply(this,arguments);s.formula=s.formula||{};s.formula[F.id]={y:s.y,m:s.m};
  try{xpAdd(s,'eng',3);xpAdd(s,'aero',2);}catch(_){errQuiet(_);}addLog(`КБ построило машину для «Инди» — ${F.n} (${F.y}–${F.y1}).`,'good');
  pushEvent({own:1,kicker:'КБ',title:'Машина для «Инди» готова',deck:F.d,text:`Из опытного цеха «${s.company}» выкатили одноместную машину по правилам «Индианаполиса 500» ${F.y}–${F.y1} годов: ${F.d}.\nНа «Инди» и этапах чемпионата США она встаёт в заявку подготовкой «Формульная машина»; мотор и узлы берёт с вашей серийной модели.`,choices:[['Понятно','ok']]},true);};}
{const f0=formulaCardHTML;formulaCardHTML=function(s){const h=f0.apply(this,arguments);try{if(!s||s.mode==='racer'||s.y<INDYF81[0].y-2)return h;
    const L=INDYF81.filter(F=>s.y>=F.y-2&&s.y<=F.y1);if(!L.length)return h;
    const row=F=>{const have=s.formula&&s.formula[F.id],B=formBusy(s,F.id),P=have||B?null:formPreview(s,F.id),soon=F.y>s.y;
      return `<div class="tech-row"><div class="row"><div><h3>${soon?'С '+F.y+' года: ':''}${esc(F.n)} для «Инди»</h3><p class="small muted">${esc(F.d.charAt(0).toUpperCase()+F.d.slice(1))}.${have?` Машина построена в ${have.y} году.`:B?` КБ строит машину: ${Math.round((B.prog||0)/B.need*100)} %.`:''}</p></div>${have?'<span class="pill good">есть машина</span>':B?'<span class="pill warn">строится</span>':`<button class="btn sm ${P&&!P.why?'primary':''}" data-act="formStart" data-k="${F.id}" ${P&&!P.why?'':'disabled'}>Построить · ${money(P.cost)}<small>${P.why?esc(P.why):'около '+P.mo+' мес.'}</small></button>`}</div></div>`;};
    const add=`<div class="label" style="margin-top:10px">«Индианаполис 500» и чемпионат США</div><p class="small muted">На «Инди» с 1969 года формульная машина Гран-при не проходит по правилам — нужна своя машина «Инди».</p>${L.map(row).join('')}`;
    if(!h)return `<section class="card" id="sec-formula"><h2>🏎 Формульная машина</h2>${add}</section>`;return h.replace(/<\/section>\s*$/,add+'</section>');}catch(e){errQuiet(e);return h;}};}
