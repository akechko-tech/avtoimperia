// 0.89 (89.13): цветной значок у каждой строки итогов — цвет кузова из заезда; расчёт без заезда, список заявленных, таблицы сезона
require('./_sv83.js');require('./_race83.js');
require('./harness.js')(`{${PRE83}${RPRE83}
try{
 // поле машин заезда — как их видел экран
 let CARS=null;{const f0=finishRace;finishRace=function(q){if(R&&!R.done)CARS=R.cars.slice();return f0.apply(this,arguments);};}
 const hex=c=>String(c||'').toLowerCase();
 const entry=md=>[{drv:'me',md,prep:2,tyre:'hard',gear:0}];
 const prep=(y,seed)=>{SEED(seed);newGame('ford','us','T','normal');G.cash=1e9;G.rdept=5;G.y=y;G.pending=[];const md=G.models[0],a=aiCarMd(y,'');['e','g','c','k','w','b','t'].forEach(k=>{if(a[k])md[k]=a[k];});return md;};
 const carOf=r=>CARS.find(o=>!!o.you===!!r.you&&o.num===r.num&&o.name===r.name&&(o.you||o.drvName===r.drv));
 const names={};
 for(const [y,re] of [[1903,/.*/],[1909,/vanderbilt|targa|./],[1937,/.*/],[1965,/.*/],[1985,/.*/]]){
  const RC=RACES.filter(r=>r.y===y&&!r.moto&&!r.air&&!r.match&&!r.dx&&!r.rec&&r.t!=='record');let pick=[RC.find(r=>r.id==='vanderbilt'),RC.find(r=>/gp|monaco|lemans|gb19/.test(r.id)),RC.find(r=>r.t==='road'||r.t==='gp'),RC.find(r=>r.t==='oval')].filter(Boolean);pick=[...new Set(pick)].slice(0,3);CK(pick.length>=2,y+': гонки есть');
  let dnf=0;
  for(const rc of pick){const md=prep(y,y+pick.indexOf(rc));G.m=rc.m;CARS=null;lastRace=null;startRace({rc,mode:'sim',entries:entry(md)});
   const L=lastRace;if(!L){CK(false,y+' '+rc.id+': нет итогов');continue;}const rows=L.res.concat(L.mres||[]);
   CK(rows.length>=4&&rows.every(r=>r.col89&&r.col89.length===4),y+' '+rc.id+': значок у всех строк ('+rows.length+')');
   const diff=rows.filter(r=>{const o=carOf(r);return !o||hex(o.spec3.color)!==r.col89[0];});CK(!diff.length,y+' '+rc.id+': цвет значка = цвет кузова в заезде '+diff.map(r=>r.name+' '+r.col89[0]+'≠'+((carOf(r)||{}).spec3||{}).color).join(', '));
   CK(rows.every(r=>d89Note(r.col89).length>8&&/[.]$/.test(d89Note(r.col89))),y+' '+rc.id+': у каждого значка — фраза');
   dnf+=rows.filter(r=>r.dnf).length;rows.forEach(r=>{names[y+'|'+r.name]=[r.col89,d89Note(r.col89)];});}
  console.log('  '+y+': '+pick.map(r=>r.id).join(', ')+' — сошедших '+dnf);}
 // сошедшие — тоже со значком (сход задан нарочно)
 {const md=prep(1909,5),rc=RACES.find(r=>r.id==='vanderbilt'&&r.y===1909);G.m=rc.m;RACE83(rc,{entries:entry(md)});const cars=R.cars.slice();cars.forEach((c,i)=>{if(i%2)c.dnf='мотор';else c.fin=1000+i;c.prog=c.dnf?100:1e9;});CARS=null;finishRace(false);
  const rows=lastRace.res;CK(rows.filter(r=>r.dnf).length>=2&&rows.every(r=>r.col89),'Вандербильт 1909: у сошедших значок есть');
  const by=n=>rows.find(r=>r.name===n&&!r.priv);['De Dietrich','Austro-Daimler','Itala','Isotta Fraschini','Mercedes','FIAT','Benz','ALCO','Locomobile'].forEach(n=>{const r=by(n);if(r)console.log('   '+n+': '+r.col89[0]+' '+d89Note(r.col89));});
  const me=rows.find(r=>r.you);CK(me&&me.col89[0]===hex(carOf(me).spec3.color),'у своей машины — её цвет: '+(me&&me.col89[0]));}
 // фразы
 CK(d89Note(['#fff','#fff','n','de'])==='Белый — цвет Германии.'&&d89Note(['#fff','#fff','n','fr'])==='Синий — цвет Франции.','фраза о цвете страны');
 CK(Object.keys(COUNTRIES).every(c=>D89_NAT[c]),'фраза есть для каждой страны: '+Object.keys(COUNTRIES).filter(c=>!D89_NAT[c]));
 CK(/class="d89 hist"/.test(d89Tag(['#000000','#000000','h','Mercedes|1903']))&&d89Note(['#000000','#000000','h','Mercedes|1903'])===MARKS88.find(r=>r[0]==='Mercedes'&&r[1]===1903)[4],'историческая раскраска отмечена и подписана');
 // окраска «только Индианаполиса» — не на других трассах
 {const i=RACES.find(r=>r.id==='indy'&&r.y===1913),o=RACES.find(r=>r.y===1913&&r.id!=='indy'&&r.t==='road');CK(mark88Of(1913,i.m,'Sunbeam','','',i)&&!mark88Of(1913,o.m,'Sunbeam','','',o),'Sunbeam 1913: серый — только в Индианаполисе');}
 // список заявленных = поле на старте (имена, порядок цветов) и таблица сезона
 for(const [y,re] of [[1906,/./],[1937,/./],[1965,/./]]){const md=prep(y,40+y),rc=RACES.find(r=>r.y===y&&!r.moto&&!r.air&&r.t!=='record'&&!r.dx&&!r.match&&raceChamps(r).length)||RACES.find(r=>r.y===y&&r.t==='road');G.m=rc.m;
  const setup={rc,mode:'sim',entries:entry(md)},L=d89List(G,rc,setup),list=[...L.html.matchAll(/data-d89="([^"]*)"[^>]*><\\/i>([^<]*)</g)].map(m=>[m[2],m[1].split('~')[0],m[1].split('~')[1]]);
  SEED(999+y);CARS=null;startRace(setup);const grid=CARS.map(o=>{const t=d89Of(o,rc);return [o.drvName,t[0],t[1]];}),key=a=>a.map(x=>(x[0]==='Вы'?'*':x[0])).sort().join();
  const mine=G.racer?'':meHead82(G);const norm=a=>a.map(x=>[x[0]===mine||x[0]==='Вы'?'*':x[0],x[1],x[2]].join('|')).sort().join(';');
  CK(L.n===grid.length&&norm(list)===norm(grid),y+' '+rc.id+': список заявленных совпал с полем ('+L.n+'/'+grid.length+')'+(norm(list)===norm(grid)?'':' '+norm(list)+' ≠ '+norm(grid)));
  const s=G,rows=lastRace.res;
  raceChamps(rc).forEach(id=>{const tb=champTable(s,id,rc.y);CK(tb.every(r=>d89Mq(s,r.n,rc.y).length>=4),y+' '+id+': значок у каждой марки');tb.forEach(r=>{const q=rows.find(x=>!x.priv&&!x.you&&x.name===r.n);if(q)CK(d89Mq(s,r.n,rc.y)[0]===q.col89[0],y+' зачёт '+r.n+': цвет из заезда');});CK(champBlock(s,id,rc.y).split('class="d89').length-1>=Math.min(5,tb.length),y+' '+id+': значки в карточке чемпионата');});
  const D=dchTable(s,y);if(D.length){CK((dchMini(s,y).match(/class="d89/g)||[]).length>=Math.min(4,D.length),y+': значки в личном зачёте');CK(D.slice(0,6).every(r=>{const q=rows.find(x=>x.drv===r.n);return !q||d89Dr(s,r.id,r.n,r.mq,y)[0]===q.col89[0];}),y+': цвет гонщика — из заезда');}}
 // расчёт без заезда: фирма и гонщик
 {const md=prep(1909,77),rc=RACES.find(r=>r.id==='vanderbilt'&&r.y===1909);G.m=rc.m;lastRace=null;startRace({rc,mode:'calc',entries:entry(md)});const rows=lastRace.res;CK(rows.every(r=>r.col89),'расчёт без заезда (фирма): значок у всех ('+rows.length+')');
  const me=rows.find(r=>r.you);CK(me.col89[0]===hex(modelSpec(md,2,1909,{country:G.country,num:1}).color),'расчёт: свой цвет — как у машины заезда');
  const me2=rows.filter(r=>!r.you&&!r.priv&&r.name==='Mercedes')[0];CK(!me2||me2.col89[2]==='h','расчёт: у Mercedes — историческая раскраска');}
 // частник на машине игрока — цвет этой машины
 {const md=prep(1909,3),rc=RACES.find(r=>r.y===1909&&r.t==='hill')||RACES.find(r=>r.y===1909&&r.t==='road');G.m=rc.m;md.status='prod';md.totalSold=5000;md.paint='#5a2a86';const e={you:false,priv:1,pmy:md.id,spec:1,name:G.company,label:md.name,drvName:'Мистер Келлер',drvId:null,md,prep:0,color:md.paint,tc:G.country};
  const t=d89Of(d89Pseudo(e,rc),rc);CK(t[0]==='#5a2a86'&&t[2]==='y','частник на вашей машине: '+t);}
 // путь гонщика: расчёт по договору (calc84) и обычный
 {SEED(5);racerNew('custom','uk',1967,'Тест','normal');G.pending=[];racerBuy(0);G.pending=[];let n=0,m=0;for(const rc of RACES.filter(r=>r.y===1967&&!r.moto&&!r.air)){G.m=rc.m;if(!racerStatus(rc,G)[2]||!racerPrivOk(rc))continue;G.cash=1e9;lastRace=null;const e=racerRaceMd(G,rc);startRace({rc,mode:'calc',racer:1,entries:[{drv:'me',md:e,prep:1,tyre:'soft',gear:0,works:''}]});if(!lastRace)continue;n++;if(lastRace.res.every(r=>r.col89))m++;if(n>=3)break;}CK(n>0&&n===m,'гонщик, расчёт: значок у всех ('+m+' из '+n+')');}
 // старая партия без памяти цветов
 {LOAD('duryea-1908-10');delete G.col89;CK(d89Mq(G,'Mercedes',1908)[2]==='h'&&d89Mq(G,'Неизвестная',1908)[2]==='u'&&d89Mq(G,G.company,1908).length>=4,'без памяти цветов — по марке и стране');const s=migrate(JSON.parse(JSON.stringify(G)));CK(s.col89===undefined,'старая партия открывается');}
 // 89.14 п. 2: вес кубка Вандербильта
 CK(/30 фунтов серебра \\(около 13,6 кг\\)/.test(AWARDS.vanderbilt.note)&&!/10,5 кг/.test(AWARDS.vanderbilt.note),'вес кубка Вандербильта');
}catch(e){CK(false,'ошибка: '+(e&&e.stack||e));}
END('dot89');}`);
