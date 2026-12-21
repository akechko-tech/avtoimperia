// 0.82 · календарь и серии: 82.10, 82.19 п. 3 — мотогонки: путь автора на сохранении апреля 1980 года, гоночный мотоцикл, серии, мотогонщики. node test/moto82.js
process.env.SAVES=require('path').join(__dirname,'saves');
require('./harness.js')(`
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};realLoad=(rc,f)=>f();
const z=require('zlib'),fs=require('fs');
const load=f=>{G=migrate(JSON.parse(z.gunzipSync(Buffer.from(fs.readFileSync(process.env.SAVES+'/'+f+'.txt','utf8').trim().replace(/^AVTZ:/,''),'base64')).toString()));G.pending=[];return G;};
{const s=load('lamborghini-1980-04'),L1=s.models.find(m=>m.name==='Lava 1');ok(bikeCc80(L1,1980)===900,'Lava 1 — '+bikeCc80(L1,1980)+' см³ (по каталогу моторов)');
  let h=motoRaceCard80(s);ok(/Гоночные мотоциклы/.test(h)&&/Серии сезона/.test(h)&&/Мотогонщики/.test(h),'«Мото»: серии, гоночные мотоциклы, гонщики');
  ok(/дорожный мотоцикл 900 см³/.test(h),'у Гран-при — причина: '+((h.match(/«Lava 1» — дорожный[^<]*/)||[''])[0]));ok(/может ехать: [^<]*(Монжуика|Боль)/.test(h),'дорожному — куда может: '+((h.match(/может ехать: [^<]*/)||[''])[0]));
  // серийная гонка: заявка в июне-июле → живой заезд
  const pr=mrYear80(1980).find(r=>r.k==='pr-mont24-1980');s.m=pr.m;s.cash=1e9;ok(mrClassFor80(pr,L1)==='1000','класс на Монжуике — '+mrClassFor80(pr,L1));ok(mrJoin80(s,pr.k,L1.id),'заявлена на 24 часа Монжуика');
  h=motoRaceCard80(s);ok(/data-act="mr81Go"/.test(h),'кнопка «🏍 Еду сам» есть');RACE_ACT.mr81Go({k:pr.k});ok(RS&&RS.key==='mr81-'+pr.k&&RS.entries[0].drv==='mrseat82','заявка на заезд открыта: '+(drv82('mrseat82')||{}).n);
  RACE_ACT.raceGo();ok(R&&R.cars.length>=8&&R.cars.some(c=>c.you),'живой заезд идёт: машин '+(R?R.cars.length:0));let er=null;try{for(let f=0;f<900&&R;f++){R.time+=1/30;R.t+=1/30;raceTick(1/30);}}catch(e){er=e;}ok(!er&&R&&R.cars.some(c=>c.prog>50),'заезд движется'+(er?': '+er.message:''));
  const res=R.cars.map((c,i)=>({pos:i+1,you:c.you,name:c.name,label:c.label,drv:c.drvName,fin:c.you?100:100+i,dnf:null,md:c.md,cls:'moto'})).sort((a,b)=>a.fin-b.fin);const rc=R.rc;R=null;raceResults(rc,res,'drive',{len:rc.km*1000});ok(s.mr80[pr.k].done&&s.mr80[pr.k].pos===1,'место из заезда — в итог');}
{const s=load('lamborghini-1980-04');s.cash=1e9;s.m=0;ok(/нужен гоночный мотоцикл 125/.test(mserDo82(s,1980,'wc125',true).toLowerCase()),'в чемпионат мира 125 — без мотоцикла нельзя');
  ok(rbBuild82(s,125)===''&&rbBuild82(s,250)===''&&!rbReady82(s,125),'КБ строит гоночные 125 и 250 см³');RACE_ACT.mrHire82({k:'mr82_kork_ballington'});ok((s.mdrv82||[]).length===1,'нанят мотогонщик: '+(mrid82((s.mdrv82||[])[0])||{}).n);
  ok(mserDo82(s,1980,'wc125',true)===''&&mserDo82(s,1980,'wc250',true)===''&&mserDo82(s,1980,'prod',true)==='','записаны: чемпионат мира 125 и 250, серийные');ok(mserN82(s,1980)===3,'серий мото — '+mserN82(s,1980)+' из '+MCAP82[6]);
  let e=null;try{for(let i=0;i<11;i++){G.pending=[];step();}}catch(x){e=x;}ok(!e,'год ходом — без ошибок'+(e?': '+e.stack.slice(0,200):''));const D=Object.keys(G.mr80).filter(k=>G.mr80[k].done);const w=D.filter(k=>/^wc/.test(k));ok(w.length>=8,'этапы чемпионата мира пройдены: '+w.map(k=>k.replace('-1980','')+' '+G.mr80[k].cls+' → '+(G.mr80[k].pos||'сход')).join(', '));
  ok(Object.keys(G.mrPts80||{}).length>0||w.every(k=>G.mr80[k].pos>10||!G.mr80[k].pos),'очки: '+JSON.stringify(G.mrPts80));ok(!G.models.some(m=>m.rb82),'гоночный мотоцикл в модельном ряду не лежит');
  const by={};D.forEach(k=>{const b=k.split('~')[0],d=G.mr80[k].drv;if(d!=='mrtest')by[b+'|'+d]=(by[b+'|'+d]||0)+1;});ok(Object.values(by).every(n=>n<=2),'гонщик в день — не больше двух классов');
  ok(D.some(k=>/^pr-/.test(k)),'гонки серийных: '+D.filter(k=>/^pr-/.test(k)).join(', '));}
{const s=load('honda-1971-04');const r=mrYear80(1971).find(x=>x.s==='tt'),h=motoRaceCard80(s);ok(r.cl.every(q=>/side/i.test(q[0])||clsCc80(q[0])>0),'у всех классов TT 1971 есть объём: '+r.cl.map(clsTxt82).join(', '));ok(/CB750/.test(h),'карточка «Хонды» 1971 рисуется');
  const c=s.models.find(m=>m.name==='CB750');ok(!!mrClassFor80(r,c),'CB750 — в классе серийных TT 1971: '+mrClassFor80(r,c));}
console.log(fails?'FAILED '+fails:'ok');
`);
