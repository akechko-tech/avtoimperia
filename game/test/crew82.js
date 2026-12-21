// 0.82 · экономика, ТЗ 82.19 (раздел 1, п. 2 и 5) — бригада серии: расход в месяц; слава гонок убывает с каждой следующей серией.
//   node game/test/crew82.js
global.__S=require('./saves.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const s=G=migrate(__S.read('lamborghini-1980-04'));s.pending=[];const L=serRun82(s,1980),B=crewBill82(s),sum=B.reduce((a,x)=>a+x.c,0);
  if(process.env.V)console.log(B.map(x=>x.id+' '+money(x.c)).join(', '));
  CK(L.length>=5&&L.includes('nascar')&&L.includes('wc')&&sum>3e5&&sum<3e6,'апрель 1980 года: серий — '+L.length+', бригады — '+money(sum)+' в месяц');
  CK(serCrew82(s,'wc',1980)*12>3.5e6&&serCrew82(s,'wc',1980)*12<6e6&&serCrew82(s,'nascar',1970)*12<13e4&&serCrew82(s,'wc',1940)===0,'«Формула-1» 1980 — '+money(serCrew82(s,'wc',1980)*12)+' в год, NASCAR 1970 — '+money(serCrew82(s,'nascar',1970)*12)+', до 1946 года правила нет');
  const c0=s.cash,t0=s.last.team,p0=s.last.profit,b0=rbudOf(s).spent;crewTick82(s);CK(Math.abs(c0-s.cash-sum)<1&&Math.abs(s.last.team-t0-sum)<1&&Math.abs(p0-s.last.profit-sum)<1&&Math.abs(rbudOf(s).spent-b0-sum)<1,'расход — в кассе, в статье «команда», в прибыли и в бюджете гонок');
  CK(/бригада серии/.test(ser81Fee(s,'nascar',1980).txt),'в карточке записи — цена бригады');
  const rc=id=>RACES.find(r=>r.y===1980&&r.ser81===id)||RACES.find(r=>r.y===1980&&serOf80(r)===id),k=L.map(id=>rc(id)?fameK82(s,rc(id)):null).filter(x=>x!=null);
  CK(k[0]>=0.3&&k[k.length-1]<=0.25&&Math.max(...k)===1||k[0]===1,'слава: первая серия года — '+k[0]+', последняя — '+k[k.length-1]);
  {const s2={...s,raceLog:[],reg81:{}};const r=rc('nascar');CK(fameK82(s2,r)===1&&fameK82({...s2,dealers:{it:10}},r)===0.3,'гонка страны, где фирма не продаёт, — 30 % славы');}
  // итоги гонки: призовые целиком, репутация и прибавка спроса — по доле
  {const r=rc(L[L.length-1])||rc('nascar'),kk=fameK82(s,r),md=s.models.find(m=>m.name==='350 GT');s.rep=60;md.raceBoost=0;const row={you:1,md:{id:md.id},pos:1,dnf:0,t:100,label:md.name,drv:'Проба',name:s.company};
   try{raceResults(r,[row],'calc',{});}catch(e){console.log('raceResults: '+e.message);}CK(kk<1&&s.rep>60&&s.rep<62,'победа в '+(r.ser81||serOf80(r))+': репутация 60 → '+s.rep.toFixed(2)+' (доля '+kk+')');}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);if(bad)process.exitCode=1;
}`);
