// 0.80, блок 4 — быстрые ошибки с разбора 8 декабря (ТЗ 6.3–6.5, 6.9–6.12, 8.5, 8.22, 8.27, 8.36; газета первого дня).
//   node game/test/blk4.js
const S=require('./saves.js');global.__S=S;global.__CSS=require('fs').readFileSync(require('path').join(__dirname,'..','src','style.css'),'utf8');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S;console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const load=n=>{G=migrate(S.read(n));errClear();return G;};
  let sd=7;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  // ================= 6.4. Фургон: кузова эпох, своя разработка наследует вид техники =================
  {const s=load('toyoda-1961-06');s.custom=s.custom||[];let badKind=[],badFit=[],badArt=[],n=0;
   for(const b of BODIES.filter(x=>x.truck&&!x.own&&(x.y||1895)<=s.y+5)){const x=ownBuild(s,{k:'b',base:b.id,goal:'light',gl:1,tech:[]});if(!x)continue;x.id='tb_'+b.id;x.name='Свой '+b.name;s.custom.push(x);ownSync(s);n++;
     const o=byId(BODIES,x.id),k0=bodyKind(b);if(bodyKind(o)!==k0)badKind.push(b.id);if(!kindBodyOk(k0,o))badFit.push(b.id);
     const d={e:'e9',g:'g4',c:'c6',k:'k2',w:'w3',t:'t0'};let a0='',a1='x';try{a0=carSVG({...d,b:b.id},{});a1=carSVG({...d,b:x.id},{});}catch(e){a1='ошибка '+e.message;}if(a0!==a1)badArt.push(b.id);}
   CK(n>=30&&!badKind.length,'свой кузов наследует вид техники от основы — у всех '+n+' видов (не так: '+badKind.join(',')+')');
   CK(!badFit.length,'свой кузов ставится на тот же класс, что и основа (не так: '+badFit.join(',')+')');
   CK(!badArt.length,'свой кузов рисуется как его основа: автобус — автобусом, фургон — фургоном (не так: '+badArt.join(',')+')');
   const own6=byId(BODIES,'tb_b6');CK(bodyKind(own6)==='van'&&kindBodyOk('van',own6)&&!kindBodyOk('truck',own6),'сохранение автора: свой кузов на основе фургона 1896 года — фургон, а не грузовик');
   const V=BODIES.filter(b=>!b.own&&bodyKind(b)==='van').sort((a,b)=>a.y-b.y);
   CK(V.length>=4&&V.map(b=>b.y).join()==='1896,1928,1947,1965','фургоны своих эпох: '+V.map(b=>b.y+' «'+b.name+'»').join('; '));
   CK(V.every(b=>kindBodyOk('van',b)&&!kindBodyOk('truck',b))&&V.every(b=>(b.note||'').length>40||b.id==='b6'),'каждый кузов фургона ставится на фургон и не ставится на грузовик');
   const rb=y=>rivalCar('van',y)[2].b;CK(rb(1912)==='b6'&&rb(1930)==='b43'&&rb(1938)==='b43'&&rb(1955)==='b44'&&rb(1970)==='b88','эталон фургона — на кузове своей эпохи: 1912 '+rb(1912)+', 1930 '+rb(1930)+', 1955 '+rb(1955)+', 1970 '+rb(1970));
   CK(refWith('kr',()=>rivalCar('van',1955))[1]==='Volkswagen Type 2'&&/* мировой ряд: у Кореи своего ряда фургонов нет */!RIVAL_CAR.van.some(r=>/тридцатых/.test(r[1])),'эталон 1950-х — Volkswagen Type 2 на бескапотном кузове; безымянного «фургона тридцатых» больше нет');
   const sv=y=>{const r=rivalCar('van',y);return carSVG({...r[2],t:'t0'},{});};CK(new Set([sv(1912),sv(1930),sv(1955),sv(1970)]).size===4,'у четырёх эпох фургона — четыре разных рисунка');
   CK(typeof PART_WIKI==='object'&&PART_WIKI.b43&&PART_WIKI.b44,'у новых кузовов есть статьи энциклопедии');
   // тендер и случайные события находят фургон на любом кузове
   s.models.push({id:9901,name:'Проба-фургон',status:'prod',e:'e19',g:'g7',c:'c9',k:'k4',b:'b44',w:'w8',t:'t0',price:1500,launched:mi(s)-12,kind:'van'});
   let tm=null;try{tm=tenderModel(s,'van');}catch(e){}CK(tm&&tm.id===9901,'тендер на фургон видит бескапотный фургон игрока');s.models.pop();}
  // ================= 6.5. Своя разработка: основу выбирает игрок =================
  {const s=load('toyoda-1961-06');const H=[];const os=openSheet;openSheet=h=>{H.push(h);};OWN_UI.md=null;OWN_UI.sort=null;ownDraft=null;
   ACT.ownCat({k:'e',mo:'0'});let h=H[H.length-1];const n=ownBaseGroups(s,'e',false).reduce((a,g)=>a+g.L.length,0),rows=(h.match(/data-act="ownBase"/g)||[]).length;
   CK(ownDraft&&ownDraft.base===null&&/Шаг 2\\. Какой узел берём/.test(h)&&!/Шаг 3\\. Что делаем/.test(h),'шаг 2 открыт сразу, основа не выбрана за игрока');
   CK(rows===n&&n>20&&!/показать все/.test(h),'в списке все '+n+' моторов — без «показать все»');
   const SK=ownSorts('e').map(o=>o[1]).join(', ');CK(SK==='мощность, надёжность, вес, цена, год'&&(h.match(/data-act="ownSort"/g)||[]).length===5,'сортировки мотора: '+SK);
   CK(/class="good">лучший</.test(h)&&/в серии/.test(h)&&/л\\.с\\./.test(h),'в строке — главные числа и цена в серии; «лучший» — пометкой');
   const ord=k=>{ACT.ownSort({k});const G2=ownBaseGroups(s,'e',false).find(g=>g.n==='У поставщиков');return G2?G2.L.map(o=>o.x):[];};
   const byHp=ord('hp'),byKg=ord('kg'),byC=ord('c'),byY=ord('y');const mono=(L,f,d)=>L.every((x,i)=>i===0||d*(f(L[i-1])-f(x))<=1e-9);
   CK(byHp.length>5&&mono(byHp,x=>x.hp,-1)&&mono(byKg,x=>x.kg,1)&&mono(byC,x=>partCost(x,s),1)&&mono(byY,x=>x.y,-1),'сортировка работает: мощность и год — по убыванию, вес и цена — по возрастанию');
   const pick=byHp[2];ACT.ownBase({id:pick.id});h=H[H.length-1];CK(ownDraft.base===pick.id&&/Шаг 3\\. Что делаем/.test(h)&&/Другой узел/.test(h),'после выбора — шаг 3 и кнопка «Другой узел»');
   // от модели — основа уже стоит (игрок пришёл к конкретному узлу)
   const md=s.models.find(m=>m.status==='prod'&&!isMoto(m));ownDraft=null;OWN_UI.md=md.id;openOwn('e',false);CK(ownDraft.base===md.e,'пришли от модели — основой стоит её мотор');OWN_UI.md=null;
   // кузова: вид техники — подзаголовками, без повторов
   ownDraft=null;ACT.ownCat({k:'b',mo:'0'});h=H[H.length-1];const heads=(h.match(/<p class="small muted" style="margin-top:4px">[^<]+<\\/p>/g)||[]);
   const GB=ownBaseGroups(s,'b',false);let rep=0;GB.forEach(g=>{const seen=new Set();let last=null;g.L.forEach(o=>{if(o.kn!==last){if(seen.has(o.kn))rep++;seen.add(o.kn);last=o.kn;}});});
   CK(heads.length>=3&&rep===0,'кузова разложены по видам техники, вид не повторяется подзаголовком дважды');
   openSheet=os;ownDraft=null;OWN_UI.sort=null;}
  // ================= 6.3. Испытания ведомств: срок свидетельства, повтор после доводки, конкурсы после 1940 года =================
  {const s=load('toyoda-1961-06');const md=s.models.find(m=>m.cert&&m.cert['jp:mil']);const t=mi(s);s.cash=5e6;s.pending=[];
   const adv=()=>adviceList(s).filter(a=>/полигон|Свидетельство военного/i.test(a.text||''));
   CK(md&&adv().length===0,'свидетельству ещё четыре года, итог тот же — совета нет');
   md.cert['jp:mil'].until=t+3;delete md.certT;let A=adv();
   CK(A.length===1&&/кончается через 3 месяца/.test(A[0].text)&&/На полигон · \\$/.test(A[0].btn||A[0].b||JSON.stringify(A[0])),'за три месяца до конца свидетельства — совет с кнопкой «На полигон»: '+(A[0]?A[0].text.slice(0,90):'нет'));
   md.cert['jp:mil'].until=t+40;md.cert['jp:mil'].sc=0.9;A=adv();
   CK(A.length===1&&/после доводки даст на полигоне около/.test(A[0].text)&&/записано 90/.test(A[0].text),'доведённая машина даст больше, чем в свидетельстве, — совет о повторе: '+(A[0]?A[0].text.slice(0,110):'нет'));
   md.certT={'jp:mil':t-2};CK(adv().length===0,'повтор — не раньше чем через шесть месяцев: совета нет');delete md.certT;
   const msg=[];s.trials=s.trials||{};s.trials.q=[];trialHelper(s,msg);CK(msg.some(m=>/отправил доведённую/.test(m))&&s.trials.q.some(q=>q.md===md.id),'помощник сам отправляет доведённую машину на полигон: '+msg.join('; '));
   s.trials.q=[];delete md.certT;md.cert['jp:mil']={until:t+2,y:1957,sc:1.05};const msg2=[];trialHelper(s,msg2);CK(msg2.some(m=>/свидетельство кончается/.test(m)),'помощник продлевает свидетельство за три месяца до конца');
   const T40=TRIALS.filter(T=>T.y0>1940);CK(T40.length>=5&&T40.every(T=>T.rv&&T.rv.length>=2&&T.hist.length>150&&T.who),'конкурсы после 1940 года: '+T40.map(T=>T.id+' '+T.y0).join(', '));
   const us=TRIALS.find(T=>T.id==='us-hmmwv');CK(us&&us.y0===1982&&/22 марта 1983/.test(us.hist)&&/2 334/.test(us.hist)&&us.rv.join()==='AM General,Chrysler,Teledyne Continental','HMMWV: 1981–1983, три фирмы, 2 334 машины первого контракта');}
  // ================= 6.9, 6.10. Рекорды: подписи, таблицы, предел эпохи =================
  {const s=load('toyoda-1961-06');s.y=1952;s.m=5;s.pending=[];s.cash=5e7;
   const srt=L=>L.every((x,i)=>i===0||L[i-1][0]<=x[0]);CK(srt(H24)&&srt(LSR)&&srt(MREC_STEPS),'таблицы рекордов идут по времени');
   const h=t=>recHist('h24',t);CK(Math.round(h(1936.65)[1])===240&&/Эйстон/.test(h(1936.65)[2])&&Math.round(h(1936.71)[1]*10)===2417&&/Кобб/.test(h(1936.71)[2])&&/Дженкинс/.test(h(1936.9)[2]),'суточный рекорд 1936 года: Эйстон 240 → Кобб 241,7 → Дженкинс 247,6');
   CK(Math.round(h(1941)[1]*10)===2594&&/Мормонский метеор III/.test(h(1941)[2])&&h(1989.9)[1]===h(1941)[1]&&h(1990.5)[1]>281,'рекорд Аба Дженкинса 1940 года — 259,4 км/ч — стоит до 1990 года');
   CK(REC_CLS.h24.full==='Рекорд средней скорости за 24 часа'&&/все километры за сутки/.test(REC_CLS.h24.how),'суточный рекорд назван полностью и объяснён');
   const row=recRowHTML(s,'h24');CK(/Рекорд средней скорости за 24 часа/.test(row)&&/Раньше: 1937 — 253 \\(Аб Дженкинс и Луис Мейер, «Мормонский метеор», Бонневиль\\); 1936 — 248/.test(row)&&!/\\)\\)/.test(row),'экран рекордов 1952 года: название полностью, «Раньше» — без скобки в скобке');
   // рекорд держит игрок: первым в «Раньше» — побитый им рекорд истории (было: он выпадал, и в газете стояло одно число, на экране другое)
   s.rec={h24:{v:265,who:'Тест («Проба»)',y:1952,m:3,t:mi(s)-2,until:mi(s)+16}};const row2=recRowHTML(s,'h24');
   CK(/Раньше: 1940 — 259 \\(Аб Дженкинс/.test(row2),'рекорд держит игрок — в «Раньше» первым стоит побитый рекорд Дженкинса (259), как и в газете');
   // газета: держатель без двойной скобки
   s.rec={};s.pending=[];const ctx={k:'h24',C:REC_CLS.h24,E:{v:300,rel:0.9,name:'Проба',md:s.models[0].id},D:{n:'Тест Пилот',sk:0.8,id:null},cur:recCur(s,'h24'),fee:1000,t:mi(s),where:'Бонневиль, Юта'};
   recEnd(s,ctx,{v:270});const ev=s.pending[s.pending.length-1];
   CK(ev&&/Рекорд средней скорости за 24 часа/.test(ev.deck)&&/за 24 часа/.test(ev.text)&&!/\\)\\)/.test(ev.text)&&/259 км\\/ч в среднем, Аб Дженкинс, «Мормонский метеор III», Бонневиль, — побит/.test(ev.text.replace(/\\u00a0/g,' ')),'газета о суточном рекорде: что за рекорд, прежний держатель — без «))»: '+(ev?ev.text.slice(0,120):''));
   // мотоцикл: держатель по имени
   s.rec={};const cm=recCur(s,'mlsr');CK(/Херц/.test(cm.who)&&!/сводке/.test(cm.who)&&Math.round(cm.v)===290,'рекорд мотоцикла в 1952 году держит Вильгельм Херц — 290 км/ч, по имени');
   CK(/Кёртисс/.test(mrecWho(1905))&&/Хенне/.test(mrecWho(1933.5))&&/Кампос/.test(mrecWho(1995)),'держатели рекорда мотоцикла названы от 1903 до 1990 года');
   // рекордный образец: колёсная машина 1952 года не уходит дальше пятой части от рекорда Кобба
   CK(Math.round(recWheelHist(1952.4)*10)===6344&&Math.round(recWheelCap(s))===761&&Math.round(recWheelHist(1970)*10)===6587,'колёсный рекорд эпохи: 634,4 км/ч в 1952 году (предел образца — 761), 658,7 — с 1965 года');
   s.air=s.air||{};s.air.lv=Math.max(1,s.air.lv||0);const A=recAero(s);CK(A&&!A.jet,'авиамотор для привода на колёса — не реактивный: '+(A&&A.name));
   const x=recBuild(s,{eng:'ae2',body:'full'});CK(x&&x.v<=761.05&&(x.raw<=761||x.cap)&&x.lead<=0.2001,'образец с двумя авиамоторами в 1952 году: '+(x?x.v+' км/ч (по мощности '+x.raw+')':'нет'));
   const P1=recPreview(s,{eng:'one',body:'std'}),P2=recPreview(s,{eng:'ae2',body:'full'});
   CK(P2.x&&recLeadK(P2.x)>=1&&(P2.x.lead<0.01||P2.cost>P1.cost),'опережение стоит денег: проект с двумя авиамоторами — '+P2.cost+', с одним своим — '+P1.cost);
   if(x&&x.cap){const n=recNote80(s,P2);CK(/не пройдёт быстрее/.test(n)&&/Сигрейв/.test(n)&&/дороже в/.test(n),'в окне образца — предел эпохи и цена опережения');}
   CK(/с 1963 года/.test(recOptOk(s,'eng','jet')),'реактивный двигатель в 1952 году закрыт: «'+recOptOk(s,'eng','jet')+'»');
   s.y=1966;s.m=5;const J=recJet(s),xj=recBuild(s,{eng:'jet',body:'full'});
   CK(!recOptOk(s,'eng','jet')&&J&&xj&&xj.jet&&xj.v>750&&xj.v<1150&&/тяга/.test(recPow(xj)),'1966 год: реактивная машина — '+(xj?xj.v+' км/ч, '+recPow(xj)+', '+xj.ae:'нет')+' (в истории 1965 года — 966,6)');
   s.y=1999;const xj2=recBuild(s,{eng:'jet',body:'full'});CK(xj2&&xj2.v<1500,'1999 год: реактивная машина не улетает за разумное: '+(xj2&&xj2.v)+' км/ч (в истории — 1 228)');
   // больница: на кнопке — срок
   s.y=1952;s.inj=s.inj||[];if(typeof meOut==='function'){const o={who:'me',until:mi(s)+4};try{s.inj.push(o);}catch(e){}const r3=recRowHTML(s,'lsr');CK(!meOut(s)||(recDriver(s).id&&/Еду сам/.test(r3))||/Вы лечитесь: за руль — с /.test(r3),'экран рекордов: в больнице на кнопке стоит срок (0.80: есть пилот команды — едет он)');}}
  // ================= 6.11. Цена расширения бюро =================
  {const s=load('toyoda-1961-06');
   CK(rdAheadK(0)===1&&Math.abs(rdAheadK(1)-1.6)<1e-9&&Math.abs(rdAheadK(3)-1.8)<1e-9&&rdAheadK(5)===2&&rdAheadK(13)===2&&rdAheadK(30)===2,'наценка за ступень раньше срока: год — +60 %, дальше +10 % за год, не больше чем вдвое (13 лет — ×'+rdAheadK(13)+', было ×8,8)');
   // снимок автора: 16-я ступень в 1952 году — за 13 лет до срока
   s.y=1952;s.m=5;s.rd.lvl=15;const half=rdUpkeepAt(s,16)*6,c=rdUpCost(s);
   CK(rdAhead(s,16)===13&&c<=Math.max(half,3000*Math.pow(1.6,14)*cpi(s)*(1+0.05*T(s)))*2+200&&c<half*8.8*0.5,'16-я ступень в 1952 году: '+money(c)+' — не больше двух полугодий содержания (по старому правилу — '+money(Math.round(half*8.8))+')');
   const h=rdRefHTML(s);CK(/Технический центр General Motors в Уоррене \\(1956\\) стоил около \\$100 млн/.test(h)&&/в ценах 1952 года/.test(h)&&/годового оборота/.test(h),'рядом с кнопкой — с чем сравнить: '+h.replace(/<[^>]+>/g,'').slice(0,150));
   s.y=1985;s.rd.lvl=16;CK(/Chrysler в Оберн-Хиллс \\(1991\\)/.test(rdRefHTML(s)),'в восьмидесятые сравнение — с центром Chrysler 1991 года');
   // мерка: фирма с оборотом как у большой марки 1956 года платит за «Технический центр» сумму того же порядка, что GM
   s.y=1956;s.m=5;s.rd.lvl=14;s.world.my.r12=10e9;s.world.my.m12=0;const c15=rdUpCost(s);CK(c15>60e6&&c15<200e6,'15-я ступень — «Технический центр» — у фирмы с оборотом $10 млрд в 1956 году: '+money(c15)+' (центр GM — около $100 млн)');}
  // ================= 6.12. «С машиной 100 %» и срок чисел у конкурентов =================
  {const s=load('ford-1957-06');tab='market';let h='';try{setOpen('buyers',true);setOpen('comps',true);h=vMarket();}catch(e){h='ошибка '+e.message;}
   CK(!/С машиной/.test(h)&&/Машин на 100 семей/.test(h)&&/Семей с машиной<b>7[0-9][^<]*%/.test(h.replace(/&nbsp;|\\u00a0/g,' ')),'США, 1957 год: «Машин на 100 семей» и доля семей с машиной по переписи (70–77 %), а не «с машиной 100 %»');
   CK(hhOwnShare('us',1955)===0.70&&hhOwnShare('us',1950)===0.59&&hhOwnShare('us',1970)===0.82&&hhOwnShare('us',1949)===null&&hhOwnShare('us',1971)===null&&hhOwnShare('de',1955)===null,'доля семей с машиной — только там, где есть источник: США 1950–1970');
   CK(hhCarsTxt(52e6,48.2e6)==='108'&&hhCarsTxt(1e5,2e7)==='0,5','машин на 100 семей не обрезается на ста: 52 млн машин на 48,2 млн семей — 108');
   CK(/Продано машин в стране за 1956 год/.test(h)&&/срок один/.test(h),'«Конкуренты»: числа за прошлый год у всех — сказано прямо');}
  // ================= 8.22 (п. 1, 2, 4, 5). Завод: флаг, город, вывеска и улица — своей страны и года =================
  {const C=Object.keys(COUNTRIES),badK=[],us=[];for(const c of C)for(let y=1895;y<=2000;y++)for(const m of [0,6]){const k=flagOf(c,y+m/12);if(!FLAG_KEYS.includes(k))badK.push(c+y+':'+k);if(k==='us'&&c!=='us')us.push(c+y);}
   CK(C.length===12&&!badK.length&&!us.length,'у каждой из 12 стран в каждый год 1895–2000 есть свой флаг или флаг фирмы; флаг США — только у США');
   CK(FLAG_KEYS.every(k=>__CSS.includes('body[data-fl='+k+']')),'значок в шапке нарисован для каждого флага ('+FLAG_KEYS.filter(k=>!__CSS.includes('body[data-fl='+k+']')).join(',')+')');
   const F=(c,y,m)=>flagOf(c,y+(m||0)/12);
   CK(F('jp',1949,7)==='jp'&&F('jp',1948,11)==='co'&&F('jp',1945,5)==='jp'&&F('jp',1946)==='co','Япония: хиномару; с августа 1945 года по декабрь 1948 года — флаг фирмы; в августе 1949 года флаг уже поднят');
   CK(F('it',1946,4)==='it'&&F('it',1946,6)==='it2'&&F('it',1968)==='it2','Италия: савойский щит — до республики (июнь 1946 года)');
   CK(F('de',1918)==='de1'&&F('de',1925)==='de2'&&F('de',1933,3)==='co'&&F('de',1944)==='co'&&F('de',1948)==='co'&&F('de',1949,5)==='de2'&&F('de',1990)==='de2','Германия: 1933 — май 1949 года — флаг фирмы; чёрно-красно-золотой — в 1919–1933 годах и с 23 мая 1949 года');
   CK(F('cn',1956)==='cn3'&&F('cn',1949,8)==='cn2'&&F('cn',1949,9)==='cn3'&&F('cn',1920)==='cn1'&&F('cn',1905)==='co','Китай: пять звёзд — с 1 октября 1949 года');
   CK(F('in',1947,6)==='co'&&F('in',1947,8)==='in'&&F('kr',1930)==='co'&&F('kr',1968)==='kr'&&F('cz',1919)==='cz1'&&F('cz',1925)==='cz2'&&F('cz',1942)==='co'&&F('cz',1946)==='cz2','Индия — с 15 августа 1947 года; Корея под властью Японии и Чехия в протекторате — флаг фирмы');
   CK(F('ru',1990)==='ru4'&&F('ru',1991,8)==='ru1'&&F('ru',1999)==='ru1'&&F('se',1930)==='se','Россия: бело-сине-красный снова с августа 1991 года');
   let drawn=[];for(const k of ['it2','jp','se','cz1','cz2','kr','cn1','cn2','cn3','in','co']){const M=new Mesh();let r=false;try{r=flagDraw80(M,k,{x0:0,x1:4.2,y0:0,y1:2.8,w:4.2,h:2.8,zz:0});}catch(e){}if(r&&M.F.length>=1)drawn.push(k);}
   CK(drawn.length===11,'на мачте завода рисуются все новые флаги ('+drawn.length+' из 11)');
   let mast=0;for(const [c,y] of [['jp',1949.6],['se',1930],['cz',1925],['kr',1970],['cn',1957],['in',1961],['it',1968],['de',1940]]){let M=null;try{M=pFlag(0,0,{c,y:Math.floor(y),fl:flagOf(c,y),pa:['#2f5d8a']});}catch(e){}if(M&&M.F.length>6)mast++;}CK(mast===8,'флагшток с флагом строится у восьми проверенных стран и лет');
   // город героя по году
   const s=load('honda-1971-04');s.y=1949;s.m=7;const c49=cityOf(s);s.y=1951;const c51=cityOf(s);s.y=1952;s.m=0;const c52=cityOf(s);CK(c49==='Хамамацу'&&c51==='Хамамацу'&&c52==='Токио','Хонда: Хамамацу до 1952 года, потом Токио ('+c49+' → '+c52+')');
   // вывеска над воротами
   s.y=1947;const g47=gateText(plantState(s));s.y=1949;const g49=gateText(plantState(s));CK(g47==='本田技術研究所'&&g49==='本田技研工業','вывеска Хонды — по-японски: '+g47+' (1947), '+g49+' (1949)');
   const nm=s.company;s.company='Заря';const gc=gateText(plantState(s));s.company=nm;CK(gc==='ZARYA 工場','фирме со своим именем в Японии — имя латиницей и «завод» по-японски: '+gc);
   const t=load('toyoda-1961-06');t.y=1936;const t36=gateText(plantState(t));t.y=1938;const t38=gateText(plantState(t));CK(t36==='豊田自動織機製作所'&&t38==='トヨタ自動車工業','Тоёда: вывеска меняется в августе 1937 года');
   const r=load('rao-1961-09'),ta=load('tata-1961-05');CK(gateText(plantState(r))==='第一汽车制造厂'&&gateText(plantState(ta))==='TELCO','Первый автозавод — 第一汽车制造厂, «Тата» — TELCO');
   const la=load('lamborghini-1968-05');CK(/^OFFICINE /.test(gateText(plantState(la))),'у прежних стран вывеска — как была');
   // цвета цехов
   CK(['kr','cn','in'].every(c=>PLANT_PAL[c]&&PLANT_PAL[c].length===3&&PLANT_PAL[c]!==PLANT_PAL.jp&&PLANT_PAL[c]!==PLANT_PAL.uk&&PLANT_PAL[c]!==PLANT_PAL.us)&&new Set(['kr','cn','in','jp','uk'].map(c=>PLANT_PAL[c][0].hall)).size===5,'у Кореи, Китая и Индии — свои цвета цехов');
   // улица своего года
   let sd2=11;const rr=()=>{sd2=(sd2*16807)%2147483647;return sd2/2147483647;};const yrs=y=>{const Y=[];for(let i=0;i<40;i++){const S=plgStreetSpec(y,rr),b=byId(BODIES,S.b);Y.push(b?b.y:0);}return Y;};
   const y49=yrs(1949),y90=yrs(1990),y10=plgStreetSpec(1910,rr);
   CK(y49.every(v=>v<=1949)&&y49.filter(v=>v>=1920).length>=24&&y49.filter(v=>v>=1930).length>=4,'улица 1949 года: эталоны классов 1935–1948 годов — кузова не новее года, в большинстве двадцатых — сороковых ('+y49.filter(v=>v>=1930).length+' из 40 — тридцатых и сороковых)');
   CK(y90.every(v=>v<=1990)&&y90.filter(v=>v>=1960).length>=30,'улица 1990 года: кузова '+Math.min(...y90)+'–'+Math.max(...y90)+' годов, а не двадцатых');
   CK(y10&&!y10.s80&&/^pls\\|/.test(y10.key),'до 1924 года улица — как была');
   const tr=plgStreetSpec(1975,()=>0.01);CK(tr.s80&&byId(BODIES,tr.b).truck&&byId(BODIES,tr.b).y>=1960,'во двор в 1975 году въезжает грузовик своей эпохи: '+byId(BODIES,tr.b).name);}
  // ================= 8.36. «Как посчитано»: «Прочего» не бывает, вес строки, кэш своих узлов =================
  {let n=0,rest=[],nc=0;const ALL=['honda-1971-04','tata-1961-05','toyoda-1960-04','toyoda-1961-06','rao-1961-09','lamborghini-1968-05','ford-1957-06','ford-1944-bot'];
   for(const nm of ALL){const s=load(nm);for(const md of s.models.filter(m=>m.status==='prod'||m.status==='sale'||m.status==='dev')){
       for(const k of CHAR_K){let D=null;try{D=xCharData(md,s,k);}catch(e){continue;}n++;if(D.extra.some(x=>x.rest))rest.push(nm+' «'+md.name+'» '+k);}
       try{const D=xScoreData(md,s);n++;if(D.X.some(x=>x.rest))rest.push(nm+' «'+md.name+'» итог');}catch(e){}
       try{const D=xCostData(md,s);nc++;if(Math.abs(D.rest)>=1&&Math.abs(D.rest)>D.uc*0.002)rest.push(nm+' «'+md.name+'» себестоимость '+Math.round(D.rest));}catch(e){}}}
   CK(n>400&&nc>40&&!rest.length,'на всех сохранениях автора разбор сходится с расчётом: окон черт и итога — '+n+', себестоимости — '+nc+', не сошлось — '+rest.length+(rest.length?' ('+rest.slice(0,3).join('; ')+')':''));
   // сценарии-герои каждые пять лет: ни одного расхождения
   let n2=0,r2=[];for(const pk of ['ford','benz','renault','agnelli','toyoda','honda','volvo','tata','rao','chung','lamborghini']){const P=PIONEERS[pk];if(!P)continue;try{newGame(pk,P.c,P.co,'normal');}catch(e){continue;}const s=G;
     for(let y=Math.max(s.y,1900);y<=1995;y+=5){s.y=y;for(const g of ['people','middle','lux','truck']){let md=null;try{md={...rivalDesign(g,y)};}catch(e){}if(!md||!md.b)continue;md.id=-7;md.name='проба';md.status='prod';md.made=100;md.vol=50;
         for(const k of CHAR_K){try{const D=xCharData(md,s,k);n2++;if(D.extra.some(x=>x.rest))r2.push(pk+y+g+k);}catch(e){}}try{const D=xCostData(md,s);n2++;if(Math.abs(D.rest)>=1&&Math.abs(D.rest)>D.uc*0.002)r2.push(pk+y+g+'$');}catch(e){}}}}
   CK(n2>1500&&!r2.length,'11 героев, каждые пять лет, четыре класса (эталон класса на заводе героя): окон — '+n2+', «не сошлось» — '+r2.length+(r2.length?' ('+r2.slice(0,4).join(',')+')':''));
   const s=load('honda-1971-04'),md=s.models.find(m=>m.status==='prod'&&!isMoto(m)&&!isTruck(m)),D=xCharData(md,s,'econ'),W=D.rows.filter(r=>r.wt!=null);
   const tw=D.rows.find(r=>/ресурс шин/.test(r.l)),fw=D.rows.find(r=>/расход/.test(r.l));
   CK(W.length===D.rows.length&&Math.abs(W.reduce((a,r)=>a+r.wt,0)-1)<1e-9&&tw&&fw&&tw.wt<0.04&&fw.wt>0.3,'у строк окна черты — вес: расход '+Math.round(fw.wt*100)+' %, шины '+Math.round(tw.wt*100)+' % (видно, почему шины почти ничего не дают)');
   const html=xpopTable(D.rows,D.extra,'соперник',D.tot,'');CK(/в степени [\\d,]+/.test(html)&&!/вес \\d+ %/.test(html)&&!/Прочее/.test(html),'81.28 п. 4: в таблице окна — степень строки («в степени 0,8»), а не «вес N %» с разным смыслом; слова «Прочее» нет');
   CK(X_REST==='Не сошлось с расчётом'&&typeof xRestNote==='function','расхождение называется прямо и идёт в журнал ошибок');
   // кэш черт: доводка своего узла меняет его черты при том же номере
   s.custom=s.custom||[];const ow=s.custom.find(x=>x.k==='e'&&s.models.some(m=>m.e===x.id&&m.status==='prod'));
   if(ow){const m2=s.models.find(m=>m.e===ow.id&&m.status==='prod'),a=charOf(m2,s.y).econ,f0=ow.fuel,r0=ow.rev;ow.fuel=f0*0.8;ow.rev=(ow.rev||1)+1;const b=charOf(m2,s.y).econ;ow.fuel=f0;ow.rev=r0;
     CK(b>a*1.05,'доводка своего мотора (расход −20 %) сразу видна в чертах модели: экономичность '+a.toFixed(3)+' → '+b.toFixed(3)+' (кэш знает номер доводки)');}
   else CK(false,'в сохранении «Хонда» нет своего мотора на модели в выпуске — кэш проверить не на чем');}
  // ================= 8.27. Свой узел ставится на модель в выпуске =================
  {const s=load('honda-1971-04');s.cash=5e7;s.pending=[];const md=s.models.filter(m=>m.status==='prod'&&isMoto(m)).sort((a,b)=>(b.lastSold||0)-(a.lastSold||0))[0];
   // новый свой мотор на основе мотора модели
   const sp={k:'e',moto:true,base:md.e,tech:[],goal:'econ',gl:1,name:'Проба-мотор',into:0},P=ownPreview(s,sp);
   CK(P&&!P.why,'своя разработка на основе мотора «'+md.name+'» считается'+(P&&P.why?': '+P.why:''));
   OWN_UI.md=md.id;ownDraft=Object.assign({},sp);const H=[];const os=openSheet;openSheet=h=>{H.push(h);};openOwn('e',true);const h=H[H.length-1]||'';
   CK(/Что получит «/.test(h)&&/газета спросит/.test(h)&&/Переналадка — около/.test(h)&&/выпуск встанет на 4 недели/.test(h)&&/покупател/.test(h),'до старта окно говорит, что получит модель: срок, переналадка, простой, оценка покупателя');
   const n0=rdActive(s).length;if(rdActive(s).length>=rdSlots(s))s.rd.projs.pop();const n1=rdActive(s).length;ACT.ownStart();openSheet=os;const pj=rdActive(s)[rdActive(s).length-1];
   CK(rdActive(s).length===n1+1&&pj&&pj.kind==='own'&&pj.forMd===md.id,'проект, начатый из карточки модели, помнит модель');
   const e0=md.e,c0=s.cash;s.pending=[];pj.prog=pj.need;s.rd.projs=s.rd.projs.filter(p=>p!==pj);ownDone(s,pj);const x=s.custom[s.custom.length-1];
   const evS=s.pending.find(e=>e.kicker==='КБ · свой узел'),evP=s.pending.find(e=>e.kicker==='КБ · своя разработка');
   CK(x&&x.name==='Проба-мотор'&&evS&&evP&&/Поставить на «/.test(evS.choices[0][0])&&/Оставить для новой модели/.test(evS.choices[2][0])&&/Запатентовать/.test(evP.choices[0][0]),'узел готов — две газеты: «Поставить на модель / оставить» и отдельно патент');
   CK(/или на модель в выпуске/.test(evP.text),'газета о готовом узле говорит и о модели в выпуске');
   const cost=swapCost(s,md,'e',x.id);s.pending=[evS];resolve(evS.choices[0][1]);
   CK(md.e===x.id&&Math.abs((c0-s.cash)-cost)<1&&md.halt>0.9&&md.swaps&&md.swaps.length===1,'«Поставить»: модель ездит с новым мотором, переналадка оплачена ('+money(cost)+'), выпуск встанет на четыре недели');
   // простой виден в выпуске следующего месяца, потом выпуск возвращается
   s.pending=[];BOTS_OFF=true;const plan0=md.plan;md.plan=String(Math.max(50,Math.round(md.lastMade||100)));step();const m1=md.lastMade;s.pending=[];step();const m2=md.lastMade;md.plan=plan0;
   CK(m1<m2*0.3&&md.halt===0,'месяц переналадки: сделано '+m1+', следующий — '+m2);
   CK(/Свой узел «Проба-мотор» вместо/.test(ownXpHTML(md,s).replace(/<[^>]+>/g,'')),'разница видна в «Как посчитано»: свой узел вместо прежнего');
   // готовый узел, не стоящий ни на одной модели: кнопка в карточке и совет
   const s2=load('honda-1971-04');s2.cash=5e7;s2.pending=[];const mB=s2.models.filter(m=>m.status==='prod'&&isMoto(m))[0],x2=ownBuild(s2,{k:'e',moto:true,base:mB.e,tech:[],goal:'power',gl:3});x2.id='xe_t1';x2.name='Запас-мотор';x2.made={y:s2.y,m:s2.m};s2.custom.push(x2);ownSync(s2);
   const line=ownModelLine(mB,s2);CK(/Готов свой узел: <b>Запас-мотор<\\/b>/.test(line)&&/data-act="mdSwap"/.test(line)&&/Свой узел для этой модели/.test(line)&&!/Улучшить узел этой модели/.test(line),'карточка модели: готовый свой узел с кнопкой «Поставить»; кнопка разработки названа «Свой узел для этой модели»');
   const R=swapReady(s2,mB).find(o=>o.x.id==='xe_t1');CK(R&&R.c>0&&R.w===4&&R.G&&R.G.dS>0,'цена и простой переналадки показаны: '+(R?money(R.c)+', '+R.w+' нед.':'нет'));
   CK(swapWhy(s2,mB,'e',mB.e)==='этот узел уже стоит на модели'&&/автомобильный|мотоциклетный/.test(swapWhy(s2,s2.models.find(m=>m.status==='prod'&&!isMoto(m)),'e','xe_t1')),'мотоциклетный мотор на автомобиль не ставится; тот же узел — не ставится');
   const A=adviceList(s2).filter(t=>/Свой узел «Запас-мотор» готов, но не стоит ни на одной модели/.test(t.text));
   CK(A.length<=1&&(A.length===0||/Поставить/.test(A[0].btn)),'совет о готовом узле без модели: '+(A[0]?A[0].text.slice(0,100):'узел не лучше прежнего — совета нет'));
   ACT.mdSwap({id:String(mB.id),k:'e',x:'xe_t1'});ACT.rf89do();CK(mB.e==='xe_t1','кнопка «Поставить» в карточке открывает лист с этим узлом (0.89), кнопка листа его ставит');
   // модель в КБ: узел меняется без денег
   const dv=s2.models.find(m=>m.status==='dev'&&isMoto(m));if(dv){const c1=s2.cash,x3=Object.assign({},x2,{id:'xe_t2',name:'Запас-2'});s2.custom.push(x3);ownSync(s2);CK(swapDo(s2,dv,'e','xe_t2')&&dv.e==='xe_t2'&&s2.cash===c1,'модель в КБ получает узел без переналадки');}
   OWN_UI.md=null;ownDraft=null;}
  // ================= 6.13, 8.41. Газета и фильм первого дня — по году и стране =================
  {const T=(c,y)=>{const e=startEra80({y,country:c});return e?e[1]:null;};
   CK(T('us',1940)===null&&T('us',1950)==='Мир снова садится за руль'&&T('us',1960)!==T('us',1950)&&T('us',1973)!==T('us',1960)&&T('us',1985)!==T('us',1973)&&T('us',1995)!==T('us',1985),'газета первого дня: свой заголовок у 1950, 1960, 1973, 1985 и 1995 годов (раньше один на все годы после 1946-го)');
   CK(/Индия/.test(T('in',1954))&&/грузовик/.test(T('cn',1956))&&/Корея/.test(T('kr',1968))&&T('in',1954)!==T('us',1954),'«Тата» (1954), Первый автозавод (1956) и «Хёндэ» (1968) — заголовки своих стран: «'+T('in',1954)+'», «'+T('cn',1956)+'», «'+T('kr',1968)+'»');
   // партии героев: первая газета — своего года и страны
   const first=(pk)=>{const P=PIONEERS[pk];START1895=false;try{newGame(pk,P.c,P.co,'normal');G.pending=[];introPapers(G);}catch(e){return null;}return {s:G,ev:G.pending[0],all:G.pending.slice(0,3)};};
   const ta=first('tata'),ra=first('rao'),ch=first('chung');
   CK(ta&&ta.ev&&/Индия строит/.test(ta.ev.title)&&/1954/.test(ta.ev.kicker)&&ra&&ra.ev&&/грузовик/.test(ra.ev.title)&&ch&&ch.ev&&/Корея/.test(ch.ev.title),'первая газета партии: Тата — «'+(ta&&ta.ev?ta.ev.title:'нет')+'», Жао Бинь — «'+(ra&&ra.ev?ra.ev.title:'нет')+'», Чон — «'+(ch&&ch.ev?ch.ev.title:'нет')+'»');
   // Хонда: август 1949 года, не «январь» и не Париж девяностых
   const P=PIONEERS.honda;let hs=null;try{START1895=false;G=newMotoGame('honda','jp',P.co,'normal')||G;G.pending=[];motoIntroPapers(G);hs=G;}catch(e){console.log('ош',e.message);}
   if(hs){const e0=hs.pending[0],e1=hs.pending[1];CK(hs.y===1949&&e0&&/^Август 1949$/.test(e0.kicker)&&/два колеса|на двух/.test(e0.title)&&!/де Диона|Париж/.test(e0.text)&&!/Январь/.test(e0.kicker),'Хонда начинает с газеты «'+(e0?e0.kicker+' · '+e0.title:'нет')+'» — без Парижа девяностых');
     CK(cityOf(hs)==='Хамамацу'&&e1&&e1.kicker==='Хамамацу','город первой газеты Хонды — Хамамацу');}
   else CK(false,'партия Хонды не началась');
   const M=(c,y,m)=>{const e=motoEra80({y,m:m||0,country:c});return e?e[0]:null;};
   CK(M('fr',1895)===null&&M('us',1903)&&M('uk',1916)&&M('de',1925)&&M('jp',1949,7)!==M('us',1949,7)&&M('jp',1975)===M('us',1975),'газета мотомастерской — по эпохам; 1895 год — прежняя');
   // фильм: историческому герою без своего фильма — никакого; своему герою позднего старта — без глав раньше старта
   const tt=first('tata');CK(tt&&(sagaList(tt.s).length===0||sagaList(tt.s)===SAGA.tata)&&!sagaList(tt.s).some(c=>SAGA.custom&&SAGA.custom.includes(c)),'у «Таты» чужого фильма нет (свой — медиа-сессия 0.80): глав — '+(tt?sagaList(tt.s).length:'?'));
   let seen0=0;if(tt){const s=tt.s;s.pending=[];BOTS_OFF=true;for(let i=0;i<14;i++){step();if((s.saga&&s.saga.seen||[]).length)seen0++;s.pending=s.pending.filter(e=>!e.saga);if(s.pending.length>6)s.pending=[];}CK(seen0===0&&!Object.keys(s.sagaB||{}).length,'за 14 месяцев партии «Таты» не пришло ни одной главы и ни одной прибавки из фильма');}
   CK(sagaList({pioneer:'custom',y0:1960,country:'us',y:1960}).every(c=>!(sagaWhenY(c,{country:'us'})>0&&sagaWhenY(c,{country:'us'})<1960))&&sagaList({pioneer:'custom',y0:1960,country:'us',y:1960}).length<sagaList({pioneer:'custom',country:'us',y:1895}).length,'у своего героя со стартом в 1960 году нет глав 1911, 1914, 1920, 1929, 1931 и 1948 годов');
   CK(sagaList({pioneer:'ford',country:'us',y:1899}).length>3&&sagaList({pioneer:'honda',country:'jp',y:1949,y0:1949.6}).length===SAGA.honda.length,'свои фильмы героев — как были');
   // сохранение автора: прибавки чужих глав сняты
   const raw=JSON.parse(JSON.stringify(S.read('tata-1961-05'))),b0=Object.keys(raw.sagaB||{}).length,s1=load('tata-1961-05');
   CK(b0>=3&&!Object.keys(s1.sagaB||{}).length&&!Object.keys(s1.sagaSeg||{}).length&&s1.saga.fix80===1&&(s1.saga.seen||[]).length===0&&(s1.log||[]).some(l=>/шли не про вас/.test(l.t||l.text||JSON.stringify(l))),'сохранение «Тата»: '+b0+' прибавок из чужого фильма сняты, в журнале — одна строка');
   const s2=load('honda-1971-04');CK(Object.keys(s2.sagaB||{}).length>=3&&(s2.saga.seen||[]).length===4&&!s2.saga.fix80,'сохранение «Хонда»: свой фильм и его прибавки на месте');
   // завод в Бомбее: снега нет
   const st=load('tata-1961-05');st.m=0;const PS=plantState(st);st.m=6;const PM=plantState(st);const sj=load('toyoda-1961-06');sj.m=0;
   CK(PS.sea==='s'&&PS.dry===1&&PM.dry===0&&plantState(sj).sea==='w','Бомбей в январе — без снега, сухая трава; в июле — зелёная; у Японии зима как была');
   CK(typeof voiceFail80==='function'&&typeof voiceRetry80==='function'&&typeof ACT.voiceRetry==='function'&&/voicefail/.test(__CSS),'ролик не молчит молча: строка «Голос не загрузился» и кнопка «Повторить»');}
  // ================= 8.41, раздел 2. Грузовик — по году модели; вложения — по стране и году =================
  {const d={e:'e70',g:'g7',c:'c5',k:'k4',b:'b8',w:'w8',t:'t0'},P=parts(d);const a=carSVG(d,{y:1922}),b=carSVG(d,{y:1938}),c=carSVG(d,{y:1954});
   CK(new Set([a,b,c]).size===3&&/svg/.test(c),'грузовик рисуется по году модели: 1922, 1938 и 1954 годы — три разных рисунка');
   CK(truckArt80(d,P,{y:1954})==='truck50'&&truckArt80(d,P,{y:1935})==='truck30'&&truckArt80(d,P,{y:1920})===null&&truckArt80({...d,b:'b12'},parts({...d,b:'b12'}),{y:1954})===null&&truckArt80({...d,b:'b44'},parts({...d,b:'b44'}),{y:1954})===null,'закрытая кабина — с 1928 года, цельнометаллическая — с 1946-го; тяжёлый грузовик и фургон — со своими рисунками');
   const lm={...d,launched:mi({y:1922,m:0}),status:'prod'};G=load('tata-1961-05');CK(carSVG(lm,{})===a&&carSVG({...d,status:'draft'},{})===c,'модель 1922 года и в 1961 году рисуется машиной 1922 года; новая — машиной своего года');
   const us=y=>({y,m:5,country:'us'});
   CK(!/1929|1920|1907/.test(stockNote(us(1905)))&&/1907/.test(stockNote(us(1910)))&&/1937/.test(stockNote(us(1956)))&&!/1962|1973|1987/.test(stockNote(us(1956)))&&/1987/.test(stockNote(us(1990))),'паники биржи в подписи — только уже случившиеся: в 1956 году «'+stockNote(us(1956))+'»');
   CK(!/свободы/.test(bondNote('us',us(1956)))&&/свободы/.test(bondNote('us',us(1918)))&&!/свободы/.test(bondNote('us',us(1905)))&&!/инфляц/.test(bondNote('jp',{y:1930,m:0,country:'jp'}))&&/инфляц/.test(bondNote('jp',{y:1950,m:0,country:'jp'}))&&/рупийные/.test(bondNote('in',{y:1956,m:0,country:'in'})),'подпись облигаций — по годам: «займы свободы» — только в 1917–1922 годах');
   CK(Object.keys(BOND).every(c=>typeof bondNote(c,{y:1960,m:0,country:c})==='string'&&bondNote(c,{y:1960,m:0,country:c}).length>5),'подпись есть у облигаций всех '+Object.keys(BOND).length+' стран');
   const tm=SUPPLY.find(x=>x.k==='timber');
   CK(supOffer(tm,us(1925))&&!supOffer(tm,us(1956))&&!/1920 году/.test(supNote(tm,us(1905)))&&/1920 году/.test(supNote(tm,us(1925)))&&SUPPLY.every(S=>!/19[2-9]\\d/.test(supNote(S,us(1905)))),'лес предлагают до 1936 года; пример из истории — только когда он уже случился (в 1905 году — ни одного года вперёд)');
   const s=load('tata-1961-05');const fo=isOpen;isOpen=()=>true;const h=invHTML(s);isOpen=fo;
   CK(!/займы свободы|Леса и лесопилки|осень 1929-го|Форд купил огромные леса/.test(h)&&/Джамшедпур/.test(h)&&/Индийские облигации|Заём Индия/.test(h)&&Math.max(h.indexOf('Индийские облигации'),h.indexOf('Заём Индия'))<(h.indexOf('Облигации США')<0?1e9:h.indexOf('Облигации США'))/* 0.80 (8.42): заём своей страны */,'«Финансы» у «Таты» в 1961 году: свои облигации первыми, без «займов свободы», лесопилок и «осени 1929-го»');
   const c0=s.cash;s.cash=5e6;CK(supBuy(s,'timber')===false&&!supOf(s).timber,'лес в 1961 году купить нельзя');s.cash=c0;
   const s2=load('toyoda-1961-06');const k0=supK(s2);invOf(s2).sup.timber={cover:matSpend(s2)*2,val:100000};const f0=isOpen;isOpen=()=>true;const h2=invHTML(s2);isOpen=f0;CK(Math.abs(supK(s2)-k0)<1e-9&&/пользы больше нет/.test(h2),'лес, купленный раньше, в 1961 году деталей уже не удешевляет — и об этом сказано');delete s2.inv.sup.timber;
   const s3=load('ford-1944-bot');s3.y=1930;s3.m=0;const ka=supK(s3),tb=s3.inv.sup.timber;delete s3.inv.sup.timber;const kb=supK(s3);s3.inv.sup.timber=tb;s3.y=1944;const kc=supK(s3);CK(tb&&ka<kb-0.004&&kc>ka+0.003&&kc<kb,'в 1930 году свой лес удешевляет детали, как раньше; к 1944 году его польза уходит');}
  console.log((bad?'ОШИБКИ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
