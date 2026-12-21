/* ================= NEWSPAPER ================= */
// «Также в номере»: свежая новость держится пару месяцев, потом газета перебирает события последних полутора лет — не старше
FLAVOR.sort((a,b)=>a[0]*12+a[1]-(b[0]*12+b[1]));
// 0.60, этап 11: шестое поле заметки — герои, которым она не печатается (запуск их же марки)
function flvFor(s,x){return !x[5]||!s||!x[5].split(',').includes(s.pioneer);}
function flavorOf(s){const now=s.y*12+s.m,age=x=>now-(x[0]*12+x[1]),L=FLAVOR.filter(x=>flvFor(s,x)&&age(x)>=0&&age(x)<=(x[4]||18));
  if(!L.length){const past=FLAVOR.filter(x=>flvFor(s,x)&&age(x)>=0);return past.length?past[past.length-1]:FLAVOR[0];}
  const fresh=L.filter(x=>age(x)<=2);return fresh.length?fresh[fresh.length-1]:L[mi(s)%L.length];}
function flavorLine(s){return flavorOf(s)[2];}
// «Также в номере» на выпуск: 2–3 заметки своего времени; свежие — первыми, остальные — те, что реже попадались (не повторяем одну и ту же)
function flavorPick(s,y,m,n,seed,mark){const now=y*12+m,age=x=>now-(x[0]*12+x[1]),seen=s.flvSeen||(s.flvSeen={}),lim=mark?2:99;
  // заметка попадает в газеты не больше двух раз; кончились свежие — «как это было» из прошлых лет (по разу), а нет и таких — место под рынок
  const ALL=FLAVOR.concat(typeof botFlv==='function'?botFlv(s):[]);/* 0.41: ходы живых соперников — тоже новости номера */
  let L=ALL.filter(x=>{const a=age(x);return flvFor(s,x)&&a>=0&&a<=(x[4]||18)&&(seen[x[2]]||0)<lim;});
  if(!L.length)L=ALL.filter(x=>{const a=age(x);return flvFor(s,x)&&a>=12&&a<=72&&!(seen[x[2]]||0);}).slice(-6);
  const r=mulberry32((seed||0)*7919+now*104729),sc=L.map(x=>{const n0=seen[x[2]]||0;return {x,k:(age(x)<=1&&!n0?-15:0)+n0*6+age(x)/6+r()*4};});sc.sort((a,b)=>a.k-b.k);
  const out=sc.slice(0,n).map(o=>o.x[2]);if(mark)out.forEach(t=>seen[t]=(seen[t]||0)+1);return out;}
const agoTxt=(f,y,m)=>{const mo=y*12+m-(f[0]*12+f[1]),a=Math.floor(mo/12);/* 0.74: заметке трёх месяцев и старше — когда это было (в июне 1949-го «в Лондоне открылись Олимпийские игры» — это июль 1948-го) */if(a<1&&mo>=3)return `В ${MONTHS_P[f[1]]}${f[0]!==y?' '+f[0]+'-го':''}: `;return a<1?'':a===1?'Год назад: ':a<5?a+' года назад: ':a+' лет назад: ';};
const flvByTitle=t=>FLAVOR.find(x=>x[2]===t)||(typeof botFlv==='function'&&typeof G!=='undefined'&&G?botFlv(G).find(x=>x[2]===t):null);
// Полная заметка «из того же номера»; назад — к выпуску
function flavorHTML(t){const f=flvByTitle(t);if(!f)return '';const im=f[3]&&IMG[f[3]],txt=FLAVOR_TXT[t]||(typeof botNewsTxt==='function'?botNewsTxt(G,t):'')||t,M=MAST[G.country];
  return `<article class="paper">
    <div class="p-top"><span>${MONTHS_N[f[1]]} ${f[0]}</span><span>Также в номере</span><span>${M[1]}</span></div>
    <h1 class="p-mast ${M[2]?'frak':''}">${M[0]}</h1><div class="p-rule"></div>
    <h2 class="p-head">${esc(t)}</h2>
    ${im?`<figure class="p-fig old" style="margin-inline:0"><img src="${im.src}" alt="" referrerpolicy="no-referrer">${credit(im)}</figure>`:''}
    <div class="p-cols">${txt.split('\n').filter(Boolean).map((p,i)=>`<p class="${i===0&&!/^[\d«"—–-]/.test(p)?'lead':''}">${esc(p)}</p>`).join('')}</div>
    <div class="p-btns"><button class="p-btn" data-act="paperBack">← К номеру</button></div></article>`;}
/* 0.51, этап 8 (автор: «Сотая машина» — а нарисован мотоцикл): рисунок к заметке о компании — того рода, о котором заметка.
   Говорится о мотоцикле — мотоцикл; о грузовике или автобусе — грузовик; иначе — автомобиль (а не «лучшее, что есть в продаже»:
   у фирмы с мотоциклами лучшим по счёту выходил мотоцикл). Нужного рода нет — лучшее из того, что есть. */
function paperArtWant(o){const t=(o.title||'')+' '+(o.deck||'');return /мотоцикл|мотоциклет/i.test(t)?'moto':/грузовик|фургон|автобус|трактор/i.test(t)?'truck':'car';}
function paperOwnModel(o,s){const prod=s.models.filter(m=>m.status==='prod'),w=paperArtWant(o),is=m=>w==='moto'?isMoto(m):w==='truck'?isTruck(m)&&!isMoto(m):!isMoto(m)&&!isTruck(m);
  const pool=prod.filter(is),L=pool.length?pool:prod.filter(m=>w==='moto'||!isMoto(m)).length?prod.filter(m=>w==='moto'||!isMoto(m)):prod;return L.slice().sort((a,b)=>modelR(b,s)-modelR(a,s))[0]||s.models.find(is)||s.models[0];}
function paperHTML(o,s){
  // своя машина — только в новостях о компании; в остальных — фото события или ничего
  // 0.40: новость об аэроплане — рисунок аэроплана (airId), новость без машины (noArt) — без рисунка; раньше в заметке о перелёте
  // или конкурсе стоял лучший автомобиль или мотоцикл компании (отзыв: «изображение на объявлении часто ни о том»)
  const M=MAST[s.country],own=o.car||o.carId||o.own,air=o.air||(o.airId&&s.air?s.air.models.find(m=>m.id===o.airId):null)||null;
  // 0.51, этап 8б: заметка с кадром кинохроники (новинки поставщиков, «Прототип готов», хроника эпохи) — без рисунка «лучшей машины фирмы»: она там ни при чём
  const rid0=paperReelId(o);
  const md=air||o.noArt?null:o.car||(o.carId&&s.models.find(m=>m.id===o.carId))||(own&&!rid0?paperOwnModel(o,s):null);
  const L=s.last,paras=(o.text||'').split('\n').filter(Boolean),py=o.y||s.y,pm=o.m===undefined?s.m:o.m,also=(o.also?o.also:flavorPick(s,py,pm,2,o.arch||0,false)).map(flvByTitle).filter(Boolean);
  const fig=o.img&&IMG[o.img]?`<figure class="p-fig old" style="margin-inline:0"><img src="${IMG[o.img].src}" alt="" referrerpolicy="no-referrer">${credit(IMG[o.img])}</figure><div class="p-cap">${esc(o.imgCap||o.title)}</div>`
      :air?`<figure class="p-fig p-air" style="margin-inline:0">${airArtSVG(air,{y:py+pm/12,c:s.country,mark:o.mark||0})}</figure><div class="p-cap">${esc(o.caption||('«'+air.name+'» компании «'+s.company+'»'))}</div>`
      :md?`<figure class="p-fig" style="margin-inline:0">${carArt(md,Object.assign({paper:1},o.carOpt||{}))}</figure><div class="p-cap">${esc(o.caption||('«'+md.name+'» компании «'+s.company+'»'))}</div>`:'';
  const hist=o.hist&&IMG[o.hist]?`<div class="p-hist"><img src="${IMG[o.hist].src}" alt="" referrerpolicy="no-referrer"><span>${esc(o.histCap||'Так было в истории')}</span></div>`:'';
  // кинохроника — кадром плёнки прямо в номере (кнопка «▶» запускает ролик, газета остаётся открытой)
  const rid=paperReelId(o),reel=rid?paperReelHTML(rid,s):'',ch=(o.choices||[['Дальше','close']]).filter(c=>!(reel&&/^reel:/.test(c[1])));
  return `<article class="paper ${REDUCE?'':'spin'}">
    <div class="p-top"><span>${cityOf(s)} · ${MONTHS_N[s.m]} ${s.y}</span><span>№ ${mi(s)+1}</span><span>${M[1]}</span></div>
    <h1 class="p-mast ${M[2]?'frak':''}">${M[0]}</h1><div class="p-rule"></div>
    <div class="p-kick">${esc(o.kicker||'Экстренный выпуск')}</div>
    <h2 class="p-head">${esc(o.title)}</h2>${(()=>{const g=typeof evGist==='function'?evGist(o):null;return g?`<div class="p-gist ${g.tone}">${g.lab?`<b>${g.lab}</b>`:''}<span>${esc(g.txt)}</span></div>${o.mean&&o.deck?`<div class="p-deck">${esc(o.deck)}</div>`:''}`:'';})()}
    ${fig}${reel}
    <div class="p-cols">${paras.map((p,i)=>`<p class="${i===0&&!/^[\d«"—–-]/.test(p)?'lead':''}">${esc(p)}</p>`).join('')}</div>${o.wk&&typeof wikiBoxHTML==='function'?wikiBoxHTML(o.wk):''}${hist}
    <div class="p-side p-alsos">${also.length?'<b class="p-also-h">Также в номере</b>':''}${also.map(f=>{const im=f[3]&&IMG[f[3]];return `<button class="p-also" data-act="paperAlso" data-k="${esc(f[2])}">${im?`<img src="${im.src}" alt="" referrerpolicy="no-referrer">`:''}<span>${agoTxt(f,py,pm)}${esc(f[2])}<i>читать ›</i></span></button>`;}).join('')}
      ${typeof achPaperHTML==='function'?achPaperHTML(o,s):''}<div class="p-mkt"><b>Рынок</b>${L?`${soldLine80(L)}${L.milN?` (армии — ${fmtN(L.milN)})`:''} · ${s.over&&s.soldTo?'ваши деньги '+money(s.soldTo.mine):s.cash<0?'долг поставщикам и рабочим '+money(-s.cash):'касса сейчас '+money(s.cash)}`:'Первые продажи впереди'}</div></div>
    ${o.arch!==undefined?`<div class="p-nav"><button class="p-btn alt" data-act="reopenPaper" data-k="${o.arch-1}" ${o.arch>0?'':'disabled'}>◀ Раньше</button><span>${o.arch+1} из ${G.papers.length}</span><button class="p-btn alt" data-act="reopenPaper" data-k="${o.arch+1}" ${o.arch<G.papers.length-1?'':'disabled'}>Позже ▶</button></div>`:''}
        <div class="p-btns">${(ch.length?ch:[['Дальше','close']]).map((c,i)=>`<button class="p-btn ${i?'alt':''}" data-act="${o.act||'paperChoose'}" data-k="${c[1]}">${esc(c[0])}</button>`).join('')}</div>
  </article>`;
}
const PW=document.getElementById('paperWrap');
let PAPER_CUR=null;
function showPaper(o,store=true){
  if(store){if(!o.also)o.also=flavorPick(G,G.y,G.m,2,G.papers.length+mi(G),true);if(!o.achs&&G.achNew&&G.achNew.length){o.achs=G.achNew.slice(-4);G.achNew=[];}
    G.papers.push({d:dstr(G),y:G.y,m:G.m,title:o.title,deck:o.deck||'',text:o.text,kicker:o.kicker||'',img:o.img||'',imgCap:o.imgCap||'',carId:o.carId||(o.car&&o.car.id)||null,airId:o.airId||(o.air&&o.air.id)||null,noArt:o.noArt?1:0,mark:o.mark?1:0,carOpt:o.carOpt||null,own:o.own?1:0,caption:o.caption||'',hist:o.hist||'',histCap:o.histCap||'',also:o.also,reel:paperReelId(o)||'',mean:o.mean||'',wk:o.wk||null,achs:o.achs||null});if(G.papers.length>40)G.papers.shift();save();}
  PAPER_CUR=o;PW.innerHTML=paperHTML(o,G);PW.hidden=false;PW.scrollTop=0;auSfx('paper',1);try{if(typeof wikiFill==='function')wikiFill(PW);}catch(_){errQuiet(_);}
}
function closePaper(){PW.hidden=true;PW.innerHTML='';}


/* ---------- газеты об игроке: начало пути, рекорды, новинки, итоги года ---------- */
// Фото из истории автомобиля, которые нужны газетам (загружаются вместе с остальными)
const HIST_PHOTOS=['Benz Patent-Motorwagen','Highland Park Ford Plant','Charles F. Kettering','Austin 7','Ford Model A (1927–1931)','Daimler Motor-Lastwagen','Oldsmobile Curved Dash','Ford Model T'];
const C_GEN={fr:'Франции',de:'Германии',uk:'Британии',us:'Америки',it:'Италии',ru:'России'};
function introPapers(s){if(s.y0!=null&&(s.y>1895||s.m>0)){introPapers60(s);return;}/* 0.60, этап 5: герой начинает не в январе 1895-го */const P=PIONEERS[s.pioneer],C=COUNTRIES[s.country],md=s.models[0],p=parts(md),me=P.name==='Свой персонаж',kids=DIF().simple;
  pushEvent({kicker:'Январь 1895',title:'Экипажи без лошадей',deck:'Моторная повозка из диковинки становится делом',img:'Benz Patent-Motorwagen',imgCap:'«Моторваген» Карла Бенца, 1886 год',choices:[['Читать дальше','ok'],['▶ Кинохроника','reel:intro']],
    text:'Десять лет назад Карл Бенц проехал по Мангейму на трёхколёсном «моторвагене», и прохожие шарахались от треска мотора. Теперь Панар и Левассор, Пежо и де Дион собирают экипажи, которые обгоняют почтовых лошадей, а газеты пишут о первых состязаниях моторов. Банкиры пожимают плечами, извозчики смеются: «Купите лучше лошадь».\nНо тот, кто сегодня откроет мастерскую, может посадить за руль весь мир.'},true);
  pushEvent({own:1,kicker:cityOf(s),title:`«${s.company}» открывает мастерскую`,deck:`${me?'Новый фабрикант':P.name} берётся строить автомобили`,
    text:`В мастерской ${s.workers} ${word82(s.workers,'рабочих')}, в кассе ${money(s.cash)}. Первая машина компании — «${md.name}»: ${p.e.name}, ${p.b.name.toLowerCase()}. Её уже продают ${s.dealers[s.country]} дилера в больших городах.\nЦель — к 1930 году стать величайшей автоимперией эпохи и потягаться с Ford, General Motors, Citroën и FIAT.\n`+
      (kids?'Помощник сам ставит цены, открывает дилеров, строит цеха и склад. Ваше дело — придумывать машины (в конструкторе есть кнопка «Самая прибыльная»), улучшать в КБ моторы и другие детали, выигрывать гонки и смотреть, как растёт империя. Советник на вкладке «Завод» подскажет, что делать.'
        :'С чего начать: следите за советником на вкладке «Завод» — у каждого совета есть кнопка. Загрузите конструкторское бюро: улучшения сразу делают машины лучше. Придумайте новую модель — кнопка «Самая прибыльная» поможет. Откройте дилеров там, где ваши машины купят. Один ход — один месяц.')},true);}
const MILES=[[100,'Сотая машина','Сто машин — это сто семей и фирм, которые больше не держат лошадь. Каждая проданная машина — реклама на улицах.'],
  [1000,'Тысячная машина','В 1901 году Oldsmobile продал 425 машин Curved Dash и считался гигантом. Вы уже обошли его рекорд!'],
  [10000,'Десять тысяч машин','Столько Ford T завод Форда собрал за 1909 год. Пора думать о поточной линии и конвейере.'],
  [100000,'Сто тысяч машин','Ford впервые перешагнул сотню тысяч машин в год в 1912 году. Ваша марка — среди великих.'],
  [1000000,'Миллионная машина','Миллионный Ford T сошёл с конвейера в декабре 1915 года. Теперь и у вас миллион!']];
// 0.80 (ТЗ 8.49, п. 8): примеры Oldsmobile 1901 года и Ford T — только партиям, начатым в ту эпоху; позже — без чужого века
const MILES_LATE=['Сто машин — это сто семей и хозяйств, которые выбрали вашу марку. Каждая проданная машина — реклама на улицах.','Тысяча машин — уже не мастерская, а завод с именем: о марке знают в своей стране.','Десять тысяч машин: марку видят на дорогах каждый день. Пора думать о потоке и новых цехах.','Сто тысяч машин — счёт большой фирмы: своя сеть, свои поставщики и своё место в стране.','Миллион машин: такой счёт за всю историю набрали немногие марки.'];
function checkMilestones(s){const n=totalSold(s);s.ms=s.ms||0;let m=MILES[s.ms];if(!m||n<m[0])return;if(typeof gameStartY==='function'&&gameStartY(s)>1910)m=[m[0],m[1],MILES_LATE[s.ms]||m[2]];s.ms++;const prodM=s.models.filter(x=>x.status==='prod'),carsM=prodM.filter(x=>!isMoto(x)),top=(carsM.length?carsM:prodM).sort((a,b)=>(b.lastSold||0)-(a.lastSold||0))[0];/* 0.51: к «сотой машине» — машина, а не мотоцикл, даже если мотоциклов продано больше */
  pushEvent({own:1,cel:[m[1]+'!',`«${s.company}» · продано ${fmtN(m[0])} ${word82(m[0],'машин')}`,'🚗'],carId:top?top.id:null,kicker:'Рекорд',title:`${m[1]} ${coName(s,'gen')}!`,deck:`${dstr(s)}: продано ${fmtN(m[0])} ${word82(m[0],'машин')}${top?`, лучше всех идёт «${top.name}»`:''}`,text:m[2]+`\nВ кассе ${money(s.cash)}, репутация ${Math.round(s.rep)} из 100. ${s.rep<50?'Поднимите репутацию надёжными машинами и победами в гонках.':'Покупатели доверяют вашей марке.'}`},true);
  try{trophyAdd(s,{kind:'record',title:m[1],sub:`продано ${fmtN(m[0])} ${word82(m[0],'машин')}`,story:m[2],key:'ms|'+m[0],carId:top?top.id:null,pt:`${m[1]} ${coName(s,'gen')}!`});}catch(_){errQuiet(_);}}
// 0.34: цену сравниваем с ценой равного спроса (при ней новинка продаётся как машины соперников), а не с «типичной»;
// и называем скрытый штраф, если он есть (открытый кузов в 1925 году, литые шины, слабый мотор…)
function launchPaper(s,md){if(s.pending.length>1)return;const C=classCompare(md,s,s.country),ks=CHAR_K.filter(k=>C.W[k]>0),best=ks.slice().sort((a,b)=>C.by[b]-C.by[a])[0],worst=ks.slice().sort((a,b)=>C.by[a]-C.by[b])[0],EQ=eqPrice(md,s),ref=EQ?EQ.P:refPrice(md,s),pr=md.price/ref-1;
  const HT=isTruck(md)?null:hiddenTerms(md,s),hw=HT?HT.L.filter(x=>x.d<-0.05).sort((a,b)=>a.d-b.d)[0]:null,eqTxt=EQ&&Math.abs(md.price/EQ.P-1)>=0.04?` Продастся как у соперников при ≈ ${money(Math.round(EQ.P/10)*10)}.`:'';
  const mo=isMoto(md),w=mo?'мотоцикл':'машина',verdict=C.S>=1.08?w+' лучше соперников':C.S>=0.9?w+' не хуже соперников':w+(mo?' уступает':' уступает')+' соперникам';
  if(!mo)reelUnlock(s,'model:'+md.id);
  // 0.32: о мотоцикле — мотоциклетное обозрение (кинохроника о мотоциклах — в 0.33, вместе с 3D-мотоциклами)
  pushEvent({carId:md.id,kicker:mo?'Мотоциклетное обозрение':'Автомобильное обозрение',title:`Новинка: «${md.name}»`,choices:mo?[['Читать дальше','ok']]:[['Читать дальше','ok'],['▶ Кинохроника','reel:model:'+md.id]],deck:`${KIND_NAME[rivalKind(md)]} от «${s.company}» · ${money(md.price)}`,
    text:`Обозреватель «${MAST[s.country][0]}» сравнил «${md.name}» с ${C.ref.name}. ${CHAR_NAMES[best]} — ${Math.round(C.by[best]*100)}% от соперника${C.by[best]>1.05?': здесь новинка впереди':''}. ${C.by[worst]<0.95?`Слабое место — ${CHAR_NAMES[worst].toLowerCase()}: ${Math.round(C.by[worst]*100)}%.`:'Слабых мест обозреватель не нашёл.'}\nИтог: ${verdict} (${Math.round(C.S*100)}%). Цена ${money(md.price)} — ${Math.abs(pr)<0.04?'как раз такая, при которой новинку берут как машины соперников':pr<0?`на ${Math.round(-pr*100)}% ниже цены, при которой её брали бы как машины соперников: покупатели заметят`:`на ${Math.round(pr*100)}% выше цены, при которой её брали бы как машины соперников: покупателей будет меньше`}.${eqTxt}${hw?`\nНо покупатели заметят. ${hw.txt} — продажи ×${hw.mul.toFixed(2).replace('.',',')}.`:''}`},true);}
// Итоги года: место среди марок страны; газета — когда место поменялось, при лидерстве и раз в пять лет
function yearReview(s){const home=s.country;if(!(s.homePrev>0))return;
  const rows=[{n:s.company,v:s.homePrev,you:1},...(COMPS[home]||[]).map((cp,i)=>({cp,o:(s.comps[home]||[])[i]})).filter(x=>!pkIs(x.cp,s)&&x.o&&(x.o.prev||0)>0).map(x=>({n:compName(x.cp,s),v:x.o.prev,img:(compModel(x.cp,s)||[])[2]}))].sort((a,b)=>b.v-a.v);
  const rank=rows.findIndex(r=>r.you)+1,prev=s.lastRank||99,y=s.y-1;s.lastRank=rank;if(rank===prev&&y%5!==0)return;if(s.pending.length>1)return;
  const lead=rows[0],second=rows[1],top=rows.slice(0,5).map((r,i)=>`${i+1}. ${r.n} — ${fmtN(r.v)}`).join('; ');
  const title=rank===1?(prev===1?`«${s.company}» остаётся первой маркой ${C_GEN[home]}`:`«${s.company}» — первая марка ${C_GEN[home]}!`):rank<prev?`«${s.company}» поднялась на ${rank}-е место`:rank>prev&&prev<99?`«${s.company}» опустилась на ${rank}-е место`:`${y} год: «${s.company}» на ${rank}-м месте`;
  const text=`Продажи машин в стране за ${y} год: ${top}${rank>5?`… ${rank}. ${s.company} — ${fmtN(s.homePrev)}`:''}.\n`+(rank===1?`Отрыв от «${second?second.n:'—'}» — ${fmtN(s.homePrev-(second?second.v:0))} ${word82(s.homePrev-(second?second.v:0),'машин')}. Удержаться на вершине труднее, чем подняться: конкуренты ответят новыми моделями и ценами.`
    :`До лидера — «${lead.n}» — не хватает ${fmtN(lead.v-s.homePrev)} ${word82(lead.v-s.homePrev,'машин','g')} в год. ${rank<=3?'Ещё рывок — и марка станет первой!':'Новая модель, дилеры в каждом городе и победы в гонках помогут подняться.'}`);
  if(rank===1)try{trophyAdd(s,{kind:'clip',title:`Первая марка ${C_GEN[home]} ${y}`,sub:`${fmtN(s.homePrev)} ${word82(s.homePrev,'машин')} за год`,story:`Продажи машин в стране за ${y} год: ${top}.`,key:'lead|'+y,y,m:11,pt:title});}catch(_){errQuiet(_);}
  pushEvent({own:1,kicker:'Итоги года',title,deck:`Рынок ${C_GEN[home]}: ${fmtN(rows.reduce((a,r)=>a+r.v,0))} ${word82(rows.reduce((a,r)=>a+r.v,0),'машин')} за ${y} год`,img:rank>1&&lead.img&&IMG[lead.img]?lead.img:'',imgCap:rank>1?`Лидер рынка: ${lead.n}`:'',text},true);}

// 0.80 (8.43, п. 7): строка «Рынок» в газете считает и мотоциклы (у Таты было «Продано машин за месяц: 54» при 2 448 мотоциклах)
function soldLine80(L){const cars=(L.sold||0)+(L.milN||0)+(L.ordN||0),mo=(L.msold||0)+(L.mordN||0);
  if(mo>0&&cars>0)return `Продано за месяц: ${fmtN(cars)} ${pluralT(cars,'машина','машины','машин')} и ${fmtN(mo)} ${pluralT(mo,'мотоцикл','мотоцикла','мотоциклов')}`;
  if(mo>0)return `Продано мотоциклов за месяц: ${fmtN(mo)}`;return `Продано машин за месяц: ${fmtN(cars)}`;}
