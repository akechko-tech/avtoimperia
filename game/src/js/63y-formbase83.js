/* ===== 0.83 · экономика и гонки, ТЗ 83.39: СВОЯ ОСНОВА ФОРМУЛЬНОЙ МАШИНЫ =====
   Автор: «Откуда эти вариации формульной машины? Она одна и та же, или?» Машина была одна, а кнопки «Мотор и узлы — с модели» брали основу с серийных моделей:
   почти одинаковые числа, второй такой же вопрос в заявке, дорожный мотор весом 320 кг вместо 168 у Cosworth DFV.
   Стало:
   1. Основа — своя: рама, коробка, тормоза, шины и кузов гоночные, уровня года (лучшие детали года — как у соперников); с моделями не связаны. Уровни узлов — как были.
   2. Выбирают только мотор: свой гоночный под формулу; свой дорожный, переделанный под объём (тяжелее и слабее — запасной путь); покупной на сезон.
   3. На кнопке — мощность, вес машины, надёжность, расчётный круг; лучший помечен. Один выбор на карточку, заявку, заезд и расчёт.
   4. Вес гоночного мотора — по формуле и году (FB_KG83): 3 литра — 168–185 кг.
   5. Герой «Форд», осень 1965-го — 1966-й: оплатить мотор Cosworth (£100 000). Да — DFV свой (на машинах с июня 1967 года, продажи командам с 1968-го); нет — достаётся другому заказчику или не появляется.
   6. То же — у машин «Инди» и Макао.
   Оценка игры: надёжность гоночного мотора (0,86 и рост с уровнями, не выше 0,97), мощность до 1961 года (0,8–0,9 лучшего мотора года), доля «Форда» от продаж DFV.
   Вес: Mercedes W25 и Auto Union (около 200–250 кг), Alfa 158 (около 165), Climax FWMV (около 130), DFV (168), моторы V10 1990-х (120–100) — по памяти, сверить. */
const FB_KG83=[[1934,230],[1938,245],[1947,165],[1954,165],[1961,130],[1965,130],[1966,185],[1968,168],[1983,165],[1989,150],[1995,120],[1999,105]];
function fbKg83(y){return Math.round(tabAt(Object.fromEntries(FB_KG83),y));}
let FB_OFF83=0;   // 1 — прежний расчёт от модели-донора (перевод старых партий и проверки)
function fbCar83(s,y){if(!s||!s.formula)return null;y=y||s.y;return formulaCar(s,y)||(typeof indyCar81==='function'&&indyCar81(s,y))||(typeof macCar81==='function'&&macCar81(s,y))||null;}
// модель, от имени которой машина стоит в заявке: цвет и счёт опыта; на скорость не влияет. Моделей нет вовсе — скрытая запись, живёт до следующего хода
function fbHidden83(s){return Object.assign({},aiCarMd(s.y,''),{ai:0,id:'fb83',fbm83:1,name:s.company,status:'fb83',paint:'#8a1f1a',made:0,totalSold:0,stock:0,price:0,plan:0,eq:[]});}
function fbCarrier83(s,y){const c=fbCar83(s,y),L=formulaDonors(s),p=c&&c.base!=null&&L.find(m=>m.id===c.base);if(p)return p;if(L.length)return L[0];
  const A=s.models.filter(m=>m.status!=='fb83'&&m.b&&!isMoto(m)&&!isTruck(m)&&!(typeof milOnly==='function'&&milOnly(m)));return A[A.length-1]||s.models.find(m=>m.id==='fb83')||(FB_HID83&&FB_HID83.co===s.company?FB_HID83.m:(FB_HID83={co:s.company,m:fbHidden83(s)}).m);}
let FB_HID83=null;
function fbPurge83(s){if(s&&s.models)for(let i=s.models.length-1;i>=0;i--)if(s.models[i]&&s.models[i].status==='fb83')s.models.splice(i,1);}
{const f0=formulaDonor;formulaDonor=function(s,y){return FB_OFF83?f0.apply(this,arguments):fbCarrier83(s,y);};}
/* ---------- моторы ---------- */
// дорожные моторы своих моделей: одинаковые — одной строкой; от модели берутся и доработки
function fbRoads83(s,y){const M=new Map();formulaDonors(s).forEach(m=>{const e=parts(m).e;if(!M.has(e.id))M.set(e.id,{k:'road:'+e.id,e,m,names:[]});const X=M.get(e.id);X.names.push(m.name);if(engineHp(e,m)*(1+(m.rp||0))>engineHp(e,X.m)*(1+(X.m.rp||0)))X.m=m;});return [...M.values()];}
function fbRoadOf83(s,k){return /^road:/.test(k||'')?fbRoads83(s).find(r=>r.k===k)||null:null;}
function dfvOwn83(s,y,m){const D=s&&s.dfv83,F=formulaAt(y||s.y);return !!(D&&D.own&&F&&(F.id==='f66'||F.id==='f83')&&((y||s.y)*12+(m??(y&&y!==s.y?0:s.m))>=1967*12+5));}
// какой мотор стоит: свой DFV, гоночный или дорожный (покупной на сезон — car.buy.e — главнее, как и раньше)
function fbPick83(s,car,y){const k=car&&car.eng83;if(k==='dfv'&&dfvOwn83(s,y))return 'dfv';if(k&&k!=='dfv'&&(k!=='race'?fbRoadOf83(s,k):fbHas83(car)))return k;if(!car)return '';if(fbHas83(car))return 'race';if(dfvOwn83(s,y))return 'dfv';
  const L=fbRoads83(s,y);return L.length?L.map(r=>[r,engineHp(r.e,r.m)]).sort((a,b)=>b[1]-a[1])[0][0].k:'race';}
function fbHas83(car){return !!car&&car.re83!==0;}   // свой гоночный мотор есть (0 — построена с дорожным)
function fbLvl83(car){const u=car&&rkbU80(car)||{};return {hp:1+RKB_FX80.eHp*(u.e||0)+RKB_FX80.fHp*(u.f||0),e:u.e||0,r:(u.g||0)+(u.c||0)+(u.k||0)};}
function fbRefHp83(y){return y>=1961?raceHpCap(3,y):rkbRef80(y).hp;}
// мощность, вес и надёжность мотора машины
function fbEng83(s,car,y){const L=fbLvl83(car),b=car&&rkbBought80(car,'e',y),ref=fbRefHp83(y),cap=y>=1961?clamp(.9+(L.hp-1)*.5,.9,1.02):Math.min(1.06,(y<1954?.8:.88)*L.hp),kg=fbKg83(y),rr=.006*L.r;
  if(b)return {k:'buy',hp:ref*b.q,kg,rel:Math.min(.97,.9+rr),n:b.who};
  const k=fbPick83(s,car,y);if(k==='dfv')return {k,hp:ref*(y<1983?1:.8),kg,rel:Math.min(.97,.92+rr),n:'Cosworth DFV, свой'};
  const R=fbRoadOf83(s,k);if(R){const E=fbRoadEng83(s,R,y),lim=E&&E.bad?Math.pow(E.k,.6):1,h=engineHp(R.e,R.m)*1.4*(1+Math.min(RP_MAX,R.m.rp||0))*L.hp*lim;
    return {k,R,hp:Math.min(h,ref*cap)*.94,kg:Math.round((R.e.kg||0)*.95),rel:null,n:R.e.name};}
  return {k:'race',hp:ref*cap,kg,rel:Math.min(.97,.86+.012*L.e+rr),n:'Свой гоночный'};}
/* ---------- расчёт машины: одна точка для карточки, заявки, заезда и расчёта ---------- */
function fbOn83(md,prep,y){return !FB_OFF83&&prep===3&&md&&!md.fbB83&&!md.ai&&!md.ref&&typeof G!=='undefined'&&G&&G.mode!=='racer'&&!isMoto(md)&&!isTruck(md)&&!!fbCar83(G,y||G.y);}
function fbMd83(s,md,y,E){const a=aiCarMd(y,'');return {id:md.id,t:'t0',e:E.R?E.R.e.id:a.e,g:a.g,c:a.c,k:a.k,b:'b1',w:a.w,paint:md.paint,name:md.name,made:0,fbB83:E};}
{const f0=rkbK80;rkbK80=function(md,y){const E=md&&md.fbB83;let o=f0.apply(this,arguments);if(!E)return o;if(!o)o={hp:1,bKg:1,cd:1,gKg:1,eff:1,cKg:1,grip:1,brk:1,minKg:0};if(CEIL82_RAW)return o;
  const car=fbCar83(G,y),k=car&&car.k83;o.hpAbs=E.hp*(k&&k.hp||1);o.eKgAbs=E.kg;if(k&&k.grip)o.grip*=k.grip;if(k&&k.grip&&o.capG82)o.capG82*=k.grip;return o;};}
{const f0=carBase;carBase=function(md,prep,y){if(!fbOn83(md,prep,y))return f0.apply(this,arguments);y=y||G.y;const car=fbCar83(G,y),E=fbEng83(G,car,y),R=f0.call(this,fbMd83(G,md,y,E),3,y);
  R.rel=E.rel!=null?E.rel:clamp(R.rel*.98,.3,.97);R.fb83=E;return R;};}
/* ---------- объём: спрашивают только у дорожного мотора ---------- */
function fbRoadEng83(s,R,y){const F=formulaAt(y||s.y),L82=F&&FORM_L82[F.id];if(!L82||!R)return null;const e=R.e,L=engL82(e),b=engBoost82(e),lim=b&&L82[1]>0?L82[1]:L82[0],bad=L>lim+0.05||(b&&!(L82[1]>0));
  return {F,e,L,b,lim,bad,k:Math.min(1,lim/Math.max(.1,L)),why:bad?`мотор «${e.name}» — ${lt82(L)}${b?' с наддувом':''}, а формула — ${F.d}`:''};}
{const f0=formEng82;formEng82=function(s,md,y){if(FB_OFF83)return f0.apply(this,arguments);const car=formulaCar(s,y||s.y);if(!car||rkbBought80(car,'e',y||s.y))return null;const R=fbRoadOf83(s,fbPick83(s,car,y||s.y));return R?fbRoadEng83(s,R,y):null;};}
/* ---------- заявка: машина одна, модели выбирать не нужно ---------- */
function fbRace83(s,rc){if(!s||!rc||s.mode==='racer')return false;if(formulaRace(rc))return !!formulaCar(s,rc.y);try{const P=ser81(rc);return !!(P&&P.k==='formula'&&ser81Car(s,rc));}catch(e){errQuiet(e);return false;}}
{const f0=raceCarsFor;raceCarsFor=function(s,rc){if(FB_OFF83||!fbRace83(s,rc)||(s.rdept||0)<1)return f0.apply(this,arguments);const c=fbCarrier83(s,rc.y);let L;
  if(c.status==='prod')L=f0.apply(this,arguments);else{const t=Object.assign({},c,{status:'prod',b:c.b||'b1'});s.models.push(t);try{L=f0.apply(this,arguments).map(m=>m===t?c:m);}finally{const i=s.models.lastIndexOf(t);if(i>=0)s.models.splice(i,1);}}
  const car=L.some(m=>!isMoto(m));if(car&&!s.models.includes(c))s.models.push(c);return car?[c,...L.filter(m=>isMoto(m))]:L;};}
{const f0=step;step=function(){try{if(G&&!R)fbPurge83(G);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
/* ---------- проект «Гоночный мотор» и постройка с дорожным ---------- */
function fbRacePrev83(s){const F=formulaAt(s.y),car=formulaCar(s);if(!F||!car||fbHas83(car))return null;const pj={kind:'formup',id:'formup-'+F.id+'-v83',ck:'c',cat:'Формульная машина',name:`${formulaName(s,F)}: свой гоночный мотор`,need:9,yrs:0,pc:3000*cpi(s),f:F.id,u:'v83'},cost=Math.max(100,Math.round(rkbBase80(s)*.3/50)*50);pj.cost82=cost;
  let why='';if(rkbBusy80(s,'v83'))why='КБ уже строит мотор';else if(rdActive(s).length>=rdSlots(s))why='бюро занято — освободите место для проекта';else if(noPay(s,cost))why='не хватает '+money(cost-s.cash);return {F,pj,cost,mo:Math.max(1,Math.ceil(pj.need/Math.max(0.1,rdPoints(s)))),why};}
{const f0=formUpCost;formUpCost=function(pj){return pj&&pj.u==='v83'?pj.cost82:f0.apply(this,arguments);};}
{const f0=rkbDone80;rkbDone80=function(s,pj){if(!pj||pj.u!=='v83')return f0.apply(this,arguments);const car=s.formula&&s.formula[pj.f],F=FORMULAS.find(x=>x.id===pj.f);if(!car||!F)return;car.re83=1;car.eng83='race';car.L82={all:1};addLog(`Формульная машина ${formulaName(s,F)}: свой гоночный мотор готов — ${fbKg83(s.y)} кг.`,'good');pendingToasts.push('🏎 Гоночный мотор готов');};}
const FB_CHEAP83=.65;
// та же машина с дорожным мотором: дешевле и быстрее построить, но тяжелее и слабее
function formPrevRoad83(s,id){const P=formPreview(s,id);if(!P||!FORMULAS.some(f=>f.id===id))return null;const L=fbRoads83(s);if(!L.length)return null;const pj=Object.assign({},P.pj,{need:Math.round(P.pj.need*.7),road83:1}),cost=Math.round(P.cost*FB_CHEAP83/50)*50;pj.cost82=cost;let why=P.why;if(/^не хватает/.test(why))why=noPay(s,cost)?'не хватает '+money(cost-s.cash):'';return {F:P.F,pj,cost,mo:Math.max(1,Math.ceil(pj.need/Math.max(0.1,rdPoints(s)))),why};}
function formStartRoad83(s,id){const P=formPrevRoad83(s,id);if(!P||P.why||formBusy(s,id)||(s.formula&&s.formula[id]))return false;return rdBegin(s,P.pj);}
{const f0=formDone;formDone=function(s,pj){const old=pj&&s.formula&&s.formula[pj.f],r=f0.apply(this,arguments);try{const car=s.formula&&s.formula[pj.f];if(car){if(pj.re82&&old){car.re83=old.re83;car.eng83=old.eng83;}
      else if(pj.road83&&fbRoads83(s).length){car.re83=0;car.eng83='';car.eng83=fbPick83(s,car,s.y);const R=fbRoadOf83(s,car.eng83);car.L82={id:R?engRoot82(R.e).id:''};addLog(`На машине — дорожный мотор «${R?R.e.name:''}», переделанный под формулу. Свой гоночный — отдельный проект КБ.`);}
      else{car.re83=1;car.eng83='race';car.L82={all:1};}}}catch(e){errQuiet(e);}return r;};}
// проект «машина с дорожным мотором» — тоже по своей цене (rdCost берёт cost82 у form)
/* ---------- варианты мотора с числами ---------- */
function fbTry83(s,fn){const car=formulaCar(s),w={e:car.eng83,b:car.buy,r:car.re83};try{fn(car);return rkbStats80(s);}finally{car.eng83=w.e;car.buy=w.b;car.re83=w.r;}}
function fbOpts83(s){const car=formulaCar(s),y=s.y;if(!car)return [];const Y=rkbSeason80(s),nb=c=>{c.buy=Object.assign({},c.buy);delete c.buy.e;},cur=rkbBought80(car,'e',y)?'buy':fbPick83(s,car,y),O=[];
  O.push({k:'race',n:`Свой гоночный${FORM_L82[formulaAt(y).id]?', '+lt82(FORM_L82[formulaAt(y).id][0]):''}`,have:fbHas83(car),st:fbTry83(s,c=>{nb(c);c.re83=1;c.eng83='race';})});
  if(dfvOwn83(s,y))O.push({k:'dfv',n:'Cosworth DFV — свой',have:true,st:fbTry83(s,c=>{nb(c);c.eng83='dfv';})});
  const F=formulaAt(Y);if(F&&s.formula[F.id]===car)rkbSupList80(s,'e',Y).forEach((X,i)=>O.push({k:'sup',i,n:X.n,price:rkbSupPrice80(s,X,Y),who:X.n,have:false,st:fbTry83(s,c=>{c.buy=Object.assign({},c.buy,{e:{who:X.n,y,q:X.q,price:0}});})}));
  const R=fbRoads83(s,y).map(r=>({k:r.k,n:r.e.name,sub:r.names.slice(0,2).join(', ')+(r.names.length>2?' и ещё '+(r.names.length-2):''),have:true,road:1,bad:!!(fbRoadEng83(s,r,y)||{}).bad&&!(car.L82===undefined||car.L82&&(car.L82.all||car.L82.id===engRoot82(r.e).id)),st:fbTry83(s,c=>{nb(c);c.eng83=r.k;})})).sort((a,b)=>a.st.lap-b.st.lap);
  O.push(...R.filter((r,i)=>i<3||r.k===cur));O.forEach(o=>{o.on=cur==='buy'?o.k==='sup'&&car.buy&&car.buy.e&&car.buy.e.who===o.who:o.k===cur;});
  const best=O.reduce((a,o)=>!a||o.st.lap<a.st.lap-.02?o:a,null);if(best)best.best=1;return O;}
function fbPick83Set(s,k){const car=formulaCar(s);if(!car)return false;const O=fbOpts83(s).find(o=>o.k===k);if(!O||!O.have)return false;car.eng83=k;return true;}
function fbEngHTML83(s){const car=formulaCar(s);if(!car)return '';const O=fbOpts83(s),bought=rkbBought80(car,'e',s.y),P=fbRacePrev83(s),B=rkbBusy80(s,'v83');
  return `<div class="label" style="margin-top:10px">Мотор</div><div class="chips fb83">${O.map(o=>{const st=o.st,num=`${Math.round(st.hp)} л. с. · машина ${fmtN(Math.round(st.fx.car))} кг · надёжность ${Math.round(st.rel*100)} % · круг ${rkbLapTxt80(st.lap)}`,tag=o.best?' <b class="good">лучший</b>':'';
      if(o.k==='sup')return `<button class="chip ${o.on?'on':''}" data-act="rkbBuy80" data-k="e" data-v="${o.i}" ${o.on||noPay(s,o.price)?'disabled':''}>${esc(o.n)}${tag}<small>${num}<br>${o.on?'куплен на сезон':'на сезон '+rkbSeason80(s)+' — '+money(o.price)}</small></button>`;
      const need=o.k==='race'&&!o.have;return `<button class="chip ${o.on?'on':''}" data-act="${need?'fbBuild83':'fbEng83'}" data-k="${o.k}" ${bought||need&&(B||!P||P.why)?'disabled':''}>${esc(o.n)}${tag}<small>${num}${o.road?`<br>дорожный — ${esc(o.sub)}${o.bad?' · нужно уменьшить объём':''}`:need?`<br>${B?'КБ строит мотор':P?`построить — ${money(P.cost)}, ${P.mo} мес.${P.why?' · '+esc(P.why):''}`:''}`:''}</small></button>`;}).join('')}</div>
    ${bought?`<div class="row"><p class="small" style="flex:1">Сезон ${s.y} — на покупном моторе: <b>${esc(bought.who)}</b>.</p><button class="btn sm" data-act="rkbBuyOff80" data-k="e">Вернуть свой</button></div>`:''}
    <p class="small muted" style="margin-top:4px">Рама, коробка, тормоза, шины и кузов — свои, гоночные: с серийными моделями машина не связана. Этот же мотор — в заявке и в заезде.</p>`;}
Object.assign(ACT,{fbEng83:d=>{const s=G;if(!fbPick83Set(s,d.k))toast('Этот мотор сейчас поставить нельзя');else save();rerender();},
  fbBuild83:()=>{const s=G,P=fbRacePrev83(s);if(!P||P.why||!rdBegin(s,P.pj))toast(P&&P.why?capFirst80(P.why):'Проект начать нельзя');else save();rerender();flushToasts();},
  formRoad83:d=>{const s=G;if(!formStartRoad83(s,d.k))toast('Проект начать нельзя');else save();rerender();flushToasts();}});
// поставщики: моторы — в общем списке, отдельно остаётся коробка; своему DFV поставщик не нужен
{const f0=rkbSupList80;rkbSupList80=function(s,k,y){let L=f0.apply(this,arguments);const D=s&&s.dfv83;if(k==='e'&&D){if(D.own)L=L.filter(x=>!/DFV/.test(x.n));else if(D.none)L=L.filter(x=>!/DFV|DFY/.test(x.n));else if(D.who)L=L.map(x=>/DFV|DFY/.test(x.n)?Object.assign({},x,{n:x.n.replace('Ford ','')}):x);}return L;};}
{const f0=rkbBuyHTML80;rkbBuyHTML80=function(){let h=f0.apply(this,arguments);const a=h.indexOf('<div class="label" style="margin-top:8px">Мотор поставщика'),b=h.indexOf('<div class="label" style="margin-top:8px">Коробка поставщика');if(a>=0)h=b>a?h.slice(0,a)+h.slice(b):'';
  return h.replace('Купить узел у поставщика','Купить коробку у поставщика').replace(/Мотор или коробка гоночной марки — на сезон: узел сразу/,'Коробка гоночной марки — на сезон: узел сразу');};}
/* ---------- карточка ---------- */
{const f0=formulaCardHTML;formulaCardHTML=function(s){let h=f0.apply(this,arguments);try{if(!h)return h;const car=formulaCar(s),F=formulaAt(s.y);
    if(car&&F){const a=h.indexOf('<div class="label" style="margin-top:10px">Мотор и узлы — с модели</div>'),e='</div>',b=a<0?-1:h.indexOf('</p>',h.indexOf('<p class="small muted" style="margin-top:4px">',a));
      if(a>=0&&b>0)h=h.slice(0,a)+fbEngHTML83(s)+h.slice(b+4);void e;
      h=h.replace(`<h3 style="margin-top:8px">${esc(formulaName(s,F))}</h3>`,`<h3 style="margin-top:8px">${esc(formulaName(s,F))} · машина ${carGen82(car)} года</h3>`)
        .replace(/Узлы — свои, гоночные: уровень принадлежит машине\. Ступень 0 — мотор и узлы серийной модели-основы\./,'Узлы — свои, гоночные: уровень принадлежит машине. Ступень 0 — техника года.');}
    // постройка с дорожным мотором — второй кнопкой
    h=h.replace(/<button class="btn sm [^"]*" data-act="formStart" data-k="(f\d\d)"[^>]*>[^<]*<\/button>/g,(t,id)=>{const P=formPrevRoad83(s,id);return P?`<span class="btns" style="justify-content:flex-end">${t.replace('Построить ·','С гоночным мотором ·')}<button class="btn sm" data-act="formRoad83" data-k="${id}" ${P.why?'disabled':''}>С дорожным мотором · ${money(P.cost)}</button></span>`:t;});
  }catch(e){errQuiet(e);}return h;};}
/* ---------- герой «Форд» и Cosworth DFV ---------- */
// 1965: Кит Дакворт и Колин Чепмен получили у «Форда» £100 000: £75 000 — на трёхлитровый DFV, £25 000 — на мотор «Формулы-2» (Википедия, Cosworth DFV). Первая гонка — Зандворт, 4 июня 1967 года: победа Кларка на Lotus 49.
const DFV_GBP83=100000,DFV_TEAMS83={1968:3,1969:5,1970:6,1971:7,1972:7,1973:8,1974:10,1975:10,1976:10,1977:10,1978:11,1979:11,1980:11,1981:11,1982:10,1983:7,1984:2,1985:1};   // команд на DFV — оценка по заявкам сезонов, сверить
function dfvCost83(s){return Math.round(DFV_GBP83*2.8*cpi(s)/tabAt(CPI,1966)/1000)*1000;}
function dfvHero83(s){return !!(s&&s.mode!=='racer'&&s.pioneer==='ford'&&!(s.over));}
function dfvTick83(s){if(!dfvHero83(s))return;const t=s.y*12+s.m,D=s.dfv83;
  if(!D&&s.dfvAsk83&&t>=1967*12){dfvAnswer83(s,false);return;}
  if(!D&&!s.dfvAsk83&&t>=1965*12+9&&t<1967*12){const c=dfvCost83(s);if(noPay(s,c))return;s.dfvAsk83=mi(s);
    pushEvent({own:1,loud:1,kicker:'Гонки',title:'Cosworth просит £100 000 на гоночный мотор',deck:`${money(c)} — и трёхлитровый V8 для «Формулы-1» будет носить имя «${s.company}»`,
      text:`С 1966 года в «Формуле-1» — моторы в 3 литра, и у Lotus мотора нет: Coventry Climax уходит из гонок. Колин Чепмен привёл к вам Кита Дакворта из Cosworth. Он готов построить V8 за £100 000: £75 000 — на трёхлитровый, £25 000 — на мотор «Формулы-2».\nЧто даёт: с июня 1967 года мотор — ваш, 168 кг и на уровне лучших; первый сезон на нём ездит Lotus, с 1968 года его покупают и другие команды — это деньги каждый год и ваше имя на моторе победителей.\nОткажетесь — заплатит кто-то другой, или мотора не будет вовсе.`,choices:[[`Оплатить · ${money(c)}`,'dfv83:ok'],['Отказать','dfv83:no']]},true);return;}
  if(D&&D.own&&!D.first&&t>=1967*12+5){D.first=1;addLog(`Мотор Cosworth DFV «${s.company}» выиграл первую же гонку: Зандворт, июнь 1967 года, Джим Кларк на Lotus.`,'good');s.rep=Math.min(100,(s.rep||0)+1);}
  if(D&&D.own&&s.m===0&&DFV_TEAMS83[s.y]&&D.paid!==s.y){D.paid=s.y;const n=DFV_TEAMS83[s.y],v=Math.round(n*rkbEngPrice80(s,s.y)*.2/100)*100;s.cash+=v;D.sum=(D.sum||0)+v;s.rep=Math.min(100,(s.rep||0)+.3);
    addLog(`Моторы DFV «${s.company}» на сезон ${s.y} купили ${n} ${plural(n,'команда','команды','команд')} «Формулы-1»: ваша доля — ${money(v)}.`,'good');}}
function dfvAnswer83(s,ok){if(s.dfv83)return;const c=dfvCost83(s);if(ok&&!noPay(s,c)){s.cash-=c;try{rbudAdd(s,c,0);}catch(e){errQuiet(e);}s.dfv83={own:1,t:mi(s),cost:c};addLog(`«${s.company}» оплатил мотор Cosworth DFV: ${money(c)}. На машинах — с июня 1967 года.`,'good');}
  else{s.dfv83=Math.random()<.5?{who:'другой заказчик'}:{none:1};addLog(s.dfv83.none?'Cosworth не нашёл денег на трёхлитровый мотор: DFV не будет.':'Cosworth нашёл другого заказчика: мотор DFV выйдет без имени «'+s.company+'».','');}}
{const f0=resolve;resolve=function(key){const m=typeof key==='string'&&/^dfv83:(ok|no)$/.exec(key);if(!m)return f0.apply(this,arguments);const s=G,i=(s.pending||[]).findIndex(e=>(e.choices||[]).some(c=>c[1]===key));if(i>=0)s.pending.splice(i,1);dfvAnswer83(s,m[1]==='ok');save();render();flushToasts();};}
{const f0=showcaseMonth;showcaseMonth=function(s){const r=f0.apply(this,arguments);try{dfvTick83(s);}catch(e){errQuiet(e);}return r;};}
/* ---------- старые партии: не хуже, чем были ---------- */
function fbMigrate83(s){if(!s||!s.formula||s.fb83)return;s.fb83=1;const w=G;G=s;try{
    if(dfvHero83(s)&&!s.dfv83&&s.y*12+s.m>=1967*12)s.dfv83={own:1,hist:1,first:1,paid:s.y};
    const F=formulaAt(s.y);for(const id in s.formula){const c=s.formula[id];if(!c||c.eng83!=null)continue;let old=null,d=null;const now=F&&F.id===id;
      if(now){FB_OFF83=1;try{d=formulaDonor(s);if(d){old=carStats(d,3,s.y);old.lap=rkbLap80(old);}}finally{FB_OFF83=0;}}
      if(c.L82&&c.L82.id){c.re83=0;c.eng83=d?'road:'+parts(d).e.id:'';}else{c.re83=1;c.eng83='race';}
      if(old&&formulaDonors(s).length){let n=rkbStats80(s);if(!n)continue;if(n.hp<old.hp-.5)c.k83={hp:Math.min(1.25,old.hp/n.hp)};n=rkbStats80(s);
        for(let i=0;i<20&&n.lap>old.lap+.03;i++){c.k83=c.k83||{hp:1};c.k83.grip=(c.k83.grip||1)+.005;n=rkbStats80(s);}}}
  }catch(e){errQuiet(e);}finally{G=w;FB_OFF83=0;}}
{const f0=migrate;migrate=function(){const s=f0.apply(this,arguments);try{fbPurge83(s);fbMigrate83(s);}catch(e){errQuiet(e);}return s;};}
