// 0.82 · календарь и серии, 82.37 — хозяин за рулём по главе фирмы в этом году; в кубке и газете — имя пилота. node test/owner82.js
process.env.SAVES=require('path').join(__dirname,'saves');
require('./harness.js')(`
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};
const z=require('zlib'),fs=require('fs');
const load=f=>{G=migrate(JSON.parse(z.gunzipSync(Buffer.from(fs.readFileSync(process.env.SAVES+'/'+f+'.txt','utf8').trim().replace(/^AVTZ:/,''),'base64')).toString()));G.pending=[];return G;};
{const s=load('ford-gt40-1966-05');const h=headNow82(s);ok(h.n==='Генри Форд II'&&!h.k,'«Форд Мотор» 1966: во главе — '+h.n+', не гонялся');ok(meName(s)==='Генри Форд II','имя хозяина в текстах — '+meName(s));
  const rc=RACES.find(r=>r.id==='degp'&&r.y===1966);ok(!meAllowed80(s,rc).ok&&/не ездил/.test(meAllowed80(s,rc).why),'за руль не садится: '+meAllowed80(s,rc).why);
  const C={type:'race',rk:rc.key,mq:'Ferrari',stake:1};ok(!chalSelfOk80(s,C)&&/пилот команды/.test(chalSelfLine80(s,C)),'в пари — '+chalSelfLine80(s,C).trim());
  s.m=7;const e=meCtx80(rc,()=>defaultEntry(s,rc,[]));ok(e.drv&&e.drv!=='me','в заявке за рулём — '+(drv82(e.drv)||{}).n);
  // победа, машину Кларка вёл игрок — везде имя Кларка
  const md=s.models.find(m=>m.name==='GT40'),row={pos:1,you:true,player:true,drvId:'clark',drv:'Джим Кларк',label:'Форд Мотор F-66',md,fin:100,name:s.company,cls:'car',prep:3,num:1},r2={pos:2,name:'Ferrari',drv:'Джон Сёртис',fin:101,cls:'car',tc:'it'};
  const n0=s.trophies?s.trophies.length:0;let P=null;const f0=showPaper;showPaper=p=>{P=P||p;};raceResults(rc,[row,r2],'drive',{len:rc.km*1000});showPaper=f0;
  const T=JSON.stringify([(s.trophies||[]).filter(t=>String(t.key).includes(rc.key)),P,s.raceLog.slice(-1)]);ok(/Джим Кларк/.test(T)&&(typeof wheelMe82!=='function'||!/вы за рулём|лично/.test(T)),'кубок, газета, журнал — «Джим Кларк», без «вы за рулём» (слова — 43-season.js, сессия «сценарии»)');ok(s.myRuns82&&s.myRuns82.w===1,'в личной статистике игрока — заезд и победа');}
{newGame('ford','us','T','normal');const s=G;s.y=1901;ok(meAllowed80(s,{key:'a',t:'circuit',y:1901}).ok,'«Форд» 1901 — Генри Форд едет сам (любитель)');s.y=1930;ok(!meAllowed80(s,{key:'a',t:'circuit',y:1930}).ok,'1930 — уже нет: '+headWhy82(s));}
{const s=load('lamborghini-1980-04');ok(!meAllowed80(s,{key:'a',t:'oval',y:1980}).ok,'«Ламборгини» 1980: '+headWhy82(s));ok(meCtx80(RACES.find(r=>r.y===1980),()=>meOut(s)),'в заявке «Вы за рулём» нет');}
{newGame('ferrari','it','T','normal');const s=G;s.y=1930;ok(meAllowed80(s,{key:'a',t:'road',y:1930}).ok,'Феррари до 1931 года — сам');s.y=1950;ok(!meAllowed80(s,{key:'a',t:'road',y:1950}).ok,'1950: '+headWhy82(s));}
console.log(fails?'FAILED '+fails:'ok');
`);
