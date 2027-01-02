// 0.89 (89.15, 89.16 п. 5): личный зачёт, два кубка, экстренный выпуск, «Так было в истории», повторные титулы, старые партии, один титул AAA в год
require('./_sv83.js');
require('./harness.js')(`{${PRE83}
try{
 const fin=(s,id,y)=>{champRaces(id,y).forEach(r=>{if(!s.cres[r.key])s.cres[r.key]={w:'',d:'',me:0,c:''};});champFinish(s,id,y);};
 // проводит сезон: who(rc,i) → порядок финиша [{n,id,mq,mine,player}]
 const season=(s,id,y,who)=>{s.y=y;delete s.season[champKey(id,y)];champRaces(id,y).forEach((rc,i)=>{s.m=rc.m;delete s.cres[rc.key];if(s.dch&&s.dch[y])s.dch[y].races=s.dch[y].races.filter(k=>k!==rc.key);const L=who(rc,i);champRecord(s,rc,L.map(o=>({name:o.mq})));dchRecord(s,rc,L.map(o=>Object.assign({dnf:false},o)));const b=L.findIndex(o=>o.mine);s.raceLog.push({y,key:rc.key,name:rc.name,model:(s.models[0]||{}).name||'',place:b+1,drv:b>=0?L[b].n:'',major:!!rc.major,team:[b+1]});s.cres[rc.key]={w:L[0].mq,d:L[0].n,me:b+1,c:''};});champFinish(s,id,y);};
 // ---- данные: настоящие чемпионы
 CK(CHAMP89_D.aaa[1922][0]==='Jimmy Murphy'&&CHAMP89_D.wc[1965][0]==='Jim Clark'&&CHAMP89_D.wc[1965][2]==='Lotus'&&!CHAMP89_D.wc[1957][2],'данные чемпионов на месте');
 {const bad=[];['aaa','wc','euro','nascar','wrc','canam','wsc','irl'].forEach(k=>Object.keys(CHAMP89_D[k]).forEach(y=>hist89(k,+y).d.forEach(n=>{if(/[A-Za-z]{3}/.test(n.replace(/\\(.*\\)/,'')))bad.push(k+y+' '+n);})));CK(!bad.length,'имена чемпионов главных серий — по-русски: '+bad.join('; '));}
 for(let y=1950;y<2000;y++)CK(CHAMP89_D.wc[y]&&(y<1958)===!CHAMP89_D.wc[y][2],'Ф-1 '+y);
 // ---- один титул чемпиона США в год
 {let nAaa=0;const s=LOAD('duryea-1908-10');for(const y of [1909,1910,1913,1914,1922,1926,1932,1948]){s.reg81={[y]:{champ:{fee:0,t:0}}};ser81Inject(s);const rs=RACES.filter(r=>r.y===y&&r.ser81==='champ');if(!rs.length)continue;nAaa++;CK(rs.every(r=>{const L=raceChamps(r);return L.includes('aaa')&&!L.includes('champ');}),y+': этап серии идёт в один зачёт AAA ('+rs.length+')');CK(!champsOf(y).includes('champ'),y+': отдельного чемпионата champ нет');CK(CHAMPS.champ.years(y),y+': запись в серию открыта');}
  CK(nAaa>=4,'лет с этапами серии: '+nAaa);CK(RACES.filter(r=>r.y===1965&&r.ser81==='champ').every(r=>raceChamps(r).filter(x=>x==='aaa'||x==='champ').length===1),'1965: один чемпионат США');}
 // ---- марка и свой гонщик: два титула, два кубка, выпуск, вручение
 const own=(s,n,id)=>({n,id:id||'',mq:s.company,mine:1}),riv=[{n:'Ральф Де Пальма',id:'',mq:'Mercer'},{n:'Барни Олдфилд',id:'',mq:'Stutz'}];
 {const s=LOAD('duryea-1908-10');const rep0=s.rep=20;G.pending=[];const nT=s.titles.length;season(s,'aaa',1911,(rc,i)=>i%3===2?[riv[0],own(s,'Спенсер Уишарт'),riv[1]]:[own(s,'Спенсер Уишарт'),riv[0],riv[1]]);
  const T=s.titles.slice(nT);CK(T.length===2&&T[0].k89==='firm'&&T[1].k89==='drv'&&T[1].n89==='Спенсер Уишарт','AAA 1911: титул марки и титул гонщика: '+T.map(t=>t.name).join(' | '));
  CK(T.every(t=>t.ser89==='aaa'),'поле ser89');const tr=s.trophies.filter(t=>t.y===1911&&t.c89);CK(tr.length===2&&tr[0].c89.k!==tr[1].c89.k,'в кабинете два кубка: '+tr.map(t=>t.title).join(' | '));
  const P=G.pending.filter(p=>p.ch89);CK(P.length===1&&G.pending.filter(p=>p.own).length===1,'выпуск один, будничной заметки нет: '+G.pending.map(p=>p.title).join(' | '));const p=P[0];CK(/Двойной титул/.test(p.title)&&/чемпионы Америки/.test(p.title),'заголовок: '+p.title);CK(p.cel&&p.cel[4]&&p.cel[4].c89,'вручение — на весь экран');
  const h=paperHTML(Object.assign({act:'choose'},p),s);for(const w of ['x89','Экстренный выпуск','Кубок марке','Кубок чемпиона','Гонка за гонкой','Что это даёт','задним числом','Зачёт марок','Личный зачёт','Так было в истории','Ральф Малфорд'])CK(h.includes(w),'в выпуске есть «'+w+'»');CK(!/undefined|NaN|null/.test(h),'выпуск без undefined');CK(!/Рынок/.test(h),'строки рынка в выпуске нет');
  CK(/история пошла иначе/.test(h),'врезка сравнивает с партией');CK(s.rep>rep0,'репутация выросла');
  // газета хранит данные и открывается из архива
  showPaper({title:p.title,deck:p.deck,text:p.text,choices:p.choices,act:'choose',carId:p.carId});const a=s.papers[s.papers.length-1];CK(a.ch89&&a.ch89.id==='aaa','в архиве — тот же выпуск');CK(paperHTML(Object.assign({},a,{arch:s.papers.length-1}),s).includes('x89'),'из архива открывается праздничный выпуск');
  CK(JSON.stringify(a.ch89).length<3500,'данные выпуска небольшие: '+JSON.stringify(a.ch89).length);
  // повторные титулы
  G.pending=[];season(s,'aaa',1912,()=>[own(s,'Спенсер Уишарт'),...riv]);let q=G.pending.find(x=>x.ch89);CK(q&&q.ch89.rf.n===2&&q.ch89.rf.st===2&&/двукратный/.test(q.deck),'второй титул: '+(q&&q.deck));
  G.pending=[];season(s,'aaa',1913,()=>[own(s,'Спенсер Уишарт'),...riv]);q=G.pending.find(x=>x.ch89);CK(q&&q.ch89.rd.n===3&&/снова/.test(q.title)&&/трёхкратный/.test(q.deck)&&/третий титул подряд/.test(q.deck),'третий титул: '+(q&&q.title+' / '+q.deck));
  // только марка: личный зачёт у соперника
  G.pending=[];season(s,'aaa',1914,(rc,i)=>i%2?[own(s,'Пилот А'),riv[0],riv[1]]:[own(s,'Пилот Б'),riv[0],riv[1]]);q=G.pending.find(x=>x.ch89);const t14=s.titles.filter(t=>t.y===1914&&t.k89);CK(t14.length===(q.ch89.dr?2:1)&&q.ch89.fm===1&&q.ch89.dn,'1914: '+q.title+' · личный: '+q.ch89.dn);
  // только гонщик: у марки-соперника две хорошие машины
  G.pending=[];const C0=champValue;season(s,'aaa',1915,(rc,i)=>[{n:'Гонщик '+(i%4),mq:'Stutz'},own(s,'Дарио Реста'),{n:'Гонщик '+((i+1)%4),mq:'Mercer'}]);q=G.pending.find(x=>x.ch89);const t15=s.titles.filter(t=>t.y===1915&&t.k89);
  CK(t15.length===1&&t15[0].k89==='drv'&&q&&!q.ch89.fm&&/Дарио Реста — чемпион Америки/.test(q.title),'1915: титул только у гонщика: '+(q&&q.title));CK(!s.trophies.some(t=>t.key==='champ|aaa|1915')&&s.trophies.some(t=>t.key==='champd|aaa|1915'),'1915: один кубок — гонщику');void C0;
  // сам игрок
  G.pending=[];season(s,'aaa',1916,()=>[{n:meName(s),id:meKey(s),mq:s.company,mine:1},...riv]);const t16=s.titles.filter(t=>t.y===1916&&t.k89);CK(/Bosch/.test(paperHTML(G.pending.find(x=>x.ch89),s))&&/Goodrich/.test(trophyHTML(s.trophies.find(t=>t.key==='champd|aaa|1916'))),'1916: Bosch и Goodrich — в газете и у кубка');CK(t16.length===2&&t16[1].k89==='me'&&t16[1].n89===me89(s),'1916: чемпион — сам игрок: '+t16.map(t=>t.name).join(' | '));
  // чужой чемпион — ни титула, ни выпуска
  G.pending=[];const n16=s.titles.length;season(s,'aaa',1920,()=>[...riv,own(s,'Пилот А')]);CK(s.titles.length===n16&&!G.pending.some(x=>x.ch89),'чужой титул — без кубка');
  const L=titles89(s);CK(L.filter(t=>t.ser==='aaa'&&t.kind==='firm').length===5&&L.some(t=>t.kind==='me'&&t.y===1916)&&L.every(t=>t.y&&t.ser&&t.kind&&t.n!==undefined&&'carId' in t&&'rx' in t),'titles89: '+L.map(t=>t.y+t.ser+t.kind).join(','));CK(!L.some(t=>/Гонщик года/.test(t.n)),'titles89 без «Гонщика года»');
  // сохранение и загрузка: ничего не двоится
  const n1=s.titles.length,c1=s.trophies.length,s2=migrate(JSON.parse(JSON.stringify(s)));CK(s2.titles.length===n1&&s2.trophies.length===c1,'загрузка ничего не добавляет: '+s2.titles.length+'/'+n1+', '+s2.trophies.length+'/'+c1);
  CK(trophyCabinetCard(s).includes('tro89'),'верхняя полка — чемпионские кубки');CK(champBlock(s,'aaa',1916).includes('Личный зачёт'),'в таблице чемпионата — личный зачёт');}
 // ---- зачёт «наоборот»: чемпионат Европы; чемпионат заводов AIACR — без личного кубка
 {const s=LOAD('volvo-1931-12');G.pending=[];season(s,'euro',1935,(rc,i)=>i<3?[{n:'Пилот В',mq:s.company,mine:1},...riv]:[riv[0],{n:'Пилот В',mq:s.company,mine:1},riv[1]]);const q=G.pending.find(x=>x.ch89);CK(q&&q.ch89.dr==='drv'&&q.ch89.fm&&/чемпионы Европы/.test(q.title)&&/Рудольф Караччола/.test(paperHTML(q,s)),'чемпион Европы 1935: '+(q&&q.title));
  G.pending=[];season(s,'aiacr',1926,()=>[{n:'Пилот В',mq:s.company,mine:1},...riv]);const a=G.pending.find(x=>x.ch89);CK(a&&!a.ch89.dr&&a.ch89.nodr&&!/Кубок чемпиона/.test(paperHTML(a,s)),'AIACR 1926: только кубок марке');}
 // ---- «Формула-1» и старые титулы партий автора
 {const s=LOAD('ford-1970-03');const L=titles89(s);CK(L.some(t=>t.ser==='f1'&&t.y===1965)&&L.some(t=>t.ser==='aaa'&&t.y===1965)&&L.some(t=>t.ser==='wsc'&&t.y===1965),'старая партия разобрана: '+L.map(t=>t.y+t.ser+t.kind).join(','));CK(L.every(t=>t.kind!=='firm'||s.trophies.some(q=>q.c89&&q.c89.k==='firm'&&q.y===t.y)),'у каждого прежнего титула марки есть кубок');
  G.pending=[];season(s,'wc',1971,()=>[{n:'Джеки Стюарт',id:'',mq:s.company,mine:1},...riv]);const q=G.pending.find(x=>x.ch89),h=q&&paperHTML(q,s);CK(q&&/чемпионы мира/.test(q.title)&&/Кубок конструкторов — Tyrrell/.test(h),'Ф-1 1971: '+(q&&q.title));CK(/так же, как в истории/.test(h),'совпало с историей');}
 // ---- партия автора, сезон 1909: два кубка с именем и годом, очки сходятся с журналом, праздник один
 {const s=LOAD('duryea-1908-10');G.pending=[];const me=meName(s);season(s,'aaa',1909,(rc,i)=>[{n:me,id:meKey(s),mq:s.company,mine:1,player:1},...riv]);const P=G.pending.filter(p=>p.cel&&p.cel[4]&&p.cel[4].c89);CK(P.length===1,'1909: праздник один');
  const C=s.trophies.filter(t=>t.y===1909&&t.c89);CK(C.length===2&&C.every(t=>{const h=trophyHTML(t);return h.includes('1909')&&h.includes(t.c89.n.slice(0,20));}),'1909: два кубка, на обоих имя и год: '+C.map(t=>t.title+' — '+t.c89.n).join(' | '));
  const sum=s.raceLog.filter(e=>e.y===1909&&raceChamps(raceByKey(e.key)||{}).includes('aaa')).reduce((a,e)=>a+drvVal89('aaa',raceByKey(e.key),e.place,false),0);CK(sum>0&&P[0].ch89.td[0][2]===sum,'очки гонщика сходятся с местами: '+sum);CK(/Берта Дингли/.test(paperHTML(P[0],s))&&/Робертсона/.test(paperHTML(P[0],s)),'1909: врезка о титуле задним числом');
  CK(P[0].ch89.cl&&/Титул решился/.test(P[0].text),'где решился титул: '+(P[0].text.match(/Титул решился[^.]*/)||[])[0]);CK(P[0].ch89.fx.length>=3&&/%/.test(P[0].ch89.fx[0][1]),'что даёт: '+P[0].ch89.fx.map(x=>x.join(' ')).join('; '));CK(C[1].c89.cp===undefined,'свой кубок — не копия');
  // та же партия, но сезон 1909 сыгран ещё в 0.88: титул марки есть, личного нет — выдаётся при загрузке
  const o=JSON.parse(JSON.stringify(s));delete o.c89v;o.titles=o.titles.filter(t=>t.id!=='p89').map(t=>{const q=Object.assign({},t);['k89','ser89','n89'].forEach(k=>delete q[k]);return q;});o.trophies=o.trophies.filter(t=>!/^champd/.test(t.key||''));o.trophies.forEach(t=>delete t.c89);const ch=o.season['aaa-1909'];['dr','drx','dw'].forEach(k=>delete ch[k]);
  const s3=G=migrate(o),L3=titles89(s3).filter(t=>t.y===1909);CK(L3.length===2&&L3.some(t=>t.kind==='me'),'сезон 1909 из 0.88: личный титул выдан при загрузке: '+JSON.stringify(L3));CK(s3.trophies.filter(t=>t.y===1909&&t.c89).length===2,'и второй кубок');CK(s3.log.some(l=>/личный зачёт/.test(l.text)),'и строка в хронике');
  const n3=s3.titles.length;G=migrate(JSON.parse(JSON.stringify(s3)));CK(G.titles.length===n3,'повторная загрузка — без повтора');}
 // ---- нанятый пилот: в кабинете копия с его именем
 {const s=LOAD('duryea-1908-10');G.pending=[];season(s,'aaa',1911,()=>[own(s,'Спенсер Уишарт'),...riv]);const t=s.trophies.find(t=>t.key==='champd|aaa|1911');CK(t&&t.c89.cp===1&&/копия с его именем/.test(trophyHTML(t))&&titles89(s).find(x=>x.y===1911&&x.kind!=='firm').kind==='drv','кубок нанятого пилота — копия');CK(/зачёт игры/.test(trophyHTML(s.trophies.find(t=>t.key==='champ|aaa|1911'))),'кубок марке AAA — с пояснением');}
 // ---- отрыв и соперник попадают в рассказ; сезон, начатый до 0.89, — без неполного личного зачёта
 {const s=LOAD('duryea-1908-10');s.y=1911;const L=champRaces('aaa',1911),rc=L[0];gap89(s,rc,[{you:1,pos:1,fin:100,drv:'Вы',name:s.company},{pos:2,fin:160,drv:'Ральф Де Пальма',name:'Mercer'}],{len:rc.km*1000});CK(/отрыв .*от Mercer .Ральф Де Пальма./.test(line89(s,rc.key,1)),'строка гонки: '+line89(s,rc.key,1));
  gap89(s,L[1]||rc,[{pos:1,fin:100,drv:'А',name:'Stutz'},{you:1,pos:2,fin:112,drv:'Вы',name:s.company}],{len:(L[1]||rc).km*1000});CK(/позади Stutz/.test(line89(s,(L[1]||rc).key,2)),'строка гонки: '+line89(s,(L[1]||rc).key,2));}
 // ---- у каждой серии свой рисунок кубка; у всех чемпионатов выпуск и кубки рисуются
 {const sh=x=>cup89('firm',{n:'X',y:1965,ser:x}).replace(/c89\\d+w?/g,'').replace(/<text[^>]*>[^<]*<.text>/g,'');CK(new Set(['aaa','wc','euro','nascar','wrc'].map(sh)).size===5,'пять главных серий — пять форм');
  Object.keys(CHAMPS).forEach(id=>{const h=cup89('drv',{n:'Имя',y:1965,ser:id,p:12})+cup89('firm',{n:'Имя',y:1965,ser:id,p:12});CK(!/undefined|NaN/.test(h),'кубок '+id);CK(!/undefined/.test(hd89(id,1965)+emb89(id,1965)),'звание '+id+': '+hd89(id,1965));});}
 // ---- старая партия: два титула за один год AAA — один; доказанный личный титул
 {const raw=JSON.parse(SV83['duryea-1908-10']);raw.y=1913;raw.m=1;raw.titles.push({y:1911,id:'aaa',name:'Чемпион AAA 1911',w:.5},{y:1911,id:'champ',name:'Чемпион AAA 1911',w:.5},{y:1912,id:'aaa',name:'Чемпион AAA 1912',w:.5});
  raw.trophies=(raw.trophies||[]).concat([{kind:'cup',key:'champ|aaa|1911',title:'Чемпион AAA 1911',y:1911,m:10},{kind:'cup',key:'champ|champ|1911',title:'Чемпион AAA 1911',y:1911,m:10}]);
  champRaces('aaa',1911).forEach(rc=>raw.raceLog.push({y:1911,key:rc.key,name:rc.name,model:'x',place:1,drv:'Вы',team:[1]}));
  const dry=titles89(raw);CK(dry.filter(t=>t.y===1911&&t.ser==='aaa').length===1,'titles89 на сыром сохранении: один титул за 1911');
  const s=G=migrate(raw);CK(s.titles.filter(t=>t.y===1911&&/aaa|champ/.test(t.id)).length===1&&!s.trophies.some(t=>t.key==='champ|champ|1911'),'двойной титул 1911 года убран');
  CK(s.trophies.some(t=>t.key==='champ|aaa|1912'),'кубок 1912 года возвращён в кабинет');CK(s.titles.some(t=>t.y===1911&&t.k89==='me')&&s.trophies.some(t=>t.key==='champd|aaa|1911'),'личный титул 1911 года доказан журналом гонок');CK(!s.titles.some(t=>t.y===1912&&t.id==='p89'),'1912: журнал не доказывает — личного титула нет');
  CK(!/undefined|NaN/.test(trophyCabinetCard(s)+s.trophies.map(trophyHTML).join('')),'кабинет старой партии открывается');}
 // ---- все сохранения автора: загрузка, список титулов
 for(const k in SV83){const s=LOAD(k),L=titles89(s);CK(L.every(t=>t.ser!=='other'),k+': серии разобраны: '+L.map(t=>t.y+t.ser+t.kind).join(',').slice(0,160));const Y={};s.titles.forEach(t=>{if(t.id==='aaa'||t.id==='champ')Y[t.y]=(Y[t.y]||0)+1;});CK(Object.values(Y).every(v=>v===1),k+': один титул США в год');trophyCabinetCard(s);champsOf(s.y).forEach(id=>CK(!/undefined|NaN/.test(champBlock(s,id,s.y)),k+' '+id));}
 // ---- карьера гонщика до 1950 года: личный титул
 {SEED(5);racerNew('custom','us',1921,'Тест','normal');const s=G;G.pending=[];const nm=s.racer.name;season(s,'aaa',1922,()=>[{n:nm,id:racerKey(s),mq:'Miller',mine:1},...riv]);const t=s.titles.filter(t=>t.k89);CK(t.length===1&&t[0].k89==='me'&&G.pending.some(p=>p.ch89&&p.title.includes(nm)),'карьера 1922: '+G.pending.map(p=>p.title).join(' | '));CK(titles89(s)[0].rx===1,'титул карьеры помечен rx');const h=paperHTML(G.pending.find(p=>p.ch89),s);CK(/Джимми Мёрфи|Мёрфи|Мерфи/.test(h)&&!/undefined/.test(h),'карьера: врезка 1922 года');}
 // ---- карьера с 1950 года: чемпион серии
 {SEED(7);racerNew('custom','uk',1965,'Тест','normal');const s=G;G.pending=[];const o=seats84('f1',1965)[0];s.racer.team=Object.assign({},o,{y0:1965,yTo:1966,sal:100,sh:.4,bonus:0,lead:1});delete s.racer.team.y;inject84(s);rounds84('f1',1965).forEach(rc=>{s.y=1965;s.m=rc.m;dchRecord(s,rc,[{n:s.racer.name,id:'me',mq:o.n,mine:1},...riv]);s.raceLog.push({y:1965,key:rc.key,name:rc.name,place:1,drv:s.racer.name,team:[1]});});s.y=1966;s.m=0;G.pending=[];year84(s,1965);
  const p=G.pending.find(x=>x.ch89),L=titles89(s);CK(p&&p.cel&&/чемпион мира/.test(p.title),'карьера 1965: '+G.pending.map(p=>p.title).join(' | '));CK(L.length===1&&L[0].ser==='f1'&&L[0].kind==='me','titles89 карьеры: '+JSON.stringify(L));if(p){const h=paperHTML(p,s);CK(/Джим Кларк/.test(h)&&!/undefined|NaN/.test(h),'врезка: Джим Кларк');}
  const old={mode:'racer',racer:{name:'Т'},titles:[{y:1965,id:'d84',name:'«Формула-1»: чемпион 1965 года',w:1},{y:1970,id:'d84',name:ser81Name('nascar',1970)+': чемпион 1970 года',w:.5},{y:1960,id:'d84',name:'«Формула-3»: чемпион 1960 года',w:.1},{y:1961,id:'dch',name:'Гонщик года 1961: Т'},{y:1961,id:'king-tech',name:'x'}]};CK(titles89(old).map(t=>t.ser).join()==='f1,nascar,f3_84'||titles89(old).map(t=>t.ser).join()==='f1,nascar,other','старые d84: '+titles89(old).map(t=>t.ser).join());}
 // ---- колпаки: на снимке чемпиона их нет даже в праздник
 {global.NG88_FORCE=1;CK(ngOn88()===true||AU.on.ng88===false,'праздник включён');let seen=null;const k0=stuKey({key:'a'},{w:1}),k1=stuKey({key:'a',nh89:1},{w:1});CK(k0!==k1&&!/ng/.test(k1),'снимок чемпиона — без колпаков: '+k0+' / '+k1);void seen;delete global.NG88_FORCE;}
 // ---- кинохроника года
 {const s=LOAD('duryea-1908-10');G.pending=[];season(s,'aaa',1911,()=>[own(s,'Спенсер Уишарт'),...riv]);yearRecord(s,1911);const R=reelYear(1911,s);CK(s.yrec[1911].dr89&&R.sh.some(x=>/Спенсер Уишарт/.test(x.c||'')&&/личный зачёт/.test(x.s||'')),'кинохроника года называет чемпиона личного зачёта');}
}catch(e){CK(false,'ошибка: '+(e&&e.stack||e));}
END('champ89');}`);
