// 0.60, этап 11: фильмы новых героев и главы 1930–1960 годов у прежних — свои главы, сцены, вопрос, выбор с последствиями,
// годы в пределах партии, фото в списке для сборки, настоящие последствия (компаньоны, жалованье, забастовка), глава приходит в партии
require('./harness.js')(`
let bad=0,n=0;const CK=(c,t)=>{n++;if(!c){bad++;console.log('  FAIL',t);}else console.log('  ok ',t);};
const quiet=()=>{for(let i=0;i<8;i++)try{closePaper();}catch(_){};G.pending=[];};
const NEW=['packard','leland','dodge','nash','chrysler','opel','horch','austin','merosi','citroen','hendee','bettmann','harley','erikson','volvo','laurin','ledwinka','janecek','hashimoto','toyoda','honda'];
const TT=new Set(allTitles()),BK=Object.keys(SAGA_B),SK=Object.keys(SEG),FX=['cash','cashK','rep','b','seg','mood','legal','roy','sup','loan','stake','who','wage','strike','mil','buyout','afame'];
sagaRealInit();newGame('custom','fr','Т','normal');quiet();
const check=(L,k)=>{const out=[];L.forEach(c=>{if(!c.sc||c.sc.length<3)out.push(c.id+': мало сцен');if(!c.q)out.push(c.id+': нет вопроса');if(!c.o||c.o.length<2)out.push(c.id+': мало выборов');
  (c.o||[]).forEach(x=>{const f=x.fx||{};if(!x.t||!x.res)out.push(c.id+': выбор без текста');Object.keys(f).forEach(z=>{if(!FX.includes(z))out.push(c.id+': fx.'+z);});
    Object.keys(f.b||{}).forEach(z=>{if(!BK.includes(z))out.push(c.id+': b.'+z);});Object.keys(f.seg||{}).forEach(z=>{if(!SK.includes(z))out.push(c.id+': seg.'+z);});
    if(!sagaFxText(f,G))out.push(c.id+': у «'+x.t+'» нет последствий');});
  c.sc.forEach(x=>{if(x.img&&!TT.has(x.img))out.push(c.id+': фото не в списке');if(x.who&&!x.line||!x.who&&!x.say)out.push(c.id+': пустой кадр');});
  if(/доктор/i.test(JSON.stringify(c)))out.push(c.id+': доктор');});return out;};
// 1) у каждого нового героя — свой фильм от года старта до 1960-го
for(const k of NEW){const L=SAGA[k]||[],st=HERO_START[k],ys=L.map(c=>c.y),errs=check(L,k);
  CK(L.length>=4&&errs.length===0&&ys[0]===st.y&&ys.every((y,i)=>!i||y>=ys[i-1])&&ys[ys.length-1]<=1960&&L[0].when==='start',
    PIONEERS[k].name+': '+L.length+' глав, '+ys[0]+'–'+ys[ys.length-1]+(errs.length?' — '+errs.slice(0,3).join('; '):''));}
// 2) прежние герои — главы после 1929 года
const OLD=['ford','olds','benz','maybach','renault','peugeot','bugatti','ferrari','agnelli','rolls','morris','wanderer','bianchi','dedion','custom','fokker','junkers','sopwith','dehav','caproni','sikorsky','curtiss','voisin','farman','bleriot','wright'];
const late=OLD.map(k=>[k,(SAGA[k]||[]).filter(c=>c.y>=1930)]);
const lateErr=late.flatMap(([k,L])=>check(L,k));
CK(late.every(([k,L])=>L.length>=1)&&!lateErr.length,'прежние герои — главы 1930–1960 годов: '+late.reduce((a,[k,L])=>a+L.length,0)+' у '+late.length+' героев'+(lateErr.length?' — '+lateErr.slice(0,3).join('; '):''));
CK(late.every(([k,L])=>{const all=SAGA[k];return all.indexOf(L[0])===all.length-L.length;}),'новые главы — в конце фильма, по порядку лет');
// 3) все главы всех фильмов — с разными именами
{const seen=new Set(),dup=[];Object.values(SAGA).forEach(L=>L.forEach(c=>{if(seen.has(c.id))dup.push(c.id);seen.add(c.id);}));CK(!dup.length,'имена глав не повторяются'+(dup.length?': '+dup.join(', '):''));}
// 4) фильм — свой у каждого нового героя (не фильм «своего персонажа»)
for(const k of ['packard','opel','volvo','toyoda']){newGame(k,PIONEERS[k].c,'Т','normal');quiet();CK(sagaList(G)===SAGA[k],PIONEERS[k].name+': фильм свой');}
for(const k of ['harley','honda']){newMotoGame(k,PIONEERS[k].c,'М','normal','М1');quiet();CK(sagaList(G)===SAGA[k],PIONEERS[k].name+': фильм свой (мотоциклы)');}
// 5) настоящие последствия: компаньоны Auto Union и Michelin, жалованье и забастовка Форда
{newGame('horch','de','Хорьх','normal');quiet();G.y=1932;G.m=6;G.cash=5e6;G.last={mat:2e5,wage:1e5,ovh:5e4,dlr:0,ad:0,rd:0,int:0,rev:5e5,made:500};
  const ch=SAGA.horch.find(c=>c.id==='horch4');const p0=(G.partners||[]).length;sagaApply(G,ch.o[0].fx);CK((G.partners||[]).length===p0+1&&G.partners[G.partners.length-1].n==='Auto Union','Хорьх, 1932: «Войти в Auto Union» — совладелец Auto Union ('+Math.round(G.partners[G.partners.length-1].sh*100)+'%)');}
{newGame('citroen','fr','Ситроен','normal');quiet();G.y=1934;G.cash=5e6;G.last={mat:2e5,wage:1e5,ovh:5e4,dlr:0,ad:0,rd:0,int:0,rev:5e5};const ch=SAGA.citroen.find(c=>c.id==='citroen4');sagaApply(G,ch.o[0].fx);
  CK((G.partners||[]).some(p=>p.n==='Michelin'),'Ситроен, 1934: компаньоны — Michelin');}
{newGame('ford','us','Форд','normal');quiet();G.y=1937;G.wagePol='market';const ch=SAGA.ford.find(c=>c.id==='ford60b');sagaApply(G,ch.o[0].fx);CK(G.wagePol==='good','Форд, 1937: признать профсоюз — жалованье выше рынка');
  G.strikeNext=false;sagaApply(G,ch.o[1].fx);CK(G.strikeNext===true,'Форд, 1937: держаться без профсоюза — забастовка');}
// 6) глава приходит в партии в свой год: Volvo, 1944 — «Пять тысяч крон»
{newGame('volvo','se','Вольво','normal');quiet();G.y=1944;G.m=8;G.peakLast=1e5;/* 0.80 (4.5): глава о деле — по масштабу завода */G.saga={seen:SAGA.volvo.slice(0,2).map(c=>c.id),pick:{},last:-99,t0:mi(G)-200};G.pending=[];sagaCheck(G);
  const p=G.pending.find(e=>e.saga);CK(p&&p.saga==='volvo3','Volvo, сентябрь 1944 года: в газете — «'+(p?p.title:'нет')+'»');}
// 7) легенды новых героев и легенды 1930–1960 годов: детали из каталога, вид — из списка, снимок — в списке статей
{const CARS=NEW.filter(k=>!PIONEERS[k].moto),miss=[];CARS.forEach(k=>{const L=LEGENDS[k]||[];if(!L.length)miss.push(k+': нет легенд');
    L.forEach(x=>{PART_KEYS.forEach(q=>{const cat=PART_CATS.find(c=>c.k===q);if(x.d[q]&&!byId(cat.arr(),x.d[q]))miss.push(x.id+': '+q);});if(!KIND_TRIM[x.kind])miss.push(x.id+': вид');/* 0.80 (блок 5, 8.19/8.39, пакет героев 44b): легенды из истории марки (hist80) сделаны по строке модели, у них нет своей статьи для снимка */if(!x.hist80&&!TT.has(x.wiki))miss.push(x.id+': снимок');});});
  CK(!miss.length,'легенды новых автомобильных героев: '+CARS.reduce((a,k)=>a+(LEGENDS[k]||[]).length,0)+' у '+CARS.length+(miss.length?' — '+miss.slice(0,4).join('; '):''));
  newGame('citroen','fr','Ситроен','normal');quiet();G.y=1950;const L=legendsOf(G),two=L.find(x=>x.id==='ci_2cv'),ds=L.find(x=>x.id==='ci_ds');
  CK(two&&legendState(G,two)==='open'&&ds&&legendState(G,ds)==='locked','Ситроен, 1950: 2CV открыта, DS — ещё нет (гидропневматика — с 1955 года)');
  newGame('ford','us','Форд','normal');quiet();CK(/* 0.80 (пакет героев 44b): легенды идут по годам и среди них — модели из истории (Ford 1903), «Т» уже не первая — важно, что прежние на месте и по порядку */legendsOf(G).some(x=>x.id==='ford_v8')&&legendsOf(G).findIndex(x=>x.id==='ford_t')>=0&&legendsOf(G).findIndex(x=>x.id==='ford_t')<legendsOf(G).findIndex(x=>x.id==='ford_v8'),'Форд: к прежним легендам добавлен V8 1932 года');
  for(const c of ['se','jp','cz']){newGame('custom',c,'Т','normal');quiet();CK(legendsOf(G).length>=1,'свой персонаж, '+COUNTRIES[c].name+': легенда «'+legendsOf(G)[0].name+'»');}}
console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+n+')');if(bad)process.exitCode=1;`);
