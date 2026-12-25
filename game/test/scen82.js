// 0.82 · сценарии и медиа: 82.34 — цель сценария и ставка противостояния сразу после гонки; 82.17, 82.4, 82.14, 82.33 п. 4 — тексты и газеты.
//   Сохранения автора — «Форд Мотор» 1966 года.
//   node game/test/scen82.js
global.__S=require('./saves.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;BOTS_OFF=true;START1895=false;
  let SHEET='',PAPER=[];openSheet=h=>{SHEET=h;};{const f0=showPaper;showPaper=function(p){PAPER.push(p);};}
  const race=(key,pos,rvPos)=>{const s=G,rc=raceByKey(key),md=s.models.find(m=>m.legRace)||s.models[0],res=[];
    res.push({you:true,pos,fin:pos*100,drv:'Джим Кларк',drvId:'clark',md,label:md.name,prep:1,num:1});if(rvPos)res.push({name:riv81Side(s).rv,pos:rvPos,fin:rvPos*100,drv:'Лоренцо Бандини'});
    res.sort((a,b)=>a.pos-b.pos);SHEET='';PAPER=[];raceResults(rc,res,'sim',{len:rc.km*1000});return rc;};
  // сохранение автора после Ле-Мана 1966: звезда — при загрузке, ставка — в конце месяца
  {G=migrate(__S.read('ford-gt40-1966-05-after-lemans'));const s=G;CK(s.leg.st[0]===1&&s.leg.st[1]===1&&s.leg.st[2]===1/* 83.41: 1965 и 1966 подряд — третья звезда */,'сохранение после Ле-Мана: цели отмечены при загрузке — '+JSON.stringify(s.leg.st));
   CK((s.log||[]).some(l=>/Сценарий: ★ взята/.test(l.text)),'строка в журнале');
   s.pending=[];step();CK(s.riv.acts[3].st===2&&s.log.some(l=>/фронт взят — гонка/.test(l.text)),'ставка противостояния за Ле-Ман 1966 — получена');}
  // сохранение до Ле-Мана: гонка — и сразу карточка, газета, звезда, ставка
  {G=migrate(__S.read('ford-gt40-1966-05'));const s=G;s.pending=[];CK(s.leg.st[0]===0,'до гонки цель не взята');
   const X=s.riv.acts[3],c0=s.cash;race('lemans-1966',1,4);
   CK(s.leg.st[0]===1,'победа в Ле-Мане 1966 — цель взята сразу');CK(X.st===2&&s.cash-c0>=X.stake,'ставка '+X.stake+' — в кассе сразу после гонки');
   CK(/Цель взята:/.test(SHEET)&&/Ле-Мана/.test(SHEET)&&/Ferrari — 4-е место: фронт ваш, ставка \\+/.test(SHEET),'итоги гонки: цель и ставка');
   CK(s.leg.st[2]===1||/★★★ .*1 из 2/.test(SHEET),'итоги гонки: ход цели «две победы подряд»');
   CK(PAPER.some(p=>/Цель сценария «[^»]+» взята/.test(p.text)&&/фронт ваш/.test(p.text)),'газета о победе говорит о цели и противостоянии');
   const c1=s.cash,n=s.log.filter(l=>/★ взята/.test(l.text)).length;s.pending=[];step();CK(s.log.filter(l=>/Сценарий: ★ взята/.test(l.text)).length===1,'цель отмечена один раз');}
  {G=migrate(__S.read('ford-gt40-1966-05'));const s=G;s.pending=[];race('lemans-1966',3,1);CK(s.leg.st[0]===0&&s.riv.acts[3].st===3&&/фронт за соперником, ставка −/.test(SHEET),'третье место за Ferrari: цель не взята, фронт проигран — видно в итогах');}

  // 82.17: тексты
  CK(carsWord(153000,1)==='мотоциклов'&&carsWord(127000)==='машин'&&carsWord(2432)==='машины'&&/153 тыс\\. мотоциклов/.test(soldLine80({msold:153002})+soldLine80({sold:1,msold:153002})),'после «тыс.» — родительный множественного: '+soldLine80({sold:175003,msold:153002}));
  {G=migrate(__S.read('ford-gt40-1966-05-after-lemans'));const s=G;const J=JSON.stringify([s.titles,s.trophies,s.kings,s.papers,s.log]);CK(!/undefined/.test(J),'старая партия: «undefined» в титулах, кубках, газетах и журнале нет');
   CK(s.titles.some(t=>/^Король суперкаров 196[45]/.test(t.name)),'титул 1964 года назван: '+s.titles.filter(t=>/^king-/.test(t.id)).map(t=>t.name).join(', '));
   const cup=k=>(s.trophies.find(t=>t.rk===k)||{}).sub||'';CK(!/вы за рулём/.test(cup('bgp-1965')+cup('itgp-1965')+cup('usgp-1965')),'кубки Великобритании, Италии и США 1965 — имя того, кто в журнале: '+cup('bgp-1965'));
   const C=champCar82(s,'wsc',1966);CK(C&&C.md&&/GT40/.test(C.n)&&C.win===3,'машина чемпионата марок 1966 — '+(C&&C.n)+', побед '+(C&&C.win));CK(/GT40/.test(champPaper82(s,'wsc',1966).caption||''),'подпись снимка: '+champPaper82(s,'wsc',1966).caption);
   CK(paperOwnModel({kicker:'Команда'},s)&&/GT40/.test(paperOwnModel({kicker:'Команда'},s).name),'заметка «Команда» — с гоночной машиной, а не «Пинто»');}
  for(const g of SEGK)CK(!!KING_SEG[g],'титул класса '+g);
  {const s=G,rc=raceByKey('lemans-1966'),md=s.models.find(m=>m.legRace),row={you:true,player:true,drvId:'clark',drv:'Джим Кларк',pos:1,fin:200,md,label:'GT40'};
   const P=racePaper(rc,[row,{pos:2,name:'Ferrari',fin:206.2}],row,30,'',awardOf(rc,s));
   CK(/вручают устроители гонки; оркестр играет «Марсельезу»/.test(P.text),'«вручают устроители», «играет „Марсельезу“»');
   CK(/Как было в истории: в 1966 году победили Брюс Макларен и Крис Эймон/.test(P.text)&&!/По хронике/.test(P.text),'экипаж 1966 года — во множественном числе и по-русски');
   CK(/^Джим Кларк на/.test(P.deck)&&!/лично/.test(P.deck+P.caption),'«Еду сам» на машине Кларка — в газете Кларк: '+P.deck);
   CK(/отставание 3 мин 0[56] с на полной дистанции \\(в заезде — 6,2 с\\)/.test(P.text),'отставание — и на дистанции, и в заезде: '+(P.text.match(/отставание[^.]*\\./)||[''])[0]);
   const me=Object.assign({},row,{drvId:'me',drv:'Вы'});CK(/^Генри Форд II/.test(racePaper(rc,[me],me,1,'',null).deck),'хозяин 1966 года — не Генри Форд-старший: '+racePaper(rc,[me],me,1,'',null).deck);}
  {const n=racePassNote80(raceByKey('indy-1960'));CK(!/карточк|сезон:|Championship/.test(n)&&/чемпионат USAC 1960 года/.test(n),'«Инди» 1960: '+n);}
  CK(Object.keys(PASS80).every(k=>!/карточк|…|\\bS\\d|season/.test(passCh82(PASS80[k].ch)+passWx82(PASS80[k].wx))),'служебных пометок паспорта в газете нет');
  {const L=DRIVERS.filter(d=>d.from<=2000&&/[A-Za-z]{3}/.test(d.n));CK(L.length<=2,'пилоты — по-русски, латиницей: '+L.map(d=>d.n).join(', '));CK(DRIVERS.filter(d=>d.id==='h_farman'||d.id==='p80_16').length===1,'дубль Фармана убран');}
  // 82.4: призы по серии и году
  {const aw=(k)=>awardOf(raceByKey(k),G);const i=SER81_R.findIndex(r=>r[0]==='nascar'&&r[1]===1980),n=awardOf(ser81Race(SER81_R[i],i),G);CK(n.by==='NASCAR'&&!/AAA|ассоциац/.test(n.cup+n.by),'этап NASCAR 1980: '+n.cup+' · '+n.by);
   const j=y=>{const q=SER81_R.findIndex(r=>r[0]==='champ'&&r[1]===y);return awardOf(ser81Race(SER81_R[q],q),G).by;};CK(/AAA/.test(j(1950))&&/USAC/.test(j(1960))&&/CART/.test(j(1980)),'чемпионат США: '+[1950,1960,1980].map(j).join(' / '));
   CK(RACES.every(r=>!(r.y>1955&&/AAA|Американской автомобильной ассоциации/.test(JSON.stringify(awardOf(r,G))))),'«AAA» после 1955 года ни у одного приза нет');
   CK(AW_RIB.br&&awardSVG(Object.assign({},aw('brgp-1980')||{}),{place:3}).includes('#009b3a'),'лента медали Гран-при Бразилии — бразильская');}
  {const s=G;s.pending=[];ownVerdict(s,{win:0,title:'Суд проигран',deck:'',L:[['Расходы на юристов за год',32400]],tail:'x'});const t=s.pending[s.pending.length-1].text;CK(!/присуждено вам/.test(t)&&/Расходы на юристов за год: \\$32/.test(t),'суд проигран: '+t.replace(/\\n/g,' '));}
  {const s=G;s.pending=[];const c=JSON.stringify(DPOL.std.d).match(/[\\d,]+/)[0],b=String(Math.round(DPOL.std.m*1000)/10).replace('.',',');CK(c===b,'скидка дилерам: на кнопке '+b+', в строке '+c);}
  {const s=G,rc=raceByKey('lemans-1967'),c0=s.cash;s.cash-=5000;s.ent82={key:rc.key,t:mi(s),sum:5000};CK(entryBack82(s,rc)===5000&&s.cash===c0&&!s.ent82,'оборванный заезд: взнос засчитан');s.ent82={key:'x',sum:5};CK(entryBack82(s,rc)===0&&s.cash===c0,'чужая заявка — не засчитывается');}
  // 82.34 п. 3: сложность «GT40» — победа в Ле-Мане 1965 года редка, 1966-го — в большинстве
  {legDiff='normal';legMake(legById('gt40'));const s=G,md=s.models.find(m=>m.legRace),res={};let seed=7;const r0=Math.random;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
   const win=(y,N)=>{const rc=raceByKey('lemans-'+y);s.y=y;s.m=rc.m;s.leg.done=0;if(typeof rcar82Month==='function')rcar82Month(s);
     const car=s.models.filter(m=>m.legRace).sort((a,b)=>raceRank(b,rc)-raceRank(a,rc))[0],E=['clark','andretti','foyt'].map(id=>({drv:id,md:car,prep:car.rc82?1:2,tyre:'hard',gear:0}));let w=0;for(let i=0;i<N;i++)if(raceCalc({rc,entries:E}).res[0].you)w++;return w/N;};
   for(const y of [1964,1965,1966])res[y]=win(y,250);s.rdept=6;md.rr=RR_MAX;md.rp=RP_MAX;const m65=win(1965,250);Math.random=r0;
   CK(res[1964]<=0.2&&res[1965]<=0.2&&m65<=0.25&&m65>=0.01,'Ле-Ман 1964 — '+res[1964]+', 1965 — '+res[1965]+' (лучший отдел — '+m65+'): не чаще одной партии из пяти');CK(res[1966]>=0.5&&res[1966]<=0.985,'Ле-Ман 1966 — '+res[1966]+': в большинстве партий');
   s.y=1965;s.m=5;const rc=raceByKey('lemans-1965');CK(/ещё не доведена/.test(raceAdvice(rc,{drv:'clark',car:md.id,prep:1,tyre:'hard',gear:0},md,carStats(md,1,1965),s).tips[0]||''),'в заявке 1965 года сказано, почему машина не доедет');
   CK(legRel82(s,raceByKey('nurb1000-1965'),md)>0.4&&legRel82(s,raceByKey('lemans-1966'),md)===1&&legRel82(s,rc,s.models[0])===1,'короткая гонка — надёжнее; с 1966 года и у серийной машины поправки нет');}
  // 82.15: глава «Без советников»
  {const ch=SAGA.rao.find(c=>c.id==='rao3'),pre=ch.sc.map(x=>x.say).join(' '),st=Math.random;newGame('rao','cn','','normal','');const s=G;s.y=1960;s.m=5;s.saga={seen:['rao1','rao2'],pick:{},last:-99,t0:0};
   CK(!sagaReady(s,ch),'в июне 1960 года главы ещё нет');s.m=6;CK(!!sagaReady(s,ch),'в июле 1960 года глава открывается');
   CK(!/варит сплав|снова идут|8 месяцев/.test(pre)&&ch.o.every(o=>/Как было/.test(o.res)),'исход истории — после выбора');CK(/Jiefang/.test(ch.sc[1].img||''),'картинка — грузовик');
   const k=o=>{const L=o.fx.b.lineCap;return (1-L[0])*L[1];};CK(k(ch.o[1])>k(ch.o[0])*2&&ch.o[0].fx.b.lineCap[1]===8,'ждать хуже, чем варить свою сталь: '+sagaFxText(ch.o[0].fx,s)+' / '+sagaFxText(ch.o[1].fx,s));}
  // лицо сценария и газета первого дня
  {START1895=false;let bad1=[];for(const L of LEG80){try{legMake(L);}catch(e){bad1.push(L.id+': '+e.message);continue;}const s=G;for(const p of s.pending){const x=p.title+' '+p.deck+' '+p.text;if(/тыс\\.\\./.test(x)||/\\d[.,]\\d{4,}/.test(x)||/«[^»]*«/.test(x))bad1.push(L.id+': '+x.slice(0,160));}}CK(!bad1.length,'газеты первого дня всех сценариев — без «тыс..», длинных дробей и двойных кавычек '+bad1.join(' / '));}
  {legMake(legById('gt40'));const T=G.pending.map(p=>p.title+' '+p.deck+' '+p.text).join(' ');CK(/Генри Форд II берётся/.test(T)&&!/сошли|1965 год(у|ах) все/.test(T)&&/сутки на пределе/.test(legBrief(legById('gt40')).text),'апрель 1964: во главе — Генри Форд II, газета не знает будущего');
   CK(PIONEERS.ford.name==='Генри Форд'&&!PIONEERS.ford.face82,'герой «Форд» 1903 года — прежний');CK(!/Генри Форд"/.test(leg81PairHTML('fordfer'))&&allTitles().includes('Henry Ford II'),'на карточке пары — не Генри Форд-старший');}
  // типографика и число со словом (82.17): 01z-gram80.js
  {const Q=[['46 тыс..','46 тыс.'],['««Цзефан»» по $4 170','«Цзефан» по $4 170'],['«„Цзефан“»','«Цзефан»'],['мотор, <b>60 л.с.</b>.','мотор, <b>60 л.с.</b>'],['ждите...','ждите...'],['«ВАЗ-2101 «Жигули»» — 325','«ВАЗ-2101 „Жигули“» — 325'],['<b>«Mini»</b> и «Морис»','<b>«Mini»</b> и «Морис»'],['«А «Б» и «В»»','«А „Б“ и „В“»']];
   for(const [a,b] of Q)CK(typo82(a)===b,'типографика: '+a+' → '+typo82(a));
   const N=[[21,'машин','','машина'],[1571,'машин','g','машины'],[21,'машин','a','машину'],[524,'машин','','машины'],[524,'машин','g','машин'],[11,'дилеров','','дилеров'],[21.5,'очков','','очка'],[24000,'машин','','машин'],[231,'рабочих','','рабочий']];
   for(const [n,w,c,r] of N)CK(word82(n,w,c)===r,n+' '+w+' '+c+' → '+word82(n,w,c));CK(word82(2.5,'машин','',1)==='машины'&&word82(5.4,'машин','',1)==='машины'&&word82(5,'машин','',1)==='машин','число с десятой долей');}
  {const s={log:[{text:'Гонщик 1959 года — Дэн Герни: 102 очков, побед: 12.'},{text:'нужно 32 машин, которые'},{text:'не хватает 1\u00a0571 машин'}],papers:[],trophies:[{sub:'Сезон · 51 очков'}],titles:[]};text82Fix(s);
   CK(s.log.map(l=>l.text).join('|')==='Гонщик 1959 года — Дэн Герни: 102 очка, побед: 12.|нужно 32 машины, которые|не хватает 1\u00a0571 машин'&&s.trophies[0].sub==='Сезон · 51 очко','старые записи: '+JSON.stringify([s.log,s.trophies]));}
  // «первые в мире»: соперник назван маркой, а не годом слияния
  {legMake(legById('ford08'));const s=G;s.pending=[];for(let i=0;i<3;i++){s.pending=[];step();}const R=worldRank80(s,false);CK(R&&R.top&&!/^\\d+$/.test(R.top[0]),'первый в мире: '+(R&&R.top&&R.top[0]));}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));
}`);
