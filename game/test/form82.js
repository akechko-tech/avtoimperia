// 0.82 · экономика, ТЗ 82.6 (и 82.27 п. 4) — формульная машина по своему году: мощность, «против», объём мотора, поколения, пределы узлов.
//   node game/test/form82.js
global.__S=require('./saves.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const s=G=migrate(__S.read('lamborghini-1980-04'));s.pending=[];const F=formulaAt(1980),car=formulaCar(s),d=formulaDonor(s),st=()=>rkbStats80(s),rf=()=>{const r=rkbRef80(s.y,true);r.lap=rkbLap80(r);return r;};
  const a=st(),r=rf();CK(a.hp>=480&&a.hp<=522,'F-66 в 1980 году: '+Math.round(a.hp)+' л. с. (было 646)');CK(r.hp>=480&&r.hp<=520&&r.fx.car>=575&&r.fx.car<=600,'«против» — лучшие соперники: '+Math.round(r.hp)+' л. с., '+r.fx.car+' кг');
  CK(a.fx.eff<=0.98&&a.grip<=r.grip*1.05+1e-6&&a.brk<=r.brk*1.06+1e-6,'КПД '+Math.round(a.fx.eff*1000)/10+' %, сцепление '+a.grip.toFixed(2)+' против '+r.grip.toFixed(2)+', замедление '+a.brk.toFixed(2)+' против '+r.brk.toFixed(2));
  CK(a.lap>r.lap-1,'машина 1967 года не быстрее лучших машин 1980-го: круг '+a.lap.toFixed(1)+' против '+r.lap.toFixed(1));
  {const h=formulaCardHTML(s);CK(/лучшие соперники — 5\\d\\d/.test(h)&&!/заводской гоночный кузов — /.test(h)&&/эффект земли/.test(h)&&/data-act="formRe82"/.test(h)&&!/undefined|NaN/.test(h),'карточка: соперники года, предложение новой машины');}
  // объём мотора
  CK(car.L82&&car.L82.all&&car.eng83==='race'&&!formEngWhy82(s),'старая партия: на машине свой гоночный мотор по формуле');
  const rc=RACES.find(q=>q.y===1980&&formulaRace(q));car.L82=null;const GT=s.models.find(m=>m.name==='350 GT'),rd='road:'+parts(GT).e.id;   // 0.83 (83.39): объём спрашивают только у дорожного мотора
  CK(!formEngWhy82(s),'свой гоночный мотор — всегда по формуле');car.re83=0;car.eng83=rd;
  CK(/3,5 л/.test(formEngWhy82(s))&&!formulaOk(s,rc,d)&&formulaNeed(s,rc)&&/не допускают/.test(formulaNeedTxt(s,rc))&&!raceCarsFor(s,rc).length&&!raceCarsFor(s,rc).length,'мотор 3,5 л на Гран-при не допускают: '+formulaNeedTxt(s,rc));
  CK(!formulaOk(s,rc,formulaDonor(s)),'дорожный мотор 350 GT — не допускается: '+formEngWhy82(s));
  s.cash=1e9;s.rd.projs=[];const A=formFitPreview82(s);CK(A&&!A.why&&A.cost>0&&/data-act="formFit82"/.test(formulaCardHTML(s)),'проект «Мотор под формулу»: '+(A&&money(A.cost)));
  ACT.formFit82();const pj=rdActive(s).find(p=>p.u==='v82');CK(!!pj,'проект начат');if(pj){rkbDone80(s,pj);CK(formulaOk(s,rc,formulaDonor(s))&&!formEngWhy82(s),'после проекта машина допущена');}
  s.rd.projs=[];car.L82=null;const S0=rkbSupList80(s,'e',s.y);if(S0.length){car.buy={e:{n:S0[0].n,q:1,y:s.y,lv:0}};CK(!formEngWhy82(s),'с покупным мотором на сезон — допущена');car.buy=null;}car.L82={all:1};car.re83=1;car.eng83='race';
  // поколение
  {const lap0=st().lap,B=formRePreview82(s);CK(B&&B.g.y===1977&&!B.why,'новая машина поколения «эффект земли»: '+money(B.cost));ACT.formRe82();const p=rdActive(s).find(q=>q.re82);CK(!!p,'проект новой машины начат');if(p){s.rd.projs=[];formDone(s,p);const c=formulaCar(s);CK(c.g82===1980&&c.u.e===6&&c.u.c===3&&c.u.b===0&&c.w===45&&!newGen82(s,F,c)&&st().grip>a.grip*1.03,'построена: мотор перешёл, рама — наполовину, кузов новый, победы на счету; сцепление '+a.grip.toFixed(2)+' → '+st().grip.toFixed(2));}}
  // пределы на доработку говорят почему
  {const c=formulaCar(s);c.u.w=2;const P=rkbPreview80(s,'w');CK(P&&(!P.why||/потолок (шин|тормозов|передачи)|бюро/.test(P.why)),'шины: '+(P&&P.why||'доработка доступна'));}
  // прежние годы: до 1961 года потолка нет
  CK(minKg82(1974)===575&&minKg82(1967)===500&&minKg82(1996)===595&&engL82(byId(ENGINES,'e34'))===3.5&&engL82(byId(ENGINES,'e55'))===6.1,'таблицы: вес по правилам, литры моторов');
  // сценарий Форда: мотор 4,2–4,7 л в формуле 1,5 литра — новая машина строится сразу с мотором под формулу
  {const q=G=migrate(__S.read('ford-gt40-1966-05'));CK(!!formulaCar(q)&&!formEngWhy82(q)&&rkbStats80(q).hp<=raceHpCap(3,1966)*1.03,'«Форд Мотор F-66», 1966: '+Math.round(rkbStats80(q).hp)+' л. с. при лучших '+Math.round(raceHpCap(3,1966)));}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);if(bad)process.exitCode=1;
}`);
