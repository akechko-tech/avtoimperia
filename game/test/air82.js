// 0.82 · авиация: лётчики после 1930 года (82.23), посадка автопилота на полосу (82.20), испытание по типу машины и сваливание (82.24).
require('./harness.js')(`
let bad=0,n=0;const CK=(c,t)=>{n++;if(!c){bad++;console.log('  FAIL',t);}else console.log('  ok ',t);};
const S=require('./saves.js');
// ---------- 82.23: лётчики ----------
{console.log('82.23 — лётчики');G=migrate(S.read('lamborghini-1980-04'));G.y=1981;G.m=7;airInit(G);const L=airPilotsForHire(G),own=L.filter(P=>P.c==='it'),h=airSkyHTML(G);
  CK(own.length>=3&&own.every(P=>P.sk>=0.6&&airPilotSal(G,P)>0),'«Ламборгини», август 1981: своих кандидатов '+own.length+' — '+own.slice(0,6).map(P=>P.n+' '+Math.round(P.sk*100)+(P.fic?' (вымышл.)':'')).join(', '));
  CK(own.filter(P=>!P.fic).length>=3,'из них настоящих — '+own.filter(P=>!P.fic).length);
  CK(/Можно нанять · у вас 0 из 4/.test(h)&&(h.match(/data-act="airHire"/g)||[]).length>=3,'раздел «Лётчики»: «Можно нанять · у вас 0 из 4» и кнопки — '+(h.match(/data-act="airHire"/g)||[]).length);
  CK(/имя вымышленное/.test(h),'вымышленные испытатели подписаны');console.log('  жалованье: '+own.slice(0,3).map(P=>P.n+' '+money(airPilotSal(G,P))).join(', '));
  for(let i=0;i<4;i++)airHire(G,airPilotsForHire(G)[0].id);const h2=airSkyHTML(G);CK(G.air.pil.length===4&&/Мест нет: 4 из 4/.test(h2)&&!airHire(G,airPilotsForHire(G)[0].id),'наняты четверо — на кнопках «Мест нет: 4 из 4»');
  const f=G.air.pil[0].id;airFire(G,f);CK(G.air.pil.length===3&&airPilotsForHire(G).some(P=>P.id===f),'уволенный снова на рынке');
  const P=AIR_PILOTS.find(x=>x.fic&&x.c==='it'&&x.to===1981||x.fic&&x.c==='it'&&x.to===1982)||own.find(x=>x.fic);G.air.pil=[{id:P.id,sal:100,at:0}];G.y=P.to+2;airMonth(G,{ov:0});CK(!G.air.pil.length&&G.log.some(l=>/лётную карьеру/.test(JSON.stringify(l))),'годы вышли — лётчик уходит, строка в журнале');}
{let min={},low=[];for(const c of Object.keys(COUNTRIES)){newGame('custom',c,'Т','normal');airInit(G);G.air.lv=1;let m=99;for(let y=1931;y<=2000;y++){G.y=y;G.m=5;const k=airPilotsForHire(G).filter(P=>P.c===c).length;if(k<m){m=k;}if(k<3)low.push(c+y);if(!/Можно нанять/.test(airHireHTML82(G)))low.push(c+y+'!');}min[c]=m;}
  CK(!low.length,'во всех странах в 1931–2000 годах — не меньше трёх своих кандидатов: '+Object.entries(min).map(x=>x.join(' ')).join(', ')+(low.length?' · мало: '+low.slice(0,9).join(', '):''));}
{newGame('custom','fr','Т','normal');airInit(G);G.air.lv=1;G.y=1925;G.m=5;const L=airPilotsForHire(G);CK(L.length>0&&L.every(P=>!P.p82),'1925 год — как раньше: '+L.map(P=>P.n).join(', '));
  G.y=1916;const h=airHireHTML82(G);CK(/Можно нанять/.test(h),'раздел найма виден и в войну');G.air.flights=0;const a=airTesterSk82(G);G.air.flights=20;CK(a===0.62&&airTesterSk82(G)===0.7,'заводской испытатель растёт: 62 → 70 за 20 полётов');
  const s=G;const save=airPilotsForHire;airPilotsForHire=()=>[];const h0=airHireHTML82(s);airPilotsForHire=save;CK(/заводской испытатель/.test(h0)&&/растёт с каждым полётом/.test(h0),'некого нанять — строка почему');}
{const ids=AIR_PILOTS.map(p=>p.id);CK(new Set(ids).size===ids.length,'id лётчиков не повторяются ('+ids.length+')');const nm={};AIR_PILOTS.forEach(p=>(nm[p.c+p.n]=nm[p.c+p.n]||[]).push(p));const dup=Object.values(nm).filter(x=>x.length>1).map(x=>x[0].n);CK(!dup.length,'одного лётчика дважды нет'+(dup.length?': '+dup.join(', '):''));
  CK(AIR_PILOTS.every(p=>p.sk>=0.6&&p.sk<=0.97&&p.from<=p.to&&COUNTRIES[p.c]&&/^[А-ЯЁа-яё .«»’'\\-()]+$/.test(p.n)),'имена по-русски, годы и мастерство в пределах'+AIR_PILOTS.filter(p=>!/^[А-ЯЁа-яё .«»’'\\-()]+$/.test(p.n)||p.from>p.to).map(p=>' '+p.n+' '+p.from+'–'+p.to).join(';'));
  newGame('custom','it','Т','normal');airInit(G);G.y=1975;G.m=3;CK(!airPilotsForHire(G).some(P=>['ru','cz','cn'].includes(P.c)),'холодная война: советских, чехословацких и китайских лётчиков у завода Италии нет');G.y=1995;CK(airPilotsForHire(G).some(P=>P.c==='ru'),'1995 год — российские на рынке есть');
  const ev=AIR_EV.find(e=>e.kind==='speed'&&e.y>1935);if(ev){const F=airEvField(G,ev);CK(F.every(x=>!AIR_PILOTS.some(p=>p.fic&&p.n===x.n)),'в гонке '+ev.key+' соперники настоящие: '+F.map(x=>x.n).join(', '));}}
console.log(bad?'ПРОВАЛ: '+bad+' из '+n:'Все проверки прошли: '+n);if(bad)process.exitCode=1;
`);
