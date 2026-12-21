/* ================= 0.82 · экономика, ТЗ 82.6: ФОРМУЛЬНАЯ МАШИНА — ПО СВОЕМУ ГОДУ =================
   Снимок автора (январь 1980 года, «Ламборгини F-66»): машина 1967 года, 646 л. с., «против 835 кг», мотор 3,5 литра в формуле 3 литра.
   Причины по коду: уровни мотора и топлива умножали и потолок мощности формулы (508 × 1,27 = 646); «против» — своя же модель в гоночном кузове,
   а не соперники; объём мотора донора не проверялся; машина 1967 года получала прижимную силу 1980-го.
   1. ПОТОЛОК МОЩНОСТИ — лучшие моторы «Формулы-1» своего года (FORM_HP: 1980 — около 510 л. с.): новая машина — 90 %, доведённая — до 102 %.
   2. «ПРОТИВ» — лучшие соперники года: мощность по той же таблице, вес — наименьший по правилам года и 2 % сверху
      (правила: 1966 — 500 кг, 1969 — 530, 1972 — 550, 1973 — 575, 1981 — 585, 1982 — 580, 1983 — 540, 1989 — 500, 1991 — 505, 1995 — 595; по памяти, сверить).
   3. ОБЪЁМ МОТОРА. У моторов каталога — литры (ENG_L82), у своих — литры основы. Новая машина строится сразу с мотором под формулу (уменьшить
      объём или построить гоночный мотор — в цене проекта). Поменяли донора на модель с мотором не по формуле — машину не допускают: причина на карточке
      и кнопка «Мотор под формулу» (проект КБ) или покупной мотор на сезон. В старых партиях мотор считается переделанным.
   4. ПОКОЛЕНИЯ. Антикрылья (1968) и «эффект земли» (1977): машина, построенная раньше, прижимной силы нового поколения не получает, доводка её
      не заменяет. КБ предлагает новую машину той же формулы (70 % цены постройки): мотор, коробка, тормоза и шины переходят, рама — наполовину, кузов новый.
   Числа — оценка игры, где не сказано иное. */
const MINKG82={1961:450,1966:500,1969:530,1972:550,1973:575,1981:585,1982:580,1983:540,1987:540,1988:520,1989:500,1991:505,1995:595};
function minKg82(y){let v=0;for(const k in MINKG82)if(+k<=y)v=MINKG82[k];return v;}
{const f0=rkbRule80;rkbRule80=function(F){const o=f0.apply(this,arguments);try{const y=typeof G!=='undefined'&&G?G.y:0;if(F&&F.y>=1961&&F.minKg==null){const N=FORMULAS.filter(x=>x.y>F.y).map(x=>x.y).sort((a,b)=>a-b)[0]||2001,t=Math.max(F.y,Math.min(y||F.y,N-1));if(minKg82(t))o.minKg=minKg82(t);}}catch(e){errQuiet(e);}return o;};}
{const f0=rkbRef80;rkbRef80=function(y,full){const st=f0.apply(this,arguments);try{const F=formulaAt(y);if(y>=1961&&!(F&&F.ref)){const hp=raceHpCap(3,y),kg=Math.round(minKg82(y)*1.02);if(hp<1e6&&kg>0){st.P*=hp/st.hp;st.hp=hp;st.kg=kg+115;if(st.fx){st.fx.car=kg;st.fx.bal=0;}
      if(full){const g=9.81;let v=20;for(let i=0;i<30;i++){const f=st.kd*v*v*v+st.crr*st.kg*g*v-st.P,df=3*st.kd*v*v+st.crr*st.kg*g;v=Math.max(3,v-f/df);}st.vmax=v;}}}}catch(e){errQuiet(e);}return st;};}
/* ---------- объём мотора ---------- */
const ENG_L82={e12:3.2,e15:7.4,e16:3.6,e17:.57,e18:2.6,e19:1.1,e20:.75,e21:.375,e22:3.4,e23:5,e24:5.4,e25:5.4,e28:3,e26:4.3,e90:.36,e27:.48,e94:.85,e61:1.5,e30:4.7,e52:6.3,e34:3.5,e50:6.4,e33:2,e62:1.1,e31:7,e35:1,e91:.36,e63:2.5,
  e65:7.7,e32:1.1,e64:3.5,e53:5.3,e36:1.5,e38:3,e54:3,e66:5.7,e41:1.6,e39:1.5,e48:1,e37:2,e92:.55,e42:1.6,e59:2,e68:2.5,e44:3,e45:5,e47:5,e67:2.9,e40:1.9,e43:1.6,e46:4,e93:.66,e60:1.6,e55:6.1,e49:1.5};
const ENG_T82=new Set(['e38','e37','e67','e40']);
const FORM_L82={f38:[4.5,3],f47:[4.5,1.5],f54:[2.5,0],f61:[1.5,0],f66:[3,1.5],f83:[3,1.5],f89:[3.5,0],f95:[3,0]};   // литры без наддува и с наддувом (0 — запрещён)
function engRoot82(e){let x=e,n=0;while(x&&x.own&&n++<20){const b=byId(ENGINES,x.base);if(!b||b===x)break;x=b;}return x;}
function engL82(e){if(!e)return 0;const r=engRoot82(e);return ENG_L82[r.id]||Math.round(r.hp/((r.y||1920)<1920?12:22)*10)/10;}
function engBoost82(e){let x=e,n=0;while(x&&n++<20){if((x.tech||[]).includes('sc')||ENG_T82.has(x.id))return true;if(!x.own)break;x=byId(ENGINES,x.base);}return false;}
function lt82(v){return String(Math.round(v*10)/10).replace('.',',')+' л';}
// мотор модели-донора против формулы: null — ограничения нет
function formEng82(s,md,y){const F=formulaAt(y||s.y),R=F&&FORM_L82[F.id];if(!R||!md)return null;const e=parts(md).e,L=engL82(e),b=engBoost82(e),lim=b&&R[1]>0?R[1]:R[0],bad=L>lim+0.05||(b&&!(R[1]>0));
  return {F,e,L,b,lim,bad,k:Math.min(1,lim/Math.max(.1,L)),why:bad?`мотор «${e.name}» — ${lt82(L)}${b?' с наддувом':''}, а формула — ${F.d}`:''};}
function formEngFit82(s,car,md,y){const E=formEng82(s,md,y);if(!E||!E.bad)return true;if(car&&rkbBought80(car,'e',y||s.y))return true;if(car&&car.L82===undefined)return true;/* машина прежних партий — мотор считается переделанным */return !!(car&&car.L82&&(car.L82.all||car.L82.id===engRoot82(E.e).id||car.L82.id===E.e.id));}
function formEngWhy82(s,y){const car=formulaCar(s,y),d=car?formulaDonor(s,y):null;if(!car||!d||formEngFit82(s,car,d,y))return '';return formEng82(s,d,y).why;}
{const f0=formulaDonor;formulaDonor=function(s,y){const c=formulaCar(s,y),L=formulaDonors(s);if(c&&!(c.base!=null&&L.some(m=>m.id===c.base))){const ok=L.filter(m=>formEngFit82(s,c,m,y));if(ok.length&&ok.length<L.length)return ok.map(m=>[m,carStats(m,3,y||s.y).vmax]).sort((a,b)=>b[1]-a[1])[0][0];}return f0.apply(this,arguments);};}
{const f0=formulaOk;formulaOk=function(s,rc,md){return f0.apply(this,arguments)&&formEngFit82(s,formulaCar(s,rc.y),md,rc.y);};}
{const f0=formulaNeed;formulaNeed=function(s,rc){return f0.apply(this,arguments)||!!(s&&formulaRace(rc)&&formEngWhy82(s,rc.y));};}
{const f0=formulaNeedTxt;formulaNeedTxt=function(s,rc){const w=formulaCar(s,rc.y)?formEngWhy82(s,rc.y):'';return w?`К «${rc.name}» машину не допускают: ${w}. «Гонки» → «Авто» → «Формульная машина»: мотор под формулу или покупной мотор на сезон.`:f0.apply(this,arguments);};}
// проект «Мотор под формулу»
function formFitPreview82(s){const F=formulaAt(s.y),car=formulaCar(s),d=car?formulaDonor(s):null;if(!F||!car||!d||formEngFit82(s,car,d))return null;const E=formEng82(s,d),big=E.k<0.7,pj={kind:'formup',id:'formup-'+F.id+'-v82',ck:'c',cat:'Формульная машина',name:`${formulaName(s,F)}: мотор под формулу — ${lt82(E.lim)}`,need:big?9:5,yrs:0,pc:3000*cpi(s),f:F.id,u:'v82',eid:engRoot82(E.e).id,L:E.lim};
  const cost=Math.max(100,Math.round(rkbBase80(s)*(big?.3:.12)/50)*50);pj.cost82=cost;let why='';if(rkbBusy80(s,'v82'))why='КБ уже переделывает мотор';else if(rdActive(s).length>=rdSlots(s))why='бюро занято — освободите место для проекта';else if(noPay(s,cost))why='не хватает '+money(cost-s.cash);
  return {F,E,pj,cost,big,mo:Math.max(1,Math.ceil(pj.need/Math.max(0.1,rdPoints(s)))),why};}
{const f0=formUpCost;formUpCost=function(pj){return pj&&pj.u==='v82'?pj.cost82:f0.apply(this,arguments);};}
{const f0=rkbDone80;rkbDone80=function(s,pj){if(!pj||pj.u!=='v82')return f0.apply(this,arguments);const car=s.formula&&s.formula[pj.f],F=FORMULAS.find(x=>x.id===pj.f);if(!car||!F)return;car.L82={id:pj.eid,L:pj.L};addLog(`Формульная машина ${formulaName(s,F)}: мотор переделан под формулу — ${lt82(pj.L)}.`,'good');pendingToasts.push('🏎 Мотор под формулу готов');};}
/* ---------- поколения машин ---------- */
const FGEN82=[{y:1968,n:'антикрылья'},{y:1977,n:'«эффект земли»'}];
function carGen82(car){return car?car.g82||car.y||0:0;}
function newGen82(s,F,car){if(!F||!car)return null;const y=s.y;return FGEN82.filter(g=>g.y>F.y&&g.y<=y&&carGen82(car)<g.y).pop()||null;}
function formRePreview82(s){const F=formulaAt(s.y),car=formulaCar(s),g=newGen82(s,F,car);if(!g)return null;const pj={kind:'form',id:'form-'+F.id,ck:'c',cat:'Формульная машина',name:`Новая машина ${formulaName(s,F)}: ${g.n}`,need:16,yrs:0,pc:3000*cpi(s),f:F.id,re82:1},cost=Math.round(formRdCost({...pj,need:20},s)*.7/50)*50;pj.cost82=cost;
  let why='';if(formBusy(s,F.id))why='КБ уже строит новую машину';else if((s.rdept||0)<2)why='нужна заводская гоночная команда (гоночный отдел 2-й ступени)';else if(rdActive(s).length>=rdSlots(s))why='бюро занято — освободите место для проекта';else if(noPay(s,cost))why='не хватает '+money(cost-s.cash);
  return {F,g,pj,cost,mo:Math.max(1,Math.ceil(pj.need/Math.max(0.1,rdPoints(s)))),why};}
{const f0=rdCost;rdCost=function(pj,s){return pj&&pj.cost82!=null&&(pj.kind==='form'||pj.kind==='formup')?pj.cost82:f0.apply(this,arguments);};}
{const f0=formDone;formDone=function(s,pj){const F=FORMULAS.find(x=>x.id===pj.f),old=F&&s.formula&&s.formula[F.id];if(pj&&pj.re82&&old&&F){const C=rkbCarry80(old,F,F,s.y),now={y:s.y,m:s.m,g82:s.y,u:C.u,st:old.st,w:old.w,buy:old.buy,base:old.base,L82:old.L82||{all:1}};s.formula[F.id]=now;try{xpAdd(s,'aero',3);}catch(e){errQuiet(e);}
      addLog(`КБ построило новую машину ${formulaName(s,F)}: ${FGEN82.filter(g=>g.y<=s.y).pop().n}. С прежней перешли мотор, коробка, тормоза и шины, рама — наполовину.`,'good');pendingToasts.push('🏎 Новая формульная машина');return;}
    const r=f0.apply(this,arguments);try{const car=F&&s.formula&&s.formula[F.id];if(car){car.g82=s.y;const d=formulaDonor(s),E=d&&formEng82(s,d);car.L82={all:1};if(E&&E.bad)addLog(`Мотор «${E.e.name}» (${lt82(E.L)}) для формульной машины переделан под формулу: ${lt82(E.lim)}.`);}}catch(e){errQuiet(e);}return r;};}
/* ---------- в расчёт машины ---------- */
// 5. ПРЕДЕЛЫ УЗЛОВ (82.27 п. 4): сцепление — не больше чем на 5 % лучше соперников года, замедление — на 6 %, КПД передачи — не выше 97,5 % (carBase)
const FTOP82={};function formTop82(y){if(FTOP82[y])return FTOP82[y];try{const st=carBase(rkbRefMd80(y),3,y);return FTOP82[y]={grip:st.grip,brk:st.brk};}catch(e){return null;}}
{const f0=rkbPreview80;rkbPreview80=function(s,k){const P=f0.apply(this,arguments);try{if(P&&!P.why&&s.y>=1961&&(k==='g'||k==='k'||k==='w')){const a=rkbStats80(s),b=rkbWith80(s,k,1,()=>rkbStats80(s));if(a&&b&&Math.abs(a.grip-b.grip)<1e-6&&Math.abs(a.brk-b.brk)<1e-6&&Math.abs(a.fx.eff-b.fx.eff)<1e-6&&a.fx.car-b.fx.car<0.5){const g=carGen82(formulaCar(s)),old=k==='w'&&s.y>=1968&&FGEN82.some(q=>q.y>g&&q.y<=s.y);P.why=old?`потолок шин для машины ${g} года — дальше только новая машина`:`потолок ${({w:'шин',k:'тормозов'})[k]||'передачи'} ${s.y} года — лучше уже не сделать`;}}}catch(e){errQuiet(e);}return P;};}
{const f0=rkbK80;rkbK80=function(md,y){const o=f0.apply(this,arguments);if(!o)return o;try{const s=G,car=formulaCar(s,y);if(y>=1961)o.cap82=clamp(.9+(o.hp-1)*.5,.9,1.02);
      if(!o.hpAbs){const E=formEng82(s,md,y);if(E&&E.bad){o.hp*=Math.pow(E.k,.6);}}   // меньше литров — выше обороты: мощность падает слабее объёма
      let gk=1;if(y>=1968){const F=formulaAt(y),g=FGEN82.find(q=>q.y>F.y&&q.y<=y&&carGen82(car)<q.y);if(g){gk=(1+aeroGrip(3,g.y))/(1+aeroGrip(3,y));o.grip*=gk;}}
      if(y>=1961){const C=formTop82(y);if(C){o.capG82=C.grip*1.05*gk;o.capB82=C.brk*1.06;}}}catch(e){errQuiet(e);}return o;};}
/* ---------- карточка ---------- */
function formNoteHTML82(s){const F=formulaAt(s.y),car=formulaCar(s),d=car?formulaDonor(s):null;if(!car||!d)return '';const E=formEng82(s,d),A=formFitPreview82(s),B=formRePreview82(s);let h='';
  if(E&&!A)h+=`<p class="small muted" style="margin-top:6px">Мотор: ${rkbBought80(car,'e',s.y)?'покупной, по формуле':`${lt82(E.L)}${E.bad?`, для формульной машины — ${lt82(E.lim)}`:''} — по формуле`}.</p>`;
  if(A)h+=`<div class="tech-row"><p class="small bad">На Гран-при не допускают: ${esc(A.E.why)}.</p><button class="btn sm ${A.why?'':'primary'}" data-act="formFit82" ${A.why?'disabled':''}>${A.big?'Построить гоночный мотор':'Уменьшить объём'} до ${lt82(A.E.lim)} · ${money(A.cost)}, ${A.mo} мес.</button>${A.why?`<p class="small warn">${esc(capFirst80(A.why))}.</p>`:''}<p class="small muted">Или купить мотор на сезон — ниже, в узлах.</p></div>`;
  if(B)h+=`<div class="tech-row"><p class="small warn">Машина ${carGen82(car)} года — без новинки «${esc(B.g.n.replace(/[«»]/g,''))}» (${B.g.y}): в поворотах она отстаёт, и доводка этого не заменит.</p><button class="btn sm ${B.why?'':'primary'}" data-act="formRe82" ${B.why?'disabled':''}>Новая машина ${s.y} года · ${money(B.cost)}, ${B.mo} мес.</button>${B.why?`<p class="small warn">${esc(capFirst80(B.why))}.</p>`:''}</div>`;return h;}
{const a0=adviceList;const w=function(s){const L=a0.apply(this,arguments);try{if(s.mode!=='racer'&&(s.rdept||0)>=2&&formulaCar(s)){const A=formFitPreview82(s),B=formRePreview82(s);
      if(A&&!A.why)L.push({p:70,icon:'🏎',text:`Формульную машину не допустят: ${A.E.why}.`,btn:`Мотор под формулу · ${money(A.cost)}`,tab:'race',run:()=>{rdBegin(s,A.pj);return 'sec-formula';}});
      else if(B&&!B.why&&s.cash>B.cost*3)L.push({p:52,icon:'🏎',text:`${formulaName(s,B.F)} построена в ${carGen82(formulaCar(s))} году, у соперников — ${B.g.n}.`,btn:`Новая машина · ${money(B.cost)}`,tab:'race',run:()=>{rdBegin(s,B.pj);return 'sec-formula';}});L.sort((a,b)=>(b.p||0)-(a.p||0));}}catch(e){errQuiet(e);}return L;};w.orig=a0.orig||a0;adviceList=w;}
// старые партии: мотор считается переделанным, один раз — строкой
{const f0=migrate;migrate=function(x){const s=f0.apply(this,arguments);try{if(s&&s.formula&&!s.form82){let n='';for(const id in s.formula){const c=s.formula[id];if(c&&!c.L82){c.L82={all:1};const d=formulaAt(s.y)&&formulaAt(s.y).id===id?formulaDonor(s):null,E=d&&formEng82(s,d);if(E&&E.bad)n=`Мотор «${E.e.name}» (${lt82(E.L)}) в формульной машине переделан под формулу: ${lt82(E.lim)}.`;}}if(n&&s.log)s.log.push({t:mi(s),d:typeof dstr==='function'?dstr(s):undefined,text:'0.82: '+n,kind:'hist',c:'hist'});}if(s)s.form82=1;}catch(e){errQuiet(e);}return s;};}
