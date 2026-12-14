// 0.81 · трассы, 81.Т15: зачёт грузовиков «Дакара». node test/dakar81.js
require('./harness.js')(`
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};openRaceResult=()=>{};showPaper=()=>{};celebrate=()=>{};
newGame('renault','fr','T','normal');const s=G;s.y=1988;s.m=0;s.cash=1e8;s.models.forEach(m=>m.status='prod');
const rc=RACES.find(r=>r.id==='dakar'&&r.y===1988),rc89=RACES.find(r=>r.id==='dakar'&&r.y===1989);
const F=raceField(rc,s,1,[]),TT=F.filter(e=>/· грузовик$/.test(e.label||''));
ok(TT.length===3&&TT[0].name==="Tatra"&&TT[0].drvName==="Karel Loprais"&&TT.every(e=>byId(BODIES,e.md.b).truck),'1988: три грузовика, первый — Tatra (Лопрайс), все на кузове грузовика: '+TT.map(e=>e.name).join(', '));
ok(!rc89||!raceField(rc89,s,1,[]).some(e=>/· грузовик$/.test(e.label||'')),'1989: зачёта грузовиков не было');
const tb=BODIES.filter(b=>b.truck&&bodyKind(b)==='truck'&&(b.y||1900)<=1988).pop(),md=Object.assign({},s.models[0],{b:tb.id});
const res=[{name:'A',fin:1000,pos:1,cls:'car',label:'A'},{name:'Tatra',fin:1100,pos:2,cls:'car',label:'Tatra · грузовик',drv:'Karel Loprais'},{you:1,name:'me',fin:1050,pos:3,cls:'car',label:'мой грузовик',md},{name:'B',fin:1200,pos:4,cls:'car',label:'B'},{name:'DAF',fin:1300,pos:5,cls:'car',label:'DAF · грузовик'}];
const c0=s.cash;raceResults(rc,res,'sim',{len:rc.km*1000,quiet:1});
ok(res.every(r=>r.cls!=='truck')&&res.length===2&&res[0].name==='A'&&res[1].pos===2,'в автомобильном зачёте грузовиков нет; машины перенумерованы');
ok(TRK81&&TRK81.T.length===3&&TRK81.T[0].you&&TRK81.T[0].pos===1,'зачёт грузовиков: игрок первый ('+TRK81.T.map(r=>r.pos+'. '+r.name).join(', ')+')');
ok(s.cash>c0&&s.raceDone[rc.key]===1,'призовые класса и итог гонки записаны');
console.log(fails?'FAILS '+fails:'ALL OK');if(fails)process.exitCode=1;
`);
