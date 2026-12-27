// 0.81 · сценарии (81.41, 8.52): цели по сути истории, вторые стороны пар, противостояние — акты, канат, ставки, финал; меню.
//   node game/test/scen81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;BOTS_OFF=true;START1895=false;
  // 81.41 п. 1: у каждой звезды свой фронт; штуки первой звездой — только в историях о выпуске
  const QTY=['outY','cum','outM','modelY','modelCum'],PROD=['ford08','vw45','vaz66','rao56','mini59','toyota49','tata54','corolla66'];
  CK(LEG80.length===29,'сценариев с вторыми сторонами: '+LEG80.length);
  const qtyFirst=LEG80.filter(L=>QTY.includes(L.goals[0].k)).map(L=>L.id);
  CK(qtyFirst.every(id=>PROD.includes(id)),'первая звезда в штуках — только в историях о выпуске: '+qtyFirst.join(','));
  CK(!QTY.includes(legById('lambo63').goals[0].k)&&legById('lambo63').goals.every(g=>!(g.v===353)),'«Ламборгини против Феррари»: не 353 машины — скорость, салон, деньги');
  CK(legById('honda58').goals[0].k==='all'&&legById('honda58').goals[0].of.some(x=>x.k==='win'&&x.keys.includes('mr|tt-1961')),'Super Cub: первая звезда — выпуск и TT 1961');
  CK(legById('bleriot09').goals.some(g=>g.k==='airEv')&&legById('bleriot09').goals[0].k==='all','Блерио: Ла-Манш, Реймс, военный конкурс');
  {const one=LEG80.filter(L=>new Set(L.goals.map(g=>g.k==='all'?'all':QTY.includes(g.k)?'qty':g.k==='winAll'?'win':g.k)).size<2).map(L=>L.id);CK(one.every(id=>['gt40','fer64','vaz66','chev21','jet36'].includes(id)),'хотя бы два фронта, кроме Ле-Мана (гонка), ВАЗа (план) и Слоуна (выпуск — по слову автора) и Уиттла (один мотор): '+one.join(','));}
  CK(LEG80.every(L=>L.goals.length===3&&L.goals.every(g=>g.t&&g.by)),'у каждого три цели со сроком');
  // 81.41 п. 2: четыре пары, у каждой две стороны
  for(const p of RIV81_ORDER){const S=LEG80.filter(L=>L.pair===p);CK(S.length===2,p+': две стороны ('+S.map(L=>L.id).join(',')+')');
    CK(S.every(L=>legP(L)&&RIV81[p].acts[L.id]&&RIV81[p].acts[L.id].length>=5),p+': паспорта и акты у обеих сторон');}
  // все стороны открываются и идут
  for(const id of ['ford21','fer63','fer64','hd10','ind10','chev21','lambo63','gt40']){const L=legById(id);let e='';try{legMake(L);}catch(x){e=x.message;}
    CK(!e&&G.leg.id===id&&G.riv&&G.riv.pair===L.pair,id+': партия и противостояние '+e);const s=G;
    CK(s.country===L.c&&s.y===(L.y!=null?L.y:legP(L).y),id+': страна и год');
    let e2='';try{for(let i=0;i<8;i++){s.pending=[];step();}}catch(x){e2=x.message;}CK(!e2,id+': 8 месяцев без ошибок '+e2);
    CK(/Противостояние/.test(legBarHTML(s))&&/раздавлен/.test(legBarHTML(s)),id+': канат на полоске');
    CK(/Противостояние/.test(legBrief(L).text),id+': бриф говорит о противостоянии');}
  {legMake(legById('fer64'));CK(G.company==='Феррари'&&G.models[0].name==='275 GTB'&&G.models.some(m=>m.legRace),'Ferrari 1964: своя марка, 275 GTB и гоночная машина');}
  {legMake(legById('hd10'));CK(G.moto||G.models.some(m=>isMoto(m)),'Harley-Davidson 1910: мотоциклы');}
  CK(MRACES80.filter(r=>r.s==='dodge').length===5,'Додж-Сити 300 — в календаре мотогонок');
  // акты: открытие, ответ, исход, ставка ×1,5, канат, финал
  {legMake(legById('gt40'));const s=G,R=s.riv;s.pending=[];s.m=4;
   riv81Month(s);riv81Flush();CK(R.acts[0]&&R.acts[0].st===1&&s.pending.some(p=>/Ход соперника|Всё на кон/.test(p.title)&&p.choices.some(c=>/^rv81:acc:0/.test(c[1]))),'акт открыт газетой с вызовом и ставкой');
   const st0=R.acts[0].stake;CK(st0>0,'ставка у гонки');
   s.pending=[{title:'x',choices:[]}];riv81Resolve(s,'rv81:acc:0');CK(R.acts[0].acc===1,'вызов принят');
   const c0=s.cash;s.raceLog.push({y:1964,key:'lemans-1964',place:5});R.rp['lemans-1964']=2;s.y=1964;s.m=6;
   riv81Month(s);CK(R.acts[0].st===3&&R.rope<0&&s.cash===c0-st0,'проигрыш: канат влево, ставка ушла');
   CK(R.k===1.5,'реванш: следующая ставка ×1,5');
   s.y=1965;s.m=0;s.pending=[];riv81Month(s);CK(R.acts[1]&&R.acts[1].stake>=Math.round(50000*1.5/1000)*1000-1000,'реванш: ставка выше ('+R.acts[1].stake+')');
   riv81Resolve(s,'rv81:acc:1');s.raceLog.push({y:1965,key:'lemans-1965',place:1});R.rp['lemans-1965']=3;s.m=6;const r0=R.rope;riv81Month(s);
   CK(R.acts[1].st===2&&R.rope>r0&&R.k===1,'победа: канат вправо, ставка снова первая');
   s.y=1966;s.m=0;s.pending=[];riv81Month(s);riv81Resolve(s,'rv81:dec:2');CK(R.acts[2].st===4,'без ответа — фронт отдан');
   R.rope=99;s.y=1966;s.m=4;riv81Month(s);riv81Resolve(s,'rv81:acc:3');s.raceLog.push({y:1966,key:'lemans-1966',place:1});R.rp['lemans-1966']=0;s.m=6;riv81Month(s);
   CK(R.done&&R.fin==='crush','канат у края — финал «соперник раздавлен»');
   s.leg.done=1;s.leg.end=legNow(s);const h=legEndHTML(s);CK(/Противостояние · Форд против Феррари/.test(h)&&/Как было · Форд против Феррари/.test(h),'итог: фронты и «как было» пары');}
  // продажи: акт считает свои машины и ряд соперника
  {legMake(legById('chev21'));const s=G,R=s.riv,a=riv81Acts(s)[0];R.acts[0]={st:1,stake:0,acc:1};const A=s.leg.acc;for(let m=0;m<12;m++)A.m[1922*12+m]=30000;A.rv['Ford|1922']=1300000;
   s.y=1923;s.m=0;CK(riv81Eval(s,a,0)===1,'продажи: 360 тыс. против пятой части 1,3 млн — взят');A.rv['Ford|1922']=2000000;CK(riv81Eval(s,a,0)===-1,'продажи: против 2 млн — проигран');}
  // скорость: серийная машина против таблицы соперника
  {legMake(legById('lambo63'));const s=G;s.y=1967;const me=leg81Fast(s),rv=leg81RvFast('Ferrari',1967);CK(me.v>0&&rv&&rv.v===280,'скорость: своя '+me.v+' км/ч, Ferrari '+rv.v);
   const g=legById('lambo63').goals[0];CK(legCheck(s,g,1967*12+5)===(me.v>280),'цель «быстрее Ferrari» считается по таблице');}
  // новые виды целей на подставных числах
  {legMake(legById('ford21'));const s=G,A=s.leg.acc;A.y={1921:1200000,1928:700000,1929:1400000};A.rv['Chevrolet|1921']=130000;A.rv['Chevrolet|1928']=1190000;A.rv['Chevrolet|1929']=1300000;
   CK(LEG81_K.beatY.check(s,{k:'beatY',rv:'Chevrolet',from:[1928,0],by:[1929,11]},1929*12+11),'beatY: больше Chevrolet в 1929-м');
   CK(!legCheck(s,legById('ford21').goals[2],1931*12+11),'beatEvery: в 1928-м уступил — звезды нет');
   CK(!legCheck(s,legById('ford21').goals[1],1925*12+11),'from: доля 1926 года не считается в 1925-м');}
  {legMake(legById('toyota49'));const s=G;s.y=1950;s.m=6;leg81Orders(s);CK(s.orders.some(o=>o.id==='leg-toyota49-us'&&o.n===1000),'заказ армии США приходит в июле 1950 года');
   addLog('Заказ выполнен: Армия США (спецзаказ, Корея) — сданы все 1 000 грузовиков.','good');CK(legCheck(s,legById('toyota49').goals[1],1950*12+11),'ordDone: заказ сдан');}
  {legMake(legById('bleriot09'));const s=G;s.air.ev={'channel-1909':{place:1}};s.leg.acc.cum=150;CK(legCheck(s,legById('bleriot09').goals[0],1910*12+5),'all: Ла-Манш и 140 аэропланов');}
  // меню: раздел «Противостояния», выбор стороны, сцена
  {const h=RIV81_ORDER.map(leg81PairHTML).join('');CK((h.match(/Играть за /g)||[]).length===10,'десять кнопок «Играть за …»');
   CK(/data-sc81="fordfer"/.test(h)&&/Ле-Ман · 1966/.test(h),'сцена противостояния на карточке');
   CK(/Ходы соперника/.test(leg81PassHTML('lambofer')),'паспорт пары: ходы соперника');
   CK(LEG80.filter(L=>!L.pair).every(L=>SCENE81[L.id]),'у каждого сценария без пары — своя сцена');}
  // 81.10 п. 4: «Еду сам» в пробеге — участок в 3D, итог по сумме
  {newGame('volvo','se','Вольво','normal','');const s=G;s.y=1929;s.m=3;const md=s.models.find(m=>m.status==='prod'&&!isTruck(m));
   s.chal={type:'trial',g:segOf(md),ci:0,mq:'Scania-Vabis',route:'Стокгольм — Гётеборг — Стокгольм',km:950,rh:'',md:md.id,end:mi(s)+1,acc:1,stake:500};const C=s.chal;
   const h=chalCardNew(s,C);CK(/data-act="trial81Go"/.test(h)&&/Еду сам: участок Стокгольм — Гётеборг/.test(h),'в карточке пробега — «Еду сам: участок пути»');
   C.rc81=trial81Rc(s,C);const rc=raceByKey(C.rc81.key);CK(rc&&rc.match&&rc.kind==='trial81'&&rc.t==='road'&&rc.km>=15&&rc.km<=80,'участок — дорога страны, '+(rc&&rc.km)+' км');
   CK(raceCarsFor(s,rc).length===1&&raceCarsFor(s,rc)[0].id===md.id,'на участок — только машина вызова');
   const F=matchField(rc,s,[]);CK(F.length===1&&F[0].md&&F[0].prep===0&&F[0].name==='Scania-Vabis','соперник — серийная машина марки-соперника');
   CK(/Участок пути/.test(matchSetupHTML(rc,s)),'лист заявки — про участок пути');
   const fo=openRaceResult;openRaceResult=()=>{};try{trial81Results(rc,[{you:true,fin:1500,pos:1},{you:false,fin:1800,pos:2}],'drive',{len:rc.km*1000});}finally{openRaceResult=fo;}
   CK(C.self81&&C.self81.hM>0&&C.self81.hT>C.self81.hM&&!C.self81.dM,'итог участка записан в вызов');
   CK(!/data-act="trial81Go"/.test(chalCardNew(s,C))&&/Свой участок проехан/.test(chalCardNew(s,C)),'участок едут один раз');
   const base={rows:[],pM:1,pT:1,hM:30,hT:30,kmhM:32,kmhT:32,win:false},M=trial81Mix(base,C.self81,950);CK(M.win&&M.hM<M.hT,'при равных поломках решает и время своего участка');
   const D=trial81Mix(base,{km:28,hM:0,hT:0.5,dM:'рессора',dT:''},950);CK(D.pM===2&&!D.win,'сход на участке — поломка в итог');
   s.y=1929;s.m=4;const L0=(s.log||[]).length;const r=trialResolve(s);CK(r&&r.self81&&(s.log||[]).slice(0).some(l=>/ваш участок за рулём/.test(l.t||l.text||JSON.stringify(l))),'итог пробега учёл свой участок');}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));
}`);
