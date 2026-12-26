// 0.83, ТЗ 83.45, пп. 5–7: контракты пилотов по истории, согласие, рост мастерства. node game/test/drvhist83.js
global.__S=require('./saves.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const D=n=>DRIVERS.find(d=>d.n===n),load=(n,y,m)=>{const s=G=migrate(__S.read(n));s.pending=[];s.cash=1e9;s.drivers=[];s.rivDrv80={};if(y){s.y=y;s.m=m||5;drvSync83(y);}return s;};
  {const s=load('lamborghini-1968-05',1965,5),free=availDrivers(s).map(d=>d.n),T={'Джим Кларк':'Lotus','Грэм Хилл':'BRM','Джон Сёртис':'Ferrari','Джеки Стюарт':'BRM'};
    for(const n in T){const C=rivDrv80(s,D(n).id);CK(C&&C.team===T[n]&&!free.includes(n),'июнь 1965: '+n+' — '+(C&&C.team));}
    CK(free.length>=150,'свободных пилотов хватает: '+free.length+', лучшие — '+availDrivers(s).sort((a,b)=>b.sk-a.sk).slice(0,8).map(d=>d.n+' '+Math.round(d.sk*100)).join(', '));
    const h=rivDrvCard80(s);CK(/Джим Кларк/.test(h)&&/Lotus до конца 1965/.test(h)&&!/undefined|NaN/.test(h),'карточка: кто где ездит');
    s.raceLog=[];if(s.formula)s.formula={};s.rdept=1;const W=drvWill83(s,D('Джим Кларк'));CK(!W.ok&&rivBuy80(s,'clark')===false&&s.cash===1e9,'слабой команде Кларк отказывает: '+W.why);
    s.rdept=6;s.raceLog=[];for(let i=0;i<8;i++)s.raceLog.push({y:1965,key:'x'+i,place:1});const c=rivBuyCost80(s,D('Джим Кларк'));CK(drvWill83(s,D('Джим Кларк')).ok&&rivBuy80(s,'clark')&&s.drivers.includes('clark')&&s.cash===1e9-c&&!rivDrv80(s,'clark'),'сильной — перекуплен за '+money(c));}
  // ноябрь: кто меняет команду — свободен
  {const s=load('lamborghini-1968-05',1967,11),L=(F1L82[1967]||[]).filter(r=>r[2]).map(r=>r[1]),mv=[...new Set(L)].filter(id=>{const a=f1Team82(id,1967),b=f1Team82(id,1968),d=DRIVERS.find(x=>x.id===id);return d&&(d.skP83||d.sk)>=.8&&a&&b!==a&&histTeam83(d,1968)!==a&&d.to>=1968&&!ownTeam83(s,a);});CK(mv.length&&mv.every(id=>!rivDrv80(s,id)),'декабрь 1967: свободны '+mv.length+' — '+mv.slice(0,4).map(id=>DRIVERS.find(d=>d.id===id).n).join(', '));CK(!!rivDrv80(s,'clark'),'Кларк остаётся в «Лотусе»');}
  // мастерство: растёт и снижается
  {drvSync83(1964);const a=D('Стиг Бломквист').sk;drvSync83(1984);const b=D('Стиг Бломквист').sk;CK(a<=.79&&b===D('Стиг Бломквист').skP83,'Бломквист: 1964 — '+Math.round(a*100)+', 1984 — '+Math.round(b*100));
    let n=0,w=0;DRIVERS.forEach(d=>{if(d.cn81||d.tester||d.to-d.from<5)return;const p=d.skP83,L=[];for(let y=d.from;y<=Math.min(d.to,1999);y++)L.push(drvCurve83(d.from,d.to,y));n++;if(Math.max(...L)<.999&&d.to<2000||L.some(k=>k<.87)||L[0]>L[Math.floor(L.length/2)])w++;});CK(w===0,'у '+n+' пилотов: начинают ниже, доходят до вершины, не проваливаются');
    drvSync83(1965);drvSync83(1965);const x=D('Джим Кларк').sk;drvSync83(1990);drvSync83(1965);CK(D('Джим Кларк').sk===x,'пересчёт по годам — туда и обратно одно число');}
  // годы 1910–1995: покупатель — из своих, предложения не ломаются; разовые гости
  for(const [n,y] of [['volvo-1931-12',1935],['ford-1957-06',1957],['ford-1970-03',1970],['lamborghini-1980-04',1980]]){const s=load(n,y,3),L=availDrivers(s),H=DRIVERS.filter(d=>d.from<=y&&d.to>=y&&histCon83(s,d.id));CK(L.length>60&&H.length>=6&&H.length<90,y+': заняты своими командами '+H.length+', свободны '+L.length);CK(L.every(d=>!rivDrv80(s,d.id)),y+': занятых среди свободных нет');
    const rc=RACES.find(r=>r.y===y&&r.t==='endurance'&&!raceMoto(r));if(rc){const g=meCtx80(rc,()=>availDrivers(s)),T=new Set(fieldTeams(rc,s,0).map(t=>t.n)),bad2=g.filter(d=>{const C=histCon83(s,d.id);return C&&T.has(C.team);});CK(g.length>0&&!bad2.length,y+', «'+rc.name+'»: гости есть ('+g.length+'), чужих заводских нет');}}
  {const s=load('volvo-1931-12');s.y=1910;drvSync83(1910);CK(!rivDrv80(s,'x')&&availDrivers(s).length>20,'до 1925 года — как было');}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);if(bad)process.exitCode=1;
}`);
