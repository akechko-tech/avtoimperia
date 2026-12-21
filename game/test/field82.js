// 0.82 · календарь и серии: 82.2, 82.5 — поле серий и «Формулы-1» по истории, допуск машин по правилам серии. node test/field82.js
process.env.SAVES=require('path').join(__dirname,'saves');
require('./harness.js')(`
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};
const z=require('zlib'),fs=require('fs');
const load=f=>{G=migrate(JSON.parse(z.gunzipSync(Buffer.from(fs.readFileSync(process.env.SAVES+'/'+f+'.txt','utf8').trim().replace(/^AVTZ:/,''),'base64')).toString()));G.pending=[];return G;};
const US=new Set(MKL82.us.split(','));const ev=(id,y,i)=>ser81Race(ser81Rounds(id,y)[i],SER81_BY[id+'|'+y][i]);
// ---- допуск
{const s=load('lamborghini-1980-04'),g=s.models.find(m=>m.name==='350 GT'),h=s.models.find(m=>m.name==='Humber');
  ok(/американский/.test(serCarWhy82(g,s,'nascar',1980)),'«350 GT» в NASCAR: '+serCarWhy82(g,s,'nascar',1980));ok(/советские/.test(serCarWhy82(g,s,'n_su_s',1980)),'«350 GT» в чемпионат СССР: '+serCarWhy82(g,s,'n_su_s',1980));
  ok(!ser81Cars(s,'nascar',1980).length&&!raceCarsFor(s,ev('nascar',1980,8)).length,'на этап NASCAR 1980 у «Ламборгини» машин нет');ok(serCarWhy82(g,s,'n_btcc',1980)!=='','«350 GT» в BTCC: '+serCarWhy82(g,s,'n_btcc',1980));
  ok(!ser81Avail(s,1981).includes('nascar'),'NASCAR 1981 не предлагают');
  // поле NASCAR 1980
  const rc=ev('nascar',1980,8),F=raceField(rc,s,1,[]);ok(F.length>=30,'NASCAR 1980 ('+rc.name+'): в поле машин '+F.length);
  const bad=F.filter(e=>!US.has(e.name));ok(!bad.length,'марки — только американские: '+[...new Set(F.map(e=>e.name))].join(', ')+(bad.length?' · чужие: '+bad.map(e=>e.name).join():''));
  const n=F.map(e=>e.drvName);ok(['Ричард Петти','Дейл Эрнхардт','Кейл Ярборо'].every(x=>n.includes(x)),'гонщики — из NASCAR: '+n.slice(0,10).join(', '));ok(!n.some(x=>/Прост|Лауда|Пике|Мэнселл/.test(x)),'звёзд «Формулы-1» нет');
  LIVE82=1;const V=raceField(rc,s,1,[]);LIVE82=0;ok(V.length>=12&&V.length<=15,'в живом заезде — '+V.length+' машин');ok(V.every(e=>e.spec&&byId(BODIES,e.md.clsb82||e.md.b).closed),'облик соперников — закрытый седан');
  // «Формула-1» 1980, Бразилия
  const br=RACES.find(r=>r.id==='brgp'&&r.y===1980),B=raceField(br,s,1,[]),m=B.map(e=>e.drvName+' ('+e.name+')');
  ok(['Рене Арну (Renault)','Алан Джонс (Williams)','Нельсон Пике (Brabham)','Ален Прост (McLaren)','Джоди Шектер (Ferrari)'].every(x=>m.includes(x)),'Бразилия 1980: '+m.slice(0,26).join(', '));
  ok(!m.some(x=>/Мэнселл|Hobbs|Росберг \\(Williams|Lancia|Espada/.test(x)),'чужих нет');ok(m.some(x=>/Жабу. \\(Renault/.test(x)),'Жабуи — Renault');const d=B.find(e=>/Анджелис/.test(e.drvName));ok(d&&d.name==='Lotus','де Анджелис — Lotus');ok(!B.some(e=>e.priv),'частника на серийной машине нет');
  LIVE82=1;const L=raceField(br,s,1,[]).map(e=>e.drvName);LIVE82=0;ok(L.length===14&&['Арну','Джонс','Пике','Прост','Шектер'].every(x=>L.some(q=>q.includes(x))),'живой заезд: '+L.join(', '));}
// ---- серии других стран
{newGame('renault','fr','T','normal');const s=G;s.y=1976;const i=ser81Rounds('n_su_s',1976).length?0:-1;if(i===0){const rc=ev('n_su_s',1976,0),F=raceField(rc,s,1,[]);ok(F.length>=12&&F.every(e=>MKC82[e.name]==='ru'),'чемпионат СССР 1976: '+F.length+' машин, '+[...new Set(F.map(e=>e.name))].join(', ')+': '+F.slice(0,6).map(e=>e.drvName).join(', '));}
  for(const [id,y] of [['n_btcc',1979],['n_atcc',1973],['n_dtm',1991],['transam',1970],['imsa',1984],['canam',1968],['champ',1962],['n_drm',1978]]){if(!ser81Rounds(id,y).length)continue;const F=raceField(ev(id,y,0),s,1,[]);const mk=new Set(serMakes82(id,y));ok(F.length>=12&&F.every(e=>mk.has(e.name)||rosterIds82(id,y).size),id+' '+y+': '+F.length+' — '+F.slice(0,5).map(e=>e.drvName+' ('+e.name+')').join(', '));}}
// ---- американская марка: седан — в NASCAR, спортивная и старая — нет
{const s=load('ford-gt40-1966-05');const gt=s.models.find(m=>m.name==='GT40'),mu=s.models.find(m=>m.name==='Mustang');ok(/спортивная/.test(serCarWhy82(gt,s,'nascar',1966)),'GT40 в NASCAR: '+serCarWhy82(gt,s,'nascar',1966));ok(serCarWhy82(mu,s,'transam',1966)==='','«Мустанг» в Trans-Am 1966 — допущен');
  const F=raceField(ev('nascar',1966,10),s,1,[]);ok(!F.some(e=>e.name==='Ford'),'своей марки «Ford» среди соперников нет — у игрока «Форд»: '+[...new Set(F.map(e=>e.name))].join(', '));}
// ---- чемпионат мира спортивных машин: все этапы, поле, чемпион — после последнего (82.33 п. 5)
{const s=load('ford-gt40-1966-05');const L=champRaces('wsc',1966).sort((a,b)=>rcDays82(a).s-rcDays82(b).s);ok(L.length===7,'1966: этапов — '+L.length+': '+L.map(r=>r.name+' ('+MONTHS[r.m]+(r.noplay82?', без карты':'')+')').join(', '));
  ok(L[L.length-1].id==='lemans'||/Ле-Ман/.test(L[L.length-1].name),'последний этап — '+L[L.length-1].name);const F=raceField(RACES.find(r=>r.id==='lemans'&&r.y===1966),s,3,[]);ok(F.length>=30&&F.some(e=>e.name==='Ferrari')&&F.some(e=>e.name==='Porsche'),'Ле-Ман 1966: '+F.length+' машин — '+F.slice(0,12).map(e=>e.drvName+' ('+e.name+')').join(', '));
  const m=L.find(r=>/Монц/.test(r.name));ok(m&&(m.noplay82||m.map81),'1000 км Монцы 1966 — '+(m?m.km+' км, '+(m.map81||'без карты'):'нет'));let e=null;try{for(let i=0;i<4;i++){G.pending=[];step();}}catch(x){e=x;}ok(!e,'ход летом 1966 — без ошибок'+(e?': '+e.message:''));
  const ch=G.season['wsc-1966'];ok(ch&&ch.done,'зачёт 1966 закрыт после Ле-Мана: чемпион — '+(ch&&ch.win)+', этапов в зачёте '+(ch?ch.races.length:0));
  ok(WSC82_R.length>=300&&!SER81_R.slice(-WSC82_R.length).some(r=>r[0]!=='wsc'),'этапов 1953–1992 — '+WSC82_R.length+', дописаны в конец');}
// ---- чемпионат США — один, без NASCAR и IMSA
{const C=id=>{const i=SER81_R.findIndex(r=>r[0]===id&&r[1]===1980&&r[7]==='us');return raceChamps(ser81Race(SER81_R[i],i)).join();};ok(C('nascar')==='nascar'&&C('imsa')==='imsa'&&C('champ')==='champ','этапы NASCAR, IMSA и CART 1980 — каждый в своём чемпионате: '+[C('nascar'),C('imsa'),C('champ')].join(' / '));
  const I=y=>raceChamps(RACES.find(r=>r.id==='indy'&&r.y===y)).join('+');ok(I(1955)==='champ+wc','«Инди» 1955 — чемпионат США и «Формула-1»: '+I(1955));ok(I(1980)==='champ'&&I(1998)==='irl','«Инди» 1980 — CART, 1998 — IRL: '+I(1980)+', '+I(1998));
  ok(CHAMPS.champ.title(1965)==='Чемпион USAC 1965'&&CHAMPS.champ.name(1952)==='Национальный чемпионат AAA','титул — по году: '+CHAMPS.champ.title(1965)+', '+CHAMPS.champ.name(1952));}
// ---- один человек — одна машина
{newGame('ferrari','it','T','normal');const s=G,bad=[];for(const [id,ys] of [['indy',[1955,1962,1970,1985]],['lemans',[1966,1984]]])for(const y of ys){const rc=RACES.find(r=>r.id===id&&r.y===y);if(!rc)continue;const N=(fld82(rc,s,1)||[]).map(t=>nmKey82(t.d82.n));if(new Set(N).size<N.length)bad.push(id+y);}ok(!bad.length,'в поле «Инди» и Ле-Мана нет одного гонщика дважды'+(bad.length?': '+bad.join():''));}
// ---- «Инди» и ярлыки (82.4, 82.14)
{newGame('renault','fr','T','normal');const s=G;for(const [y,w] of [[1960,'Джим Ратманн'],[1962,'Роджер Уорд']]){const rc=RACES.find(r=>r.id==='indy'&&r.y===y),F=raceField(rc,s,1,[]);ok(F.length>=30&&F[0]&&F.some(e=>e.drvName===w)&&!F.some(e=>/Трипс|Laureau|Лоро|Armagnac|Макларен|McLaren/.test(e.drvName)),'«Инди» '+y+': '+F.length+' машин, '+F.slice(0,8).map(e=>e.drvName+' ('+e.name+')').join(', '));}
  const tg=(id,y)=>raceChamps(RACES.find(r=>r.id===id&&r.y===y)).map(c=>champShort82(c,y)).join('+');ok(tg('indy',1950)==='AAA+Ф-1'&&tg('indy',1960)==='USAC+Ф-1'&&tg('indy',1985)==='CART'&&tg('usgp',1961)==='Ф-1','ярлыки: Инди 1950 — '+tg('indy',1950)+', 1960 — '+tg('indy',1960)+', 1985 — '+tg('indy',1985)+', Гран-при США 1961 — '+tg('usgp',1961));}
// ---- расчёт этапа идёт всем полем, победитель по истории получает прибавку
{newGame('ford','us','T','normal');const s=G;s.y=1980;s.m=3;s.rdept=6;s.cash=1e9;s.reg81={1980:{nascar:{fee:0,t:1}}};ser81Inject(s);const rc=RACES.find(r=>r.ser81==='nascar'&&r.y===1980&&r.m===3);s.models[0].b='b74';s.models[0].status='prod';s.models[0].launched=(1978-1895)*12;let N=0,w={};
  for(let i=0;i<40;i++){const R0=raceCalc({rc,mode:'calc',entries:[{drv:'petty',md:s.models[0],prep:2,tyre:'soft',gear:0}]});N=R0.res.length;const q=R0.res[0];w[q.drv]=(w[q.drv]||0)+1;}ok(N>=30,'итог этапа: '+N+' строк');console.log('победители 40 расчётов ('+rc.name+'): '+Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x.join(' ')).join(', '));}
// ---- чемпионаты 1961–1999 без игрока: чемпион и Кубок против истории
if(!process.env.QUICK){newGame('renault','fr','T','normal');const s=G;let c=0,n=0,out=[];for(let y=1961;y<=1999;y+=2){const L=RACES.filter(r=>r.y===y&&(WC_IDS[y]||[]).includes(r.id));if(!L.length)continue;const pt={};s.y=y;s.season={};s.cres={};L.forEach(rc=>{s.m=rc.m;simRace(s,rc);const w=s.cres[rc.key];pt[w.w]=(pt[w.w]||0)+1;});const tb=champTable(s,'wc',y)[0],h=Object.entries(F1S82[y]).sort((a,b)=>a[1][0]-b[1][0])[0][0];n++;if(tb&&tb.n===h)c++;out.push(y+' '+(tb?tb.n:'—')+(tb&&tb.n===h?'':' ('+h+')'));}
  ok(c/n>=.5,'Кубок марок как в истории: '+c+' из '+n+' — '+out.join('; '));}
console.log(fails?'FAILED '+fails:'ok');
`);
