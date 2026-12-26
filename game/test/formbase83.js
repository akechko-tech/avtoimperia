// 0.83, ТЗ 83.39: своя основа формульной машины и выбор мотора. node game/test/formbase83.js
global.__S=require('./saves.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const load=n=>{const s=G=migrate(__S.read(n));s.pending=[];s.cash=1e10;if(s.rd)s.rd.projs=[];return s;},was=s=>{FB_OFF83=1;try{const d=formulaDonor(s),st=carStats(d,3,s.y);st.lap=rkbLap80(st);return st;}finally{FB_OFF83=0;}};
  // партия автора, январь–март 1970
  {const s=load('ford-1970-03'),car=formulaCar(s),O=fbOpts83(s),h=formulaCardHTML(s),e=O.filter(o=>o.road).map(o=>o.k);
    CK(new Set(e).size===e.length&&new Set(O.map(o=>o.n)).size===O.length,'в списке нет двух строк с одним мотором: '+O.map(o=>o.n).join(' | '));
    CK(!/с модели/.test(h)&&/data-act="fbEng83"/.test(h)&&/F-66 · машина 1968 года/.test(h)&&(h.match(/>лучший</g)||[]).length===1&&!/undefined|NaN/.test(h),'карточка: выбор мотора, год машины, один «лучший»');
    CK(O.every(o=>/л\\. с\\. · машина .* · надёжность .* · круг/.test(fbEngHTML83(s))),'на кнопке — мощность, вес, надёжность, круг');
    CK(O.some(o=>o.k==='dfv')&&!O.some(o=>o.k==='sup'&&/DFV/.test(o.n))&&!rkbSupList80(s,'e',1970).some(x=>/DFV/.test(x.n)),'DFV у «Форда» свой, у поставщика его не предлагают');
    // одни числа везде
    const rc=RACES.find(q=>q.y===1970&&formulaRace(q)&&q.m>=s.m),L=raceCarsFor(s,rc),a=rkbStats80(s),b=carStats(L[0],3,rc.y);CK(L.length===1&&a.hp===b.hp&&a.kg===b.kg&&a.vmax===b.vmax,'карточка и заявка — одни числа: '+Math.round(b.hp)+' л. с.');
    CK(s.models.filter(m=>!isMoto(m)&&!isTruck(m)).every(m=>carStats(m,3,1970).hp===a.hp),'от модели в заявке скорость не зависит');
    CK(fbPick83Set(s,O.find(o=>o.road).k)&&rkbStats80(s).hp<a.hp&&rkbStats80(s).fx.eKg>a.fx.eKg&&carStats(L[0],3,1970).hp===rkbStats80(s).hp,'дорожный мотор тяжелее и слабее, и он же в заявке');fbPick83Set(s,'race');
    // модели сняты с производства — машина едет
    s.models.forEach(m=>{m.status='off';});const L2=raceCarsFor(s,rc);CK(L2.length===1&&formulaOk(s,rc,L2[0])&&!formulaNeed(s,rc)&&carStats(L2[0],3,1970).hp===a.hp&&s.models.every(m=>m.status==='off'),'все модели сняты — машина по-прежнему едет');
    s.models=[];const L3=raceCarsFor(s,rc);CK(L3.length===1&&s.models.length===1&&carStats(L3[0],3,1970).hp===a.hp,'моделей нет вовсе — едет');fbPurge83(s);CK(!s.models.length,'скрытая запись убирается');CK(/Свой гоночный/.test(formulaCardHTML(s)),'карточка открывается и без моделей');}
  // вес мотора и старые партии
  for(let y=1966;y<=1982;y++)CK(fbKg83(y)>=150&&fbKg83(y)<=200,'трёхлитровый мотор '+y+' года — '+fbKg83(y)+' кг');
  for(const n of ['ford-1957-06','ford-gt40-1966-05','ford-1970-03','lamborghini-1968-05','lamborghini-1980-04','toyoda-1961-06','honda-1971-04']){const s=load(n);if(!formulaCar(s))continue;const o=was(s),a=rkbStats80(s);CK(a.hp>=o.hp-1&&a.fx.car<=o.fx.car+1&&a.lap<=o.lap+.05,n+': не хуже, чем было: '+Math.round(o.hp)+' → '+Math.round(a.hp)+' л. с., '+Math.round(o.fx.car)+' → '+Math.round(a.fx.car)+' кг, круг '+o.lap.toFixed(1)+' → '+a.lap.toFixed(1));
    const t=JSON.stringify(s.formula);const s2=migrate(JSON.parse(JSON.stringify(s)));CK(JSON.stringify(s2.formula)===t,n+': повторная загрузка ничего не меняет');}
  // постройка: с гоночным и с дорожным мотором
  {const s=load('toyoda-1961-06');delete s.formula.f61;s.rdept=4;const A=formPreview(s,'f61'),B=formPrevRoad83(s,'f61'),h=formulaCardHTML(s);CK(A&&B&&B.cost<A.cost&&B.cost>A.cost*.5&&/data-act="formRoad83"/.test(h)&&/С гоночным мотором/.test(h),'две постройки: '+money(A.cost)+' и '+money(B.cost));
    if(B&&!B.why){CK(formStartRoad83(s,'f61'),'проект начат');const pj=rdActive(s).find(p=>p.kind==='form');CK(pj&&rdCost(pj,s)===B.cost,'цена проекта — своя');s.rd.projs=[];formDone(s,pj);s.pending=[];const c=formulaCar(s),a=rkbStats80(s);CK(c.re83===0&&/^road:/.test(c.eng83)&&!formEngWhy82(s),'на машине дорожный мотор, допускают');
      const P=fbRacePrev83(s);CK(P&&P.cost>0&&/data-act="fbBuild83"/.test(formulaCardHTML(s)),'гоночный мотор — отдельным проектом: '+money(P.cost));rkbDone80(s,P.pj);CK(c.eng83==='race'&&rkbStats80(s).hp>a.hp,'построен: '+Math.round(a.hp)+' → '+Math.round(rkbStats80(s).hp)+' л. с.');}else CK(false,'постройка недоступна: '+(B&&B.why));}
  // покупной мотор
  {const s=load('lamborghini-1980-04'),i=rkbSupList80(s,'e').findIndex(x=>/DFV/.test(x.n));CK(i>=0&&rkbBuy80(s,'e',i)&&/на покупном моторе/.test(formulaCardHTML(s))&&rkbStats80(s).fx.eKg===fbKg83(1980),'DFV куплен на сезон');CK(fbOpts83(s).filter(o=>o.on).length===1,'в списке отмечен один мотор');}
  // Форд и Cosworth
  {const s=load('ford-gt40-1966-05');const DV=e=>(e.choices||[]).some(c=>c[1]==='dfv83:ok');dfvTick83(s);const ev=s.pending.find(DV);CK(ev&&/£100 000/.test(ev.title),'предложение Cosworth: '+(ev&&ev.deck));const c=s.cash,p=dfvCost83(s);resolve('dfv83:ok');CK(s.dfv83&&s.dfv83.own&&s.cash===c-p&&!s.pending.some(DV),'оплачен: '+money(p));dfvTick83(s);CK(!s.pending.some(DV),'второй раз не предлагают');
    CK(!dfvOwn83(s)&&!rkbSupList80(s,'e',1968).some(x=>/DFV/.test(x.n)),'до июня 1967 года мотора нет, у поставщика — тоже');s.y=1967;s.m=5;dfvTick83(s);CK(dfvOwn83(s)&&fbOpts83(s).some(o=>o.k==='dfv'),'июнь 1967 — мотор готов');s.y=1968;s.m=0;const c1=s.cash;dfvTick83(s);dfvTick83(s);CK(s.cash>c1&&s.dfv83.sum===s.cash-c1,'1968: продажи командам — '+money(s.cash-c1)+', один раз в год');}
  {const s=load('ford-gt40-1966-05'),N=[0,0];for(let i=0;i<40;i++){delete s.dfv83;dfvAnswer83(s,false);N[s.dfv83.none?1:0]++;}CK(N[0]>5&&N[1]>5,'отказ: другой заказчик '+N[0]+', мотора нет '+N[1]);s.dfv83={none:1};CK(!rkbSupList80(s,'e',1970).some(x=>/DFV/.test(x.n)),'мотора нет — не продаётся');s.dfv83={who:'x'};CK(rkbSupList80(s,'e',1970).some(x=>x.n==='Cosworth DFV'),'другой заказчик — продаётся без имени «Форд»');}
  // «Инди» и Макао
  {const s=load('ford-1970-03');delete s.formula.f66;s.models.forEach(m=>{m.status='off';});const rc=RACES.find(r=>r.id==='indy'&&r.y===1970),L=raceCarsFor(s,rc);CK(L.length===1&&carStats(L[0],3,1970).hp>300,'«Инди» 1970: машина USAC едет на своей основе'+(L.length?': '+Math.round(carStats(L[0],3,1970).hp)+' л. с.':''));CK(!/серийной модели/.test(formPreview(s,'f66').why||''),'строить формульную машину можно и без моделей в серии');}
  {const s=load('volvo-1931-12');CK(!fbOn83(s.models[0],3,1931)&&carStats(s.models.find(m=>!isMoto(m)),0,1931).hp>0,'до формул — прежний расчёт');}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);if(bad)process.exitCode=1;
}`);
