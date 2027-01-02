// 0.89 (89.9, 89.11, 89.16, 89.18): достижения — честный счёт, уровни гонок, две лестницы, чемпионаты по сериям, рассказ о той же марке
require('./_sv83.js');
require('./harness.js')(`{${PRE83}
try{
 const LV=['world','major','regional','club'],IMGK=new Set(Object.keys(IMG89));
 // 89.11: уровень есть у каждой гонки игры, и он назван в правилах, а не взят по умолчанию
 {const has=i=>Object.prototype.hasOwnProperty.call(RLV89.ids,i),miss=new Set();if(typeof jr84On==='function')try{jr84On();}catch(e){}let n=0;
  for(const r of RACES){n++;const l=raceLvOf89(r);if(!LV.includes(l))miss.add(r.key);const id=raceId89(r.key);if(!RLV89.keys[r.key]&&![id,id.split('-')[0],id.split('|')[0]].some(has))miss.add(r.key);}
  CK(n>1200&&!miss.size,'уровень у каждой гонки календаря ('+n+'): '+[...miss].slice(0,5).join());
  const mm=(typeof MRACES80!=='undefined'?MRACES80:[]).filter(r=>!LV.includes(raceLv89('mr|'+r.k,r.n)));CK(!mm.length,'и у мотогонок');
  CK(raceLv89('s81_loc_84_7650-1900','Клубная гонка')==='club'&&raceLv89('lemans-1970')==='world'&&raceLv89('sebring-1955')==='major'&&raceLv89('glidden-1907')==='regional'&&raceLv89('kaiser-1907')==='world','уровни известных гонок');
  CK(raceLv89('s81_champ_10-1925','Culver City 250')==='major'&&raceLv89('s81_champ_10-1975','Trenton 200')==='major','чемпионат США — значимый во все годы');
  CK(/lv89 world/.test(lvTag89(RACES.find(r=>r.id==='monaco'))),'метка уровня');}
 // партия автора: октябрь 1908
 const s=LOAD('duryea-1908-10'),F=wBy89(s,'firm'),M=wBy89(s,'me');
 CK(F.all===4,'у фирмы 4 победы: '+F.all);CK(M.all===48,'у гонщика 48: '+M.all);CK(M.world===4,'мировых 4: '+M.world);CK(M.club===22,'клубных 22: '+M.club);
 CK(LV.reduce((a,l)=>a+M[l],0)===M.all&&LV.reduce((a,l)=>a+F[l],0)===F.all,'сумма по уровням равна числу побед');
 CK(achVal80(s,'wins')===4,'прежний счёт «побед» — победы фирмы');
 CK(!titL89(s).length&&achVal80(s,'titles')===0&&!Object.keys(s.ach89).some(k=>/:t:|^titles$/.test(k))&&s.ach80.titles===-1,'чемпионатов 0: «Гонщик года» и «Король …» — не чемпионаты');
 {const sp=achSpec89(s,'me:club',achLvl89(s,'me:club'));CK(sp&&sp.n===10&&sp.num==='10'&&sp.head==='Клубных побед:'&&/^Кем был: /.test(sp.lines[2]),'карточка «10 клубных побед»: '+JSON.stringify(sp&&sp.lines));}
 {const b=JSON.stringify(wBy89(s,'me'));s.raceLog.push({y:1908,key:'s81_loc_84_9999-1908',name:'Клубная гонка: проба',model:'x',place:1,drv:'MS',works:''});const c=wBy89(s,'me');CK(c.club===23&&c.world===4&&c.regional===JSON.parse(b).regional&&c.major===JSON.parse(b).major,'клубная победа двигает только клубную лестницу');
  s.raceLog.push({y:1908,key:'ormond-1908b',name:'Проба нанятого',model:'MSM 20',place:1,drv:'Барни Олдфилд',team:[1]});CK(wBy89(s,'firm').all===5&&wBy89(s,'me').all===49,'победа нанятого пилота — только фирме');
  s.raceLog.push({y:1908,key:'elgin-1908b',name:'Проба своя',model:'MSM 20',place:1,drv:'MS',team:[1]});CK(wBy89(s,'firm').all===6&&wBy89(s,'me').all===50,'своя победа на машине своей фирмы — в обе');
  s.raceLog.splice(0,40);CK(wBy89(s,'me').all===50,'журнал обрезан — счёт не уменьшился');const n=s.wa89.length,q=migrate(JSON.parse(JSON.stringify(s)));CK(q.wa89.length===n&&wBy89(q,'me').all===50,'счёт переживает сохранение');}
 // новая ступень: карточка, а не газета; старая партия не засыпает карточками
 {const q=LOAD('duryea-1908-10');CK(!(q.achShow89||[]).length,'при загрузке старой партии поздравлений нет');const p0=q.pending.length;for(let i=0;i<2;i++)q.raceLog.push({y:1908,key:'vanderbilt-190'+(4+i)+'z',name:'Кубок Вандербильта',model:'MSM 20',place:1,drv:'MS',team:[1]});achCheck80(q);
  CK(q.pending.length===p0&&(q.achShow89||[]).some(a=>a[0]==='firm:world'&&a[1]===1),'3 мировые победы фирмы — новая ступень: '+JSON.stringify(q.achShow89));
  const w=JSON.stringify(q.ach89);achCheck80(q);CK(JSON.stringify(q.ach89)===w,'повторная проверка ничего не выдаёт');
  const L=q.ach89['firm:world'];q.ach80.wins=3;delete q.ach89;achCheck80(q);CK(q.ach89o===3&&achLvl89(q,'old:all')===3&&keys89(q).includes('old:all'),'уже выданная ступень общего счёта остаётся');void L;
  const sp=achSpec89(q,'old:all',achLvl89(q,'old:all'));CK(sp&&!sp.hist&&/мировых/.test(sp.lines.join()),'и показывает разбивку без исторического сравнения: '+(sp&&sp.lines.join(' | ')));}
 // данные лестниц
 {const bad=[],S=WST89;DRV89.forEach(r=>{if(!r[11].length||!/^https?:/.test(r[11][0]))bad.push(r[3]+' без источника');if(!LV.includes(r[0])||!S.includes(r[1]))bad.push(r[3]+' ступень');const nx=S[S.indexOf(r[1])+1];if(r[5]!=null&&(r[5]<r[1]||nx&&r[5]>=nx&&!(r[13]>=4)))bad.push(r[3]+' '+r[1]+'/'+r[5]);});CK(!bad.length,'гонщики: источник и своя ступень: '+bad.slice(0,4).join('; '));}
 {const bad=[];BRL89.forEach(r=>{const S=BSTEP89[r[0]],nx=S&&S[S.indexOf(r[1])+1];if(!r[10].length)bad.push(r[3]+' без источника');if(r[4]!=null&&(r[4]<r[1]||nx&&r[4]>=nx))bad.push(r[3]+' '+r[0]+' '+r[1]+'/'+r[4]);if(/двигател|Offenhauser|^США|^Германия/.test(r[3]))bad.push('не марка: '+r[3]);});CK(!bad.length,'марки: источник, марка, итог не дотягивает до следующей ступени: '+bad.slice(0,4).join('; '));}
 CK(DRV89.find(r=>r[3]==='Ален Прост'&&r[0]==='world'&&r[1]===50&&/FW15C/.test(r[8]))&&DRV89.find(r=>r[3]==='Марио Андретти'&&r[0]==='major'&&r[1]===50)&&DRV89.find(r=>r[3]==='Нед Джарретт'&&r[0]==='regional'&&r[1]===50&&r[5]===50),'50 побед: Прост, Андретти, Джарретт');
 CK(!DRV89.some(r=>r[0]==='club'&&/Амвег/.test(r[3]))&&DRV89.find(r=>r[0]==='club'&&r[1]===100&&/161/.test(r[14])),'клубная лестница: 100 — Дэвенпорт с подписью');
 CK(!ACH80_MS.length,'прежний список «кто и когда дошёл» (рассказы о чужих марках) убран');
 // 89.16: чемпионаты по сериям; таблица ТЗ
 {const has=(ser,k,n,nm)=>{const r=TT89[ser][k].find(x=>x[0]===nm);return !!r&&r[1].length===n;};const T=[['aaa','d',1,'Dario Resta'],['aaa','d',2,'Jimmy Murphy'],['aaa','d',2,'Rodger Ward'],['aaa','d',3,'Louis Meyer'],['aaa','d',3,'Ted Horn'],['aaa','d',4,'Mario Andretti'],['aaa','d',7,'A.J. Foyt'],['f1','d',1,'Phil Hill'],['f1','d',3,'Jackie Stewart'],['f1','d',4,'Alain Prost'],['f1','d',5,'Juan Manuel Fangio'],['f1','m',1,'Vanwall'],['f1','m',2,'Cooper'],['f1','m',7,'Lotus'],['f1','m',9,'Ferrari'],['nascar','d',1,'Red Byron'],['nascar','d',2,'Herb Thomas'],['nascar','d',3,'Lee Petty'],['nascar','d',7,'Richard Petty'],['wrc','d',4,'Juha Kankkunen'],['wrc','m',2,'Audi'],['wrc','m',3,'Fiat'],['wrc','m',10,'Lancia'],['etrc','d',5,'Steve Parrish'],['n_ar_tc','d',9,'Juan Gálvez'],['aaa','d',3,'Rick Mears'],['aaa','d',3,'Al Unser'],['aaa','d',3,'Bobby Rahal']];
  const miss=T.filter(t=>!has(t[0],t[1],t[2],t[3]));CK(!miss.length,'таблица чемпионов ТЗ: '+miss.map(t=>t[3]+' '+t[2]+' (есть '+((TT89[t[0]][t[1]].find(x=>x[0]===t[3])||[0,[]])[1].length)+')').join(', '));
  CK(Object.keys(TT89).every(x=>TTSRC89[x]||/^n_/.test(x)),'источник у серий: '+Object.keys(TT89).filter(x=>!TTSRC89[x]).join());}
 {const q=LOAD('duryea-1908-10');q.titles.push({y:1909,id:'aaa',name:'Чемпион Америки 1909',w:1});const T=titL89(q);CK(T.length===1&&T[0].ser==='aaa'&&T[0].kind==='firm','титул AAA — марке');achCheck80(q);CK(q.ach89['firm:t:aaa']===0&&!q.ach89['me:t:aaa'],'карточка AAA: марка — 1');
  q.titles.push({y:1950,id:'wc',name:'Чемпион мира 1950',w:1});achCheck80(q);CK(q.ach89['firm:t:aaa']===0&&q.ach89['firm:t:f1']===0&&achVal80(q,'titles')===1,'титулы двух серий не складываются; «чемпион мира» — только мировой');
  for(let y=1951;y<1960;y++)q.titles.push({y,id:'wc',name:'x',w:1});const sp=achSpec89(q,'firm:t:f1',achLvl89(q,'firm:t:f1'));CK(sp.n===10&&/не было ни у кого/.test(sp.lines.join(' ')),'10 титулов Ф-1 у марки — такого не было: '+sp.lines.join(' | '));
  const s3=achSpec89(q,'firm:t:f1',5);CK(s3.n===7&&s3.brand==='Lotus','7 титулов Ф-1 у марки — Lotus: '+s3.brand);}
 {const q=LOAD('duryea-1908-10');for(let y=1904;y<1908;y++)q.titles.push({y,id:'gp',name:'Марка сезона '+y+' по версии прессы',w:.5});achCheck80(q);CK(!keys89(q).some(k=>/:t:|^titles$/.test(k))&&!titOf89(q,'firm','gp').length,'«Марка сезона» от прессы — не чемпионат: карточки нет');}
 // 89.18: рассказ и сравнение — об одной марке, числа полностью, у каждой ступени есть картина или своя машина
 {const bad=[];let n=0;const q=LOAD('duryea-1908-10'),K=['cars','motos','records','air','export','share'].concat(...['firm','me'].map(w=>LV.map(l=>w+':'+l)),['me:t:aaa','me:t:f1','firm:t:f1','firm:t:wrc','me:t:nascar','me:all','firm:all']);
  for(const c of ['us','uk','fr','de','it','se','cz','ru','jp','kr','cn','in']){q.country=c;q.racer.nat=c;q.rec={lsr:{v:210.5,who:'MS',y:1908,m:3,t:1908.3,md:null}};K.forEach(k=>def89(k).st.forEach((x,i)=>{n++;const h=pick89(q,k,i),sp=achSpec89(q,k,i);if(!sp){bad.push(k+i+' пусто');return;}
    if(h&&sp.hist.who!==h.who)bad.push(k+x+' рассказ о другом');if(h&&h.story&&!sp.hist.story.startsWith(h.story))bad.push(k+x+' чужой рассказ');if(/тыс|млн/.test(sp.num+sp.lines.join()))bad.push(k+x+' сокращение: '+sp.lines.join('|'));
    if(sp.lines.length!==3||/undefined|NaN|null/.test(JSON.stringify([sp.lines,sp.brand,sp.head,sp.num,sp.plate,sp.plate2,sp.mine.text,sp.hist||''].map(x=>x||''))))bad.push(k+x+' '+JSON.stringify(sp.lines)+sp.plate);if(sp.img&&!IMGK.has(sp.img))bad.push('нет в списке картин '+sp.img);
    if(!sp.plate||!sp.brand)bad.push(k+x+' без таблички');if(sp.lines.some(l=>l.length>64))bad.push('длинно: '+sp.lines.find(l=>l.length>64));if(rar89(k,i)[0]!==sp.rare||rar89(k,i)[1]!==sp.metal)bad.push('металл');}));}
  CK(!bad.length,n+' карточек: '+[...new Set(bad)].slice(0,6).join('; '));CK(achSpec89(q,'cars',1).num.replace(/\\s/g,'')==='10000','число полностью: '+achSpec89(q,'cars',1).num);}
 // 89.9 п. 6, 89.18 п. 7: грамматика и сравнение равного с равным
 {const G8=[['Эй Джей Фойт','Эй Джей Фойта'],['Дарио Реста','Дарио Ресты'],['Эл Ансер-младший','Эла Ансера-младшего'],['Жак Вильнёв-ст.','Жака Вильнёва-ст.'],['Элишка Юнкова','Элишки Юнковой'],['Мишель Мутон','Мишель Мутон'],['Генри Сигрейв','Генри Сигрейва'],['Педро де ла Роса','Педро де ла Росы']].filter(x=>gen89(x[0])!==x[1]);CK(!G8.length,'родительный падеж имён: '+G8.map(x=>x[0]+' → '+gen89(x[0])).join());
  const q=LOAD('duryea-1908-10'),sp=(k,i)=>achSpec89(q,k,i);CK(!/мотогонк/i.test([].concat(sp('me:world',3).sub).join()),'следующая ступень автогонщика — автогонщик: '+sp('me:world',3).brand);
  CK(/мировая победа фирмы/.test(sp('firm:world',0).mine.text)&&/^Ваша 10-я клубная победа/.test(sp('me:club',3).mine.text),'уровень — в словах о своей победе');CK(sp('me:regional',3).sc==='sedan','у NASCAR в щите — закрытая машина');
  CK(/^Кем была: /.test(sp('me:club',1).lines[2])||sp('me:club',1).brand!=='ЮНКОВА','«Кем была»');const T=Object.keys(TT89).filter(x=>!/^Титулов /.test(def89('me:t:'+x).head));CK(!T.length,'в заголовке титулов сказано, что посчитано: '+T.join());
  const tx=JSON.stringify([DRV89.map(r=>[r[3],r[6],r[10],r[12],r[14]]),BRL89.map(r=>[r[8],r[9],r[11]])]),bad=[/Порядок побед/,/учтённ/i,/сверк|источник|не проверен/i,/Trophy/,/-liter/,/Харроун/,/на гору на /].filter(x=>x.test(tx));CK(!bad.length,'служебных пометок и латиницы в рассказах нет: '+bad.join());}
 {const q=LOAD('duryea-1908-10');q.country='ru';const sp=achSpec89(q,'motos',2);CK(sp.brand==='Урал'&&sp.y>1940&&/марки «Урал»/.test(sp.lines[0])&&/с 1941 года/.test(sp.lines[1]),'марка без года машины — облик её времени, а не года партии: '+sp.brand+' '+sp.y+' '+sp.lines.join(' | '));}
 // вывоз старой партии считается с первого месяца после загрузки: давно достигнутое не поздравляем
 {const q=LOAD('honda-1971-04');q.exMax80=250000;achCheck80(q);CK(!(q.achShow89||[]).some(a=>a[0]==='export')&&q.ach89.export===1,'старая партия: за прежний вывоз поздравления нет');}
 {const q=LOAD('duryea-1908-10');const o=pick89(q,'me:regional',3);CK(o&&o.t==='drv'&&o.lv==='regional','пилот на карточке — с того же уровня');const L=achRows89(q,'me:regional',3),z=L.find(x=>x.id!==o.id);q.ach89c={['me:regional|3']:z.id};CK(pick89(q,'me:regional',3).id===z.id,'сравнение можно выбрать самому');}
 {const q=LOAD('duryea-1908-10');q.racer.aev={'reims-gb-1909':{place:1,y:1909,m:7},x:{place:2,y:1909,m:7}};CK(keys89(q).includes('me:air')&&achLvl89(q,'me:air')===0,'победа за штурвалом — своя лестница');const sp=achSpec89(q,'me:air',0);CK(sp.brand==='БЛЕРИО'||/Blériot/.test(sp.brand),'первая победа в небе — Blériot: '+sp.brand+' | '+sp.lines.join(' | ')+' | '+sp.mine.text);}
 {const q=LOAD('duryea-1908-10'),h=achCardHTML80(q);CK(/id="fc-ach80"/.test(h)&&/48/.test(h)&&(h.match(/data-act="ach89s"/g)||[]).length>=5,'коллекция в «Империи»: щиты и счёт');tab='log';CK(/fc-ach80/.test(vLog()),'стоит в «Империи»');CK(/мировых 4/.test(ownLic88(q))&&/клубных 22/.test(ownLic88(q)),'лицензия — с разбивкой');
  let ok=1;const o0=openSheet;openSheet=x=>{if(/undefined|NaN/.test(x))ok=0;};keys89(q).forEach(k=>achSheet89(q,k));openSheet=o0;CK(ok,'листы лестниц без пустых мест');
  const R=rb81Rows(q);CK(R.some(r=>/за рулём до фирмы/.test(r.n))&&R.every((r,i)=>!i||R[i-1].tier<=r.tier),'«Гонки»: победы до фирмы подписаны, порядок — по уровню');}
 for(const [n,g] of [['Ален Прост','Алена Проста'],['Джим Кларк','Джима Кларка'],['Ники Лауда','Ники Лауды'],['Элишка Юнкова','Элишки Юнковой'],['Мишель Мутон','Мишель Мутон'],['Ричард Петти','Ричарда Петти'],['Хельмер Карлссон','Хельмера Карлссона'],['Пит Де Паоло','Пита Де Паоло']])CK(gen89(n)===g,'падеж: '+gen89(n)+' / '+g);
}catch(e){CK(false,'ошибка: '+(e&&e.stack||e));}
END('ach89');}`);
