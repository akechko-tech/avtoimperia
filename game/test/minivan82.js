// 0.82 · экономика, ТЗ 82.29 — класс «Минивэн»: по кузову, свой рынок по источникам, уровни, эталоны, конструктор, старые партии.
//   node game/test/minivan82.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  START1895=false;BOTS_OFF=true;newGame('custom','us','','normal','Т',{y0:1985});const s=G;
  const D={...rivalDesign('mvn',1985),id:-40,name:'проба',status:'prod',launched:mi(s)};
  CK(D.b==='b76'&&segOf(D)==='mvn'&&segOf({...D,t:'t0'})==='mvnp'&&segOf({...D,t:'t2'})==='mvnl'&&segOf({...D,t:'t3'})==='mvn'&&segOf({...D,t:'t4'})==='mvn','модель на b76 — всегда «Минивэн», уровень по отделке');
  const W=MVN82_G.reduce((a,g)=>a+segAnnual('us',g,s),0),W9=(y,c)=>MVN82_G.reduce((a,g)=>a+segAnnual(c||'us',g,{...s,y,m:0}),0);CK(Math.abs(W-480e3)<1&&W9(1983)===0&&W9(1995)>1.2e6,'США: 1985 — 480 тыс., 1995 — '+Math.round(W9(1995)/1e3)+' тыс., до 1984-го рынка нет');
  CK(segIn80(D,'jp',s)==='middle'&&segIn80({...D,t:'t0'},'cn',s)==='people'&&segIn80(D,'us',s)==='mvn'&&segIn80(D,'us',{...s,y:1980})==='middle','где ряда нет — внутри соседнего класса по отделке');
  const fr=y=>({...s,country:'fr',y,m:0}),pr=y=>W9(y,'fr')/mktAt(MKT.fr,y);CK(Math.abs(pr(1995)-0.03)<1e-3&&Math.abs(pr(1999)-0.09)<1e-3,'Франция: 1995 — 3 %, 1999 — 9 % (CCFA)');
  // рынок без игрока: класс продаёт столько, сколько в таблице, соседи — как без него
  for(const [c,y] of [['us',1986],['us',1995],['fr',1998],['de',1999]]){const q={...s,y,m:6},R=mkCountry(c,q,[],null,null);let sum=0,t2=0;MVN82_G.forEach(g=>{sum+=R.segs[g].size;t2+=segAnnual(c,g,q);});const f=R.segs.middle.size>0?(sum/R.segs.middle.size)/(t2/segAnnual(c,'middle',q)):0;CK(Math.abs(f-1)<0.06,'рынок без игрока, '+c+' '+y+': минивэны к «Среднему» — '+f.toFixed(3)+' от таблицы');}
  // что ценит покупатель: вместимость
  const sed={...rivalDesign('middle',1985),id:-41,name:'седан',status:'prod',launched:mi(s)};CK(CHAR_W.mvn.cap>CHAR_W.middle.cap&&CHAR_W.mvn.cap===Math.max(...Object.values(CHAR_W.mvn))&&MVN82_G.every(g=>Math.abs(Object.values(CHAR_W[g]).reduce((a,b)=>a+b,0)-1)<1e-9),'вместимость — главное, веса в сумме 1');
  const C=classCompare(D,s,'us');CK(/Voyager|Caravan|Aerostar/.test(C.ref.name)&&C.S>0.5&&C.S<2,'США 1985: соперник — '+C.ref.name+', итог '+Math.round(C.S*100)+' %');
  CK(rivalCar('mvn',1986,'fr')[1]==='Renault Espace'&&rivalCar('mvn',1982,'jp')[1]==='Nissan Prairie'&&rivalCar('mvn',1996,'de')[1]==='Volkswagen Sharan','эталоны по странам: Espace, Prairie, Sharan');
  // подбор: средний класс не уходит в минивэн, минивэн — на своём кузове
  {const a=autoDesign('middle',s,null,{cap:1}),b=autoDesign('mvn',s,null,{cap:1}),c=autoDesign('suv',s,null,{cap:1});CK(!bodyClass82(a.b)&&segOf(b)==='mvn'&&segOf(c)==='suv','подбор «Среднего» — не минивэн ('+byId(BODIES,a.b).name+'), подбор «Минивэна» — минивэн, «Внедорожника» — вездеход');
   CK(kindBodyOk('middle',byId(BODIES,'b76')),'в конструкторе кузов «Минивэн» по-прежнему можно выбрать');}
  // конструктор: строка «Класс по кузову» и уровни
  {let html='';const os=openSheet;openSheet=h=>{html=h;};openDesigner('mvn');CK(/Класс по кузову: <b>Минивэн/.test(html)&&(html.match(/data-act="dclass"/g)||[]).length===3&&/data-v="mvnl"/.test(html)&&!/undefined|NaN/.test(html),'«Новая модель» с кузовом b76: строка класса и три уровня');
   ACT.dclass({v:'mvnl'});CK(segOf(draft)==='mvnl','кнопка уровня меняет отделку');
   draft.b='b77';renderDesigner();CK(/Класс по кузову: <b>Внедорожник/.test(html),'вездеход — так же');draft.b='b70';draft.t='t1';renderDesigner();CK(!/Класс по кузову/.test(html)&&/data-v="people"/.test(html),'обычный кузов — ряд классов, как был');
   openKindStep('car');CK(/data-v="mvn"/.test(html)&&/Минивэн/.test(html)&&/data-v="suv"/.test(html)&&!/undefined|NaN/.test(html),'шаг 2: «Минивэн» и «Внедорожник» — в списке легковых');openSheet=os;}
  // марки-соперники
  {const Z=COMPS.us.find(x=>x.n==='Maxwell / Chrysler'),R=COMPS.fr.find(x=>x.n==='Renault');const k0=COMP_CLK;COMP_CLK=1993.5;const a=Z.mix.mvn,sum=Object.values(Z.mix).reduce((q,v)=>q+v,0);COMP_CLK=1999.5;const b=R.mix.mvn;COMP_CLK=1975;const c=Z.mix.mvn;COMP_CLK=k0;CK(a>0.15&&Math.abs(sum-1)<1e-9&&b>0.12&&c==null,'минивэны в продажах марок: Chrysler 1993 — '+Math.round(a*100)+' %, Renault 1999 — '+Math.round(b*100)+' %, в 1975-м нет');}
  CK(LEGEND_BY.ch_minivan.kind==='mvn'&&LEGEND_BY.rn_espace.kind==='mvn'&&KING_SEG.mvn&&SEG_LOC.mvn,'легенды Voyager и Espace — «Минивэн»; титул и подписи есть');
  // старая партия и ход игры
  {newGame('custom','us','','normal','Т',{y0:1985});const g=G;g.pending=[];const md={...rivalDesign('mvn',1985),...{t:'t1'},id:900,name:'Тип 7',status:'prod',launched:mi(g),price:Math.round(prefP('mvn','us',g)),plan:200,stock:0,made:0,totalSold:0,vol:200};
   const x=JSON.parse(JSON.stringify(g));delete x.mvn82;x.models.push(JSON.parse(JSON.stringify(md)));const y=migrate(x);CK(y.mvn82&&(y.log||[]).filter(l=>/Минивэн/.test(l.text)).length===1&&(migrate(JSON.parse(JSON.stringify(y))).log||[]).filter(l=>/Минивэн/.test(l.text)).length===1,'старая партия: перевод один раз, строкой в журнале');}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);if(bad)process.exitCode=1;
}`);
