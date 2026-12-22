// 0.82 · календарь и серии: 82.1, 82.19 п. 2, 82.25 — гонка в свой месяц, занятые дни и предел гонщика, заявка заранее, гость на этап,
// «пенсия» Икса. На трёх сохранениях автора. node test/drvcal82.js
process.env.SAVES=require('path').join(__dirname,'saves');
require('./harness.js')(`
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};
const z=require('zlib'),fs=require('fs');
const load=f=>{G=migrate(JSON.parse(z.gunzipSync(Buffer.from(fs.readFileSync(process.env.SAVES+'/'+f+'.txt','utf8').trim().replace(/^AVTZ:/,''),'base64')).toString()));G.pending=[];return G;};
const over=(s)=>{const bad=[];Object.keys(s.dc82||{}).forEach(id=>{const L=s.dc82[id].slice().sort((a,b)=>a[1]-b[1]);for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(sameMeet82(a[0],b[0]))continue;const t=travel82(a[3],b[3],b[5]);if(b[1]-a[2]<t)bad.push(id+': '+a[0]+' → '+b[0]);}});return bad;};
// ---- «Ламборгини», апрель 1980
{const s=load('lamborghini-1980-04');ok(s.y===1980&&s.m===3,'сохранение: апрель 1980');
  // номера этапов серий съехали между пробами 0.81: пройденное должно остаться пройденным
  {const L=s.raceLog.filter(r=>r.y===1980&&/^s81_nascar/.test(r.key)),bad=L.filter(r=>{const rc=raceByKey(r.key);return !rc||!r.name.endsWith(rc.name.split(': ').pop())||s.raceDone[r.key]===undefined;});ok(L.length>=12&&!bad.length,'этапы NASCAR 1980 из журнала — те же этапы календаря: '+L.length+(bad.length?', не те: '+bad.map(r=>r.name).slice(0,3).join('; '):''));
   ok((s.dc82.p80_1318||[]).filter(x=>x[5]===1980).length>=10,'старты Грана 1980 года — в его календаре: '+(s.dc82.p80_1318||[]).filter(x=>x[5]===1980).length+' (в журнале — 15)');}
  const may=RACES.filter(r=>r.y===1980&&r.m===4);ok(may.length>=2&&may.every(r=>!raceOpen(r,s)),'майские гонки в апреле не открыты: '+may.length);
  const m0=new Set(Object.keys(s.raceDone));s.tm.auto=true;s.tm.cap=1e9;step();G.pending=[];
  const went=Object.keys(G.raceDone).filter(k=>!m0.has(k)).map(raceByKey);ok(went.every(r=>r&&r.y===1980&&r.m===3),'ход апреля: ни одной гонки мая ('+went.length+' проведено)');
  const ix=drv82('ickx');ok(!drvRetired(G,'ickx')&&ix.to>=1985,'Икс снова в строю: карьера до '+ix.to);
  const le=RACES.find(r=>r.id==='lemans'&&r.y===1980);ok(le&&!drvWhy82(G,'ickx',le),'Икса можно заявить на Ле-Ман 1980');
  ok(!drvRetired(G,'piquet')&&!drvRetired(G,'andretti'),'Пике и Андретти в 1980 году не на пенсии');}
// ---- занятые дни
{newGame('ferrari','it','T','normal');const s=G;s.y=1980;s.m=4;s.drivers=['lauda','gvilleneuve'];
  const mk=(k,d,h,t,ex)=>{const rc=Object.assign({id:k,key:k+'-1980',y:1980,m:+d.slice(5,7)-1,c:h,host:h,t:t||'circuit',km:200,name:k},ex||{});PASS80[rc.key]={d};RACES.push(rc);return rc;};
  const a=mk('qa','1980-05-18','fr'),b=mk('qb','1980-05-18','us'),c=mk('qc','1980-05-19','it'),d=mk('qd','1980-05-20','it'),e=mk('qe','1980-05-19','us');
  dcAdd82(s,'lauda',a);ok(/занят: 18 мая/.test(drvBusy82(s,'lauda',b)),'в тот же день — занят: '+drvBusy82(s,'lauda',b));
  ok(/не успеет/.test(drvBusy82(s,'lauda',c))&&!drvBusy82(s,'lauda',d),'Франция 18-го → Италия 19-го — не успеет, 20-го — успеет');ok(/дорог/.test(drvBusy82(s,'lauda',e)),'через океан за день — нет');
  ok(travel82('fr','us',1955)===8&&travel82('fr','us',1965)===3,'океан: до 1960 года 8 дней, в шестидесятых 3');
  ok(meCtx80(b,()=>drvOut(s,'lauda'))&&!drvOut(s,'lauda'),'в заявку на гонку того же дня не попадает, вне заявки — в строю');
  const M=meCtx80(b,()=>availDrivers(s));ok(M.every(x=>!drvWhy82(s,x.id,b)),'приглашённых занятых нет');}
// ---- предел в год и чужая дисциплина
{newGame('ferrari','it','T','normal');const s=G;s.y=1980;s.drivers=['lauda'];ok(yLim82(s,'lauda',1980)>=15&&yLim82(s,'lauda',1980)<=22,'«Формула-1» 1980: предел '+yLim82(s,'lauda',1980));
  ok(yLim82(s,'petty',1980)>=31&&yLim82(s,'petty',1980)<=36,'NASCAR 1980: предел '+yLim82(s,'petty',1980));ok(yLim82(s,'clark',1965)>=28&&yLim82(s,'clark',1965)<=36,'Кларк 1965: предел '+yLim82(s,'clark',1965)+' (в истории 34 старта)');
  ok(yLim82(s,'rohrl',1984)<=14,'раллист 1984: предел '+yLim82(s,'rohrl',1984));
  const n=ser81Race(ser81Rounds('nascar',1980)[5],SER81_BY['nascar|1980'][5]);PASS80[n.key]={d:'1980-04-20'};
  ok(discPen82(drv82('lauda'),n)>=.08&&discPen82(drv82('petty'),n)===0,'Лауда в NASCAR слабее, Петти — в полную силу');
  const G1=meCtx80(n,()=>availDrivers(s)).slice(0,12);ok(G1.length>5&&G1.every(d=>rosterIds82('nascar',1980).has(d.id)&&/США|^$/.test(d.nat)),'гость на этап NASCAR 1980 — из участников серии: '+G1.slice(0,6).map(d=>d.n).join(', '));
  const f=RACES.find(r=>r.y===1980&&(WC_IDS[1980]||[]).includes(r.id)&&r.m>4);ok(f&&!meCtx80(f,()=>availDrivers(s)).some(d=>d.id==='prost'||d.id==='piquet'),'на Гран-при 1980 Проста и Пике разово не нанять — они в своих командах');
  const lo=RACES.filter(r=>r.y===1980).slice(0,40);lo.forEach(r=>dcAdd82(s,'lauda',r));let i=0;while(drvYear82(s,'lauda',1980).length<yLim82(s,'lauda',1980))dc82(s).lauda.push(['z'+i+++'-1980',0,0,'it','f1',1980]);ok(/сезон полон/.test(drvLimit82(s,'lauda',f)),'предел года выбран — '+drvLimit82(s,'lauda',f));}
// ---- усталость
{newGame('ferrari','it','T','normal');const s=G;s.y=1980;s.m=5;s.drivers=['lauda'];const rc=RACES.find(r=>r.y===1980&&r.m===5&&!r.match&&!r.ser81),D=rcDays82(rc);ok(tired82(s,'lauda',rc)===0,'отдохнувший — в полной форме');
  dc82(s).lauda=[30,22,16,10,4].map((k,i)=>['t'+i+'-1980',D.a-k,D.a-k,'it','f1',1980]);ok(Math.abs(tired82(s,'lauda',rc)-.02)<1e-9,'пять стартов за пять недель — −2 % мастерства');}
// ---- «Форд», май 1966
['ford-gt40-1966-05','ford-gt40-1966-05-after-lemans'].forEach((f,q)=>{const s=load(f);const le=RACES.find(r=>r.id==='lemans'&&r.y===1966);ok(s.m===4&&!raceOpen(le,s),f+': Ле-Ман 1966 в мае не едут (месяц гонки — '+MONTHS[le.m]+')');
  if(!q){ok(raceStatus(le,s)[0]==='Заявки принимают'||!entCan82(le,s),'на Ле-Ман в мае — заявка: '+raceStatus(le,s)[0]);const r=entAdd82(s,le);ok(r&&entOf82(s,le),'заявка подана заранее: '+(entOf82(s,le)||{e:[]}).e.map(e=>e.drv).join(', '));
    ok(raceItem(le,s).includes('Заявка подана'),'на карточке — «Заявка подана»');step();G.pending=[];ok(G.m===5&&!G.raceDone[le.key],'июнь: гонка ждёт своего месяца');step();ok(G.raceDone[le.key]!==undefined,'не поехали сами — команда проехала Ле-Ман в июне: место '+G.raceDone[le.key]);}
  else{const c0=s.cash,ch=s.chal;ok(ch&&ch.acc&&ch.rk==='monaco-1966','пари на Монако висит в сохранении');step();ok(!G.chal||G.chal.rk!=='monaco-1966','ход вперёд — пари закрыто');ok(G.log.some(l=>/Пари с Ferrari на .*выиграно/.test(l.t||l.text||JSON.stringify(l))),'пари на Монако выиграно по итогу гонки');}});
// ---- партия помощника: год без нарушений календаря
{const s=load('lamborghini-1980-04');s.y=1979;s.m=11;s.tm.auto=true;s.tm.cap=1e9;s.dc82={};s.dcm82=1;s.reg81['1980']=s.reg81['1980']||{};let n=0;try{for(let i=0;i<13;i++){G.pending=[];step();}}catch(e){ok(false,'ход: '+e.message);}
  const o=over(G);ok(!o.length,'за год на помощнике ни у кого двух гонок в один день и гонок ближе дороги'+(o.length?': '+o.slice(0,4).join('; '):''));
  const L=G.raceLog.filter(r=>r.y===1980&&r.cls!=='moto');const by={};Object.keys(G.dc82).forEach(id=>{const k=G.dc82[id].filter(x=>x[5]===1980).length;if(k)by[id]=k;});
  ok(Object.keys(by).every(id=>by[id]<=yLim82(G,id,1980)),'гонок у пилотов за 1980 год — в пределах: '+Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>(drv82(x[0])||{n:x[0]}).n+' '+x[1]).join(', ')+' · всего гонок '+L.length);}
// ---- 82.19 п. 1: серии — по ступени отдела
{const s=load('lamborghini-1980-04');const O=serOver82(s,1980);ok(serCap82(s)===5&&O&&O.W.length>5,'апрель 1980: записано серий '+(O?O.W.length:0)+', предел ступени — '+serCap82(s));const K=serKeep82(s,O);
  ok(/Оставьте 5/.test(serCard80(s)),'карточка «Серии сезона» просит выбрать, что оставить');ACT.serKeep82&&0;step();G.pending=[];ok(serOn82(G,1980).length===5&&K.every(id=>serJoined80(G,1980,id)),'после хода остались 5: '+serOn82(G,1980).map(id=>serNm82(id,1980)).join(', '));
  ok(G.log.some(l=>/Сняты с сезона 1980/.test(JSON.stringify(l))),'снятые серии — строкой в журнале');
  ok(!K.includes('nascar')&&K.every(id=>serHasCar82(G,id,1980)),'место в отделе — серии, где есть своя машина: '+K.join(', '));
  {const h=vRace(),shown=RACES.filter(r=>r.y===1980&&raceShown80(r,G));ok(/Не показаны этапы серий/.test(h)&&!shown.some(r=>r.ser81&&!serJoined80(G,1980,r.ser81)&&!G.raceLog.some(x=>x.key===r.key)),'в календаре нет этапов чужих серий: карточек '+shown.length);
   ok(!/[\u3040-\u9fff]/.test(RACES.filter(r=>r.y===1980).map(r=>r.name).join()),'названия этапов без иероглифов');}
  const off=O.W.find(id=>!K.includes(id)&&SER81_DEF[id]),r=RACES.find(x=>x.ser81===off&&x.y===1980&&x.m>G.m);ok(!r||!raceEligible(r,G),'на этап снятой серии не заявиться ('+off+')');
  }
{newGame('ford','us','T','normal');const s=G;s.y=1962;s.m=9;s.cash=1e8;s.models.forEach(m=>m.status='prod');s.rdept=0;ok(/Гоночную мастерскую/.test(ser81Do(s,'nascar',1963)),'без отдела в серию не записаться');
  s.rdept=1;ok(ser81Do(s,'nascar',1963)===''&&/1 серию из 1/.test(ser81Do(s,'champ',1963)),'мастерская ведёт одну серию: '+ser81Do(s,'champ',1963));
  ok(seatMax82(s)>=3,'мест для пилотов');}
// ---- 82.34 п. 2: сценарий о Ле-Мане — команда в чемпионате мира спортивных машин, остальное — решение игрока
{legDiff='normal';legMake(legById('gt40'));const s=G,o=serOn82(s,1965);ok(o.join()==='wsc','сценарий «GT40», 1965: серии по умолчанию — '+o.join());s.reg81={1965:{champ:{fee:0,t:1}}};SER82_C.clear();ok(serOn82(s,1965).includes('champ')&&serOn82(s,1965).includes('wsc'),'чемпионат USAC — если игрок решил сам');
  const n=RACES.filter(r=>r.y===1966&&(r.ser81==='wsc'||wsc80Is(r))).length;ok(n>=7,'этапов чемпионата марок 1966 года — '+n);}
// ---- «Дакар» — в январе своего года; месяцев плотнее трёх гонок нет (решение автора 8 декабря); грузовик не донор для формулы
{const by={};RACES.filter(r=>r.id==='dakar'||r.y>=1979).filter(r=>!r.match&&!r.ser81&&!r.heat81&&!r.reg81&&!/^q[a-e]$/.test(r.id)).forEach(r=>{const k=r.y+'-'+r.m;by[k]=(by[k]||0)+1;});ok(Object.values(by).every(n=>n<=3),'с «Дакаром» в январе — не больше трёх гонок в месяце');
  const D=RACES.find(r=>r.key==='dakar-1979');ok(D.m===0&&D.y===1979,'«Дакар» 1979 (старт 26 декабря 1978) — январь 1979');
  const s=load('faw-1962-05');ok(!RACES.filter(r=>r.y===1962&&!r.match&&formulaRace(r)).some(r=>raceCarsFor(s,r).some(m=>!isMoto(m)&&isTruck(m))),'Первый автозавод, 1962: «Цзефан» на Гран-при не предлагают');}
console.log(fails?'FAILED '+fails:'ok');
`);
