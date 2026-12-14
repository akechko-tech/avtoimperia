// 0.81 · экономика, П-2 М3 — травмы и уходы звёзд по настоящим карьерам (research/0.81/econ/stars81.tsv).
//   node game/test/stars81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};seed(5);
  START1895=false;newGame('custom','uk','','normal','Т',{y0:1968});const s=G;s.m=2;
  CK(STAR81.has('clark')&&!star81Gone(s,'clark'),'Кларк в марте 1968 года гоняется');
  CK(availDrivers(s).some(d=>d.id==='clark'),'и его можно нанять');
  s.m=3;CK(!!star81Gone(s,'clark')&&!availDrivers(s).some(d=>d.id==='clark'),'в апреле 1968 года — погиб по истории, в списке нет');
  CK(/погиб/.test(injNote(s,'clark')),'подпись — «погиб — по истории»');
  s.drivers=['clark'];CK(!star81Gone(s,'clark'),'у игрока по контракту — его судьба своя');s.drivers=[];
  // травма по истории: Лауда, август 1976 — пропускает гонки полтора месяца
  s.y=1976;s.m=7;CK(aiOut(s,'lauda')&&!drvRetired(s,'lauda'),'Лауда в августе 1976 — лечится, не ушёл');s.m=10;CK(!aiOut(s,'lauda'),'к ноябрю 1976 — снова гоняется');
  // случайная травма звезды в чужой машине — снимается; у игрока — не закрывает карьеру
  const res=[{drvId:'stewart',you:false,inj:{sev:3,months:6,txt:'перелом',retire:true}},{drvId:'hulme',you:true,inj:{sev:3,months:6,txt:'перелом',retire:true}},{drvId:'pj80_1',you:false,inj:{sev:3,months:3,txt:'перелом',retire:false}}];
  s.y=1970;s.m=5;injApply(s,{name:'Тест',y:1970},res);
  CK(!aiOut(s,'stewart')&&!drvRetired(s,'stewart'),'звезда в чужой машине — без случайной травмы');
  CK(!drvRetired(s,'hulme'),'звезда в машине игрока: случайная травма карьеру не закрывает');
  CK(STAR81_TO.phill>=1967&&DRIVERS.find(d=>d.id==='phill').to>=1967,'Фил Хилл — до 1967 года, как по истории');
  // месяц события — строка в журнале
  s.y=1970;s.m=8;s.star81={};const n0=s.log.length;const L=star81Month(s);CK(L.some(e=>e[0]==='rindt'),'сентябрь 1970 — Риндт в событиях месяца');
  console.log((bad?'ПРОВАЛОВ '+bad:'ok')+' · stars81 '+ok+'/'+(ok+bad));if(bad)process.exitCode=1;
}`);
