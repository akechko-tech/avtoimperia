// 0.81 · трассы: 81.19 п. 1, 81.22, 81.38 п. 1, 3, 5, 81.46 — место в ралли, отдельные Гран-при, серии на следующий год, боксы соперников,
// «Хунци» на «Инди», напоминания о гонках. node test/races81.js
require('./harness.js')(`
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};openRaceResult=()=>{};showPaper=()=>{};celebrate=()=>{};
// 81.22: «Вольво» 1932 — «Сезон Гран-при: Нет» → Монако не зовёт; «Звать» — зовёт
{newGame('volvo','se','T','normal');const s=G;s.y=1932;s.m=2;s.cash=1e7;s.models.forEach(m=>m.status='prod');
  const mon=RACES.find(r=>r.y===1932&&r.id==='monaco');ok(mon&&gpAlone81(mon),'Монако 1932 — отдельный Гран-при (вне чемпионатов)');
  s.ser80={1932:{gp:false}};ok(!raceEligible(mon,s)&&/Не зовём/.test(raceStatus(mon,s)[0]),'«Сезон Гран-при: Нет» — Монако не зовёт: '+raceStatus(mon,s)[0]);
  const ns=nextStep(s);ok(!/Монако/.test(ns.text),'«Дальше» без Монако: '+ns.text.slice(0,60));
  ok(!adviceList(s).some(t=>/Монако/.test(t.text)),'«Дела» без Монако');
  s.ser80={1932:{gp:false,gpx:true}};ok(raceEligible(mon,s),'«Отдельные Гран-при: Звать» — зовёт');
  s.ser80={};s.y=1931;s.m=10;const h=serCard80(s).replace(/<[^>]+>/g,' ');
  ok(/Отдельные Гран-при вне серий/.test(h)&&/Ещё за рубежом:[^.]*AAA/.test(h)&&!/AAA[^—]*Едем/.test(h),'«Серии сезона»: строка отдельных Гран-при; AAA — не предлагается, «за рубежом» с причиной');}
// 81.38 п. 1: «Едем» прошлого года держится
{newGame('rao','cn','T','normal');const s=G;s.ser80={1961:{gp:true,euro:true}};ok(serJoined80(s,1962,'euro')===true&&serJoined80(s,1963,'euro')===true,'«Едем» 1961 → 1962 и 1963');
  s.ser80[1962]={euro:false};ok(serJoined80(s,1962,'euro')===false&&serJoined80(s,1963,'euro')===false,'сменил на «Нет» в 1962 — «Нет» и дальше');}
// 81.38 п. 5: «Хунци» (серийный люкс) на «Инди» 1962 — не допущена; у китайского завода так же, как у всех
{newGame('rao','cn','T','normal');const s=G;s.y=1962;s.m=4;s.models.forEach(m=>m.status='prod');
  const indy=RACES.find(r=>r.y===1962&&/Индианаполис/.test(r.name));ok(indy&&!raceCarsFor(s,indy).length,'«Инди» 1962: серийные машины завода КНР не допущены');}
// 81.38 п. 3: в боксы — по следующему кругу, а не по остатку гонки
{const T={len:5000,cfg:{laps:60},raceLen:300000};ok(pitNext81(T,250000)===5750&&pitNext81(T,3000)===3000,'«до следующей возможности» — круг с запасом, на последнем круге — остаток');}
// 81.46: без допущенной машины о Гран-при не напоминают; formulaTip в «Делах» нет; запись — «возможность»
{newGame('lamborghini','it','T','normal');const s=G;s.y=1966;s.m=7;s.cash=1e7;s.rdept=3;s.models.forEach(m=>m.status='prod');
  const A=adviceList(s);ok(!A.some(t=>/Гран-при/.test(t.text)),'«Ламборгини» 1966 без формульной машины — ни совета о Гран-при, ни formulaTip');
  const de=RACES.find(r=>r.key==='degp-1966');const st=raceStatus(de,s);ok(!st[2]&&!/мотоцикл/.test(st[0]),'карточка Гран-при Германии: запись закрыта, причина — '+st[0]);
  const t={icon:'🏁',text:'Открыта запись на гонку «X». Победа — слава марке и покупатели.'};ok(tipOpp(t),'совет «Открыта запись» — возможность');
  ok(!tipOpp({icon:'🏁',text:'«Тип 1» уступает сопернику'}),'совет «уступает сопернику» с тем же значком — не возможность');}
// 81.46 п. 2–3: две открытые записи — одной строкой; «Гонки сезона» — ближайшая своя
{newGame('renault','fr','T','normal');const s=G;s.y=1925;s.m=5;s.cash=1e7;s.models.forEach(m=>m.status='prod');
  const R=raceOpenMine81(s);const A=adviceList(s),t=A.find(x=>x.icon==='🏁'&&/^Открыта запись/.test(x.text));
  ok(R.length>=1&&t&&/^Открыта запись/.test(t.text)&&tipOpp(t)/* 0.82: запись на старт — только в месяц гонки */,'открытые записи ('+R.length+'): '+(t?t.text.slice(0,90):'—'));
  const nx=raceNextMine81(s);const line=raceAutoLine(s);ok(nx&&/ближайшая ваша/.test(line),'«Гонки сезона»: '+(nx?nx.name:'нет своих гонок'));}
// 81.38 п. 6: у завода КНР на рынке пилотов — свои заводские испытатели (имена вымышленные), растут с гонками; у других стран их нет
{newGame('rao','cn','T','normal');const s=G;s.y=1960;const L=availDrivers(s).filter(d=>d.cn81&&!d.real81);ok(L.length>=2&&L.every(d=>/вымышлен/.test(d.note)),'КНР 1960: испытатели на рынке пилотов — '+L.map(d=>d.n).join(', '));
  const d=L[0],sk0=d.sk;for(let i=0;i<10;i++)drvAfterRace(s,{name:'x',key:'x'},[{you:1,drvId:d.id,pos:5}]);ok(d.sk>sk0,'после 10 гонок мастерство выросло: '+sk0+' → '+d.sk);
  newGame('ford','us','T','normal');G.y=1960;ok(!availDrivers(G).some(x=>x.cn81),'у американской марки китайских испытателей нет');}
// П-2, 4.17: мировой рекорд мотоцикла после 1929 года — по таблице FIM
ok(Math.round(mrecWR(1962))===361&&Math.round(mrecWR(1979))===513&&Math.round(mrecWR(1999))===518&&Math.round(mrecWR(1928))===201,'рекорд мотоцикла: 1928 — 201, 1962 — 361, 1979 — 513, 1999 — 518 (сделано в 0.80, 43m3-records80.js) км/ч');
// «Бруклендс» 1.3.1-Б: 18 митингов BARC с датами, главный заезд, гандикап
{const L=RACES.filter(r=>r.id==='brooklands'&&!r.heat81);ok(L.length===18&&L.every(r=>r.bk81&&/BARC/.test(r.name)&&r.km<200&&PASS80[r.key]&&PASS80[r.key].d&&PASS80[r.key].w),'«Бруклендс»: '+L.length+' сезонов в календаре  — митинг BARC, дата и победитель в паспорте, заезд короче 200 км');
  const r07=L.find(r=>r.y===1907),r29=L.find(r=>r.y===1922);ok(r07.m===6&&PASS80[r07.key].d==='1907-07-06'&&!r07.hcp81&&r29.hcp81,'1907 — 6 июля, без форы (заезд по классам); 1922 — Lightning Short Handicap, гандикап');}
// 81.38: гонки Китая — Гран-при Макао 1954–1999, ралли Гонконг — Пекин; пилоты Гонконга и КНР у завода КНР
{const M=RACES.filter(r=>r.id==='macau81');ok(M.length===46&&M.find(r=>r.y===1983).win.includes('Сенна'),'Гран-при Макао: '+M.length+' лет, 1983 — '+M.find(r=>r.y===1983).win);
  const H=RACES.filter(r=>r.id==='hkbj81').map(r=>r.y);ok(H.join()==='1985,1986,1987,1993,1994,1995,1996','ралли Гонконг — Пекин: '+H.join(', '));
  newGame('rao','cn','T','normal');const s=G;s.y=1965;s.m=9;s.models.forEach(m=>m.status='prod');const m65=M.find(r=>r.y===1965);
  ok(raceShown80(m65,s),'Макао 1965 приходит заводу КНР');s.y=1990;const m90=M.find(r=>r.y===1990);ok(!raceCarsFor(s,m90).length&&/Формулы-3/.test(raceStatus(m90,s)[0]),'Макао 1990 — только «Формула-3»: '+raceStatus(m90,s)[0]);
  // решение автора 14.12: своя машина «Формулы-3» / Formula Pacific — проект КБ, с ней Макао открыт
  s.rdept=2;s.cash+=1e9;{const PV=formPreview(s,'m_f383');ok(PV&&!PV.why&&/Формулы-3/.test(formulaCardHTML(s)||''),'Макао 1990: проект «Машина „Формулы-3“» в «Формульной машине»'+(PV&&PV.why?' — '+PV.why:''));}
  s.formula=s.formula||{};s.formula.m_f383={y:1989,m:0};ok(raceCarsFor(s,m90).length>0&&formulaOk(s,m90,raceCarsFor(s,m90)[0]),'Макао 1990 — со своей машиной «Формулы-3» допуск есть');
  s.y=1978;const m78=M.find(r=>r.y===1978);ok(m78&&!raceCarsFor(s,m78).length,'Макао 1978 — машина «Формулы-3» не подходит, нужна Formula Pacific');s.formula.m_fp74={y:1977,m:0};ok(raceCarsFor(s,m78).length>0,'Макао 1978 — с машиной Formula Pacific допуск есть');
  const m75=M.find(r=>r.y===1975);if(m75){s.y=1975;delete s.formula.m_fp74;ok(raceCarsFor(s,m75).length>0,'Макао 1975 — свободная формула (машин 1,6 л не набралось)');}
  s.y=1980;s.formula={};const P80=availDrivers(s).filter(d=>d.real81&&d.nat!=='Китай');ok(!P80.length,'пилоты Гонконга и Макао у завода КНР — не раньше 1985 года (решение автора 14.12): '+P80.map(d=>d.n).join(', '));
  s.y=1986;const P=availDrivers(s).filter(d=>d.real81).map(d=>d.n);ok(P.some(n=>/Лу Нинцзюнь/.test(n))&&P.some(n=>/Лью/.test(n)),'пилоты 1986 у завода КНР: '+P.join(', '));}
console.log(fails?'FAILS '+fails:'ALL OK');if(fails)process.exitCode=1;
`);
