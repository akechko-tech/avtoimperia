/* ================= 0.81 · трассы, 81.Т15–81.Т18, 81.Т20: СЕРИИ И ЧЕМПИОНАТЫ ПО ИСТОРИИ, РЕГИСТРАЦИЯ И ВЗНОС =================
   Слово автора (13 декабря): грузовики — «да», национальные чемпионаты — «да», «Чемпионат ралли добавь», «Американские серии»,
   «Для участия в чемпионате нужна регистрация и взнос, как в истории».
   Данные — 02j-series81-data.js (research/0.81/series/gen_series81.py): чемпионат мира по ралли 1973–1999 и кубок 1970–1972,
   NASCAR 1949–1999, чемпионат США (AAA/USAC/CART — пока сезоны, что нашлись), Trans-Am, Can-Am, IMSA GT, чемпионат Европы
   по гонкам грузовиков 1985–1999, национальные чемпионаты стран. У этапа — дата, трасса, победитель и марка по источнику;
   81.Т21: только этапы по источнику; ехать — только этап с настоящей картой трассы и дистанцией по источнику (ser81Play).
   Как устроено:
   • Серия — чемпионат игры (CHAMPS): зачёт марок по итогам этапов, на которые фирма записалась.
   • Записаться можно с сентября прошлого года до месяца перед первым этапом — если есть машина класса серии и есть присутствие
     в стране серии (у мировых серий — только машина). Взнос — по истории, где он нашёлся (SER81_REG), иначе — оценка по взносам
     этапов (так и подписано). Взнос — в бюджет гонок («Финансы»).
   • Этапы записанной серии становятся гонками календаря фирмы (добавляются в RACES и при загрузке партии); незаписанной — нет.
   • «Формула-1» с 1981 года (договор «Конкорд») — тоже только по записи на весь сезон; до того — заявка на каждый Гран-при, как было. */
const SER81_T={oval:'oval',circuit:'circuit',rally:'rally',hill:'hill'};
const SER81_BY={};SER81_R.forEach((r,i)=>{const k=r[0]+'|'+r[1];(SER81_BY[k]=SER81_BY[k]||[]).push(i);});
function ser81Rounds(id,y){return (SER81_BY[id+'|'+y]||[]).map(i=>SER81_R[i]);}
function ser81Name(id,y){const D=SER81_DEF[id];if(!D)return id;let n=D.n;(D.names||[]).forEach(([y0,nm])=>{if(y>=y0)n=nm;});return n;}
function ser81Key(r,i){return 's81_'+r[0]+'_'+i+'-'+r[1];}   // ключ кончается годом — так чистятся старые итоги (43-season.js)
// чемпионаты игры для серий (Монте-Карло и «Сафари» — гонки игры; чемпионат мира по ралли расширяется этапами серии)
Object.keys(SER81_DEF).forEach(id=>{const D=SER81_DEF[id];
  if(id==='wrc'&&CHAMPS.wrc){const h0=CHAMPS.wrc.has;CHAMPS.wrc.has=rc=>rc.ser81==='wrc'||h0(rc);
    CHAMPS.wrc.rules='Чемпионат мира по ралли — с 1973 года, зачёт марок: все этапы года по источникам (Rallypedia, Википедия), Монте-Карло и «Сафари» — гонки игры. Участие — по записи марки на сезон и взносу.';return;}
  CHAMPS[id]={short:(D.n.length>14?D.n.split(/[ (]/)[0]:D.n),off:true,w:D.nat?0.4:0.6,hd:'чемпион серии',big:D.reg==='world'?1:0,
    name:y=>ser81Name(id,y),title:y=>`${ser81Name(id,y)}: чемпион ${y}`,years:y=>y>=D.y0&&y<=D.y1&&ser81Rounds(id,y).length>0,has:rc=>rc.ser81===id,
    rules:`${ser81Name(id,D.y0)}: этапы года по источникам (${D.src.split(' — ')[0]}); участие — по записи на сезон и взносу.`};});
// очки серий 0.81 — 9-6-4-3-2-1, как у прочих чемпионатов игры
{const v0=champValue;champValue=function(id,rc,place,dnf){if(SER81_DEF[id]&&id!=='wrc'){if(dnf)return 0;return [9,6,4,3,2,1][place-1]||0;}return v0.apply(this,arguments);};}
// этап серии — гонка игры
function ser81Race0(r,i){const [id,y,m,d,name,track,city,host,typ,km,win,make]=r,D=SER81_DEF[id],t=SER81_T[typ]||'circuit';
  // 81.Т21 (слово автора 15.12: «Переделать, я просил реальные трассы»): дистанции «по умолчанию» (250 / 500 км) и этапы с условной датой
  // и трассой убраны — у этапа только дистанция по источнику (km 0 — не найдена) и настоящая карта (ser81Play)
  return {id:'s81_'+id,key:ser81Key(r,i),y,m,c:host,host,t,km:km||0,ser81:id,cls81:D.cls,map81:r[15]||'',oth81:r[16]||0,lapY81:r[14]||0,
    name:`${ser81Name(id,y)}: ${name}`,hist:`${name}${track&&track!==name?' — '+track:''}${city?', '+city:''}. ${win?`В истории победил ${win}${make?' ('+make+')':''}.`:''}`};}
// этап можно ехать только по настоящей карте трассы с дистанцией по источнику; остальные этапы сезона — по истории (зачёт — победители года)
// км этапа: по источнику; если в источнике только круги — круги × круг настоящей карты (REAL_LAP81)
function ser81Race(r,i){const rc=ser81Race0(r,i);if(!rc.map81){const id=ser81Map(r,i);if(id)rc.map81=id;}if(!rc.km&&r[13]>0){const id=ser81Map(r,i),L=id&&typeof REAL_LAP81!=='undefined'&&REAL_LAP81[id];
    if(L){rc.km=Math.round(r[13]*L/100)/10;rc.kmLaps81=r[13];}}return rc;}
function ser81Map(r,i){if(r[15])return r[15];const rc=ser81Race0(r,i),k=rc.key,had=typeof PASS80!=='undefined'&&PASS80[k];
  try{if(typeof PASS80!=='undefined'&&!had)PASS80[k]={v:r[5]||r[4],d:`${r[1]}-01-01`};return realIdOf(rc)||null;}catch(e){errQuiet(e);return null;}
  finally{if(typeof PASS80!=='undefined'&&!had)delete PASS80[k];}}
function ser81Play(r,i){return r[8]!=='rally'&&ser81Race(r,i).km>0&&!!ser81Map(r,i);}
function ser81PlayN(id,y){return (SER81_BY[id+'|'+y]||[]).filter(i=>ser81Play(SER81_R[i],i)).length;}
function ser81Inject(s){if(!s||!s.reg81)return 0;let n=0;const have=new Set(RACES.map(r=>r.key));
  Object.keys(s.reg81).forEach(y=>Object.keys(s.reg81[y]||{}).forEach(id=>{if(!SER81_DEF[id]||!s.reg81[y][id])return;
    (SER81_BY[id+'|'+y]||[]).forEach(i=>{const r=SER81_R[i],k=ser81Key(r,i);if(have.has(k)||!ser81Play(r,i))return;const rc=ser81Race(r,i);RACES.push(rc);have.add(k);n++;
      try{if(typeof PASS80!=='undefined'&&!PASS80[k])PASS80[k]={d:`${r[1]}-${String(r[2]+1).padStart(2,'0')}-${String(r[3]).padStart(2,'0')}`,km:rc.km,v:r[5]||r[4],pl:r[6]||'',f:rc.t,w:r[10]||'',car:r[11]||'',ch:'сезон: '+ser81Name(id,r[1]),src:SER81_DEF[id].src,lap:rc.lapY81||undefined};}catch(e){errQuiet(e);}});}));
  if(n)RACES.sort((a,b)=>a.y-b.y||a.m-b.m);return n;}
// 81.Т21: карта этапа — настоящий круг трассы (r[15], tracks/trackmap81.json); круг другой длины, чем в год этапа, — «карта другого года»
{const f0=realIdOf;realIdOf=function(rc){if(rc&&rc.ser81&&rc.map81)return rc.map81;return f0.apply(this,arguments);};}
{const f0=realData;realData=function(rc){const D=f0.apply(this,arguments);try{if(D&&rc&&rc.ser81&&rc.oth81&&!D.otherYear81){const L=D.pts.length*D.step/1000,k='_os81|'+rc.y+'|'+rc.lapY81;D._oy81=D._oy81||{};
    return D._oy81[k]||(D._oy81[k]=Object.assign({},D,{otherYear81:{lapMap:+L.toFixed(3),lapYear:rc.lapY81||0,y:rc.y,shape:1}}));}}catch(e){errQuiet(e);}return D;};}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{ser81Inject(s);}catch(e){errQuiet(e);}return s;};}
// допуск по классу серии
function ser81CarOk(m,cls,y){if(!m||m.status!=='prod'||(typeof isMoto==='function'&&isMoto(m)))return false;const k=typeof bodyKind==='function'?bodyKind(byId(BODIES,m.b)):'';
  const truck=!!(byId(BODIES,m.b)||{}).truck;if(cls==='truck')return k==='truck'||k==='dump'||k==='tank';if(truck)return false;
  if(typeof milOnly==='function'&&milOnly(m))return false;return true;}
function ser81Cars(s,id,y){const D=SER81_DEF[id];if(!D)return [];
  if(D.cls==='open'||D.cls==='single'){const gp={id:D.cls==='open'?'indy':'gpacf',t:D.cls==='open'?'oval':'circuit',y,m:5,key:'x81-'+y,c:'us'};
    try{return raceCarsFor(s,gp);}catch(e){errQuiet(e);return [];}}
  return (s.models||[]).filter(m=>ser81CarOk(m,D.cls,y));}
{const f0=raceCarsFor;raceCarsFor=function(s,rc){const L=f0.apply(this,arguments);if(!rc||!rc.ser81)return L;const D=SER81_DEF[rc.ser81];
    if(D.cls==='open'||D.cls==='single')return L;return L.filter(m=>ser81CarOk(m,D.cls,rc.y));};}
// где серия: мировая — везде; американская — присутствие в США; европейская — присутствие хотя бы в одной стране этапов; национальная — в стране
function ser81Here(s,id,y){const D=SER81_DEF[id];if(!D)return false;if(D.reg==='world')return true;
  const here=c=>c===s.country||(typeof mkHere80==='function'&&mkHere80(s,c));
  if(D.reg==='eu')return ser81Rounds(id,y).some(r=>here(r[7]));return here(D.reg);}
// взнос по истории (SER81_REG) или оценка
function ser81Fee(s,id,y){const R0=(SER81_REG[id]||[]).find(x=>y>=x[0]&&y<=x[1]),cpi=v=>typeof tabAt==='function'&&typeof CPI!=='undefined'?v*tabAt(CPI,y)/tabAt(CPI,1995):v;
  if(R0&&R0[2]){const v=id==='wrc'?cpi(R0[2]):id==='nascar'?R0[2]*ser81Rounds(id,y).length:R0[2];
    const once=id==='wc';if(once&&s.reg81&&Object.keys(s.reg81).some(k=>+k<y&&s.reg81[k]&&s.reg81[k].wc))return {fee:0,txt:'команда уже записана в прошлые сезоны — взнос новой команды не нужен',est:0};
    return {fee:Math.round(v/10)*10,txt:R0[3],est:R0[4]};}
  let c=0;const L=id==='wc'?RACES.filter(r=>r.y===y&&serOf80(r)==='wc'):ser81Rounds(id,y).map((r,i)=>ser81Race(r,(SER81_BY[id+'|'+y]||[])[i]));
  L.forEach(r=>{try{c+=entryFee80(s,r);}catch(e){errQuiet(e);}});return {fee:Math.round(c/100)*100,txt:(R0&&R0[3]?R0[3]+'; ':'')+'взнос серии в источниках не найден — оценка по взносам этапов',est:1};}
function ser81Need(id,y){return !!SER81_DEF[id]||(id==='wc'&&y>=1981);}
function ser81Open(s,id,y){const L=id==='wc'?RACES.filter(r=>r.y===y&&serOf80(r)==='wc'):ser81Rounds(id,y);if(!L.length)return false;
  const first=Math.min(...L.map(r=>Array.isArray(r)?r[2]:r.m)),t=s.y*12+s.m,t0=(y-1)*12+8,t1=y*12+first-1;return t>=t0&&t<=t1;}
function ser81Reg(s,id,y){return !!(s.reg81&&s.reg81[y]&&s.reg81[y][id]);}
// записалась ли фирма: для серий с записью — только по записи
{const f0=serJoined80;serJoined80=function(s,y,id){if(ser81Need(id,y))return ser81Reg(s,id,y);return f0.apply(this,arguments);};}
function ser81Avail(s,y){const ids=Object.keys(SER81_DEF).filter(id=>id!=='wrc'?CHAMPS[id]&&CHAMPS[id].years(y):y>=1973);
  if(y>=1981&&RACES.some(r=>r.y===y&&serOf80(r)==='wc'))ids.unshift('wc');
  return ids.filter(id=>{if(id==='wc')return (s.models||[]).length&&(typeof formulaNeed!=='function'||RACES.some(r=>r.y===y&&serOf80(r)==='wc'&&raceCarsFor(s,r).length));
    return ser81Here(s,id,y)&&ser81Cars(s,id,y).length>0;});}
function ser81Do(s,id,y){const F=ser81Fee(s,id,y);if(!ser81Open(s,id,y))return 'Запись закрыта';if(ser81Reg(s,id,y))return 'Уже записаны';
  if(F.fee>s.cash)return 'Не хватает денег на взнос';s.cash-=F.fee;try{rbudAdd(s,F.fee,0);}catch(e){errQuiet(e);}
  s.reg81=s.reg81||{};s.reg81[y]=s.reg81[y]||{};s.reg81[y][id]={fee:F.fee,t:s.y*12+s.m};const n=ser81Inject(s);
  try{addLog(`Запись в серию «${id==='wc'?CHAMPS.wc.name(y):ser81Name(id,y)}» ${y}: взнос ${money(F.fee)}${F.est?' (оценка)':''}; этапов в календаре — ${n||'все'}.`,'good');}catch(e){errQuiet(e);}return '';}
function ser81Card(s){if(!s||s.mode==='racer')return '';const y=s.m>=8?s.y+1:s.y,ys=[...new Set([s.y,y])];let h='';
  ys.forEach(yy=>{ser81Avail(s,yy).forEach(id=>{const F=ser81Fee(s,id,yy),reg=ser81Reg(s,id,yy),open=ser81Open(s,id,yy),nm=id==='wc'?CHAMPS.wc.name(yy):ser81Name(id,yy),
      n=id==='wc'?RACES.filter(r=>r.y===yy&&serOf80(r)==='wc').length:ser81Rounds(id,yy).length,np=id==='wc'?n:ser81PlayN(id,yy);
      if(!reg&&!open)return;
      h+=`<div class="row" style="margin-top:6px"><div><b>${esc(nm)} ${yy}</b><p class="small muted">${n} ${plural(n,'этап','этапа','этапов')} · взнос ${money(F.fee)}${F.est?' — оценка':''}: ${esc(F.txt)}${np<n?` · на настоящей трассе — ${np} из ${n}; остальные этапы идут по истории (карта трассы строится)`:''}</p></div>
        ${reg?'<span class="pill good">Записаны ✓</span>':`<button class="chip" data-act="ser81" data-k="${esc(id)}" data-y="${yy}">Записаться</button>`}</div>`;});});
  if(!h)return '';
  return `<section class="card" id="sec-ser81"><h2>Запись в чемпионаты</h2><p class="small muted" style="margin-top:4px">Как в истории: на этапы чемпионата едет только записанная марка, запись — до начала сезона, со взносом. Здесь — серии, куда у вас есть машина класса и где у вас есть присутствие.</p>${h}</section>`;}
SUB51.race.of['sec-ser81']='car';
{const f0=vRace;vRace=function(){const h=f0.apply(this,arguments);try{return h+ser81Card(G);}catch(e){errQuiet(e);return h;}};}
// гонки грузовиков: соперники — тоже на грузовиках, ограничитель 160 км/ч (с 1984 года, по источнику)
{const f0=raceField;raceField=function(rc){const L=f0.apply(this,arguments);try{if(rc&&rc.cls81==='truck'){const tb=BODIES.filter(b=>b.truck&&bodyKind(b)==='truck'&&(b.y||1900)<=rc.y).sort((a,b)=>(b.y||0)-(a.y||0))[0];
      if(tb)L.forEach(e=>{if(e.md)e.md=Object.assign({},e.md,{b:tb.id});});}}catch(e){errQuiet(e);}return L;};}
{const f0=wearSetup;wearSetup=function(c,trk,rc){f0.apply(this,arguments);try{if(rc&&rc.cls81==='truck')c.vtop=Math.min(c.vtop||44,160/3.6);}catch(e){errQuiet(e);}};}
// зачёт серии: соперники — марки серии этого года по источнику (победитель этапа — марка-победитель в истории; на прочих местах —
// другие марки-победители сезона), игрок — на своём месте. Иначе в зачёт попадали бы одни «частные машины».
function ser81Idx(rc){const m=/^s81_[a-z0-9_]+?_(\d+)-\d+$/.exec(rc.key||'');return m?+m[1]:-1;}
{const f0=champRecord;champRecord=function(s,rc,order){if(!rc||!rc.ser81)return f0.apply(this,arguments);try{const i=ser81Idx(rc),r=SER81_R[i];if(!r)return f0.apply(this,arguments);
    const pool=[...new Set(ser81Rounds(rc.ser81,rc.y).map(x=>x[11]).filter(Boolean))],win=r[11];
    const rnd=mulberry32((i*2654435761)>>>0),oth=pool.filter(x=>x!==win).sort(()=>rnd()-0.5).slice(0,5);
    const you=order.findIndex(o=>o.name===s.company),L=(win?[win]:[]).concat(oth).map(n=>({name:coMine88(s,n)?s.company:n}));
    if(you>=0)L.splice(Math.min(you,L.length),0,order[you]);
    return f0.call(this,s,rc,L.length?L:order);}catch(e){errQuiet(e);return f0.apply(this,arguments);}};}
